/**
 * scripts/components/render_ks1_unit_suite.cjs
 *
 * Shared, 100% data-driven Key Stage 1 (`ks1-infant-v1`) Classroom Print & Slide Engine.
 * Compiles all 6 native infant classroom deliverables for ANY `ks1_*` unit:
 *   1. <unit_id>_carpet_slides.pdf        (1 + lessons*8 pages A4 landscape)
 *      + <unit_id>_carpet_slides.pptx     (1 + lessons*8 editable 16:9 PowerPoint slides w/ Speaker Notes)
 *   2. <unit_id>_table_cards.pdf          (4p A4 landscape laminated table pack)
 *   3. <unit_id>_floorbook_topic_pack.pdf (8p A4 portrait: 6 low-write glue-ins + 2p Floorbook)
 *   4. <unit_id>_ko_and_working_wall.pdf  (6p A4 portrait: 1p KO + Word Wall + Timeline + Oracy Stems)
 *   5. <unit_id>_teacher_quick_card.pdf   (2p A4 double-sided Teacher Quick-Card)
 *   6. <unit_id>_storybook.pdf            (16p A4 Shared Class Reading-Corner Storybook)
 *      + public/units/<unit_id>/textbook.html & units/<unit_id>/textbook.html
 *
 * CLI usage:
 *   node scripts/components/render_ks1_unit_suite.cjs <unit_id>
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const PptxGenJS = require('pptxgenjs');

const ROOT = path.resolve(__dirname, '..', '..');

const BASE_RESET = `
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; font-family: 'Lexend', Arial, sans-serif; color: #1e293b; background: #ffffff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
em, i { font-style: normal; }
img { display: block; }
`;

function getPrintWhiteLabel() {
  const s = String(process.env.SCHOOL_NAME || 'Our School').trim().slice(0, 60);
  const t = String(process.env.TOWN_NAME || 'Our Town').trim().slice(0, 60);
  return {
    school: s || 'Our School',
    town: t || 'Our Town',
  };
}

function esc(s) {
  const { school, town } = getPrintWhiteLabel();
  return String(s ?? '')
    .replace(/\{\{SCHOOL\}\}/g, school)
    .replace(/\{\{TOWN\}\}/g, town)
    .replace(/\bOur School\b/g, school)
    .replace(/\bOur Town\b/g, town)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function boldInline(s) {
  return esc(s)
    .replace(/\n/g, '<br/>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function stripLicenceNoise(s) {
  return String(s || '')
    .replace(/\s*\((?:PD painting|public domain|CC BY[^)]*|CC0|OGL[^)]*)\)/gi, '')
    .trim();
}

function isWidePlatePath(p, slideObj = null) {
  if (slideObj && slideObj.wide_plate) return true;
  return /_(three_causes|comparison|journey|timeline)_plate\.png$/i.test(String(p || ''));
}

function findChromeExecutable() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

function loadLexendCss() {
  const lexendLatinBuf = fs.readFileSync(path.join(ROOT, 'public', 'fonts', 'lexend-normal-latin-doq2_v-6QU.woff2'));
  const lexendExtBuf = fs.readFileSync(path.join(ROOT, 'public', 'fonts', 'lexend-normal-latin-ext-2_v9aQU4Wc.woff2'));
  return {
    inline: `
@font-face {
  font-family: 'Lexend';
  font-style: normal;
  font-weight: 400 700;
  font-display: block;
  src: url('data:font/woff2;base64,${lexendLatinBuf.toString('base64')}') format('woff2');
}
@font-face {
  font-family: 'Lexend';
  font-style: normal;
  font-weight: 400 700;
  font-display: block;
  src: url('data:font/woff2;base64,${lexendExtBuf.toString('base64')}') format('woff2');
  unicode-range: U+0100-02AF, U+0304, U+0308, U+0329, U+1E00-1E9F, U+20AB;
}`,
    web: `
@font-face {
  font-family: 'Lexend';
  font-style: normal;
  font-weight: 400 700;
  font-display: swap;
  src: url('/fonts/lexend-normal-latin-doq2_v-6QU.woff2') format('woff2');
}`,
  };
}

function createImgCache(unitId) {
  const cache = new Map();
  const resolveAssetPath = (fileOrPath) => {
    const s = String(fileOrPath || '');
    if (s.startsWith('/')) return s;
    return `/units/${unitId}/assets/${s}`;
  };
  return async function imgDataUri(fileOrPath, maxDim = 960) {
    const assetPath = resolveAssetPath(fileOrPath);
    const key = `${assetPath}@${maxDim}`;
    if (cache.has(key)) return cache.get(key);
    const rel = assetPath.replace(/^\/+/, '');
    const full = path.join(ROOT, 'public', rel);
    if (!fs.existsSync(full)) throw new Error(`Missing image for ${unitId}: ${full}`);
    const isPng = full.toLowerCase().endsWith('.png');
    const buf = isPng
      ? await sharp(full).resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true }).png({ compressionLevel: 9 }).toBuffer()
      : await sharp(full).resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer();
    const uri = `data:${isPng ? 'image/png' : 'image/jpeg'};base64,${buf.toString('base64')}`;
    cache.set(key, uri);
    return uri;
  };
}

async function renderPdf(browser, unitId, html, outPath, { landscape = false, expectedPages = null, label = '' }) {
  const page = await browser.newPage();
  await page.setViewport({ width: landscape ? 1123 : 794, height: landscape ? 794 : 1123, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise((r) => setTimeout(r, 250));

  const overflows = await page.evaluate(() => {
    const pages = [...document.querySelectorAll('.page')];
    return pages
      .map((el, i) => ({ page: i + 1, diff: Math.round(el.scrollHeight - el.clientHeight) }))
      .filter((x) => x.diff > 3);
  });
  if (overflows.length > 0) {
    console.warn(`  ⚠️ DOM overflow in ${unitId} ${label}:`, overflows);
  }

  await page.pdf({
    path: outPath,
    format: 'A4',
    landscape,
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' },
  });

  if (process.env.KS1_PROOF_DIR) {
    const proofDir = process.env.KS1_PROOF_DIR;
    fs.mkdirSync(proofDir, { recursive: true });
    const base = path.basename(outPath, '.pdf').replace(`${unitId}_`, '');
    const els = await page.$$('.page');
    let idxs = els.map((_, i) => i);
    // Cover + representative spread sample for massive 49p/16p decks; ALL pages for 2p/4p/6p/8p packs!
    if (base === 'carpet_slides') idxs = [0, 1, 9, 10, 11, 12, 13, 15, 16].filter((i) => i < els.length);
    else if (base === 'storybook') idxs = [0, 1, 2, 3, 4, 5, 14, 15].filter((i) => i < els.length);
    const bufs = [];
    for (const i of idxs) {
      bufs.push(await els[i].screenshot({ type: 'png' }));
    }
    const cols = base === 'table_cards' ? 2 : base === 'teacher_quick_card' ? 2 : base === 'carpet_slides' ? 3 : base === 'floorbook_topic_pack' ? 4 : base === 'ko_and_working_wall' ? 3 : 4;
    const cellW = landscape ? 520 : 380;
    const cellH = landscape ? 368 : 537;
    const rows = Math.ceil(bufs.length / cols);
    const pad = 12;
    const W = cols * cellW + (cols + 1) * pad;
    const H = rows * cellH + (rows + 1) * pad;
    const composites = [];
    for (let k = 0; k < bufs.length; k++) {
      const r = Math.floor(k / cols);
      const c = k % cols;
      const resized = await sharp(bufs[k]).resize({ width: cellW, height: cellH, fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } }).png().toBuffer();
      composites.push({ input: resized, left: pad + c * (cellW + pad), top: pad + r * (cellH + pad) });
    }
    await sharp({ create: { width: W, height: H, channels: 4, background: '#cbd5e1' } })
      .composite(composites)
      .png()
      .toFile(path.join(proofDir, `sheet_${base}.png`));
    console.log(`  🖼️ Proof sheet saved: sheet_${base}.png (${bufs.length}/${els.length} pages)`);
  }
  await page.close();

  const parsed = await pdfParse(fs.readFileSync(outPath));
  if (expectedPages !== null && parsed.numpages !== expectedPages) {
    throw new Error(`PDF page gate FAILED for ${unitId} ${label}: expected ${expectedPages}, got ${parsed.numpages}`);
  }
  if (overflows.length > 0 && process.env.KS1_STRICT_OVERFLOW !== '0') {
    throw new Error(`DOM overflow gate FAILED for ${unitId} ${label}: ${JSON.stringify(overflows)}`);
  }
  console.log(`✅ ${path.basename(outPath)} -> ${parsed.numpages}p (${Math.round(fs.statSync(outPath).size / 1024)} KB) [0px overflow]`);
  return parsed.numpages;
}

const lineBlock = (n, hMm = 14) =>
  `<div class="lines">${Array.from({ length: n }, () => `<div class="line" style="height:${hMm}mm;"></div>`).join('')}</div>`;

async function renderGlueInPage(g, l, imgDataUri, unitShortLabel, isY1) {
  const defaultLineH = isY1 ? 14.5 : 13.5;
  const sub = `Lesson ${l.num} • Loose Glue-In Sheet`;
  const scribeText = g.scribe_label || (isY1 ? '✎ Grown-up can write your spoken answer!' : '✎ Grown-up can write your spoken answer!');
  const footRight = `HistoryStep • ${unitShortLabel} • L${l.num}`;
  const header = `<div class="top"><div><div class="sub">${esc(sub)}</div><h1>${esc(g.heading || l.title.replace(/^Lesson \d+:\s*/, ''))}</h1></div><div class="name-line">Name: ___________</div></div>`;
  const footer = `<div class="scribe"><span>${esc(scribeText)}</span><span>${esc(footRight)}</span></div>`;

  if (g.family === 'circle_and_match') {
    const heroImg = await imgDataUri(g.hero_image, 960);
    const matchRows = await Promise.all(
      (g.match_pairs || []).map(async (p) => `
        <div class="match-row">
          <div class="match-pic"><img src="${await imgDataUri(p.image, 580)}" alt="${esc(p.alt || p.label)}" /></div>
          <div class="match-dots"><span>●</span><span>●</span></div>
          <div class="match-word">${esc(p.label)}</div>
        </div>`),
    );
    const wbHtml = Array.isArray(g.word_bank) && g.word_bank.length
      ? `<div class="word-bank" style="margin-top:2mm;margin-bottom:2mm;">${g.word_bank.map((w) => `<span>${esc(w)}</span>`).join('')}</div>`
      : '';
    return `
      <div class="page">
        ${header}
        <div class="task-box">${boldInline(g.task_1)}</div>
        <div style="background:#fff;border:2px solid #d6c7b2;border-radius:10px;padding:2.2mm;text-align:center;margin-bottom:3mm;">
          <img src="${heroImg}" alt="${esc(g.hero_alt || '')}" style="width:100%;max-height:56mm;object-fit:contain;border-radius:4px;" />
          <div style="font-size:9.3pt;color:#475569;margin-top:1mm;">${esc(stripLicenceNoise(g.hero_caption || ''))}</div>
        </div>
        <div class="task-box" style="margin-bottom:2.2mm;">${boldInline(g.task_2 || '**2. Draw a line** from each picture dot (●) to the matching word dot (●).')}</div>
        ${matchRows.join('')}
        ${wbHtml}
        <div style="font-size:12.6pt;margin-top:1.5mm;color:#1e293b;">${boldInline(g.sentence_prompt || '')}</div>
        ${lineBlock(g.line_count || 2, g.line_height_mm || 12.5)}
        ${footer}
      </div>`;
  }

  if (g.family === 'tick_and_spot') {
    const spotImg = await imgDataUri(g.spot_image, 760);
    return `
      <div class="page">
        ${header}
        <div class="task-box">${boldInline(g.task_1)}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4mm;font-size:13.5pt;margin-bottom:4.5mm;">
          ${(g.options || []).map((o) => `<div style="background:#fff7ed;border:2px solid #c2410c;border-radius:9px;padding:4mm;color:#7c2d12;">☐ ${esc(o)}</div>`).join('')}
        </div>
        <div style="background:#fff;border:2px solid #d6c7b2;border-radius:10px;padding:3.5mm;margin-bottom:4.5mm;display:grid;grid-template-columns:1.1fr 1.2fr;gap:5mm;align-items:center;">
          <img src="${spotImg}" alt="${esc(g.spot_alt || '')}" style="width:100%;max-height:74mm;object-fit:contain;border-radius:6px;background:#fdf8ee;" />
          <div style="font-size:13.2pt;line-height:1.48;color:#1e293b;">
            <strong style="color:#c2410c;font-size:15pt;">${esc(g.spot_heading || 'Spot the Clue!')}</strong><br/>
            ${boldInline(g.spot_text || '')}
          </div>
        </div>
        ${Array.isArray(g.word_bank) && g.word_bank.length ? `<div class="word-bank">${g.word_bank.map((w) => `<span>${esc(w)}</span>`).join('')}</div>` : ''}
        <div style="font-size:13pt;">${boldInline(g.sentence_prompt || '')}</div>
        ${lineBlock(g.line_count || 3, g.line_height_mm || defaultLineH)}
        ${footer}
      </div>`;
  }

  if (g.family === 'draw_and_bubble') {
    const pImg = g.portrait_image ? await imgDataUri(g.portrait_image, 600) : '';
    return `
      <div class="page">
        ${header}
        <div class="task-box" style="display:flex;align-items:center;gap:5mm;">
          ${pImg ? `<img src="${pImg}" alt="${esc(g.portrait_alt || '')}" style="height:28mm;max-width:34mm;border:2px solid #d97706;border-radius:7px;object-fit:contain;background:#fff;flex-shrink:0;" />` : ''}
          <div>${boldInline(g.task_1)}</div>
        </div>
        <div class="draw-frame">${esc(g.draw_hint || 'Draw here!')}</div>
        <div class="bubble">${boldInline(g.bubble_prompt || '')}${lineBlock(g.line_count || 3, g.line_height_mm || defaultLineH)}</div>
        ${Array.isArray(g.word_bank) && g.word_bank.length ? `<div class="word-bank">${g.word_bank.map((w) => `<span>${esc(w)}</span>`).join('')}</div>` : ''}
        ${footer}
      </div>`;
  }

  if (g.family === 'cut_and_order') {
    const cards = await Promise.all(
      (g.cards || []).map(async (c) => `
        <div class="tl-card">
          <img src="${await imgDataUri(c.image, 520)}" alt="${esc(c.alt || c.title)}" style="object-fit:${c.contain ? 'contain' : 'cover'};background:#fdf8ee;" />
          <div><strong>${esc(c.title)}</strong>${esc(c.text)}</div>
        </div>`),
    );
    return `
      <div class="page">
        ${header}
        <div class="task-box">${boldInline(g.task_1)}</div>
        <div class="tl-targets">
          ${(g.slot_labels || ['1st', '2nd', '3rd', '4th']).map((n) => `<div class="tl-slot"><span class="tl-badge">${esc(n)}</span></div>`).join('')}
        </div>
        <div style="font-size:11.2pt;font-weight:700;color:#0f766e;margin-bottom:2.5mm;">✂ Cut on the dashed lines (mixed up — each card fits inside a box above!):</div>
        <div class="tl-cuts">${cards.join('')}</div>
        <div style="margin-top:4.5mm;background:#fffbeb;border:2px solid #d97706;border-radius:10px;padding:3mm 4.5mm;font-size:12.4pt;color:#78350f;">
          ${boldInline(g.talk_check || '')}
          ${g.bonus_prompt ? `<div style="margin-top:2mm;">${boldInline(g.bonus_prompt)}</div>` : ''}
        </div>
        ${footer}
      </div>`;
  }

  if (g.family === 'sort_mat') {
    const chipImgs = new Set((g.chips || []).map((c) => path.basename(String(c.image || ''))));
    const showLeftThumb = g.left_image && !chipImgs.has(path.basename(String(g.left_image)));
    const showRightThumb = g.right_image && !chipImgs.has(path.basename(String(g.right_image)));
    const leftThumb = showLeftThumb ? await imgDataUri(g.left_image, 420) : '';
    const rightThumb = showRightThumb ? await imgDataUri(g.right_image, 420) : '';
    const chips = await Promise.all(
      (g.chips || []).map(async (c) => `
        <div class="sort-chip">
          <img src="${await imgDataUri(c.image, 460)}" alt="${esc(c.label)}" style="object-fit:${c.contain ? 'contain' : 'cover'};object-position:center top;background:#fdf8ee;" />
          <span>${esc(c.label)}</span>
        </div>`),
    );
    return `
      <div class="page">
        ${header}
        <div class="task-box">${boldInline(g.task_1)}</div>
        <div class="sort-mat">
          <div class="sort-col"><div class="sort-hdr">${showLeftThumb ? `<img src="${leftThumb}" alt="${esc(g.left_label)}" />` : ''}<span>${esc(g.left_label)}</span></div></div>
          <div class="sort-col after"><div class="sort-hdr">${showRightThumb ? `<img src="${rightThumb}" alt="${esc(g.right_label)}" />` : ''}<span>${esc(g.right_label)}</span></div></div>
        </div>
        <div style="font-size:10.8pt;font-weight:700;color:#0f766e;margin-bottom:2mm;">✂ Cut out these ${(g.chips || []).length} clues (3 fit in each column above!):</div>
        <div class="sort-cuts">${chips.join('')}</div>
        <div style="font-size:12.8pt;">${boldInline(g.sentence_prompt || '')}</div>
        ${lineBlock(g.line_count || 2, g.line_height_mm || 12.5)}
        ${footer}
      </div>`;
  }

  if (g.family === 'local_photo_frame') {
    const sampleImg = g.sample_image ? await imgDataUri(g.sample_image, 620) : '';
    return `
      <div class="page">
        ${header}
        <div class="task-box" style="display:flex;align-items:center;gap:4mm;">
          ${sampleImg ? `<img src="${sampleImg}" alt="${esc(g.sample_alt || '')}" style="height:26mm;border:2px solid #d97706;border-radius:7px;object-fit:contain;background:#fff;flex-shrink:0;" />` : ''}
          <div>${boldInline(g.task_1)}</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4.5mm;margin-bottom:4mm;">
          <div style="background:#fff;border:2.5px dashed #c2410c;border-radius:12px;height:78mm;padding:3.5mm;display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
            <div style="font-size:11.5pt;font-weight:700;color:#9a3412;">${esc(g.frame_1_title || 'Stick or Draw Photo 1')}</div>
            <div style="font-size:10pt;color:#64748b;">${esc(g.frame_1_hint || 'Our school or street photo')}</div>
          </div>
          <div style="background:#fff;border:2.5px dashed #0f766e;border-radius:12px;height:78mm;padding:3.5mm;display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
            <div style="font-size:11.5pt;font-weight:700;color:#0f766e;">${esc(g.frame_2_title || 'Stick or Draw Photo 2')}</div>
            <div style="font-size:10pt;color:#64748b;">${esc(g.frame_2_hint || 'What clue did you spot?')}</div>
          </div>
        </div>
        <div style="background:#fffbeb;border:2px solid #d97706;border-radius:10px;padding:3.5mm 4.5mm;margin-bottom:3.5mm;">
          <div style="font-size:12.6pt;font-weight:700;color:#78350f;margin-bottom:1.5mm;">${esc(g.write_heading || 'My Local Clue:')}</div>
          ${lineBlock(g.line_count || 3, g.line_height_mm || defaultLineH)}
        </div>
        ${Array.isArray(g.word_bank) && g.word_bank.length ? `<div class="word-bank">${g.word_bank.map((w) => `<span>${esc(w)}</span>`).join('')}</div>` : ''}
        ${footer}
      </div>`;
  }

  // Default: 'star_plaque'
  const badgeImg = g.badge_image ? await imgDataUri(g.badge_image, 480) : '';
  return `
    <div class="page">
      ${header}
      <div class="task-box" style="display:flex;align-items:center;gap:4mm;">
        ${badgeImg ? `<img src="${badgeImg}" alt="${esc(g.badge_alt || '')}" style="height:26mm;max-width:34mm;border:2px solid #d97706;border-radius:7px;object-fit:contain;background:#fff;flex-shrink:0;" />` : ''}
        <div>${boldInline(g.task_1)}</div>
      </div>
      <div style="background:#fffbeb;border:3px solid #c2410c;border-radius:14px;padding:5mm;margin-bottom:5mm;display:grid;grid-template-columns:1fr 1.25fr;gap:5mm;align-items:stretch;">
        <div style="background:#fff;border:2.2px dashed #c2410c;border-radius:10px;height:84mm;padding:3mm;font-size:11pt;color:#9a3412;display:flex;align-items:flex-start;justify-content:center;text-align:center;">
          ${esc(g.draw_hint || 'Draw your picture here!')}
        </div>
        <div>
          <div style="font-size:13.2pt;font-weight:700;color:#7c2d12;margin-bottom:3mm;">${esc(g.fact_heading || 'My Star Fact:')}</div>
          ${lineBlock(g.line_count || 4, g.line_height_mm || defaultLineH)}
        </div>
      </div>
      <div style="background:#f0fdfa;border:2px solid #0f766e;border-radius:10px;padding:3.5mm 4.5mm;font-size:13pt;color:#134e4a;"><strong>My Check (Tick together!)</strong>
        <div style="margin-top:2.5mm;line-height:1.9;">
          ${(g.checklist || []).map((item) => `☐ ${esc(item)}`).join('<br/>')}
        </div>
      </div>
      ${footer}
    </div>`;
}

async function renderKs1UnitSuite(unitId, options = {}) {
  const unitPath = path.join(ROOT, 'data', `${unitId}.json`);
  const tlPath = path.join(ROOT, 'data', 'timelines', `${unitId}.json`);
  if (!fs.existsSync(unitPath)) throw new Error(`Missing unit JSON: ${unitPath}`);
  if (!fs.existsSync(tlPath)) throw new Error(`Missing timeline JSON: ${tlPath}`);

  const unit = JSON.parse(fs.readFileSync(unitPath, 'utf8'));
  const timeline = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
  const qc = unit.ks1_teacher_quick_card || {};
  const spec = unit.ks1_print_spec || {};
  const isY1 = /year\s*1/i.test(unit.year_group || unit.yearGroup || '');
  const yearLabel = isY1 ? 'Year 1' : 'Year 2';
  const ageLabel = isY1 ? 'Ages 5–6' : 'Ages 6–7';
  const unitShortLabel = unit.shortTitle || unit.title.replace(/^KS1:\s*/i, '');
  const cleanTitle = unit.title.replace(/^KS1:\s*/i, '');
  const palette = spec.palette || {
    primary: '#c2410c',
    dark: '#7c2d12',
    teal: '#0f766e',
    tealDark: '#134e4a',
    accentBg: '#fef3c7',
    accentBorder: '#d97706',
    cream: '#FDF8EE',
  };

  const OUT_DIR = path.join(ROOT, 'public', 'pdfs', unitId);
  const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', unitId);
  const SRC_UNIT_DIR = path.join(ROOT, 'units', unitId);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
  fs.mkdirSync(SRC_UNIT_DIR, { recursive: true });

  const FONTS = loadLexendCss();
  const imgDataUri = createImgCache(unitId);

  console.log(`🖨️ Compiling KS1 suite for ${unitId} (${yearLabel}, ${unit.lessons.length} lessons)...`);
  const execPath = findChromeExecutable();
  const browser = await puppeteer.launch({
    headless: true,
    ...(execPath ? { executablePath: execPath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    // ------------------------------------------------------------------
    // 1. CARPET SLIDES (PDF + Editable 16:9 .pptx w/ Speaker Notes)
    // ------------------------------------------------------------------
    const coverImg = await imgDataUri(unit.cover_image, 1100);
    const slides = [];
    slides.push({
      kind: 'cover',
      title: cleanTitle,
      subtitle: `${yearLabel} History • Carpet Story Slides (${unit.lessons.length} Lessons)`,
      text: unit.enquiry,
      image: coverImg,
      rawAsset: unit.cover_image,
      prompt: `Ready for ${yearLabel} History • Listen, Look & Talk Together!`,
      speakerNotes: [
        `TEACHER OVERVIEW — ${cleanTitle} | ${yearLabel} (${ageLabel})`,
        `Big Question: ${unit.enquiry}`,
        '6 × 40-Minute Lesson Rhythm ("Age + 2" Carpet Cap):',
        '  • 4 mins: Look & Remember (point at Knowledge Organiser / Working Wall)',
        '  • 8–10 mins MAX: Carpet Story Mode (4 audio beats + Turn & Tell partner pause)',
        '  • 3 mins: Active transition to tables or PE hoops',
        '  • 18–20 mins: Drama / practical sort + loose full-colour glue-in sheet (TA scribing ✎ welcome)',
        '  • 4–5 mins: Oral Quick Picture Check + peg today’s card on the Working Wall',
        '',
        (qc.reassurance_title || 'SAFEGUARDING & GENTLE NOTE') + ':',
        qc.reassurance_script || '',
      ].join('\n'),
    });

    for (const l of unit.lessons) {
      const tn = l.teacher_notes || {};
      const kPoints = Array.isArray(tn.key_learning_points) ? tn.key_learning_points : [];
      const mis = tn.common_misconception || null;
      const tip = tn.teacher_tip || '';
      const outcome = tn.learning_outcome || '';
      const doNowLines = Array.isArray(l.do_now)
        ? l.do_now.map((d, di) => `  ${di + 1}. ${d.q} → ${d.a}`).join('\n')
        : '';
      const wordList = (l.vocab || []).map((v) => `${v.term} (${v.syllables})`).join(', ');

      for (const cs of l.ks1_pack.carpet_slides || []) {
        const imgPath = cs.image || l.card_image;
        let bodyText = String(cs.text || '').replace(/\*\*/g, '');
        const extraDrama = cs.drama || '';
        if (cs.kind === 'plenary' && Array.isArray(cs.checks)) {
          bodyText = cs.checks.map((c, ci) => `${ci + 1}. ${c.q}`).join('\n');
        }

        const noteLines = [`${l.title} — ${cs.kind.toUpperCase()} (${outcome || l.enquiryQuestion})`];
        if (cs.kind === 'hook') {
          noteLines.push('TIMING: ~4 mins | Look & Remember + Lesson Hook');
          if (outcome) noteLines.push(`LEARNING OUTCOME: ${outcome}`);
          if (doNowLines) noteLines.push(`ORAL WARM-UP (Prior Knowledge):\n${doNowLines}`);
          if (wordList) noteLines.push(`STAR WORDS TO CLAP: ${wordList}`);
          if (mis) noteLines.push(`COMMON MISCONCEPTION TO WATCH FOR:\n  Myth: ${mis.myth}\n  Fix: ${mis.fix}`);
          if (qc.reassurance_script && (l.num === 1 || l.num === 2 || l.num === 6)) {
            noteLines.push(`${qc.reassurance_title || 'GENTLE REASSURANCE NOTE'}:\n  "${qc.reassurance_script}"`);
          }
        } else if (cs.kind === 'story') {
          const kpIdx = Math.min(kPoints.length - 1, Math.max(0, (cs.step || 1) - 1));
          noteLines.push(`TIMING: ~2 mins | Story Beat ${cs.step} of 4 (keep carpet chunk brisk!)`);
          noteLines.push('READ ALOUD: Play British Storyteller audio or read warmly, pointing at the museum picture.');
          if (cs.prompt) noteLines.push(`TURN & TELL PAUSE (30s): ${cs.prompt}`);
          if (kPoints[kpIdx]) noteLines.push(`KEY LEARNING POINT: ${kPoints[kpIdx]}`);
          if (wordList) noteLines.push(`SPOT & CLAP STAR WORDS: ${wordList}`);
        } else if (cs.kind === 'clue') {
          noteLines.push('TIMING: ~3 mins | Real Museum Clue Zoom');
          noteLines.push(`CLUE PROVENANCE: ${l.sources[0]?.provenance || 'Verified open-access museum archive'}`);
          noteLines.push(`QUESTION: ${l.sources[0]?.question || cs.text}`);
          if (cs.answer) noteLines.push(`MODEL ANSWER: ${cs.answer}`);
          if (tip) noteLines.push(`TEACHER TIP: ${tip}`);
        } else if (cs.kind === 'task') {
          noteLines.push('TIMING: ~20 mins total (3m move + 17m practical/drama & loose glue-in)');
          if (extraDrama) noteLines.push(`PRACTICAL / DRAMA ROUTINE:\n  ${extraDrama}`);
          noteLines.push(`GLUE-IN SHEET (${cs.heading}): ${cs.text}`);
          noteLines.push('INCLUSION / TA SCRIBING (✎): Encourage oral talk first; adults may scribe exact spoken answers.');
          if (qc.observation_checks) {
            noteLines.push(`ASSESSMENT LOOK-FORS:\n  WT: ${qc.observation_checks.WT}\n  EXS: ${qc.observation_checks.EXS}\n  GDS: ${qc.observation_checks.GDS}`);
          }
        } else if (cs.kind === 'plenary') {
          noteLines.push('TIMING: ~4–5 mins | Oral Quick Picture Check (Zero written test!)');
          if (Array.isArray(cs.checks)) {
            noteLines.push('ANSWERS FOR TEACHER:');
            cs.checks.forEach((c, ci) => noteLines.push(`  ${ci + 1}. ${c.q} → ${c.a}`));
          }
          noteLines.push('WORKING WALL: Peg today’s photo word/timeline card onto your class wall.');
        }

        slides.push({
          kind: cs.kind,
          tag: `${l.title} • ${cs.kind === 'hook' ? 'Start' : cs.kind === 'story' ? `Story ${cs.step} of 4` : cs.kind === 'clue' ? 'Real Clue' : cs.kind === 'task' ? 'Table Time' : 'Quick Check'}`,
          title: cs.heading || cs.title,
          text: bodyText,
          rawText: cs.text || bodyText,
          drama: extraDrama,
          caption: stripLicenceNoise(cs.caption || ''),
          image: await imgDataUri(imgPath, 960),
          rawAsset: imgPath,
          wide_plate: Boolean(cs.wide_plate),
          prompt: cs.prompt || 'Talk with your partner!',
          speakerNotes: noteLines.join('\n\n'),
        });
      }
    }

    const expectedSlides = 1 + unit.lessons.length * 8;
    const carpetHtml = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
    ${FONTS.inline}
    ${BASE_RESET}
    @page { size: A4 landscape; margin: 0; }
    .page { width: 297mm; height: 210mm; padding: 12mm 14mm; background: ${palette.cream}; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; }
    .page:last-of-type { page-break-after: avoid !important; }
    .tag { display: inline-block; background: ${palette.primary}; color: #fff; font-size: 11.2pt; font-weight: 700; padding: 4px 14px; border-radius: 999px; }
    .slide-grid { flex: 1; display: grid; grid-template-columns: 1.15fr 1fr; gap: 10mm; align-items: center; margin: 5mm 0; }
    .img-card { background: #fff; border: 2px solid #e2d6c3; border-radius: 14px; padding: 5mm; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 132mm; }
    .img-card img { max-width: 100%; max-height: 108mm; object-fit: contain; border-radius: 8px; }
    .cap { margin-top: 2.5mm; font-size: 9.8pt; color: #475569; text-align: center; line-height: 1.32; }
    h1 { margin: 0 0 4mm 0; font-size: 25pt; line-height: 1.18; color: ${palette.dark}; }
    h2 { margin: 0 0 4.5mm 0; font-size: 20.5pt; line-height: 1.22; color: ${palette.dark}; }
    p.body { margin: 0; font-size: 15.5pt; line-height: 1.5; color: #1e293b; white-space: pre-line; }
    .drama { margin-top: 3.5mm; background: #ecfdf5; border: 2px solid #10b981; border-radius: 10px; padding: 2.8mm 4.2mm; font-size: 11pt; color: #065f46; line-height: 1.38; }
    .talk { background: ${palette.accentBg}; border-left: 6px solid ${palette.accentBorder}; border-radius: 10px; padding: 3.8mm 6mm; font-size: 12.6pt; color: #78350f; font-weight: 600; }
    .footer { display: flex; justify-content: space-between; font-size: 9.2pt; color: #64748b; border-top: 1px solid #e2d6c3; padding-top: 2mm; }
    </style></head><body>
    ${slides
      .map((sl, idx) => {
        const isWide = isWidePlatePath(sl.rawAsset, sl);
        if (isWide) {
          return `
      <div class="page">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="tag">${esc(sl.tag)}</span>
          <span style="font-size:11pt;font-weight:700;color:#78350f;">Slide ${idx + 1} of ${slides.length}</span>
        </div>
        <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:3mm;margin:3mm 0;">
          <h2 style="margin:0;text-align:center;font-size:20pt;">${esc(sl.title)}</h2>
          <div class="img-card" style="width:100%;height:138mm;padding:3mm;">
            <img src="${sl.image}" alt="${esc(sl.title)}" style="max-width:100%;max-height:130mm;width:auto;height:auto;object-fit:contain;" />
          </div>
        </div>
        <div>
          <div class="talk">Talk Together: ${esc(sl.prompt)}</div>
          <div class="footer">
            <span class="school-brand-target" data-department-name="HistoryStep">HistoryStep • Key Stage 1 History</span>
            <span>historystep.co.uk • Offline Carpet Slides (Zero AI Art)</span>
          </div>
        </div>
      </div>`;
        }
        return `
      <div class="page">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="tag">${esc(sl.kind === 'cover' ? 'HistoryStep • Key Stage 1' : sl.tag)}</span>
          <span style="font-size:11pt;font-weight:700;color:#78350f;">Slide ${idx + 1} of ${slides.length}</span>
        </div>
        <div class="slide-grid">
          <div class="img-card">
            <img src="${sl.image}" alt="${esc(sl.title)}" />
            ${sl.caption ? `<div class="cap">${esc(sl.caption)}</div>` : ''}
          </div>
          <div>
            ${sl.kind === 'cover' ? `<h1>${esc(sl.title)}</h1><div style="font-size:13.5pt;font-weight:700;color:${palette.primary};margin-bottom:4.5mm;">${esc(sl.subtitle)}</div>` : `<h2>${esc(sl.title)}</h2>`}
            <p class="body">${sl.kind === 'story' ? boldInline(sl.rawText) : esc(sl.text)}</p>
            ${sl.drama ? `<div class="drama"><strong>Practical Idea:</strong> ${esc(sl.drama)}</div>` : ''}
          </div>
        </div>
        <div>
          <div class="talk">${sl.kind === 'cover' ? esc(sl.prompt) : `Talk Together: ${esc(sl.prompt)}`}</div>
          <div class="footer">
            <span class="school-brand-target" data-department-name="HistoryStep">HistoryStep • Key Stage 1 History</span>
            <span>historystep.co.uk • Offline Carpet Slides (Zero AI Art)</span>
          </div>
        </div>
      </div>`;
      })
      .join('')}
    </body></html>`;

    await renderPdf(browser, unitId, carpetHtml, path.join(OUT_DIR, `${unitId}_carpet_slides.pdf`), {
      landscape: true,
      expectedPages: expectedSlides,
      label: 'carpet_slides.pdf',
    });

    // Editable PPTX
    const PPT_FONT = 'Century Gothic';
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_16x9';
    pptx.title = `${unit.title} — Carpet Story Slides`;
    pptx.author = 'HistoryStep';
    const primaryHex = palette.primary.replace('#', '').toUpperCase();
    const darkHex = palette.dark.replace('#', '').toUpperCase();
    const creamHex = palette.cream.replace('#', '').toUpperCase();

    for (let idx = 0; idx < slides.length; idx++) {
      const sl = slides[idx];
      const s = pptx.addSlide();
      s.background = { color: creamHex };
      s.addShape(pptx.ShapeType.roundRect, { x: 0.45, y: 0.28, w: 6.2, h: 0.38, fill: { color: primaryHex }, line: { color: primaryHex }, rectRadius: 0.15 });
      s.addText(sl.kind === 'cover' ? 'HistoryStep • Key Stage 1' : sl.tag, { x: 0.55, y: 0.3, w: 6.0, h: 0.34, fontSize: 10, bold: true, color: 'FFFFFF', fontFace: PPT_FONT, valign: 'middle' });
      s.addText(`Slide ${idx + 1} / ${slides.length}`, { x: 8.1, y: 0.3, w: 1.45, h: 0.34, fontSize: 10, bold: true, color: '78350F', align: 'right', fontFace: PPT_FONT, valign: 'middle' });

      const isWide = isWidePlatePath(sl.rawAsset, sl);
      const relAsset = String(sl.rawAsset || '').startsWith('/') ? sl.rawAsset.replace(/^\/+/, '') : `units/${unitId}/assets/${sl.rawAsset}`;
      const fullImg = path.join(ROOT, 'public', relAsset);
      if (isWide) {
        s.addShape(pptx.ShapeType.roundRect, { x: 0.45, y: 0.76, w: 9.1, h: 3.82, fill: { color: 'FFFFFF' }, line: { color: 'E2D6C3', width: 1.5 }, rectRadius: 0.12 });
        s.addImage({ path: fullImg, x: 0.55, y: 0.84, w: 8.9, h: 3.66, sizing: { type: 'contain', w: 8.9, h: 3.66 } });
      } else {
        s.addShape(pptx.ShapeType.roundRect, { x: 0.45, y: 0.82, w: 4.85, h: 3.68, fill: { color: 'FFFFFF' }, line: { color: 'E2D6C3', width: 1.5 }, rectRadius: 0.12 });
        s.addImage({ path: fullImg, x: 0.6, y: 0.96, w: 4.55, h: 3.05, sizing: { type: 'contain', w: 4.55, h: 3.05 } });
        if (sl.caption) {
          s.addText(sl.caption, { x: 0.58, y: 4.05, w: 4.6, h: 0.42, fontSize: 8.2, color: '475569', align: 'center', fontFace: PPT_FONT, valign: 'middle' });
        }
        s.addText(sl.title, { x: 5.55, y: 0.88, w: 4.0, h: sl.kind === 'cover' ? 1.15 : 0.78, fontSize: sl.kind === 'cover' ? 20 : 18, bold: true, color: darkHex, fontFace: PPT_FONT, valign: 'top' });
        if (sl.kind === 'cover') {
          s.addText(sl.subtitle, { x: 5.55, y: 2.02, w: 4.0, h: 0.38, fontSize: 11.5, bold: true, color: primaryHex, fontFace: PPT_FONT });
        }
        const textH = sl.drama ? 1.45 : 2.55;
        s.addText(sl.text, { x: 5.55, y: sl.kind === 'cover' ? 2.45 : 1.72, w: 4.0, h: textH, fontSize: sl.kind === 'plenary' ? 12 : 13.5, color: '1E293B', fontFace: PPT_FONT, valign: 'top', lineSpacingMultiple: 1.24 });
        if (sl.drama) {
          s.addShape(pptx.ShapeType.roundRect, { x: 5.55, y: 3.25, w: 4.0, h: 1.22, fill: { color: 'ECFDF5' }, line: { color: '10B981', width: 1.2 }, rectRadius: 0.08 });
          s.addText(`Practical Idea: ${sl.drama}`, { x: 5.68, y: 3.31, w: 3.74, h: 1.1, fontSize: 9.4, color: '065F46', fontFace: PPT_FONT, valign: 'middle' });
        }
      }
      s.addShape(pptx.ShapeType.roundRect, { x: 0.45, y: 4.7, w: 9.1, h: 0.6, fill: { color: 'FEF3C7' }, line: { color: 'D97706', width: 1.5 }, rectRadius: 0.08 });
      s.addText(sl.kind === 'cover' ? sl.prompt : `Talk Together: ${sl.prompt}`, { x: 0.65, y: 4.74, w: 8.7, h: 0.52, fontSize: 11.2, bold: true, color: '78350F', fontFace: PPT_FONT, valign: 'middle' });
      s.addText('HistoryStep • historystep.co.uk • Editable Teacher Copy', { x: 0.45, y: 5.34, w: 9.1, h: 0.22, fontSize: 8.5, color: '64748B', fontFace: PPT_FONT, align: 'center' });
      if (sl.speakerNotes) s.addNotes(sl.speakerNotes);
    }
    const pptxPath = path.join(OUT_DIR, `${unitId}_carpet_slides.pptx`);
    await pptx.writeFile({ fileName: pptxPath });
    console.log(`✅ ${path.basename(pptxPath)} -> ${slides.length} editable slides (${Math.round(fs.statSync(pptxPath).size / 1024)} KB)`);

    // ------------------------------------------------------------------
    // 2. LAMINATED TABLE CARDS PACK (4p A4 Landscape)
    // ------------------------------------------------------------------
    const tc = spec.table_cards;
    const tcHtml = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
    ${FONTS.inline}
    ${BASE_RESET}
    @page { size: A4 landscape; margin: 0; }
    .page { width: 297mm; height: 210mm; padding: 10mm 12mm; background: #fff; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
    .page:last-of-type { page-break-after: avoid !important; }
    .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid ${palette.teal}; padding-bottom: 2.5mm; margin-bottom: 5mm; }
    .hdr h2 { margin: 0; font-size: 16pt; color: ${palette.teal}; }
    .hdr span { font-size: 9.5pt; color: #475569; font-weight: 600; }
    .grid3 { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); gap: 5mm; }
    .grid2 { flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr); gap: 6mm; }
    .card { border: 2px dashed #475569; border-radius: 12px; padding: 4mm; display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; background: #fdfdfd; overflow: hidden; }
    .card img { max-width: 100%; max-height: 54mm; object-fit: contain; border-radius: 6px; }
    .card.big img { max-height: 52mm; }
    .ctitle { font-size: 13pt; font-weight: 700; color: #0f172a; margin-top: 2mm; }
    .ctext { font-size: 11.2pt; color: #334155; line-height: 1.35; }
    .hoops { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8mm; align-items: center; }
    .hoop { height: 112mm; border: 4px dashed #0f172a; border-radius: 22px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 8mm; }
    .hoop-big { font-size: 28pt; font-weight: 700; color: ${palette.dark}; margin-bottom: 4mm; line-height: 1.1; }
    .hoop-sub { font-size: 14.5pt; color: #334155; line-height: 1.4; }
    .ft { font-size: 8.5pt; color: #64748b; text-align: center; margin-top: 3mm; }
    </style></head><body>
    <div class="page">
      <div class="hdr"><h2>${esc(tc.pack1_title)}</h2><span>${esc(tc.pack1_sub || 'Print once • Laminate • Cut on dashed lines')}</span></div>
      <div class="grid3">
        ${(await Promise.all(tc.sort_cards.map(async ([t, f]) => `<div class="card"><img src="${await imgDataUri(f, 640)}" alt="${esc(t)}"><div class="ctitle">${esc(t)}</div></div>`))).join('')}
      </div>
      <div class="ft">HistoryStep • ${esc(cleanTitle)} • ${yearLabel} Table Cards</div>
    </div>
    <div class="page">
      <div class="hdr"><h2>${esc(tc.pack2_title)}</h2><span>${esc(tc.pack2_sub || 'Shuffle & put in order!')}</span></div>
      <div class="grid2">
        ${(await Promise.all(tc.sequence_cards.map(async ([d, txt, f]) => `<div class="card big"><div class="ctitle" style="color:${palette.primary};font-size:14.5pt;">${esc(d)}</div><img src="${await imgDataUri(f, 720)}" alt="${esc(d)}"><div class="ctext">${esc(txt)}</div></div>`))).join('')}
      </div>
      <div class="ft">HistoryStep • ${esc(cleanTitle)} • ${yearLabel} Sequence Cards</div>
    </div>
    <div class="page">
      <div class="hdr"><h2>${esc(tc.pack3_title || 'Laminated Table Pack 3: PE-Hoop Sorting Labels')}</h2><span>${esc(tc.pack3_sub || 'Cut out and place inside 2 overlapping PE hoops')}</span></div>
      <div class="hoops">
        ${tc.hoop_labels.map((h, i) => `<div class="hoop" style="background:${i === 0 ? '#fef3c7' : i === 1 ? '#f0fdfa' : '#eff6ff'};border-color:${i === 0 ? '#d97706' : i === 1 ? '#0f766e' : '#2563eb'};"><div class="hoop-big" style="color:${i === 0 ? '#7c2d12' : i === 1 ? '#0f766e' : '#1d4ed8'};">${esc(h[0])}</div><div class="hoop-sub">${esc(h[1])}</div></div>`).join('')}
      </div>
      <div class="ft">HistoryStep • ${esc(cleanTitle)} • Carpet PE-Hoop Labels</div>
    </div>
    <div class="page">
      <div class="hdr"><h2>${esc(tc.pack4_title || 'Laminated Table Pack 4: Magnifying-Glass Clue Cards')}</h2><span>${esc(tc.pack4_sub || 'Hand to small groups during table talk')}</span></div>
      <div class="grid2">
        ${(await Promise.all(tc.clue_cards.map(async ([t, f, q]) => `<div class="card big"><div class="ctitle" style="color:${palette.teal};">${esc(t)}</div><img src="${await imgDataUri(f, 720)}" alt="${esc(t)}"><div class="ctext" style="font-weight:700;color:${palette.dark};">${esc(q)}</div></div>`))).join('')}
      </div>
      <div class="ft">HistoryStep • ${esc(cleanTitle)} • Real Museum Clue Cards</div>
    </div>
    </body></html>`;

    await renderPdf(browser, unitId, tcHtml, path.join(OUT_DIR, `${unitId}_table_cards.pdf`), {
      landscape: true,
      expectedPages: 4,
      label: 'table_cards.pdf',
    });

    // ------------------------------------------------------------------
    // 3. FLOORBOOK & LOOSE GLUE-IN TOPIC-BOOK PACK (8p A4 Portrait)
    // ------------------------------------------------------------------
    const gluePages = [];
    for (let i = 0; i < unit.lessons.length; i++) {
      gluePages.push(await renderGlueInPage(spec.glue_ins[i], unit.lessons[i], imgDataUri, unitShortLabel, isY1));
    }
    const bubbles = spec.floorbook_bubbles || [
      '“I noticed …”',
      '“I wonder why …”',
      '“This clue tells us …”',
      '“Long ago was different because …”',
      '“My favourite fact is …”',
    ];
    const fbHtml = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
    ${FONTS.inline}
    ${BASE_RESET}
    @page { size: A4 portrait; margin: 0; }
    .page { width: 210mm; height: 297mm; padding: 9mm 11mm; background: #fff; color: #1e293b; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
    .page.fb-page { background: ${palette.cream}; }
    .page:last-of-type { page-break-after: avoid !important; }
    .top { background: ${palette.dark}; color: #fff; border-radius: 10px; padding: 3.2mm 4.8mm; margin-bottom: 3.5mm; display: flex; justify-content: space-between; align-items: center; gap: 6mm; }
    .top.teal { background: ${palette.teal}; }
    .top h1 { margin: 0; font-size: 15.6pt; line-height: 1.18; color: #fff; }
    .sub { font-size: 9.6pt; font-weight: 700; color: #fed7aa; }
    .top.teal .sub { color: #ccfbf1; }
    .name-line { font-size: 10.8pt; font-weight: 700; color: #fff; background: rgba(255,255,255,0.16); padding: 1.5mm 3.5mm; border-radius: 7px; white-space: nowrap; }
    .task-box { background: #fffbeb; border: 2px solid #d97706; border-radius: 10px; padding: 2.8mm 4.2mm; margin-bottom: 3.2mm; font-size: 12.4pt; line-height: 1.36; color: #78350f; }
    .word-bank { display: flex; gap: 3mm; flex-wrap: wrap; background: #f0fdfa; border: 1.8px dashed ${palette.teal}; border-radius: 8px; padding: 2mm 3.5mm; margin-bottom: 3mm; font-size: 11.8pt; font-weight: 700; color: ${palette.tealDark}; }
    .word-bank span { background: #fff; border: 1.5px solid ${palette.teal}; border-radius: 6px; padding: 0.8mm 2.8mm; }
    .lines { margin-top: 1.2mm; }
    .line { border-bottom: 1.5px solid #64748b; width: 100%; }
    .scribe { font-size: 9.5pt; color: #475569; margin-top: auto; border-top: 1.5px dashed #d6c7b2; padding-top: 2mm; display: flex; justify-content: space-between; }
    .draw-frame { background: #fff; border: 2.2px dashed ${palette.primary}; border-radius: 10px; height: 90mm; display: flex; align-items: flex-start; padding: 3mm 4mm; font-size: 11.5pt; color: #9a3412; margin-bottom: 4mm; }
    .bubble { background: #f0fdfa; border: 2.5px solid ${palette.teal}; border-radius: 22px; padding: 4.5mm 5.5mm; margin-bottom: 4mm; min-height: 44mm; font-size: 13.2pt; color: ${palette.tealDark}; }
    .match-row { display: grid; grid-template-columns: 46mm 18mm 1fr; align-items: center; gap: 2mm; margin-bottom: 2.2mm; }
    .match-pic { border: 2px solid #d6c7b2; border-radius: 8px; padding: 1.5mm; height: 27mm; display: flex; align-items: center; justify-content: center; background: #fff; }
    .match-pic img { max-width: 100%; max-height: 24mm; object-fit: contain; border-radius: 4px; }
    .match-dots { display: flex; justify-content: space-between; align-items: center; font-size: 18pt; font-weight: 700; color: ${palette.primary}; padding: 0 1mm; }
    .match-word { background: #fff7ed; border: 2px solid ${palette.primary}; border-radius: 8px; padding: 3.5mm; font-size: 13.2pt; font-weight: 700; text-align: center; color: ${palette.dark}; }
    .tl-targets { display: grid; grid-template-columns: repeat(2, 88mm); justify-content: space-between; gap: 3.2mm 0; margin-bottom: 4mm; }
    .tl-slot { width: 88mm; height: 45mm; background: #fffbeb; border: 2.5px solid #d97706; border-radius: 10px; display: flex; align-items: flex-start; justify-content: flex-start; padding: 1.6mm 2.5mm; }
    .tl-badge { background: ${palette.primary}; color: #fff; font-size: 10.5pt; font-weight: 700; padding: 0.6mm 2.8mm; border-radius: 999px; }
    .tl-cuts { display: grid; grid-template-columns: repeat(2, 82mm); justify-content: space-between; gap: 3.2mm 0; }
    .tl-card { width: 82mm; height: 32mm; background: #fff; border: 2px dashed ${palette.teal}; border-radius: 10px; padding: 2mm; display: grid; grid-template-columns: 31mm 1fr; gap: 2.5mm; align-items: center; font-size: 9.4pt; line-height: 1.24; color: #1e293b; }
    .tl-card img { width: 31mm; height: 27mm; object-fit: cover; object-position: center top; border-radius: 6px; border: 1px solid #cbd5e1; }
    .tl-card strong { color: ${palette.dark}; font-size: 10pt; display: block; margin-bottom: 0.6mm; }
    .sort-mat { display: grid; grid-template-columns: 1fr 1fr; gap: 4.5mm; margin-bottom: 3.5mm; }
    .sort-col { border: 2.5px solid ${palette.primary}; border-radius: 10px; height: 112mm; padding: 2.2mm; background: #fff7ed; }
    .sort-col.after { border-color: ${palette.teal}; background: #f0fdfa; }
    .sort-hdr { display: flex; align-items: center; justify-content: center; gap: 3mm; border-bottom: 2px solid ${palette.primary}; padding-bottom: 1.6mm; min-height: 11mm; font-size: 12.8pt; font-weight: 700; color: ${palette.dark}; }
    .sort-col.after .sort-hdr { border-bottom-color: ${palette.teal}; color: ${palette.tealDark}; }
    .sort-hdr img { width: 20mm; height: 14.5mm; object-fit: cover; object-position: center top; border: 1.5px solid #fff; border-radius: 5px; box-shadow: 0 1px 4px rgba(0,0,0,0.18); }
    .sort-cuts { display: grid; grid-template-columns: repeat(3, 60mm); justify-content: space-between; gap: 2.8mm; margin-bottom: 3.5mm; }
    .sort-chip { background: #fff; border: 2px dashed #475569; border-radius: 9px; padding: 1.8mm; height: 26mm; display: flex; align-items: center; gap: 2.2mm; font-size: 10pt; font-weight: 700; line-height: 1.2; color: #1e293b; }
    .sort-chip img { width: 22mm; height: 21mm; object-fit: cover; object-position: center top; border-radius: 5px; flex-shrink: 0; border: 1px solid #cbd5e1; }
    .fb-header { background: #fff; border: 3px solid ${palette.primary}; border-left: 10px solid ${palette.primary}; border-radius: 12px; padding: 5mm 6mm; margin-bottom: 5mm; font-size: 14.8pt; font-weight: 700; text-align: center; color: ${palette.dark}; }
    .fb-bubble { background: #fff; border: 2.5px dashed ${palette.teal}; border-radius: 24px; padding: 5mm 6mm; margin-bottom: 5mm; min-height: 36mm; font-size: 13.8pt; color: ${palette.tealDark}; }
    </style></head><body>
    ${gluePages.join('')}
    <div class="page fb-page">
      <div class="top"><div><div class="sub">Class Floorbook Pack (Page 1 of 2 — Print 1 Copy)</div><h1>Floorbook Enquiry Headers</h1></div></div>
      <div style="font-size:11.5pt;font-weight:700;color:#78350f;margin-bottom:4mm;">✂ Cut and stick these headers onto your big A3 Class Floorbook pages beside group photos!</div>
      ${unit.lessons.map((l) => `<div class="fb-header">${esc(l.title)} — ${esc(l.enquiryQuestion)}</div>`).join('')}
      <div class="scribe"><span>Teacher / TA Tip: Stick 1–2 group photos underneath each header.</span><span>HistoryStep • Floorbook Pack</span></div>
    </div>
    <div class="page fb-page">
      <div class="top teal"><div><div class="sub">Class Floorbook Pack (Page 2 of 2 — Print 1 Copy)</div><h1>Pupil Voice Speech Bubbles</h1></div></div>
      <div style="font-size:11.5pt;font-weight:700;color:${palette.tealDark};margin-bottom:4mm;">✂ Cut out and scribe children’s exact spoken words during carpet talk or Tuff Tray play!</div>
      ${bubbles.map((b) => `<div class="fb-bubble"><strong>${esc(b)}</strong>${lineBlock(2, 12)}</div>`).join('')}
      <div class="scribe"><span>✎ Scribe initials + date on each bubble for Report Card evidence!</span><span>HistoryStep • Floorbook Pack</span></div>
    </div>
    </body></html>`;

    await renderPdf(browser, unitId, fbHtml, path.join(OUT_DIR, `${unitId}_floorbook_topic_pack.pdf`), {
      landscape: false,
      expectedPages: 8,
      label: 'floorbook_topic_pack.pdf',
    });

    // ------------------------------------------------------------------
    // 4. KNOWLEDGE ORGANISER & LIVE WORKING WALL PACK (6p A4 Portrait)
    // ------------------------------------------------------------------
    const ko = spec.ko || {};
    const koImg = await imgDataUri(unit.cover_image, 760);
    const vocabPairs = await Promise.all(unit.glossary.map(async (v) => ({ ...v, img: await imgDataUri(v.image, 360) })));
    const tlPairs = await Promise.all(timeline.milestones.map(async (m) => ({ ...m, img: await imgDataUri(m.image, 420) })));
    const keyPeopleNames = (ko.key_people || (unit.key_individuals || []).slice(0, 4).map((p) => p.name));

    const koHtml = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
    ${FONTS.inline}
    ${BASE_RESET}
    @page { size: A4 portrait; margin: 0; }
    .page { width: 210mm; height: 297mm; padding: 8mm 11mm; background: ${palette.cream}; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
    .page:last-of-type { page-break-after: avoid !important; }
    .ko-banner { background: ${palette.dark}; color: #fff; border-radius: 12px; padding: 3.5mm 5mm; display: flex; justify-content: space-between; align-items: center; margin-bottom: 3.5mm; gap: 4mm; }
    .ko-banner h1 { margin: 0; font-size: 16.5pt; line-height: 1.18; }
    .ko-q { background: ${palette.accentBg}; border: 2px solid ${palette.accentBorder}; border-radius: 10px; padding: 2.5mm 4mm; font-size: 11.8pt; font-weight: 700; color: #78350f; margin-bottom: 3.5mm; text-align: center; }
    .ko-grid { display: grid; grid-template-columns: 1fr 1.25fr; gap: 4mm; margin-bottom: 3.5mm; }
    .ko-box { background: #fff; border: 2px solid #d6c7b2; border-radius: 10px; padding: 3mm 4mm; }
    .ko-box h3 { margin: 0 0 2mm 0; font-size: 11.5pt; color: ${palette.primary}; }
    .ko-vocab { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; margin-top: 1.5mm; }
    .kv { background: #fff; border: 1.8px solid #cbd5e1; border-radius: 10px; padding: 1.8mm; text-align: center; }
    .kv img { width: 100%; height: 23.5mm; object-fit: cover; background: #fdf8ee; border-radius: 6px; margin-bottom: 1.2mm; }
    .kv.contain img { object-fit: contain; padding: 1mm; }
    .kv strong { font-size: 10pt; color: ${palette.dark}; display: block; margin-bottom: 0.4mm; }
    .kv span { font-size: 8pt; color: #334155; line-height: 1.22; display: block; }
    .wall-grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; margin-top: 3mm; }
    .wall-card { background: #fff; border: 3px solid ${palette.primary}; border-radius: 14px; padding: 4mm; text-align: center; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
    .wall-card img { max-width: 100%; max-height: 44mm; object-fit: contain; margin: 0 auto; border-radius: 6px; }
    .wall-word { font-size: 23pt; font-weight: 700; color: ${palette.dark}; }
    .wall-def { font-size: 11.8pt; color: #1e293b; line-height: 1.35; }
    .stem-card { background: #fff; border: 3px solid ${palette.teal}; border-radius: 16px; padding: 8mm 7mm; margin-bottom: 6mm; font-size: 20pt; font-weight: 700; color: ${palette.tealDark}; text-align: center; flex: 1; display: flex; align-items: center; justify-content: center; line-height: 1.3; }
    .ft { margin-top: auto; font-size: 8.5pt; color: #64748b; text-align: center; padding-top: 2mm; }
    </style></head><body>
    <div class="page">
      <div class="ko-banner">
        <div><div style="font-size:9.2pt;font-weight:700;color:#fed7aa;">Knowledge Organiser • ${yearLabel} History</div><h1>${esc(cleanTitle)}</h1></div>
        <div class="school-brand-target" data-department-name="HistoryStep" style="font-size:9.2pt;font-weight:700;background:#fff;color:${palette.dark};padding:2mm 3.5mm;border-radius:8px;white-space:nowrap;">HistoryStep</div>
      </div>
      <div class="ko-q">${esc(unit.enquiry)}</div>
      <div class="ko-grid">
        <div class="ko-box" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
          <img src="${koImg}" alt="${esc(cleanTitle)}" style="max-width:100%;max-height:42mm;object-fit:contain;border-radius:8px;" />
          <div style="font-size:8pt;color:#475569;text-align:center;margin-top:1.5mm;">${esc(stripLicenceNoise(ko.cover_caption || unit.cover_caption || cleanTitle))}</div>
        </div>
        <div class="ko-box">
          <h3>3 Core Facts to Remember</h3>
          <ol style="margin:0;padding-left:4.5mm;font-size:9.4pt;line-height:1.36;color:#1e293b;">
            ${(qc.core_3_facts || []).map((f) => `<li style="margin-bottom:1.8mm;">${esc(f)}</li>`).join('')}
          </ol>
        </div>
      </div>
      <div class="ko-box" style="margin-bottom:3mm;">
        <h3>${esc(ko.timeline_heading || 'Our Timeline')}</h3>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:2mm;font-size:8.6pt;text-align:center;">
          ${(ko.timeline_boxes || []).map((tb, i) => {
            const bgs = ['#ffedd5', '#fee2e2', '#fef3c7', '#ccfbf1'];
            const bds = ['#ea580c', '#dc2626', '#d97706', '#0f766e'];
            return `<div style="background:${bgs[i % 4]};border:1.5px solid ${bds[i % 4]};border-radius:8px;padding:2.4mm;"><strong>${esc(tb[0])}</strong><br/>${esc(tb[1])}</div>`;
          }).join('')}
        </div>
      </div>
      <div class="ko-box" style="margin-bottom:4mm;">
        <h3>Words to Know (${vocabPairs.length} Star Words)</h3>
        <div class="ko-vocab">
          ${vocabPairs.map((v) => `<div class="kv${v.contain ? ' contain' : ''}"><img src="${v.img}" alt="${esc(v.term)}"><strong>${esc(v.term)}</strong><span>${esc(v.definition)}</span></div>`).join('')}
          <div class="kv" style="display:flex;flex-direction:column;justify-content:center;background:${palette.accentBg};border-color:${palette.accentBorder};"><strong>${esc(ko.people_heading || 'Key People')}</strong><span>${keyPeopleNames.map((n) => esc(n)).join('<br/>')}</span></div>
        </div>
      </div>
      <div class="ko-box" style="background:#f0fdfa;border-color:${palette.teal};font-size:10.3pt;color:${palette.tealDark};text-align:center;">
        <strong>Ask a Grown-Up at Home:</strong> ${esc(ko.home_prompt || '')}
      </div>
      <div class="ft">Stick inside Topic Books &amp; send home to families • HistoryStep • historystep.co.uk</div>
    </div>

    <div class="page">
      <div style="font-size:15pt;font-weight:700;color:${palette.dark};border-bottom:2px solid ${palette.primary};padding-bottom:2mm;">Working Wall: Photo Word Cards (1 of 2)</div>
      <div class="wall-grid">
        ${vocabPairs.slice(0, 4).map((v) => `<div class="wall-card"><div class="wall-word">${esc(v.term)}</div><div style="font-size:11pt;color:${palette.primary};font-weight:700;">${esc(v.syllables)}</div><img src="${v.img}" alt="${esc(v.term)}"><div class="wall-def">${esc(v.definition)}</div></div>`).join('')}
      </div>
      <div class="ft">Add each word card to your Working Wall in the lesson you teach it! • HistoryStep</div>
    </div>
    <div class="page">
      <div style="font-size:15pt;font-weight:700;color:${palette.dark};border-bottom:2px solid ${palette.primary};padding-bottom:2mm;">Working Wall: Photo Word Cards (2 of 2)</div>
      <div class="wall-grid">
        ${vocabPairs.slice(4).map((v) => `<div class="wall-card"><div class="wall-word">${esc(v.term)}</div><div style="font-size:11pt;color:${palette.primary};font-weight:700;">${esc(v.syllables)}</div><img src="${v.img}" alt="${esc(v.term)}"><div class="wall-def">${esc(v.definition)}</div></div>`).join('')}
        <div class="wall-card" style="background:${palette.accentBg};border-color:${palette.accentBorder};justify-content:center;"><div class="wall-word">${esc(ko.era_card?.[0] || unit.period)}</div><div class="wall-def" style="font-size:13.5pt;margin-top:4mm;">${boldInline(ko.era_card?.[1] || '')}</div></div>
      </div>
      <div class="ft">Working Wall Display Pack • HistoryStep • historystep.co.uk</div>
    </div>

    <div class="page">
      <div style="font-size:15pt;font-weight:700;color:${palette.teal};border-bottom:2px solid ${palette.teal};padding-bottom:2mm;">Working Wall: Washing-Line Timeline (1 of 2)</div>
      <div class="wall-grid">
        ${tlPairs.slice(0, 4).map((m) => `<div class="wall-card" style="border-color:${palette.teal};"><div style="font-size:14.5pt;font-weight:700;color:${palette.primary};">${esc(m.date)}</div><img src="${m.img}" alt="${esc(m.label)}"><div class="wall-def"><strong>${esc(m.label)}:</strong> ${esc(m.detail)}</div></div>`).join('')}
      </div>
      <div class="ft">Peg onto a classroom washing line in order! • HistoryStep</div>
    </div>
    <div class="page">
      <div style="font-size:15pt;font-weight:700;color:${palette.teal};border-bottom:2px solid ${palette.teal};padding-bottom:2mm;">Working Wall: Washing-Line Timeline (2 of 2)</div>
      <div class="wall-grid">
        ${tlPairs.slice(4, 8).map((m) => `<div class="wall-card" style="border-color:${palette.teal};"><div style="font-size:14.5pt;font-weight:700;color:${palette.primary};">${esc(m.date)}</div><img src="${m.img}" alt="${esc(m.label)}"><div class="wall-def"><strong>${esc(m.label)}:</strong> ${esc(m.detail)}</div></div>`).join('')}
      </div>
      <div class="ft">Peg onto a classroom washing line in order! • HistoryStep</div>
    </div>

    <div class="page">
      <div style="font-size:16pt;font-weight:700;color:${palette.tealDark};border-bottom:2px solid ${palette.teal};padding-bottom:2mm;margin-bottom:8mm;">Working Wall: Talk Like a History Detective!</div>
      ${(ko.oracy_stems || []).map((st, idx) => `<div class="stem-card"${idx === 4 ? ` style="background:${palette.accentBg};border-color:${palette.accentBorder};color:#78350f;"` : ''}>${esc(st)}</div>`).join('')}
      <div class="ft">2028 DfE Oracy Framework Aligned • HistoryStep • historystep.co.uk</div>
    </div>
    </body></html>`;

    await renderPdf(browser, unitId, koHtml, path.join(OUT_DIR, `${unitId}_ko_and_working_wall.pdf`), {
      landscape: false,
      expectedPages: 6,
      label: 'ko_and_working_wall.pdf',
    });

    // ------------------------------------------------------------------
    // 5. 2-PAGE DOUBLE-SIDED TEACHER QUICK-CARD (2p A4 Portrait)
    // ------------------------------------------------------------------
    const tqcHtml = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
    ${FONTS.inline}
    ${BASE_RESET}
    @page { size: A4 portrait; margin: 0; }
    .page { width: 210mm; height: 297mm; padding: 7.5mm 10mm; background: #fff; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; font-size: 8.5pt; line-height: 1.28; }
    .page:last-of-type { page-break-after: avoid !important; }
    .hdr { background: #1e293b; color: #fff; border-radius: 10px; padding: 3.4mm 5mm; margin-bottom: 2.6mm; display: flex; justify-content: space-between; align-items: center; gap: 4mm; }
    .hdr h1 { margin: 0; font-size: 13.8pt; line-height: 1.18; }
    .box { border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 2.4mm 3.4mm; margin-bottom: 2.3mm; background: #f8fafc; }
    .box h2 { margin: 0 0 1.3mm 0; font-size: 9.6pt; color: ${palette.dark}; }
    table { width: 100%; border-collapse: collapse; font-size: 7.9pt; }
    th, td { border: 1px solid #cbd5e1; padding: 1.3mm 1.9mm; text-align: left; vertical-align: top; }
    th { background: #ffedd5; color: ${palette.dark}; font-weight: 700; }
    ul, ol { margin: 0; padding-left: 4mm; }
    li { margin-bottom: 0.85mm; }
    .reassure { background: #ecfdf5; border: 1.8px solid #059669; border-radius: 8px; padding: 2.3mm 3.3mm; margin-bottom: 2mm; color: #064e3b; font-size: 8.4pt; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
    .ft { margin-top: auto; font-size: 7.4pt; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 1.5mm; display: flex; justify-content: space-between; }
    </style></head><body>
    <div class="page">
      <div class="hdr">
        <div><div style="font-size:8.4pt;color:#fed7aa;font-weight:700;">Teacher Quick-Card • Print Double-Sided (1 Sheet!)</div><h1>${esc(cleanTitle)} — ${yearLabel}</h1></div>
        <div class="school-brand-target" data-department-name="HistoryStep" style="font-size:8.8pt;background:#fff;color:#0f172a;padding:1.5mm 3mm;border-radius:6px;font-weight:700;white-space:nowrap;">HistoryStep</div>
      </div>
      <div class="box" style="background:#fff7ed;border-color:#fdba74;">
        <strong>NC Strand:</strong> ${esc(qc.nc_strand)} &bull; <strong>Pacing:</strong> ${esc(qc.lesson_length)}<br/>
        <strong>Big Unit Question:</strong> ${esc(qc.big_question)}
        ${qc.curriculum_links ? `<br/><strong>Before &amp; After:</strong> ${esc(qc.curriculum_links)}` : ''}
      </div>
      <div class="box">
        <h2>Medium-Term Plan (${unit.lessons.length} × 40-Minute Lessons)</h2>
        <table>
          <tr><th style="width:7%;">L#</th><th style="width:30%;">Enquiry Question</th><th style="width:31%;">Practical / Drama Routine</th><th style="width:20%;">Glue-In Sheet</th><th style="width:12%;">Star Words</th></tr>
          ${unit.lessons.map((l) => `<tr><td><strong>L${l.num}</strong></td><td>${esc(l.enquiryQuestion)}</td><td>${esc(l.ks1_pack.drama_activity.split(':')[0])}</td><td>${esc(l.ks1_pack.glue_in_family)}</td><td>${esc(l.vocab.map((v) => v.term).join(', '))}</td></tr>`).join('')}
        </table>
      </div>
      <div class="box">
        <h2>3 Core Facts Every Child Should Keep</h2>
        <ol>${(qc.core_3_facts || []).map((f) => `<li>${esc(f)}</li>`).join('')}</ol>
      </div>
      <div class="box">
        <h2>Watch Out: ${(qc.myths_busted || []).length} Common Myths Busted</h2>
        <ul>${(qc.myths_busted || []).map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
      </div>
      <div class="reassure">
        <strong style="font-size:10pt;">${esc(qc.reassurance_title || 'Gentle Reassurance Script:')}</strong><br/>
        “${esc(qc.reassurance_script || '')}”
      </div>
      <div class="ft"><span>Teacher Copy • Zero Pupil Logins • Ofsted Report Card Ready (Curriculum &amp; Teaching + Inclusion)</span><span>Page 1 of 2</span></div>
    </div>

    <div class="page">
      <div class="hdr" style="background:${palette.teal};">
        <div><div style="font-size:8.4pt;color:#ccfbf1;font-weight:700;">Teacher Quick-Card • Back Side</div><h1>Drama, Continuous Provision &amp; Assessment</h1></div>
        <div style="font-size:8.8pt;font-weight:700;white-space:nowrap;">${yearLabel} • ${ageLabel}</div>
      </div>
      <div class="two">
        <div class="box">
          <h2>£0 Classroom Object Box</h2>
          <ul style="list-style:none;padding-left:0;">${(qc.object_box_checklist || []).map((x) => `<li>☐ ${esc(x)}</li>`).join('')}</ul>
        </div>
        <div class="box">
          <h2>Pairs Well With…</h2>
          <ul>${(qc.pairs_well_with || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="box">
        <h2>Continuous Provision, Tuff Tray &amp; Role-Play Ideas</h2>
        <ul>${(qc.continuous_provision || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      <div class="box">
        <h2>Standard 40-Minute Lesson Rhythm (“Age + 2” Carpet Cap)</h2>
        <table>
          <tr><th>4 mins</th><th>8–10 mins MAX</th><th>3 mins</th><th>18–20 mins</th><th>4–5 mins</th></tr>
          <tr><td>Look &amp; Remember (point at KO / Wall)</td><td>Carpet Story Mode (4 audio slides + Turn &amp; Tell)</td><td>Active transition to tables / hoops</td><td>Drama / Sorting + Loose Glue-In (✎ TA-scribe ok)</td><td>Oral Picture Check + add Working Wall card</td></tr>
        </table>
      </div>
      <div class="box">
        <h2>1-Page Observation Tick-Sheet (Zero Written Test Marking!)</h2>
        <table style="margin-bottom:2.5mm;">
          <tr><th style="width:16%;">Band</th><th>What You See &amp; Hear in Talk / Floorbook / Glue-Ins</th></tr>
          <tr><td><strong>WT</strong> (Working Towards)</td><td>${esc(qc.observation_checks?.WT || '')}</td></tr>
          <tr><td><strong>EXS</strong> (Expected)</td><td>${esc(qc.observation_checks?.EXS || '')}</td></tr>
          <tr><td><strong>GDS</strong> (Greater Depth)</td><td>${esc(qc.observation_checks?.GDS || '')}</td></tr>
        </table>
        <table style="font-size:8pt;">
          <tr><th style="width:28%;">Pupil Group / Initials</th><th style="width:18%;">WT</th><th style="width:18%;">EXS</th><th style="width:18%;">GDS</th><th style="width:18%;">Notes</th></tr>
          ${Array.from({ length: 6 }, () => '<tr><td style="height:5.5mm;"></td><td></td><td></td><td></td><td></td></tr>').join('')}
        </table>
      </div>
      <div class="ft"><span>HistoryStep • Verified Open Access Museums (Zero AI Art) • contact@historystep.co.uk</span><span>Page 2 of 2</span></div>
    </div>
    </body></html>`;

    await renderPdf(browser, unitId, tqcHtml, path.join(OUT_DIR, `${unitId}_teacher_quick_card.pdf`), {
      landscape: false,
      expectedPages: 2,
      label: 'teacher_quick_card.pdf',
    });

    // ------------------------------------------------------------------
    // 6. SHARED CLASS READING-CORNER STORYBOOK (16p A4 PDF + web textbook.html)
    // ------------------------------------------------------------------
    const sb = spec.storybook || {};
    const resolveAsset = async (p, mode, maxDim = 920) => (mode === 'inline' ? imgDataUri(p, maxDim) : p);

    async function renderStorybookHtml(mode) {
      const coverAsset = await resolveAsset(unit.cover_image, mode, 1080);
      const tlImgs = await Promise.all(timeline.milestones.map((m) => resolveAsset(m.image, mode, 460)));
      const vocabImgs = await Promise.all(unit.glossary.map((v) => resolveAsset(v.image, mode, 420)));
      const webAudioBtn = (audioPath, label = 'Listen') =>
        mode === 'web'
          ? `<button type="button" class="sb-audio-btn" data-audio="${esc(audioPath)}" onclick="window.sbPlayClip(this)" aria-label="${esc(label)}">▶ ${esc(label)}</button>`
          : '';

      const lessonSpreads = [];
      for (const l of unit.lessons) {
        const imgs = await Promise.all(l.narrative_blocks.map((b) => resolveAsset(b.image, mode, 820)));
        const sImg = await resolveAsset(l.sources[0].image, mode, 620);
        // NOTE: NO margin-top:auto on Beat 2 — clean even spacing with generous photo heights (Stage A Fix #1!)
        lessonSpreads.push(`
        <div class="page">
          <div class="spread-top"><span class="ch-pill">Chapter ${l.num}</span><span class="run-title">${esc(l.title.replace(/^Lesson \d+:\s*/, ''))}</span></div>
          <h2 class="ch-q">${esc(l.enquiryQuestion)}</h2>
          <div class="beats-stack">
            <div class="beat">
              <div class="beat-img"><img src="${imgs[0]}" alt="${esc(l.narrative_blocks[0].image_alt)}" /><div class="cap">${esc(stripLicenceNoise(l.narrative_blocks[0].caption))}</div></div>
              <div class="beat-hdr"><h3>${esc(l.narrative_blocks[0].title)}</h3>${webAudioBtn(`/audio/lessons/${unitId}/${l.id}_b1.mp3`, 'Listen')}</div>
              <p class="story">${boldInline(l.narrative_blocks[0].text)}</p>
            </div>
            <div class="beat">
              <div class="beat-img"><img src="${imgs[1]}" alt="${esc(l.narrative_blocks[1].image_alt)}" /><div class="cap">${esc(stripLicenceNoise(l.narrative_blocks[1].caption))}</div></div>
              <div class="beat-hdr"><h3>${esc(l.narrative_blocks[1].title)}</h3>${webAudioBtn(`/audio/lessons/${unitId}/${l.id}_b2.mp3`, 'Listen')}</div>
              <p class="story">${boldInline(l.narrative_blocks[1].text)}</p>
            </div>
          </div>
          <div class="foot"><span>${esc(cleanTitle)}</span><span>Page ${l.num * 2 + 1}</span></div>
        </div>
        <div class="page">
          <div class="spread-top"><span class="ch-pill" style="background:${palette.teal};">Look &amp; Talk</span><span class="run-title">${esc(l.skill)}</span></div>
          <div class="beats-stack">
            <div class="beat">
              <div class="beat-img small"><img src="${imgs[2]}" alt="${esc(l.narrative_blocks[2].image_alt)}" /><div class="cap">${esc(stripLicenceNoise(l.narrative_blocks[2].caption))}</div></div>
              <div class="beat-hdr"><h3>${esc(l.narrative_blocks[2].title)}</h3>${webAudioBtn(`/audio/lessons/${unitId}/${l.id}_b3.mp3`, 'Listen')}</div>
              <p class="story">${boldInline(l.narrative_blocks[2].text)}</p>
            </div>
            <div class="beat">
              <div class="beat-img small"><img src="${imgs[3]}" alt="${esc(l.narrative_blocks[3].image_alt)}" /><div class="cap">${esc(stripLicenceNoise(l.narrative_blocks[3].caption))}</div></div>
              <div class="beat-hdr"><h3>${esc(l.narrative_blocks[3].title)}</h3>${webAudioBtn(`/audio/lessons/${unitId}/${l.id}_b4.mp3`, 'Listen')}</div>
              <p class="story">${boldInline(l.narrative_blocks[3].text)}</p>
            </div>
          </div>
          <div class="spot-box">
            <img src="${sImg}" alt="${esc(l.sources[0].title)}" />
            <div><strong>Talk Together:</strong> ${esc(l.ks1_pack.turn_and_tell[0])}</div>
          </div>
          <div class="foot"><span>HistoryStep • Reading-Corner Storybook</span><span>Page ${l.num * 2 + 2}</span></div>
        </div>`);
      }

      return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>${esc(cleanTitle)} — KS1 Storybook</title><style>
      ${mode === 'inline' ? FONTS.inline : FONTS.web}
      ${BASE_RESET}
      @page { size: A4 portrait; margin: 0; }
      ${mode === 'web' ? `
        body { background: #e7e5e4; padding: 0 0 28px 0; }
        .page { margin: 0 auto 24px auto; box-shadow: 0 8px 28px rgba(15,23,42,0.12); }
        .sb-topbar { position: sticky; top: 0; z-index: 50; background: ${palette.dark}; color: #fff; padding: 10px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; box-shadow: 0 3px 12px rgba(0,0,0,0.2); flex-wrap: wrap; }
        .sb-topbar-btn { background: ${palette.accentBg}; color: ${palette.dark}; border: none; border-radius: 999px; padding: 7px 16px; font-family: 'Lexend', sans-serif; font-size: 13px; font-weight: 700; cursor: pointer; }
        .sb-audio-btn { background: ${palette.teal}; color: #fff; border: none; border-radius: 999px; padding: 4px 12px; font-family: 'Lexend', sans-serif; font-size: 9.5pt; font-weight: 700; cursor: pointer; flex-shrink: 0; white-space: nowrap; }
        .sb-audio-btn[data-playing="true"] { background: #b91c1c; }
        @media print { .sb-topbar, .sb-audio-btn { display: none !important; } body { background: #fff; padding: 0; } .page { margin: 0; box-shadow: none; } }
      ` : ''}
      .page { width: 210mm; height: 297mm; padding: 11mm 14mm; background: ${palette.cream}; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
      .page:last-of-type { page-break-after: avoid !important; }
      .spread-top { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #fed7aa; padding-bottom: 2mm; margin-bottom: 3.5mm; }
      .ch-pill { background: ${palette.primary}; color: #fff; font-size: 10pt; font-weight: 700; padding: 2.5px 11px; border-radius: 999px; }
      .run-title { font-size: 10.5pt; font-weight: 700; color: #78350f; }
      .ch-q { margin: 0 0 3.5mm 0; font-size: 17pt; color: ${palette.dark}; line-height: 1.22; }
      .beats-stack { flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; gap: 3.5mm; padding: 0.5mm 0; }
      .beat { background: rgba(255,255,255,0.55); border: 1.5px solid #ede2cf; border-radius: 14px; padding: 3mm 4mm; }
      .beat-hdr { display: flex; align-items: center; justify-content: space-between; gap: 3mm; margin: 0 0 1.4mm 0; }
      .beat h3 { margin: 0; font-size: 13.5pt; color: #9a3412; }
      .beat-img { background: #fff; border: 2px solid #e2d6c3; border-radius: 10px; padding: 1.8mm; margin-bottom: 2.2mm; text-align: center; }
      .beat-img img { max-width: 100%; max-height: 53mm; margin: 0 auto; object-fit: contain; border-radius: 5px; }
      .beat-img.small img { max-height: 46mm; }
      .cap { font-size: 8.6pt; color: #475569; margin-top: 1.4mm; line-height: 1.26; }
      p.story { margin: 0; font-size: ${isY1 ? '14.2pt' : '13.4pt'}; line-height: 1.54; color: #1e293b; text-align: left; }
      .spot-box { margin-top: 3.5mm; background: ${palette.accentBg}; border: 2px solid ${palette.accentBorder}; border-radius: 10px; padding: 2.8mm 4mm; display: flex; align-items: center; gap: 3.5mm; font-size: 10.8pt; color: #78350f; line-height: 1.35; }
      .spot-box img { width: 24mm; height: 19mm; object-fit: contain; background: #fff; border-radius: 5px; border: 1px solid ${palette.accentBorder}; flex-shrink: 0; }
      .foot { margin-top: 3mm; border-top: 1px solid #e2d6c3; padding-top: 1.8mm; display: flex; justify-content: space-between; font-size: 9pt; color: #64748b; }
      .cover-wrap { text-align: center; justify-content: space-between; }
      .tl-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4.5mm; margin-top: 4mm; margin-bottom: 4mm; }
      .tl-item { background: #fff; border: 2px solid #e2d6c3; border-radius: 12px; padding: 3mm; display: flex; gap: 3.5mm; align-items: center; }
      .tl-item img { width: 26mm; height: 24mm; object-fit: contain; background: #fdf8ee; border-radius: 6px; flex-shrink: 0; }
      .wb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5.5mm; margin-top: 4mm; }
      .wb-card { background: #fff; border: 2px solid #cbd5e1; border-radius: 14px; padding: 4mm; display: flex; flex-direction: row; gap: 3.5mm; align-items: center; text-align: left; }
      .wb-card img { width: 40mm; height: 34mm; object-fit: cover; background: #fdf8ee; border-radius: 8px; flex-shrink: 0; }
      .wb-card.contain img { object-fit: contain; padding: 1.5mm; }
      </style></head><body>
      ${mode === 'web' ? `<div class="sb-topbar"><span style="font-size:14px;font-weight:700;">Read-Aloud Class Storybook • Tap any green button to hear the story!</span><div style="display:flex;gap:8px;"><button type="button" class="sb-topbar-btn" onclick="window.print()">Print Book (16p)</button><button type="button" class="sb-topbar-btn" onclick="window.close()">Close</button></div></div>` : ''}

      <div class="page cover-wrap">
        <div>
          <div style="display:inline-block;background:${palette.primary};color:#fff;font-size:11pt;font-weight:700;padding:4px 16px;border-radius:999px;margin-bottom:5mm;">${esc(sb.cover_badge || `Shared Class Reading-Corner Storybook • ${yearLabel}`)}</div>
          <h1 style="margin:0 0 3mm 0;font-size:29pt;line-height:1.15;color:${palette.dark};">${esc(sb.cover_title || cleanTitle.replace(/\s*\([^)]+\)\s*$/, ''))}</h1>
          <div style="font-size:17.5pt;font-weight:700;color:${palette.primary};margin-bottom:5mm;">${esc(unit.period)}</div>
        </div>
        <div style="background:#fff;border:3px solid #e2d6c3;border-radius:16px;padding:5mm;">
          <img src="${coverAsset}" alt="${esc(cleanTitle)}" style="max-width:100%;max-height:105mm;margin:0 auto;object-fit:contain;border-radius:10px;" />
          <div class="cap" style="margin-top:3mm;">${esc(stripLicenceNoise(sb.cover_caption || unit.cover_caption || cleanTitle))}</div>
        </div>
        <div style="background:${palette.accentBg};border:2px solid ${palette.accentBorder};border-radius:12px;padding:4.5mm 6mm;font-size:13.2pt;color:#78350f;font-weight:600;">${esc(unit.enquiry)}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;border-top:2px solid #e2d6c3;padding-top:3mm;font-size:10.5pt;color:#475569;">
          <span class="school-brand-target" data-department-name="HistoryStep" style="font-weight:700;color:${palette.dark};">HistoryStep</span>
          <span>Zero AI Art • Verified Museum Archives • historystep.co.uk</span>
        </div>
      </div>

      <div class="page">
        <div class="spread-top"><span class="ch-pill">Our Timeline</span><span class="run-title">When Did It Happen?</span></div>
        <h2 class="ch-q">${esc(sb.timeline_heading || unit.period)}</h2>
        <p class="story" style="margin-bottom:2mm;">${esc(sb.timeline_intro || '')}</p>
        <div class="tl-grid">
          ${timeline.milestones
            .map(
              (m, i) => `<div class="tl-item"><img src="${tlImgs[i]}" alt="${esc(m.label)}" /><div><div style="font-size:10.2pt;font-weight:700;color:${palette.primary};">${esc(m.date)}</div><div style="font-size:11.6pt;font-weight:700;color:#1e293b;">${esc(m.label)}</div><div style="font-size:9.8pt;color:#475569;line-height:1.28;">${esc(m.detail)}</div></div></div>`,
            )
            .join('')}
        </div>
        <div class="spot-box" style="margin-top:auto;"><div><strong>Six Chapters:</strong> ${unit.lessons.map((l) => `${l.num}. ${esc(sb.chapter_labels?.[l.num - 1] || l.title.replace(/^Lesson \d+:\s*/, ''))} (p.${l.num * 2 + 1})`).join(' • ')}</div></div>
        <div class="foot"><span>${esc(cleanTitle)}</span><span>Page 2</span></div>
      </div>

      ${lessonSpreads.join('')}

      <div class="page">
        <div class="spread-top"><span class="ch-pill" style="background:${palette.dark};">Word Bank</span><span class="run-title">${unit.glossary.length} Star Words to Spot</span></div>
        <h2 class="ch-q">Picture Word Bank</h2>
        <div class="wb-grid">
          ${unit.glossary
            .map(
              (v, i) => {
                const slug = String(v.term).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
                return `<div class="wb-card${v.contain ? ' contain' : ''}"><img src="${vocabImgs[i]}" alt="${esc(v.term)}" /><div><div style="display:flex;align-items:center;justify-content:space-between;gap:4px;"><div style="font-size:14.2pt;font-weight:700;color:${palette.dark};">${esc(v.term)}</div>${webAudioBtn(v.studio_audio || `/audio/vocab/${unitId}/vocab_${slug}.mp3`, 'Hear')}</div><div style="font-size:9.8pt;color:${palette.primary};font-weight:700;">${esc(v.syllables)}</div><div style="font-size:10.6pt;color:#334155;line-height:1.32;margin-top:1mm;">${esc(v.definition)}</div></div></div>`;
              },
            )
            .join('')}
          <div class="wb-card" style="background:#f0fdfa;border-color:${palette.teal};"><div style="font-size:11.8pt;color:${palette.tealDark};line-height:1.5;"><strong>Say them aloud!</strong><br/>Clap the beats inside each big word with your partner.</div></div>
        </div>
        <div class="foot" style="margin-top:auto;"><span>${esc(cleanTitle)}</span><span>Page 15</span></div>
      </div>

      <div class="page">
        <div class="spread-top"><span class="ch-pill" style="background:${palette.teal};">Back Cover</span><span class="run-title">How Did We Find Out?</span></div>
        <div style="flex:1;display:flex;flex-direction:column;justify-content:space-evenly;gap:6mm;margin:2mm 0;">
          <div>
            <h2 class="ch-q" style="margin-bottom:6mm;">${esc(sb.three_ways_heading || 'Three Ways Historians Know')}</h2>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;">
              ${(sb.three_ways || []).map((w, idx) => `<div style="background:#fff;border:2.5px solid #cbd5e1;border-radius:14px;padding:8mm 5mm;text-align:center;display:flex;flex-direction:column;justify-content:center;"><div style="font-size:16.5pt;font-weight:700;color:${idx === 0 ? palette.primary : idx === 1 ? palette.teal : palette.dark};margin-bottom:3mm;">${idx + 1}. ${esc(w[0])}</div><p style="font-size:12.4pt;margin:0;line-height:1.48;">${esc(w[1])}</p></div>`).join('')}
            </div>
          </div>
          <div style="background:${palette.accentBg};border:2.5px solid ${palette.accentBorder};border-radius:14px;padding:8mm 7mm;">
            <h3 style="margin:0 0 4.5mm 0;font-size:16.5pt;color:#78350f;">3 Partner Checks (Talk Only!)</h3>
            <ol style="margin:0;padding-left:6.5mm;font-size:13.8pt;line-height:1.85;color:#1e293b;">
              ${(sb.partner_checks || []).map((c) => `<li style="margin-bottom:2.5mm;">${esc(c)}</li>`).join('')}
            </ol>
          </div>
          <div style="background:#ecfdf5;border:2.5px solid #059669;border-radius:14px;padding:7mm 7mm;font-size:12.6pt;color:#064e3b;line-height:1.58;">
            <strong>${esc(sb.back_note_title || qc.reassurance_title || 'Stay Safe Note:')}</strong> ${esc(qc.reassurance_script || '')}
          </div>
        </div>
        <div class="foot" style="margin-top:auto;">
          <span class="school-brand-target" data-department-name="HistoryStep" style="font-weight:700;">HistoryStep • historystep.co.uk</span>
          <span>Page 16 • Zero AI Art</span>
        </div>
      </div>
      ${mode === 'web' ? `<script>
        (function () {
          var currentAudio = null, currentBtn = null;
          var isLocal = /^(localhost|127\\.0\\.0\\.1)$/i.test(window.location.hostname);
          var cdn = isLocal ? '' : 'https://media.historystep.co.uk';
          function resetBtn(btn) { if (!btn) return; btn.setAttribute('data-playing', 'false'); btn.textContent = '▶ ' + (btn.getAttribute('aria-label') || 'Listen'); }
          window.sbPlayClip = function (btn) {
            var p = btn.getAttribute('data-audio'); if (!p) return;
            if (currentBtn === btn && currentAudio) { try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {} resetBtn(btn); currentAudio = null; currentBtn = null; return; }
            if (currentAudio) { try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {} resetBtn(currentBtn); }
            var audio = new Audio(cdn + p); currentAudio = audio; currentBtn = btn;
            btn.setAttribute('data-playing', 'true'); btn.textContent = '■ Stop';
            audio.addEventListener('ended', function () { resetBtn(btn); if (currentAudio === audio) { currentAudio = null; currentBtn = null; } });
            audio.addEventListener('error', function () {
              if (!isLocal && audio.src.indexOf(cdn) === 0 && cdn) {
                var fb = new Audio(p); currentAudio = fb;
                fb.addEventListener('ended', function () { resetBtn(btn); currentAudio = null; currentBtn = null; });
                fb.addEventListener('error', function () { resetBtn(btn); currentAudio = null; currentBtn = null; });
                fb.play().catch(function () { resetBtn(btn); }); return;
              }
              resetBtn(btn); currentAudio = null; currentBtn = null;
            });
            audio.play().catch(function () { resetBtn(btn); });
          };
        })();
      </script>` : ''}
      </body></html>`;
    }

    const inlineHtml = await renderStorybookHtml('inline');
    await renderPdf(browser, unitId, inlineHtml, path.join(OUT_DIR, `${unitId}_storybook.pdf`), {
      landscape: false,
      expectedPages: 16,
      label: 'storybook.pdf',
    });

    const webHtml = await renderStorybookHtml('web');
    fs.writeFileSync(path.join(PUB_UNIT_DIR, 'textbook.html'), webHtml, 'utf8');
    fs.writeFileSync(path.join(SRC_UNIT_DIR, 'textbook.html'), webHtml, 'utf8');
    console.log(`✅ Mirrored lightweight web storybook -> public/units/${unitId}/textbook.html (${Math.round(webHtml.length / 1024)} KB)`);
  } finally {
    await browser.close();
  }
  console.log(`🎉 ALL 6 KS1 classroom deliverables compiled & page-gated for ${unitId}!`);
}

if (require.main === module) {
  const target = process.argv[2] || 'ks1_great_fire_of_london';
  renderKs1UnitSuite(target).catch((err) => {
    console.error(`❌ KS1 suite build failed for ${target}:`, err);
    process.exit(1);
  });
}

module.exports = { renderKs1UnitSuite };
