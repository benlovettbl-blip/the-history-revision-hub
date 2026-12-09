// ── Gen-2 guard ─────────────────────────────────────────────────────────────
// Retired: every Master Knowledge Retrieval Companion is now built by the unified
// Gen-2 engine (scripts/lib/retrieval_companion_engine.cjs). Running this legacy
// builder would overwrite the Gen-2 PDF with an outdated edition.
if (require.main === module && !process.env.ALLOW_LEGACY_COMPANION) {
  console.error('⛔ Retired legacy companion builder. Run: node scripts/generate_retrieval_companion.cjs <unit> (or --all)');
  process.exit(1);
}

/**
 * scripts/generate_ocr_retrieval_companions.cjs
 *
 * Compiles all 4 Cambridge OCR GCSE (9–1) Ancient History (J198)
 * 16-Page Master Knowledge Retrieval Companions ("Quiz Packs"):
 *   1. ocr_persian_empire      -> public/pdfs/ocr_persian_empire_retrieval_companion.pdf      (16 Pages)
 *   2. ocr_alexander           -> public/pdfs/ocr_alexander_retrieval_companion.pdf           (16 Pages)
 *   3. ocr_foundations_of_rome -> public/pdfs/ocr_foundations_of_rome_retrieval_companion.pdf (16 Pages)
 *   4. ocr_cleopatra           -> public/pdfs/ocr_cleopatra_retrieval_companion.pdf           (16 Pages)
 *
 * Enforces Zero-Spillover Architecture:
 *   - Strict 16-page physical PDF output verified via `pdf-parse` (`numpages === 16`).
 *   - 120 questions per course (10 per lesson, 2 per Stage 1–5) pulled directly from `data/<unit>.json`.
 *   - 3-Tier Cognitive Progression pips (▸ Core, ▸▸ Causal, ▸▸▸ Synoptic).
 *   - 100% Institutional Neutrality (`data-department-name`, `historyrevisionhub.co.uk` QR codes, OCR Non-Endorsement Notice).
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const QRCode = require('qrcode');

const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH =
  process.env.PUPPETEER_EXECUTABLE_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const OCR_COMPANION_CONFIGS = {
  ocr_persian_empire: {
    unitId: 'ocr_persian_empire',
    title: 'The Persian Empire, 559–465 BC',
    specSubtitle: 'Cambridge OCR GCSE Ancient History (J198/01 Section A) • Master Knowledge Retrieval Companion',
    specPillSuffix: 'OCR GCSE J198/01 PERIOD STUDY',
    accent: '#0f172a',
    accentMid: '#0369a1',
    coverImg: '/images/ocr_ancient/persia_greek_hoplite_vs_persian_kylix.jpg',
    coverAlt: 'Attic red-figure kylix tondo showing a Greek hoplite and Persian warrior in combat (5th century BC)',
    mbHeaders: [
      'Enquiries 1–4: Cyrus the Great & Cambyses’ Conquest of Egypt (KT 1.1–KT 2.1)',
      'Enquiries 5–8: Darius’ Accession, Imperial Rule & Ionian Revolt (KT 2.2–KT 3.2)',
      'Enquiries 9–12: Marathon & Xerxes’ Invasion of Greece (KT 3.3–KT 4.3)',
    ],
  },
  ocr_alexander: {
    unitId: 'ocr_alexander',
    title: 'Alexander the Great, 356–323 BC',
    specSubtitle: 'Cambridge OCR GCSE Ancient History (J198/01 Section D) • Master Knowledge Retrieval Companion',
    specPillSuffix: 'OCR GCSE J198/01 GREEK DEPTH STUDY',
    accent: '#172554',
    accentMid: '#1d4ed8',
    coverImg: '/images/ocr_ancient/alex_sarcophagus_sidon.jpg',
    coverAlt: 'The Alexander Sarcophagus from Sidon depicting Macedonians and Persians in combat (Istanbul Archaeology Museum)',
    mbHeaders: [
      'Enquiries 1–4: Upbringing, Philip’s Legacy & Battle of the Granicus (KT 1.1–KT 2.1)',
      'Enquiries 5–8: Issus, Tyre, Egypt, Gaugamela & Persepolis (KT 2.2–KT 3.2)',
      'Enquiries 9–12: Bactria, Cleitus, India, Gedrosia & Babylon (KT 3.3–KT 4.3)',
    ],
  },
  ocr_foundations_of_rome: {
    unitId: 'ocr_foundations_of_rome',
    title: 'The Foundations of Rome, 753–440 BC',
    specSubtitle: 'Cambridge OCR GCSE Ancient History (J198/02 Section A) • Master Knowledge Retrieval Companion',
    specPillSuffix: 'OCR GCSE J198/02 LONGER PERIOD STUDY',
    accent: '#1c1917',
    accentMid: '#991b1b',
    coverImg: '/images/ocr_ancient/rome_aeneas_anchises_amphora.jpg',
    coverAlt: 'Attic black-figure amphora showing Aeneas carrying his father Anchises from Troy (6th century BC)',
    mbHeaders: [
      'Enquiries 1–4: Romulus, Numa, Alba Longa & Tarquinius Priscus (KT 1.1–KT 2.1)',
      'Enquiries 5–8: Servius Tullius, Superbus, 509 BC Revolution & Lars Porsena (KT 2.2–KT 3.2)',
      'Enquiries 9–12: Early Republic, Mons Sacer, Tribunes & Twelve Tables (KT 3.3–KT 4.3)',
    ],
  },
  ocr_cleopatra: {
    unitId: 'ocr_cleopatra',
    title: 'Cleopatra: Rome and Egypt, 69–30 BC',
    specSubtitle: 'Cambridge OCR GCSE Ancient History (J198/02 Section C) • Master Knowledge Retrieval Companion',
    specPillSuffix: 'OCR GCSE J198/02 ROMAN DEPTH STUDY',
    accent: '#0f172a',
    accentMid: '#0f766e',
    coverImg: '/images/ocr_ancient/cleo_nile_mosaic.jpg',
    coverAlt: 'The Nile Mosaic of Palestrina depicting Ptolemaic Egypt, temples, boats, and Nilotic wildlife',
    mbHeaders: [
      'Enquiries 1–4: Ptolemaic Egypt, Ptolemy XII & Julius Caesar in Alexandria (KT 1.1–KT 2.1)',
      'Enquiries 5–8: Caesarion, Cleopatra in Rome, Tarsus & Eastern Expansion (KT 2.2–KT 3.2)',
      'Enquiries 9–12: Donations of Alexandria, Propaganda, Actium & 30 BC (KT 3.3–KT 4.3)',
    ],
  },
};

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getBase64Image(relPath) {
  const clean = String(relPath || '').replace(/^\//, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) throw new Error(`Missing companion cover image: ${full}`);
  const ext = path.extname(full).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.svg' ? 'image/svg+xml' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

function generateQrSvg(url) {
  const qr = QRCode.create(url, { margin: 1 });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let pathD = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) pathD += `M${c},${r}h1v1h-1z `;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" style="width:100%;height:100%;"><path fill="#ffffff" d="M0,0h${size}v${size}H0z"/><path fill="#000000" d="${pathD.trim()}"/></svg>`;
}

function getPipBadge(idx) {
  if (idx < 4) return '<span class="pip-badge pip-t1">&#9658;</span>';
  if (idx < 7) return '<span class="pip-badge pip-t2">&#9658;&#9658;</span>';
  return '<span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span>';
}

function truncateClean(str, maxChars) {
  const s = stripTags(str);
  if (s.length <= maxChars) return s;
  const cut = s.slice(0, maxChars - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > 35 ? cut.slice(0, sp) : cut) + '…';
}

function resolveCorrectAnswer(qObj) {
  if (qObj.answer && typeof qObj.answer === 'string') return stripTags(qObj.answer);
  if (Array.isArray(qObj.options) && typeof qObj.correct === 'number' && qObj.options[qObj.correct] !== undefined) {
    return stripTags(qObj.options[qObj.correct]);
  }
  if (qObj.a && typeof qObj.a === 'string') return stripTags(qObj.a);
  return '';
}

function buildQuizData(cfg) {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${cfg.unitId}.json`), 'utf8'));
  const unit = raw.data || raw;
  return (unit.lessons || []).map((lesson, idx) => {
    const lessonNum = idx + 1;
    const ktNum = Math.floor(idx / 3) + 1;
    const subNum = (idx % 3) + 1;
    const ktLabel = `KEY TOPIC ${ktNum}.${subNum}`;
    const cleanTitle = String(lesson.title || '')
      .replace(/^(?:Key\s*Topic|KT)\s*\d+(?:\.\d+)?\s*[:\-–—]\s*/i, '')
      .replace(/^Lesson\s*\d+(?:\.\d+)?\s*[:\-–—]\s*/i, '')
      .trim();

    const quizList = Array.isArray(lesson.quiz) ? lesson.quiz : [];
    const picked = [];
    for (let st = 1; st <= 5; st++) {
      const stageQs = quizList.filter((q) => Number(q.stage) === st);
      picked.push(...stageQs.slice(0, 2));
    }
    if (picked.length < 10) {
      // Pick 2 per 4-item slice across the 20-question lesson bank
      for (let st = 0; st < 5 && picked.length < 10; st++) {
        const slice = quizList.slice(st * 4, st * 4 + 4);
        for (const q of slice) {
          if (picked.length < (st + 1) * 2 && !picked.includes(q)) picked.push(q);
        }
      }
    }
    while (picked.length < 10 && picked.length < quizList.length) {
      const next = quizList.find((q) => !picked.includes(q));
      if (!next) break;
      picked.push(next);
    }

    return {
      lessonId: lesson.id,
      slug: lesson.slug || lesson.id || `lesson-${lessonNum}`,
      kt: ktLabel,
      ktNum,
      lessonNum,
      title: cleanTitle,
      enquiry: stripTags(lesson.enquiry_question || lesson.inquiry_question || lesson.subtitle || ''),
      questions: picked.slice(0, 10).map((q) => ({
        q: stripTags(q.question || q.q || ''),
        a: truncateClean(resolveCorrectAnswer(q), 72),
        exp: truncateClean(q.explanation || '', 118),
      })),
    };
  });
}

