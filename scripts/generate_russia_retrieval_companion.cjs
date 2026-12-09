// ── Gen-2 guard ─────────────────────────────────────────────────────────────
// Retired: every Master Knowledge Retrieval Companion is now built by the unified
// Gen-2 engine (scripts/lib/retrieval_companion_engine.cjs). Running this legacy
// builder would overwrite the Gen-2 PDF with an outdated edition.
if (require.main === module && !process.env.ALLOW_LEGACY_COMPANION) {
  console.error('⛔ Retired legacy companion builder. Run: node scripts/generate_retrieval_companion.cjs <unit> (or --all)');
  process.exit(1);
}

/**
 * scripts/generate_russia_retrieval_companion.cjs
 *
 * Compiles the 24-Page Master Knowledge Retrieval Companion ("Quiz Pack") for
 * Pearson Edexcel GCSE (9–1) History Paper 3 Option 30:
 * Russia and the Soviet Union, 1917–41 (`russia_soviet_union`).
 *
 * Architecture (Exact 24 Pages = 6 Folded A3 Print Sheets, Zero Skia Spillover):
 *  - Page  1     : Cover, Student ID Strip & 16-Enquiry Formative Tracking Ledger
 *  - Page  2     : 1917–41 Master Chronology Overview & Tier Guide
 *  - Pages 3–18  : 16 Lesson Retrieval Question Pages (8 Tiered Qs each = 128 Qs total)
 *  - Pages 19–22 : 4 Self-Marking Knowledge Bank Pages (KT1–KT4 Answer Grids)
 *  - Page  23    : Paper 3 Exam Technique & Question Tariffs Reference
 *  - Page  24    : Key Individuals & Core Terminology Quick-Reference Back Page
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const QRCode = require('qrcode');

const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'data', 'russia_soviet_union.json');
const OUT_HTML = path.join(ROOT, 'public', 'units', 'russia_soviet_union', 'retrieval_companion.html');
const MIRROR_HTML = path.join(ROOT, 'units', 'russia_soviet_union', 'retrieval_companion.html');
const OUT_PDF = path.join(ROOT, 'public', 'pdfs', 'russia_soviet_union_retrieval_companion.pdf');
const EXPECTED_PAGES = 24;

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBase64Image(relPath) {
  const clean = String(relPath || '').replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', clean);
  if (!fs.existsSync(full)) return '';
  const ext = path.extname(full).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
}

function generateQrSvg(url) {
  let svg = '';
  QRCode.toString(
    url,
    { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0f172a', light: '#ffffff' } },
    (err, str) => {
      if (err) throw err;
      svg = str;
    },
  );
  return svg.replace('<svg ', '<svg style="width:100%;height:100%;display:block;" ');
}

function truncateClean(str, maxLen) {
  const s = String(str || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut) + '…';
}

function getPipBadge(qIndex) {
  if (qIndex < 3) return '<span class="pip-badge pip-t1" title="Tier 1: Core Recall">&#9658;</span>';
  if (qIndex < 6) return '<span class="pip-badge pip-t2" title="Tier 2: Mechanism &amp; Causation">&#9658;&#9658;</span>';
  return '<span class="pip-badge pip-t3" title="Tier 3: Synoptic Analysis">&#9658;&#9658;&#9658;</span>';
}

function loadRussiaLessons(unitData) {
  return (unitData.lessons || []).map((lesson, idx) => {
    const num = idx + 1;
    const ktNum = Math.floor(idx / 4) + 1;
    const ktLabel = `KT${ktNum} · Enquiry ${num}`;
    const rawQuiz = Array.isArray(lesson.quiz) ? lesson.quiz : [];
    // Pick 8 well-spaced questions across the 20-question bank
    const picked = [];
    const step = Math.max(1, Math.floor(rawQuiz.length / 8));
    for (let i = 0; i < rawQuiz.length && picked.length < 8; i += step) {
      picked.push(rawQuiz[i]);
    }
    let j = 1;
    while (picked.length < 8 && j < rawQuiz.length) {
      if (!picked.includes(rawQuiz[j])) picked.push(rawQuiz[j]);
      j++;
    }

    const cleanTitle = String(lesson.title || '')
      .replace(/^(?:Key\s*Topic|KT)\s*\d+(?:\.\d+)?\s*:?\s*/i, '')
      .trim();

    return {
      lessonId: lesson.id,
      lessonNum: num,
      ktNum,
      kt: ktLabel,
      title: cleanTitle,
      enquiry: lesson.enquiry || lesson.enquiry_question || '',
      questions: picked.slice(0, 8).map((q) => ({
        q: truncateClean(q.question || q.q, 145),
        a: truncateClean(q.answer || q.a, 82),
        exp: truncateClean(q.explanation || '', 105),
      })),
    };
  });
}

