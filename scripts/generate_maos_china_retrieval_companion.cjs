// ── Gen-2 guard ─────────────────────────────────────────────────────────────
// Retired: every Master Knowledge Retrieval Companion is now built by the unified
// Gen-2 engine (scripts/lib/retrieval_companion_engine.cjs). Running this legacy
// builder would overwrite the Gen-2 PDF with an outdated edition.
if (require.main === module && !process.env.ALLOW_LEGACY_COMPANION) {
  console.error('⛔ Retired legacy companion builder. Run: node scripts/generate_retrieval_companion.cjs <unit> (or --all)');
  process.exit(1);
}

/**
 * scripts/generate_maos_china_retrieval_companion.cjs
 *
 * Compiles the 24-Page Master Knowledge Retrieval Companion ("Quiz Pack") for
 * Pearson Edexcel GCSE (9–1) History Paper 3 Option 32 (1HI0/32): Mao's China, 1945–76.
 *
 * Zero-Spillover 24-Page Architecture:
 *   - Page 1:      Full-Colour Cover, Student ID Grid & 16-Enquiry Assessment Tracking Ledger (128 Qs)
 *   - Page 2:      Course Chronology Spine (KT1–KT4 Turning Points, 1945–76) & Retrieval Instructions
 *   - Pages 3–6:   Key Topic 1 Enquiries (Lessons 1–4, 8 Tiered Qs each)
 *   - Page 7:      KT1 Self-Marking Answer Bank (32 Qs)
 *   - Pages 8–11:  Key Topic 2 Enquiries (Lessons 5–8)
 *   - Page 12:     KT2 Self-Marking Answer Bank (32 Qs)
 *   - Pages 13–16: Key Topic 3 Enquiries (Lessons 9–12)
 *   - Page 17:     KT3 Self-Marking Answer Bank (32 Qs)
 *   - Pages 18–21: Key Topic 4 Enquiries (Lessons 13–16)
 *   - Page 22:     KT4 Self-Marking Answer Bank (32 Qs)
 *   - Page 23:     Paper 3 Exam Technique Reference (Q1, Q2, Q3a, Q3b/c, Q3d)
 *   - Page 24:     Final Revision Summary — Key Individuals (1945–76) & Essential CCP Glossary
 *
 * Strictly asserts pdf.numpages === 24 via pdf-parse (0 Skia spillover).
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const sharp = require('sharp');
const { MAOS_CHINA_KEY_TOPICS_METADATA } = require('./components/maos_china_workbook_metadata.cjs');

const ROOT = path.resolve(__dirname, '..');
const EXPECTED_PAGES = 24;
const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'maos_china.json'), 'utf8'));

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const QUESTION_SAMPLE_INDICES = [
  { idx: 0, tier: 1 },
  { idx: 4, tier: 1 },
  { idx: 8, tier: 1 },
  { idx: 2, tier: 2 },
  { idx: 10, tier: 2 },
  { idx: 13, tier: 2 },
  { idx: 16, tier: 3 },
  { idx: 19, tier: 3 },
];

function selectLesson8Questions(lesson) {
  const bank = lesson.quizzes || lesson.quiz || [];
  if (!bank.length) throw new Error(`No quiz questions found for ${lesson.id}`);
  return QUESTION_SAMPLE_INDICES.map((spec, qIdx) => {
    const item = bank[spec.idx % bank.length] || bank[qIdx];
    return {
      num: qIdx + 1,
      tier: spec.tier,
      question: stripTags(item.q || item.question || ''),
      answer: stripTags(item.answer || ''),
      explanation: stripTags(item.explanation || ''),
    };
  });
}

function renderPips(tier) {
  if (tier === 1) return '<span class="pip-badge pip-t1">&#9658;</span>';
  if (tier === 2) return '<span class="pip-badge pip-t2">&#9658;&#9658;</span>';
  return '<span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span>';
}

function renderEnquiryPage(lesson, lessonIndex, ktNum, pageNum) {
  const qs = selectLesson8Questions(lesson);
  const ktMeta = MAOS_CHINA_KEY_TOPICS_METADATA[`KT${ktNum}`];
  const localNum = (lessonIndex % 4) + 1;

  const qHtml = qs
    .map(
      (q) => `
      <div class="q-block">
        <div class="q-stem">
          <span class="q-num-box">
            <span class="q-num">Q${q.num}.</span>
            <span class="q-pips">${renderPips(q.tier)}</span>
          </span>
          <span class="q-text">${esc(q.question)}</span>
        </div>
        <div class="q-lines">
          <div class="write-line"><span class="line-label">Answer:</span><div class="rule-line"></div></div>
          <div class="write-line"><div class="rule-line full-rule"></div></div>
        </div>
      </div>`,
    )
    .join('');

  return `
    <div class="a4-page page-container" id="page-${pageNum}">
      <div class="page-header">
        <div class="header-left">
          <div class="spec-pill">KEY TOPIC ${ktNum}.${localNum} &bull; ${esc(ktMeta.title.toUpperCase())}</div>
          <h2 class="lesson-header-title">Enquiry ${lessonIndex + 1}: ${esc(lesson.title)}</h2>
          <div class="lesson-enquiry-subtitle">${esc(lesson.enquiry || '')}</div>
        </div>
        <div class="tier-legend">
          <span class="tier-legend-item"><span class="pip-badge pip-t1">&#9658;</span> Core</span>
          <span class="tier-sep">&bull;</span>
          <span class="tier-legend-item"><span class="pip-badge pip-t2">&#9658;&#9658;</span> Causal</span>
          <span class="tier-sep">&bull;</span>
          <span class="tier-legend-item"><span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span> Synoptic</span>
        </div>
      </div>
      <div class="questions-body">
        ${qHtml}
      </div>
      <footer class="page-footer">
        <div class="footer-left">Mao’s China, 1945–76 (1HI0/32) &bull; Enquiry ${lessonIndex + 1} Retrieval Practice &bull; Score: _____ / 8</div>
        <div class="footer-right">Page ${pageNum} of ${EXPECTED_PAGES}</div>
      </footer>
    </div>`;
}

function renderMarkingBankPage(ktLessons, startIndex, ktNum, pageNum) {
  const ktMeta = MAOS_CHINA_KEY_TOPICS_METADATA[`KT${ktNum}`];
  const cardsHtml = ktLessons
    .map((lesson, idx) => {
      const globalNum = startIndex + idx + 1;
      const qs = selectLesson8Questions(lesson);
      const itemsHtml = qs
        .map((q) => {
          let exp = q.explanation;
          if (exp.length > 130) {
            exp = exp.slice(0, 127).replace(/\s+\S*$/, '') + '…';
          }
          return `
            <div class="mb-item">
              <span class="mb-qnum">Q${q.num}</span><span class="mb-pip">${renderPips(q.tier)}</span>
              <span class="mb-ans">${esc(q.answer)}</span>
              <span class="mb-exp">&mdash; ${esc(exp)}</span>
            </div>`;
        })
        .join('');
      const shortTitle = lesson.title.replace(/^KT\s*\d+\.\d+\s*:\s*/i, '');
      return `
        <div class="mb-lesson-card">
          <div class="mb-lesson-header">
            <span class="mb-kt-badge">Enquiry ${globalNum}</span>
            <span class="mb-lesson-title">${esc(shortTitle)}</span>
          </div>
          <div class="mb-items-grid">${itemsHtml}</div>
        </div>`;
    })
    .join('');

  return `
    <div class="a4-page page-container marking-bank-page" id="page-${pageNum}">
      <div class="page-header mb-header">
        <div class="header-left">
          <div class="spec-pill mb-pill">SELF-MARKING ANSWER BANK &bull; KEY TOPIC ${ktNum}</div>
          <h2 class="lesson-header-title mb-title">Key Topic ${ktNum} Answer Key: ${esc(ktMeta.title)}</h2>
          <div class="lesson-enquiry-subtitle mb-sub">Fold or cover while testing &bull; Check factual accuracy and causal precision across all 32 items</div>
        </div>
        <div class="marking-badge">
          <span class="mb-icon">&#10003;</span>
          <span class="mb-badge-text">KT${ktNum} Answer<br>Key (32 Qs)</span>
        </div>
      </div>
      <div class="marking-body">${cardsHtml}</div>
      <footer class="page-footer">
        <div class="footer-left">Mao’s China, 1945–76 (1HI0/32) &bull; Self-Marking Key Topic ${ktNum} Bank</div>
        <div class="footer-right">Page ${pageNum} of ${EXPECTED_PAGES}</div>
      </footer>
    </div>`;
}