function renderLessonQuestionPage(cfg, lesson, pageNum) {
  const qrUrl = `https://historyrevisionhub.co.uk/?view=lessons&unit=${cfg.unitId}&lesson=${encodeURIComponent(lesson.slug)}`;
  const qrSvg = generateQrSvg(qrUrl);

  const questionsHtml = lesson.questions
    .map(
      (item, idx) => `
      <div class="q-block">
        <div class="q-stem">
          <div class="q-num-box">
            <span class="q-num">${idx + 1}.</span>
            <span class="q-pips">${getPipBadge(idx)}</span>
          </div>
          <span class="q-text">${esc(item.q)}</span>
        </div>
        <div class="q-lines">
          <div class="write-line"><span class="line-label">Answer / Detail:</span><span class="rule-line"></span></div>
          <div class="write-line"><span class="rule-line full-rule"></span></div>
        </div>
      </div>`
    )
    .join('');

  return `
    <div class="a4-page page-container" id="page-${pageNum}">
      <div class="page-header">
        <div class="header-left">
          <div class="spec-pill">${esc(lesson.kt)} &bull; ${esc(cfg.specPillSuffix)}</div>
          <h2 class="lesson-header-title">${lesson.lessonNum}. ${esc(lesson.title)}</h2>
          <div class="lesson-enquiry-subtitle">${esc(lesson.enquiry)}</div>
          <div class="tier-legend-strip">
            <span class="tier-legend-item"><span class="pip-badge pip-t1">&#9658;</span> <strong>Tier 1 (Q1–4):</strong> Core Recall</span>
            <span class="tier-sep">&bull;</span>
            <span class="tier-legend-item"><span class="pip-badge pip-t2">&#9658;&#9658;</span> <strong>Tier 2 (Q5–7):</strong> Causal Mechanism</span>
            <span class="tier-sep">&bull;</span>
            <span class="tier-legend-item"><span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span> <strong>Tier 3 (Q8–10):</strong> Synoptic Significance (Grade 8–9)</span>
          </div>
        </div>
        <div class="header-right">
          <div class="qr-container">
            ${qrSvg}
            <span class="qr-caption">Scan for Quiz</span>
          </div>
          <div class="score-badge">
            <span class="score-label">Score</span>
            <span class="score-val">/ 10</span>
          </div>
        </div>
      </div>

      <div class="questions-body">
        ${questionsHtml}
      </div>

      <div class="page-footer">
        <div class="footer-left">${esc(cfg.title)} &bull; Key Topic ${lesson.ktNum} Retrieval Companion</div>
        <div class="footer-right">Page ${pageNum} of 16</div>
      </div>
    </div>`;
}