function renderChronologyPage(lessons) {
  const milestones = [
    { d: '1914–Feb 1917', t: 'WWI Collapse & February Revolution', txt: '5m+ war casualties, 300% inflation & Petrograd bread strikes end 304 years of Romanov autocracy (Abdication 2 Mar).' },
    { d: 'Mar–Oct 1917', t: 'Dual Control, Kornilov & October Coup', txt: 'War exhaustion & land delays wreck Provisional Government; Lenin’s April Theses & Trotsky’s MRC seize Petrograd (25 Oct).' },
    { d: 'Jan–Mar 1918', t: 'Constituent Assembly & Brest-Litovsk', txt: 'Bolsheviks dissolve elected Assembly after 13 hours; Treaty of Brest-Litovsk surrenders 34% of European population for peace.' },
    { d: '1918–1921', t: 'Civil War, Red Terror & War Communism', txt: 'Trotsky’s 5m Red Army defeats divided Whites while Cheka Red Terror and armed grain requisitioning spark the 1921 Volga famine.' },
    { d: 'Mar 1921–1924', t: 'Kronstadt Mutiny, NEP & Lenin’s Death', txt: 'Baltic sailors’ mutiny forces Lenin’s NEP tax-in-kind retreat alongside the Ban on Factions and 1922 creation of the USSR.' },
    { d: '1924–1929', t: 'Stalin’s Power Struggle Against Politburo Rivals', txt: 'General Secretary patronage and Socialism in One Country isolate Trotsky, Zinoviev, Kamenev, and Bukharin by Dec 1929.' },
    { d: '1929–1933', t: 'Forced Collectivisation, Kulaks & Famine', txt: '25,000ers enforce kolkhozy and dekulakisation; livestock slaughter, Law of Five Ears & grain exports trigger Ukrainian famine.' },
    { d: '1928–1940', t: 'Gosplan’s Three Five-Year Plans', txt: 'Magnitogorsk steel, Dnieproges hydro, Stakhanovite norms & 1940 labour decrees turn USSR into an industrial-military powerhouse.' },
    { d: '1934–1938', t: 'Kirov Murder, Show Trials & Yezhovschina', txt: 'Kirov’s Dec 1934 assassination unlocks 1936–38 Moscow Show Trials, Red Army commander purge & NKVD Order 00447 Gulag quotas.' },
    { d: '1932–1941', t: 'Censorship, Stalin Cult, Women & Minorities', txt: 'Glavlit censorship, Komsomol & Short Course build Stalin’s Cult while 1936 Family Code & 1937 Korean deportations reshape society.' },
  ];

  const rowsHtml = milestones
    .map(
      (m, i) => `
      <div class="chrono-card">
        <div class="chrono-badge">${i + 1}. ${esc(m.d)}</div>
        <div class="chrono-body">
          <div class="chrono-title">${esc(m.t)}</div>
          <div class="chrono-desc">${esc(m.txt)}</div>
        </div>
      </div>`,
    )
    .join('');

  const ktSummary = [
    { kt: 'KT1: The Revolutions of 1917', pages: 'pp. 3–6 &bull; Marking Bank p. 19' },
    { kt: 'KT2: The Bolsheviks in Power, 1917–24', pages: 'pp. 7–10 &bull; Marking Bank p. 20' },
    { kt: 'KT3: Stalin’s Rise & Dictatorship, 1924–41', pages: 'pp. 11–14 &bull; Marking Bank p. 21' },
    { kt: 'KT4: Economic & Social Changes, 1924–41', pages: 'pp. 15–18 &bull; Marking Bank p. 22' },
  ]
    .map(
      (k) => `<div class="kt-guide-pill"><strong>${esc(k.kt)}</strong><span>${k.pages}</span></div>`,
    )
    .join('');

  return `
    <div class="a4-page page-container" id="page-2">
      <div class="page-header">
        <div class="header-left">
          <div class="spec-pill">ADVANCE ORGANISER &bull; 1917–1941 CHRONOLOGICAL SPINE</div>
          <h2 class="lesson-header-title">How Russia Transformed Across 1917–1941</h2>
          <div class="lesson-enquiry-subtitle">Use this 10-stage timeline and 3-tier question protocol before attempting weekly retrieval tests.</div>
        </div>
      </div>

      <div class="kt-guide-grid">${ktSummary}</div>

      <div class="chrono-grid">${rowsHtml}</div>

      <div class="how-to-box">
        <strong>Three-Tier Retrieval Protocol:</strong>
        <span><strong style="color:#047857;">&#9658; Tier 1 (Q1–3)</strong> Core dates, decrees &amp; names</span> &bull;
        <span><strong style="color:#b45309;">&#9658;&#9658; Tier 2 (Q4–6)</strong> Causal mechanisms &amp; impacts</span> &bull;
        <span><strong style="color:#b91c1c;">&#9658;&#9658;&#9658; Tier 3 (Q7–8)</strong> Grade 8–9 synoptic comparison</span>.
        Self-mark using Pages 19–22 in green pen and record both attempts on Page 1.
      </div>

      <footer class="page-footer">
        <div class="footer-left">Russia and the Soviet Union, 1917–41 (Edexcel 1HI0/30) &bull; Chronological Advance Organiser</div>
        <div class="footer-right">Page 2 of ${EXPECTED_PAGES}</div>
      </footer>
    </div>`;
}

