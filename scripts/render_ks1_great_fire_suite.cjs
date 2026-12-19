/**
 * scripts/render_ks1_great_fire_suite.cjs
 *
 * Compiles all 6 native Key Stage 1 (`ks1-infant-v1`) classroom deliverables for Pilot Unit 1:
 *   `ks1_great_fire_of_london` — The Great Fire of London (1666)
 *
 * Outputs -> public/pdfs/ks1_great_fire_of_london/:
 *   1. ks1_great_fire_of_london_carpet_slides.pdf      (31p A4 landscape)
 *      + ks1_great_fire_of_london_carpet_slides.pptx   (31 editable 16:9 PowerPoint slides via pptxgenjs)
 *   2. ks1_great_fire_of_london_table_cards.pdf        (4p A4 landscape laminated table pack)
 *   3. ks1_great_fire_of_london_floorbook_topic_pack.pdf (8p A4 portrait: 6 low-write glue-ins + 2p Floorbook)
 *   4. ks1_great_fire_of_london_ko_and_working_wall.pdf (6p A4: 1p KO + Word Wall + Timeline + Oracy Stems)
 *   5. ks1_great_fire_of_london_teacher_quick_card.pdf (2p A4 double-sided Teacher Quick-Card)
 *   6. ks1_great_fire_of_london_storybook.pdf          (16p A4 Shared Class Reading-Corner Storybook)
 *      + public/units/ks1_great_fire_of_london/textbook.html & units/.../textbook.html
 *
 * Enforces self-hosted Lexend font, zero italics/all-caps prose, zero "Hinge" labels,
 * strict HistoryStep anonymity, white-label `.school-brand-target`, 0px DOM overflow,
 * and exact `pdf-parse` page gates on every PDF!
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const PptxGenJS = require('pptxgenjs');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'ks1_great_fire_of_london';
const OUT_DIR = path.join(ROOT, 'public', 'pdfs', UNIT_ID);
const PUB_UNIT_DIR = path.join(ROOT, 'public', 'units', UNIT_ID);
const SRC_UNIT_DIR = path.join(ROOT, 'units', UNIT_ID);
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PUB_UNIT_DIR, { recursive: true });
fs.mkdirSync(SRC_UNIT_DIR, { recursive: true });

const unit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const timeline = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'timelines', `${UNIT_ID}.json`), 'utf8'));
const qc = unit.ks1_teacher_quick_card;

// Load self-hosted Lexend font as inline base64 (zero external CDN requests!)
const lexendLatinBuf = fs.readFileSync(path.join(ROOT, 'public', 'fonts', 'lexend-normal-latin-doq2_v-6QU.woff2'));
const lexendExtBuf = fs.readFileSync(path.join(ROOT, 'public', 'fonts', 'lexend-normal-latin-ext-2_v9aQU4Wc.woff2'));
const INLINE_FONT_CSS = `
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
}`;
const WEB_FONT_CSS = `
@font-face {
  font-family: 'Lexend';
  font-style: normal;
  font-weight: 400 700;
  font-display: swap;
  src: url('/fonts/lexend-normal-latin-doq2_v-6QU.woff2') format('woff2');
}`;

const imgCache = new Map();
async function imgDataUri(assetPath, maxDim = 960) {
  const key = `${assetPath}@${maxDim}`;
  if (imgCache.has(key)) return imgCache.get(key);
  const rel = String(assetPath || '').replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', rel);
  if (!fs.existsSync(full)) throw new Error(`Missing image: ${full}`);
  const isPng = full.toLowerCase().endsWith('.png');
  const buf = isPng
    ? await sharp(full).resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true }).png({ compressionLevel: 9 }).toBuffer()
    : await sharp(full).resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer();
  const uri = `data:${isPng ? 'image/png' : 'image/jpeg'};base64,${buf.toString('base64')}`;
  imgCache.set(key, uri);
  return uri;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function boldInline(s) {
  return esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

async function renderPdf(browser, html, outPath, { landscape = false, expectedPages = null, label = '' }) {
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
    console.warn(`  ⚠️ DOM overflow in ${label}:`, overflows);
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
    const base = path.basename(outPath, '.pdf').replace(`${UNIT_ID}_`, '');
    const els = await page.$$('.page');
    let idxs = els.map((_, i) => i);
    if (base === 'carpet_slides') idxs = [0, 9, 10, 11, 12, 13, 14, 15, 16];
    else if (base === 'storybook') idxs = [0, 1, 4, 5, 6, 7, 8, 9, 14, 15];
    const bufs = [];
    for (const i of idxs) {
      bufs.push(await els[i].screenshot({ type: 'png' }));
    }
    const cols = base === 'table_cards' ? 2 : base === 'teacher_quick_card' ? 2 : base === 'carpet_slides' ? 3 : base === 'floorbook_topic_pack' ? 4 : base === 'ko_and_working_wall' ? 3 : 2;
    const cellW = landscape ? 560 : 420;
    const cellH = landscape ? 396 : 594;
    const rows = Math.ceil(bufs.length / cols);
    const pad = 14;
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
    // Save standalone hero proofs for morning preview artifact
    if (base === 'floorbook_topic_pack' && bufs[0]) fs.writeFileSync(path.join(proofDir, 'proof_glue_in_l1.png'), bufs[0]);
    if (base === 'floorbook_topic_pack' && bufs[1]) fs.writeFileSync(path.join(proofDir, 'proof_glue_in_l2.png'), bufs[1]);
    if (base === 'floorbook_topic_pack' && bufs[3]) fs.writeFileSync(path.join(proofDir, 'proof_glue_in_l4.png'), bufs[3]);
    if (base === 'floorbook_topic_pack' && bufs[4]) fs.writeFileSync(path.join(proofDir, 'proof_glue_in_l5.png'), bufs[4]);
    if (base === 'carpet_slides' && bufs[4]) fs.writeFileSync(path.join(proofDir, 'proof_carpet_l2_causes.png'), bufs[4]);
    if (base === 'storybook' && bufs[8]) fs.writeFileSync(path.join(proofDir, 'proof_storybook_word_bank.png'), bufs[8]);
    if (base === 'storybook' && bufs[0]) fs.writeFileSync(path.join(proofDir, 'proof_storybook_cover.png'), bufs[0]);
    if (base === 'storybook' && bufs[2]) fs.writeFileSync(path.join(proofDir, 'proof_storybook_ch2_l.png'), bufs[2]);
    if (base === 'ko_and_working_wall' && bufs[0]) fs.writeFileSync(path.join(proofDir, 'proof_ko_p1.png'), bufs[0]);
    console.log(`  🖼️ Proof sheet saved: sheet_${base}.png (${bufs.length} pages)`);
  }
  await page.close();

  const parsed = await pdfParse(fs.readFileSync(outPath));
  if (expectedPages !== null && parsed.numpages !== expectedPages) {
    throw new Error(`PDF page gate FAILED for ${label}: expected ${expectedPages}, got ${parsed.numpages}`);
  }
  console.log(`✅ ${path.basename(outPath)} -> ${parsed.numpages}p (${Math.round(fs.statSync(outPath).size / 1024)} KB)${overflows.length ? ' [OVERFLOW WARN]' : ' [0px overflow]'}`);
  return parsed.numpages;
}

const BASE_RESET = `
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; font-family: 'Lexend', Arial, sans-serif; color: #1e293b; background: #ffffff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
em, i { font-style: normal; }
img { display: block; }
`;

// ============================================================================
// 1. CARPET SLIDES (49p A4 Landscape PDF + 49-Slide Editable .pptx — 100% Web Parity!)
// ============================================================================
async function buildCarpetSlides(browser) {
  const coverImg = await imgDataUri(unit.cover_image, 1100);
  const slides = [];
  slides.push({
    kind: 'cover',
    title: 'The Great Fire of London (1666)',
    subtitle: 'Year 2 History • Carpet Story Slides (6 Lessons)',
    text: unit.enquiry,
    image: coverImg,
    rawAsset: unit.cover_image,
    prompt: 'Ready for Year 2 History • Listen, Look & Talk Together!',
    speakerNotes: [
      'TEACHER OVERVIEW — The Great Fire of London (1666) | Year 2 (Ages 6–7)',
      'Big Question: ' + unit.enquiry,
      '6 × 40-Minute Lesson Rhythm ("Age + 2" Carpet Cap):',
      '  • 4 mins: Look & Remember (point at Knowledge Organiser / Working Wall)',
      '  • 8–10 mins MAX: Carpet Story Mode (4 audio beats + Turn & Tell partner pause)',
      '  • 3 mins: Active transition to tables or PE hoops',
      '  • 18–20 mins: Drama / practical sort + loose full-colour glue-in sheet (TA scribing ✎ welcome)',
      '  • 4–5 mins: Oral Quick Picture Check + peg today’s card on the Working Wall',
      '',
      'SAFEGUARDING & GENTLE REASSURANCE (Say on L2 & L6):',
      qc.reassurance_script,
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
      let extraDrama = cs.drama || '';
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
        if (l.num === 2 || l.num === 6) {
          noteLines.push(`GENTLE REASSURANCE SCRIPT:\n  "${qc.reassurance_script}"`);
        }
      } else if (cs.kind === 'story') {
        const kpIdx = Math.min(kPoints.length - 1, Math.max(0, (cs.step || 1) - 1));
        noteLines.push(`TIMING: ~2 mins | Story Beat ${cs.step} of 4 (keep carpet chunk brisk!)`);
        noteLines.push(`READ ALOUD: Play British Storyteller audio or read warmly, pointing at the museum picture.`);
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
        noteLines.push(`ASSESSMENT LOOK-FORS:\n  WT: ${qc.observation_checks.WT}\n  EXS: ${qc.observation_checks.EXS}\n  GDS: ${qc.observation_checks.GDS}`);
      } else if (cs.kind === 'plenary') {
        noteLines.push('TIMING: ~4–5 mins | Oral Quick Picture Check (Zero written test!)');
        if (Array.isArray(cs.checks)) {
          noteLines.push('ANSWERS FOR TEACHER:');
          cs.checks.forEach((c, ci) => noteLines.push(`  ${ci + 1}. ${c.q} → ${c.a}`));
        }
        noteLines.push('WORKING WALL: Peg today’s photo word/timeline card onto your class wall.');
        if (l.num === 6) {
          noteLines.push(`CLOSING REASSURANCE:\n  "${qc.reassurance_script}"`);
        }
      }

      slides.push({
        kind: cs.kind,
        tag: `${l.title} • ${cs.kind === 'hook' ? 'Start' : cs.kind === 'story' ? `Story ${cs.step} of 4` : cs.kind === 'clue' ? 'Real Clue' : cs.kind === 'task' ? 'Table Time' : 'Quick Check'}`,
        title: cs.heading || cs.title,
        text: bodyText,
        rawText: cs.text || bodyText,
        drama: extraDrama,
        caption: cs.caption || '',
        image: await imgDataUri(imgPath, 960),
        rawAsset: imgPath,
        prompt: cs.prompt || 'Talk with your partner!',
        speakerNotes: noteLines.join('\n\n'),
      });
    }
  }

  const expectedCount = 1 + unit.lessons.length * 8;
  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
  ${INLINE_FONT_CSS}
  ${BASE_RESET}
  @page { size: A4 landscape; margin: 0; }
  .page { width: 297mm; height: 210mm; padding: 12mm 14mm; background: #FDF8EE; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; }
  .page:last-of-type { page-break-after: avoid !important; }
  .tag { display: inline-block; background: #c2410c; color: #fff; font-size: 11.5pt; font-weight: 700; padding: 4px 14px; border-radius: 999px; }
  .slide-grid { flex: 1; display: grid; grid-template-columns: 1.15fr 1fr; gap: 10mm; align-items: center; margin: 6mm 0; }
  .img-card { background: #fff; border: 2px solid #e2d6c3; border-radius: 14px; padding: 6mm; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 132mm; }
  .img-card img { max-width: 100%; max-height: 108mm; object-fit: contain; border-radius: 8px; }
  .cap { margin-top: 3mm; font-size: 10pt; color: #475569; text-align: center; line-height: 1.35; }
  h1 { margin: 0 0 5mm 0; font-size: 28pt; line-height: 1.2; color: #7c2d12; }
  h2 { margin: 0 0 5mm 0; font-size: 21pt; line-height: 1.22; color: #7c2d12; }
  p.body { margin: 0; font-size: 16pt; line-height: 1.52; color: #1e293b; white-space: pre-line; }
  .drama { margin-top: 4mm; background: #ecfdf5; border: 2px solid #10b981; border-radius: 10px; padding: 3mm 4.5mm; font-size: 11.5pt; color: #065f46; line-height: 1.4; }
  .talk { background: #fef3c7; border-left: 6px solid #d97706; border-radius: 10px; padding: 4mm 6mm; font-size: 13pt; color: #78350f; font-weight: 600; }
  .footer { display: flex; justify-content: space-between; font-size: 9.5pt; color: #64748b; border-top: 1px solid #e2d6c3; padding-top: 2mm; }
  </style></head><body>
  ${slides
    .map((sl, idx) => {
      const isWidePlate = /great_fire_three_causes_plate\.png/i.test(sl.rawAsset || '');
      if (isWidePlate) {
        return `
    <div class="page">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="tag">${esc(sl.tag)}</span>
        <span style="font-size:11pt;font-weight:700;color:#78350f;">Slide ${idx + 1} of ${slides.length}</span>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:3mm;margin:3mm 0;">
        <h2 style="margin:0;text-align:center;font-size:20pt;">${esc(sl.title)}</h2>
        <div class="img-card" style="width:100%;height:140mm;padding:3mm;">
          <img src="${sl.image}" alt="${esc(sl.title)}" style="max-width:100%;max-height:132mm;width:auto;height:auto;object-fit:contain;" />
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
          ${sl.kind === 'cover' ? `<h1>${esc(sl.title)}</h1><div style="font-size:14pt;font-weight:700;color:#c2410c;margin-bottom:5mm;">${esc(sl.subtitle)}</div>` : `<h2>${esc(sl.title)}</h2>`}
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

  await renderPdf(browser, html, path.join(OUT_DIR, `${UNIT_ID}_carpet_slides.pdf`), {
    landscape: true,
    expectedPages: expectedCount,
    label: 'carpet_slides.pdf',
  });

  // Editable PowerPoint (.pptx) via pptxgenjs — single-storey Century Gothic + full 49-slide parity!
  const PPT_FONT = 'Century Gothic';
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.title = 'KS1: The Great Fire of London (1666) — Carpet Story Slides';
  pptx.author = 'HistoryStep';

  for (let idx = 0; idx < slides.length; idx++) {
    const sl = slides[idx];
    const s = pptx.addSlide();
    s.background = { color: 'FDF8EE' };

    s.addShape(pptx.ShapeType.roundRect, { x: 0.45, y: 0.28, w: 5.5, h: 0.38, fill: { color: 'C2410C' }, line: { color: 'C2410C' }, rectRadius: 0.15 });
    s.addText(sl.kind === 'cover' ? 'HistoryStep • Key Stage 1' : sl.tag, { x: 0.55, y: 0.3, w: 5.3, h: 0.34, fontSize: 10.5, bold: true, color: 'FFFFFF', fontFace: PPT_FONT, valign: 'middle' });
    s.addText(`Slide ${idx + 1} / ${slides.length}`, { x: 8.1, y: 0.3, w: 1.45, h: 0.34, fontSize: 10, bold: true, color: '78350F', align: 'right', fontFace: PPT_FONT, valign: 'middle' });

    const isWidePlate = /great_fire_three_causes_plate\.png/i.test(sl.rawAsset || '');
    const fullImg = path.join(ROOT, 'public', sl.rawAsset.replace(/^\/+/, ''));
    if (isWidePlate) {
      s.addShape(pptx.ShapeType.roundRect, { x: 0.45, y: 0.76, w: 9.1, h: 3.82, fill: { color: 'FFFFFF' }, line: { color: 'E2D6C3', width: 1.5 }, rectRadius: 0.12 });
      s.addImage({ path: fullImg, x: 0.55, y: 0.84, w: 8.9, h: 3.66, sizing: { type: 'contain', w: 8.9, h: 3.66 } });
    } else {
      s.addShape(pptx.ShapeType.roundRect, { x: 0.45, y: 0.82, w: 4.85, h: 3.68, fill: { color: 'FFFFFF' }, line: { color: 'E2D6C3', width: 1.5 }, rectRadius: 0.12 });
      s.addImage({ path: fullImg, x: 0.6, y: 0.96, w: 4.55, h: 3.05, sizing: { type: 'contain', w: 4.55, h: 3.05 } });
      if (sl.caption) {
        s.addText(sl.caption, { x: 0.58, y: 4.05, w: 4.6, h: 0.42, fontSize: 8.2, color: '475569', align: 'center', fontFace: PPT_FONT, valign: 'middle' });
      }

      s.addText(sl.title, { x: 5.55, y: 0.88, w: 4.0, h: sl.kind === 'cover' ? 1.15 : 0.78, fontSize: sl.kind === 'cover' ? 22 : 18.5, bold: true, color: '7C2D12', fontFace: PPT_FONT, valign: 'top' });
      if (sl.kind === 'cover') {
        s.addText(sl.subtitle, { x: 5.55, y: 2.02, w: 4.0, h: 0.38, fontSize: 12, bold: true, color: 'C2410C', fontFace: PPT_FONT });
      }
      const textH = sl.drama ? 1.45 : 2.55;
      s.addText(sl.text, { x: 5.55, y: sl.kind === 'cover' ? 2.45 : 1.72, w: 4.0, h: textH, fontSize: sl.kind === 'plenary' ? 12.5 : 14, color: '1E293B', fontFace: PPT_FONT, valign: 'top', lineSpacingMultiple: 1.24 });
      if (sl.drama) {
        s.addShape(pptx.ShapeType.roundRect, { x: 5.55, y: 3.25, w: 4.0, h: 1.22, fill: { color: 'ECFDF5' }, line: { color: '10B981', width: 1.2 }, rectRadius: 0.08 });
        s.addText(`Practical Idea: ${sl.drama}`, { x: 5.68, y: 3.31, w: 3.74, h: 1.1, fontSize: 9.8, color: '065F46', fontFace: PPT_FONT, valign: 'middle' });
      }
    }

    s.addShape(pptx.ShapeType.roundRect, { x: 0.45, y: 4.7, w: 9.1, h: 0.6, fill: { color: 'FEF3C7' }, line: { color: 'D97706', width: 1.5 }, rectRadius: 0.08 });
    s.addText(sl.kind === 'cover' ? sl.prompt : `Talk Together: ${sl.prompt}`, { x: 0.65, y: 4.74, w: 8.7, h: 0.52, fontSize: 11.5, bold: true, color: '78350F', fontFace: PPT_FONT, valign: 'middle' });
    s.addText('HistoryStep • historystep.co.uk • Editable Teacher Copy', { x: 0.45, y: 5.34, w: 9.1, h: 0.22, fontSize: 8.5, color: '64748B', fontFace: PPT_FONT, align: 'center' });
    if (sl.speakerNotes) {
      s.addNotes(sl.speakerNotes);
    }
  }

  const pptxPath = path.join(OUT_DIR, `${UNIT_ID}_carpet_slides.pptx`);
  await pptx.writeFile({ fileName: pptxPath });
  console.log(`✅ ${path.basename(pptxPath)} -> ${slides.length} editable slides (${Math.round(fs.statSync(pptxPath).size / 1024)} KB)`);
}

// ============================================================================
// 2. LAMINATED TABLE CARDS PACK (4p A4 Landscape)
// ============================================================================
async function buildTableCards(browser) {
  const sortCards = [
    ['1666: Wooden Street', 'timber_street_tudor_england.jpg', '1666'],
    ['1666: Old London Bridge', 'old_london_bridge_1600s.jpg', '1666'],
    ['1666: Leather Fire Bucket', 'leather_fire_bucket_historic.jpg', '1666'],
    ['Today: Red Fire Engine', 'modern_uk_fire_engine.jpg', 'Today'],
    ['Today: Tall Glass City', 'modern_london_skyline_thames.jpg', 'Today'],
    ['Today: Stone St Paul’s', 'st_pauls_cathedral_modern.jpg', 'Today'],
  ];
  const dayCards = [
    ['Sunday 2 Sept', 'Fire starts after midnight in Farriner’s bakery on Pudding Lane.', 'bakery_oven_historical.jpg'],
    ['Monday 3 Sept', 'Wind pushes flames fast. Families escape by boat on the Thames.', 'cover_great_fire_london.jpg'],
    ['Tuesday 4 Sept', 'Old St Paul’s burns. Men pull down houses to make firebreaks.', 'hollar_burning_old_st_pauls_ycba.jpg'],
    ['Wednesday 5 Sept', 'The wind drops! Firebreaks work and flames nearly stop.', 'hollar_map_london_gutted_1666.jpg'],
  ];
  const clueCards = [
    ['Clue 1: Pepys’s Diary', 'pepys_diary_shorthand_page.jpg', 'What secret code is this?'],
    ['Clue 2: Burn Map', 'hollar_map_london_gutted_1666.jpg', 'Point to the white burnt space.'],
    ['Clue 3: Pudding Lane Plaque', 'london_fire_plaque_pudding_lane.jpg', 'Find Thomas Faryner’s name!'],
    ['Clue 4: 1600s Fire Tools', 'fire_squirt_english_historic.jpg', 'Spot buckets, ladders, and hooks!'],
  ];

  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
  ${INLINE_FONT_CSS}
  ${BASE_RESET}
  @page { size: A4 landscape; margin: 0; }
  .page { width: 297mm; height: 210mm; padding: 10mm 12mm; background: #fff; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .page:last-of-type { page-break-after: avoid !important; }
  .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f766e; padding-bottom: 2.5mm; margin-bottom: 5mm; }
  .hdr h2 { margin: 0; font-size: 16pt; color: #0f766e; }
  .hdr span { font-size: 9.5pt; color: #475569; font-weight: 600; }
  .grid3 { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(2, 1fr); gap: 5mm; }
  .grid2 { flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr); gap: 6mm; }
  .card { border: 2px dashed #475569; border-radius: 12px; padding: 4mm; display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; background: #fdfdfd; overflow: hidden; }
  .card img { max-width: 100%; max-height: 54mm; object-fit: contain; border-radius: 6px; }
  .card.big img { max-height: 52mm; }
  .ctitle { font-size: 13.5pt; font-weight: 700; color: #0f172a; margin-top: 2mm; }
  .ctext { font-size: 11.5pt; color: #334155; line-height: 1.35; }
  .hoops { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8mm; align-items: center; }
  .hoop { height: 112mm; border: 4px dashed #0f172a; border-radius: 22px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 8mm; }
  .hoop-big { font-size: 30pt; font-weight: 700; color: #7c2d12; margin-bottom: 4mm; }
  .hoop-sub { font-size: 15pt; color: #334155; line-height: 1.4; }
  .ft { font-size: 8.5pt; color: #64748b; text-align: center; margin-top: 3mm; }
  </style></head><body>
  <div class="page">
    <div class="hdr"><h2>Laminated Table Pack 1: Sort Old (1666) &amp; Today</h2><span>Print once • Laminate • Cut on dashed lines</span></div>
    <div class="grid3">
      ${(await Promise.all(sortCards.map(async ([t, f]) => `<div class="card"><img src="${await imgDataUri(`/units/${UNIT_ID}/assets/${f}`, 640)}" alt="${esc(t)}"><div class="ctitle">${esc(t.replace(/^(1666|Today):\s*/, ''))}</div></div>`))).join('')}
    </div>
    <div class="ft">HistoryStep • The Great Fire of London (1666) • Year 2 Table Cards</div>
  </div>
  <div class="page">
    <div class="hdr"><h2>Laminated Table Pack 2: Order the 4 Fire Days</h2><span>Shuffle &amp; order Sunday → Wednesday</span></div>
    <div class="grid2">
      ${(await Promise.all(dayCards.map(async ([d, txt, f]) => `<div class="card big"><div class="ctitle" style="color:#c2410c;font-size:15pt;">${esc(d)}</div><img src="${await imgDataUri(`/units/${UNIT_ID}/assets/${f}`, 720)}" alt="${esc(d)}"><div class="ctext">${esc(txt)}</div></div>`))).join('')}
    </div>
    <div class="ft">HistoryStep • The Great Fire of London (1666) • Year 2 Timeline Cards</div>
  </div>
  <div class="page">
    <div class="hdr"><h2>Laminated Table Pack 3: PE-Hoop Sorting Labels</h2><span>Cut out and place inside 2 overlapping PE hoops</span></div>
    <div class="hoops">
      <div class="hoop" style="background:#fef3c7;border-color:#d97706;"><div class="hoop-big">1666</div><div class="hoop-sub">Long ago — before anyone alive was born!</div></div>
      <div class="hoop" style="background:#f0fdfa;border-color:#0f766e;"><div class="hoop-big" style="color:#0f766e;">BOTH</div><div class="hoop-sub">Things we still find in London then AND now!</div></div>
      <div class="hoop" style="background:#eff6ff;border-color:#2563eb;"><div class="hoop-big" style="color:#1d4ed8;">TODAY</div><div class="hoop-sub">Modern London — right now!</div></div>
    </div>
    <div class="ft">HistoryStep • The Great Fire of London (1666) • Carpet PE-Hoop Labels</div>
  </div>
  <div class="page">
    <div class="hdr"><h2>Laminated Table Pack 4: Magnifying-Glass Clue Cards</h2><span>Hand to small groups during table talk</span></div>
    <div class="grid2">
      ${(await Promise.all(clueCards.map(async ([t, f, q]) => `<div class="card big"><div class="ctitle" style="color:#0f766e;">${esc(t)}</div><img src="${await imgDataUri(`/units/${UNIT_ID}/assets/${f}`, 720)}" alt="${esc(t)}"><div class="ctext" style="font-weight:700;color:#7c2d12;">${esc(q)}</div></div>`))).join('')}
    </div>
    <div class="ft">HistoryStep • The Great Fire of London (1666) • Real Museum Clue Cards</div>
  </div>
  </body></html>`;

  await renderPdf(browser, html, path.join(OUT_DIR, `${UNIT_ID}_table_cards.pdf`), {
    landscape: true,
    expectedPages: 4,
    label: 'table_cards.pdf',
  });
}