function renderMarkingBankPage(cfg, bankHeader, lessons, pageNum) {
  const lessonsHtml = lessons
    .map((lesson) => {
      const itemsHtml = lesson.questions
        .map(
          (item, idx) => `
      <div class="mb-item ans-card">
        <span class="mb-qnum">Q${idx + 1}.</span>
        <span class="mb-pip">${getPipBadge(idx)}</span>
        <strong class="mb-ans">${esc(item.a)}</strong>
        <span class="mb-exp">${esc(item.exp)}</span>
      </div>`
        )
        .join('');

      return `
      <div class="mb-lesson-card">
        <div class="mb-lesson-header">
          <span class="mb-kt-badge">${esc(lesson.kt)}</span>
          <span class="mb-lesson-title">${esc(lesson.title)}</span>
        </div>
        <div class="mb-items-grid">
          ${itemsHtml}
        </div>
      </div>`;
    })
    .join('');

  return `
    <div class="a4-page page-container marking-bank-page" id="page-${pageNum}">
      <div class="page-header mb-header">
        <div class="header-left">
          <div class="spec-pill mb-pill">DEPARTMENT MARKING SCHEME &bull; AO1 FACTUAL RETRIEVAL</div>
          <h2 class="lesson-header-title mb-title">Marking Bank: ${esc(bankHeader)}</h2>
          <div class="lesson-enquiry-subtitle mb-sub">Aligned to Cambridge OCR GCSE (9–1) Ancient History (J198) Core Knowledge</div>
        </div>
        <div class="header-right">
          <div class="marking-badge">
            <span class="mb-icon">&#10003;</span>
            <span class="mb-badge-text">Self-Marking Key</span>
          </div>
        </div>
      </div>

      <div class="marking-body">
        ${lessonsHtml}
      </div>

      <div class="page-footer">
        <div class="footer-left">${esc(cfg.title)} &bull; Independent Resource; Not Endorsed by Cambridge OCR</div>
        <div class="footer-right">Page ${pageNum} of 16</div>
      </div>
    </div>`;
}