function renderChronologySpinePage() {
  const phases = [
    {
      badge: '1945–1949',
      title: 'Chinese Civil War Victory & Proclamation of the PRC (KT 1.1–1.2)',
      desc: 'Post-WWII truce failure; Mao’s mobile war & rural land promise defeat Chiang’s hyperinflation-hit Guomindang at Liaoshen & Huaihai (1948–49); PRC proclaimed 1 Oct 1949.',
    },
    {
      badge: '1950–1957',
      title: 'One-Party State, Mass Purges & Hundred Flowers (KT 1.2–1.4)',
      desc: 'PLA enters Tibet; Korean War (1950–53) sparks Three-Antis/Five-Antis, Suppression of Counter-Revolutionaries, Laogai growth, Gao Gang purge (1954), and 1957 Anti-Rightist purge.',
    },
    {
      badge: '1950–1957',
      title: 'Agrarian Reform, Collectivisation & First Five-Year Plan (KT 2.1–2.2)',
      desc: 'June 1950 Agrarian Reform divides landlord estates; peasants moved through Mutual Aid Teams into Higher-Stage APCs (1956); 1953–57 Plan boosts coal, Anshan steel & rail with Soviet aid.',
    },
    {
      badge: '1958–1965',
      title: 'Great Leap Forward, Great Famine & Liu–Deng Recovery (KT 2.3–2.4)',
      desc: '26,000 People’s Communes, backyard steel, Four Pests & Lushan purge of Peng Dehuai (1959) trigger catastrophic famine (~30–45m deaths); 1960 Soviet split; Liu & Deng allow private plots (1961–65).',
    },
    {
      badge: '1966–1976',
      title: 'Cultural Revolution, Red Terror, Lin Biao & Gang of Four (KT 3.1–3.4)',
      desc: 'Wu Han critique, Yangtze swim & Sixteen Points launch Red Guards smashing Four Olds; Shanghai Storm & Wuhan anarchy; 17m youths sent Down to the Countryside; Lin Biao crash (1971), Nixon (1972) & 1976 Gang arrest.',
    },
    {
      badge: '1949–1976',
      title: 'Control, Women, Education, Healthcare & Suppression of Faith (KT 4.1–4.4)',
      desc: 'Little Red Book, dang’an files & Laogai control society; 1950 Marriage Law elevates legal status alongside Double Burden; Pinyin literacy vs closed universities; Barefoot Doctors double life expectancy; churches & Tibetan monasteries suppressed.',
    },
  ];

  const cardsHtml = phases
    .map(
      (p) => `
      <div class="chrono-card">
        <div class="chrono-badge">${esc(p.badge)}</div>
        <div class="chrono-body">
          <div class="chrono-title">${esc(p.title)}</div>
          <div class="chrono-desc">${esc(p.desc)}</div>
        </div>
      </div>`,
    )
    .join('');

  return `
    <div class="a4-page page-container" id="page-2">
      <div class="page-header">
        <div class="header-left">
          <div class="spec-pill">CHRONOLOGICAL OVERVIEW &bull; EDEXCEL PAPER 3 OPTION 32 (1HI0/32)</div>
          <h2 class="lesson-header-title">Course Chronology Spine: Mao’s China, 1945–1976</h2>
          <div class="lesson-enquiry-subtitle">Use this anchor spine to place every retrieval fact accurately across Key Topics 1 to 4</div>
        </div>
      </div>
      <div class="kt-guide-grid">
        <div class="kt-guide-pill"><strong>KT1: Establishing Rule, 1945–57</strong><span>Pages 3–7 (Qs 1–32)</span></div>
        <div class="kt-guide-pill"><strong>KT2: Agriculture &amp; Industry, 1949–65</strong><span>Pages 8–12 (Qs 33–64)</span></div>
        <div class="kt-guide-pill"><strong>KT3: Cultural Revolution, 1966–76</strong><span>Pages 13–17 (Qs 65–96)</span></div>
        <div class="kt-guide-pill"><strong>KT4: Life in Mao’s China, 1949–76</strong><span>Pages 18–22 (Qs 97–128)</span></div>
      </div>
      <div class="chrono-grid">${cardsHtml}</div>
      <div class="how-to-box">
        <strong>How to Use This Retrieval Companion (Closed-Book Spaced Practice):</strong>
        Cover the Answer Bank pages while writing short, factual answers in ink (Attempt 1). Leave no blanks—check the KT Marking Bank in green pen, record your score on Page 1, and revisit weak enquiries one week later (Attempt 2) before Paper 3 timed mocks.
      </div>
      <footer class="page-footer">
        <div class="footer-left">Mao’s China, 1945–76 (1HI0/32) &bull; Chronological Overview Spine</div>
        <div class="footer-right">Page 2 of ${EXPECTED_PAGES}</div>
      </footer>
    </div>`;
}

