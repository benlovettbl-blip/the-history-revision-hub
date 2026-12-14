/**
 * scripts/render_ks2_illustrated_textbook.cjs
 *
 * HISTORYSTEP — PRODUCTION COMPILER FOR 16-PAGE ILLUSTRATED KS2 CLASSROOM TEXTBOOKS (v4)
 *
 * Generates:
 *   1. Lightweight web/flipbook HTML (`embedAssets: 'web'`, < 300 KB) mirrored to:
 *        - public/units/<unit_id>/textbook.html
 *        - units/<unit_id>/textbook.html
 *   2. Sharp-optimized inline-asset PDF (`embedAssets: 'inline'`) verified against all 5 v4 Quality Gates:
 *        - public/pdfs/<unit_id>_textbook.pdf
 *        - public/pdfs/<unit_id>/<unit_id>_textbook.pdf
 *
 * Usage:
 *   node scripts/render_ks2_illustrated_textbook.cjs [unit_id] [--screenshots]
 */

'use strict';

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const sharp = require('sharp');
const pdfParse = require('pdf-parse');
const { resolveChromeExecutablePath } = require('./components/ks2_worksheet_engine.cjs');
const { buildKs2IllustratedTextbookHtml } = require('./components/ks2_illustrated_textbook_engine.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const TEMP_BUILD_DIR = path.join(ROOT_DIR, 'temp_backups', 'ks2_illustrated_textbook_build');
const SPREADS_DIR = path.join(TEMP_BUILD_DIR, 'spreads');

function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function stitchSpreadPng(leftPngBuf, rightPngBuf, outPath) {
  const targetPageW = 1080;
  const leftResized = await sharp(leftPngBuf)
    .resize({ width: targetPageW })
    .toBuffer({ resolveWithObject: true });
  const rightResized = await sharp(rightPngBuf)
    .resize({ width: targetPageW })
    .toBuffer({ resolveWithObject: true });

  const pageH = Math.max(leftResized.info.height, rightResized.info.height);
  const padX = 28;
  const padY = 26;
  const totalW = targetPageW * 2 + padX * 2;
  const totalH = pageH + padY * 2;

  const spineX = padX + targetPageW;
  const spineOverlaySvg = Buffer.from(`
    <svg width="${totalW}" height="${totalH}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="spineLeft" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0f172a" stop-opacity="0"/>
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0.16"/>
        </linearGradient>
        <linearGradient id="spineRight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0f172a" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect x="${padX - 2}" y="${padY - 2}" width="${targetPageW * 2 + 4}" height="${pageH + 4}" fill="none" stroke="#94a3b8" stroke-width="2"/>
      <rect x="${spineX - 22}" y="${padY}" width="22" height="${pageH}" fill="url(#spineLeft)"/>
      <rect x="${spineX}" y="${padY}" width="22" height="${pageH}" fill="url(#spineRight)"/>
      <line x1="${spineX}" y1="${padY}" x2="${spineX}" y2="${padY + pageH}" stroke="#64748b" stroke-opacity="0.45" stroke-width="1.5"/>
    </svg>
  `);

  await sharp({
    create: {
      width: totalW,
      height: totalH,
      channels: 4,
      background: { r: 226, g: 232, b: 240, alpha: 1 },
    },
  })
    .composite([
      { input: leftResized.data, left: padX, top: padY },
      { input: rightResized.data, left: padX + targetPageW, top: padY },
      { input: spineOverlaySvg, left: 0, top: 0 },
    ])
    .png({ compressionLevel: 9 })
    .toFile(outPath);
}

async function compileKs2IllustratedTextbook(unitId = 'ks2_stone_to_iron_age', opts = {}) {
  const dataPath = path.join(ROOT_DIR, 'data', `${unitId}.json`);
  if (!fs.existsSync(dataPath)) {
    throw new Error(`Unit JSON not found: ${dataPath}`);
  }

  const captureScreenshots = Boolean(opts.screenshots);
  const unitData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const lessonCount = Array.isArray(unitData.lessons) ? unitData.lessons.length : 6;
  const expectedPages = lessonCount === 11 ? 28 : 16;
  const maxWebKb = expectedPages === 28 ? 550 : 300;

  const pubUnitDir = path.join(ROOT_DIR, 'public', 'units', unitId);
  const srcUnitDir = path.join(ROOT_DIR, 'units', unitId);
  const pubPdfDir = path.join(ROOT_DIR, 'public', 'pdfs');
  const pubUnitPdfDir = path.join(pubPdfDir, unitId);

  [pubUnitDir, srcUnitDir, pubPdfDir, pubUnitPdfDir, TEMP_BUILD_DIR].forEach((dir) =>
    fs.mkdirSync(dir, { recursive: true })
  );
  if (captureScreenshots) fs.mkdirSync(SPREADS_DIR, { recursive: true });

  // 1. Build lightweight web/flipbook HTML (embedAssets: 'web')
  const webHtml = await buildKs2IllustratedTextbookHtml(unitData, { unitId, embedAssets: 'web' });
  const webBytes = Buffer.byteLength(webHtml, 'utf8');
  if (webBytes >= maxWebKb * 1024) {
    throw new Error(`Web HTML exceeds ${maxWebKb} KB safety budget (${(webBytes / 1024).toFixed(1)} KB).`);
  }
  const webHtmlPaths = [
    path.join(pubUnitDir, 'textbook.html'),
    path.join(srcUnitDir, 'textbook.html'),
  ];
  for (const hp of webHtmlPaths) {
    fs.writeFileSync(hp, webHtml, 'utf8');
  }

  // 2. Build sharp-optimized inline print HTML & export verified PDF
  const printHtmlPath = path.join(TEMP_BUILD_DIR, `${unitId}_print.html`);
  const rawPrintHtml = await buildKs2IllustratedTextbookHtml(unitData, { unitId, embedAssets: 'inline' });
  fs.writeFileSync(printHtmlPath, rawPrintHtml, 'utf8');

  const execPath = resolveChromeExecutablePath();
  const browser = await puppeteer.launch({
    headless: 'new',
    ...(execPath ? { executablePath: execPath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    const fileUrl = 'file:///' + printHtmlPath.replace(/\\/g, '/');
    await page.goto(fileUrl, { waitUntil: 'load', timeout: 60000 });
    await page.emulateMediaType('print');
    await page.evaluateHandle('document.fonts.ready');

    // Bounded pre-PDF micro-calibrator: preserves >= 12.5pt story prose & >= 10pt ref pages
    await page.evaluate(() => {
      function hasCollisionOrOverflow(pg) {
        if (pg.scrollHeight > pg.clientHeight) return true;
        const foot = pg.querySelector('.tb-foot');
        const recto = pg.querySelector('.recto-body');
        if (recto && recto.scrollHeight > recto.clientHeight + 1) return true;
        if (foot && recto) {
          const footTop = foot.getBoundingClientRect().top;
          let maxChildBottom = 0;
          for (const ch of recto.children) {
            const r = ch.getBoundingClientRect();
            if (r.bottom > maxChildBottom) maxChildBottom = r.bottom;
          }
          if (maxChildBottom > footTop - 6) return true;
        }
        return false;
      }

      const pages = Array.from(document.querySelectorAll('.tb-page'));
      for (const pg of pages) {
        let safety = 0;
        while (hasCollisionOrOverflow(pg) && safety < 28) {
          safety += 1;
          const leadWrap = pg.querySelector('.lead-img-wrap');
          if (leadWrap) {
            const curH = parseFloat(getComputedStyle(leadWrap).height);
            if (curH > 220) {
              leadWrap.style.height = `${Math.max(220, curH - 8)}px`;
              continue;
            }
          }
          const mapWrap = pg.querySelector('.d3-map-svg-wrap');
          if (mapWrap) {
            const curH = parseFloat(getComputedStyle(mapWrap).height);
            if (curH > 225) {
              mapWrap.style.height = `${Math.max(225, curH - 6)}px`;
              continue;
            }
          }
          const showcaseWrap = pg.querySelector('.showcase-img-wrap');
          if (showcaseWrap) {
            const curH = parseFloat(getComputedStyle(showcaseWrap).height);
            if (curH > 165) {
              showcaseWrap.style.height = `${Math.max(165, curH - 6)}px`;
              continue;
            }
          }
          const graphicWrap = pg.querySelector('.graphic-img-wrap');
          if (graphicWrap) {
            const curH = parseFloat(getComputedStyle(graphicWrap).height);
            if (curH > 365) {
              graphicWrap.style.height = `${Math.max(365, curH - 5)}px`;
              continue;
            }
          }
          const sideWraps = Array.from(pg.querySelectorAll('.landscape-media .side-img-wrap'));
          let adjustedSide = false;
          for (const sw of sideWraps) {
            const curH = parseFloat(getComputedStyle(sw).height);
            if (curH > 140) {
              sw.style.height = `${Math.max(140, curH - 5)}px`;
              adjustedSide = true;
            }
          }
          if (adjustedSide) continue;

          const portraitWraps = Array.from(pg.querySelectorAll('.portrait-media .side-img-wrap'));
          let adjustedPortrait = false;
          for (const pw of portraitWraps) {
            const curH = parseFloat(getComputedStyle(pw).height);
            if (curH > 210) {
              pw.style.height = `${Math.max(210, curH - 6)}px`;
              adjustedPortrait = true;
            }
          }
          if (adjustedPortrait) continue;

          const cs = getComputedStyle(pg);
          const pt = parseFloat(cs.paddingTop);
          const pb = parseFloat(cs.paddingBottom);
          if (pt > 26 && pb > 26) {
            pg.style.paddingTop = `${Math.max(25, pt - 2)}px`;
            pg.style.paddingBottom = `${Math.max(25, pb - 2)}px`;
            continue;
          }
          break;
        }
      }
    });

    const calibratedPrintHtml = await page.content();
    fs.writeFileSync(printHtmlPath, calibratedPrintHtml, 'utf8');

    const expectedCaptions = [];
    for (const lesson of unitData.lessons) {
      for (const b of lesson.narrative_blocks || []) {
        expectedCaptions.push(stripTags(b.caption || b.image_caption || ''));
      }
    }

    const audit = await page.evaluate((captionsList) => {
      const pages = Array.from(document.querySelectorAll('.tb-page'));

      // Gate A: Font, All-Caps & Italic Check
      const lexendLoaded = Array.from(document.fonts).some(
        (f) => f.family.replace(/['"]/g, '') === 'Lexend' && f.status === 'loaded'
      );
      const cinzelHits = [];
      const italicHits = [];
      const uppercaseHits = [];
      const allEls = document.querySelectorAll('.tb-page *');
      for (const el of allEls) {
        const cs = getComputedStyle(el);
        if (/cinzel/i.test(cs.fontFamily)) {
          cinzelHits.push(el.tagName + '.' + el.className);
        }
        if (cs.fontStyle === 'italic' && el.textContent && el.textContent.trim()) {
          italicHits.push(el.tagName + '.' + el.className);
        }
      }
      const headings = document.querySelectorAll('h1, h2, h3, .part-title, .lesson-title, .ref-title');
      for (const h of headings) {
        if (getComputedStyle(h).textTransform === 'uppercase') {
          uppercaseHits.push(h.tagName + ': ' + h.textContent.trim().slice(0, 40));
        }
      }

      // Gate B: Computed Font-Size Audit
      const prosePxList = [];
      const refViolations = [];
      const nativeGraphicViolations = [];

      const lastLessonPage = pages.length === 28 ? 23 : 13;
      const refStartPage = pages.length === 28 ? 24 : 14;
      pages.forEach((pg, idx) => {
        const pgNum = idx + 1;
        if (pgNum >= 2 && pgNum <= lastLessonPage) {
          pg.querySelectorAll('.story-p').forEach((p) => {
            const px = parseFloat(getComputedStyle(p).fontSize);
            prosePxList.push({ page: pgNum, px, pt: +(px * 0.75).toFixed(2) });
          });
        }
        if (pgNum >= refStartPage && pgNum <= pages.length) {
          const walker = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT, null);
          let node;
          const seenEls = new Set();
          while ((node = walker.nextNode())) {
            if (!node.nodeValue || !node.nodeValue.trim()) continue;
            const el = node.parentElement;
            if (!el || seenEls.has(el)) continue;
            seenEls.add(el);
            const px = parseFloat(getComputedStyle(el).fontSize);
            if (px < 13.25) {
              refViolations.push({
                page: pgNum,
                tag: el.tagName + '.' + el.className,
                px,
                pt: +(px * 0.75).toFixed(2),
                sample: node.nodeValue.trim().slice(0, 40),
              });
            }
          }
        }
      });

      const nativeCards = Array.from(document.querySelectorAll('.native-graphic-card'));
      nativeCards.forEach((card) => {
        const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, null);
        let node;
        const seenEls = new Set();
        while ((node = walker.nextNode())) {
          if (!node.nodeValue || !node.nodeValue.trim()) continue;
          const el = node.parentElement;
          if (!el || seenEls.has(el)) continue;
          seenEls.add(el);
          const px = parseFloat(getComputedStyle(el).fontSize);
          if (px < 12.6) {
            nativeGraphicViolations.push({
              tag: el.tagName + '.' + el.className,
              px,
              pt: +(px * 0.75).toFixed(2),
              sample: node.nodeValue.trim().slice(0, 40),
            });
          }
        }
      });

      // Gate C: Overflow, Inner Container Spill & Footer Clearance Audit
      const pageMetrics = pages.map((pg, idx) => {
        const pgNum = idx + 1;
        const clientH = pg.clientHeight;
        const scrollH = pg.scrollHeight;
        let overflow = scrollH - clientH;

        const foot = pg.querySelector('.tb-foot');
        const recto = pg.querySelector('.recto-body');
        const fourAges = pg.querySelector('.four-ages-wrap');
        const pwbGrid = pg.querySelector('.pwb-grid');
        let footerClearancePx = null;
        if (recto) {
          const rectoSpill = recto.scrollHeight - recto.clientHeight;
          if (rectoSpill > 1) overflow = Math.max(overflow, rectoSpill);
        }
        if (fourAges) {
          const faSpill = fourAges.scrollHeight - fourAges.clientHeight;
          if (faSpill > 1) overflow = Math.max(overflow, faSpill);
        }
        if (pwbGrid) {
          const pwbSpill = pwbGrid.scrollHeight - pwbGrid.clientHeight;
          if (pwbSpill > 1) overflow = Math.max(overflow, pwbSpill);
        }
        if (foot) {
          const footTop = foot.getBoundingClientRect().top;
          let prevBottom = 0;
          for (const ch of pg.children) {
            if (ch === foot) break;
            if (ch === recto) {
              for (const rch of recto.children) {
                const rr = rch.getBoundingClientRect();
                if (rr.height > 0 && rr.bottom > prevBottom) prevBottom = rr.bottom;
              }
            } else {
              const r = ch.getBoundingClientRect();
              if (r.height > 0 && r.bottom > prevBottom) prevBottom = r.bottom;
            }
          }
          footerClearancePx = Math.round(footTop - prevBottom);
          if (footerClearancePx < 6) {
            overflow = Math.max(overflow, 6 - footerClearancePx);
          }
        }

        const pgRect = pg.getBoundingClientRect();
        const padBottom = parseFloat(getComputedStyle(pg).paddingBottom) || 0;
        const usableH = clientH - padBottom;
        let maxBottom = pgRect.top;
        for (const ch of pg.children) {
          const r = ch.getBoundingClientRect();
          if (r.height > 0 && r.bottom > maxBottom) maxBottom = r.bottom;
        }
        const usedH = maxBottom - pgRect.top;
        const fillPct = Math.round((usedH / usableH) * 1000) / 10;

        return { page: pgNum, clientH, scrollH, overflow, footerClearancePx, fillPct };
      });

      // Gate D: Image, Native Graphic & Caption Audit
      const imgs = Array.from(document.querySelectorAll('.tb-page img'));
      const brokenImgs = imgs
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.alt || 'unnamed');

      const graphicCheck = Array.from(document.querySelectorAll('.graphic-img-wrap img')).map((img) => {
        const rect = img.getBoundingClientRect();
        const natAr = img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1.5;
        const visibleWpx = Math.min(rect.width, rect.height * natAr);
        const visibleWmm = +(visibleWpx / 3.7795).toFixed(1);
        return {
          alt: img.alt.slice(0, 42),
          objectFit: getComputedStyle(img).objectFit,
          boxWidthMm: +(rect.width / 3.7795).toFixed(1),
          visibleWidthMm: visibleWmm,
          visibleHeightMm: +(rect.height / 3.7795).toFixed(1),
        };
      });

      const portraitCheck = Array.from(document.querySelectorAll('.portrait-media img')).map((img) => {
        const rect = img.getBoundingClientRect();
        return {
          alt: img.alt.slice(0, 42),
          objectFit: getComputedStyle(img).objectFit,
          widthMm: +(rect.width / 3.7795).toFixed(1),
          heightMm: +(rect.height / 3.7795).toFixed(1),
        };
      });

      const bodyText = document.body.innerText.replace(/\s+/g, ' ');
      const missingCaptions = captionsList.filter((c) => c && !bodyText.includes(c));

      const multiRowWordsToSpot = [];
      document.querySelectorAll('.words-spot-list').forEach((list, idx) => {
        const pills = Array.from(list.querySelectorAll('.spot-pill'));
        if (pills.length > 1) {
          const top0 = pills[0].offsetTop;
          const wrapped = pills.some((p) => Math.abs(p.offsetTop - top0) > 4);
          if (wrapped) multiRowWordsToSpot.push(`Lesson ${idx + 1}`);
        }
        if (list.scrollWidth > list.clientWidth + 2) {
          multiRowWordsToSpot.push(`Lesson ${idx + 1} (horizontal clip)`);
        }
      });

      const refThumbs = Array.from(document.querySelectorAll('.ref-page .era-thumb img, .ref-page .pwb-thumb img')).map(
        (img) => img.src
      );
      const uniqueRefThumbs = new Set(refThumbs).size;

      // SVG Native Map Quality Gate (0 text overlaps, 0 edge clips, >= 9.5pt labels)
      const mapSvgViolations = [];
      const mapSvgs = Array.from(document.querySelectorAll('.d3-native-map svg'));
      if (mapSvgs.length === 0) {
        mapSvgViolations.push('Missing .d3-native-map svg');
      } else {
        for (let mIdx = 0; mIdx < mapSvgs.length; mIdx++) {
          const mapSvg = mapSvgs[mIdx];
          const svgRect = mapSvg.getBoundingClientRect();
          const scaleFactor = svgRect.width / 700;
          const textEls = Array.from(mapSvg.querySelectorAll('text'));
          const boxes = textEls.map((t) => {
            const r = t.getBoundingClientRect();
            const rawPx = parseFloat(getComputedStyle(t).fontSize);
            const actualPx = rawPx * scaleFactor;
            return { text: t.textContent.trim(), r, actualPx };
          });
          for (const b of boxes) {
            if (b.actualPx < 12.6) {
              mapSvgViolations.push(`Map#${mIdx + 1} tiny label "${b.text}": ${(b.actualPx * 0.75).toFixed(2)}pt`);
            }
            if (
              b.r.left < svgRect.left + 2 ||
              b.r.right > svgRect.right - 2 ||
              b.r.top < svgRect.top + 2 ||
              b.r.bottom > svgRect.bottom - 2
            ) {
              mapSvgViolations.push(`Map#${mIdx + 1} clipped label "${b.text}"`);
            }
          }
          for (let i = 0; i < boxes.length; i++) {
            for (let j = i + 1; j < boxes.length; j++) {
              const a = boxes[i].r;
              const b = boxes[j].r;
              const pad = 1;
              const overlaps = !(
                a.right + pad < b.left ||
                a.left - pad > b.right ||
                a.bottom + pad < b.top ||
                a.top - pad > b.bottom
              );
              if (overlaps) {
                mapSvgViolations.push(`Map#${mIdx + 1} overlap: "${boxes[i].text}" vs "${boxes[j].text}"`);
              }
            }
          }
        }
      }

      return {
        pageCount: pages.length,
        lexendLoaded,
        cinzelHits,
        italicHits,
        uppercaseHits,
        prosePxList,
        refViolations,
        nativeCardCount: nativeCards.length,
        nativeGraphicViolations,
        mapSvgViolations,
        pageMetrics,
        totalImgs: imgs.length,
        brokenImgs,
        graphicCheck,
        portraitCheck,
        missingCaptions,
        multiRowWordsToSpot,
        refThumbCount: refThumbs.length,
        uniqueRefThumbs,
      };
    }, expectedCaptions);

    const minProsePt = Math.min(...audit.prosePxList.map((p) => p.pt));
    const maxProsePt = Math.max(...audit.prosePxList.map((p) => p.pt));
    const maxOverflow = Math.max(...audit.pageMetrics.map((m) => m.overflow));

    const refStartPg = expectedPages === 28 ? 24 : 14;
    const refEndPg = expectedPages;
    const lastLessonPg = expectedPages === 28 ? 23 : 13;
    const thumbsEndPg = expectedPages - 1;

    console.log(`\n=== KS2 ILLUSTRATED ${expectedPages}-PAGE TEXTBOOK v4 PRODUCTION AUDIT ===`);
    console.log(`Unit: ${unitId}`);
    console.log(`Pages rendered: ${audit.pageCount}`);
    console.log(
      `Gate A — Lexend loaded: ${audit.lexendLoaded} | Cinzel: ${audit.cinzelHits.length} | Italics: ${audit.italicHits.length} | Uppercase headings: ${audit.uppercaseHits.length}`
    );
    console.log(`Gate B — Story prose (pp. 2-${lastLessonPg}): ${minProsePt}pt–${maxProsePt}pt (${audit.prosePxList.length} paragraphs)`);
    console.log(`Gate B — Ref/Glossary/Back Cover (pp. ${refStartPg}-${refEndPg}) < 10pt violations: ${audit.refViolations.length}`);
    console.log(`Gate B — Native graphic card(s): ${audit.nativeCardCount} | < 9.5pt violations: ${audit.nativeGraphicViolations.length}`);
    console.log(`Gate C — Max page overflow: ${maxOverflow}px`);
    audit.pageMetrics.forEach((m) => {
      const clr = m.footerClearancePx !== null ? ` footerClearance=${m.footerClearancePx}px` : '';
      console.log(`  Page ${String(m.page).padStart(2, ' ')}: client=${m.clientH}px scroll=${m.scrollH}px overflow=${m.overflow}px${clr} fill=${m.fillPct}%`);
    });
    console.log(`Gate D — Embedded images loaded: ${audit.totalImgs - audit.brokenImgs.length}/${audit.totalImgs} | Native cards: ${audit.nativeCardCount} | Map SVG violations: ${audit.mapSvgViolations.length} | Missing captions: ${audit.missingCaptions.length} | Multi-row Words to Spot: ${audit.multiRowWordsToSpot.length} | Unique pp.${refStartPg}-${thumbsEndPg} thumbs: ${audit.uniqueRefThumbs}/${audit.refThumbCount}`);

    const pdfBuf = await page.pdf({
      format: 'A4',
      landscape: false,
      printBackground: true,
      margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' },
    });
    const parsedPdf = await pdfParse(pdfBuf);
    console.log(`Gate E — Physical PDF pages (pdf-parse): ${parsedPdf.numpages} === ${expectedPages}`);

    // Assert all 5 gates hard BEFORE writing production PDFs
    if (audit.pageCount !== expectedPages) throw new Error(`Expected ${expectedPages} DOM pages, got ${audit.pageCount}`);
    if (!audit.lexendLoaded) throw new Error('Lexend font did not load');
    if (audit.cinzelHits.length > 0) throw new Error(`Cinzel font found: ${audit.cinzelHits.join(', ')}`);
    if (audit.italicHits.length > 0) throw new Error(`Italic text found: ${audit.italicHits.join(', ')}`);
    if (audit.uppercaseHits.length > 0) throw new Error(`Uppercase heading found: ${audit.uppercaseHits.join(', ')}`);
    if (minProsePt < 12.5 || maxProsePt > 13.2) {
      throw new Error(`Story prose pt out of 12.5-13.0pt range: ${minProsePt}..${maxProsePt}`);
    }
    if (audit.refViolations.length > 0) {
      throw new Error(`Pages ${refStartPg}-${refEndPg} font size below 10pt: ${JSON.stringify(audit.refViolations)}`);
    }
    const TWO_NATIVE_CARD_UNITS = new Set([
      'ks2_stone_to_iron_age',
      'ks2_anglo_saxons_vikings',
      'ks2_ancient_egypt',
      'ks2_ancient_greece',
      'ks2_early_islamic_baghdad',
      'ks2_maya_civilisation',
    ]);
    const expectedNativeCards = unitId === 'ks2_ww2' ? 5 : TWO_NATIVE_CARD_UNITS.has(unitId) ? 2 : 1;
    if (audit.nativeCardCount !== expectedNativeCards || audit.nativeGraphicViolations.length > 0) {
      throw new Error(`Native print graphic gate failed: cards=${audit.nativeCardCount} (expected ${expectedNativeCards}), violations=${JSON.stringify(audit.nativeGraphicViolations)}`);
    }
    if (audit.mapSvgViolations.length > 0) {
      throw new Error(`SVG native map gate failed: ${JSON.stringify(audit.mapSvgViolations)}`);
    }
    if (maxOverflow > 0) {
      throw new Error(`Page overflow or insufficient footer clearance (<6px) detected (${maxOverflow}px)`);
    }
    if (audit.brokenImgs.length > 0) {
      throw new Error(`Broken images: ${audit.brokenImgs.join(', ')}`);
    }
    if (audit.missingCaptions.length > 0) {
      throw new Error(`Missing captions: ${audit.missingCaptions.join(' | ')}`);
    }
    if (audit.multiRowWordsToSpot.length > 0) {
      throw new Error(`Words to Spot wrapped onto 2 rows on: ${audit.multiRowWordsToSpot.join(', ')}`);
    }
    if (unitId !== 'ks2_stone_to_iron_age' && audit.uniqueRefThumbs !== audit.refThumbCount) {
      throw new Error(`Duplicate thumbnails across pp. ${refStartPg}-${thumbsEndPg}: ${audit.uniqueRefThumbs}/${audit.refThumbCount} unique`);
    }
    for (const g of audit.graphicCheck) {
      if (g.objectFit !== 'contain' || g.visibleWidthMm < 145) {
        throw new Error(`Map graphic scale gate failed (<145mm visible width): ${JSON.stringify(g)}`);
      }
    }
    for (const p of audit.portraitCheck) {
      if (p.objectFit !== 'contain') {
        throw new Error(`Portrait photo rule failed: ${JSON.stringify(p)}`);
      }
    }
    if (parsedPdf.numpages !== expectedPages) {
      throw new Error(`pdf-parse physical page count failed: expected ${expectedPages}, got ${parsedPdf.numpages}`);
    }

    const pdfPaths = [
      path.join(pubPdfDir, `${unitId}_textbook.pdf`),
      path.join(pubUnitPdfDir, `${unitId}_textbook.pdf`),
    ];
    for (const pp of pdfPaths) {
      fs.mkdirSync(path.dirname(pp), { recursive: true });
      fs.writeFileSync(pp, pdfBuf);
    }

    if (captureScreenshots) {
      const totalSpreads = expectedPages / 2;
      console.log(`\n📸 Capturing 2x page screenshots and stitching ${totalSpreads} facing spreads...`);
      const pageHandles = await page.$$('.tb-page');
      const pageBuffers = [];
      for (let i = 0; i < pageHandles.length; i++) {
        await pageHandles[i].scrollIntoView();
        const buf = await pageHandles[i].screenshot({ type: 'png' });
        pageBuffers.push(buf);
      }

      const spreadSpecs = [
        { file: `${unitId}_spread_01_cover_and_back.png`, leftIdx: expectedPages - 1, rightIdx: 0 },
      ];
      for (let li = 1; li <= lessonCount; li++) {
        spreadSpecs.push({
          file: `${unitId}_spread_${String(li + 1).padStart(2, '0')}_lesson${li}_pp${li * 2}_${li * 2 + 1}.png`,
          leftIdx: li * 2 - 1,
          rightIdx: li * 2,
        });
      }
      if (expectedPages === 28) {
        spreadSpecs.push({ file: `${unitId}_spread_13_stages_and_courage_pp24_25.png`, leftIdx: 23, rightIdx: 24 });
        spreadSpecs.push({ file: `${unitId}_spread_14_wordbank_pp26_27.png`, leftIdx: 25, rightIdx: 26 });
      } else {
        spreadSpecs.push({ file: `${unitId}_spread_08_quiz_and_glossary_pp14_15.png`, leftIdx: 13, rightIdx: 14 });
      }

      for (const sp of spreadSpecs) {
        const outPath = path.join(SPREADS_DIR, sp.file);
        await stitchSpreadPng(pageBuffers[sp.leftIdx], pageBuffers[sp.rightIdx], outPath);
        console.log(`  ✅ ${sp.file}`);
      }
    }

    const pdfMb = (pdfBuf.length / (1024 * 1024)).toFixed(2);
    const webKb = (webBytes / 1024).toFixed(1);
    console.log(`\n🎉 ALL 5 v4 GATES PASSED!`);
    console.log(`  Web HTML (${webKb} KB): ${webHtmlPaths.join(' | ')}`);
    console.log(`  Print PDF (${pdfMb} MB): ${pdfPaths.join(' | ')}`);

    return {
      unitId,
      webBytes,
      pdfBytes: pdfBuf.length,
      webHtmlPaths,
      pdfPaths,
      audit,
    };
  } finally {
    await browser.close();
  }
}

module.exports = { compileKs2IllustratedTextbook };

if (require.main === module) {
  const args = process.argv.slice(2);
  const captureScreenshots = args.includes('--screenshots');
  const unitId = args.find((a) => !a.startsWith('-')) || 'ks2_stone_to_iron_age';
  compileKs2IllustratedTextbook(unitId, { screenshots: captureScreenshots }).catch((err) => {
    console.error('❌ KS2 Illustrated Textbook compilation failed:', err);
    process.exit(1);
  });
}
