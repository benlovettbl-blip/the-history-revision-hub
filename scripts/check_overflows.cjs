const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');

(async () => {
  const args = process.argv.slice(2);
  const isStrict = args.includes('--strict') || args.includes('--ci') || Boolean(process.env.CI);
  const enforceCoverLegibility = !args.includes('--no-cover-font-gate');
  const maxDeadSpaceArg = args.find((a) => a.startsWith('--max-dead-space='));
  const maxAllowedDeadSpace = maxDeadSpaceArg ? parseInt(maxDeadSpaceArg.split('=')[1], 10) : 150; // User specification: >150px dead space is blocked

  const nonFlagArgs = args.filter((a) => !a.startsWith('--'));
  const arg = nonFlagArgs[0] || 'great_war';

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    protocolTimeout: 600000,
    args: ['--allow-file-access-from-files', '--no-sandbox', '--disable-setuid-sandbox'],
  });

  const targetFiles = [];

  if (arg.endsWith('.html')) {
    targetFiles.push(path.resolve(arg));
  } else if (arg === 'boosters' || arg === 'revision_sheets') {
    const boostersDir = path.join(__dirname, '..', 'public', 'revision_sheets');
    if (fs.existsSync(boostersDir)) {
      const htmls = fs.readdirSync(boostersDir).filter((f) => f.endsWith('.html'));
      htmls.forEach((h) => targetFiles.push(path.join(boostersDir, h)));
    }
  } else if (arg === 'all') {
    const publicUnits = path.join(__dirname, '..', 'public', 'units');
    if (fs.existsSync(publicUnits)) {
      const unitFolders = fs
        .readdirSync(publicUnits)
        .filter((d) => fs.statSync(path.join(publicUnits, d)).isDirectory() && !d.startsWith('.'));
      for (const u of unitFolders) {
        const uDir = path.join(publicUnits, u);
        const htmls = fs
          .readdirSync(uDir)
          .filter(
            (f) =>
              f.endsWith('.html') &&
              (f.startsWith('quiz_pack') ||
                f.startsWith('mastery_pack') ||
                f.startsWith('pupil_workbook')),
          );
        htmls.forEach((h) => targetFiles.push(path.join(uDir, h)));
      }
    }
    const boostersDir = path.join(__dirname, '..', 'public', 'revision_sheets');
    if (fs.existsSync(boostersDir)) {
      const htmls = fs.readdirSync(boostersDir).filter((f) => f.endsWith('.html'));
      htmls.forEach((h) => targetFiles.push(path.join(boostersDir, h)));
    }
  } else {
    const unitFolder = path.join(__dirname, '..', 'public', 'units', arg);
    if (fs.existsSync(unitFolder)) {
      const candidates = fs.readdirSync(unitFolder).filter((f) => f.endsWith('.html'));
      const priorityPrefixes = ['pupil_workbook', 'quiz_pack', 'mastery_pack', 'textbook'];
      let matched = candidates.filter((f) => priorityPrefixes.some((p) => f.startsWith(p)) && !f.includes('prototype'));
      // Exclude legacy continuous files if modern publisher/V2 exists
      if (candidates.includes('pupil_workbook_v2.html')) {
        matched = matched.filter(
          (f) => f !== 'pupil_workbook.html' && f !== 'pupil_workbook_v2.html',
        );
      }
      if (candidates.includes('textbook_PUBLISHER.html')) {
        matched = matched.filter((f) => f !== 'textbook.html');
      }
      if (arg === 'water_and_sanitation') {
        matched = ['pupil_workbook.html', 'textbook.html'];
      }
      if (arg === 'cme_new') {
        // Exclude legacy continuous files and unpaginated mastery files in cme_new
        matched = matched.filter(
          (f) => !f.startsWith('mastery_pack') && !f.match(/^textbook_KT\d\.html$/),
        );
        if (candidates.includes('cme_master_retrieval_companion.html')) {
          matched.push('cme_master_retrieval_companion.html');
        }
      }
      if (matched.length > 0) {
        matched.forEach((f) => targetFiles.push(path.join(unitFolder, f)));
      } else {
        targetFiles.push(path.join(unitFolder, 'pupil_workbook.html'));
      }
    } else {
      console.error(`❌ Unit folder not found: ${unitFolder}`);
      await browser.close();
      process.exit(1);
    }
  }

  let totalErrors = 0;
  let totalBudgetViolations = 0;

  for (const htmlPath of targetFiles) {
    if (!fs.existsSync(htmlPath)) {
      continue;
    }

    const localUrl = require('url').pathToFileURL(htmlPath).href;
    const docName = path.basename(htmlPath);
    console.log(`\n🔍 Auditing Page Budget & Layout: ${docName}...`);

    let page;
    try {
      page = await browser.newPage();
      await page.setViewport({ width: 1200, height: 1600 });
      await page.goto(localUrl, { waitUntil: 'domcontentloaded', timeout: 300000 });
      await page.evaluateHandle('document.fonts.ready').catch(() => {});
      await page
        .evaluate(() => {
          if (typeof window.autoFitCoverTypography === 'function') window.autoFitCoverTypography();
          if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
        })
        .catch(() => {});
      await new Promise((r) => setTimeout(r, 200));

      const audit = await auditPageBudget(page, {
        underflowThresholdPx: docName.includes('quiz_pack') ? 35 : 60,
        enforceCoverLegibility: isStrict && enforceCoverLegibility,
        pageSelector: '.a5-page, .page, .page-landscape, .a4-page, .sheet-page, .textbook-page',
      });

      printSpaceAuditReport(audit, docName);

      const overflowPages = audit.results.filter((r) => r.isOverflow);
      const textClippedPages = audit.results.filter((r) => r.isTextClipped);
      const backCoverVoidPages = audit.results.filter((r) => r.isVoidBackCover);
      const coverLegibilityPages = audit.results.filter(
        (r) => r.isCoverFontTooSmall || r.isCoverBlurbVoid || r.isChecklistTruncated,
      );
      const cardVoidPages = audit.results.filter((r) => r.isVoidCardInternal);
      const jargonPages = audit.results.filter((r) => r.hasPrintedJargon);
      const coreFontPages = audit.results.filter((r) => r.isCoreFontTooSmall);
      const coreCraftPages = audit.results.filter((r) => r.hasCoreCraftViolation);
      const linePitchPages = audit.results.filter(
        (r) => r.isLinePitchDistorted || r.isLinePitchMismatched,
      );
      const criticalErrors = audit.results.filter(
        (r) =>
          r.isOverflow ||
          r.isTextClipped ||
          r.isVoidBackCover ||
          r.isCroppedSource ||
          r.isLinePitchDistorted ||
          r.isLinePitchMismatched ||
          r.isCoreFontTooSmall ||
          r.hasCoreCraftViolation ||
          (isStrict &&
            (r.isVoidSection ||
              r.isVoidInternalProse ||
              r.isVoidCardInternal ||
              r.hasPrintedJargon ||
              r.isVoidFooter ||
              r.isVoidInterTask ||
              r.isClutterError ||
              (enforceCoverLegibility &&
                (r.isCoverFontTooSmall || r.isCoverBlurbVoid || r.isChecklistTruncated)))),
      );

      if (isStrict && enforceCoverLegibility && coverLegibilityPages.length > 0) {
        coverLegibilityPages.forEach((p) => {
          if (p.isCoverFontTooSmall) {
            (p.smallCoverFonts || []).forEach((v) => {
              console.error(
                `  ❌ Cover Legibility Gate: ${p.pageId} [${v.role}] ${v.pt}pt < ${v.minPt}pt ("${v.text}")`,
              );
            });
          }
          if (p.isCoverBlurbVoid) {
            console.error(
              `  ❌ Cover Legibility Gate: ${p.pageId} has ${p.coverBlurbVoidPx}px dead space below overview blurb!`,
            );
          }
          if (p.isChecklistTruncated) {
            (p.truncatedChecklistItems || []).forEach((t) => {
              console.error(
                `  ❌ Cover Legibility Gate: ${p.pageId} truncated spec item ("${t.text}")!`,
              );
            });
          }
        });
      }

      if (linePitchPages.length > 0) {
        linePitchPages.forEach((p) => {
          console.error(
            `  ❌ Line Pitch / Spacing Distortion Gate: ${p.pageId} has distorted handwriting lines (${p.linePitchErrorMsg})!`,
          );
        });
      }

      if (textClippedPages.length > 0) {
        textClippedPages.forEach((p) => {
          console.error(
            `  ❌ Text Clipping / Container Truncation Gate: ${p.pageId} has ${p.clippedElements.length} internal clipped element(s)!`,
          );
        });
      }

      if (isStrict && cardVoidPages.length > 0) {
        cardVoidPages.forEach((p) => {
          const desc = (p.cardInternalVoids || [])
            .map((c) => `${c.gapPx}px in "${c.label}"`)
            .join(', ');
          console.error(`  ❌ Internal Card Void Gate: ${p.pageId} [${desc}]`);
        });
      }

      if (isStrict && jargonPages.length > 0) {
        jargonPages.forEach((p) => {
          console.error(
            `  ❌ Printed Copy Hygiene Gate: ${p.pageId} contains [${(p.printedJargonHits || []).join(', ')}]`,
          );
        });
      }

      if (coreFontPages.length > 0) {
        coreFontPages.forEach((p) => {
          console.error(
            `  ❌ Core v2 Readability Floor (<9.0pt): ${p.pageId} [${(p.coreSmallFonts || []).map((f) => `${f.pt}pt "${f.text}"`).join('; ')}]`,
          );
        });
      }

      if (coreCraftPages.length > 0) {
        coreCraftPages.forEach((p) => {
          console.error(
            `  ❌ Core v2 Craft Gate: ${p.pageId} [${(p.coreCraftViolations || []).join(', ')}]`,
          );
        });
      }

      if (backCoverVoidPages.length > 0) {
        backCoverVoidPages.forEach((p) => {
          console.error(
            `  ❌ Back Cover Bottom Void Gate: ${p.pageId} has excessive dead void (${p.backCoverBottomVoid}px > 35px limit)!`,
          );
        });
      }

      totalErrors += criticalErrors.length;

      // Automated Space Budget Gate: dead space > maxAllowedDeadSpace (150px)
      const deadSpaceViolations = audit.results.filter(
        (r) =>
          !r.isOverflow && r.unusedBottom > maxAllowedDeadSpace && !r.pageId.includes('Continuous'),
      );
      if (deadSpaceViolations.length > 0) {
        deadSpaceViolations.forEach((v) => {
          console.warn(
            `  ⚠️ Space Budget Gate: ${v.pageId} exceeds max dead space threshold (${v.unusedBottom}px > ${maxAllowedDeadSpace}px limit)!`,
          );
        });
        totalBudgetViolations += deadSpaceViolations.length;
      }
    } catch (err) {
      console.error(`❌ Failed to audit ${docName}:`, err.message);
      totalErrors++;
    } finally {
      if (page && !page.isClosed()) {
        await page.close().catch(() => {});
      }
    }
  }

  try {
    await Promise.race([browser.close(), new Promise((resolve) => setTimeout(resolve, 2000))]);
  } catch (_) {}

  if (totalErrors > 0) {
    console.error(`\n❌ Layout Overflows or Critical Voids detected! Total errors: ${totalErrors}`);
    process.exit(1);
  }

  if (isStrict && totalBudgetViolations > 0) {
    console.error(
      `\n❌ Space Budget Gate Failed! ${totalBudgetViolations} page(s) exceeded the ${maxAllowedDeadSpace}px dead space limit.`,
    );
    process.exit(1);
  }

  if (totalBudgetViolations > 0) {
    console.warn(
      `\n⚠️ Note: ${totalBudgetViolations} page(s) have dead space > ${maxAllowedDeadSpace}px (run with --strict to enforce hard blocking).`,
    );
  } else {
    console.log(
      `\n🎉 Space Budget Gate Passed: 0 overflows and 0 pages exceeding ${maxAllowedDeadSpace}px dead space!`,
    );
  }
  process.exit(0);
})();