function renderExamTariffPage() {
  return `
    <div class="a4-page page-container" id="page-23">
      <div class="page-header">
        <div class="header-left">
          <div class="spec-pill">EXAM TECHNIQUE REFERENCE &bull; EDEXCEL PAPER 3 OPTION 32 (1HI0/32)</div>
          <h2 class="lesson-header-title">Paper 3 Section A &amp; Section B Question Guide</h2>
          <div class="lesson-enquiry-subtitle">52 Marks Total (Including 4 SPaG Marks on Q3d) &bull; Time Allowance: 1 Hour 30 Minutes</div>
        </div>
      </div>

      <div class="tariff-grid">
        <div class="tariff-card">
          <div class="tc-head"><span class="tc-q">Section A &bull; Question 1</span><span class="tc-m">4 Marks (AO3) &bull; 5 mins</span></div>
          <div class="tc-stem">"Give two things you can infer from Source A about..."</div>
          <p class="tc-body"><strong>Method:</strong> Write <strong>2 separate inferences</strong> reading between the lines—never copy surface description as your inference. Back each deduction immediately with one short verbatim quote or exact visual detail from Source A.</p>
        </div>
        <div class="tariff-card">
          <div class="tc-head"><span class="tc-q">Section A &bull; Question 2</span><span class="tc-m">12 Marks (AO1/AO2) &bull; 18 mins</span></div>
          <div class="tc-stem">"Explain why... (2 stimulus points + own knowledge)"</div>
          <p class="tc-body"><strong>Method:</strong> Write <strong>3 analytical PEEL paragraphs</strong>. You may use the two printed stimulus bullet points, but you <strong>MUST</strong> add a third distinct factor from own knowledge to unlock Levels 3–4 (capped at 5 marks without own knowledge). Link each cause back to the outcome.</p>
        </div>
        <div class="tariff-card">
          <div class="tc-head"><span class="tc-q">Section B &bull; Question 3(a)</span><span class="tc-m">8 Marks (AO3 Utility) &bull; 15 mins</span></div>
          <div class="tc-stem">"How useful are Sources B and C for an enquiry into...?"</div>
          <p class="tc-body"><strong>Method:</strong> Dedicate one balanced paragraph to Source B and one to Source C using the <strong>COPE Triangle</strong>: (1) Specific <strong>Content</strong> matched to the enquiry, (2) <strong>Own Knowledge</strong> confirming or qualifying typicality, and (3) <strong>Provenance</strong> (Nature, Origin, Purpose). Never dismiss propaganda as "useless"—explain what its partisan motive reveals.</p>
        </div>
        <div class="tariff-card">
          <div class="tc-head"><span class="tc-q">Section B &bull; Question 3(b) &amp; 3(c)</span><span class="tc-m">4 + 4 Marks (AO4) &bull; 12 mins</span></div>
          <div class="tc-stem">3(b) Main Difference Between Views &bull; 3(c) Why Views Differ</div>
          <p class="tc-body"><strong>Q3(b):</strong> State <strong>one clear overarching difference</strong> between Interpretation 1 and Interpretation 2 and illustrate both sides with brief direct quotations.<br><strong>Q3(c):</strong> Suggest one valid historiographical reason why they differ—linking Interpretation 1 to Source B/C and Interpretation 2 to the contrasting source, with quotes showing differing evidence weight.</p>
        </div>
        <div class="tariff-card tc-full">
          <div class="tc-head"><span class="tc-q">Section B &bull; Question 3(d) Evaluative Essay</span><span class="tc-m">16 Marks (AO4) + 4 SPaG = 20 Marks &bull; 28 mins</span></div>
          <div class="tc-stem">"How far do you agree with Interpretation 2 about...?"</div>
          <p class="tc-body"><strong>Method:</strong> (1) <strong>Brief Introduction:</strong> Define your criteria for judgement and preview both historical views. (2) <strong>Case For Stated Interpretation:</strong> Quote its core claim and test its strength using precise, dated own knowledge. (3) <strong>Counter-Argument / Alternative Interpretation:</strong> Quote the second historian’s thesis and verify its evidence with own knowledge. (4) <strong>Sustained Verdict:</strong> Weigh both arguments directly against your criteria—explaining why one view carries greater overall weight—and deploy specialist PRC terms accurately to earn all 4 SPaG marks.</p>
        </div>
      </div>

      <footer class="page-footer">
        <div class="footer-left">Mao’s China, 1945–76 (1HI0/32) &bull; Paper 3 Exam Technique Reference</div>
        <div class="footer-right">Page 23 of ${EXPECTED_PAGES}</div>
      </footer>
    </div>`;
}