function renderLessonQuestionPage(lesson, pageNum) {
  const qrUrl = `https://historyrevisionhub.co.uk/?view=lessons&unit=russia_soviet_union&lesson=${encodeURIComponent(lesson.lessonId)}`;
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
          <div class="spec-pill">${esc(lesson.kt)} &bull; EDEXCEL GCSE PAPER 3 (1HI0/30)</div>
          <h2 class="lesson-header-title">${lesson.lessonNum}. ${esc(lesson.title)}</h2>
          <div class="lesson-enquiry-subtitle">${esc(lesson.enquiry)}</div>
          <div class="tier-legend-strip">
            <span class="tier-legend-item"><span class="pip-badge pip-t1">&#9658;</span> <strong>Tier 1 (Q1–3):</strong> Core Recall</span>
            <span class="tier-sep">&bull;</span>
            <span class="tier-legend-item"><span class="pip-badge pip-t2">&#9658;&#9658;</span> <strong>Tier 2 (Q4–6):</strong> Causal Mechanism</span>
            <span class="tier-sep">&bull;</span>
            <span class="tier-legend-item"><span class="pip-badge pip-t3">&#9658;&#9658;&#9658;</span> <strong>Tier 3 (Q7–8):</strong> Synoptic Grade 8–9</span>
          </div>
        </div>
        <div class="header-right">
          <div class="qr-container">
            ${qrSvg}
            <span class="qr-caption">Scan for Quiz</span>
          </div>
          <div class="score-badge">
            <span class="score-label">Score</span>
            <span class="score-val">/ 8</span>
          </div>
        </div>
      </div>

      <div class="questions-body">${questionsHtml}</div>

      <footer class="page-footer">
        <div class="footer-left">Russia and the Soviet Union, 1917–41 (1HI0/30) &bull; Key Topic ${lesson.ktNum} Retrieval</div>
        <div class="footer-right">Page ${pageNum} of ${EXPECTED_PAGES}</div>
      </footer>
    </div>`;
}

function renderMarkingBankPage(ktNum, partTitle, lessons, pageNum) {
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
          <span class="mb-kt-badge">Enquiry ${lesson.lessonNum}</span>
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
          <div class="spec-pill mb-pill">KEY TOPIC ${ktNum} MARKING BANK &bull; AO1 SELF-CHECK KEY</div>
          <h2 class="lesson-header-title mb-title">Marking Bank: ${esc(partTitle)}</h2>
          <div class="lesson-enquiry-subtitle mb-sub">Edexcel GCSE (9–1) History Option 30 (1HI0/30) Verified Core Knowledge &amp; Explanations</div>
        </div>
        <div class="header-right">
          <div class="marking-badge">
            <span class="mb-icon">&#10003;</span>
            <span class="mb-badge-text">KT${ktNum} Answer Key</span>
          </div>
        </div>
      </div>

      <div class="marking-body">${lessonsHtml}</div>

      <footer class="page-footer">
        <div class="footer-left">Russia and the Soviet Union, 1917–41 (1HI0/30) &bull; Key Topic ${ktNum} Self-Marking Key</div>
        <div class="footer-right">Page ${pageNum} of ${EXPECTED_PAGES}</div>
      </footer>
    </div>`;
}

