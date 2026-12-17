/**
 * scripts/render_aqa_norman_england_workbook_markschemes.cjs
 *
 * Compiles the Page-Matched Teacher Mark Scheme & Level 4 Grade 9 WAGOLL Booklet
 * for the 32-Page AQA GCSE (9-1) History Paper 2 Section B (8145/2B/A) Pupil Workbook:
 *  - public/units/aqa_norman_england/pupil_workbook_markscheme.html
 *  - units/aqa_norman_england/pupil_workbook_markscheme.html
 *  - public/pdfs/aqa_norman_england_pupil_workbook_markscheme.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { buildWorkbookData } = require('./render_aqa_norman_england_workbooks.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT, 'public', 'units', 'aqa_norman_england');
const UNIT_DIR = path.join(ROOT, 'units', 'aqa_norman_england');
const PDFS_DIR = path.join(ROOT, 'public', 'pdfs');

function getAqa2BRubric(type) {
  if (type === 'aqa_interpretation_8' || type === 'aqa_interp_convincing_8') {
    return '<strong>AQA Paper 2B Q1 Tariff (8 Marks — AO4; Strictly Zero Provenance):</strong> Level 1 (1–2m): Simple assertion about Interpretation A. Level 2 (3–4m cap): Paraphrases or explains one point using basic contextual knowledge without testing claims. Level 3 (5–6m): Detailed evaluation testing claims inside Interpretation A against accurate Norman context. <strong>Level 4 (7–8m): Complex, balanced judgement evaluating both accurate and exaggerated/omitted claims in Interpretation A using precise contextual knowledge (zero provenance credit).</strong>';
  }
  if (type === 'aqa_importance_8') {
    return '<strong>AQA Paper 2B Q2 Tariff (8 Marks — AO1/AO2):</strong> Level 1 (1–2m): Simple descriptive assertions. Level 2 (3–4m cap): Descriptive storytelling or explains one basic reason without wider importance. Level 3 (5–6m): Developed explanation of multiple consequences using named Norman examples. <strong>Level 4 (7–8m): Complex analysis weighing immediate significance at the time and longer-term impact across Norman rule.</strong>';
  }
  return '<strong>AQA Paper 2B Q3 Tariff (8 Marks — AO1/AO2):</strong> Level 1 (1–2m): Isolated chronological facts. Level 2 (3–4m cap): Unlinked chronological story or simple sequence without causal explanation. Level 3 (5–6m): Developed narrative analysis linking causes, turning points, and consequences. <strong>Level 4 (7–8m): Complex causal account tracing cumulative shifts and turning points across the specified period.</strong>';
}

function renderLessonSection(l) {
  const qObj = l.qObj;
  const stim = qObj.source_stimuli && qObj.source_stimuli[0]
    ? `<div class="clue-box" style="background: #f8fafc; border-left-color: #1b365d;">
         <strong>Printed Stimulus (Page ${l.rightPage}):</strong> ${cleanEsc(qObj.source_stimuli[0].label || 'Interpretation A')} &mdash; <em>${cleanEsc(qObj.source_stimuli[0].provenance || qObj.source_stimuli[0].title || '')}</em>
       </div>`
    : '';

  const stageCribHtml = renderGcseStageCribTable(
    'aqa_norman_england',
    { code: l.prefix, title: l.cleanTitle, num: l.num, id: l.id, slug: l.slug },
    l.leftPage,
    '#1b365d',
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
          ${formatSpacedModelHtml(qObj.model, '#1b365d', 'short')}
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
        <span class="spec-pill">12 Turning Points Across Parts 1–3 (c1066–c1100)</span>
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
  const yearSort = (y) => {
    const base = Number((y.match(/\d{4}/) || ['1080'])[0]);
    if (/sept/i.test(y)) return base + 0.1;
    if (/oct/i.test(y)) return base + 0.2;
    if (/mar/i.test(y)) return base + 0.2;
    if (/aug/i.test(y)) return base + 0.8;
    return base + 0.5;
  };
  const chronoSorted = [...wk.chronologyItems].sort((a, b) => yearSort(a.year) - yearSort(b.year));
  const chronoHtml = chronoSorted
    .map(
      (c, i) => `<li><strong>Order ${i + 1} (Item ${c.letter}) &mdash; ${cleanEsc(c.year)}:</strong> ${cleanEsc(c.event)}</li>`,
    )
    .join('');

  const causeModels = [
    'Marching north to crush Hardrada and Tostig at Stamford Bridge on 25 September 1066 cost Harold II veteran housecarls and forced a brutal 250-mile return march south, depriving England’s shieldwall of fresh reinforcements on Senlac Ridge.',
    'Because northern rebels repeatedly linked with Sweyn Estrithson’s Danish fleets and slaughtered William’s garrisons in Durham and York, William built twin York castles alongside the winter 1069–70 Harrying of the North to destroy rebel food and bases.',
    'Splitting Normandy for Robert Curthose and England for William II Rufus forced cross-Channel barons holding land in both realms to choose lords—sparking Bishop Odo’s 1088 rising and compelling Rufus to enlist 30,000 English fyrd troops.',
    'Treating vacant abbeys and bishoprics as Crown property allowed Ranulf Flambard to drain Canterbury and Durham revenues until illness drove Rufus to invest Anselm in 1093, triggering deadlock once Anselm claimed obedience to Pope Urban II.',
  ];

  const q2Waggol = `<p>Compiled in 1086 after William I’s midwinter 1085 council at Gloucester, the Domesday Book was immediately important for strengthening royal taxation and defence under invasion threat. Confronted by King Cnut IV of Denmark’s planned invasion, William despatched commissioners across shires and hundreds to list every hide, plough-team, mill, peasant, and cash render in red and black Latin ink—preventing tax evasion and fixing accurate Danegeld assessments.</p><p>In the longer term, Great and Little Domesday cemented Norman feudal tenure across the whole kingdom. By recording pre-1066 landholders alongside post-Conquest French tenants-in-chief, Domesday settled boundary disputes in favour of Norman lords, provided an enduring written title deed presented at Salisbury (August 1086), and demonstrated how completely Anglo-Saxon estates had passed into Norman royal custody.</p>`;

  const q3Waggol = `<p>Relations between King William II Rufus and Archbishop Anselm deteriorated from uneasy compromise in 1093 into open breach and exile by 1097 over money, Church reform, and papal allegiance. After Leaving Canterbury vacant for four years to feed Ranulf Flambard’s treasury, a terrified, dangerously ill Rufus forced Abbot Anselm of Bec to accept the archbishopric in 1093. Once recovered, Rufus quickly resumed exploiting empty church estates and angrily rejected Anselm’s relatively modest contribution towards the 1094 Normandy campaign.</p><p>Dispute then widened into a constitutional showdown at the March 1095 Council of Rockingham over whether Anselm could travel to Rome for his pallium from Pope Urban II rather than an anti-pope. Although Rufus’s court bishops backed the king, barons refused to declare Anselm no longer their spiritual father, forcing a temporary truce in which Urban’s legate placed the pallium on Canterbury’s altar. When Rufus later threatened Anselm with trial over poor Welsh campaign knights in 1097 and blocked reform councils, Anselm abandoned England for exile in Rome until Rufus’s death in 1100.</p>`;

  return `
    <div class="q-card break-page">
      <div class="page-pill-row">
        <span class="page-pill">Printed Pages 28–29 &bull; Master Consolidation Workout Key</span>
        <span class="spec-pill">Task A (10m) + Task B (4m) + Synoptic Q2/Q3 Drills (16m)</span>
      </div>
      <div class="q-title">Page 28 &bull; Chronology &amp; Causation Answers</div>
      <div class="clue-box"><strong>Task A Sequencing Order (1–10):</strong><ol style="margin: 4px 0 0 18px; padding: 0;">${chronoHtml}</ol></div>
      <div class="clue-box" style="background: #f8fafc; border-left-color: #1b365d;">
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
        <div class="model-box"><div class="wagoll-label">Level 4 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(q2Waggol, '#1b365d', 'short')}</div>
      </div>
      <div class="sub-q-block" style="margin-top: 10px;">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header"><span>Page 29 &bull; Drill 2: Q3 Narrative Account (8 Marks)</span><span class="tariff-chip">Level 4 Exemplar</span></div>
          <div class="stem-line">${cleanEsc(wk.q3Drill1.question)}</div>
        </div>
        <div class="model-box"><div class="wagoll-label">Level 4 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(q3Waggol, '#1b365d', 'short')}</div>
      </div>
    </div>`;
}

function renderMiniMockKey(mm) {
  const q1Waggol = `<p>Interpretation A is convincing in noting that Harold II’s Anglo-Saxon shieldwall fought doggedly on Senlac Hill and that late afternoon casualties—culminating in Harold’s death—finally collapsed English resistance. Formed of professional housecarls wielding heavy battle-axes beside shire fyrd levies along a tight ridge, England’s unbroken shieldwall withstood repeated early Norman infantry and uphill cavalry charges while William even unmasked his helmet to halt retreating soldiers.</p><p>However, Interpretation A is largely unconvincing because it credits luck and stray arrows alone while ignoring disciplined Norman combined-arms coordination and Harold’s severe exhaustion. Forced to march 250 miles south just days after defeating Harald Hardrada at Stamford Bridge on 25 September, Harold fought before full southern shire levies arrived. Duke William systematically paired archers firing plunging volleys over interlocked shields with disciplined heavy cavalry executing at least two feigned retreats—luring eager English defenders down Senlac Hill to be cut down piecemeal and fatally thinning the shieldwall before Harold fell.</p>`;

  const q3Waggol = `<p>Archbishop Lanfranc transformed the structure, discipline, and leadership of the English Church between 1070 and 1089 through systematic councils and rapid Norman appointments. Immediately following his consecration after Papal legates deposed pluralist Anglo-Saxon Archbishop Stigand at the 1070 Council of Winchester, Lanfranc filled nearly every vacant bishopric and major abbey with Continental churchmen like Gundulf at Rochester, leaving only respected Wulfstan at Worcester by the 1080s.</p><p>Structural and moral reform followed through royal-backed Church decrees across southern England. To raise clerical standards, Lanfranc banned simony (the sale of Church offices), outlawed future clerical marriages while easing existing married parish priests into celibacy, and established new territorial archdeacons to police parish conduct. Crucially, the 1075 Council of London shifted remote rural sees like Sherborne and Selsey into fortified urban towns such as Old Sarum and Chichester, while William I separated spiritual lawsuits from shire courts into independent ecclesiastical courts answering to bishops rather than sheriffs.</p>`;

  return `
    <div class="q-card break-page" style="border: 2px solid #1b365d;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #1b365d;">Printed Pages 30–31 &bull; Closed-Book Mini-Mock</span>
        <span class="spec-pill">16 Marks Total (Q1: 8m + Q3: 8m &bull; 0 SPaG) &bull; Record on Page 32</span>
      </div>
      <div class="q-title">${cleanEsc(mm.title)}</div>

      <div class="sub-q-block">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header"><span>Page 30 &bull; Q1: How Convincing Is Interpretation A? [8 Marks]</span><span class="tariff-chip">0 Provenance</span></div>
          <div class="stem-line">${cleanEsc(mm.q1Stem)}</div>
        </div>
        <div class="clue-box">${getAqa2BRubric('aqa_interpretation_8')}</div>
        <div class="model-box"><div class="wagoll-label">Level 4 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(q1Waggol, '#1b365d', 'short')}</div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header"><span>Page 31 &bull; Q3: Lanfranc’s Church Reforms [8 Marks]</span><span class="tariff-chip">Level 4 Narrative Account</span></div>
          <div class="stem-line">${cleanEsc(mm.q3Stem)}</div>
        </div>
        <div class="clue-box">${getAqa2BRubric('aqa_account_8')}</div>
        <div class="model-box"><div class="wagoll-label">Level 4 Model Answer (8 / 8 Marks):</div>${formatSpacedModelHtml(q3Waggol, '#1b365d', 'short')}</div>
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
        <h1 style="margin: 5px 0 4px 0; font-size: 1.44rem;">Norman England, c1066&ndash;c1100 (AQA 8145/2B/A)</h1>
        <div style="font-size: 0.9rem; color: #f8fafc;">
          Matches 32-Page Gold-Standard Pupil Workbook Page-for-Page (Pages 1&ndash;32) &bull; All 12 Enquiries, Mind-Map Key, Workout &amp; Closed-Book Mini-Mock
        </div>
      </div>
      ${renderGcsePage1OverviewCard('aqa_norman_england', overviewItems, {
        coverLabel: 'Printed Front Cover Page 1',
        coverPrompt: 'How did Duke William of Normandy conquer Anglo-Saxon England in 1066 and reshape landholding, castles, and Church governance by 1100?',
        yearBadge: '32p Master Booklet • AQA 8145/2B/A',
        accentHex: '#1b365d',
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
  <title>Norman England, c1066–c1100 (AQA 8145/2B/A) — Page-Matched Workbook Mark Scheme</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #0b192e 0%, #1b365d 100%); color: #ffffff; padding: 22px 26px; border-radius: 10px; margin-bottom: 20px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 18px 20px; margin-bottom: 18px; }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #1b365d; color: #ffffff; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.74rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.08rem; color: #0f172a; margin-bottom: 6px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; font-weight: 800; color: #1b365d; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #eff6ff; color: #1b365d; border: 1px solid #bfdbfe; padding: 1px 7px; border-radius: 4px; font-size: 0.72rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.92rem; color: #0f172a; margin-bottom: 8px; }
    .clue-box { background: #f8fafc; border-left: 4px solid #1b365d; padding: 8px 12px; border-radius: 4px; font-size: 0.82rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #ffffff; border: 1px solid #cbd5e1; padding: 11px 14px; border-radius: 6px; font-size: 0.88rem; line-height: 1.56; color: #0f172a; }
    .wagoll-label { font-size: 0.76rem; font-weight: 800; text-transform: uppercase; color: #1b365d; margin-bottom: 4px; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 0.8rem; line-height: 1.4; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 5px 8px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; }
      .q-card { break-inside: avoid; page-break-inside: avoid; }
    }
    ${buildGcseNqtPrintCss('#1b365d')}
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=aqa_norman_england&view=lessons" style="color: #1b365d; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Norman England Hub</a>
    <button onclick="window.print()" style="background: #1b365d; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700;">Print Mark Scheme &amp; WAGOLLs</button>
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
  const pdfPath = path.join(PDFS_DIR, 'aqa_norman_england_pupil_workbook_markscheme.pdf');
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