function renderFinalReferencePage() {
  const people = [
    ['Mao Zedong', 'CCP Chairman (1949–76); launched Great Leap Forward & Cultural Revolution; died 9 Sep 1976.'],
    ['Chiang Kai-shek', 'Guomindang leader defeated in Civil War (1946–49); retreated to Taiwan in 1949.'],
    ['Zhou Enlai', 'Premier of the PRC (1949–76); shaped diplomacy (Nixon 1972); mourned at April 1976 Tiananmen rally.'],
    ['Liu Shaoqi', 'Head of State; revived private farm plots (1961–65); purged as #1 "capitalist roader", died 1969.'],
    ['Deng Xiaoping', 'CCP Secretary aiding 1961–65 famine recovery; purged twice; returned after Mao’s death.'],
    ['Peng Dehuai', 'Korean War commander & Defence Minister purged at Lushan (1959) for warning Mao about famine.'],
    ['Lin Biao', 'PLA Defence Minister who built the Little Red Book cult; died in 1971 plane crash in Mongolia.'],
    ['Jiang Qing &amp; Lin Zhao', 'Jiang Qing led Gang of Four & Model Operas; student Lin Zhao executed in 1968 for dissent.'],
  ]
    .map(([n, d]) => `<div class="ref-row"><strong>${n}:</strong> ${d}</div>`)
    .join('');

  const glossary = [
    ['Speak Bitterness', '1950–52 village struggle meetings condemning landlords and redistributing 40% of land.'],
    ['APCs &amp; Communes', 'Higher-Stage collectives (1956) merged into 26,000 giant People’s Communes (1958).'],
    ['Lysenkoism &amp; Four Pests', 'Pseudoscientific close-planting & sparrow extermination worsening the 1959–61 Great Famine.'],
    ['Lushan Conference', 'July 1959 Party summit where Mao silenced Peng Dehuai and intensified catastrophic quotas.'],
    ['Red Guards &amp; Four Olds', 'Youth militias smashing old culture, shrines, and teachers from Red August 1966 onward.'],
    ['Rustication (1968–76)', '"Up to the Mountains and Down to the Villages" exiling 17m urban youths after Red Guard chaos.'],
    ['Laogai &amp; Dang’an', 'Reform Through Labour forced camps (~1,000+) and secret danwei political personal files.'],
    ['1950 Marriage Law', 'Banished arranged child marriages and concubinage while granting women equal divorce rights.'],
    ['Barefoot Doctors', '1.5 million village paramedics after Mao’s 1965 June 26 Directive cutting epidemic mortality.'],
    ['Three-Self Churches', 'State-monitored Christian bodies formed as foreign missionaries exited and faith went underground.'],
  ]
    .map(([t, d]) => `<div class="ref-row"><strong>${t}:</strong> ${d}</div>`)
    .join('');

  return `
    <div class="a4-page page-container" id="page-24">
      <div class="page-header">
        <div class="header-left">
          <div class="spec-pill">FINAL REVISION SUMMARY &bull; KEY INDIVIDUALS &amp; SPECIFICATION GLOSSARY</div>
          <h2 class="lesson-header-title">Essential Historical Actors &amp; Tier-3 Terminology</h2>
          <div class="lesson-enquiry-subtitle">High-Yield Checklist for Paper 3 AO1 Knowledge &amp; Q3(d) SPaG Marks (1945–1976)</div>
        </div>
      </div>

      <div class="ref-cols">
        <div class="ref-panel">
          <div class="ref-panel-head">Core Key Individuals (1945–76)</div>
          <div class="ref-list">${people}</div>
        </div>
        <div class="ref-panel">
          <div class="ref-panel-head">Essential PRC Concepts &amp; Institutions</div>
          <div class="ref-list">${glossary}</div>
        </div>
      </div>

      <div class="back-reflection-box">
        <div class="brb-title">Final Exam Readiness Checklist (Self-Audit Before Assessment)</div>
        <div class="brb-grid">
          <span>[ &nbsp; ] All 16 Enquiry Scores Logged (p. 1)</span>
          <span>[ &nbsp; ] KT1–KT4 Marking Bank Gaps Reviewed</span>
          <span>[ &nbsp; ] Can Contrast 1953–57 Plan vs 1958–62 Leap</span>
          <span>[ &nbsp; ] Can Apply COPE Triangle on Q3(a) Sources</span>
          <span>[ &nbsp; ] Can Weigh Mao Power vs Ideology (1966)</span>
          <span>[ &nbsp; ] All 1945–76 Boundary Dates Checked</span>
        </div>
      </div>

      <footer class="page-footer">
        <div class="footer-left">The History Revision Hub &bull; Edexcel GCSE Paper 3 Option 32 (1HI0/32)</div>
        <div class="footer-right">Page ${EXPECTED_PAGES} of ${EXPECTED_PAGES}</div>
      </footer>
    </div>`;
}