function renderExamTariffPage() {
  return `
    <div class="a4-page page-container" id="page-23">
      <div class="page-header">
        <div class="header-left">
          <div class="spec-pill">PEARSON EDEXCEL PAPER 3 (1HI0/30) &bull; EXAM TECHNIQUE GUIDE</div>
          <h2 class="lesson-header-title">Paper 3 Question Tariffs &amp; Mark-Scheme Strategy</h2>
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
          <p class="tc-body"><strong>Method:</strong> (1) <strong>Brief Introduction:</strong> Define your criteria for judgement and preview both historical views. (2) <strong>Case For Stated Interpretation:</strong> Quote its core claim and test its strength using precise, dated own knowledge. (3) <strong>Counter-Argument / Alternative Interpretation:</strong> Quote the second historian’s thesis and verify its evidence with own knowledge. (4) <strong>Sustained Verdict:</strong> Weigh both arguments directly against your criteria—explaining why one view carries greater overall weight—and deploy specialist Soviet terms accurately to earn all 4 SPaG marks.</p>
        </div>
      </div>

      <footer class="page-footer">
        <div class="footer-left">Russia and the Soviet Union, 1917–41 (1HI0/30) &bull; Paper 3 Exam Technique Reference</div>
        <div class="footer-right">Page 23 of ${EXPECTED_PAGES}</div>
      </footer>
    </div>`;
}

