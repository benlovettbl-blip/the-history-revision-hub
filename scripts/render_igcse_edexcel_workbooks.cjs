/**
 * Shared Parameterized 32-Page Flagship Pupil Workbook Compiler
 * for Pearson Edexcel International GCSE History (4HI1).
 * Usage: node scripts/render_igcse_edexcel_workbooks.cjs <unit_id>
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { generateQrSvg } = require('./components/render_standard_cover.cjs');
const {
  renderGcseEditorialBackCover,
  getGcseBackCoverCss,
  getGcseBackCoverCustomizerScript,
} = require('./components/render_gcse_editorial_back_cover.cjs');
const { renderGcseOpenVerso, getGcseOpenVersoScript } = require('./components/render_gcse_open_verso.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historystep.co.uk';
const TOTAL_PAGES = 32;
const SCRATCH_PREVIEWS = 'C:\\Users\\fives\\.gemini\\antigravity\\brain\\fc0eacf3-170c-4629-8dd7-1e7f0c9e55c8\\scratch\\print_previews';

const { WB_CONFIGS } = require('./igcse_edexcel_configs.cjs');

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function getBase64Image(relPath) {
  if (!relPath) return '';
  const cand = path.join(ROOT, 'public', relPath.replace(/^\//, ''));
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    return `data:${path.extname(cand).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg'};base64,` + fs.readFileSync(cand).toString('base64');
  }
  return '';
}
function cleanStem(q) {
  return String(q || '').replace(/\s*\[\d+\s*marks?\]\s*$/i, '').trim();
}

const cmeGoldenSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const GOLDEN_STYLE = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/)[0];

function buildWorkbookData(unitId) {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${unitId}.json`), 'utf8'));
  const lessons = unitData.lessons.map((lesson, idx) => {
    const num = idx + 1;
    const qs = lesson.exam_practice.questions;
    return {
      id: lesson.id, lessonId: lesson.id, slug: lesson.slug, num, code: lesson.prefix,
      subTitle: lesson.title.replace(/^KT\s*\d+\.\d+:\s*/, ''),
      inquiryQuestion: lesson.enquiry,
      textbookPages: `pp. ${num * 2 + 2}–${num * 2 + 3}`,
      leftPage: 2 + idx * 2, rightPage: 3 + idx * 2,
      stages: lesson.narrative_blocks.map((b, sIdx) => ({ num: sIdx + 1, title: b.title, date: b.date, question: b.question, questionHeading: b.question, cue: b.date })),
      spineMode: 'chronological',
      vocabBank: (lesson.vocab || []).map((v) => v.term).slice(0, 8),
      qDesc: qs[0], qSecond: qs[1], qThird: qs[2], sources: lesson.sources || [],
    };
  });
  return { unitData, lessons };
}

function renderFooter(pageNum, cfg) {
  if (pageNum % 2 === 0) {
    return `<div class="page-footer-strip"><span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span><span class="footer-quip" style="text-align:right;">For Pearson Edexcel International GCSE History (4HI1) &bull; ${esc(cfg.footerTitle)}</span></div>`;
  }
  return `<div class="page-footer-strip"><span class="footer-quip" style="text-align:left;">HistoryStep &bull; Independent IGCSE Workbook (Not Endorsed by Pearson Edexcel)</span><span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span></div>`;
}