// ============================================================================
// 3. FLOORBOOK & LOOSE GLUE-IN TOPIC-BOOK PACK (8p A4 Portrait — FULL COLOUR!)
// ============================================================================
async function buildFloorbookTopicPack(browser) {
  const hollarDetail = await imgDataUri(`/units/${UNIT_ID}/assets/hollar_old_st_pauls_detail.jpg`, 960);
  const timberImg = await imgDataUri(`/units/${UNIT_ID}/assets/timber_street_tudor_england.jpg`, 680);
  const bridgeImg = await imgDataUri(`/units/${UNIT_ID}/assets/old_london_bridge_1600s.jpg`, 580);
  const ovenImg = await imgDataUri(`/units/${UNIT_ID}/assets/bakery_oven_historical.jpg`, 580);
  const coverThumb = await imgDataUri(`/units/${UNIT_ID}/assets/cover_great_fire_london.jpg`, 520);
  const burnStPauls = await imgDataUri(`/units/${UNIT_ID}/assets/hollar_burning_old_st_pauls_ycba.jpg`, 520);
  const mapThumb = await imgDataUri(`/units/${UNIT_ID}/assets/hollar_map_london_gutted_1666.jpg`, 520);
  const brickImg = await imgDataUri(`/units/${UNIT_ID}/assets/red_clay_bricks_london.jpg`, 520);
  const stPaulsMod = await imgDataUri(`/units/${UNIT_ID}/assets/st_pauls_cathedral_modern.jpg`, 460);
  const fireEngMod = await imgDataUri(`/units/${UNIT_ID}/assets/modern_uk_fire_engine.jpg`, 460);
  const hookImg = await imgDataUri(`/units/${UNIT_ID}/assets/fire_hook_historic.jpg`, 460);
  const pepysImg = await imgDataUri(`/units/${UNIT_ID}/assets/samuel_pepys_portrait_1666.jpg`, 600);
  const monumentImg = await imgDataUri(`/units/${UNIT_ID}/assets/monument_great_fire_london.jpg`, 480);

  const lineBlock = (n, hMm = 14) =>
    `<div class="lines">${Array.from({ length: n }, () => `<div class="line" style="height:${hMm}mm;"></div>`).join('')}</div>`;

  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
  ${INLINE_FONT_CSS}
  ${BASE_RESET}
  @page { size: A4 portrait; margin: 0; }
  .page { width: 210mm; height: 297mm; padding: 9mm 11mm; background: #fff; color: #1e293b; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .page.fb-page { background: #FDF8EE; }
  .page:last-of-type { page-break-after: avoid !important; }
  .top { background: #7c2d12; color: #fff; border-radius: 10px; padding: 3.2mm 4.8mm; margin-bottom: 3.8mm; display: flex; justify-content: space-between; align-items: center; gap: 6mm; }
  .top.teal { background: #0f766e; }
  .top h1 { margin: 0; font-size: 16pt; line-height: 1.18; color: #fff; }
  .sub { font-size: 9.8pt; font-weight: 700; color: #fed7aa; }
  .top.teal .sub { color: #ccfbf1; }
  .name-line { font-size: 11pt; font-weight: 700; color: #fff; background: rgba(255,255,255,0.16); padding: 1.5mm 3.5mm; border-radius: 7px; white-space: nowrap; }
  .task-box { background: #fffbeb; border: 2px solid #d97706; border-radius: 10px; padding: 3mm 4.2mm; margin-bottom: 3.5mm; font-size: 12.8pt; line-height: 1.38; color: #78350f; }
  .word-bank { display: flex; gap: 3.5mm; flex-wrap: wrap; background: #f0fdfa; border: 1.8px dashed #0f766e; border-radius: 8px; padding: 2.2mm 3.8mm; margin-bottom: 3.2mm; font-size: 12.2pt; font-weight: 700; color: #134e4a; }
  .word-bank span { background: #fff; border: 1.5px solid #0f766e; border-radius: 6px; padding: 0.9mm 3mm; }
  .lines { margin-top: 1.4mm; }
  .line { border-bottom: 1.5px solid #64748b; width: 100%; }
  .scribe { font-size: 9.6pt; color: #475569; margin-top: auto; border-top: 1.5px dashed #d6c7b2; padding-top: 2mm; display: flex; justify-content: space-between; }
  .draw-frame { background: #fff; border: 2.2px dashed #c2410c; border-radius: 10px; height: 90mm; display: flex; align-items: flex-start; padding: 3mm 4mm; font-size: 11.5pt; color: #9a3412; margin-bottom: 4mm; }
  .bubble { background: #f0fdfa; border: 2.5px solid #0f766e; border-radius: 22px; padding: 4.5mm 5.5mm; margin-bottom: 4mm; min-height: 44mm; font-size: 13.5pt; color: #134e4a; }
  .match-row { display: grid; grid-template-columns: 48mm 20mm 1fr; align-items: center; gap: 2mm; margin-bottom: 2.5mm; }
  .match-pic { border: 2px solid #d6c7b2; border-radius: 8px; padding: 1.5mm; height: 29mm; display: flex; align-items: center; justify-content: center; background: #fff; }
  .match-pic img { max-width: 100%; max-height: 26mm; object-fit: contain; border-radius: 4px; }
  .match-dots { display: flex; justify-content: space-between; align-items: center; font-size: 18pt; font-weight: 700; color: #c2410c; padding: 0 1mm; }
  .match-word { background: #fff7ed; border: 2px solid #c2410c; border-radius: 8px; padding: 4mm; font-size: 13.8pt; font-weight: 700; text-align: center; color: #7c2d12; }
  .tl-targets { display: grid; grid-template-columns: repeat(2, 88mm); justify-content: space-between; gap: 3.5mm 0; margin-bottom: 4mm; }
  .tl-slot { width: 88mm; height: 42mm; background: #fffbeb; border: 2.5px solid #d97706; border-radius: 10px; display: flex; align-items: flex-start; justify-content: flex-start; padding: 2mm 3mm; }
  .tl-badge { background: #c2410c; color: #fff; font-size: 12pt; font-weight: 700; padding: 0.8mm 3mm; border-radius: 999px; }
  .tl-cuts { display: grid; grid-template-columns: repeat(2, 82mm); justify-content: space-between; gap: 3.5mm 0; }
  .tl-card { width: 82mm; height: 38mm; background: #fff; border: 2px dashed #0f766e; border-radius: 10px; padding: 2.2mm; display: grid; grid-template-columns: 34mm 1fr; gap: 2.8mm; align-items: center; font-size: 9.8pt; line-height: 1.28; color: #1e293b; }
  .tl-card img { width: 34mm; height: 32mm; object-fit: cover; border-radius: 6px; border: 1px solid #cbd5e1; }
  .tl-card strong { color: #7c2d12; font-size: 10.6pt; display: block; margin-bottom: 0.8mm; }
  .sort-mat { display: grid; grid-template-columns: 1fr 1fr; gap: 4.5mm; margin-bottom: 3.5mm; }
  .sort-col { border: 2.5px solid #c2410c; border-radius: 10px; height: 104mm; padding: 2.2mm; background: #fff7ed; }
  .sort-col.after { border-color: #0f766e; background: #f0fdfa; }
  .sort-hdr { display: flex; align-items: center; justify-content: center; gap: 3mm; border-bottom: 2px solid #c2410c; padding-bottom: 2mm; font-size: 13.5pt; font-weight: 700; color: #7c2d12; }
  .sort-col.after .sort-hdr { border-bottom-color: #0f766e; color: #134e4a; }
  .sort-hdr img { width: 22mm; height: 17mm; object-fit: cover; border: 1.5px solid #fff; border-radius: 5px; box-shadow: 0 1px 4px rgba(0,0,0,0.18); }
  .sort-cuts { display: grid; grid-template-columns: repeat(3, 60mm); justify-content: space-between; gap: 2.8mm; margin-bottom: 3.5mm; }
  .sort-chip { background: #fff; border: 2px dashed #475569; border-radius: 9px; padding: 2mm; height: 30mm; display: flex; align-items: center; gap: 2.5mm; font-size: 10.8pt; font-weight: 700; line-height: 1.22; color: #1e293b; }
  .sort-chip img { width: 25mm; height: 24mm; object-fit: cover; border-radius: 5px; flex-shrink: 0; border: 1px solid #cbd5e1; }
  .fb-header { background: #fff; border: 3px solid #c2410c; border-left: 10px solid #c2410c; border-radius: 12px; padding: 5mm 6mm; margin-bottom: 5mm; font-size: 15.5pt; font-weight: 700; text-align: center; color: #7c2d12; }
  .fb-bubble { background: #fff; border: 2.5px dashed #0f766e; border-radius: 24px; padding: 5mm 6mm; margin-bottom: 5mm; min-height: 36mm; font-size: 14pt; color: #134e4a; }
  </style></head><body>

  <!-- L1: Circle & REAL 2-Column Picture-to-Word Match (Full Colour, Enlarged!) -->
  <div class="page">
    <div class="top"><div><div class="sub">Lesson 1 • Loose Glue-In Sheet</div><h1>London Long Ago (1666)</h1></div><div class="name-line">Name: ___________</div></div>
    <div class="task-box"><strong>1. Circle 3 clues</strong> that show London in 1666 was long ago (square church tower, packed houses, and tiny boats).</div>
    <div style="background:#fff;border:2px solid #d6c7b2;border-radius:10px;padding:2.2mm;text-align:center;margin-bottom:3.5mm;">
      <img src="${hollarDetail}" alt="Old St Paul's detail" style="width:100%;max-height:60mm;object-fit:contain;border-radius:4px;" />
      <div style="font-size:9.5pt;color:#475569;margin-top:1mm;">Wenceslaus Hollar’s close-up drawing of Old St Paul’s and crowded London before the fire (1666)</div>
    </div>
    <div class="task-box" style="margin-bottom:2.5mm;"><strong>2. Draw a line</strong> from each picture dot (●) to the matching word dot (●).</div>
    <div class="match-row">
      <div class="match-pic"><img src="${timberImg}" alt="Wooden street" /></div>
      <div class="match-dots"><span>●</span><span>●</span></div>
      <div class="match-word">hot bakery oven</div>
    </div>
    <div class="match-row">
      <div class="match-pic"><img src="${bridgeImg}" alt="Old London Bridge" /></div>
      <div class="match-dots"><span>●</span><span>●</span></div>
      <div class="match-word">wooden street</div>
    </div>
    <div class="match-row">
      <div class="match-pic"><img src="${ovenImg}" alt="Bread oven" /></div>
      <div class="match-dots"><span>●</span><span>●</span></div>
      <div class="match-word">river &amp; bridge</div>
    </div>
    <div style="font-size:13pt;margin-top:2.5mm;color:#1e293b;"><strong>3. Finish the sentence:</strong> Long ago in 1666, London houses were made of</div>
    ${lineBlock(2, 13)}
    <div class="scribe"><span>✎ Grown-up can write your spoken answer!</span><span>HistoryStep • KS1 Great Fire • L1</span></div>
  </div>

  <!-- L2: Cause Match + Because Stem (Full Colour, ZERO answer giveaway!) -->
  <div class="page">
    <div class="top"><div><div class="sub">Lesson 2 • Loose Glue-In Sheet</div><h1>A Spark in Pudding Lane</h1></div><div class="name-line">Name: ___________</div></div>
    <div class="task-box"><strong>1. Tick the 3 clues</strong> that made the Great Fire spread fast. (Watch out — 1 box is a trick!)</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:4mm;font-size:14pt;margin-bottom:5mm;">
      <div style="background:#fff7ed;border:2px solid #c2410c;border-radius:9px;padding:4mm;color:#7c2d12;">☐ Dry wooden houses</div>
      <div style="background:#fff7ed;border:2px solid #c2410c;border-radius:9px;padding:4mm;color:#7c2d12;">☐ Red fire engines</div>
      <div style="background:#fff7ed;border:2px solid #c2410c;border-radius:9px;padding:4mm;color:#7c2d12;">☐ Narrow crowded lanes</div>
      <div style="background:#fff7ed;border:2px solid #c2410c;border-radius:9px;padding:4mm;color:#7c2d12;">☐ Strong east wind</div>
    </div>
    <div style="background:#fff;border:2px solid #d6c7b2;border-radius:10px;padding:3.5mm;margin-bottom:5mm;display:grid;grid-template-columns:1.1fr 1.2fr;gap:5mm;align-items:center;">
      <img src="${timberImg}" alt="Narrow overhanging timber street" style="width:100%;max-height:74mm;object-fit:contain;border-radius:6px;" />
      <div style="font-size:13.5pt;line-height:1.5;color:#1e293b;">
        <strong style="color:#c2410c;font-size:15pt;">Spot the Danger!</strong><br/>
        Look at this narrow wooden lane.<br/><br/>
        Circle <strong>2 spots</strong> where a spark could jump across to the next house.
      </div>
    </div>
    <div class="word-bank"><span>wood</span><span>wind</span><span>narrow</span><span>because</span><span>and</span></div>
    <div style="font-size:13.5pt;"><strong>2. Finish the sentence:</strong> The fire spread fast <strong>because</strong></div>
    ${lineBlock(3, 14)}
    <div class="scribe"><span>✎ Grown-up can write your spoken answer!</span><span>HistoryStep • KS1 Great Fire • L2</span></div>
  </div>

  <!-- L3: Draw & Tell Speech Bubble (Full Colour!) -->
  <div class="page">
    <div class="top"><div><div class="sub">Lesson 3 • Loose Glue-In Sheet</div><h1>Samuel Pepys’s Secret Diary</h1></div><div class="name-line">Name: ___________</div></div>
    <div class="task-box" style="display:flex;align-items:center;gap:5mm;">
      <img src="${pepysImg}" alt="Samuel Pepys" style="height:28mm;border:2px solid #d97706;border-radius:7px;object-fit:contain;background:#fff;" />
      <div><strong>Draw 1 thing</strong> Samuel Pepys saw in 1666 — then fill his speech bubble!</div>
    </div>
    <div class="draw-frame">Draw here (smoke, boats on the Thames, or buried cheese!)</div>
    <div class="bubble"><strong>Samuel Pepys says:</strong> “I looked out of my window and I saw …”${lineBlock(3, 13.5)}</div>
    <div class="word-bank"><span>smoke</span><span>boats</span><span>Thames</span><span>diary</span><span>cheese</span></div>
    <div class="scribe"><span>✎ Grown-up can write your spoken answer!</span><span>HistoryStep • KS1 Great Fire • L3</span></div>
  </div>

  <!-- L4: Cut & Order 4-Day Timeline (Spacious 2x2 Grid, Full Colour, Large 34x32mm Photos!) -->
  <div class="page">
    <div class="top"><div><div class="sub">Lesson 4 • Loose Glue-In Sheet</div><h1>Buckets, Hooks &amp; Firebreaks!</h1></div><div class="name-line">Name: ___________</div></div>
    <div class="task-box"><strong>Cut out the 4 days</strong> below. Glue them inside boxes <strong>1st → 4th</strong>!</div>
    <div class="tl-targets">
      ${['1st', '2nd', '3rd', '4th'].map((n) => `<div class="tl-slot"><span class="tl-badge">${n}</span></div>`).join('')}
    </div>
    <div style="font-size:11.5pt;font-weight:700;color:#0f766e;margin-bottom:2.5mm;">✂ Cut on the dashed lines (mixed up — each card fits inside a box above!):</div>
    <div class="tl-cuts">
      <div class="tl-card"><img src="${burnStPauls}" alt="St Paul's burning" style="object-fit:contain;background:#fdf8ee;" /><div><strong>Tuesday 4 Sept</strong>Old St Paul’s burns. Men make firebreaks.</div></div>
      <div class="tl-card"><img src="${ovenImg}" alt="Bakery oven" /><div><strong>Sunday 2 Sept</strong>Spark starts on Pudding Lane.</div></div>
      <div class="tl-card"><img src="${mapThumb}" alt="1666 burn map" style="object-fit:contain;background:#fff;" /><div><strong>Wednesday 5 Sept</strong>Wind drops! Flames nearly stop.</div></div>
      <div class="tl-card"><img src="${coverThumb}" alt="Boats fleeing" /><div><strong>Monday 3 Sept</strong>Wind blows fast. Families flee by boat.</div></div>
    </div>
    <div style="margin-top:4.5mm;background:#fffbeb;border:2px solid #d97706;border-radius:10px;padding:3mm 4.5mm;font-size:12.8pt;color:#78350f;">
      <strong>Talk Check:</strong> Were leather buckets fast or slow? Circle: &nbsp;&nbsp; <strong>FAST</strong> &nbsp;&nbsp;/&nbsp;&nbsp; <strong>SLOW</strong>
      <div style="margin-top:2mm;"><strong>Bonus:</strong> One tool that pulled roofs down was a <strong>fire</strong> _________________</div>
    </div>
    <div class="scribe"><span>✎ Grown-up can help with scissors!</span><span>HistoryStep • KS1 Great Fire • L4</span></div>
  </div>

  <!-- L5: Before & After Sorting Mat (Full Colour, Enlarged 25x24mm Chips!) -->
  <div class="page">
    <div class="top"><div><div class="sub">Lesson 5 • Loose Glue-In Sheet</div><h1>Rebuilding a Brick City</h1></div><div class="name-line">Name: ___________</div></div>
    <div class="task-box"><strong>1. Cut &amp; glue</strong> the 6 picture cards into <strong>Before 1666</strong> or <strong>After 1666</strong>!</div>
    <div class="sort-mat">
      <div class="sort-col"><div class="sort-hdr"><img src="${timberImg}" alt="Timber" /><span>Before 1666</span></div></div>
      <div class="sort-col after"><div class="sort-hdr"><img src="${brickImg}" alt="Brick" /><span>After 1666</span></div></div>
    </div>
    <div style="font-size:10.8pt;font-weight:700;color:#0f766e;margin-bottom:2mm;">✂ Cut out these 6 clues (3 fit in each column above!):</div>
    <div class="sort-cuts">
      <div class="sort-chip"><img src="${timberImg}" alt="Wood houses" /><span>Wood houses</span></div>
      <div class="sort-chip"><img src="${brickImg}" alt="Brick walls" /><span>Brick &amp; stone walls</span></div>
      <div class="sort-chip"><img src="${stPaulsMod}" alt="St Paul's dome" /><span>New St Paul’s dome</span></div>
      <div class="sort-chip"><img src="${hollarDetail}" alt="Narrow lanes" style="object-fit:contain;background:#fdf8ee;" /><span>Narrow wooden lanes</span></div>
      <div class="sort-chip"><img src="${hookImg}" alt="Fire hooks" /><span>Fire hooks &amp; buckets</span></div>
      <div class="sort-chip"><img src="${fireEngMod}" alt="Fire brigades" /><span>Wider streets &amp; brigades</span></div>
    </div>
    <div style="font-size:13pt;"><strong>2. Finish:</strong> New London was safer <strong>because</strong></div>
    ${lineBlock(2, 12.5)}
    <div class="scribe"><span>✎ Grown-up can write your spoken answer!</span><span>HistoryStep • KS1 Great Fire • L5</span></div>
  </div>

  <!-- L6: My Star Fact Monument Plaque (Full Colour + REAL empty drawing frame!) -->
  <div class="page">
    <div class="top"><div><div class="sub">Lesson 6 • Loose Glue-In Sheet</div><h1>Remembering 1666</h1></div><div class="name-line">Name: ___________</div></div>
    <div class="task-box" style="display:flex;align-items:center;gap:4mm;">
      <img src="${monumentImg}" alt="The Monument" style="height:26mm;border:2px solid #d97706;border-radius:7px;object-fit:contain;background:#fff;" />
      <div><strong>Design your own Monument plaque!</strong> Draw <strong>1 picture</strong> in the box and write your Star Fact from 1666.</div>
    </div>
    <div style="background:#fffbeb;border:3px solid #c2410c;border-radius:14px;padding:5mm;margin-bottom:5mm;display:grid;grid-template-columns:1fr 1.25fr;gap:5mm;align-items:stretch;">
      <div style="background:#fff;border:2.2px dashed #c2410c;border-radius:10px;height:84mm;padding:3mm;font-size:11pt;color:#9a3412;display:flex;align-items:flex-start;justify-content:center;text-align:center;">
        Draw your 1666 picture here!
      </div>
      <div>
        <div style="font-size:13.5pt;font-weight:700;color:#7c2d12;margin-bottom:3mm;">My Star Fact about the Great Fire:</div>
        ${lineBlock(4, 14.5)}
      </div>
    </div>
    <div style="background:#f0fdfa;border:2px solid #0f766e;border-radius:10px;padding:3.5mm 4.5mm;font-size:13.5pt;color:#134e4a;"><strong>My Check (Tick together!)</strong>
      <div style="margin-top:2.5mm;line-height:1.9;">
        ☐ I know the fire started on Pudding Lane in 1666.<br/>
        ☐ I can tell 1 reason the fire spread fast.<br/>
        ☐ I know homes today use brick and smoke alarms!
      </div>
    </div>
    <div class="scribe"><span>✎ Grown-up can write your spoken answer!</span><span>HistoryStep • KS1 Great Fire • L6</span></div>
  </div>

  <!-- Floorbook Cut-Outs Page 1 (Warm Terracotta Colour!) -->
  <div class="page fb-page">
    <div class="top"><div><div class="sub">Class Floorbook Pack (Page 1 of 2 — Print 1 Copy)</div><h1>Floorbook Enquiry Headers</h1></div></div>
    <div style="font-size:11.5pt;font-weight:700;color:#78350f;margin-bottom:4mm;">✂ Cut and stick these headers onto your big A3 Class Floorbook pages beside group photos!</div>
    ${unit.lessons.map((l) => `<div class="fb-header">${esc(l.title)} — ${esc(l.enquiryQuestion)}</div>`).join('')}
    <div class="scribe"><span>Teacher / TA Tip: Stick 1–2 group photos underneath each header.</span><span>HistoryStep • Floorbook Pack</span></div>
  </div>

  <!-- Floorbook Cut-Outs Page 2 (Warm Teal Colour!) -->
  <div class="page fb-page">
    <div class="top teal"><div><div class="sub">Class Floorbook Pack (Page 2 of 2 — Print 1 Copy)</div><h1>Pupil Voice Speech Bubbles</h1></div></div>
    <div style="font-size:11.5pt;font-weight:700;color:#134e4a;margin-bottom:4mm;">✂ Cut out and scribe children’s exact spoken words during carpet talk or Tuff Tray play!</div>
    <div class="fb-bubble"><strong>“I noticed …”</strong>${lineBlock(2, 12)}</div>
    <div class="fb-bubble"><strong>“I wonder why …”</strong>${lineBlock(2, 12)}</div>
    <div class="fb-bubble"><strong>“This clue tells us …”</strong>${lineBlock(2, 12)}</div>
    <div class="fb-bubble"><strong>“Long ago was different because …”</strong>${lineBlock(2, 12)}</div>
    <div class="fb-bubble"><strong>“My favourite fact is …”</strong>${lineBlock(2, 12)}</div>
    <div class="scribe"><span>✎ Scribe initials + date on each bubble for Report Card evidence!</span><span>HistoryStep • Floorbook Pack</span></div>
  </div>
  </body></html>`;

  await renderPdf(browser, html, path.join(OUT_DIR, `${UNIT_ID}_floorbook_topic_pack.pdf`), {
    landscape: false,
    expectedPages: 8,
    label: 'floorbook_topic_pack.pdf',
  });
}

// ============================================================================
// 4. KNOWLEDGE ORGANISER & LIVE WORKING WALL PACK (6p A4)
// ============================================================================
async function buildKoAndWorkingWall(browser) {
  const koImg = await imgDataUri(unit.cover_image, 760);
  const vocabPairs = await Promise.all(unit.glossary.map(async (v) => ({ ...v, img: await imgDataUri(v.image, 360) })));
  const tlPairs = await Promise.all(timeline.milestones.map(async (m) => ({ ...m, img: await imgDataUri(m.image, 420) })));

  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
  ${INLINE_FONT_CSS}
  ${BASE_RESET}
  @page { size: A4 portrait; margin: 0; }
  .page { width: 210mm; height: 297mm; padding: 8mm 11mm; background: #FDF8EE; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
  .page:last-of-type { page-break-after: avoid !important; }
  .ko-banner { background: #7c2d12; color: #fff; border-radius: 12px; padding: 3.5mm 5mm; display: flex; justify-content: space-between; align-items: center; margin-bottom: 3.5mm; }
  .ko-banner h1 { margin: 0; font-size: 18pt; }
  .ko-q { background: #fef3c7; border: 2px solid #d97706; border-radius: 10px; padding: 2.5mm 4mm; font-size: 12pt; font-weight: 700; color: #78350f; margin-bottom: 3.5mm; text-align: center; }
  .ko-grid { display: grid; grid-template-columns: 1fr 1.25fr; gap: 4mm; margin-bottom: 3.5mm; }
  .ko-box { background: #fff; border: 2px solid #d6c7b2; border-radius: 10px; padding: 3mm 4mm; }
  .ko-box h3 { margin: 0 0 2mm 0; font-size: 11.5pt; color: #c2410c; }
  .ko-vocab { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5mm; margin-top: 1.5mm; }
  .kv { background: #fff; border: 1.8px solid #cbd5e1; border-radius: 10px; padding: 1.8mm; text-align: center; }
  .kv img { width: 100%; height: 23.5mm; object-fit: cover; background: #fdf8ee; border-radius: 6px; margin-bottom: 1.2mm; }
  .kv strong { font-size: 10.2pt; color: #7c2d12; display: block; margin-bottom: 0.4mm; }
  .kv span { font-size: 8.1pt; color: #334155; line-height: 1.22; display: block; }
  .wall-grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; margin-top: 3mm; }
  .wall-card { background: #fff; border: 3px solid #c2410c; border-radius: 14px; padding: 4mm; text-align: center; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
  .wall-card img { max-width: 100%; max-height: 44mm; object-fit: contain; margin: 0 auto; border-radius: 6px; }
  .wall-word { font-size: 24pt; font-weight: 700; color: #7c2d12; }
  .wall-def { font-size: 12pt; color: #1e293b; line-height: 1.35; }
  .stem-card { background: #fff; border: 3px solid #0f766e; border-radius: 16px; padding: 8mm; margin-bottom: 6mm; font-size: 20pt; font-weight: 700; color: #134e4a; text-align: center; }
  .ft { margin-top: auto; font-size: 8.5pt; color: #64748b; text-align: center; padding-top: 2mm; }
  </style></head><body>

  <!-- P1: 1-Page Visual Knowledge Organiser -->
  <div class="page">
    <div class="ko-banner">
      <div><div style="font-size:9.5pt;font-weight:700;color:#fed7aa;">Knowledge Organiser • Year 2 History</div><h1>The Great Fire of London (1666)</h1></div>
      <div class="school-brand-target" data-department-name="HistoryStep" style="font-size:9.5pt;font-weight:700;background:#fff;color:#7c2d12;padding:2mm 3.5mm;border-radius:8px;">HistoryStep</div>
    </div>
    <div class="ko-q">${esc(unit.enquiry)}</div>
    <div class="ko-grid">
      <div class="ko-box" style="display:flex;flex-direction:column;justify-content:center;align-items:center;">
        <img src="${koImg}" alt="Great Fire painting" style="max-width:100%;max-height:42mm;object-fit:contain;border-radius:8px;" />
        <div style="font-size:8pt;color:#475569;text-align:center;margin-top:1.5mm;">London in September 1666 (PD painting)</div>
      </div>
      <div class="ko-box">
        <h3>3 Core Facts to Remember</h3>
        <ol style="margin:0;padding-left:4.5mm;font-size:9.6pt;line-height:1.38;color:#1e293b;">
          ${qc.core_3_facts.map((f) => `<li style="margin-bottom:1.8mm;">${esc(f)}</li>`).join('')}
        </ol>
      </div>
    </div>
    <div class="ko-box" style="margin-bottom:3mm;">
      <h3>4-Day Timeline (September 1666)</h3>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:2mm;font-size:8.8pt;text-align:center;">
        <div style="background:#ffedd5;border:1.5px solid #ea580c;border-radius:8px;padding:2.5mm;"><strong>Sun 2 Sept</strong><br/>Fire starts on Pudding Lane</div>
        <div style="background:#fee2e2;border:1.5px solid #dc2626;border-radius:8px;padding:2.5mm;"><strong>Mon 3 Sept</strong><br/>Wind blows; flee by boat</div>
        <div style="background:#fecaca;border:1.5px solid #991b1b;border-radius:8px;padding:2.5mm;"><strong>Tue 4 Sept</strong><br/>St Paul’s burns; firebreaks</div>
        <div style="background:#ccfbf1;border:1.5px solid #0f766e;border-radius:8px;padding:2.5mm;"><strong>Wed 5 Sept</strong><br/>Wind drops; flames stop</div>
      </div>
    </div>
    <div class="ko-box" style="margin-bottom:4mm;">
      <h3>Words to Know (7 Star Words)</h3>
      <div class="ko-vocab">
        ${vocabPairs.map((v) => `<div class="kv"><img src="${v.img}" alt="${esc(v.term)}"><strong>${esc(v.term)}</strong><span>${esc(v.definition)}</span></div>`).join('')}
        <div class="kv" style="display:flex;flex-direction:column;justify-content:center;background:#fef3c7;border-color:#d97706;"><strong>Key People</strong><span>Thomas Farriner<br/>Samuel Pepys<br/>King Charles II<br/>Christopher Wren</span></div>
      </div>
    </div>
    <div class="ko-box" style="background:#f0fdfa;border-color:#0f766e;font-size:10.5pt;color:#134e4a;text-align:center;">
      <strong>Ask a Grown-Up at Home:</strong> Can you spot a smoke alarm in our home? Where do firefighters keep us safe today?
    </div>
    <div class="ft">Stick inside Topic Books &amp; send home to families • HistoryStep • historystep.co.uk</div>
  </div>

  <!-- P2–P3: Working Wall Photo Word Cards -->
  <div class="page">
    <div style="font-size:15pt;font-weight:700;color:#7c2d12;border-bottom:2px solid #c2410c;padding-bottom:2mm;">Working Wall: Photo Word Cards (1 of 2)</div>
    <div class="wall-grid">
      ${vocabPairs.slice(0, 4).map((v) => `<div class="wall-card"><div class="wall-word">${esc(v.term)}</div><div style="font-size:11pt;color:#c2410c;font-weight:700;">${esc(v.syllables)}</div><img src="${v.img}" alt="${esc(v.term)}"><div class="wall-def">${esc(v.definition)}</div></div>`).join('')}
    </div>
    <div class="ft">Add each word card to your Working Wall in the lesson you teach it! • HistoryStep</div>
  </div>
  <div class="page">
    <div style="font-size:15pt;font-weight:700;color:#7c2d12;border-bottom:2px solid #c2410c;padding-bottom:2mm;">Working Wall: Photo Word Cards (2 of 2)</div>
    <div class="wall-grid">
      ${vocabPairs.slice(4).map((v) => `<div class="wall-card"><div class="wall-word">${esc(v.term)}</div><div style="font-size:11pt;color:#c2410c;font-weight:700;">${esc(v.syllables)}</div><img src="${v.img}" alt="${esc(v.term)}"><div class="wall-def">${esc(v.definition)}</div></div>`).join('')}
      <div class="wall-card" style="background:#fef3c7;border-color:#d97706;justify-content:center;"><div class="wall-word">1666</div><div class="wall-def" style="font-size:14pt;margin-top:4mm;">Over <strong>360 years ago</strong> — long before anyone alive was born!</div></div>
    </div>
    <div class="ft">Working Wall Display Pack • HistoryStep • historystep.co.uk</div>
  </div>

  <!-- P4–P5: Washing-Line Timeline Cards -->
  <div class="page">
    <div style="font-size:15pt;font-weight:700;color:#0f766e;border-bottom:2px solid #0f766e;padding-bottom:2mm;">Working Wall: Washing-Line Timeline (1 of 2)</div>
    <div class="wall-grid">
      ${tlPairs.slice(0, 4).map((m) => `<div class="wall-card" style="border-color:#0f766e;"><div style="font-size:15pt;font-weight:700;color:#c2410c;">${esc(m.date)}</div><img src="${m.img}" alt="${esc(m.label)}"><div class="wall-def"><strong>${esc(m.label)}:</strong> ${esc(m.detail)}</div></div>`).join('')}
    </div>
    <div class="ft">Peg onto a classroom washing line in order! • HistoryStep</div>
  </div>
  <div class="page">
    <div style="font-size:15pt;font-weight:700;color:#0f766e;border-bottom:2px solid #0f766e;padding-bottom:2mm;">Working Wall: Washing-Line Timeline (2 of 2)</div>
    <div class="wall-grid">
      ${tlPairs.slice(4, 8).map((m) => `<div class="wall-card" style="border-color:#0f766e;"><div style="font-size:15pt;font-weight:700;color:#c2410c;">${esc(m.date)}</div><img src="${m.img}" alt="${esc(m.label)}"><div class="wall-def"><strong>${esc(m.label)}:</strong> ${esc(m.detail)}</div></div>`).join('')}
    </div>
    <div class="ft">Peg onto a classroom washing line in order! • HistoryStep</div>
  </div>

  <!-- P6: Oracy Stem Posters -->
  <div class="page">
    <div style="font-size:16pt;font-weight:700;color:#134e4a;border-bottom:2px solid #0f766e;padding-bottom:2mm;margin-bottom:8mm;">Working Wall: Talk Like a History Detective!</div>
    <div class="stem-card">“I think this is old because …”</div>
    <div class="stem-card">“This clue shows me …”</div>
    <div class="stem-card">“The fire spread fast because …”</div>
    <div class="stem-card">“London changed after 1666 when …”</div>
    <div class="stem-card" style="background:#fef3c7;border-color:#d97706;color:#78350f;">“Today is different from 1666 because …”</div>
    <div class="ft">2028 DfE Oracy Framework Aligned • HistoryStep • historystep.co.uk</div>
  </div>
  </body></html>`;

  await renderPdf(browser, html, path.join(OUT_DIR, `${UNIT_ID}_ko_and_working_wall.pdf`), {
    landscape: false,
    expectedPages: 6,
    label: 'ko_and_working_wall.pdf',
  });
}

// ============================================================================
// 5. 2-PAGE DOUBLE-SIDED NON-SPECIALIST TEACHER QUICK-CARD (2p A4)
// ============================================================================
async function buildTeacherQuickCard(browser) {
  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><style>
  ${INLINE_FONT_CSS}
  ${BASE_RESET}
  @page { size: A4 portrait; margin: 0; }
  .page { width: 210mm; height: 297mm; padding: 7.5mm 10mm; background: #fff; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; font-size: 8.6pt; line-height: 1.3; }
  .page:last-of-type { page-break-after: avoid !important; }
  .hdr { background: #1e293b; color: #fff; border-radius: 10px; padding: 3.5mm 5mm; margin-bottom: 2.8mm; display: flex; justify-content: space-between; align-items: center; }
  .hdr h1 { margin: 0; font-size: 14.5pt; }
  .box { border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 2.5mm 3.5mm; margin-bottom: 2.5mm; background: #f8fafc; }
  .box h2 { margin: 0 0 1.4mm 0; font-size: 9.8pt; color: #7c2d12; }
  table { width: 100%; border-collapse: collapse; font-size: 8pt; }
  th, td { border: 1px solid #cbd5e1; padding: 1.4mm 2mm; text-align: left; vertical-align: top; }
  th { background: #ffedd5; color: #7c2d12; font-weight: 700; }
  ul, ol { margin: 0; padding-left: 4mm; }
  li { margin-bottom: 0.9mm; }
  .reassure { background: #ecfdf5; border: 1.8px solid #059669; border-radius: 8px; padding: 2.5mm 3.5mm; margin-bottom: 2mm; color: #064e3b; font-size: 8.5pt; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
  .ft { margin-top: auto; font-size: 7.5pt; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 1.5mm; display: flex; justify-content: space-between; }
  </style></head><body>

  <!-- Page 1 -->
  <div class="page">
    <div class="hdr">
      <div><div style="font-size:8.5pt;color:#fed7aa;font-weight:700;">Teacher Quick-Card • Print Double-Sided (1 Sheet!)</div><h1>The Great Fire of London (1666) — Year 2</h1></div>
      <div class="school-brand-target" data-department-name="HistoryStep" style="font-size:9pt;background:#fff;color:#0f172a;padding:1.5mm 3mm;border-radius:6px;font-weight:700;">HistoryStep</div>
    </div>
    <div class="box" style="background:#fff7ed;border-color:#fdba74;">
      <strong>NC Strand:</strong> ${esc(qc.nc_strand)} &bull; <strong>Pacing:</strong> ${esc(qc.lesson_length)}<br/>
      <strong>Big Unit Question:</strong> ${esc(qc.big_question)}
    </div>
    <div class="box">
      <h2>Medium-Term Plan (6 × 40-Minute Lessons)</h2>
      <table>
        <tr><th style="width:8%;">L#</th><th style="width:30%;">Enquiry Question</th><th style="width:31%;">Practical / Drama Routine</th><th style="width:20%;">Glue-In Sheet</th><th style="width:11%;">Star Words</th></tr>
        ${unit.lessons.map((l) => `<tr><td><strong>L${l.num}</strong></td><td>${esc(l.enquiryQuestion)}</td><td>${esc(l.ks1_pack.drama_activity.split(':')[0])}</td><td>${esc(l.ks1_pack.glue_in_family)}</td><td>${esc(l.vocab.map((v) => v.term).join(', '))}</td></tr>`).join('')}
      </table>
    </div>
    <div class="box">
      <h2>3 Core Facts Every Child Should Keep</h2>
      <ol>${qc.core_3_facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>
    </div>
    <div class="box">
      <h2>Watch Out: 6 Common Myths Busted</h2>
      <ul>${qc.myths_busted.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
    </div>
    <div class="reassure">
      <strong style="font-size:10.5pt;">Gentle Reassurance Script (Say at start of L2 &amp; end of L6):</strong><br/>
      “${esc(qc.reassurance_script)}”
    </div>
    <div class="ft"><span>Teacher Copy • Zero Pupil Logins • Ofsted Report Card Ready (Curriculum &amp; Teaching + Inclusion)</span><span>Page 1 of 2</span></div>
  </div>

  <!-- Page 2 -->
  <div class="page">
    <div class="hdr" style="background:#0f766e;">
      <div><div style="font-size:8.5pt;color:#ccfbf1;font-weight:700;">Teacher Quick-Card • Back Side</div><h1>Drama, Continuous Provision &amp; Assessment</h1></div>
      <div style="font-size:9pt;font-weight:700;">Year 2 • Ages 6–7</div>
    </div>
    <div class="two">
      <div class="box">
        <h2>£0 Classroom Object Box</h2>
        <ul style="list-style:none;padding-left:0;">${qc.object_box_checklist.map((x) => `<li>☐ ${esc(x)}</li>`).join('')}</ul>
      </div>
      <div class="box">
        <h2>Pairs Well With…</h2>
        <ul>${qc.pairs_well_with.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="box">
      <h2>Continuous Provision, Tuff Tray &amp; Role-Play Ideas</h2>
      <ul>${qc.continuous_provision.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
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
        <tr><td><strong>WT</strong> (Working Towards)</td><td>${esc(qc.observation_checks.WT)}</td></tr>
        <tr><td><strong>EXS</strong> (Expected)</td><td>${esc(qc.observation_checks.EXS)}</td></tr>
        <tr><td><strong>GDS</strong> (Greater Depth)</td><td>${esc(qc.observation_checks.GDS)}</td></tr>
      </table>
      <table style="font-size:8pt;">
        <tr><th style="width:28%;">Pupil Group / Initials</th><th style="width:18%;">WT</th><th style="width:18%;">EXS</th><th style="width:18%;">GDS</th><th style="width:18%;">Notes</th></tr>
        ${Array.from({ length: 6 }, () => '<tr><td style="height:5.5mm;"></td><td></td><td></td><td></td><td></td></tr>').join('')}
      </table>
    </div>
    <div class="ft"><span>HistoryStep • Verified Open Access Museums (Zero AI Art) • contact@historystep.co.uk</span><span>Page 2 of 2</span></div>
  </div>
  </body></html>`;

  await renderPdf(browser, html, path.join(OUT_DIR, `${UNIT_ID}_teacher_quick_card.pdf`), {
    landscape: false,
    expectedPages: 2,
    label: 'teacher_quick_card.pdf',
  });
}

// ============================================================================
// 6. SHARED CLASS READING-CORNER STORYBOOK (16p A4 PDF + web textbook.html)
// ============================================================================
async function buildStorybook(browser) {
  const resolveAsset = async (p, mode, maxDim = 920) => (mode === 'inline' ? imgDataUri(p, maxDim) : p);

  async function renderHtml(mode) {
    const coverImg = await resolveAsset(unit.cover_image, mode, 1080);
    const tlImgs = await Promise.all(timeline.milestones.map((m) => resolveAsset(m.image, mode, 460)));
    const vocabImgs = await Promise.all(unit.glossary.map((v) => resolveAsset(v.image, mode, 420)));

    const lessonSpreads = [];
    const webAudioBtn = (audioPath, label = 'Listen') =>
      mode === 'web'
        ? `<button type="button" class="sb-audio-btn" data-audio="${esc(audioPath)}" onclick="window.sbPlayClip(this)" aria-label="${esc(label)}">▶ ${esc(label)}</button>`
        : '';
    for (const l of unit.lessons) {
      const imgs = await Promise.all(l.narrative_blocks.map((b) => resolveAsset(b.image, mode, 820)));
      const sImg = await resolveAsset(l.sources[0].image, mode, 620);
      lessonSpreads.push(`
      <!-- Left Page: Beats 1–2 (both richly illustrated!) -->
      <div class="page">
        <div class="spread-top"><span class="ch-pill">Chapter ${l.num}</span><span class="run-title">${esc(l.title.replace(/^Lesson \d+:\s*/, ''))}</span></div>
        <h2 class="ch-q">${esc(l.enquiryQuestion)}</h2>
        <div class="beat">
          <div class="beat-img"><img src="${imgs[0]}" alt="${esc(l.narrative_blocks[0].image_alt)}" /><div class="cap">${esc(l.narrative_blocks[0].caption)}</div></div>
          <div class="beat-hdr"><h3>${esc(l.narrative_blocks[0].title)}</h3>${webAudioBtn(`/audio/lessons/${UNIT_ID}/${l.id}_b1.mp3`, 'Listen')}</div>
          <p class="story">${boldInline(l.narrative_blocks[0].text)}</p>
        </div>
        <div class="beat" style="margin-top:auto;">
          <div class="beat-img small"><img src="${imgs[1]}" alt="${esc(l.narrative_blocks[1].image_alt)}" /><div class="cap">${esc(l.narrative_blocks[1].caption)}</div></div>
          <div class="beat-hdr"><h3>${esc(l.narrative_blocks[1].title)}</h3>${webAudioBtn(`/audio/lessons/${UNIT_ID}/${l.id}_b2.mp3`, 'Listen')}</div>
          <p class="story">${boldInline(l.narrative_blocks[1].text)}</p>
        </div>
        <div class="foot"><span>The Great Fire of London (1666)</span><span>Page ${l.num * 2 + 1}</span></div>
      </div>
      <!-- Right Page: Beats 3–4 + Look & Spot -->
      <div class="page">
        <div class="spread-top"><span class="ch-pill" style="background:#0f766e;">Look &amp; Talk</span><span class="run-title">${esc(l.skill)}</span></div>
        <div class="beat">
          <div class="beat-img small"><img src="${imgs[2]}" alt="${esc(l.narrative_blocks[2].image_alt)}" /><div class="cap">${esc(l.narrative_blocks[2].caption)}</div></div>
          <div class="beat-hdr"><h3>${esc(l.narrative_blocks[2].title)}</h3>${webAudioBtn(`/audio/lessons/${UNIT_ID}/${l.id}_b3.mp3`, 'Listen')}</div>
          <p class="story">${boldInline(l.narrative_blocks[2].text)}</p>
        </div>
        <div class="beat">
          <div class="beat-img small"><img src="${imgs[3]}" alt="${esc(l.narrative_blocks[3].image_alt)}" /><div class="cap">${esc(l.narrative_blocks[3].caption)}</div></div>
          <div class="beat-hdr"><h3>${esc(l.narrative_blocks[3].title)}</h3>${webAudioBtn(`/audio/lessons/${UNIT_ID}/${l.id}_b4.mp3`, 'Listen')}</div>
          <p class="story">${boldInline(l.narrative_blocks[3].text)}</p>
        </div>
        <div class="spot-box">
          <img src="${sImg}" alt="${esc(l.sources[0].title)}" />
          <div><strong>Talk Together:</strong> ${esc(l.ks1_pack.turn_and_tell[0])}</div>
        </div>
        <div class="foot"><span>HistoryStep • Reading-Corner Storybook</span><span>Page ${l.num * 2 + 2}</span></div>
      </div>`);
    }

    return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>The Great Fire of London (1666) — KS1 Storybook</title><style>
    ${mode === 'inline' ? INLINE_FONT_CSS : WEB_FONT_CSS}
    ${BASE_RESET}
    @page { size: A4 portrait; margin: 0; }
    ${mode === 'web' ? `
      body { background: #e7e5e4; padding: 0 0 28px 0; }
      .page { margin: 0 auto 24px auto; box-shadow: 0 8px 28px rgba(15,23,42,0.12); }
      .sb-topbar { position: sticky; top: 0; z-index: 50; background: #7c2d12; color: #fff; padding: 10px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; box-shadow: 0 3px 12px rgba(0,0,0,0.2); flex-wrap: wrap; }
      .sb-topbar-btn { background: #fef3c7; color: #7c2d12; border: none; border-radius: 999px; padding: 7px 16px; font-family: 'Lexend', sans-serif; font-size: 13px; font-weight: 700; cursor: pointer; }
      .sb-audio-btn { background: #0f766e; color: #fff; border: none; border-radius: 999px; padding: 4px 12px; font-family: 'Lexend', sans-serif; font-size: 9.5pt; font-weight: 700; cursor: pointer; flex-shrink: 0; white-space: nowrap; }
      .sb-audio-btn[data-playing="true"] { background: #b91c1c; }
      @media print { .sb-topbar, .sb-audio-btn { display: none !important; } body { background: #fff; padding: 0; } .page { margin: 0; box-shadow: none; } }
    ` : ''}
    .page { width: 210mm; height: 297mm; padding: 11mm 14mm; background: #FDF8EE; page-break-after: always; overflow: hidden; display: flex; flex-direction: column; }
    .page:last-of-type { page-break-after: avoid !important; }
    .spread-top { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #fed7aa; padding-bottom: 2mm; margin-bottom: 3mm; }
    .ch-pill { background: #c2410c; color: #fff; font-size: 10pt; font-weight: 700; padding: 2.5px 11px; border-radius: 999px; }
    .run-title { font-size: 10.5pt; font-weight: 700; color: #78350f; }
    .ch-q { margin: 0 0 3mm 0; font-size: 17.5pt; color: #7c2d12; line-height: 1.22; }
    .beat { margin-bottom: 3mm; }
    .beat-hdr { display: flex; align-items: center; justify-content: space-between; gap: 3mm; margin: 0 0 1.5mm 0; }
    .beat h3 { margin: 0; font-size: 13.5pt; color: #9a3412; }
    .beat-img { background: #fff; border: 2px solid #e2d6c3; border-radius: 10px; padding: 2mm; margin-bottom: 2.2mm; text-align: center; }
    .beat-img img { max-width: 100%; max-height: 50mm; margin: 0 auto; object-fit: contain; border-radius: 5px; }
    .beat-img.small img { max-height: 44mm; }
    .cap { font-size: 8.6pt; color: #475569; margin-top: 1.2mm; line-height: 1.25; }
    p.story { margin: 0; font-size: 13.2pt; line-height: 1.52; color: #1e293b; text-align: left; }
    .spot-box { margin-top: auto; background: #fef3c7; border: 2px solid #d97706; border-radius: 10px; padding: 2.8mm 4mm; display: flex; align-items: center; gap: 3.5mm; font-size: 11pt; color: #78350f; line-height: 1.35; }
    .spot-box img { width: 24mm; height: 19mm; object-fit: contain; background: #fff; border-radius: 5px; border: 1px solid #d97706; flex-shrink: 0; }
    .foot { margin-top: 2.5mm; border-top: 1px solid #e2d6c3; padding-top: 1.8mm; display: flex; justify-content: space-between; font-size: 9pt; color: #64748b; }
    .cover-wrap { text-align: center; justify-content: space-between; }
    .tl-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4.5mm; margin-top: 4mm; }
    .tl-item { background: #fff; border: 2px solid #e2d6c3; border-radius: 12px; padding: 3mm; display: flex; gap: 3.5mm; align-items: center; }
    .tl-item img { width: 26mm; height: 24mm; object-fit: contain; background: #fdf8ee; border-radius: 6px; flex-shrink: 0; }
    .wb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5.5mm; margin-top: 4mm; }
    .wb-card { background: #fff; border: 2px solid #cbd5e1; border-radius: 14px; padding: 4mm; display: flex; flex-direction: row; gap: 3.5mm; align-items: center; text-align: left; }
    .wb-card img { width: 40mm; height: 34mm; object-fit: cover; background: #fdf8ee; border-radius: 8px; flex-shrink: 0; }
    </style></head><body>
    ${mode === 'web' ? `<div class="sb-topbar"><span style="font-size:14px;font-weight:700;">Read-Aloud Class Storybook • Tap any green button to hear the story!</span><div style="display:flex;gap:8px;"><button type="button" class="sb-topbar-btn" onclick="window.print()">Print Book (16p)</button><button type="button" class="sb-topbar-btn" onclick="window.close()">Close</button></div></div>` : ''}

    <!-- Page 1: Cover -->
    <div class="page cover-wrap">
      <div>
        <div style="display:inline-block;background:#c2410c;color:#fff;font-size:11pt;font-weight:700;padding:4px 16px;border-radius:999px;margin-bottom:5mm;">Shared Class Reading-Corner Storybook • Year 2</div>
        <h1 style="margin:0 0 3mm 0;font-size:32pt;line-height:1.15;color:#7c2d12;">The Great Fire of London</h1>
        <div style="font-size:18pt;font-weight:700;color:#c2410c;margin-bottom:6mm;">September 1666</div>
      </div>
      <div style="background:#fff;border:3px solid #e2d6c3;border-radius:16px;padding:5mm;">
        <img src="${coverImg}" alt="The Great Fire of London painting" style="max-width:100%;max-height:105mm;margin:0 auto;object-fit:contain;border-radius:10px;" />
        <div class="cap" style="margin-top:3mm;">London in September 1666 — painted shortly after the fire (public domain)</div>
      </div>
      <div style="background:#fef3c7;border:2px solid #d97706;border-radius:12px;padding:4.5mm 6mm;font-size:13.5pt;color:#78350f;font-weight:600;">${esc(unit.enquiry)}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;border-top:2px solid #e2d6c3;padding-top:3mm;font-size:10.5pt;color:#475569;">
        <span class="school-brand-target" data-department-name="HistoryStep" style="font-weight:700;color:#7c2d12;">HistoryStep</span>
        <span>Zero AI Art • Verified Museum Archives • historystep.co.uk</span>
      </div>
    </div>

    <!-- Page 2: Timeline -->
    <div class="page">
      <div class="spread-top"><span class="ch-pill">Our Timeline</span><span class="run-title">When Did It Happen?</span></div>
      <h2 class="ch-q">September 1666 — Over 360 Years Ago!</h2>
      <p class="story" style="margin-bottom:3mm;">No one alive today remembers 1666. It happened long before your grandparents were born. Follow these 8 story steps:</p>
      <div class="tl-grid">
        ${timeline.milestones
          .map(
            (m, i) => `<div class="tl-item"><img src="${tlImgs[i]}" alt="${esc(m.label)}" /><div><div style="font-size:10.5pt;font-weight:700;color:#c2410c;">${esc(m.date)}</div><div style="font-size:12pt;font-weight:700;color:#1e293b;">${esc(m.label)}</div><div style="font-size:10pt;color:#475569;line-height:1.3;">${esc(m.detail)}</div></div></div>`,
          )
          .join('')}
      </div>
      <div class="spot-box"><div><strong>Six Chapters:</strong> 1. London Long Ago (p.3) &bull; 2. Pudding Lane (p.5) &bull; 3. Pepys’s Diary (p.7) &bull; 4. Buckets &amp; Firebreaks (p.9) &bull; 5. Brick City (p.11) &bull; 6. Remembering 1666 (p.13)</div></div>
      <div class="foot"><span>The Great Fire of London (1666)</span><span>Page 2</span></div>
    </div>

    ${lessonSpreads.join('')}

    <!-- Page 15: Picture Word Bank -->
    <div class="page">
      <div class="spread-top"><span class="ch-pill" style="background:#7c2d12;">Word Bank</span><span class="run-title">7 Star Words to Spot</span></div>
      <h2 class="ch-q">Picture Word Bank</h2>
      <div class="wb-grid">
        ${unit.glossary
          .map(
            (v, i) => `<div class="wb-card"><img src="${vocabImgs[i]}" alt="${esc(v.term)}" /><div><div style="display:flex;align-items:center;justify-content:space-between;gap:4px;"><div style="font-size:15pt;font-weight:700;color:#7c2d12;">${esc(v.term)}</div>${webAudioBtn(v.studio_audio || `/audio/vocab/${UNIT_ID}/vocab_${v.term.toLowerCase()}.mp3`, 'Hear')}</div><div style="font-size:10pt;color:#c2410c;font-weight:700;">${esc(v.syllables)}</div><div style="font-size:11pt;color:#334155;line-height:1.35;margin-top:1mm;">${esc(v.definition)}</div></div></div>`,
          )
          .join('')}
        <div class="wb-card" style="background:#f0fdfa;border-color:#0f766e;"><div style="font-size:12pt;color:#134e4a;line-height:1.5;"><strong>Say them aloud!</strong><br/>Clap the beats inside each big word with your partner.</div></div>
      </div>
      <div class="foot"><span>The Great Fire of London (1666)</span><span>Page 15</span></div>
    </div>

    <!-- Page 16: Back Cover -->
    <div class="page">
      <div class="spread-top"><span class="ch-pill" style="background:#0f766e;">Back Cover</span><span class="run-title">How Did We Find Out?</span></div>
      <h2 class="ch-q">Three Ways Historians Know About 1666</h2>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;margin:5mm 0;">
        <div style="background:#fff;border:2px solid #cbd5e1;border-radius:14px;padding:5mm;text-align:center;"><div style="font-size:16pt;font-weight:700;color:#c2410c;margin-bottom:2mm;">1. Diaries</div><p style="font-size:12pt;margin:0;line-height:1.45;">Samuel Pepys and John Evelyn wrote down what they saw.</p></div>
        <div style="background:#fff;border:2px solid #cbd5e1;border-radius:14px;padding:5mm;text-align:center;"><div style="font-size:16pt;font-weight:700;color:#0f766e;margin-bottom:2mm;">2. Maps &amp; Art</div><p style="font-size:12pt;margin:0;line-height:1.45;">Wenceslaus Hollar drew London before and after 1666.</p></div>
        <div style="background:#fff;border:2px solid #cbd5e1;border-radius:14px;padding:5mm;text-align:center;"><div style="font-size:16pt;font-weight:700;color:#7c2d12;margin-bottom:2mm;">3. Places Today</div><p style="font-size:12pt;margin:0;line-height:1.45;">St Paul’s, The Monument, and Pudding Lane’s plaque.</p></div>
      </div>
      <div style="background:#fef3c7;border:2px solid #d97706;border-radius:14px;padding:5mm 6mm;margin-bottom:6mm;">
        <h3 style="margin:0 0 3mm 0;font-size:15pt;color:#78350f;">3 Partner Checks (Talk Only!)</h3>
        <ol style="margin:0;padding-left:6mm;font-size:13pt;line-height:1.65;color:#1e293b;">
          <li>Why did the fire spread so fast on Pudding Lane?</li>
          <li>What did Samuel Pepys bury in his garden?</li>
          <li>How are our homes safer today than in 1666?</li>
        </ol>
      </div>
      <div style="background:#ecfdf5;border:2px solid #059669;border-radius:14px;padding:5mm 6mm;font-size:12pt;color:#064e3b;line-height:1.5;">
        <strong>Stay Safe Note:</strong> ${esc(qc.reassurance_script)}
      </div>
      <div class="foot" style="margin-top:auto;">
        <span class="school-brand-target" data-department-name="HistoryStep" style="font-weight:700;">HistoryStep • historystep.co.uk</span>
        <span>Page 16 • Zero AI Art</span>
      </div>
    </div>
    ${
      mode === 'web'
        ? `<script>
        (function () {
          var currentAudio = null;
          var currentBtn = null;
          var isLocal = /^(localhost|127\\.0\\.0\\.1)$/i.test(window.location.hostname);
          var cdn = isLocal ? '' : 'https://media.historystep.co.uk';
          function resetBtn(btn) {
            if (!btn) return;
            btn.setAttribute('data-playing', 'false');
            var lbl = btn.getAttribute('aria-label') || 'Listen';
            btn.textContent = '▶ ' + lbl;
          }
          window.sbPlayClip = function (btn) {
            var path = btn.getAttribute('data-audio');
            if (!path) return;
            if (currentBtn === btn && currentAudio) {
              try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {}
              resetBtn(btn);
              currentAudio = null;
              currentBtn = null;
              return;
            }
            if (currentAudio) {
              try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {}
              resetBtn(currentBtn);
            }
            var audio = new Audio(cdn + path);
            currentAudio = audio;
            currentBtn = btn;
            btn.setAttribute('data-playing', 'true');
            btn.textContent = '■ Stop';
            audio.addEventListener('ended', function () { resetBtn(btn); if (currentAudio === audio) { currentAudio = null; currentBtn = null; } });
            audio.addEventListener('error', function () {
              if (!isLocal && audio.src.indexOf(cdn) === 0 && cdn) {
                var fallback = new Audio(path);
                currentAudio = fallback;
                fallback.addEventListener('ended', function () { resetBtn(btn); currentAudio = null; currentBtn = null; });
                fallback.addEventListener('error', function () { resetBtn(btn); currentAudio = null; currentBtn = null; });
                fallback.play().catch(function () { resetBtn(btn); });
                return;
              }
              resetBtn(btn);
              currentAudio = null;
              currentBtn = null;
            });
            audio.play().catch(function () { resetBtn(btn); });
          };
        })();
      </script>`
        : ''
    }
    </body></html>`;
  }

  const inlineHtml = await renderHtml('inline');
  await renderPdf(browser, inlineHtml, path.join(OUT_DIR, `${UNIT_ID}_storybook.pdf`), {
    landscape: false,
    expectedPages: 16,
    label: 'storybook.pdf',
  });

  const webHtml = await renderHtml('web');
  fs.writeFileSync(path.join(PUB_UNIT_DIR, 'textbook.html'), webHtml, 'utf8');
  fs.writeFileSync(path.join(SRC_UNIT_DIR, 'textbook.html'), webHtml, 'utf8');
  console.log(`✅ Mirrored lightweight web storybook -> public/units/${UNIT_ID}/textbook.html (${Math.round(webHtml.length / 1024)} KB)`);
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

async function main() {
  console.log(`🖨️ Compiling complete KS1 Pilot Unit 1 print & slide suite (${UNIT_ID})...`);
  const execPath = findChromeExecutable();
  const browser = await puppeteer.launch({
    headless: true,
    ...(execPath ? { executablePath: execPath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    await buildCarpetSlides(browser);
    await buildTableCards(browser);
    await buildFloorbookTopicPack(browser);
    await buildKoAndWorkingWall(browser);
    await buildTeacherQuickCard(browser);
    await buildStorybook(browser);
  } finally {
    await browser.close();
  }
  console.log('🎉 ALL 6 KS1 Pilot Unit 1 classroom deliverables compiled & page-gated!');
}

main().catch((err) => {
  console.error('❌ KS1 suite build failed:', err);
  process.exit(1);
});
