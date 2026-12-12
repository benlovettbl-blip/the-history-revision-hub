const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { PATHS } = require('./config.cjs');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const ROOT_DIR = path.join(__dirname, '..');

require('./generate_timelines.cjs');

const publicDir = PATHS.PUBLIC;
const pdfsDir = PATHS.PDFS;
const cachePath = path.join(pdfsDir, '.build_cache.json');

if (!fs.existsSync(pdfsDir)) {
  fs.mkdirSync(pdfsDir);
}

let buildCache = {};
if (fs.existsSync(cachePath)) {
  try {
    buildCache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  } catch (e) {
    buildCache = {};
  }
}

function getFileHash(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const fileBuffer = fs.readFileSync(filePath);
  const hashSum = crypto.createHash('md5');
  hashSum.update(fileBuffer);
  return hashSum.digest('hex');
}

(async () => {
  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    protocolTimeout: 600000,
    timeout: 300000,
    args: ['--allow-file-access-from-files', '--disable-web-security'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  page.setDefaultNavigationTimeout(300000);

  const unitArg = process.argv[2] || 'all';
  const targetFile = process.argv[3];

  const units =
    unitArg === 'all'
      ? fs
          .readdirSync(path.join(publicDir, 'units'))
          .filter((f) => fs.statSync(path.join(publicDir, 'units', f)).isDirectory())
      : [unitArg];

  let generatedCount = 0;

  for (const unit of units) {
    console.log('Starting PDF export for ' + unit + '...');
    const unitDir = path.join(publicDir, 'units', unit);
    if (fs.existsSync(unitDir)) {
      let files = fs.readdirSync(unitDir).filter((f) => f.endsWith('.html'));

      // Only generate canonical PDFs for active core documents (Pillars 1 & 2)
      // Mastery packs and legacy workbooks are permanently retired
      const allowedPrefixes = ['textbook', 'pupil_workbook'];
      files = files.filter((f) =>
        allowedPrefixes.some((prefix) => f.startsWith(prefix) && f.endsWith('.html')),
      );

      // Exclude legacy continuous files to eliminate wasted compilation time
      if (files.includes('textbook_PUBLISHER.html')) {
        files = files.filter((f) => f !== 'textbook.html');
      }
      if (files.includes('pupil_workbook_v2.html')) {
        files = files.filter((f) => f !== 'pupil_workbook.html');
      }

      // Exclude units with dedicated high-performance compilers (already compiled by sync_unit)
      const dedicatedUnits = [
        'great_war',
        'water_and_sanitation',
        'cme_new',
        'monarchy_religion_power',
        'first_british_empire',
        'second_british_empire',
        'industrialisation_and_empire',
        'medieval_england',
        'great_war_part2',
        'australia',
        'ks2_ww2',
        'us_civil_rights',
      ];
      if (dedicatedUnits.includes(unit)) {
        files = files.filter((f) => !f.startsWith('pupil_workbook') && !f.startsWith('textbook'));
      }

      if (targetFile) {
        files = files.filter((f) => f === targetFile);
      }
      for (const file of files) {
        const htmlPath = path.join(unitDir, file);
        const pdfFileName = unit + '_' + file.replace('.html', '.pdf');
        const pdfPath = path.join(pdfsDir, pdfFileName);

        const currentHash = getFileHash(htmlPath);
        const cacheKey = unit + '_' + file;

        if (buildCache[cacheKey] === currentHash && fs.existsSync(pdfPath)) {
          console.log(`Skipping ${pdfFileName} (unchanged)`);
          continue;
        }

        console.log('Generating PDF for ' + unit + '/' + file + '...');
        await page.goto(require('url').pathToFileURL(htmlPath).href, {
          waitUntil: 'networkidle2',
          timeout: 300000,
        });

        // Apply custom school/department branding if specified via environment variables
        const customSchoolBrand = process.env.SCHOOL_NAME || process.env.DEPARTMENT_NAME;
        if (customSchoolBrand) {
          await page.evaluate((brand) => {
            document.querySelectorAll('[data-department-name]').forEach((el) => {
              el.setAttribute('data-department-name', brand);
            });
          }, customSchoolBrand);
        }

        // Convert all relative image src paths to base64 data URIs so Chromium's
        // file:// security policy cannot block them from rendering in the PDF.
        const htmlDir = path.dirname(htmlPath);
        const imgSrcs = await page.evaluate(() =>
          Array.from(document.querySelectorAll('img')).map((img) => img.getAttribute('src')),
        );
        for (const src of imgSrcs) {
          if (!src || src.startsWith('data:') || src.startsWith('http')) continue;

          let absPath;
          if (src.startsWith('/')) {
            // It's a root-relative path (e.g., /images/...), so resolve from the public directory
            absPath = path.join(publicDir, src);
          } else {
            // It's a relative path (e.g., ../../images/...), so resolve from the HTML file's directory
            absPath = path.resolve(htmlDir, src);
          }

          if (!fs.existsSync(absPath) && unit === 'cme_new') {
            const cleanSrc = src.replace(/^\/+/, '');
            const candidates = [
              path.join(publicDir, cleanSrc),
              path.join(publicDir, 'units', 'cme_new', cleanSrc),
              path.join(publicDir, 'units', 'cme_new', 'assets', path.basename(src)),
              path.join(rootDir, 'units', 'cme_new', 'assets', path.basename(src)),
              path.join(publicDir, 'images', path.basename(src)),
              path.join(publicDir, 'assets', path.basename(src)),
            ];
            for (const cand of candidates) {
              if (fs.existsSync(cand)) {
                absPath = cand;
                break;
              }
            }
          }

          if (!fs.existsSync(absPath)) {
            console.warn(`Warning: Image not found: ${absPath} (original src: ${src})`);
            continue;
          }
          const ext = path.extname(absPath).toLowerCase().replace('.', '');
          const mime =
            ext === 'jpg' || ext === 'jpeg'
              ? 'image/jpeg'
              : ext === 'png'
                ? 'image/png'
                : ext === 'gif'
                  ? 'image/gif'
                  : ext === 'webp'
                    ? 'image/webp'
                    : ext === 'svg'
                      ? 'image/svg+xml'
                      : 'image/jpeg';
          const b64 = fs.readFileSync(absPath).toString('base64');
          const dataUri = `data:${mime};base64,${b64}`;
          await page.evaluate(
            (oldSrc, newSrc) => {
              document
                .querySelectorAll(`img[src="${oldSrc}"]`)
                .forEach((img) => (img.src = newSrc));
            },
            src,
            dataUri,
          );
        }

        // Ensure all vault answers are fully revealed/visible in exported PDFs
        await page.evaluate(() => {
          document.querySelectorAll('.answer-text').forEach((el) => {
            el.classList.add('revealed');
            el.style.color = '#000000';
            el.style.background = 'transparent';
            el.style.border = 'none';
            el.style.padding = '0';
          });
        });

        if (unit === 'cme_new') {
          await page.evaluate(() => {
            document
              .querySelectorAll(
                '.consolidation-box, .historians-corner-box, .task-box[style*="border: 1.5px solid"]',
              )
              .forEach((el) => {
                el.style.setProperty('break-inside', 'avoid', 'important');
                el.style.setProperty('page-break-inside', 'avoid', 'important');
              });
          });
        }

        // Universal Page Budget & Space Utilization Audit
        try {
          const audit = await auditPageBudget(page, {
            underflowThresholdPx: 50,
            pageSelector: '.a5-page, .page, .page-landscape, .a4-page',
          });
          printSpaceAuditReport(audit, pdfFileName);
        } catch (auditErr) {
          console.warn(`⚠️ Space audit notice for ${pdfFileName}:`, auditErr.message);
        }

        let success = false;
        let retries = 3;
        while (!success && retries > 0) {
          try {
            await page.pdf({
              path: pdfPath,
              format: 'A4',
              printBackground: true,
              displayHeaderFooter: true,
              headerTemplate: '<div></div>',
              footerTemplate:
                file.startsWith('pupil_workbook') ||
                (unit === 'edexcel_medicine' &&
                  (file === 'pupil_workbook_medieval.html' ||
                    file === 'pupil_workbook_renaissance.html' ||
                    file === 'pupil_workbook_18th_19th.html' ||
                    file === 'pupil_workbook_modern.html' ||
                    file === 'pupil_workbook_western_front.html'))
                  ? '<div></div>'
                  : '<div style="font-size:10px; width:100%; text-align:center;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
              margin:
                file.startsWith('pupil_workbook') ||
                (unit === 'edexcel_medicine' && file.startsWith('pupil_workbook')) ||
                unit === 'industrialisation_and_empire'
                  ? { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' }
                  : ['early_modern_world', 'medieval_england'].includes(unit)
                    ? { top: '15mm', right: '20mm', bottom: '22mm', left: '20mm' }
                    : { top: '15mm', right: '15mm', bottom: '25mm', left: '15mm' },
            });
            success = true;
            console.log('Saved ' + pdfPath);

            // Save cache immediately so we don't lose progress if it crashes
            buildCache[cacheKey] = currentHash;
            try {
              fs.writeFileSync(cachePath, JSON.stringify(buildCache, null, 2));
            } catch (err) {
              console.warn(`⚠️ Warning: Failed to write PDF cache to ${cachePath}`, err.message);
            }
            generatedCount++;
          } catch (err) {
            if (err.code === 'EBUSY' || err.code === 'EPERM') {
              console.warn(
                `File locked (${pdfFileName}). Retrying in 2 seconds... (${retries - 1} retries left)`,
              );
              await new Promise((resolve) => setTimeout(resolve, 2000));
              retries--;
            } else {
              throw err;
            }
          }
        }
        if (!success) {
          console.error(
            `Failed to export ${pdfFileName} after multiple retries due to file locking.`,
          );
        }
      }
    }
  }

  await browser.close();

  // Auto-merge master workbook for edexcel_medicine
  if (units.includes('edexcel_medicine') || unitArg === 'all' || unitArg === 'edexcel_medicine') {
    try {
      const { mergeMedicineMasterWorkbook } = require('./merge_medicine_master_workbook.cjs');
      await mergeMedicineMasterWorkbook();
    } catch (err) {
      console.warn('⚠️ Notice: Could not auto-merge medicine master workbook:', err.message);
    }
  }

  // Auto-sync standalone 1-lesson worksheet PDFs whenever workbooks are regenerated
  if (generatedCount > 0) {
    try {
      const { execSync } = require('child_process');
      const sliceTarget = unitArg === 'all' ? '--all' : unitArg;
      execSync(`node scripts/sync_all_lesson_worksheets.cjs ${sliceTarget}`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
      });
    } catch (err) {
      console.warn('⚠️ Notice: Could not auto-sync per-lesson worksheet PDFs:', err.message);
    }
  }

  console.log(`PDF generation complete! Generated ${generatedCount} new PDFs.`);
})();