async function generate() {
  const coverPath = path.join(ROOT, 'public', 'images', 'maos_china', 'cover_unit_maos_china.jpg');
  let coverImg = '';
  if (fs.existsSync(coverPath)) {
    const buf = await sharp(coverPath)
      .resize({ width: 950, withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
    coverImg = `data:image/jpeg;base64,${buf.toString('base64')}`;
  }

  const lessons = UNIT_DATA.lessons || [];
  if (lessons.length !== 16) throw new Error(`Expected 16 lessons, got ${lessons.length}`);

  const trackingRows = lessons
    .map((l, idx) => {
      const ktNum = Math.floor(idx / 4) + 1;
      const localNum = (idx % 4) + 1;
      const pNum = 3 + idx + (ktNum - 1);
      const shortTitle = l.title.replace(/^KT\s*\d+\.\d+\s*:\s*/i, '');
      return `
        <tr>
          <td></td>
          <td><strong>${ktNum}.${localNum}:</strong> ${esc(shortTitle)} <span class="pg-tag">(p.${pNum})</span></td>
          <td class="score-cell">/ 8</td>
          <td class="score-cell">/ 8</td>
          <td></td>
          <td></td>
        </tr>`;
    })
    .join('');

  let pagesHtml = '';
  pagesHtml += renderChronologySpinePage();

  for (let kt = 1; kt <= 4; kt++) {
    const startIdx = (kt - 1) * 4;
    const ktLessons = lessons.slice(startIdx, startIdx + 4);
    const basePage = 3 + (kt - 1) * 5;
    ktLessons.forEach((lesson, localIdx) => {
      pagesHtml += renderEnquiryPage(lesson, startIdx + localIdx, kt, basePage + localIdx);
    });
    pagesHtml += renderMarkingBankPage(ktLessons, startIdx, kt, basePage + 4);
  }

  pagesHtml += renderExamTariffPage();
  pagesHtml += renderFinalReferencePage();

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Mao’s China, 1945–76 — Master Knowledge Retrieval Companion (1HI0/32)</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;800;900&display=swap');
    * { box-sizing: border-box; }
    @page { size: A4 portrait; margin: 0; }
    body { margin: 0; padding: 0; background: #cbd5e1; font-family: 'Inter', sans-serif; color: #0f172a; }
    .a4-page {
      width: 210mm;
      height: 297mm;
      margin: 0 auto 10px auto;
      background: #ffffff;
      padding: 8mm 10.5mm 7mm 10.5mm;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .a4-page:last-of-type {
      page-break-after: avoid !important;
      break-after: avoid !important;
      margin-bottom: 0;
    }
    @media print {
      body { background: #ffffff; }
      .a4-page { margin: 0; box-shadow: none; }
    }

    .cover-top-banner { background: #7f1d1d; color: #ffffff; font-size: 7.4pt; font-weight: 800; letter-spacing: 0.7px; text-transform: uppercase; padding: 4px 10px; border-radius: 3px; text-align: center; margin-bottom: 6px; flex-shrink: 0; }
    .cover-title { font-family: 'Playfair Display', Georgia, serif; font-size: 20pt; font-weight: 900; color: #0f172a; text-align: center; margin: 0 0 2px 0; line-height: 1.08; flex-shrink: 0; }
    .cover-subtitle { font-size: 8.2pt; font-weight: 700; color: #7f1d1d; text-align: center; margin-bottom: 7px; flex-shrink: 0; }
    .cover-hero-container { height: 52mm; border: 1.5px solid #0f284e; border-radius: 4px; overflow: hidden; margin-bottom: 7px; flex-shrink: 0; background: #0f172a; }
    .cover-hero-img { width: 100%; height: 100%; object-fit: cover; object-position: center 15%; display: block; }
    .student-id-grid { display: grid; grid-template-columns: 1.5fr 1fr 1fr; gap: 10px; background: #f8fafc; border: 1.2px solid #cbd5e1; border-radius: 4px; padding: 5px 10px; margin-bottom: 7px; flex-shrink: 0; }
    .id-field { display: flex; align-items: flex-end; gap: 5px; font-size: 7.6pt; font-weight: 800; color: #0f284e; }
    .id-field .line { flex: 1; border-bottom: 1.2px solid #0f172a; height: 13px; }
    .tracking-table-container { flex: 1; min-height: 0; display: flex; flex-direction: column; }
    .cover-table-title { display: flex; justify-content: space-between; align-items: center; font-size: 7.3pt; font-weight: 800; color: #0f284e; text-transform: uppercase; margin-bottom: 3px; flex-shrink: 0; }
    .cover-tier-badge { font-size: 6.7pt; text-transform: none; color: #334155; }
    .tracking-table { width: 100%; border-collapse: collapse; font-size: 7.2pt; flex: 1; }
    .tracking-table th { background: #0f284e; color: #ffffff; padding: 3.5px 5px; font-size: 6.8pt; text-align: left; text-transform: uppercase; border: 1px solid #0f284e; }
    .tracking-table td { border: 1px solid #cbd5e1; padding: 2.5px 5px; vertical-align: middle; line-height: 1.18; }
    .tracking-table tr:nth-child(even) td { background: #f8fafc; }
    .score-cell { text-align: right; color: #64748b; font-weight: 700; }
    .pg-tag { color: #64748b; font-size: 6.4pt; font-weight: 600; }

    .page-header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #7f1d1d; padding-bottom: 4px; margin-bottom: 5px; flex-shrink: 0; gap: 8px; }
    .header-left { flex: 1; min-width: 0; }
    .spec-pill { display: inline-block; background: #7f1d1d; color: #ffffff; font-size: 6.3pt; font-weight: 800; letter-spacing: 0.45px; padding: 1.5px 6px; border-radius: 2px; text-transform: uppercase; margin-bottom: 2px; }
    .lesson-header-title { font-family: 'Playfair Display', Georgia, serif; font-size: 11.4pt; font-weight: 900; color: #0f172a; margin: 0 0 1px 0; line-height: 1.12; }
    .lesson-enquiry-subtitle { font-size: 7.2pt; font-weight: 600; color: #475569; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tier-legend { display: flex; align-items: center; gap: 4px; font-size: 6.6pt; font-weight: 700; color: #334155; background: #f8fafc; border: 1px solid #cbd5e1; padding: 2.5px 6px; border-radius: 3px; white-space: nowrap; }
    .tier-legend-item { display: inline-flex; align-items: center; gap: 3px; }
    .tier-sep { color: #94a3b8; font-size: 6pt; }
    .questions-body { flex: 1; display: flex; flex-direction: column; justify-content: space-between; margin: 3px 0 5px 0; min-height: 0; }
    .q-block { display: flex; flex-direction: column; margin-bottom: 2px; }
    .q-stem { display: flex; align-items: baseline; gap: 5px; font-size: 8.85pt; font-weight: 700; color: #0f172a; line-height: 1.18; margin-bottom: 2px; }
    .q-num-box { display: inline-flex; align-items: center; gap: 3px; min-width: 34px; flex-shrink: 0; }
    .q-num { color: #7f1d1d; font-weight: 900; font-size: 8.85pt; }
    .q-pips { display: inline-flex; align-items: center; line-height: 1; }
    .pip-badge { font-size: 6.1pt; line-height: 1; letter-spacing: -0.5px; font-weight: 900; }
    .pip-t1 { color: #047857; }
    .pip-t2 { color: #b45309; }
    .pip-t3 { color: #b91c1c; }
    .q-text { flex: 1; }
    .q-lines { display: flex; flex-direction: column; gap: 5px; padding-left: 34px; }
    .write-line { display: flex; align-items: flex-end; height: 21px; }
    .line-label { font-size: 7.0pt; font-weight: 700; color: #64748b; text-transform: uppercase; margin-right: 6px; white-space: nowrap; padding-bottom: 1px; }
    .rule-line { flex: 1; border-bottom: 1.1px solid #94a3b8; height: 100%; }
    .full-rule { width: 100%; }

    .kt-guide-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 7px; flex-shrink: 0; }
    .kt-guide-pill { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 3px solid #7f1d1d; padding: 4px 8px; border-radius: 3px; display: flex; justify-content: space-between; align-items: center; font-size: 7.0pt; }
    .kt-guide-pill strong { color: #0f284e; }
    .kt-guide-pill span { color: #64748b; font-weight: 700; font-size: 6.6pt; }
    .chrono-grid { flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 5px; margin-bottom: 7px; min-height: 0; }
    .chrono-card { display: flex; align-items: stretch; border: 1px solid #cbd5e1; border-radius: 4px; overflow: hidden; background: #ffffff; }
    .chrono-badge { background: #0f284e; color: #ffffff; font-size: 7.2pt; font-weight: 800; padding: 5px 8px; width: 118px; flex-shrink: 0; display: flex; align-items: center; }
    .chrono-body { padding: 4px 9px; flex: 1; }
    .chrono-title { font-size: 8.2pt; font-weight: 800; color: #7f1d1d; margin-bottom: 1px; }
    .chrono-desc { font-size: 7.2pt; color: #334155; line-height: 1.25; }
    .how-to-box { background: #fef2f2; border: 1px solid #fecaca; border-left: 3.5px solid #991b1b; padding: 6px 10px; border-radius: 3px; font-size: 7.4pt; line-height: 1.35; color: #1e293b; flex-shrink: 0; margin-bottom: 4px; }

    .marking-bank-page { padding: 8mm 10.5mm 7mm 10.5mm; }
    .mb-header { border-bottom: 2px solid #047857; margin-bottom: 6px; }
    .mb-pill { background: #047857; }
    .mb-title { font-size: 11.2pt; color: #065f46; }
    .mb-sub { color: #047857; }
    .marking-badge { display: flex; align-items: center; gap: 5px; background: #ecfdf5; border: 1.5px solid #10b981; padding: 4px 8px; border-radius: 4px; }
    .mb-icon { color: #047857; font-weight: 900; font-size: 11pt; }
    .mb-badge-text { font-size: 6.9pt; font-weight: 800; color: #065f46; text-transform: uppercase; }
    .marking-body { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 7px; margin-bottom: 4px; min-height: 0; }
    .mb-lesson-card { background: #f8fafc; border: 1.1px solid #cbd5e1; border-top: 2.5px solid #047857; border-radius: 4px; padding: 5.5px 7.5px; display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
    .mb-lesson-header { display: flex; align-items: center; gap: 5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; margin-bottom: 3px; flex-shrink: 0; }
    .mb-kt-badge { background: #065f46; color: #ffffff; font-size: 5.9pt; font-weight: 800; padding: 1px 5px; border-radius: 2px; text-transform: uppercase; flex-shrink: 0; }
    .mb-lesson-title { font-size: 6.9pt; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mb-items-grid { display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 1.5px; min-height: 0; }
    .mb-item { font-size: 6.35pt; line-height: 1.18; color: #334155; padding: 0.5px 0; }
    .mb-qnum { font-weight: 800; color: #047857; margin-right: 2px; }
    .mb-pip { margin-right: 2px; display: inline-flex; align-items: center; vertical-align: middle; }
    .mb-pip .pip-badge { font-size: 5.3pt; }
    .mb-ans { color: #0f172a; font-weight: 800; font-size: 6.45pt; }
    .mb-exp { color: #475569; margin-left: 2px; font-size: 6.0pt; }

    .tariff-grid { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin: 4px 0 6px 0; min-height: 0; align-content: stretch; }
    .tariff-card { border: 1.2px solid #cbd5e1; border-top: 3px solid #0f284e; border-radius: 4px; padding: 9px 11px; background: #ffffff; display: flex; flex-direction: column; }
    .tariff-card.tc-full { grid-column: 1 / -1; border-top-color: #7f1d1d; background: #fef2f2; }
    .tc-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
    .tc-q { font-weight: 900; font-size: 9.2pt; color: #0f284e; }
    .tc-m { font-size: 7.4pt; font-weight: 800; background: #0f284e; color: #ffffff; padding: 2px 6px; border-radius: 2px; }
    .tc-stem { font-family: "Georgia", serif; font-style: italic; font-weight: 700; font-size: 8.4pt; color: #7f1d1d; margin-bottom: 6px; }
    .tc-body { font-size: 8.1pt; line-height: 1.44; color: #1e293b; margin: 0; }

    .ref-cols { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 4px 0 8px 0; min-height: 0; }
    .ref-panel { border: 1.2px solid #cbd5e1; border-radius: 4px; overflow: hidden; display: flex; flex-direction: column; background: #ffffff; }
    .ref-panel-head { background: #0f284e; color: #ffffff; font-size: 8.0pt; font-weight: 800; text-transform: uppercase; padding: 5px 10px; letter-spacing: 0.4px; }
    .ref-list { padding: 7px 10px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 4px; }
    .ref-row { font-size: 7.5pt; line-height: 1.3; color: #1e293b; border-bottom: 1px dashed #e2e8f0; padding-bottom: 3.5px; }
    .ref-row:last-child { border-bottom: none; padding-bottom: 0; }
    .ref-row strong { color: #7f1d1d; }
    .back-reflection-box { border: 1.5px solid #0f284e; border-radius: 4px; padding: 8px 12px; background: #f8fafc; margin-bottom: 6px; flex-shrink: 0; }
    .brb-title { font-size: 8.0pt; font-weight: 900; color: #0f284e; text-transform: uppercase; margin-bottom: 5px; }
    .brb-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px 10px; font-size: 7.2pt; font-weight: 700; color: #334155; }

    .page-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #cbd5e1; padding-top: 3px; font-size: 6.7pt; color: #64748b; font-weight: 600; flex-shrink: 0; margin-top: auto; }
  </style>
</head>
<body>
  <div class="a4-page page-container cover-page" id="page-1">
    <div class="cover-top-banner" data-department-name="The History Department">
      <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB
    </div>
    <h1 class="cover-title">Mao’s China, 1945–76</h1>
    <div class="cover-subtitle">Pearson Edexcel GCSE (9–1) History Paper 3 Option 32 (1HI0/32) &bull; Master Knowledge Retrieval Companion</div>
    ${coverImg ? `<div class="cover-hero-container"><img src="${coverImg}" class="cover-hero-img archival-image" alt="Chairman Mao proclaiming the People’s Republic of China atop Tiananmen in 1949"></div>` : ''}
    <div class="student-id-grid">
      <div class="id-field"><span>Pupil Name:</span><span class="line"></span></div>
      <div class="id-field"><span>Class / Set:</span><span class="line"></span></div>
      <div class="id-field"><span>Teacher:</span><span class="line"></span></div>
    </div>
    <div class="tracking-table-container">
      <div class="cover-table-title">
        <span>Formative Assessment Tracking Ledger (16 Enquiries &bull; 128 Tiered Questions)</span>
        <span class="cover-tier-badge">Cognitive Progression: <strong style="color:#047857;">&#9658; Tier 1 Core</strong> &bull; <strong style="color:#b45309;">&#9658;&#9658; Tier 2 Causal</strong> &bull; <strong style="color:#b91c1c;">&#9658;&#9658;&#9658; Tier 3 Synoptic</strong></span>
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
    <footer class="page-footer">
      <div class="footer-left">The History Revision Hub &bull; Edexcel GCSE Option 32 (1HI0/32) Retrieval Companion</div>
      <div class="footer-right">Page 1 of ${EXPECTED_PAGES}</div>
    </footer>
  </div>
  ${pagesHtml}
</body>
</html>`;

  const pubHtmlPath = path.join(ROOT, 'public', 'units', 'maos_china', 'retrieval_companion.html');
  const unitHtmlPath = path.join(ROOT, 'units', 'maos_china', 'retrieval_companion.html');
  fs.mkdirSync(path.dirname(pubHtmlPath), { recursive: true });
  fs.mkdirSync(path.dirname(unitHtmlPath), { recursive: true });
  fs.writeFileSync(pubHtmlPath, fullHtml, 'utf8');
  fs.writeFileSync(unitHtmlPath, fullHtml, 'utf8');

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

  const outPdf = path.join(ROOT, 'public', 'pdfs', 'maos_china_retrieval_companion.pdf');
  const subPdf = path.join(ROOT, 'public', 'pdfs', 'maos_china', 'maos_china_retrieval_companion.pdf');
  fs.mkdirSync(path.dirname(subPdf), { recursive: true });

  try {
    const page = await browser.newPage();
    await page.goto('file:///' + pubHtmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    const pdfBuf = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      timeout: 120000,
    });
    await page.close();

    const tmp = `${outPdf}.tmp.${process.pid}`;
    fs.writeFileSync(tmp, pdfBuf);
    try { fs.unlinkSync(outPdf); } catch (_) {}
    fs.renameSync(tmp, outPdf);

    const parsed = await pdfParse(fs.readFileSync(outPdf));
    if (parsed.numpages !== EXPECTED_PAGES) {
      throw new Error(`❌ Retrieval Companion Skia spillover detected: expected ${EXPECTED_PAGES}, got ${parsed.numpages}`);
    }
    fs.copyFileSync(outPdf, subPdf);
    const miB = fs.statSync(outPdf).size / (1024 * 1024);
    console.log(`✅ Compiled Retrieval Companion: exact ${parsed.numpages}/${EXPECTED_PAGES} pages (${miB.toFixed(2)} MiB)`);
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  generate().catch((err) => {
    console.error('❌ Fatal error in Mao’s China Retrieval Companion:', err);
    process.exit(1);
  });
}

module.exports = { generate };