function generateCompanionHtml(cfg, quizData) {
  const coverImageBase64 = getBase64Image(cfg.coverImg);

  const trackingRows = quizData
    .map(
      (l) => `
    <tr>
      <td class="tb-hw"></td>
      <td class="tb-title"><strong>${esc(l.kt)}:</strong> ${esc(l.title)}</td>
      <td class="tb-box">/ 10</td>
      <td class="tb-box">/ 10</td>
      <td class="tb-box tb-parent"></td>
      <td class="tb-box tb-teacher"></td>
    </tr>`
    )
    .join('');

  const questionPages = quizData.map((l, idx) => renderLessonQuestionPage(cfg, l, idx + 2)).join('\n');
  const mb1 = renderMarkingBankPage(cfg, cfg.mbHeaders[0], quizData.slice(0, 4), 14);
  const mb2 = renderMarkingBankPage(cfg, cfg.mbHeaders[1], quizData.slice(4, 8), 15);
  const mb3 = renderMarkingBankPage(cfg, cfg.mbHeaders[2], quizData.slice(8, 12), 16);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(cfg.title)} — Master Knowledge Retrieval Companion</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      background: #f1f5f9;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .a4-page {
      width: 210mm;
      height: 296.4mm;
      max-height: 296.4mm;
      margin: 0 auto 16px auto;
      background: #ffffff;
      padding: 11.5mm 14mm 9.5mm 14mm;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .a4-page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
      margin-bottom: 0;
    }
    .q-block, .ans-card, .mb-lesson-card {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    @media print {
      html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .a4-page { box-shadow: none !important; margin: 0 !important; page-break-inside: avoid !important; break-inside: avoid !important; }
      .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }

    .cover-page { padding: 10.5mm 14mm 8.5mm 14mm; text-align: center; }
    .cover-top-banner {
      background: ${cfg.accent}; color: #ffffff; padding: 5px 12px; font-size: 7.8pt; font-weight: 800;
      letter-spacing: 1.2px; text-transform: uppercase; border-radius: 4px; margin-bottom: 5px;
    }
    .school-brand-target { color: #f8fafc; }
    .cover-title {
      font-size: 20pt; font-weight: 900; color: ${cfg.accent}; margin: 2px 0 2px 0;
      line-height: 1.14; font-family: "Georgia", serif;
    }
    .cover-subtitle {
      font-size: 8.8pt; font-weight: 700; color: #475569; text-transform: uppercase;
      letter-spacing: 0.6px; margin-bottom: 5px;
    }
    .cover-hero-container { margin: 2px auto 4px auto; height: 42mm; display: flex; justify-content: center; align-items: center; }
    .cover-hero-img { max-height: 42mm; max-width: 90%; object-fit: contain; border-radius: 4px; border: 1.5px solid #cbd5e1; }
    .student-id-grid {
      display: grid; grid-template-columns: 2fr 1.4fr 1.1fr; gap: 12px; background: #f8fafc;
      border: 1.5px solid #cbd5e1; border-radius: 6px; padding: 5px 14px; margin: 2px 0 5px 0;
      font-size: 8.6pt; text-align: left;
    }
    .id-field { display: flex; align-items: center; gap: 6px; font-weight: 700; color: #334155; }
    .id-field span.line { flex: 1; border-bottom: 1.5px solid #0f172a; min-height: 13px; }
    .tracking-table-container { flex: 1; display: flex; flex-direction: column; margin-bottom: 3px; min-height: 0; }
    .cover-table-title {
      font-size: 7.6pt; font-weight: 800; color: ${cfg.accentMid}; text-transform: uppercase;
      letter-spacing: 0.4px; margin-bottom: 2px; text-align: left; display: flex; justify-content: space-between; align-items: center; gap: 6px;
    }
    .cover-tier-badge { font-size: 7.5pt; font-weight: 700; color: #475569; text-transform: none; }
    .tracking-table { width: 100%; height: 100%; flex: 1; border-collapse: collapse; font-size: 7.5pt; }
    .tracking-table thead tr { height: 22px; }
    .tracking-table th {
      background: ${cfg.accent}; color: #ffffff; padding: 2.5px 4px; font-weight: 800;
      text-transform: uppercase; font-size: 7.5pt; border: 1px solid ${cfg.accent}; text-align: center;
    }
    .tracking-table tbody tr { height: calc((100% - 22px) / 12); }
    .tracking-table tbody tr:nth-child(even) { background: #f8fafc; }
    .tracking-table td { border: 1px solid #cbd5e1; padding: 2px 5px; vertical-align: middle; color: #1e293b; }
    .tb-hw { text-align: center; width: 50px; }
    .tb-title { text-align: left; }
    .tb-box { text-align: center; width: 42px; font-weight: 700; }
    .tb-parent { width: 68px; }
    .tb-teacher { width: 50px; }

    .page-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid ${cfg.accentMid}; padding-bottom: 5px; margin-bottom: 5px; }
    .spec-pill { display: inline-block; background: ${cfg.accentMid}; color: #ffffff; font-size: 6.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.7px; padding: 1.5px 7px; border-radius: 3px; margin-bottom: 2px; }
    .lesson-header-title { font-size: 11.8pt; font-weight: 900; color: #0f172a; margin: 1px 0; font-family: "Georgia", serif; line-height: 1.15; }
    .lesson-enquiry-subtitle { font-size: 7.8pt; font-style: italic; color: #475569; line-height: 1.2; }
    .header-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .qr-container { width: 42px; height: 42px; display: flex; flex-direction: column; align-items: center; }
    .qr-caption { font-size: 5pt; font-weight: 700; color: #475569; text-transform: uppercase; margin-top: 1px; white-space: nowrap; }
    .score-badge { background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 4px; padding: 3px 8px; text-align: center; min-width: 48px; }
    .score-label { display: block; font-size: 6pt; font-weight: 800; color: #64748b; text-transform: uppercase; }
    .score-val { font-size: 10.8pt; font-weight: 900; color: ${cfg.accentMid}; }
    .tier-legend-strip { display: flex; align-items: center; gap: 6px; margin-top: 2px; font-size: 6.3pt; color: #334155; }
    .tier-legend-item { display: inline-flex; align-items: center; gap: 3px; }
    .tier-sep { color: #94a3b8; font-size: 6pt; }
    .questions-body { flex: 1; display: flex; flex-direction: column; justify-content: space-between; margin: 2px 0 4px 0; min-height: 0; }
    .q-block { display: flex; flex-direction: column; margin-bottom: 1px; }
    .q-stem { display: flex; align-items: baseline; gap: 5px; font-size: 9.0pt; font-weight: 700; color: #0f172a; line-height: 1.18; margin-bottom: 1px; }
    .q-num-box { display: inline-flex; align-items: center; gap: 3px; min-width: 36px; flex-shrink: 0; }
    .q-num { color: ${cfg.accentMid}; font-weight: 900; font-size: 9.0pt; }
    .q-pips { display: inline-flex; align-items: center; line-height: 1; }
    .pip-badge { font-size: 6.0pt; line-height: 1; letter-spacing: -0.5px; font-weight: 900; }
    .pip-t1 { color: #047857; }
    .pip-t2 { color: #b45309; }
    .pip-t3 { color: #b91c1c; }
    .q-text { flex: 1; }
    .q-lines { display: flex; flex-direction: column; gap: 3px; padding-left: 36px; }
    .write-line { display: flex; align-items: flex-end; height: 18px; }
    .line-label { font-size: 7.2pt; font-weight: 700; color: #64748b; text-transform: uppercase; margin-right: 6px; white-space: nowrap; padding-bottom: 1px; }
    .rule-line { flex: 1; border-bottom: 1.1px solid #94a3b8; height: 100%; }
    .full-rule { width: 100%; }

    .marking-bank-page { padding: 9.5mm 12mm 8mm 12mm; }
    .mb-header { border-bottom: 2px solid #047857; margin-bottom: 5px; }
    .mb-pill { background: #047857; }
    .mb-title { font-size: 11.4pt; color: #065f46; }
    .mb-sub { color: #047857; }
    .marking-badge { display: flex; align-items: center; gap: 5px; background: #ecfdf5; border: 1.5px solid #10b981; padding: 3px 8px; border-radius: 4px; }
    .mb-icon { color: #047857; font-weight: 900; font-size: 10.5pt; }
    .mb-badge-text { font-size: 6.8pt; font-weight: 800; color: #065f46; text-transform: uppercase; }
    .marking-body { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 7px; margin-bottom: 4px; min-height: 0; }
    .mb-lesson-card { background: #f8fafc; border: 1.1px solid #cbd5e1; border-top: 2.5px solid #047857; border-radius: 4px; padding: 4.5px 6.5px; display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
    .mb-lesson-header { display: flex; align-items: center; gap: 5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 2.5px; flex-shrink: 0; }
    .mb-kt-badge { background: #065f46; color: #ffffff; font-size: 5.6pt; font-weight: 800; padding: 1px 4px; border-radius: 2px; text-transform: uppercase; flex-shrink: 0; }
    .mb-lesson-title { font-size: 7.1pt; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mb-items-grid { display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 1px; min-height: 0; }
    .mb-item { font-size: 6.1pt; line-height: 1.12; color: #334155; padding: 0.5px 0; }
    .mb-qnum { font-weight: 800; color: #047857; margin-right: 2px; }
    .mb-pip { margin-right: 2px; display: inline-flex; align-items: center; vertical-align: middle; }
    .mb-pip .pip-badge { font-size: 5.0pt; }
    .mb-ans { color: #0f172a; font-weight: 800; }
    .mb-exp { color: #64748b; margin-left: 2px; font-size: 5.9pt; }

    .page-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #cbd5e1; padding-top: 3px; font-size: 6.5pt; color: #64748b; font-weight: 600; flex-shrink: 0; }
    .cover-page .page-footer { font-size: 7.5pt; }
  </style>
</head>
<body>
  <div class="a4-page page-container cover-page" id="page-1">
    <div class="cover-top-banner" data-department-name="The History Department">
      <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB
    </div>
    <h1 class="cover-title">${esc(cfg.title)}</h1>
    <div class="cover-subtitle">${esc(cfg.specSubtitle)}</div>
    <div class="cover-hero-container"><img src="${coverImageBase64}" class="cover-hero-img archival-image" alt="${esc(cfg.coverAlt)}"></div>
    <div class="student-id-grid">
      <div class="id-field"><span>Pupil Name:</span><span class="line"></span></div>
      <div class="id-field"><span>Class / Set:</span><span class="line"></span></div>
      <div class="id-field"><span>Teacher:</span><span class="line"></span></div>
    </div>
    <div class="tracking-table-container">
      <div class="cover-table-title">
        <span>Formative Assessment Tracking Ledger (12 Enquiries &bull; 120 Questions)</span>
        <span class="cover-tier-badge">Cognitive Progression: <strong style="color:#047857;">&#9658; Tier 1 Core</strong> &bull; <strong style="color:#b45309;">&#9658;&#9658; Tier 2 Causal</strong> &bull; <strong style="color:#b91c1c;">&#9658;&#9658;&#9658; Tier 3 Synoptic</strong></span>
      </div>
      <table class="tracking-table">
        <thead>
          <tr>
            <th style="width:50px;">H.W. Date</th>
            <th>Enquiry &amp; Specification Focus</th>
            <th style="width:42px;">Att 1</th>
            <th style="width:42px;">Att 2</th>
            <th style="width:68px;">Parent Sign</th>
            <th style="width:50px;">Teacher</th>
          </tr>
        </thead>
        <tbody>${trackingRows}</tbody>
      </table>
    </div>
    <div class="page-footer">
      <div class="footer-left">Aligned to Cambridge OCR GCSE (9–1) Ancient History (J198). Independent publication; not endorsed by Cambridge OCR.</div>
      <div class="footer-right">Page 1 of 16</div>
    </div>
  </div>
  ${questionPages}
  ${mb1}
  ${mb2}
  ${mb3}
</body>
</html>`;
}

async function compileCompanionUnit(unitId, browser) {
  const cfg = OCR_COMPANION_CONFIGS[unitId];
  if (!cfg) throw new Error(`Unknown OCR companion unit: ${unitId}`);

  const quizData = buildQuizData(cfg);
  const html = generateCompanionHtml(cfg, quizData);

  const pubDir = path.join(ROOT, 'public', 'units', unitId);
  const srcDir = path.join(ROOT, 'units', unitId);
  fs.mkdirSync(pubDir, { recursive: true });
  fs.mkdirSync(srcDir, { recursive: true });

  const outHtml = path.join(pubDir, `${unitId}_master_retrieval_companion.html`);
  const mirrorHtml = path.join(srcDir, `${unitId}_master_retrieval_companion.html`);
  const pubQuizPack = path.join(pubDir, 'quiz_pack.html');
  const srcQuizPack = path.join(srcDir, 'quiz_pack.html');
  const outPdf = path.join(ROOT, 'public', 'pdfs', `${unitId}_retrieval_companion.pdf`);

  fs.writeFileSync(outHtml, html, 'utf8');
  fs.writeFileSync(mirrorHtml, html, 'utf8');
  fs.writeFileSync(pubQuizPack, html, 'utf8');
  fs.writeFileSync(srcQuizPack, html, 'utf8');

  const page = await browser.newPage();
  await page.setViewport({ width: 794, height: 1123 });
  await page.goto(pathToFileURL(outHtml).href, { waitUntil: 'networkidle0' });
  await page.emulateMediaType('print');

  // Auto-calibrate any subpixel print overflow
  await page.evaluate(() => {
    document.querySelectorAll('.a4-page').forEach((el) => {
      let step = 0;
      while (el.scrollHeight > el.clientHeight + 1 && step < 12) {
        step++;
        const ratio = Math.max(0.88, (el.clientHeight - 4) / el.scrollHeight);
        Array.from(el.children).forEach((ch) => {
          const cur = parseFloat(ch.style.zoom || '1');
          ch.style.zoom = String(Math.min(1, cur * ratio));
        });
      }
    });
  });

  await page.pdf({
    path: outPdf,
    format: 'A4',
    printBackground: true,
    margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
  });
  await page.close();

  // Mandatory Post-Render Skia Page Count Gate (`pdf-parse`)
  const parsed = await pdfParse(fs.readFileSync(outPdf));
  if (parsed.numpages !== 16) {
    throw new Error(`❌ SKIA SPILLOVER GATE FAILED: ${outPdf} has ${parsed.numpages} pages (expected strictly 16)!`);
  }
  console.log(`✅ Compiled & Verified ${unitId}_retrieval_companion.pdf: exact ${parsed.numpages}/16 pages (0 spillover)`);
}

async function main() {
  const arg = process.argv[2] || 'all';
  const targets = arg === 'all' ? Object.keys(OCR_COMPANION_CONFIGS) : [arg];

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const u of targets) {
      await compileCompanionUnit(u, browser);
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { OCR_COMPANION_CONFIGS, compileCompanionUnit };
