/**
 * Shared Parameterized 28-Page Master Classroom Textbook + 3 × 12p Booklet Compiler
 * for Pearson Edexcel International GCSE History (4HI1).
 * Usage: node scripts/render_igcse_edexcel_28page_textbook.cjs <unit_id>
 *
 * Bakes in the flagship white editorial TOC cards (`KT X.Y` pill, >= 8.5pt bold title,
 * right-aligned `pp. X–Y`, italic serif Enquiry Question >= 7.9pt, `COURSE CONTENTS` bar,
 * clean running header, Zero Maps p.3, 0px overflow, >= 95% fill).
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const UNIT_ID = process.argv[2];
const SCRATCH_PREVIEWS = 'C:\\Users\\fives\\.gemini\\antigravity\\brain\\fc0eacf3-170c-4629-8dd7-1e7f0c9e55c8\\scratch\\print_previews';

const { TEXTBOOK_CONFIGS: CONFIGS } = require('./igcse_edexcel_configs.cjs');

if (!UNIT_ID || !CONFIGS[UNIT_ID]) {
  console.error('Usage: node scripts/render_igcse_edexcel_28page_textbook.cjs <unit_id>');
  process.exit(1);
}
const CFG = CONFIGS[UNIT_ID];

function loadCiePatchedCompileUnit() {
  const cmtPath = path.join(__dirname, 'compile_master_textbook.cjs');
  const src = fs.readFileSync(cmtPath, 'utf8').replace(
    'HistoryStep · Independent Publication for Pearson Edexcel GCSE (Not Endorsed by Pearson)',
    'HistoryStep · Independent Publication for Pearson Edexcel 4HI1 (Not Endorsed by Pearson Edexcel)',
  );
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', src);
  fn(require, mod, mod.exports, __dirname, cmtPath);
  return mod.exports.compileUnit;
}
const compileUnit = loadCiePatchedCompileUnit();

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function getBase64Image(relPath) {
  if (!relPath) return '';
  const cand = path.join(ROOT_DIR, 'public', relPath.replace(/^\//, ''));
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    const ext = path.extname(cand).toLowerCase();
    return `data:${ext === '.png' ? 'image/png' : 'image/jpeg'};base64,` + fs.readFileSync(cand).toString('base64');
  }
  return '';
}
function cleanProse(text) {
  return String(text || '')
    .replace(/<span\s+class=["'](?:para-ref|para-pill|archival-meta-tag)["']>[^<]*<\/span>\s*/gi, '')
    .replace(/\[\d+\.\d+[A-Z]?\]\s*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
function extractParagraphs(rawHtml) {
  return String(rawHtml || '')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n')
    .replace(/<\/?p[^>]*>/gi, '')
    .split(/\n\s*\n|\n/)
    .map(cleanProse)
    .filter(Boolean);
}

function generateInsideFrontCover(unitData) {
  const specData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', CFG.specFile), 'utf8'));
  const secCount = specData.sections.length;
  let html = '';
  for (let sIdx = 0; sIdx < secCount; sIdx++) {
    const sec = specData.sections[sIdx];
    const ktNum = sec.keyTopicNumber || (sIdx + 1);
    const matched = unitData.lessons
      .map((l, globalIdx) => ({ l, globalIdx }))
      .filter(({ l }) => {
        const p = String(l.prefix || '');
        const kt = String(l.key_topic || '');
        return new RegExp(`^KT\\s*${ktNum}\\.`, 'i').test(p) || new RegExp(`^Key\\s*Topic\\s*${ktNum}\\b`, 'i').test(kt);
      });
    const rowsHtml = matched.map(({ l, globalIdx }) => {
      const startP = globalIdx * 2 + 4;
      const specPoint = l.specification_anchor || ((sec.topics[0] && sec.topics[0].points.join(' • ')) || '');
      return `
        <div class="inside-spec-row">
          <div class="isr-header">
            <div class="isr-left">
              <span class="isr-code">${esc(l.prefix)}</span>
              <span class="isr-question">${esc(l.title.replace(/^KT\s*\d+\.\d+:\s*/, ''))}</span>
            </div>
            <span class="isr-pages">Spread ${globalIdx + 1} &bull; pp. ${startP}–${startP + 1}</span>
          </div>
          <p class="isr-blurb">${esc(specPoint)}</p>
        </div>`;
    }).join('');
    html += `
      <div class="inside-kt-group" style="flex:0 0 auto !important; margin-bottom:4px;">
        <div class="inside-kt-header">
          <span class="ikt-badge">KT${ktNum}</span>
          <span class="ikt-title">${esc(sec.title.replace(/^\d+\.\s*/, '').replace(/^Focus\s*\d+:\s*/i, '').toUpperCase())}</span>
        </div>
        <div class="inside-kt-rows">${rowsHtml}</div>
      </div>`;
  }
  return html;
}

function extractTemplateParts() {
  const awSrc = fs.readFileSync(path.join(__dirname, 'render_american_west_28page_master_textbook.cjs'), 'utf8');
  const styleMatch = awSrc.match(/<style>[\s\S]*?<\/style>/);
  const scriptMatch = awSrc.match(/<script>[\s\S]*?<\/script>/);
  if (!styleMatch || !scriptMatch) throw new Error('Could not extract CSS/JS from 28p master textbook template');
  const themedStyle = styleMatch[0].replace('</style>', `
    :root { --accent-primary: ${CFG.accent}; --accent-dark: ${CFG.accentDark}; --accent-gold: ${CFG.gold}; }
    .front-cover { background: ${CFG.coverGrad} !important; }
    .cover-spec-pill { background: ${CFG.gold} !important; color: #fff !important; }
    .inside-kt-header, .spine-header-strip, .quiz-top-masthead { border-color: ${CFG.accent} !important; }
    .ikt-badge, .qtm-badge, .shs-badge, .isr-code, .block-ref, .eq-badge, .anchor-badge { background: ${CFG.accent} !important; color: #fff !important; border-radius: 3px; }
    .spine-dot { background: ${CFG.gold} !important; border-color: ${CFG.accent} !important; }
    .spine-date { background: #0f172a !important; color: #fbbf24 !important; }
    .isr-code { padding: 1.5px 6px !important; font-weight: 800 !important; flex-shrink: 0; }
    .ikt-badge { padding: 2px 7px !important; font-weight: 800 !important; flex-shrink: 0; }
    .isr-header { gap: 8px !important; }
    .isr-left { min-width: 0 !important; flex: 1 !important; }
    .isr-pages, .cover-synopsis-badge, .cover-synopsis-tag, .quiz-card-title, .quiz-card-range, .page-running-header span { white-space: nowrap !important; }
    .block-header, .block-header *, .sec-head, .sec-head *, .block-title { text-align: left !important; }
    .masthead-title, .masthead-badge, .cover-spec-pill, .cover-hero-caption, .cover-synopsis-badge, .cover-synopsis-tag { font-size: 7.6pt !important; }
    .cover-footer { display: flex !important; justify-content: space-between !important; align-items: center !important; gap: 18px !important; font-size: 7.5pt !important; white-space: nowrap !important; width: 100% !important; box-sizing: border-box !important; }
    .cover-hero-caption { padding: 2.5px 7px !important; line-height: 1.2 !important; }
    .cover-synopsis-body p { font-size: 9.0pt !important; line-height: 1.32 !important; }
    .qtm-title-group p, .qtm-badge, .quiz-instructions-banner, .quiz-card-title, .quiz-card-range, .quiz-q-item { font-size: 7.5pt !important; }
    .quiz-instructions-banner { padding: 1.5mm 3mm !important; line-height: 1.24 !important; margin-bottom: 1.6mm !important; }
    .quiz-grid { gap: 2.2mm 10px !important; }
    .quiz-card { padding: 1.8mm 2.8mm !important; }
    .quiz-card-head { margin-bottom: 1mm !important; padding-bottom: 0.6mm !important; }
    .quiz-q-item { line-height: 1.18 !important; font-size: 7.65pt !important; }
    .quiz-grid { flex: 1 !important; min-height: 0 !important; display: grid !important; grid-template-columns: repeat(2, 1fr) !important; grid-template-rows: repeat(3, 1fr) !important; gap: 6px !important; align-content: stretch !important; }
    .quiz-card { display: flex !important; flex-direction: column !important; height: 100% !important; min-height: 0 !important; }
    .quiz-card-list { flex: 1 !important; display: flex !important; flex-direction: column !important; justify-content: space-evenly !important; margin: 2px 0 0 !important; }
    .quiz-page .page-running-header span, .quiz-page .page-running-footer span { font-size: 7.5pt !important; }
    .inside-directory-container { flex: 1 !important; min-height: 0 !important; display: flex !important; flex-direction: column !important; justify-content: space-between !important; gap: 3px !important; }
    .inside-spec-row { padding: 3px 7px !important; }
    .inside-kt-group { margin-bottom: 3px !important; flex: 1 !important; display: flex !important; flex-direction: column !important; justify-content: space-between !important; }
    .isr-blurb { font-size: 7.7pt !important; line-height: 1.25 !important; }
    .spine-timeline-list { position: relative !important; flex: 1 !important; display: flex !important; flex-direction: column !important; gap: 4.5px !important; justify-content: space-between !important; padding-left: 14px !important; }
    .spine-timeline-list::before { content: ''; position: absolute; left: 4.5px; top: 8px; bottom: 8px; width: 2px; background: ${CFG.accent}; border-radius: 2px; }
    .spine-item { position: relative !important; flex: 1 !important; display: flex !important; align-items: stretch !important; }
    .spine-dot { position: absolute !important; left: -13.5px !important; top: 50% !important; transform: translateY(-50%) !important; width: 8px !important; height: 8px !important; border-radius: 50% !important; border: 2px solid ${CFG.accent} !important; background: ${CFG.gold} !important; z-index: 2 !important; }
    .spine-card { flex: 1 !important; display: flex !important; flex-direction: column !important; justify-content: center !important; padding: 3.5px 10px !important; }
    .spine-card-head { display: flex !important; align-items: baseline !important; gap: 7px !important; flex-wrap: nowrap !important; }
    .spine-date { margin-right: 0 !important; flex-shrink: 0 !important; padding: 1px 6px !important; border-radius: 3px !important; }
    .spine-title { font-size: 8.6pt !important; }
    .spine-desc { font-size: 7.8pt !important; line-height: 1.28 !important; }
    .spread-stage-q { break-inside: avoid; break-before: avoid; background: #f8fafc; border-left: 2.5px solid ${CFG.accent}; padding: 3px 6.5px; margin: 4px 0 0 0; border-radius: 0 3px 3px 0; display: flex; align-items: baseline; gap: 5px; line-height: 1.24; }
    .spread-stage-q .sq-kicker { font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; letter-spacing: 0.05em; text-transform: uppercase; color: ${CFG.accent}; background: #e2e8f0; padding: 1px 4px; border-radius: 2px; flex-shrink: 0; }
    .spread-stage-q .sq-text { font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 700; color: #0f172a; line-height: 1.24; text-align: left; }
    </style>`);
  const tunedScript = scriptMatch[0]
    .replace('let fs = 6.5;\n      let pad = 3.5;\n      let gap = 4.0;', 'let fs = 7.7;\n      let pad = 2.6;\n      let gap = 3.5;')
    .replace("qs.forEach(q => { q.style.fontSize = (f - 0.65).toFixed(2) + 'pt'; });", "qs.forEach(q => { q.style.fontSize = Math.max(7.5, f - 0.2).toFixed(2) + 'pt'; });")
    .replace('&& fs > 5.0)', '&& fs > 7.5)')
    .replace('let fs = 8.8;\n      while (page.scrollHeight > page.clientHeight && fs > 6.0)', 'let fs = 9.0;\n      while (page.scrollHeight > page.clientHeight && fs > 8.95)')
    .replace("'p, h2, h3, h4, .block-header, .sec-head, .block-hdr, li'", "'p, h2, h3, h4, .block-header, .sec-head, .block-hdr, .spread-stage-q, li'");
  return { styleBlock: themedStyle, scriptBlock: tunedScript };
}

function buildHtml(unitData) {
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image(unitData.cover_image);

  const coverTocHtml = unitData.lessons.map((l, idx) => {
    const startP = idx * 2 + 4;
    const cleanT = l.title.replace(/^KT\s*\d+\.\d+:\s*/, '').replace(/\s*\(\d{4}(?:[–-]\d{2,4})?\)\s*$/, '');
    const eq = String(l.enquiry || '').trim();
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.97); color: #0f172a; border-radius: 5px; border-left: 4px solid #f59e0b; padding: 6px 9px; box-shadow: 0 2px 6px rgba(0,0,0,0.22); display: flex; flex-direction: column; justify-content: center;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
          <div style="display:flex; align-items:flex-start; gap:5px; min-width:0; flex:1;">
            <span style="background:${CFG.accent}; color:#ffffff; font-family:var(--font-sans); font-size:7.6pt; font-weight:800; padding:1.5px 5px; border-radius:3px; letter-spacing:0.3px; white-space:nowrap; flex-shrink:0; margin-top:1px;">${esc(l.prefix)}</span>
            <span class="aw-cov-enq-title" style="font-family:var(--font-sans); font-size:9.1pt; font-weight:800; color:#0f172a; line-height:1.18;">${esc(cleanT)}</span>
          </div>
          <span style="font-family:var(--font-sans); font-size:8.0pt; font-weight:800; color:${CFG.accent}; white-space:nowrap; flex-shrink:0; margin-top:1px;">pp. ${startP}&ndash;${startP + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family:var(--font-body); font-style:italic; font-size:8.2pt; color:#334155; line-height:1.22; margin-top:3px;">${esc(eq)}</div>
      </div>`;
  }).join('');

  const milestoneItemsHtml = CFG.milestones.map((m) => `
    <div class="spine-item">
      <div class="spine-dot"></div>
      <div class="spine-card">
        <div class="spine-card-head"><span class="spine-date">${esc(m.date)}</span><span class="spine-title">${esc(m.title)}</span></div>
        <p class="spine-desc">${esc(m.desc)}</p>
      </div>
    </div>`).join('');

  const spreadsHtml = unitData.lessons.map((l, idx) => {
    const versoP = idx * 2 + 4;
    const rectoP = versoP + 1;
    const versoBlocks = l.narrative_blocks.slice(0, 2);
    const rectoBlocks = l.narrative_blocks.slice(2, 5);
    const cleanT = l.title.replace(/^KT\s*\d+\.\d+:\s*/, '');
    const wbStages = Array.isArray(l.workbook_stages) ? l.workbook_stages : [];
    const cdStages = Array.isArray(l.causal_domino_spine?.stages) ? l.causal_domino_spine.stages : [];
    const renderBlock = (b, bIdx) => {
      const rawQ = (wbStages[bIdx] && wbStages[bIdx].question) || (cdStages[bIdx] && cdStages[bIdx].question) || b.question || '';
      const q = String(rawQ).replace(/<[^>]+>/g, ' ').replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
      const qHtml = q ? `<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">${esc(q)}</span></div>` : '';
      return `
      <section class="narrative-block">
        <div class="block-header"><span class="block-ref">Stage ${b.stage_num || bIdx + 1}</span><span class="block-date">${esc(b.date)}</span><h2 class="block-title">${esc(b.title)}</h2></div>
        ${extractParagraphs(b.text).map((p) => `<p class="prose-p">${p}</p>`).join('\n')}
        ${qHtml}
      </section>`;
    };
    const rhFocus = l.key_topic.replace(/^Key\s*Topic\s*\d+:\s*/i, '').trim().toUpperCase();
    return `
      <div class="a4-page verso textbook-page spread-density-medium" data-page="${versoP}" id="page-${versoP}">
        <header class="page-running-header"><span class="rh-left">Edexcel 4HI1 &bull; ${esc(rhFocus)}</span><span class="rh-right">${esc(l.prefix)} &bull; PART I</span></header>
        <div class="enquiry-title-banner">
          <div class="enquiry-meta-row"><span class="enquiry-badge">${esc(l.prefix)} &bull; ENQUIRY ${String(idx + 1).padStart(2, '0')} &bull; Edexcel 4HI1</span><span class="enquiry-subtitle-tag">${esc(versoBlocks.map((b) => b.title).join(' • '))}</span></div>
          <h1 class="enquiry-main-title">${esc(cleanT)}</h1>
          <div class="enquiry-question-box"><span class="eq-badge">KEY ENQUIRY QUESTION</span><span class="eq-text">${esc(l.enquiry)}</span></div>
        </div>
        <div class="prose-body"><div class="prose-columns">${versoBlocks.map((b, i) => renderBlock(b, i)).join('\n')}</div></div>
        <footer class="page-running-footer"><span>HistoryStep &bull; ${esc(CFG.runningFooterLeft)} &bull; Enquiry ${String(idx + 1).padStart(2, '0')} Part I</span><span class="page-num">Page ${versoP} / 28</span></footer>
      </div>
      <div class="a4-page recto textbook-page spread-density-medium" data-page="${rectoP}" id="page-${rectoP}">
        <header class="page-running-header"><span class="rh-left">${esc(CFG.runningTitle)}</span><span class="rh-right">${esc(l.prefix)} &bull; PART II</span></header>
        <div class="recto-header-banner">
          <div class="recto-meta-row"><span class="recto-part-tag">${esc(l.prefix)} PART II: CONTINUED (STAGES 3&ndash;5)</span><span class="recto-subhead">${esc(rectoBlocks.map((b) => b.title).join(' • '))}</span></div>
          <div class="recto-anchor-box"><span class="anchor-badge">KEY IDEA</span><span class="anchor-text">${esc(l.narrative_blocks[4]?.desc || l.enquiry)}</span></div>
        </div>
        <div class="prose-body"><div class="prose-columns">${rectoBlocks.map((b, i) => renderBlock(b, i + 2)).join('\n')}</div></div>
        <footer class="page-running-footer"><span>HistoryStep &bull; ${esc(CFG.runningFooterLeft)} &bull; Enquiry ${String(idx + 1).padStart(2, '0')} Part II</span><span class="page-num">Page ${rectoP} / 28</span></footer>
      </div>`;
  }).join('\n');

  const quizCardsHtml = [0, 1, 2, 3, 4, 5].map((c) => {
    const lA = unitData.lessons[c * 2];
    const lB = unitData.lessons[c * 2 + 1];
    const pick5 = (l) => (l.quiz || []).map((q) => String(q.question || '').trim()).sort((a, b) => a.length - b.length).slice(0, 5);
    const qs = [...pick5(lA), ...pick5(lB)].map((q, qi) => `<li class="quiz-q-item"><span class="q-num">${c * 10 + qi + 1}.</span><span class="q-text">${esc(q)}</span></li>`).join('');
    return `<div class="quiz-card"><div class="quiz-card-head"><span class="quiz-card-title">${esc(CFG.quizCardTitles[c])}</span><span class="quiz-card-range">pp. ${c * 4 + 4}–${c * 4 + 7}</span></div><ol class="quiz-card-list">${qs}</ol></div>`;
  }).join('');

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(CFG.coverTitle)} &bull; 28-Page Master Classroom Textbook (Edexcel 4HI1)</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">${styleBlock}</head><body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department"><span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span><span class="masthead-badge">${esc(CFG.mastheadBadge)}</span></header>
    <div class="cover-title-group"><span class="cover-spec-pill">${esc(CFG.coverPill)}</span><h1>${esc(CFG.coverTitle)}</h1><p>${esc(CFG.coverSub)}</p></div>
    <div style="display:grid; grid-template-columns:82mm 1fr; gap:10px; align-items:stretch; margin-bottom:3.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom:0; display:flex; flex-direction:column;">
        <div class="cover-hero-img-box" style="height:58mm; background:#0f172a; overflow:hidden;"><img src="${coverImgData}" alt="${esc(CFG.heroAlt)}" style="object-fit:cover; object-position:center 35%; width:100%; height:100%;"></div>
        <div class="cover-hero-caption" style="flex:1; display:flex; align-items:center;">${esc(CFG.heroCaption)}</div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom:0; justify-content:center;">
        <div class="cover-synopsis-header"><span class="cover-synopsis-badge">${esc(CFG.overviewBadge)}</span><span class="cover-synopsis-tag">${esc(CFG.overviewTag)}</span></div>
        <div class="cover-synopsis-body">${CFG.overviewParas.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      </div>
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.12); border-radius:4px; padding:3px 9px; margin-bottom:2.5mm; font-family:var(--font-sans); font-size:7.6pt; font-weight:800; color:#fde68a; letter-spacing:0.6px; text-transform:uppercase;">
      <span>Course Contents &bull; 12 Pure Narrative Enquiries</span><span>Pages 4&ndash;27</span>
    </div>
    <div class="cover-enquiries-grid" style="display:grid; grid-template-columns:1fr 1fr; gap:5.5px 7px; flex:1; min-height:0;">${coverTocHtml}</div>
    <footer class="cover-footer"><span>HistoryStep &bull; Pearson Edexcel International GCSE (4HI1)</span><span>Not Endorsed by Pearson</span></footer>
  </div>
  <div class="a4-page verso inside-cover" id="page-2" data-page="2">
    <header class="page-running-header"><span class="rh-left">SPECIFICATION DIRECTORY &bull; Edexcel 4HI1</span><span class="rh-right">INSIDE FRONT COVER</span></header>
    <div class="inside-directory-container">${generateInsideFrontCover(unitData)}</div>
    <footer class="page-running-footer"><span>Independent resource aligned to Pearson Edexcel International GCSE History (4HI1) &bull; Zero SPaG Marks</span><span class="page-num">Page 2 / 28</span></footer>
  </div>
  <div class="a4-page recto milestone-page" id="page-3" data-page="3">
    <header class="page-running-header"><span class="rh-left">CHRONOLOGICAL MILESTONE SPINE &bull; ${esc(unitData.period)}</span><span class="rh-right">SIXTEEN TURNING POINTS</span></header>
    <div class="spine-header-strip"><span class="shs-badge">MASTER TIMELINE</span><span class="shs-title">${esc(CFG.coverTitle)}: Sixteen Defining Turning Points</span></div>
    <div class="spine-timeline-list">${milestoneItemsHtml}</div>
    <footer class="page-running-footer"><span>HistoryStep &bull; ${esc(CFG.runningFooterLeft)} &bull; Chronological Overview</span><span class="page-num">Page 3 / 28</span></footer>
  </div>
  ${spreadsHtml}
  <div class="a4-page recto quiz-page" id="page-28" data-page="28">
    <header class="page-running-header"><span class="rh-left">MASTER RETRIEVAL QUIZ &bull; 60 ESSENTIAL QUESTIONS</span><span class="rh-right">ZERO ANSWERS PRINTED</span></header>
    <div class="quiz-top-masthead"><div class="qtm-title-group"><h1>60-Question Knowledge Retrieval Check</h1><p>${esc(CFG.coverTitle)} &bull; Partner Quiz or Solo Closed-Book Recall</p></div><span class="qtm-badge">60 QUESTIONS</span></div>
    <div class="quiz-instructions-banner"><strong>How to Use:</strong> Cover the narrative pages and answer ten questions from each focus card. Check answers inside your HistoryStep Retrieval Companion or online at <strong>historystep.co.uk</strong>. Zero SPaG marks apply on Pearson Edexcel International GCSE History (4HI1).</div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer"><span>HistoryStep &bull; ${esc(CFG.runningFooterLeft)} &bull; Retrieval Check</span><span class="page-num">Page 28 / 28</span></footer>
  </div>
  ${scriptBlock}