function renderFrontCover(unitId, unitData, lessons, cfg) {
  const coverB64 = getBase64Image(unitData.cover_image);
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=${unitId}`);
  const paperFormat = cfg.paperFormat || 'P1';
  const plcRows = lessons.map((l, idx) => {
    const rawL = unitData.lessons[idx] || {};
    const ktMatch = String(rawL.prefix || l.code || '').match(/(\d+)/);
    const hdrIdx = ktMatch ? Math.min(cfg.focusHeaders.length - 1, Math.max(0, Number(ktMatch[1]) - 1)) : Math.floor((idx * cfg.focusHeaders.length) / lessons.length);
    const prevRaw = idx > 0 ? unitData.lessons[idx - 1] : null;
    const prevMatch = prevRaw ? String(prevRaw.prefix || lessons[idx - 1].code || '').match(/(\d+)/) : null;
    const prevIdx = idx > 0 ? (prevMatch ? Math.min(cfg.focusHeaders.length - 1, Math.max(0, Number(prevMatch[1]) - 1)) : Math.floor(((idx - 1) * cfg.focusHeaders.length) / lessons.length)) : -1;
    const hdr = hdrIdx !== prevIdx ? `
      <tr style="background:${cfg.accentSoft}; border-top:1px solid ${cfg.accentBorder}; border-bottom:1px solid ${cfg.accentBorder};">
        <td colspan="3" style="padding:2.6px 7px; font-family:'Inter',sans-serif; font-size:7.6pt; font-weight:900; color:${cfg.accent}; text-transform:uppercase; letter-spacing:0.25px; line-height:1.15;">${esc(cfg.focusHeaders[hdrIdx])}</td>
      </tr>` : '';
    return `${hdr}
      <tr style="border-bottom:0.8px solid #cbd5e1; background:#ffffff;">
        <td style="padding:2.5px 7px; font-family:'Inter',sans-serif; font-size:8.3pt; line-height:1.18; color:#0f172a; border-right:1px solid #cbd5e1;">
          <strong style="color:${cfg.accent};">${esc(l.code)}</strong> &bull; <span style="font-weight:700;">${esc(l.subTitle)}</span> <span style="color:#64748b; font-weight:600; font-size:7.6pt;">(pp. ${l.leftPage}&ndash;${l.rightPage})</span>
        </td>
        <td style="width:14mm; text-align:center; vertical-align:middle; border-right:1px solid #cbd5e1;"><span style="display:inline-block; width:10px; height:10px; border:1.2px solid #0f172a; border-radius:2px; background:#fff;"></span></td>
        <td style="width:14mm; text-align:center; vertical-align:middle;"><span style="display:inline-block; width:10px; height:10px; border:1.2px solid #0f172a; border-radius:2px; background:#fff;"></span></td>
      </tr>`;
  }).join('');

  const qStrip = paperFormat === 'P2A'
    ? [
        ['4HI1/02A (a) &bull; Two Features', '6m (~8m)', '#0f766e', '#ccfbf1', 'Describe two distinct features with accurate detail (AO1). Zero SPaG.'],
        ['4HI1/02A (b) &bull; Cross-Reference', '8m (~12m)', '#0369a1', '#e0f2fe', 'Compare sources showing agreement, difference &amp; extent (AO3).'],
        ['4HI1/02A (c) &bull; Interpretation', '16m (~25m)', '#1d4ed8', '#dbeafe', 'Analyse sources + extract with contextual knowledge &amp; verdict.'],
        ['Full Option Timing', '30m / 45m', '#0f172a', '#e2e8f0', 'Zero SPaG marks on Pearson Edexcel 4HI1 Paper 2 Section A.'],
      ]
    : paperFormat === 'P2B'
      ? [
          ['4HI1/02B (a) &bull; Compare Periods', '6m (~8m)', '#0f766e', '#ccfbf1', 'Two explicit comparisons backed by facts from both periods (AO1+AO2).'],
          ['4HI1/02B (b) &bull; Explain Two Causes', '8m (~11m)', '#0369a1', '#e0f2fe', 'Two developed paragraphs explaining distinct causes (AO1+AO2).'],
          ['4HI1/02B (c) &bull; Evaluation Essay', '16m (~24m)', '#1d4ed8', '#dbeafe', 'Three distinct aspects + criteria-led judgement (AO1+AO2).'],
          ['Full Option Timing', '30m / 45m', '#0f172a', '#e2e8f0', 'Zero SPaG marks on Pearson Edexcel 4HI1 Paper 2 Section B.'],
        ]
      : [
          ['4HI1/01 (a) &bull; Extract Impression', '6m (~8m)', '#0f766e', '#ccfbf1', 'Analyse tone, language &amp; content selection with short quotes only.'],
          ['4HI1/01 (b) &bull; Explain Two Effects', '8m (~11m)', '#0369a1', '#e0f2fe', 'Two developed paragraphs explaining distinct effects (AO1+AO2).'],
          ['4HI1/01 (c) &bull; How Far Do You Agree?', '16m (~24m)', '#1d4ed8', '#dbeafe', 'Three aspects (2 stimulus + 1 own) + criteria-led judgement.'],
          ['Full Option Timing', '30m / 45m', '#0f172a', '#e2e8f0', 'Zero SPaG marks on Pearson Edexcel 4HI1 Paper 1 Depth Studies.'],
        ];
  const qStripHtml = qStrip.map(([t, m, col, bg, desc]) => `
    <div style="border:1.1px solid #0f172a; border-top:2.5px solid ${col}; border-radius:3px; padding:3.2px 6px; background:#fff;">
      <div style="display:flex; justify-content:space-between; align-items:center; font-family:'Inter',sans-serif; margin-bottom:1.5px; gap:4px;"><strong style="font-size:7.6pt; color:#0f172a; text-transform:uppercase;">${t}</strong><span style="font-size:7.6pt; font-weight:900; background:${bg}; color:${col}; padding:0.5px 4.5px; border-radius:2px; white-space:nowrap;">${m}</span></div>
      <div style="font-family:'Inter',sans-serif; font-size:7.6pt; color:#334155; line-height:1.15;">${desc}</div>
    </div>`).join('');

  return `
  <div class="page page-container front-cover-page" id="page-1" style="padding:4mm 6.5mm; background:#fff;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;">
      <div data-department-name="The History Department" style="display:flex; justify-content:space-between; align-items:center; border-bottom:2.5px solid ${cfg.accent}; padding-bottom:2px; flex-shrink:0;">
        <div style="font-family:'Inter',sans-serif; font-size:7.7pt; font-weight:900; color:${cfg.accent}; text-transform:uppercase; letter-spacing:0.4px;"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</div>
        <div style="font-family:'Inter',sans-serif; font-size:7.5pt; font-weight:800; color:#fff; background:${cfg.accent}; padding:1.5px 8px; border-radius:2px; text-transform:uppercase;">${esc(cfg.shortBadge)}</div>
      </div>
      <div style="background:${cfg.heroGrad}; color:#fff; border-radius:4px; padding:6px 11px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
          <div style="min-width:0; flex:1;">
            <div style="font-family:'Inter',sans-serif; font-size:7.5pt; font-weight:800; text-transform:uppercase; letter-spacing:0.5px; color:#bfdbfe; margin-bottom:2px;">${esc(cfg.heroKicker)}</div>
            <h1 style="font-family:'Playfair Display',Georgia,serif; font-size:17.2pt; font-weight:900; margin:0 0 2px; line-height:1.06; color:#fff;">${esc(cfg.title)}</h1>
            <div style="font-family:'Inter',sans-serif; font-size:7.7pt; color:#e2e8f0;">${esc(cfg.heroSub)}</div>
          </div>
          <div style="display:flex; flex-direction:column; align-items:center; background:#fff; padding:2.5px; border-radius:3px; flex-shrink:0;">
            <div style="width:14mm; height:14mm;">${hubQr}</div>
            <span data-qr-caption style="font-family:'Inter',sans-serif; font-size:5.6pt; font-weight:900; color:#0f172a; text-transform:uppercase; margin-top:1px;">Audio &bull; App</span>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1.4fr 0.9fr 0.7fr; gap:8px; margin-top:5px; padding-top:4px; border-top:1px solid rgba(255,255,255,0.28); font-family:'Inter',sans-serif; font-size:7.7pt; font-weight:700;">
          <div style="display:flex; align-items:baseline; gap:5px;"><span>Name:</span><span class="line" style="flex:1; border-bottom:1.2px solid #fff; height:10px; display:inline-block;"></span></div>
          <div style="display:flex; align-items:baseline; gap:5px;"><span>Class:</span><span class="line" style="flex:1; border-bottom:1.2px solid #fff; height:10px; display:inline-block;"></span></div>
          <div style="display:flex; align-items:baseline; gap:5px;"><span>Target:</span><span class="line" style="flex:1; border-bottom:1.2px solid #fff; height:10px; display:inline-block;"></span></div>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1.05fr 0.95fr; gap:7px; border:1.3px solid #0f172a; border-radius:4px; padding:5px; background:#f8fafc; flex-shrink:0;">
        <div style="display:flex; flex-direction:column;">
          <div style="height:40mm; background:#0f172a; border-radius:3px; overflow:hidden;"><img src="${coverB64}" alt="${esc(cfg.title)}" style="display:block; width:100%; height:100%; object-fit:cover; object-position:center 35%;"></div>
          <div style="font-family:'Inter',sans-serif; font-size:7.6pt; color:#334155; margin-top:2px; line-height:1.15;"><strong>Archival Plate:</strong> ${esc(cfg.plateCaption)}</div>
        </div>
        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:4px; font-family:'Inter',sans-serif;">
          <div>
            <div style="font-size:7.5pt; font-weight:900; text-transform:uppercase; color:${cfg.accent}; letter-spacing:0.3px; margin-bottom:2px;">Look Closely &bull; 3 Details to Spot</div>
            <ul style="margin:0; padding-left:13px; font-size:7.5pt; line-height:1.2; color:#0f172a;">${cfg.spotPoints.map((p) => `<li style="margin-bottom:2px;">${esc(p)}</li>`).join('')}</ul>
          </div>
          <div style="border:1.2px solid ${cfg.accent}; border-left:3.5px solid #1e3a8a; background:#fff; border-radius:3px; padding:3.5px 6px;">
            <div style="font-size:7.6pt; font-weight:900; text-transform:uppercase; color:${cfg.accent}; margin-bottom:1px;">Class Discussion Prompt</div>
            <div style="font-family:'Playfair Display',Georgia,serif; font-size:7.8pt; font-weight:700; font-style:italic; color:#0f172a; line-height:1.18;">${esc(cfg.discussionPrompt)}</div>
          </div>
        </div>
      </div>
      <div style="border:1.3px solid #0f172a; border-radius:4px; overflow:hidden; flex:1; min-height:0; display:flex; flex-direction:column;">
        <div style="background:${cfg.accent}; color:#fff; padding:2.6px 7px; font-family:'Inter',sans-serif; font-size:7.5pt; font-weight:900; text-transform:uppercase; display:flex; justify-content:space-between; flex-shrink:0;">
          <span>Course Contents &amp; Topic Checklist &bull; Pearson Edexcel ${esc(cfg.optionCode || '4HI1')} (${esc(unitData.period)})</span><span>Tick as You Master Each Enquiry</span>
        </div>
        <table style="width:100%; height:100%; border-collapse:collapse; flex:1;">
          <thead><tr style="background:#f1f5f9; border-bottom:1.1px solid #0f172a; font-family:'Inter',sans-serif; font-size:7.6pt; text-transform:uppercase; color:#0f172a; height:5.6mm;"><th style="padding:1.5px 7px; text-align:left; border-right:1px solid #cbd5e1;">Key Topic &amp; Enquiry Spread</th><th style="padding:1.5px; text-align:center; border-right:1px solid #cbd5e1; width:14mm;">Taught</th><th style="padding:1.5px; text-align:center; width:14mm;">Revised</th></tr></thead>
          <tbody>${plcRows}</tbody>
        </table>
      </div>
      <div style="flex-shrink:0;">
        <div style="font-family:'Inter',sans-serif; font-size:7.6pt; font-weight:900; text-transform:uppercase; color:${cfg.accent}; margin-bottom:2px; display:flex; justify-content:space-between;"><span>Pearson Edexcel International GCSE (4HI1) Exam Tariffs</span><span>30 Marks &bull; 45 Mins &bull; Zero SPaG</span></div>
        <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:4px;">${qStripHtml}</div>
      </div>
      <div style="text-align:center; font-family:'Inter',sans-serif; font-size:7.6pt; color:#475569; flex-shrink:0;">Independent HistoryStep resource aligned to Pearson Edexcel International GCSE (4HI1) &bull; Not endorsed by Pearson</div>
    </div>
  </div>`;
}

function renderLessonSpread(unitId, l, cfg) {
  const versoHtml = renderGcseOpenVerso({
    unitId, lessonId: l.lessonId, pageNum: l.leftPage, totalPages: TOTAL_PAGES,
    code: `${l.code} &bull; Enquiry ${String(l.num).padStart(2, '0')}`,
    inquiryQuestion: l.inquiryQuestion, subTitle: l.subTitle, textbookPages: l.textbookPages,
    hubUrl: `${HUB_BASE}/?view=lessons&unit=${unitId}&lesson=${l.lessonId}`,
    stages: l.stages, spineMode: l.spineMode, vocabBank: l.vocabBank,
    workedCue: l.leftPage === 2 ? cfg.workedCue : '',
    workedNote: l.leftPage === 2 ? cfg.workedNote : '',
    pageStyle: 'padding: 4mm 6mm;',
    footerHtml: renderFooter(l.leftPage, cfg),
  });
  const q1 = l.qDesc;
  const q2 = l.qThird || l.qSecond;
  const paperFormat = cfg.paperFormat || 'P1';
  const task1Label = paperFormat === 'P2A' ? 'Q(a) Describe Two Features (8 mins)' : paperFormat === 'P2B' ? 'Q(a) Two Similarities / Differences (8 mins)' : 'Q(a) Extract Impression (8 mins)';
  const task2Label = paperFormat === 'P2A' ? 'Q(c) Evaluate Interpretation (25 mins)' : 'Q(c) Evaluation Essay (24 mins)';
  const task2Method = paperFormat === 'P2A'
    ? 'Integrate provided sources and extract with precise own knowledge; finish with a direct verdict. Zero SPaG marks.'
    : 'Cover THREE distinct aspects (2 stimulus bullets + 1 own aspect) and conclude with a criteria-led judgement. Zero SPaG marks.';
  const extractHtml = q1.source_extract
    ? `<div style="border:1px solid #000; background:#f4f4f5; padding:3px 6px; margin-bottom:2.5px; font-family:'Lora',Georgia,serif; font-size:7.3pt; line-height:1.22;"><strong>${esc(q1.source_extract.label || 'Extract A')}:</strong> ${esc(q1.source_extract.text || q1.source_extract)}</div>`
    : '';
  const trimSrc = (txt, maxLen = 110) => {
    const clean = String(txt || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen);
    const sp = cut.lastIndexOf(' ');
    return (sp > 60 ? cut.slice(0, sp) : cut).replace(/[,;:\-–—]+$/, '') + '…';
  };
  const q2ExtractHtml = paperFormat === 'P2A' && q2.source_extract
    ? `<div style="padding:2.5px 7px; border-bottom:0.8px solid #000; background:#f4f4f5; font-family:'Lora',Georgia,serif; font-size:6.8pt; line-height:1.2;"><strong>${esc(q2.source_extract.label || 'Extract C')}:</strong> &ldquo;${esc(q2.source_extract.text || q2.source_extract)}&rdquo;</div>`
    : '';
  const p2aSrcA = paperFormat === 'P2A' && l.sources && l.sources[0];
  const p2aSrcB = paperFormat === 'P2A' && l.sources && l.sources[1];
  const stimHtml = paperFormat === 'P2A' && (p2aSrcA || p2aSrcB)
    ? `<div style="padding:2px 7px; border-bottom:0.8px solid #000; font-family:'Inter',sans-serif; font-size:6.1pt; line-height:1.2; background:#fff;">${p2aSrcA ? `<strong>Source A (${esc(p2aSrcA.title)}):</strong> &ldquo;${esc(trimSrc(p2aSrcA.quote || p2aSrcA.context || '', 95))}&rdquo;` : ''}${p2aSrcA && p2aSrcB ? ' &nbsp;|&nbsp; ' : ''}${p2aSrcB ? `<strong>Source B (${esc(p2aSrcB.title)}):</strong> &ldquo;${esc(trimSrc(p2aSrcB.quote || p2aSrcB.context || '', 95))}&rdquo;` : ''} <em>(full texts in HistoryStep Lesson Sources).</em></div>`
    : Array.isArray(q2.stimulus) && q2.stimulus.length
      ? `<div style="padding:1.8px 7px; border-bottom:0.8px solid #000; font-family:'Inter',sans-serif; font-size:6.3pt; background:#fff;"><em>You may use:</em> ${q2.stimulus.map((s) => `<strong>&bull; ${esc(s)}</strong>`).join(' &nbsp; ')} <em>(plus your own knowledge).</em></div>`
      : '';
  const rectoHtml = `
  <div class="page page-container recto-page interior-monochrome" id="page-${l.rightPage}" style="padding:4mm 6mm;">
    <div class="page-body-full" style="display:flex; flex-direction:column; height:100%;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #000; padding-bottom:2px; margin-bottom:4px; flex-shrink:0;">
        <span style="font-family:'Inter',sans-serif; font-size:7.1pt; font-weight:900; text-transform:uppercase;">${esc(l.code)} &bull; Pearson Edexcel ${esc(cfg.optionCode || '4HI1')} Practice (Zero SPaG)</span>
        <span style="font-family:'Inter',sans-serif; font-size:6.8pt; font-weight:800;">${q1.marks + q2.marks} Marks Total</span>
      </div>
      <div style="border:1.3px solid #000; border-radius:3px; padding:4px 7px; margin-bottom:4px; flex-shrink:0;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
          <strong style="font-family:'Inter',sans-serif; font-size:7.0pt; text-transform:uppercase;">Task 1 &bull; ${task1Label}</strong>
          <span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900; border:1.2px solid #000; padding:0.5px 6px; border-radius:2px; background:#f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / ${q1.marks}</span>
        </div>
        ${extractHtml}
        <div style="font-family:'Playfair Display',Georgia,serif; font-size:8.2pt; font-weight:800; line-height:1.18; margin-bottom:2px;">${esc(cleanStem(q1.question))} <span style="white-space:nowrap;">[${q1.marks} marks]</span></div>
        <div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div><div style="height:8.5mm; border-bottom:1.05px solid #000;"></div>
      </div>
      <div style="border:1.4px solid #000; border-radius:3px; display:flex; flex-direction:column; flex:1; min-height:0; overflow:hidden; margin-bottom:3px;">
        <div style="display:flex; justify-content:space-between; align-items:center; padding:3.5px 7px; border-bottom:1.2px solid #000; background:#f4f4f5;">
          <strong style="font-family:'Inter',sans-serif; font-size:7.0pt; text-transform:uppercase;">Task 2 &bull; ${task2Label}</strong>
          <span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900; border:1.2px solid #000; padding:0.5px 6px; border-radius:2px; background:#fff;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / ${q2.marks}</span>
        </div>
        <div style="padding:3.5px 7px; border-bottom:1px solid #000; font-family:'Playfair Display',Georgia,serif; font-size:8.3pt; font-weight:800; line-height:1.18;">${esc(cleanStem(q2.question))} <span style="white-space:nowrap;">[${q2.marks} marks]</span></div>
        ${q2ExtractHtml}
        ${stimHtml}
        <div style="padding:2px 7px; border-bottom:1px solid #000; font-family:'Inter',sans-serif; font-size:6.1pt; background:#fff;"><strong>Method Check:</strong> ${task2Method}</div>
        <div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; display:flex; flex-direction:column; padding:0 6px;"></div>
      </div>
      ${renderFooter(l.rightPage, cfg)}
    </div>
  </div>`;
  return versoHtml + rectoHtml;
}

function buildWorkbookHtml(unitId) {
  const cfg = WB_CONFIGS[unitId];
  const { unitData, lessons } = buildWorkbookData(unitId);
  const mkNodes = (slice) => slice.map((l) => `
    <div style="border:1.2px solid #000; border-radius:3px; padding:4px 7px; display:flex; flex-direction:column; flex:1; min-height:0;">
      <div style="font-family:'Inter',sans-serif; font-size:7.2pt; font-weight:900; border-bottom:1px solid #000; padding-bottom:1.5px; margin-bottom:2px;">${esc(l.code)} &bull; ${esc(l.subTitle)}</div>
      <div style="font-family:'Inter',sans-serif; font-size:6.2pt; margin-bottom:2px;"><strong>Cause &rarr; Turning Point &rarr; Consequence:</strong></div>
      <div style="flex:1; border-bottom:0.9px dashed #000; min-height:7mm;"></div><div style="flex:1; border-bottom:0.9px dashed #000; min-height:7mm;"></div>
    </div>`).join('');

  const backCover = renderGcseEditorialBackCover({
    unitId, examCode: cfg.optionCode || 'Edexcel 4HI1', kicker: 'Course Revision Record &bull; Progress, Feedback &amp; Home Study',
    datesTitle: 'Course Chronology &bull; Six Anchor Dates to Know Cold', hubLabel: 'Full Course Hub',
    title: cfg.title, lessons: lessons.map((l) => ({ ...l, id: l.id || l.lessonId })),
    anchorDates: cfg.anchorDates, examGuideKey: cfg.examGuideKey || 'edexcel_4hi1_p1', totalPages: TOTAL_PAGES,
    footerHtml: renderFooter(32, cfg),
  });
  const isP2A = (cfg.paperFormat || 'P1') === 'P2A';
  const stripChronoYears = (s) => String(s || '').replace(/\s*\([^)]*\d{4}[^)]*\)\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
  const shuffledChrono = [7, 2, 10, 0, 5, 11, 3, 8, 1, 6, 9, 4].filter((i) => i < cfg.chronoEvents.length).map((i) => stripChronoYears(cfg.chronoEvents[i]));
  const plannerTitle = isP2A
    ? '16-Mark Interpretation Evaluation Planner &bull; Extract C, Sources A &amp; B + Own Knowledge'
    : '16-Mark Three-Aspect Essay Planner &bull; Weighing Criteria &amp; Judgement';
  const plannerRow1 = isP2A ? 'Extract C Claim &amp; Supporting Evidence:' : 'Aspect 1 (Stimulus):';
  const plannerRow2 = isP2A ? 'Sources A &amp; B (Agreement / Challenge):' : 'Aspect 2 (Stimulus) &amp; Aspect 3 (Own):';
  const plannerRow3 = isP2A ? 'Own Knowledge &amp; Final Verdict:' : 'Criteria-Led Verdict:';
  const mockExtractAHtml = cfg.miniMockExtractA
    ? `<div style="border:1px solid #000; background:#f4f4f5; padding:3px 6px; margin-bottom:3px; font-family:'Lora',Georgia,serif; font-size:7.1pt; line-height:1.2;"><strong>Extract A:</strong> &ldquo;${esc(cfg.miniMockExtractA)}&rdquo;</div>`
    : '';
  const mockSourcesABHtml = cfg.miniMockSourcesAB
    ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:3px;">
        <div style="border:1px solid #000; background:#f4f4f5; padding:3px 6px; font-family:'Lora',Georgia,serif; font-size:6.8pt; line-height:1.18;"><strong>Source A (${esc(cfg.miniMockSourcesAB.aTitle)}):</strong> &ldquo;${esc(cfg.miniMockSourcesAB.aText)}&rdquo;</div>
        <div style="border:1px solid #000; background:#f4f4f5; padding:3px 6px; font-family:'Lora',Georgia,serif; font-size:6.8pt; line-height:1.18;"><strong>Source B (${esc(cfg.miniMockSourcesAB.bTitle)}):</strong> &ldquo;${esc(cfg.miniMockSourcesAB.bText)}&rdquo;</div>
       </div>`
    : '';
  const mockExtractCHtml = cfg.miniMockExtractC
    ? `<div style="border:1px solid #000; background:#f4f4f5; padding:3.5px 7px; margin-top:3px; font-family:'Lora',Georgia,serif; font-size:7.1pt; line-height:1.2;"><strong>Extract C:</strong> &ldquo;${esc(cfg.miniMockExtractC)}&rdquo;</div>`
    : '';
  const mockCMinutes = isP2A ? '25 mins' : '24 mins';
  const mockALines = cfg.miniMockExtractA ? 5 : 6;
  const mockALinesHtml = Array.from({ length: mockALines }, () => '<div style="height:8.5mm; border-bottom:1.05px solid #000;"></div>').join('');

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(cfg.title)} &bull; 32-Page Pupil Workbook</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Lora:ital,wght@0,500;0,600;0,700;1,400&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">${GOLDEN_STYLE}<style>${getGcseBackCoverCss()}</style></head><body>`
    + renderFrontCover(unitId, unitData, lessons, cfg)
    + lessons.map((l) => renderLessonSpread(unitId, l, cfg)).join('')
    + `<div class="page page-container verso-page interior-monochrome" id="page-26" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;"><div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">${esc(cfg.spineI)}</strong></div><div style="display:flex; flex-direction:column; gap:5px; flex:1; min-height:0;">${mkNodes(lessons.slice(0, 6))}</div>${renderFooter(26, cfg)}</div></div>`
    + `<div class="page page-container recto-page interior-monochrome" id="page-27" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;"><div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">${esc(cfg.spineII)}</strong></div><div style="display:flex; flex-direction:column; gap:5px; flex:1; min-height:0;">${mkNodes(lessons.slice(6, 12))}</div>${renderFooter(27, cfg)}</div></div>`
    + `<div class="page page-container verso-page interior-monochrome" id="page-28" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;"><div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">Synoptic Chronology Workout &bull; Sequence 12 Key Turning Points (${esc(unitData.period)})</strong></div><table style="width:100%; border-collapse:collapse; font-family:'Inter',sans-serif; font-size:7.2pt; flex:1;"><thead><tr style="background:#f4f4f5;"><th style="border:1.1px solid #000; padding:3px; width:14mm;">Order</th><th style="border:1.1px solid #000; padding:3px; width:24mm;">Year</th><th style="border:1.1px solid #000; padding:3px; text-align:left;">Event &amp; One-Line Causal Link to Next Turning Point</th></tr></thead><tbody>${shuffledChrono.map((ev) => `<tr><td style="border:1px solid #000;"></td><td style="border:1px solid #000;"></td><td style="border:1px solid #000; padding:3px 6px;"><strong>${esc(ev)}:</strong></td></tr>`).join('')}</tbody></table>${renderFooter(28, cfg)}</div></div>`
    + `<div class="page page-container recto-page interior-monochrome" id="page-29" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%; gap:4px;"><div style="border-bottom:2px solid #000; padding-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:8.4pt; text-transform:uppercase;">${plannerTitle}</strong></div><div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; flex:1; min-height:0;">${cfg.plannerBoxes.map((t) => `<div style="border:1.2px solid #000; border-radius:3px; padding:4px 6px; display:flex; flex-direction:column;"><strong style="font-family:'Inter',sans-serif; font-size:7.1pt; border-bottom:1px solid #000; padding-bottom:2px; margin-bottom:2px;">${esc(t)}</strong><div style="font-family:'Inter',sans-serif; font-size:6.2pt;">${plannerRow1}</div><div style="flex:1; border-bottom:0.8px dashed #000;"></div><div style="font-family:'Inter',sans-serif; font-size:6.2pt; margin-top:2px;">${plannerRow2}</div><div style="flex:1; border-bottom:0.8px dashed #000;"></div><div style="font-family:'Inter',sans-serif; font-size:6.2pt; margin-top:2px;">${plannerRow3}</div><div style="flex:1; border-bottom:0.8px dashed #000;"></div></div>`).join('')}</div>${renderFooter(29, cfg)}</div></div>`
    + `<div class="page page-container verso-page interior-monochrome" id="page-30" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="display:flex; justify-content:space-between; border-bottom:2px solid #000; padding-bottom:2px; margin-bottom:4px;"><strong style="font-family:'Inter',sans-serif; font-size:7.4pt; text-transform:uppercase;">Closed-Book Mini-Mock &bull; Pearson Edexcel ${esc(cfg.optionCode || '4HI1')} (30 Marks &bull; 45 mins)</strong><span style="font-family:'Inter',sans-serif; font-size:7.0pt; font-weight:900;">Zero SPaG</span></div><div style="border:1.3px solid #000; border-radius:3px; padding:4px 7px; margin-bottom:5px;">${mockExtractAHtml}<div style="display:flex; justify-content:space-between; margin-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:7.0pt;">(a) ${esc(cfg.miniMockA)}</strong><span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900;">[6 marks]</span></div>${mockALinesHtml}</div><div style="border:1.3px solid #000; border-radius:3px; display:flex; flex-direction:column; flex:1; min-height:0; padding:4px 7px;">${mockSourcesABHtml}<div style="display:flex; justify-content:space-between; margin-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:7.0pt;">(b) ${esc(cfg.miniMockB)}</strong><span style="font-family:'Inter',sans-serif; font-size:6.9pt; font-weight:900;">[8 marks]</span></div><div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0;"></div></div>${renderFooter(30, cfg)}</div></div>`
    + `<div class="page page-container recto-page interior-monochrome" id="page-31" style="padding:4mm 6mm;"><div class="page-body-full" style="display:flex; flex-direction:column; height:100%;"><div style="border:1.5px solid #000; border-radius:3px; padding:4.5px 8px; margin-bottom:4px; background:#fff;"><div style="display:flex; justify-content:space-between; margin-bottom:2px;"><strong style="font-family:'Inter',sans-serif; font-size:7.1pt; text-transform:uppercase;">(c) Extended Evaluation (${mockCMinutes} &bull; Unscaffolded)</strong><span style="font-family:'Inter',sans-serif; font-size:7.1pt; font-weight:900; border:1.2px solid #000; padding:0.5px 6px; border-radius:2px; background:#f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 16</span></div><div style="font-family:'Playfair Display',Georgia,serif; font-size:8.6pt; font-weight:900; line-height:1.2;">${esc(cfg.miniMockC)} [16 marks]</div>${mockExtractCHtml}</div><div data-auto-lines data-line-height="8.5" style="flex:1; min-height:0; margin-bottom:4px;"></div><div style="border:1.3px solid #000; border-radius:3px; padding:4px 8px; background:#f4f4f5; margin-bottom:2px;"><div style="font-family:'Inter',sans-serif; font-size:6.8pt; font-weight:900; margin-bottom:2px;">POST-MOCK GREEN-PEN FEEDBACK (DIRT) &bull; Total: ______ / 30</div><div style="font-family:'Inter',sans-serif; font-size:6.5pt; font-weight:700;">Strength (WWW): ____________________________________________________________________________</div><div style="font-family:'Inter',sans-serif; font-size:6.5pt; font-weight:700; margin-top:4px;">Target (EBI): _______________________________________________________________________________</div></div>${renderFooter(31, cfg)}</div></div>`
    + backCover + `<script>${getGcseOpenVersoScript()}${getGcseBackCoverCustomizerScript()}</script></body></html>`;
}