function renderFinalReferencePage() {
  const people = [
    ['Nicholas II &amp; Alexandra', 'Abdicated 2 Mar 1917 at Pskov; Mogilev command &amp; Rasputin eroded loyalty.'],
    ['Alexander Kerensky', 'Provisional leader; backed failed June Offensive &amp; armed 40k Red Guards vs Kornilov.'],
    ['Vladimir Lenin', 'April Theses, October coup, Brest-Litovsk, War Communism &amp; 1921 NEP retreat.'],
    ['Leon Trotsky', 'MRC October organiser &amp; 5m Red Army founder; expelled by Stalin in 1927/29.'],
    ['Joseph Stalin', 'General Secretary who defeated Politburo rivals, drove Five-Year Plans &amp; Great Terror.'],
    ['Nikolai Bukharin', 'Right Opposition NEP defender defeated in 1928–29; executed in 1938 Show Trial.'],
    ['Sergei Kirov &amp; Yezhov', 'Kirov’s Dec 1934 murder unlocked Terror; NKVD chief Yezhov oversaw Order 00447.'],
    ['Alexandra Kollontai', 'Zhenotdel pioneer behind 1920s family equality &amp; divorce laws reversed in 1936.'],
  ]
    .map(([n, d]) => `<div class="ref-row"><strong>${n}:</strong> ${d}</div>`)
    .join('');

  const glossary = [
    ['Dual Control', 'Shared, unstable standoff between Provisional Government &amp; Petrograd Soviet (1917).'],
    ['Sovnarkom &amp; Cheka', 'Bolshevik cabinet and Dec 1917 secret police enforcing Red Terror.'],
    ['Prodrazverstka', 'Armed grain requisitioning under War Communism feeding cities &amp; Red Army.'],
    ['NEP (1921)', 'Tax-in-kind market retreat allowing Nepmen traders while keeping state heavy industry.'],
    ['Socialism in One Country', 'Stalin’s doctrine prioritizing Soviet industrialisation over Trotsky’s world revolution.'],
    ['Gulag &amp; Show Trials', 'Coerced 1936–38 trials &amp; Arctic forced-labour camps extracting gold, coal, and canals.'],
    ['Glavlit &amp; Short Course', 'Pre-publication censor board and 1938 rewritten textbook centralising Stalin’s Cult.'],
    ['Dekulakisation &amp; MTS', 'Liquidation of richer peasants into kolkhozy controlled by Machine Tractor Stations.'],
    ['Stakhanovites', 'Record-breaking shock-workers used to push factory norms sharply upward after 1935.'],
    ['1936 Family Code', 'Conservative law banning abortion, taxing divorce, and tightening women’s double burden.'],
  ]
    .map(([t, d]) => `<div class="ref-row"><strong>${t}:</strong> ${d}</div>`)
    .join('');

  return `
    <div class="a4-page page-container" id="page-24">
      <div class="page-header">
        <div class="header-left">
          <div class="spec-pill">FINAL REVISION SUMMARY &bull; KEY INDIVIDUALS &amp; SPECIFICATION GLOSSARY</div>
          <h2 class="lesson-header-title">Essential Historical Actors &amp; Tier-3 Terminology</h2>
          <div class="lesson-enquiry-subtitle">High-Yield Checklist for Paper 3 AO1 Knowledge &amp; Q3(d) SPaG Marks (1917–1941)</div>
        </div>
      </div>

      <div class="ref-cols">
        <div class="ref-panel">
          <div class="ref-panel-head">Core Key Individuals (1917–41)</div>
          <div class="ref-list">${people}</div>
        </div>
        <div class="ref-panel">
          <div class="ref-panel-head">Essential Soviet Concepts &amp; Institutions</div>
          <div class="ref-list">${glossary}</div>
        </div>
      </div>

      <div class="back-reflection-box">
        <div class="brb-title">Final Exam Readiness Checklist (Self-Audit Before Assessment)</div>
        <div class="brb-grid">
          <span>[ &nbsp; ] All 16 Enquiry Scores Logged (p. 1)</span>
          <span>[ &nbsp; ] KT1–KT4 Marking Bank Gaps Reviewed</span>
          <span>[ &nbsp; ] Can Contrast Trotsky vs Stalin (1924–29)</span>
          <span>[ &nbsp; ] Can Apply COPE Triangle on Q3(a) Sources</span>
          <span>[ &nbsp; ] Can Cite Exact Statistics for Five-Year Plans</span>
          <span>[ &nbsp; ] All 1917–41 Boundary Dates Checked (No Post-1941)</span>
        </div>
      </div>

      <footer class="page-footer">
        <div class="footer-left">The History Revision Hub &bull; Russia and the Soviet Union, 1917–41 (Pearson Edexcel 1HI0/30)</div>
        <div class="footer-right">Page 24 of ${EXPECTED_PAGES}</div>
      </footer>
    </div>`;
}