</body></html>`;
}

function registerKtBookletsInMemory(unitData) {
  for (const b of CFG.booklets) {
    const terms = b.indices.flatMap((li) => unitData.lessons[li].vocab.slice(0, 2)).map((v) => ({ term: v.term, def: v.definition }));
    const figures = b.figIdx.map((fi) => {
      const f = unitData.key_individuals[fi];
      return { name: f.name, role: String(f.role || '').slice(0, 28).trim(), detail: f.significance };
    });
    const ms = b.indices.flatMap((li, idx) => {
      const l = unitData.lessons[li];
      return [
        { date: l.narrative_blocks[0].date, stage: `Enquiry ${idx + 1}`, title: l.narrative_blocks[0].title, desc: l.narrative_blocks[0].desc },
        { date: l.narrative_blocks[4].date, stage: `Enquiry ${idx + 1}`, title: l.narrative_blocks[4].title, desc: l.narrative_blocks[4].desc },
      ];
    });
    TEXTBOOK_UNIT_REGISTRY[`${UNIT_ID}_${b.key}`] = {
      key: `${UNIT_ID}_${b.key}`, unitId: UNIT_ID, editionId: b.key, template: '12p_4spreads', lessonIndices: b.indices,
      htmlNames: [`textbook_${b.key}_PUBLISHER.html`, `textbook_${b.key}.html`],
      pdfName: `${UNIT_ID}_textbook_${b.key}.pdf`,
      seriesKicker: `Pearson Edexcel IGCSE (4HI1) · DEPTH STUDY · ${b.key}`,
      unitKicker: `${CFG.runningTitle} · ${b.key} (${b.period})`,
      coverTitle: b.title, coverSubtitle: b.sub, period: b.period,
      accent: b.accent, accentDark: b.dark, accentSoft: b.soft, accentTint: b.tint, secondary: b.sec,
      heroImage: b.hero, heroLayout: 'wide', heroFit: 'contain', heroBg: '#0f172a',
      heroCaption: b.cap, synopsis: b.syn, driveTargets: [], desktopSandboxName: null,
      milestonesHeading: `Eight Defining Turning Points (${b.period})`, milestonesSub: b.sub, milestones: ms,
      referencePage: { kicker: `SPECIFICATION DOSSIER · KEY INDIVIDUALS & TERMINOLOGY (${b.key})`, heading: `Key Figures & Core Concepts (${b.period})`, figures, terms },
    };
  }
}

async function main() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${UNIT_ID}.json`), 'utf8'));
  const html = buildHtml(unitData);
  const pubDir = path.join(ROOT_DIR, 'public', 'units', UNIT_ID);
  const srcDir = path.join(ROOT_DIR, 'units', UNIT_ID);
  const pdfDir = path.join(ROOT_DIR, 'public', 'pdfs');
  fs.mkdirSync(pubDir, { recursive: true }); fs.mkdirSync(srcDir, { recursive: true });
  fs.mkdirSync(pdfDir, { recursive: true }); fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });
  const htmlPath = path.join(pubDir, 'textbook_UNIFIED.html');
  fs.writeFileSync(htmlPath, html, 'utf8');
  fs.writeFileSync(path.join(srcDir, 'textbook_UNIFIED.html'), html, 'utf8');
  fs.writeFileSync(path.join(pubDir, 'textbook.html'), html, 'utf8');
  fs.writeFileSync(path.join(srcDir, 'textbook.html'), html, 'utf8');

  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: true, executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
    await page.goto('file://' + htmlPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'] });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof autoFitCoverBlurb === 'function') autoFitCoverBlurb();
      if (typeof autoFitCoverEnquiries === 'function') autoFitCoverEnquiries();
      document.querySelectorAll('.aw-cov-enq-title').forEach((el) => { if (parseFloat(getComputedStyle(el).fontSize) < 11.2) el.style.fontSize = '8.5pt'; });
      document.querySelectorAll('.aw-cov-enq-q').forEach((el) => { if (parseFloat(getComputedStyle(el).fontSize) < 10.4) el.style.fontSize = '7.9pt'; });
      if (typeof autoFitInsideCoverDirectory === 'function') autoFitInsideCoverDirectory();
      if (typeof autoFitPage3Milestones === 'function') autoFitPage3Milestones();
      if (typeof autoFitSpreadTypography === 'function') autoFitSpreadTypography();
      // Auto-fit Page 28 retrieval quiz grid so 60 questions never collide with footer on any 4HI1 unit
      const p28 = document.getElementById('page-28');
      if (p28) {
        const footer = p28.querySelector('.page-running-footer');
        const grid = p28.querySelector('.quiz-grid');
        if (footer && grid) {
          let pad = 4, lh = 1.2, qGap = 1.5;
          for (let step = 0; step < 8; step++) {
            const fTop = footer.getBoundingClientRect().top;
            const gBot = grid.getBoundingClientRect().bottom;
            if (gBot <= fTop - 6) break;
            pad = Math.max(2, pad - 0.5);
            lh = Math.max(1.1, lh - 0.02);
            qGap = Math.max(0.5, qGap - 0.25);
            grid.style.gap = `${Math.max(3, pad + 1)}px 6px`;
            grid.style.flex = '0 1 auto';
            grid.querySelectorAll('.quiz-card').forEach((c) => { c.style.padding = `${pad}px 6px`; });
            grid.querySelectorAll('.quiz-card-head').forEach((h) => { h.style.marginBottom = '1.5px'; h.style.paddingBottom = '1px'; });
            grid.querySelectorAll('.quiz-card-list').forEach((ul) => { ul.style.gap = `${qGap}px`; ul.style.fontSize = '7.55pt'; ul.style.lineHeight = lh.toFixed(2); ul.style.margin = '0'; ul.style.padding = '0'; });
            grid.querySelectorAll('.quiz-q-item, .q-text, .q-num').forEach((el) => { el.style.fontSize = '7.55pt'; el.style.lineHeight = lh.toFixed(2); el.style.marginBottom = '0px'; el.style.paddingBottom = '0px'; });
          }
        }
      }
    });
    await new Promise((r) => setTimeout(r, 700));
    const cal = await page.content();
    for (const d of [pubDir, srcDir]) {
      fs.writeFileSync(path.join(d, 'textbook_UNIFIED.html'), cal, 'utf8');
      fs.writeFileSync(path.join(d, 'textbook.html'), cal, 'utf8');
    }
    const auditResults = await auditPageBudget(page, { maxPages: 28, exactPageCount: 28, footerVoidWarningThresholdPx: 45, pageSelector: '.a4-page' });
    printSpaceAuditReport(auditResults, `${UNIT_ID}/textbook_UNIFIED.html`);
    if (auditResults.hasErrors) throw new Error(`${UNIT_ID} 28p textbook reprographic audit failed`);

    for (const pNum of [1, 2, 3, 4, 5, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) await el.screenshot({ path: path.join(SCRATCH_PREVIEWS, `${UNIT_ID}_tb_p${String(pNum).padStart(2, '0')}.png`) });
    }
    const pdfPath = path.join(pdfDir, `${UNIT_ID}_textbook.pdf`);
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    await page.close();
    const parsed = await pdfParse(fs.readFileSync(pdfPath));
    if (parsed.numpages !== 28) throw new Error(`Skia mismatch: expected 28p, got ${parsed.numpages}p`);
    console.log(`✅ Compiled 28p Master Textbook (${parsed.numpages}/28p, ${(fs.statSync(pdfPath).size / 1048576).toFixed(2)} MB) -> ${pdfPath}`);

    if (!process.argv.includes('--master-only')) {
      registerKtBookletsInMemory(unitData);
      for (const b of CFG.booklets) {
        const key = `${UNIT_ID}_${b.key}`;
        await compileUnit(key, browser);
        const qaDir = path.join(__dirname, 'qa_screenshots', key);
        if (fs.existsSync(qaDir)) fs.rmSync(qaDir, { recursive: true, force: true });
      }
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { main };