async function compileWorkbook(unitId) {
  if (!WB_CONFIGS[unitId]) throw new Error(`Unknown Edexcel 4HI1 workbook unit: ${unitId}`);
  const html = buildWorkbookHtml(unitId);
  const pubHtml = path.join(ROOT, 'public', 'units', unitId, 'pupil_workbook.html');
  const srcHtml = path.join(ROOT, 'units', unitId, 'pupil_workbook.html');
  const pdfPath = path.join(ROOT, 'public', 'pdfs', `${unitId}_pupil_workbook.pdf`);
  fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
  fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });
  fs.writeFileSync(pubHtml, html, 'utf8');
  fs.writeFileSync(srcHtml, html, 'utf8');

  execSync(`node "${path.join(ROOT, 'scripts', 'check_overflows.cjs')}" "${pubHtml}" --strict`, { stdio: 'inherit' });
  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: 'new', executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
      if (typeof window.fillGcseBackCoverLines === 'function') window.fillGcseBackCoverLines();
    });
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, timeout: 120000 });
    await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
    for (const pNum of [1, 2, 3, 30, 31, 32]) {
      const el = await page.$('#page-' + pNum);
      if (el) await el.screenshot({ path: path.join(SCRATCH_PREVIEWS, `${unitId}_wb_p${String(pNum).padStart(2, '0')}.png`) });
    }
    await page.close();
  } finally {
    await browser.close();
  }
  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== TOTAL_PAGES) throw new Error(`Skia spillover: got ${parsed.numpages}p (expected ${TOTAL_PAGES}p)`);
  console.log(`✅ Compiled 32p Pupil Workbook (${parsed.numpages}/32p, ${(fs.statSync(pdfPath).size / 1048576).toFixed(2)} MB) -> ${pdfPath}`);
}

module.exports = { buildWorkbookData, buildWorkbookHtml, compileWorkbook, WB_CONFIGS };
if (require.main === module) {
  const uid = process.argv[2];
  if (!uid) { console.error('Usage: node scripts/render_igcse_edexcel_workbooks.cjs <unit_id>'); process.exit(1); }
  compileWorkbook(uid).catch((e) => { console.error(e); process.exit(1); });
}
