/**
 * scripts/render_aqa_elizabethan_england_workbook_markschemes.cjs
 *
 * Compiles the Page-Matched Teacher Mark Scheme & Level 4 Grade 9 WAGOLL Booklet
 * for the 32-Page AQA GCSE (9-1) History Paper 2 Section B (8145/2B/C) Pupil Workbook:
 *  - public/units/aqa_elizabethan_england/pupil_workbook_markscheme.html
 *  - units/aqa_elizabethan_england/pupil_workbook_markscheme.html
 *  - public/pdfs/aqa_elizabethan_england_pupil_workbook_markscheme.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { buildWorkbookData } = require('./render_aqa_elizabethan_england_workbooks.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_elizabethan_england');
const UNIT_DIR = path.join(ROOT, 'units', 'aqa_elizabethan_england');
const PDFS_DIR = path.join(ROOT, 'public', 'pdfs');

function getAqa2BRubric(type) {
  if (type === 'aqa_interpretation_8') {
    return '<strong>AQA Paper 2B Q1 Tariff (8 Marks — AO4; Strictly Zero Provenance):</strong> Level 1 (1–2m): Simple assertion about Interpretation A. Level 2 (3–4m): Explains how Interpretation A is convincing or unconvincing with basic contextual knowledge. Level 3 (5–6m): Detailed evaluation testing claims inside Interpretation A against accurate Elizabethan context. <strong>Level 4 (7–8m): Complex, balanced judgement evaluating both accurate and exaggerated/omitted claims in Interpretation A using precise contextual knowledge (zero provenance credit).</strong>';
  }
  if (type === 'aqa_importance_8') {
    return '<strong>AQA Paper 2B Q2 Tariff (8 Marks — AO1/AO2):</strong> Level 1 (1–2m): Simple narrative description. Level 2 (3–4m): Explains one basic reason why the development was important. Level 3 (5–6m): Developed explanation of multiple consequences using named Elizabethan examples. <strong>Level 4 (7–8m): Complex analysis weighing immediate significance at the time and longer-term impact across Elizabeth’s reign.</strong>';
  }
  return '<strong>AQA Paper 2B Q3 Tariff (8 Marks — AO1/AO2):</strong> Level 1 (1–2m): Basic chronological outline. Level 2 (3–4m): Accurate sequence with simple causal links. Level 3 (5–6m): Developed narrative analysis linking causes, turning points, and consequences. <strong>Level 4 (7–8m): Complex causal account tracing cumulative shifts and turning points across the specified period.</strong>';
}

function renderLessonSection(l) {
  const qObj = l.qObj;
  const stim = qObj.source_stimuli && qObj.source_stimuli[0]
    ? `<div class="clue-box" style="background: #f8fafc; border-left-color: #6b1d2f;">
         <strong>Printed Stimulus (Page ${l.rightPage}):</strong> ${cleanEsc(qObj.source_stimuli[0].label || 'Interpretation A')} &mdash; <em>${cleanEsc(qObj.source_stimuli[0].provenance || qObj.source_stimuli[0].title || '')}</em>
       </div>`
    : '';

  const stageCribHtml = renderGcseStageCribTable(
    'aqa_elizabethan_england',
    { code: l.prefix, title: l.cleanTitle, num: l.num, id: l.id, slug: l.slug },
    l.leftPage,
    '#6b1d2f',
  );

  return `
    <div class="q-card lesson-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook Pages ${l.leftPage}–${l.rightPage}</span>
        <span class="spec-pill">${cleanEsc(l.prefix)} &bull; Enquiry ${String(l.num).padStart(2, '0')} &bull; Textbook ${cleanEsc(l.textbookPages)}</span>
      </div>
      <div class="q-title">${cleanEsc(l.cleanTitle)}</div>
      <div style="font-size: 0.88rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${l.leftPage}):</strong> ${cleanEsc(l.enquiry)}
      </div>
      ${stageCribHtml}
      ${stim}
      <div class="sub-q-block">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>Page ${l.rightPage} &bull; ${cleanEsc(l.qTypeLabel)}</span>
            <span class="tariff-chip">8 Marks &bull; 10 Mins</span>
          </div>
          <div class="stem-line">${cleanEsc(qObj.question)}</div>
        </div>
        <div class="clue-box">${getAqa2BRubric(qObj.type)}</div>
        <div class="model-box">
          <div class="wagoll-label">Level 4 Grade 9 Model Answer (8 / 8 Marks):</div>
          ${formatSpacedModelHtml(qObj.model, '#6b1d2f', 'short')}
        </div>
      </div>
    </div>`;
}

function renderCentrefoldKey(cf) {
  const mkRows = (arr) =>
    arr
      .map(
        (n) => `
      <tr>
        <td><strong>Part ${n.code} (${cleanEsc(n.date)})</strong><br>${cleanEsc(n.title)}</td>
        <td>${cleanEsc(n.leftCue)}</td>
        <td>${cleanEsc(n.rightCue)}</td>
      </tr>`,
      )
      .join('');

  return `
    <div class="q-card break-page">
      <div class="page-pill-row">
        <span class="page-pill">Printed Pages 26–27 &bull; Master Centrefold Mind-Map Canvas</span>
        <span class="spec-pill">12 Turning Points Across Parts 1–3 (c1568–1603)</span>
      </div>
      <div class="q-title">Expected Cause &amp; Consequence Branches Key</div>
      <table class="level-table">
        <thead>
          <tr><th style="width: 28%;">Turning Point</th><th style="width: 36%;">Causes &amp; Key Details</th><th style="width: 36%;">Impact &amp; Consequence</th></tr>
        </thead>
        <tbody>
          ${mkRows(cf.leftNodes)}
          ${mkRows(cf.rightNodes)}
        </tbody>
      </table>
    </div>`;
}

function renderWorkoutKey(wk) {
  const chronoSorted = [...wk.chronologyItems].sort((a, b) => {
    const num = (y) => Number((y.match(/\d{4}/) || ['1600'])[0]);
    return num(a.year) - num(b.year);
  });
  const chronoHtml = chronoSorted
    .map(
      (c, i) => `<li><strong>Order ${i + 1} (Item ${c.letter}) &mdash; ${cleanEsc(c.year)}:</strong> ${cleanEsc(c.event)}</li>`,
    )
    .join('');

  const causeModels = [
    'War costs in Spain and Ireland forced Elizabeth to reward courtiers with unpopular monopolies over everyday essentials like salt and starch. After fierce protests in 1597 and 1601 threatening war subsidies, Elizabeth cancelled abusive patents and delivered her Golden Speech to disarm MPs.',
    'Pope Pius V’s 1570 Papal Bull Regnans in Excelsis released Catholic subjects from allegiance, while Jesuit missionaries such as Edmund Campion secretly ministered from 1580. Viewing Catholic priests as foreign agents, Parliament raised recusancy fines to £20 a month (1581) and made sheltering priests treason (1585).',
    'England’s population jumped from roughly 3 million to 4 million while four successive poor harvests (1594–1597) sent grain prices soaring. Guided by pioneering urban taxes in Norwich (1570) and Ipswich, Parliament passed the national 1601 Poor Law funded by compulsory parish poor rates.',
    'Supporting Protestant Dutch rebels under the 1585 Treaty of Nonsuch turned Anglo-Spanish friction into open war, while Drake’s April 1587 Cadiz raid destroyed thirty ships and seasoning barrel staves—delaying Philip II’s Armada until summer 1588 when English gunnery and Channel storms defeated it.',
  ];

  const q2Waggol = `<p>Sir Francis Walsingham’s spy network was vitally important in the short term because it uncovered and thwarted multiple Catholic assassinations before rebels could strike. Appointed Principal Secretary in 1573, Walsingham recruited double agents in London, Paris, and Madrid alongside expert codebreakers such as Thomas Phelippes. When the 1583 Throckmorton Plot exposed Spanish and French Guise backing, Walsingham used torture and intercepted letters to break the ring and tighten security through the 1584 Bond of Association.</p><p>In the longer term, Walsingham proved decisive in resolving Elizabeth’s nineteen-year crisis over Mary, Queen of Scots. During the 1586 Babington Plot, Walsingham planted double agent Gilbert Gifford inside Chartley Manor to smuggle Mary’s encrypted letters inside beer barrels. Deciphering Mary’s explicit written approval of Elizabeth’s murder gave the Privy Council unassailable evidence for her trial and February 1587 execution, removing the primary Catholic claimant to the throne before the Spanish Armada sailed.</p>`;

  const q3Waggol = `<p>Government responses to poverty between 1567 and 1601 shifted gradually from punitive fear of vagabonds toward compulsory national parish relief. During the 1560s, sensational pamphlets like Thomas Harman’s 1567 <em>Caveat for Common Cursitors</em> convinced magistrates that rising poverty stemmed from idle criminal rogues. Consequently, early Tudor statutes such as the 1572 Vagabonds Act ordered sturdy beggars to be whipped and bored through the ear, relying mainly on punishment and voluntary alms.</p><p>However, urban experiments soon proved local taxation and classification worked far better than whipping alone. Following its 1570 census of 2,359 impoverished residents, Norwich levied compulsory weekly rates to supply work in spinning alongside direct food relief for the sick. As four consecutive harvest failures between 1594 and 1597 threatened rural starvation and riots, Parliament adopted these urban models nationally—culminating in the landmark 1601 Elizabethan Poor Law. This statute obliged every parish to appoint Overseers of the Poor who separated the impotent poor (given almshouse care), able-bodied unemployed (given raw wool or flax to work), and idle vagrants (sent to Houses of Correction), creating a system that lasted over two centuries.</p>`;

  return `
    <div class="q-card break-page">
      <div class="page-pill-row">
        <span class="page-pill">Printed Pages 28–29 &bull; Master Consolidation Workout Key</span>
        <span class="spec-pill">Task A (10m) + Task B (4m) + Synoptic Q2/Q3 Drills (16m)</span>
      </div>
      <div class="q-title">Page 28 &bull; Chronology &amp; Causation Answers</div>
      <div class="clue-box"><strong>Task A Sequencing Order (1–10):</strong><ol style="margin: 4px 0 0 18px; padding: 0;">${chronoHtml}</ol></div>
      <div class="clue-box" style="background: #f8fafc; border-left-color: #6b1d2f;">
        <strong>Task B Causal Chain Exemplars (1 mark per explicit causal link):</strong>
        <ul style="margin: 4px 0 0 18px; padding: 0;">
          ${wk.causeRows.map((r, i) => `<li><strong>${cleanEsc(r.cause)}:</strong> ${cleanEsc(causeModels[i])}</li>`).join('')}
        </ul>
      </div>
      <div class="sub-q-block">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header"><span>Page 29 &bull; Drill 1: Q2 Importance (8 Marks)</span><span class="tariff-chip">Level 4 Exemplar</span></div>
          <div class="stem-line">${cleanEsc(wk.q2Drill1.question)}</div>
        </div>
        <div class="model-box"><div class="wagoll-label">Level 4 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(q2Waggol, '#6b1d2f', 'short')}</div>
      </div>
      <div class="sub-q-block" style="margin-top: 10px;">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header"><span>Page 29 &bull; Drill 2: Q3 Narrative Account (8 Marks)</span><span class="tariff-chip">Level 4 Exemplar</span></div>
          <div class="stem-line">${cleanEsc(wk.q3Drill1.question)}</div>
        </div>
        <div class="model-box"><div class="wagoll-label">Level 4 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(q3Waggol, '#6b1d2f', 'short')}</div>
      </div>
    </div>`;
}

function renderMiniMockKey(mm) {
  const q1Waggol = `<p>Interpretation A is convincing in noting that severe Atlantic gales destroyed dozens of surviving Spanish ships after the battle in the North Sea. Driven north around Scotland and western Ireland without fresh water or anchors in August and September 1588, roughly a third of Philip II’s ships perished against rocky coasts—confirming Elizabeth’s commemorative motto that storms completed Spain’s ruin.</p><p>However, Interpretation A is unconvincing when it claims Spanish gunnery matched English vessels and that luck alone saved England. In reality, English race-built galleons designed by John Hawkins were lower, faster, and far more manoeuvrable than high-castle Spanish transports, firing broadsides rapidly rather than relying on close grappling hooks. When Lord Charles Howard and Sir Francis Drake launched eight blazing fireships off Calais on 7 August 1588, the Armada panicked, cut anchor cables, and lost its tight crescent formation before the Battle of Gravelines shattered Spanish hulls. Therefore, superior English naval design and aggressive fireship tactics decisively broke the invasion before storms wrecked the retreating fleet.</p>`;

  const q3Waggol = `<p>Factional rivalry at Elizabeth’s court escalated from personal ambition in the 1590s into armed rebellion in 1601 once military failure and lost income cornered the Earl of Essex. As older statesmen like Leicester, Walsingham, and Burghley died, the cautious bureaucrat Sir Robert Cecil dominated royal administration while dashing Robert Devereux, Earl of Essex championed bold anti-Spanish war—turning Privy Council patronage into an ideological tug-of-war.</p><p>Crisis deepened sharply in 1599 when Elizabeth sent Essex to crush Hugh O’Neill’s rebellion in Ireland with 16,000 troops. After failing to fight O’Neill, Essex signed an unauthorised truce, abandoned his post, and burst into the Queen’s bedchamber unannounced. Stripped of court offices and denied renewal of his lucrative sweet wines monopoly in 1600, Essex faced financial ruin and exclusion from power as Cecil prepared James VI’s succession. Desperate to force a change of councillors, Essex marched roughly 200 armed followers into London on 8 February 1601 expecting citizens to rise, yet zero Londoners joined him—triggering his swift arrest, treason trial, and execution at the Tower while demonstrating Elizabeth’s unshaken authority.</p>`;

  return `
    <div class="q-card break-page" style="border: 2px solid #6b1d2f;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #6b1d2f;">Printed Pages 30–31 &bull; Closed-Book Mini-Mock</span>
        <span class="spec-pill">16 Marks Total (Q1: 8m + Q3: 8m &bull; 0 SPaG) &bull; Record on Page 32</span>
      </div>
      <div class="q-title">${cleanEsc(mm.title)}</div>

      <div class="sub-q-block">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header"><span>Page 30 &bull; Q1: How Convincing Is Interpretation A? [8 Marks]</span><span class="tariff-chip">0 Provenance</span></div>
          <div class="stem-line">${cleanEsc(mm.q1Stem)}</div>
        </div>
        <div class="clue-box">${getAqa2BRubric('aqa_interpretation_8')}</div>
        <div class="model-box"><div class="wagoll-label">Level 4 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(q1Waggol, '#6b1d2f', 'short')}</div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header"><span>Page 31 &bull; Q3: Cecil–Essex Factional Rivalry &amp; Rebellion [8 Marks]</span><span class="tariff-chip">Level 4 Narrative Account</span></div>
          <div class="stem-line">${cleanEsc(mm.q3Stem)}</div>
        </div>
        <div class="clue-box">${getAqa2BRubric('aqa_account_8')}</div>
        <div class="model-box"><div class="wagoll-label">Level 4 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(q3Waggol, '#6b1d2f', 'short')}</div>
      </div>
    </div>`;
}

async function run() {
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const wb = buildWorkbookData();
  const overviewItems = wb.lessons.map((l) => ({
    spread: `pp. ${l.leftPage}–${l.rightPage}`,
    title: `${l.prefix}: ${l.cleanTitle}`,
    hint: { code: l.prefix, title: l.cleanTitle, num: l.num, id: l.id, slug: l.slug },
  }));
  let innerHtml = `
    <div class="gcse-p1-wrap">
      <div class="banner" data-department-name="The History Department">
        <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fcd34d; font-weight: 800;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep &bull; Independent Publication (Not Endorsed by AQA)
        </div>
        <h1 style="margin: 5px 0 4px 0; font-size: 1.44rem;">Elizabethan England, c1568&ndash;1603 (AQA 8145/2B/C)</h1>
        <div style="font-size: 0.9rem; color: #f8fafc;">
          Matches 32-Page Gold-Standard Pupil Workbook Page-for-Page (Pages 1&ndash;32) &bull; All 12 Enquiries, Mind-Map Key, Workout &amp; Closed-Book Mini-Mock
        </div>
      </div>
      ${renderGcsePage1OverviewCard('aqa_elizabethan_england', overviewItems, {
        coverLabel: 'Printed Front Cover Page 1',
        coverPrompt: 'How successfully did Elizabeth I govern England, handle Catholic and Puritan threats, and project power abroad between 1568 and 1603?',
        yearBadge: '32p Master Booklet • AQA 8145/2B/C',
        accentHex: '#6b1d2f',
        howToUse: 'Each of the 12 enquiries begins on a fresh printable page matching its printed workbook spread, pairing <strong>5-Stage Verso factual cribs</strong> with Level 4 Grade 9 WAGOLLs, followed by the <strong>Master Mind-Map Key (pp. 26–27)</strong>, <strong>Workout Key (pp. 28–29)</strong>, and <strong>Mini-Mock (pp. 30–31)</strong>.',
      })}
    </div>`;

  wb.lessons.forEach((l) => {
    innerHtml += renderLessonSection(l);
  });
  innerHtml += renderCentrefoldKey(wb.centrefold);
  innerHtml += renderWorkoutKey(wb.workout);
  innerHtml += renderMiniMockKey(wb.miniMock);

  const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8">
  <title>Elizabethan England, c1568–1603 (AQA 8145/2B/C) — Page-Matched Workbook Mark Scheme</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #2d0c18 0%, #6b1d2f 100%); color: #ffffff; padding: 22px 26px; border-radius: 10px; margin-bottom: 20px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 18px 20px; margin-bottom: 18px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #6b1d2f; color: #ffffff; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.74rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 6px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; font-weight: 800; color: #6b1d2f; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #fdf2f4; color: #6b1d2f; border: 1px solid #fbcfe8; padding: 1px 7px; border-radius: 4px; font-size: 0.72rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-bottom: 8px; }
    .clue-box { background: #f8fafc; border-left: 4px solid #6b1d2f; padding: 8px 12px; border-radius: 4px; font-size: 0.82rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #ffffff; border: 1px solid #cbd5e1; padding: 11px 14px; border-radius: 6px; font-size: 0.88rem; line-height: 1.56; color: #0f172a; }
    .wagoll-label { font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #6b1d2f; margin-bottom: 4px; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 0.8rem; line-height: 1.4; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 5px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; }
      .q-card { break-inside: avoid; page-break-inside: avoid; }
    }
    ${buildGcseNqtPrintCss('#6b1d2f')}
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=aqa_elizabethan_england&view=lessons" style="color: #6b1d2f; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Elizabethan England Hub</a>
    <button onclick="window.print()" style="background: #6b1d2f; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700;">Print Mark Scheme &amp; WAGOLLs</button>
  </div>
  ${innerHtml}
  <footer style="margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.74rem; color: #64748b; text-align: center; line-height: 1.5;">
    AQA is a registered trademark of AQA Education. HistoryStep is an independent educational publisher; not endorsed by AQA.
  </footer>
  ${GCSE_PAGE1_AUTOFIT_SCRIPT}
</body>
</html>`;

  const pubHtml = path.join(PUBLIC_UNIT_DIR, 'pupil_workbook_markscheme.html');
  const srcHtml = path.join(UNIT_DIR, 'pupil_workbook_markscheme.html');
  const pdfPath = path.join(PDFS_DIR, 'aqa_elizabethan_england_pupil_workbook_markscheme.pdf');
  fs.writeFileSync(pubHtml, html, 'utf8');
  fs.writeFileSync(srcHtml, html, 'utf8');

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
    await page.setViewport({ width: 718, height: 1055, deviceScaleFactor: 1 });
    await page.emulateMediaType('print');
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => window.__autoFitGcsePage1 && window.__autoFitGcsePage1());
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
    await page.close();
  } finally {
    await browser.close();
  }

  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Compiled Page-Matched Workbook Mark Scheme (${parsed.numpages}p, ${mb} MB) -> ${pdfPath}`);
}

if (require.main === module) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