function generateHtml(lessons) {
  const coverImg = getBase64Image('/images/russia_soviet_union/cover_kt1_1917_revolution.jpg');

  const trackingRows = lessons
    .map(
      (l) => `
    <tr>
      <td class="tb-hw"></td>
      <td class="tb-title"><strong>KT${l.ktNum}.${l.lessonNum}:</strong> ${esc(truncateClean(l.title, 62))}</td>
      <td class="tb-box">/ 8</td>
      <td class="tb-box">/ 8</td>
      <td class="tb-box tb-parent"></td>
      <td class="tb-box tb-teacher"></td>
    </tr>`,
    )
    .join('');

  const chronoPage = renderChronologyPage(lessons);
  const questionPages = lessons.map((l, idx) => renderLessonQuestionPage(l, idx + 3)).join('\n');
  const mb1 = renderMarkingBankPage(1, 'KT1: The Revolutions of 1917', lessons.slice(0, 4), 19);
  const mb2 = renderMarkingBankPage(2, 'KT2: The Bolsheviks in Power (1917–24)', lessons.slice(4, 8), 20);
  const mb3 = renderMarkingBankPage(3, 'KT3: Stalin’s Rise & Dictatorship (1924–41)', lessons.slice(8, 12), 21);
  const mb4 = renderMarkingBankPage(4, 'KT4: Economic & Social Changes (1924–41)', lessons.slice(12, 16), 22);
  const p23 = renderExamTariffPage();
  const p24 = renderFinalReferencePage();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Russia and the Soviet Union, 1917–41 (1HI0/30) — Master Knowledge Retrieval Companion</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a; background: #ffffff;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    .a4-page {
      width: 210mm; height: 296.4mm; max-height: 296.4mm;
      margin: 0 auto 14px auto; background: #ffffff;
      padding: 10.5mm 13.5mm 9mm 13.5mm; position: relative;
      display: flex; flex-direction: column; justify-content: space-between;
      overflow: hidden; page-break-after: always; break-after: page;
    }
    .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    .q-block, .ans-card, .mb-lesson-card, .tariff-card, .chrono-card { page-break-inside: avoid; break-inside: avoid; }
    @media print {
      html, body { background: #ffffff !important; margin: 0 !important; padding: 0 !important; }
      .a4-page { margin: 0 !important; }
      .a4-page:last-of-type { page-break-after: avoid !important; break-after: avoid !important; }
    }

    .cover-page { padding: 10mm 14mm 8.5mm 14mm; text-align: center; }
    .cover-top-banner { background: #7f1d1d; color: #ffffff; padding: 5px 12px; font-size: 7.8pt; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase; border-radius: 4px; margin-bottom: 5px; }
    .school-brand-target { color: #fef2f2; }
    .cover-title { font-size: 17.5pt; font-weight: 900; color: #0f284e; margin: 2px 0; line-height: 1.12; font-family: "Georgia", serif; }
    .cover-subtitle { font-size: 8.6pt; font-weight: 700; color: #7f1d1d; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; }
    .cover-hero-container { margin: 2px auto 5px auto; max-height: 36mm; display: flex; justify-content: center; align-items: center; }
    .cover-hero-img { max-height: 36mm; max-width: 85%; object-fit: contain; border-radius: 4px; border: 1.5px solid #cbd5e1; }
    .student-id-grid { display: grid; grid-template-columns: 2fr 1.4fr 1fr; gap: 10px; background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 5px; padding: 5.5px 12px; margin: 3px 0 6px 0; font-size: 8.5pt; text-align: left; }
    .id-field { display: flex; align-items: center; gap: 5px; font-weight: 700; color: #334155; }
    .id-field span.line { flex: 1; border-bottom: 1.4px solid #0f172a; min-height: 12px; }
    .tracking-table-container { flex: 1; display: flex; flex-direction: column; margin-bottom: 4px; min-height: 0; }
    .cover-table-title { font-size: 7.4pt; font-weight: 800; color: #0f284e; text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 3px; text-align: left; display: flex; justify-content: space-between; align-items: center; }
    .cover-tier-badge { font-size: 7.0pt; font-weight: 700; color: #475569; text-transform: none; }
    .tracking-table { width: 100%; height: 100%; flex: 1; border-collapse: collapse; font-size: 6.9pt; }
    .tracking-table thead tr { height: 20px; }
    .tracking-table th { background: #0f284e; color: #ffffff; padding: 2.5px 4px; font-weight: 800; text-transform: uppercase; font-size: 6.8pt; border: 1px solid #0f284e; text-align: center; }
    .tracking-table tbody tr { height: calc((100% - 20px) / 16); }
    .tracking-table tbody tr:nth-child(even) { background: #f8fafc; }
    .tracking-table td { border: 1px solid #cbd5e1; padding: 1.5px 5px; vertical-align: middle; color: #1e293b; }
    .tb-hw { text-align: center; width: 48px; }
    .tb-title { text-align: left; }
    .tb-box { text-align: center; width: 38px; font-weight: 700; }
    .tb-parent { width: 64px; }
    .tb-teacher { width: 48px; }

    .page-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f284e; padding-bottom: 4px; margin-bottom: 5px; flex-shrink: 0; }
    .spec-pill { display: inline-block; background: #7f1d1d; color: #ffffff; font-size: 6.5pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.7px; padding: 1.5px 7px; border-radius: 2.5px; margin-bottom: 2px; }
    .lesson-header-title { font-size: 11.0pt; font-weight: 900; color: #0f172a; margin: 1px 0; font-family: "Georgia", serif; line-height: 1.14; }
    .lesson-enquiry-subtitle { font-size: 7.5pt; font-style: italic; color: #475569; line-height: 1.2; }
    .header-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .qr-container { width: 40px; height: 40px; display: flex; flex-direction: column; align-items: center; }
    .qr-caption { font-size: 4.8pt; font-weight: 700; color: #475569; text-transform: uppercase; margin-top: 1px; white-space: nowrap; }
    .score-badge { background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 4px; padding: 3px 8px; text-align: center; min-width: 46px; }
    .score-label { display: block; font-size: 5.8pt; font-weight: 800; color: #64748b; text-transform: uppercase; }
    .score-val { font-size: 10.5pt; font-weight: 900; color: #0f284e; }

    .tier-legend-strip { display: flex; align-items: center; gap: 6px; margin-top: 2px; font-size: 6.3pt; color: #334155; }
    .tier-legend-item { display: inline-flex; align-items: center; gap: 3px; }
    .tier-sep { color: #94a3b8; font-size: 6pt; }
    .questions-body { flex: 1; display: flex; flex-direction: column; justify-content: space-between; margin: 3px 0 5px 0; min-height: 0; }
    .q-block { display: flex; flex-direction: column; margin-bottom: 2px; }
    .q-stem { display: flex; align-items: baseline; gap: 5px; font-size: 9.0pt; font-weight: 700; color: #0f172a; line-height: 1.20; margin-bottom: 2px; }
    .q-num-box { display: inline-flex; align-items: center; gap: 3px; min-width: 34px; flex-shrink: 0; }
    .q-num { color: #7f1d1d; font-weight: 900; font-size: 9.0pt; }
    .q-pips { display: inline-flex; align-items: center; line-height: 1; }
    .pip-badge { font-size: 6.1pt; line-height: 1; letter-spacing: -0.5px; font-weight: 900; }
    .pip-t1 { color: #047857; }
    .pip-t2 { color: #b45309; }
    .pip-t3 { color: #b91c1c; }
    .q-text { flex: 1; }
    .q-lines { display: flex; flex-direction: column; gap: 5px; padding-left: 34px; }
    .write-line { display: flex; align-items: flex-end; height: 21px; }
    .line-label { font-size: 7.1pt; font-weight: 700; color: #64748b; text-transform: uppercase; margin-right: 6px; white-space: nowrap; padding-bottom: 1px; }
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

    .marking-bank-page { padding: 10mm 12mm 8mm 12mm; }
    .mb-header { border-bottom: 2px solid #047857; margin-bottom: 6px; }
    .mb-pill { background: #047857; }
    .mb-title { font-size: 11.4pt; color: #065f46; }
    .mb-sub { color: #047857; }
    .marking-badge { display: flex; align-items: center; gap: 5px; background: #ecfdf5; border: 1.5px solid #10b981; padding: 4px 8px; border-radius: 4px; }
    .mb-icon { color: #047857; font-weight: 900; font-size: 11pt; }
    .mb-badge-text { font-size: 7pt; font-weight: 800; color: #065f46; text-transform: uppercase; }
    .marking-body { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 8px; margin-bottom: 4px; min-height: 0; }
    .mb-lesson-card { background: #f8fafc; border: 1.1px solid #cbd5e1; border-top: 2.5px solid #047857; border-radius: 4px; padding: 6px 8px; display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
    .mb-lesson-header { display: flex; align-items: center; gap: 5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; margin-bottom: 4px; flex-shrink: 0; }
    .mb-kt-badge { background: #065f46; color: #ffffff; font-size: 6.0pt; font-weight: 800; padding: 1px 5px; border-radius: 2px; text-transform: uppercase; flex-shrink: 0; }
    .mb-lesson-title { font-size: 7.0pt; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mb-items-grid { display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 2px; min-height: 0; }
    .mb-item { font-size: 6.8pt; line-height: 1.22; color: #334155; padding: 1px 0; }
    .mb-qnum { font-weight: 800; color: #047857; margin-right: 2px; }
    .mb-pip { margin-right: 2px; display: inline-flex; align-items: center; vertical-align: middle; }
    .mb-pip .pip-badge { font-size: 5.4pt; }
    .mb-ans { color: #0f172a; font-weight: 800; font-size: 6.9pt; }
    .mb-exp { color: #475569; margin-left: 2px; font-size: 6.4pt; }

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
    .ref-row { font-size: 7.6pt; line-height: 1.32; color: #1e293b; border-bottom: 1px dashed #e2e8f0; padding-bottom: 4px; }
    .ref-row:last-child { border-bottom: none; padding-bottom: 0; }
    .ref-row strong { color: #7f1d1d; }
    .back-reflection-box { border: 1.5px solid #0f284e; border-radius: 4px; padding: 8px 12px; background: #f8fafc; margin-bottom: 6px; flex-shrink: 0; }
    .brb-title { font-size: 8.0pt; font-weight: 900; color: #0f284e; text-transform: uppercase; margin-bottom: 5px; }
    .brb-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px 10px; font-size: 7.2pt; font-weight: 700; color: #334155; }

    .page-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #cbd5e1; padding-top: 3px; font-size: 6.7pt; color: #64748b; font-weight: 600; flex-shrink: 0; }
  </style>
</head>
<body>
  <div class="a4-page page-container cover-page" id="page-1">
    <div class="cover-top-banner" data-department-name="The History Department">
      <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB
    </div>
    <h1 class="cover-title">Russia and the Soviet Union, 1917–41</h1>
    <div class="cover-subtitle">Pearson Edexcel GCSE (9–1) History Paper 3 Option 30 (1HI0/30) &bull; Master Knowledge Retrieval Companion</div>
    ${coverImg ? `<div class="cover-hero-container"><img src="${coverImg}" class="cover-hero-img archival-image" alt="Armed workers and soldiers at Petrograd street barricades in early 1917"></div>` : ''}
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
      <div class="footer-left">Pearson Edexcel is a trademark of Pearson Education Ltd. The History Revision Hub is an independent publisher.</div>
      <div class="footer-right">Page 1 of ${EXPECTED_PAGES}</div>
    </footer>
  </div>

  ${chronoPage}
  ${questionPages}
  ${mb1}
  ${mb2}
  ${mb3}
  ${mb4}
  ${p23}
  ${p24}
</body>
</html>`;
}

async function main() {
  const unitData = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const lessons = loadRussiaLessons(unitData);
  const html = generateHtml(lessons);

  fs.mkdirSync(path.dirname(OUT_HTML), { recursive: true });
  fs.mkdirSync(path.dirname(MIRROR_HTML), { recursive: true });
  fs.mkdirSync(path.dirname(OUT_PDF), { recursive: true });
  fs.writeFileSync(OUT_HTML, html, 'utf8');
  fs.writeFileSync(MIRROR_HTML, html, 'utf8');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
    await page.goto('file:///' + OUT_HTML.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'], timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');

    const overflowCheck = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.a4-page'))
        .map((p, i) => ({
          page: i + 1,
          overflowY: Math.max(0, p.scrollHeight - p.clientHeight),
        }))
        .filter((x) => x.overflowY > 2);
    });
    if (overflowCheck.length > 0) {
      throw new Error(`Retrieval Companion DOM overflow detected: ${JSON.stringify(overflowCheck)}`);
    }

    await page.pdf({
      path: OUT_PDF,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    await page.close();

    const parsed = await pdfParse(fs.readFileSync(OUT_PDF));
    if (parsed.numpages !== EXPECTED_PAGES) {
      throw new Error(`ZERO SPILLOVER GATE FAILED: Expected ${EXPECTED_PAGES} pages, got ${parsed.numpages}`);
    }
    const kb = (fs.statSync(OUT_PDF).size / 1024).toFixed(0);
    console.log(`✅ Compiled Russia Retrieval Companion: exact ${parsed.numpages}/${EXPECTED_PAGES} pages (${kb} KB) -> ${OUT_PDF}`);
  } finally {
    await browser.close();
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Fatal Retrieval Companion error:', err);
    process.exit(1);
  });
