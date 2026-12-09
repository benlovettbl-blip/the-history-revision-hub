// ── Gen-2 guard ─────────────────────────────────────────────────────────────
// Retired: every Master Knowledge Retrieval Companion is now built by the unified
// Gen-2 engine (scripts/lib/retrieval_companion_engine.cjs). Running this legacy
// builder would overwrite the Gen-2 PDF with an outdated edition.
if (require.main === module && !process.env.ALLOW_LEGACY_COMPANION) {
  console.error('⛔ Retired legacy companion builder. Run: node scripts/generate_retrieval_companion.cjs <unit> (or --all)');
  process.exit(1);
}

/**
 * scripts/generate_aqa_health_people_retrieval_companion.cjs
 *
 * Compiles the 24-Page Master Knowledge Retrieval Companion ("Quiz Pack")
 * for AQA GCSE (9–1) History Paper 2 Section A Option AA (8145/2A/A):
 * Britain: Health and the People, c1000 to the Present Day.
 *
 * Exact 24-Page Architecture (6 folded A3 saddle-stitch sheets, Zero Skia Spillover):
 *  - Page 1:       Cover + 16-Enquiry Formative Tracking Ledger (160 Questions)
 *  - Pages 2–17:   16 Lesson Retrieval Pages (10 Qs/page = 160 Qs, 2 per Stage 1–5, ▸/▸▸/▸▸▸ pips, QR)
 *  - Pages 18–21:  4 Rear Marking Bank Pages (Part 1, Part 2, Part 3, Part 4 — 40 Qs/page)
 *  - Page 22:      Synoptic 7-Factor & 16-Anchor-Date Cold-Recall Drill
 *  - Page 23:      8 High-Yield Q3 Cross-Era Comparison Rapid Prompts & Cold-Recall Answer Key
 *  - Page 24:      Back Cover: Revision Protocol, Hub QR & AQA Non-Endorsement Notice
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const QRCode = require('qrcode');

const ROOT = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\ea0aa66f-028e-4922-a94a-44855930614f\\scratch\\print_previews';
const UNIT_JSON = path.join(ROOT, 'data', 'aqa_health_people.json');
const OUT_HTML = path.join(ROOT, 'public', 'units', 'aqa_health_people', 'aqa_health_people_master_retrieval_companion.html');
const MIRROR_HTML = path.join(ROOT, 'units', 'aqa_health_people', 'aqa_health_people_master_retrieval_companion.html');
const QUIZ_PACK_HTML = path.join(ROOT, 'public', 'units', 'aqa_health_people', 'quiz_pack.html');
const MIRROR_QUIZ_PACK_HTML = path.join(ROOT, 'units', 'aqa_health_people', 'quiz_pack.html');
const OUT_PDF = path.join(ROOT, 'public', 'pdfs', 'aqa_health_people_retrieval_companion.pdf');
const TOTAL_PAGES = 24;

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBase64Image(relPath) {
  const clean = String(relPath || '').replace(/^\//, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) return '';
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
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxChars) return s;
  const cut = s.slice(0, maxChars - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > 35 ? cut.slice(0, sp) : cut) + '…';
}

function buildQuizData() {
  const unit = JSON.parse(fs.readFileSync(UNIT_JSON, 'utf8'));
  return unit.lessons.map((lesson, idx) => {
    const lessonNum = idx + 1;
    const partNum = Math.floor(idx / 4) + 1;
    const subNum = (idx % 4) + 1;
    const partLabel = `PART ${partNum}.${subNum}`;
    const cleanTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();

    const picked = [];
    for (let st = 1; st <= 5; st++) {
      const stageQs = (lesson.quiz || []).filter((q) => Number(q.stage) === st);
      picked.push(...stageQs.slice(0, 2));
    }
    while (picked.length < 10 && picked.length < (lesson.quiz || []).length) {
      const next = lesson.quiz.find((q) => !picked.includes(q));
      if (!next) break;
      picked.push(next);
    }

    return {
      lessonId: lesson.id,
      kt: partLabel,
      partNum,
      lessonNum,
      title: cleanTitle,
      enquiry: lesson.enquiry || '',
      questions: picked.slice(0, 10).map((q) => ({
        q: q.question || q.q,
        a: truncateClean(q.answer || q.a, 82),
        exp: truncateClean(q.explanation || '', 96),
      })),
    };
  });
}

function renderLessonQuestionPage(lesson, pageNum) {
  const qrUrl = `https://historyrevisionhub.co.uk/?view=lessons&unit=aqa_health_people&lesson=${encodeURIComponent(lesson.lessonId)}`;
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
      </div>`,
    )
    .join('');

  return `
    <div class="a4-page page-container" id="page-${pageNum}">
      <div class="page-header">
        <div class="header-left">
          <div class="spec-pill">${esc(lesson.kt)} &bull; AQA GCSE PAPER 2A (8145/2A/A)</div>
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

      <div class="questions-body">${questionsHtml}</div>

      <div class="page-footer">
        <div class="footer-left">Britain: Health &amp; the People, c1000–Present (AQA 8145/2A/A) &bull; Part ${lesson.partNum} Retrieval</div>
        <div class="footer-right">Page ${pageNum} of ${TOTAL_PAGES}</div>
      </div>
    </div>`;
}

function renderMarkingBankPage(partTitle, lessons, pageNum) {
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
      </div>`,
        )
        .join('');

      return `
      <div class="mb-lesson-card">
        <div class="mb-lesson-header">
          <span class="mb-kt-badge">${esc(lesson.kt)}</span>
          <span class="mb-lesson-title">${esc(lesson.title)}</span>
        </div>
        <div class="mb-items-grid">${itemsHtml}</div>
      </div>`;
    })
    .join('');

  return `
    <div class="a4-page page-container marking-bank-page" id="page-${pageNum}">
      <div class="page-header mb-header">
        <div class="header-left">
          <div class="spec-pill mb-pill">DEPARTMENT MARKING SCHEME &bull; AO1 FACTUAL RETRIEVAL</div>
          <h2 class="lesson-header-title mb-title">Marking Bank: ${esc(partTitle)}</h2>
          <div class="lesson-enquiry-subtitle mb-sub">AQA GCSE (9–1) History Paper 2A (8145/2A/A) Core Knowledge &amp; Self-Check Key</div>
        </div>
        <div class="header-right">
          <div class="marking-badge">
            <span class="mb-icon">&#10003;</span>
            <span class="mb-badge-text">Grade 9 Master Key</span>
          </div>
        </div>
      </div>

      <div class="marking-body">${lessonsHtml}</div>

      <div class="page-footer">
        <div class="footer-left">Britain: Health &amp; the People, c1000–Present (AQA 8145/2A/A) &bull; Self-Marking Key</div>
        <div class="footer-right">Page ${pageNum} of ${TOTAL_PAGES}</div>
      </div>
    </div>`;
}

function renderSynopticPages() {
  const anchorDates = [
    ['c1025', 'Avicenna compiles Canon of Medicine'],
    ['1165', 'Canterbury Priory lead waterworks plan'],
    ['1348', 'Black Death arrives at Melcombe Regis'],
    ['1376', 'John of Arderne publishes English Practica'],
    ['1536', 'Ambroise Paré invents soothing ointment'],
    ['1543', 'Vesalius publishes Fabric of the Human Body'],
    ['1628', 'William Harvey proves circulation of blood'],
    ['1665', 'Great Plague of London & Lord Mayor Orders'],
    ['1785', 'John Hunter saves coachman’s leg (aneurysm)'],
    ['1796', 'Edward Jenner tests cowpox vaccination'],
    ['1847', 'James Simpson discovers chloroform'],
    ['1854', 'John Snow maps Broad Street cholera pump'],
    ['1861', 'Louis Pasteur publishes Germ Theory'],
    ['1865', 'Joseph Lister pioneers carbolic acid'],
    ['1875', 'Compulsory Public Health Act ends laissez-faire'],
    ['1948', 'Aneurin Bevan launches the NHS (5 July)'],
  ];

  const factors = [
    '1. War',
    '2. Superstition & Religion',
    '3. Chance',
    '4. Government',
    '5. Communication',
    '6. Science & Technology',
    '7. Role of the Individual',
  ];

  const p22 = `
  <div class="a4-page page-container" id="page-22">
    <div class="page-header">
      <div class="header-left">
        <div class="spec-pill">SYNOPTIC DRILL 1 &bull; PAPER 2A Q4 FACTOR &amp; CHRONOLOGY MASTERY</div>
        <h2 class="lesson-header-title">1,000-Year Cold-Recall: 7 AQA Factors &amp; 16 Anchor Dates</h2>
        <div class="lesson-enquiry-subtitle">Complete from memory before checking your answers on Page 23</div>
      </div>
      <div class="header-right">
        <div class="score-badge"><span class="score-label">Score</span><span class="score-val">/ 23</span></div>
      </div>
    </div>

    <div style="margin-bottom: 8px;">
      <div style="font-size: 8pt; font-weight: 900; color: #1e3a5f; text-transform: uppercase; margin-bottom: 4px;">Part A: Name ONE Specific Example from Two Different Eras for Each of AQA&rsquo;s 7 Factors (7 Marks)</div>
      <table class="tracking-table" style="height: auto;">
        <thead><tr><th style="width: 140px; text-align:left;">AQA Factor</th><th>Medieval / Renaissance Example (c1000–c1800)</th><th>19th-Century / Modern Example (c1800–Present)</th></tr></thead>
        <tbody>
          ${factors.map((f) => `<tr style="height: 27px;"><td style="text-align:left; font-weight:800;">${f}</td><td></td><td></td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div style="flex: 1; display: flex; flex-direction: column; min-height: 0;">
      <div style="font-size: 8pt; font-weight: 900; color: #1e3a5f; text-transform: uppercase; margin-bottom: 4px;">Part B: Cover the Right Column &amp; Recall the Breakthrough for All 16 Anchor Dates (16 Marks)</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px 12px; flex: 1;">
        ${anchorDates
          .map(
            ([yr]) => `
          <div style="display: flex; align-items: flex-end; gap: 6px; border-bottom: 1px solid #94a3b8; padding-bottom: 3px;">
            <span style="background: #1e3a5f; color: #ffffff; font-weight: 900; font-size: 7.4pt; padding: 1.5px 6px; border-radius: 3px; min-width: 46px; text-align: center;">${yr}</span>
            <span style="flex: 1;"></span>
          </div>`,
          )
          .join('')}
      </div>
    </div>

    <div class="page-footer">
      <div class="footer-left">Britain: Health &amp; the People (AQA 8145/2A/A) &bull; Synoptic Cold-Recall Drill</div>
      <div class="footer-right">Page 22 of ${TOTAL_PAGES}</div>
    </div>
  </div>`;

  const q3Pairs = [
    ['1. Medieval Black Death (1348) vs Great Plague of London (1665)', 'Similarity: Both blamed God/miasma & used herbs + 40-day quarantine. Difference: 1665 Lord Mayor’s Orders used strict red crosses, searchers & Bills of Mortality.'],
    ['2. Medieval Monasteries vs Medieval Towns (c1150–1500)', 'Difference: Monasteries (Canterbury 1165) had wealth, rivers, lead pipes & rere-dorters; towns suffered leaking cesspits, butchers’ waste & weak enforcement.'],
    ['3. Medieval Hospitals vs 18th-Century Voluntary Hospitals', 'Difference: Monastic hospitals gave prayer & rest ("care, not cure"); Guy’s (1724) & Coram (1741) were donor-funded to cure patients & train ward students.'],
    ['4. Medieval Barber-Surgeons vs Renaissance Ambroise Paré', 'Difference: Barber-surgeons used hot iron cautery & boiling oil; Paré (1536) used soothing rose-oil ointment, silk ligatures & mechanical prosthetics.'],
    ['5. Jenner’s 1796 Vaccine vs Penicillin (1928–1944)', 'Similarity: Both started from observant individuals (Jenner/Fleming), faced initial barriers, and needed Government funding (1853 Act / $80m US loans) to scale.'],
    ['6. Lister’s Antiseptic Surgery (1865) vs 1890s Aseptic Theatres', 'Difference: Lister killed germs mid-cut using harsh carbolic spray; Bergmann’s steam autoclaves (1886) & Halsted’s rubber gloves (1889) excluded germs beforehand.'],
    ['7. 1848 Public Health Act vs Compulsory 1875 Public Health Act', 'Difference: 1848 was voluntary so the Dirty Party ignored it; after Germ Theory & 1867 votes, Disraeli’s 1875 Act forced every council to supply clean water & sewers.'],
    ['8. 1911 National Insurance Act vs 1948 National Health Service', 'Difference: 1911 covered only insured workers (mostly men) for GP/sick pay; Bevan’s 1948 NHS provided free universal hospitals, GPs & maternity care for all.'],
  ];

  const p23 = `
  <div class="a4-page page-container marking-bank-page" id="page-23">
    <div class="page-header mb-header">
      <div class="header-left">
        <div class="spec-pill mb-pill">SYNOPTIC KEY &bull; Q3 CROSS-ERA BRIDGES &amp; 16 ANCHOR DATES</div>
        <h2 class="lesson-header-title mb-title">High-Yield Q3 Comparisons &amp; Anchor Date Key</h2>
        <div class="lesson-enquiry-subtitle mb-sub">Use to self-mark Page 22 and revise every major AQA Paper 2A Q3 Comparison pair</div>
      </div>
      <div class="header-right">
        <div class="marking-badge"><span class="mb-icon">&#10003;</span><span class="mb-badge-text">Q3 &amp; Dates Key</span></div>
      </div>
    </div>

    <div style="margin-bottom: 8px;">
      <div style="font-size: 7.4pt; font-weight: 900; color: #065f46; text-transform: uppercase; margin-bottom: 3px;">Page 22 Part B Key &mdash; 16 Anchor Dates to Know Cold</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2.5px 10px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 4px; padding: 6px 8px; font-size: 6.9pt;">
        ${anchorDates.map(([yr, ev]) => `<div><strong style="color:#065f46;">${yr}:</strong> ${esc(ev)}</div>`).join('')}
      </div>
    </div>

    <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 4px; min-height: 0;">
      <div style="font-size: 7.4pt; font-weight: 900; color: #065f46; text-transform: uppercase;">Eight Essential AQA Paper 2A Q3 Cross-Era Comparison Pairs (8 Marks Each)</div>
      ${q3Pairs
        .map(
          ([title, ans]) => `
        <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-left: 3px solid #047857; border-radius: 3px; padding: 4px 7px; font-size: 7.0pt; line-height: 1.28;">
          <div style="font-weight: 900; color: #0f172a; margin-bottom: 1px;">${esc(title)}</div>
          <div style="color: #334155;">${esc(ans)}</div>
        </div>`,
        )
        .join('')}
    </div>

    <div class="page-footer">
      <div class="footer-left">Britain: Health &amp; the People (AQA 8145/2A/A) &bull; Q3 Comparison Master Key</div>
      <div class="footer-right">Page 23 of ${TOTAL_PAGES}</div>
    </div>
  </div>`;

  const hubQr = generateQrSvg('https://historyrevisionhub.co.uk/?view=lessons&unit=aqa_health_people');
  const p24 = `
  <div class="a4-page page-container cover-page" id="page-24" style="text-align: left;">
    <div class="cover-top-banner" style="text-align: center;" data-department-name="The History Department">
      <span class="school-brand-target">The History Department</span> &bull; MASTER KNOWLEDGE RETRIEVAL COMPANION
    </div>

    <div style="border-bottom: 2px solid #1e3a5f; padding-bottom: 8px; margin-bottom: 10px;">
      <h2 style="font-family: Georgia, serif; font-size: 16pt; color: #1e3a5f; margin: 0 0 3px 0;">How to Score 80%+ in Spaced Retrieval Revision</h2>
      <p style="font-size: 8.8pt; color: #334155; margin: 0; line-height: 1.45;">Cognitive science shows that <strong>testing yourself from memory</strong> builds far stronger long-term recall than highlighting notes. Use this 160-question booklet across three timed passes before mocks and summer exams.</p>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 12px;">
      <div style="background: #ecfdf5; border: 1.5px solid #10b981; border-radius: 6px; padding: 10px;">
        <div style="font-weight: 900; color: #065f46; font-size: 8.5pt; margin-bottom: 4px;">STEP 1: BLIND ATTEMPT</div>
        <p style="font-size: 7.8pt; margin: 0; line-height: 1.4;">Close your textbook and write answers to all 10 questions on a lesson page in 6 minutes using black pen.</p>
      </div>
      <div style="background: #fffbeb; border: 1.5px solid #f59e0b; border-radius: 6px; padding: 10px;">
        <div style="font-weight: 900; color: #92400e; font-size: 8.5pt; margin-bottom: 4px;">STEP 2: GREEN-PEN MARK</div>
        <p style="font-size: 7.8pt; margin: 0; line-height: 1.4;">Flip to the Rear Marking Bank (pp. 18–21). Mark strictly, copy missing exact dates/names in green pen, and log Attempt 1 on Page 1.</p>
      </div>
      <div style="background: #eff6ff; border: 1.5px solid #3b82f6; border-radius: 6px; padding: 10px;">
        <div style="font-weight: 900; color: #1e40af; font-size: 8.5pt; margin-bottom: 4px;">STEP 3: 7-DAY RE-TEST</div>
        <p style="font-size: 7.8pt; margin: 0; line-height: 1.4;">Scan the lesson QR code one week later for a rapid digital quiz and flashcards, then log your higher Attempt 2 score.</p>
      </div>
    </div>

    <div style="border: 1.5px solid #1e3a5f; border-radius: 6px; padding: 12px 14px; margin-bottom: 12px; background: #f8fafc;">
      <div style="font-weight: 900; color: #1e3a5f; font-size: 9pt; text-transform: uppercase; margin-bottom: 6px;">Summary Score Tracker by Part (Target: 80% / 32+ per Part)</div>
      <table class="tracking-table" style="height: auto;">
        <thead><tr><th style="text-align:left;">Course Part</th><th>Pages</th><th>Questions</th><th>Attempt 1</th><th>Attempt 2</th></tr></thead>
        <tbody>
          <tr style="height: 26px;"><td style="text-align:left; font-weight:800;">Part 1: Medicine Stands Still (c1000–c1500)</td><td>pp. 2–5</td><td>40 Qs</td><td>/ 40</td><td>/ 40</td></tr>
          <tr style="height: 26px;"><td style="text-align:left; font-weight:800;">Part 2: The Beginnings of Change (c1500–c1800)</td><td>pp. 6–9</td><td>40 Qs</td><td>/ 40</td><td>/ 40</td></tr>
          <tr style="height: 26px;"><td style="text-align:left; font-weight:800;">Part 3: A Revolution in Medicine (c1800–c1900)</td><td>pp. 10–13</td><td>40 Qs</td><td>/ 40</td><td>/ 40</td></tr>
          <tr style="height: 26px;"><td style="text-align:left; font-weight:800;">Part 4: Modern Medicine (c1900–Present)</td><td>pp. 14–17</td><td>40 Qs</td><td>/ 40</td><td>/ 40</td></tr>
          <tr style="height: 28px; background: #e2e8f0;"><td style="text-align:left; font-weight:900;">TOTAL COURSE RETRIEVAL SCORE</td><td>pp. 2–17</td><td><strong>160 Qs</strong></td><td><strong>/ 160</strong></td><td><strong>/ 160</strong></td></tr>
        </tbody>
      </table>
    </div>

    <div style="display: flex; align-items: center; justify-content: space-between; gap: 14px; border: 1.5px solid #1e3a5f; border-left: 5px solid #b91c1c; border-radius: 6px; padding: 10px 14px; background: #ffffff; margin-top: auto; margin-bottom: 8px;">
      <div>
        <div style="font-weight: 900; color: #1e3a5f; font-size: 9pt; text-transform: uppercase; margin-bottom: 3px;">Digital Revision Hub &amp; Interactive Flashcards</div>
        <p style="font-size: 8pt; color: #334155; margin: 0; line-height: 1.4;">Scan the QR code to open <strong>Britain: Health and the People (AQA 8145/2A/A)</strong> on The History Revision Hub — featuring interactive Quick Story sheets, 320 MCQ practice quizzes, 5-Ring Mind Map, Living Timeline, and AQA Paper 2A WAGOLLs.</p>
      </div>
      <div style="width: 24mm; height: 24mm; flex-shrink: 0; border: 1.2px solid #1e3a5f; padding: 2px; background: #ffffff;">${hubQr}</div>
    </div>

    <div class="page-footer">
      <div class="footer-left"><strong>Independent Practice Resource &bull; Not endorsed by AQA.</strong> AQA is a registered trademark of AQA Education.</div>
      <div class="footer-right">Page 24 of ${TOTAL_PAGES}</div>
    </div>
  </div>`;

  return p22 + p23 + p24;
}

function generateHtml(quizData) {
  const coverImageBase64 = getBase64Image('/images/aqa_health_people/cover_unit_health_people.jpg');

  const trackingRows = quizData
    .map(
      (l) => `
    <tr>
      <td class="tb-hw"></td>
      <td class="tb-title"><strong>${esc(l.kt)}:</strong> ${esc(truncateClean(l.title, 58))}</td>
      <td class="tb-box">/ 10</td>
      <td class="tb-box">/ 10</td>
      <td class="tb-box tb-parent"></td>
      <td class="tb-box tb-teacher"></td>
    </tr>`,
    )
    .join('');

  const questionPages = quizData.map((l, idx) => renderLessonQuestionPage(l, idx + 2)).join('\n');
  const mbP1 = renderMarkingBankPage('Part 1: Medicine Stands Still (c1000–c1500)', quizData.slice(0, 4), 18);
  const mbP2 = renderMarkingBankPage('Part 2: The Beginnings of Change (c1500–c1800)', quizData.slice(4, 8), 19);
  const mbP3 = renderMarkingBankPage('Part 3: A Revolution in Medicine (c1800–c1900)', quizData.slice(8, 12), 20);
  const mbP4 = renderMarkingBankPage('Part 4: Modern Medicine (c1900–Present)', quizData.slice(12, 16), 21);

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Britain: Health and the People, c1000–Present (AQA 8145/2A/A) — Master Knowledge Retrieval Companion</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a; background: #f1f5f9;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .a4-page {
      width: 210mm; height: 296.4mm; max-height: 296.4mm;
      margin: 0 auto 16px auto; background: #ffffff;
      padding: 11mm 14mm 9mm 14mm; position: relative;
      display: flex; flex-direction: column; justify-content: space-between;
      overflow: hidden; page-break-after: always; break-after: page;
    }
    .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .q-block, .ans-card, .mb-lesson-card { page-break-inside: avoid; break-inside: avoid; }
    @media print {
      html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .a4-page { box-shadow: none !important; margin: 0 !important; }
      .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }
    .cover-page { padding: 10mm 14mm 8mm 14mm; text-align: center; }
    .cover-top-banner { background: #0f172a; color: #ffffff; padding: 4.5px 12px; font-size: 7.8pt; font-weight: 800; letter-spacing: 1.3px; text-transform: uppercase; border-radius: 4px; margin-bottom: 5px; }
    .school-brand-target { color: #f8fafc; }
    .cover-title { font-size: 18pt; font-weight: 900; color: #1e3a5f; margin: 2px 0; line-height: 1.12; font-family: "Georgia", serif; }
    .cover-subtitle { font-size: 8.6pt; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 5px; }
    .cover-hero-container { margin: 2px auto 5px auto; max-height: 36mm; display: flex; justify-content: center; align-items: center; }
    .cover-hero-img { max-height: 36mm; max-width: 90%; object-fit: contain; border-radius: 4px; border: 1.4px solid #cbd5e1; }
    .student-id-grid { display: grid; grid-template-columns: 2fr 1.5fr 1fr; gap: 12px; background: #f8fafc; border: 1.4px solid #cbd5e1; border-radius: 5px; padding: 6px 12px; margin: 3px 0 6px 0; font-size: 8.5pt; text-align: left; }
    .id-field { display: flex; align-items: center; gap: 6px; font-weight: 700; color: #334155; }
    .id-field span.line { flex: 1; border-bottom: 1.4px solid #0f172a; min-height: 12px; }
    .tracking-table-container { flex: 1; display: flex; flex-direction: column; margin-bottom: 4px; min-height: 0; }
    .cover-table-title { font-size: 7.5pt; font-weight: 800; color: #1e3a5f; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2.5px; text-align: left; display: flex; justify-content: space-between; align-items: center; }
    .cover-tier-badge { font-size: 6.4pt; font-weight: 700; color: #475569; text-transform: none; }
    .tracking-table { width: 100%; height: 100%; flex: 1; border-collapse: collapse; font-size: 6.8pt; }
    .tracking-table thead tr { height: 21px; }
    .tracking-table th { background: #1e3a5f; color: #ffffff; padding: 2.5px 4px; font-weight: 800; text-transform: uppercase; font-size: 6.6pt; border: 1px solid #1e3a5f; text-align: center; }
    .tracking-table tbody tr { height: calc((100% - 21px) / 16); }
    .tracking-table tbody tr:nth-child(even) { background: #f8fafc; }
    .tracking-table td { border: 1px solid #cbd5e1; padding: 2px 4.5px; vertical-align: middle; color: #1e293b; }
    .tb-hw { text-align: center; width: 48px; }
    .tb-title { text-align: left; }
    .tb-box { text-align: center; width: 38px; font-weight: 700; }
    .tb-parent { width: 64px; }
    .tb-teacher { width: 48px; }

    .page-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1e3a5f; padding-bottom: 5px; margin-bottom: 6px; }
    .spec-pill { display: inline-block; background: #1e3a5f; color: #ffffff; font-size: 6.7pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.7px; padding: 1.5px 7px; border-radius: 3px; margin-bottom: 2px; }
    .lesson-header-title { font-size: 11.0pt; font-weight: 900; color: #0f172a; margin: 1px 0; font-family: "Georgia", serif; line-height: 1.15; }
    .lesson-enquiry-subtitle { font-size: 7.6pt; font-style: italic; color: #475569; line-height: 1.2; }
    .header-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .qr-container { width: 42px; height: 42px; display: flex; flex-direction: column; align-items: center; }
    .qr-caption { font-size: 5pt; font-weight: 700; color: #475569; text-transform: uppercase; margin-top: 1px; white-space: nowrap; }
    .score-badge { background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 4px; padding: 3px 8px; text-align: center; min-width: 48px; }
    .score-label { display: block; font-size: 6pt; font-weight: 800; color: #64748b; text-transform: uppercase; }
    .score-val { font-size: 11pt; font-weight: 900; color: #1e3a5f; }
    .tier-legend-strip { display: flex; align-items: center; gap: 7px; margin-top: 2px; font-size: 6.4pt; color: #334155; }
    .tier-legend-item { display: inline-flex; align-items: center; gap: 3px; }
    .tier-sep { color: #94a3b8; font-size: 6pt; }
    .questions-body { flex: 1; display: flex; flex-direction: column; justify-content: space-between; margin: 2px 0 4px 0; min-height: 0; }
    .q-block { display: flex; flex-direction: column; margin-bottom: 1px; }
    .q-stem { display: flex; align-items: baseline; gap: 5px; font-size: 8.8pt; font-weight: 700; color: #0f172a; line-height: 1.18; margin-bottom: 1px; }
    .q-num-box { display: inline-flex; align-items: center; gap: 3px; min-width: 36px; flex-shrink: 0; }
    .q-num { color: #1e3a5f; font-weight: 900; font-size: 8.8pt; }
    .q-pips { display: inline-flex; align-items: center; line-height: 1; }
    .pip-badge { font-size: 6.2pt; line-height: 1; letter-spacing: -0.5px; font-weight: 900; }
    .pip-t1 { color: #047857; }
    .pip-t2 { color: #b45309; }
    .pip-t3 { color: #b91c1c; }
    .q-text { flex: 1; }
    .q-lines { display: flex; flex-direction: column; gap: 4px; padding-left: 36px; }
    .write-line { display: flex; align-items: flex-end; height: 18px; }
    .line-label { font-size: 7.2pt; font-weight: 700; color: #64748b; text-transform: uppercase; margin-right: 6px; white-space: nowrap; padding-bottom: 1px; }
    .rule-line { flex: 1; border-bottom: 1.1px solid #94a3b8; height: 100%; }
    .full-rule { width: 100%; }

    .marking-bank-page { padding: 10mm 12mm 8mm 12mm; }
    .mb-header { border-bottom: 2px solid #047857; margin-bottom: 6px; }
    .mb-pill { background: #047857; }
    .mb-title { font-size: 11.8pt; color: #065f46; }
    .mb-sub { color: #047857; }
    .marking-badge { display: flex; align-items: center; gap: 5px; background: #ecfdf5; border: 1.5px solid #10b981; padding: 4px 8px; border-radius: 4px; }
    .mb-icon { color: #047857; font-weight: 900; font-size: 11pt; }
    .mb-badge-text { font-size: 7pt; font-weight: 800; color: #065f46; text-transform: uppercase; }
    .marking-body { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 8px; margin-bottom: 4px; min-height: 0; }
    .mb-lesson-card { background: #f8fafc; border: 1.1px solid #cbd5e1; border-top: 2.5px solid #047857; border-radius: 4px; padding: 5px 7px; display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
    .mb-lesson-header { display: flex; align-items: center; gap: 5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0; }
    .mb-kt-badge { background: #065f46; color: #ffffff; font-size: 5.8pt; font-weight: 800; padding: 1px 4.5px; border-radius: 2px; text-transform: uppercase; flex-shrink: 0; }
    .mb-lesson-title { font-size: 6.2pt; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mb-items-grid { display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 1px; min-height: 0; }
    .mb-item { font-size: 6.1pt; line-height: 1.12; color: #334155; padding: 0.5px 0; }
    .mb-qnum { font-weight: 800; color: #047857; margin-right: 2px; }
    .mb-pip { margin-right: 2px; display: inline-flex; align-items: center; vertical-align: middle; }
    .mb-pip .pip-badge { font-size: 5.1pt; }
    .mb-ans { color: #0f172a; font-weight: 800; font-size: 6.3pt; }
    .mb-exp { color: #64748b; margin-left: 2px; font-size: 5.8pt; }

    .page-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #cbd5e1; padding-top: 3px; font-size: 6.6pt; color: #64748b; font-weight: 600; flex-shrink: 0; }
  </style>
</head>
<body>
  <div class="a4-page page-container cover-page" id="page-1">
    <div class="cover-top-banner" data-department-name="The History Department">
      <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB
    </div>
    <h1 class="cover-title">Britain: Health and the People, c1000–Present</h1>
    <div class="cover-subtitle">AQA GCSE (9–1) History Paper 2 Section A (8145/2A/A) &bull; Master Knowledge Retrieval Companion</div>
    ${coverImageBase64 ? `<div class="cover-hero-container"><img src="${coverImageBase64}" class="cover-hero-img archival-image" alt="Rembrandt The Anatomy Lesson of Dr Nicolaes Tulp (1632)"></div>` : ''}
    <div class="student-id-grid">
      <div class="id-field"><span>Pupil Name:</span><span class="line"></span></div>
      <div class="id-field"><span>Class / Set:</span><span class="line"></span></div>
      <div class="id-field"><span>Teacher:</span><span class="line"></span></div>
    </div>
    <div class="tracking-table-container">
      <div class="cover-table-title">
        <span>Formative Assessment Tracking Ledger (16 Enquiries &bull; 160 Questions)</span>
        <span class="cover-tier-badge">Cognitive Progression: <strong style="color:#047857;">&#9658; Core</strong> &bull; <strong style="color:#b45309;">&#9658;&#9658; Causal</strong> &bull; <strong style="color:#b91c1c;">&#9658;&#9658;&#9658; Synoptic</strong></span>
      </div>
      <table class="tracking-table">
        <thead>
          <tr>
            <th style="width:48px;">H.W. Date</th>
            <th>Enquiry &amp; Specification Focus</th>
            <th style="width:38px;">Att 1</th>
            <th style="width:38px;">Att 2</th>
            <th style="width:64px;">Parent Sign</th>
            <th style="width:48px;">Teacher</th>
          </tr>
        </thead>
        <tbody>${trackingRows}</tbody>
      </table>
    </div>
    <div class="page-footer">
      <div class="footer-left">AQA is a registered trademark of AQA Education. The History Revision Hub is an independent publisher; not endorsed by AQA.</div>
      <div class="footer-right">Page 1 of ${TOTAL_PAGES}</div>
    </div>
  </div>
  ${questionPages}
  ${mbP1}
  ${mbP2}
  ${mbP3}
  ${mbP4}
  ${renderSynopticPages()}
</body>
</html>`;
}

async function main() {
  const quizData = buildQuizData();
  const html = generateHtml(quizData);
  fs.mkdirSync(path.dirname(OUT_HTML), { recursive: true });
  fs.mkdirSync(path.dirname(MIRROR_HTML), { recursive: true });
  fs.mkdirSync(path.dirname(OUT_PDF), { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });
  fs.writeFileSync(OUT_HTML, html, 'utf8');
  fs.writeFileSync(MIRROR_HTML, html, 'utf8');
  fs.writeFileSync(QUIZ_PACK_HTML, html, 'utf8');
  fs.writeFileSync(MIRROR_QUIZ_PACK_HTML, html, 'utf8');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await page.goto(pathToFileURL(OUT_HTML).href, { waitUntil: 'networkidle0' });
    await page.emulateMediaType('print');

    await page.evaluate(() => {
      document.querySelectorAll('.a4-page').forEach((el) => {
        let step = 0;
        while (el.scrollHeight > el.clientHeight + 1 && step < 10) {
          step++;
          const ratio = Math.max(0.88, (el.clientHeight - 4) / el.scrollHeight);
          Array.from(el.children).forEach((ch) => {
            const cur = parseFloat(ch.style.zoom || '1');
            ch.style.zoom = String(Math.min(1, cur * ratio));
          });
        }
      });
    });

    for (const pNum of [1, 2, 18]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `rc_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    await page.pdf({
      path: OUT_PDF,
      format: 'A4',
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });
  } finally {
    await browser.close();
  }

  const parsed = await pdfParse(fs.readFileSync(OUT_PDF));
  if (parsed.numpages !== TOTAL_PAGES) {
    throw new Error(`❌ SKIA SPILLOVER GATE FAILED: ${OUT_PDF} has ${parsed.numpages} pages (expected strictly ${TOTAL_PAGES})!`);
  }
  const mb = (fs.statSync(OUT_PDF).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Compiled & Verified aqa_health_people_retrieval_companion.pdf: exact ${parsed.numpages}/${TOTAL_PAGES} pages (${mb} MB, 0 spillover).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
