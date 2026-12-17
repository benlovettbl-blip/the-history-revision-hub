/**
 * scripts/render_warfare_british_society_workbook_markschemes.cjs
 *
 * Compiles Page-Matched Teacher Mark Schemes & Grade 9 WAGOLL Booklets for ALL FIVE
 * Pearson Edexcel GCSE (9–1) History Paper 1 Option 12 (1HI0/12) Pupil Workbooks
 * PLUS the Combined Master Teacher Mark Scheme:
 *  - warfare_british_society_pupil_workbook_medieval_markscheme.pdf
 *  - warfare_british_society_pupil_workbook_early_modern_markscheme.pdf
 *  - warfare_british_society_pupil_workbook_18th_19th_markscheme.pdf
 *  - warfare_british_society_pupil_workbook_modern_markscheme.pdf
 *  - warfare_british_society_pupil_workbook_london_ww2_markscheme.pdf
 *  - warfare_british_society_pupil_workbook_master_markscheme.pdf
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { buildBookletConfig } = require('./render_warfare_british_society_workbooks.cjs');
const {
  cleanEsc,
  renderGcseStageCribTable,
  renderGcsePage1OverviewCard,
  formatSpacedModelHtml,
  buildGcseNqtPrintCss,
  GCSE_PAGE1_AUTOFIT_SCRIPT,
} = require('./components/gcse_markscheme_nqt_helpers.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_UNIT_DIR = path.join(ROOT_DIR, 'public', 'units', 'warfare_british_society');
const UNIT_DIR = path.join(ROOT_DIR, 'units', 'warfare_british_society');
const PDFS_DIR = path.join(ROOT_DIR, 'public', 'pdfs');

const WORKOUT_MS_KEYS = {
  medieval: {
    years: ['1285', '22 July 1298', '1320s', '1337 / 1363', '1381', 'Aug 1415', '25 Oct 1415', 'c1453'],
    orders: [1, 2, 3, 4, 5, 6, 7, 8],
    causes: [
      'Forty-day limits expired before Scottish or French campaigns finished, sparking desertion; kings therefore hired mounted archers on paid daily indentures (6d/day) backed by heavy parliamentary wool taxes.',
      'Six-foot yew bows loosed 10–15 iron bodkins per minute up to 250 yards, crippling warhorses before shock impact and forcing aristocratic cavalry to dismount and rely on foot soldiers.',
    ],
    drill1Wagoll: 'Between c1250 and 1320, kings relied mainly on feudal tenants owing forty days of unpaid service and reluctant peasants picked by Commissioners of Array under the Assize of Arms, who deserted once service ran out. By contrast, at Agincourt in 1415, Henry V raised paid professional contract armies through written royal indentures paying archers 6 pence daily for sustained multi-month campaigns.',
    drill2Wagoll: 'At both Falkirk (1298) and Agincourt (1415), English kings used massed Welsh and English longbowmen paired with smart terrain tactics to smash far larger enemy armies. At Falkirk, Edward I ordered longbows to punch gaps inside William Wallace’s static schiltrons before cavalry charged; at Agincourt, Henry V placed 6,000 archers behind wooden stakes flanking narrow muddy ploughland to slaughter trapped French horsemen and footmen.',
    mockQ3Wagoll: 'Pitched battle in c1250 centred on heavy mounted knights trusting shock lance charges against peasant levies carrying spears and bills, with archers minor auxiliaries. By Agincourt in 1415, three-quarters to four-fifths of England’s field host were foot archers protected by sharpened stakes, while aristocratic knights routinely dismounted into full steel plate to fight alongside foot soldiers.',
    mockQ4Wagoll: '<p>English armies defeated larger forces at Falkirk (1298) and Agincourt (1415) primarily through the unmatched rapid firepower of Welsh and English <strong>longbowmen</strong>, expertly paired with decisive <strong>commander leadership and terrain</strong> choice alongside enemy blunders.</p><p>First, the six-foot yew <strong>longbow</strong> gave England sustained long-range supremacy. Because royal laws like the 1285 Statute of Winchester and Edward III’s Sunday practice decrees trained yeomen weekly, experienced archers shot 10–15 armour-piercing bodkins per minute up to 250 yards—raking Wallace’s motionless spear schiltrons at Falkirk and saturating dense French columns at Agincourt before hand-to-hand blows landed.</p><p>Second, shrewd <strong>commander leadership and terrain</strong> turned archery into a battlefield trap. At Falkirk, Edward I kept cool combined-arms control, using archers to break static ranks once Scots horsemen fled. At Agincourt, Henry V anchored his flanks against thick woods across wet autumn ploughland, planting six-foot angled wooden stakes that impaled charging French cavalry and piled heavy armoured men-at-arms into choking mud.</p><p>Finally, fatal <strong>opponent mistakes</strong> multiplied English discipline. At Falkirk, Scottish knights abandoned Wallace’s footmen completely; at Agincourt, rival French dukes crammed proudly into narrow frontline banners where wounded horses panicked through friendly lines. Together, lethal longbow fire and tight tactical positioning converted outnumbered English hosts into overwhelming victors.</p>',
  },
  early_modern: {
    years: ['1558', '1573', '1642', 'Feb 1645', '14 June 1645', '1648', '1655–1657', '1689–1700'],
    orders: [1, 2, 3, 4, 5, 6, 7, 8],
    causes: [
      'Removing aristocratic MPs let merit-based officers like Fairfax and Cromwell drill 22,000 troops uniformly under regular Westminster pay, slashing desertion and amateur command failures.',
      'Spring-spark flintlocks removed wet slow-burning cords and sped loading sharply, while sliding ring/socket bayonets turned every musket instantly into an effective steel spear against cavalry.',
    ],
    drill1Wagoll: 'Medieval feudal armies (c1250–1500) summoned unpaid knights for forty days under aristocratic birthright, supplemented by parish arrayers. By contrast, Parliament’s 1645 New Model Army under the Self-Denying Ordinance banished noble MPs from top command, promoted cavalry officers like Cromwell purely by merit, and kept 22,000 redcoats continuously drilled and paid from central Westminster taxes.',
    drill2Wagoll: 'In both medieval campaigns and the 1642–51 Civil Wars, ordinary rural villages suffered forced food seizures, taxation, and house-burning plunder. Medieval villagers endured royal purveyance carts and chevauchée raids; similarly, early modern households suffered heavy Monthly Assessments, unwelcome "free quarter" billeting without immediate pay, and brutal siege starvations like Colchester (1648).',
    mockQ3Wagoll: 'At Naseby in 1645, infantry fought in divided pike-and-shot squares: slow matchlock musketeers relied on sixteen-foot pikemen to stand beside them shielding against cavalry while firing smoky volleys. By 1700, British regiments carried safer spring-spark flintlock muskets fitted with hollow socket bayonets that slipped cleanly over muzzles, turning every foot soldier into both shot and pike.',
    mockQ4Wagoll: '<p>Parliament’s New Model Army won a crushing victory at Naseby (14 June 1645) because <strong>Cromwell’s disciplined Ironsides</strong> combined cleanly with smart terrain and <strong>Prince Rupert’s cavalry indiscipline</strong>.</p><p>First, the <strong>New Model Army’s superior preparation and Ironsides cavalry</strong> steadied the crisis in the centre. Under Thomas Fairfax, 14,000 centrally funded Parliamentarians held reverse-slope positions concealing second-line infantry reserves while Colonel John Okey’s hedge dragoons raked advancing Royalists. When veteran Royalist foot initially pushed Fairfax’s front line back, those hidden reserves held the ridge cleanly until Cromwell’s 3,600 Ironsides routed Sir Marmaduke Langdale’s northern horse and immediately halted to wheel back onto Charles’s exposed infantry flanks.</p><p>Equally decisive was <strong>Prince Rupert’s cavalry indiscipline</strong> on Royalist flanks. Although Rupert shattered Henry Ireton’s wing early on, his triumphant horsemen galloped miles past fighting lines to loot Parliament’s baggage train near Naseby village—leaving outnumbered Royalist infantry unsupported for at least one critical hour until surrender.</p><p>Combined with Parliament’s numerical edge (14,000 to ~9,000 Royalists) and higher unit drill under central Westminster pay, Cromwell’s tightly restrained horsemen turned an intense morning clash into the Civil War’s decisive knockout.</p>',
  },
  '18th_19th': {
    years: ['18 June 1815', '1851', 'Oct 1854 (Pre)', '25 Oct 1854', '1855', '1866', '1871', '1881'],
    orders: [1, 2, 3, 4, 5, 6, 7, 8],
    causes: [
      'Outraged middle-class Times readers horrified by Scutari freezing deaths and Light Brigade bungling backed Cardwell’s 1868–81 drive to end rank-buying purchase, ban peacetime flogging, and link local regiments.',
      'Conical Minié bullets and brass breech-loaders let skirmishers kill from 900+ yards lying flat in cover, ending tight shoulder-to-shoulder redcoat lines marching upright against cannon.',
    ],
    drill1Wagoll: 'News of Waterloo (1815) travelled slowly via mounted officers’ official dispatches celebrating gallant victory days later, shielding readers from squalor and errors. By the Crimean War (1854–56), electric telegraphs flashed William Howard Russell’s biting Times criticisms of frozen camps and Light Brigade incompetence to London within days, alongside Roger Fenton’s authentic glass-plate photographs.',
    drill2Wagoll: 'Before 1871, wealthy aristocrats simply bought officer commissions from captains up to colonels regardless of military competence, while poor privates signed brutal 21-year life terms under lash punishments. Under Cardwell’s reforms (1868–81), purchase was abolished in 1871 in favour of competitive exams, short service (6 years active + 6 reserve) broadened recruiting, and peacetime flogging ended permanently in 1881.',
    mockQ3Wagoll: 'Soldiers at Waterloo in 1815 fought mostly with smoothbore Brown Bess flintlock muskets accurate under 80–100 yards, standing upright in shoulder-to-shoulder four-rank squares to reload down muzzles. By 1871, troops carried brass-cartridge breech-loading Martini-Henry rifles accurate past 900 yards that let soldiers fire fast while lying flat behind cover.',
    mockQ4Wagoll: '<p>Edward Cardwell’s 1868–74 army reforms transformed British recruitment and professionalism under fierce public pressure triggered by <strong>Crimean war reporting</strong> and glaring abuses inside <strong>purchase of officer commissions</strong>.</p><p>First, <strong>Crimean war reporting by W.H. Russell</strong> and Roger Fenton’s camera shattered Victorian complacency. Telegraphed Times exposures of starvation beside Balaclava’s overloaded harbour, medical filth at Scutari, and upper-class command failures in the Charge of the Light Brigade convinced Parliament that gentleman-amateur armies threatened Britain’s empire.</p><p>Second, abolishing <strong>purchase of officer commissions</strong> in 1871 dismantled aristocratic incompetence. Previously, rich nobles purchased ranks over battle-tested veterans; opening commissions to merit and Sandhurst examinations—paired with Prussia’s shocking 1870 French defeat—proved professional leadership mattered far more than family land.</p><p>Finally, cutting bleak 21-year "for life" terms into six-year short service plus reserve pay, abolishing army branding and harsh peacetime flogging, and linking paired battalions to local county depots made soldiering far more respectable for working-class volunteers nationwide.</p>',
  },
  modern: {
    years: ['Aug 1914', 'Jan 1916', 'July–Sept 1916', '1940', '1939–1941', '1960', '1958–1980s', 'March 2003'],
    orders: [1, 2, 3, 4, 5, 6, 7, 8],
    causes: [
      'Massive Somme/Loos volunteer casualties forced the 1916 Military Service Act calling up men by law, alongside 900,000 female "munitionettes" filling shells and non-combat WAAC/WRNS corps.',
      'Instant uncensored TV footage of dead soldiers and ruined cities since the 1960s removed Whitehall censorship filters, sparking CND anti-nuclear rallies and the 1M+ 2003 Iraq protest.',
    ],
    drill1Wagoll: 'Waterloo (1815) lasted one compact day on open farmland where black-powder squares faced direct smoothbore fire and cavalry. By the Somme in 1916, armies endured months of subterranean stalemate across twenty-five-mile trench grids shaped by heavy artillery barrages, uncut wire, Vickers machine guns firing 600 rounds a minute, tanks, and aerial reconnaissance.',
    drill2Wagoll: 'In 1916, ~16,500 WWI Conscientious Objectors faced white feathers in streets and hostile military tribunals that sent "absolutists" to brutal hard labour in Dartmoor Prison and revoked votes until 1926. By 1939–45, calm civilian judges replaced army officers, placing nearly 60,000 WWII COs cleanly into ambulance driving, farm labour, or bomb clearance.',
    mockQ3Wagoll: 'In 1916, massive Western Front casualties forced Parliament to pass compulsory conscription under the Military Service Act, dragging millions of civilian volunteers and drafted men into giant Pals and citizen armies. By the 2003 Iraq War, peacetime National Service had ended cleanly since 1960, so Britain deployed an all-volunteer professional force of ~46,000 career specialists backed by precision technology.',
    mockQ4Wagoll: '<p>Between 1914 and 1945, Total War reshaped everyday British civilian life beyond recognition through <strong>recruitment of women</strong>, strict state controls over food via <strong>rationing</strong>, and direct exposure to deadly <strong>enemy air raids</strong>.</p><p>First, sweeping <strong>recruitment of women</strong> overturned pre-war gender boundaries cleanly across both wars. Because millions of male workers fought abroad, ~900,000 WWI "munitionettes" risked toxic TNT filling artillery shells while 100,000 joined WAAC, WRNS, and WRAF support branches—followed by the 1941 conscription of unmarried women into ATS radar batteries, Land Army farms, and aircraft factories.</p><p>Second, Atlantic U-boat blockades enforced total economic state rule via DORA (1914) and compulsory <strong>rationing</strong> (1918 and 1940–54). Ration coupons regulated meat, butter, sugar, clothing, and petrol equally across classes, forcing citizens to "Dig for Victory" inside public parks and back gardens nationwide.</p><p>Third, long-range aircraft erased safety behind English Channel waves through direct <strong>enemy air raids</strong>. WWI Zeppelins and Gothas killed 1,400+ Britons, while the 1940–45 Blitz and V1/V2 rockets killed over 60,000 civilians, forced children into Operation Pied Piper evacuation, and normalised gas masks, blackout nights, and underground shelters nationwide.</p>',
  },
};

function renderLessonMarkSchemeSection(lesson, leftPage, rightPage, eraId) {
  if (lesson.isHistoricEnv) {
    const p1 = lesson.startPage || leftPage;
    const p2 = p1 + 1;
    const p3 = p1 + 2;
    const p4 = p1 + 3;
    const feats = (lesson.q1 && lesson.q1.features) || [];
    const featHtml = feats
      .map(
        (f, idx) => `
        <div class="wagoll-label" style="${idx > 0 ? 'margin-top: 8px;' : ''}">1(${String.fromCharCode(97 + idx)}) ${cleanEsc(f.name)} (2 / 2 Marks):</div>
        ${formatSpacedModelHtml(f.answer, '#991b1b', 'short')}`,
      )
      .join('\n');

    const renderFollowUpTable = (badgeLabel, stem, ft) => `
      <div style="margin-top: 8px;">
        <div class="stem-line" style="margin-bottom: 4px;">${cleanEsc(stem)}</div>
        <table class="level-table">
          <tbody>
            <tr><th style="width: 32%;">1. Detail in ${badgeLabel} [1m]</th><td>${cleanEsc(ft.detail || '')}</td></tr>
            <tr><th>2. Question I would ask [1m]</th><td>${cleanEsc(ft.question_ask || ft.question || '')}</td></tr>
            <tr><th>3. Type of source I could use [1m]</th><td>${cleanEsc(ft.source_type || '')}</td></tr>
            <tr><th>4. How this helps answer [1m]</th><td>${cleanEsc(ft.how_helps || '')}</td></tr>
          </tbody>
        </table>
      </div>`;

    const fuC = lesson.followUpC || {};
    const fuD = lesson.followUpD || {};
    const stageCribHtml = renderGcseStageCribTable(
      'warfare_british_society',
      { code: lesson.code, subTitle: lesson.subTitle, id: lesson.id, slug: lesson.slug },
      p1,
      '#991b1b',
    );

    return `
      <div class="q-card lesson-card">
        <div class="page-pill-row">
          <span class="page-pill">Printed Workbook ${cleanEsc(lesson.pages)}</span>
          <span class="spec-pill">${cleanEsc(lesson.code)} &bull; Paper 1 Section A: London WWII Historic Environment &bull; Textbook ${cleanEsc(lesson.textbookPages)}</span>
        </div>
        <div class="q-title">${cleanEsc(lesson.subTitle)}</div>
        <div style="font-size: 0.88rem; color: #334155; margin-bottom: 10px;">
          <strong>Enquiry Question (Page ${p1}):</strong> ${cleanEsc(lesson.inquiryQuestion)}
        </div>

        ${stageCribHtml}

        <div class="sub-q-block">
          <div class="sub-q-head-wrap">
            <div class="sub-q-header">
              <span>Pages ${p2}–${p3} &bull; Question 2(a): Source Utility (Sources A &amp; B) [8 Marks]</span>
              <span class="tariff-chip">8 Marks (AO3)</span>
            </div>
            <div class="stem-line">${cleanEsc(lesson.q2a.stem)}</div>
          </div>
          <div class="clue-box"><strong>Level 3 (6–8 Marks):</strong> Evaluates BOTH Sources A and B using Content + London WWII Own Knowledge + Provenance (Nature, Origin, Purpose) directed at the exact enquiry.</div>
          <div class="model-box">
            <div class="wagoll-label">Grade 9 Model Answer (8 / 8 Marks):</div>
            ${formatSpacedModelHtml(lesson.q2a.model, '#991b1b', 'utility_8m')}
          </div>
        </div>

        <div class="sub-q-block" style="margin-top: 12px;">
          <div class="sub-q-head-wrap">
            <div class="sub-q-header">
              <span>Page ${p3} &bull; Question 1(a), (b) &amp; (c): Describe One Feature [6 Marks — 3 &times; 2m]</span>
              <span class="tariff-chip">3 &times; 2m (1m feature + 1m London detail)</span>
            </div>
            <div class="stem-line">${cleanEsc(lesson.q1.intro)} (a) ${cleanEsc(lesson.q1.partA)} (b) ${cleanEsc(lesson.q1.partB)} (c) ${cleanEsc(lesson.q1.partC)}</div>
          </div>
          <div class="model-box">${featHtml}</div>
        </div>

        <div class="sub-q-block" style="margin-top: 12px;">
          <div class="sub-q-head-wrap">
            <div class="sub-q-header">
              <span>Page ${p4} &bull; Question 2(b): 2&times; 4-Row Follow-Up Enquiry Tables [8 Marks]</span>
              <span class="tariff-chip">2 &times; 4 Linked Steps (AO3)</span>
            </div>
          </div>
          ${renderFollowUpTable('Source B', `2(b)(i) ${fuC.stem || ''} [4 marks]`, fuC.followupTable || {})}
          ${renderFollowUpTable('Source C', `2(b)(ii) ${fuD.stem || ''} [4 marks]`, fuD.followupTable || {})}
        </div>
      </div>`;
  }

  const isEval = lesson.extended.type === 'evaluative_16';
  const extRubric = isEval
    ? `<strong>Edexcel Paper 1 Section B Q5/Q6 Evaluative Essay Tariff (16 Marks + 4 SPaG = 20 Marks):</strong> Level 1 (1–4m) &bull; Level 2 (5–8m, capped at 8/16 without own knowledge) &bull; Level 3 (9–12m) &bull; <strong>Level 4 (13–16m) + 4 SPaG: Sustained evaluative judgement testing stated factor against rival factors across the specified period + accurate specialist terminology.</strong>`
    : `<strong>Edexcel Paper 1 Section B Q4 Explain Why Tariff (12 Marks — AO1: 6, AO2: 6):</strong> Level 1 (1–3m) &bull; Level 2 (4–6m) &bull; Level 3 (7–9m, capped at 8/12 without own knowledge) &bull; <strong>Level 4 (10–12m): Three analytical PEEL causation paragraphs consistently directed at the question focus with independent own knowledge, each ending with a mini-judgement back to the exact question.</strong>`;

  const stageCribHtml = renderGcseStageCribTable(
    'warfare_british_society',
    { code: lesson.code, subTitle: lesson.subTitle, id: lesson.id, slug: lesson.slug },
    leftPage,
    '#991b1b',
  );

  return `
    <div class="q-card lesson-card">
      <div class="page-pill-row">
        <span class="page-pill">Printed Workbook Pages ${leftPage}–${rightPage}</span>
        <span class="spec-pill">${cleanEsc(lesson.code)} &bull; Section B Thematic &bull; Textbook ${cleanEsc(lesson.textbookPages)}</span>
      </div>
      <div class="q-title">${cleanEsc(lesson.subTitle)}</div>
      <div style="font-size: 0.88rem; color: #334155; margin-bottom: 10px;">
        <strong>Enquiry Question (Page ${leftPage}):</strong> ${cleanEsc(lesson.inquiryQuestion)}
      </div>

      ${stageCribHtml}

      <div class="sub-q-block">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; Question 3: Cross-Period ${lesson.q3.isDifference ? 'Difference' : 'Similarity'} [4 Marks]</span>
            <span class="tariff-chip">AO1: 2m + AO2: 2m</span>
          </div>
          <div class="stem-line">${cleanEsc(lesson.q3.question)}</div>
        </div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatSpacedModelHtml(lesson.q3.wagoll, '#991b1b', 'short')}
        </div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-head-wrap">
          <div class="sub-q-header">
            <span>Page ${rightPage} &bull; ${cleanEsc(lesson.extended.tariff)}</span>
            <span class="tariff-chip">${lesson.extended.marks} Marks</span>
          </div>
          <div class="stem-line">${cleanEsc(lesson.extended.stem)}</div>
        </div>
        ${
          Array.isArray(lesson.extended.stimulus) && lesson.extended.stimulus.length >= 2
            ? `<div style="font-size: 0.82rem; color: #475569; margin-bottom: 6px;"><strong>Stimulus bullets printed:</strong> &bull; ${cleanEsc(lesson.extended.stimulus[0])} &bull; ${cleanEsc(lesson.extended.stimulus[1])}</div>`
            : ''
        }
        <div class="clue-box">${extRubric}</div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (${lesson.extended.marks} / ${lesson.extended.marks} Marks):</div>
          ${formatSpacedModelHtml(lesson.extended.wagoll, '#991b1b', isEval ? 'evaluative_essay_16m' : 'explain_why_12')}
        </div>
      </div>
    </div>`;
}

function renderCentrefoldTimelineKeySection(booklet) {
  if (booklet.isHistoricEnv) {
    const spineRows = (booklet.spineNodes || [])
      .map(
        (b) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 70px;">Node ${b.num}</td>
        <td style="font-weight: 700; width: 175px;">${b.date}<br><span style="color: #991b1b;">${b.title}</span> (${b.kt})</td>
        <td><strong>&#9666; ${b.leftCue}:</strong><br>${b.teacherLeft}</td>
        <td><strong>${b.rightCue} &#9656;:</strong><br>${b.teacherRight}</td>
      </tr>`,
      )
      .join('\n');

    return `
    <div class="q-card break-page" style="border-color: #991b1b;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #991b1b;">Printed Workbook Pages 2–3 &bull; Revision Timeline &amp; Mind-Map Key</span>
        <span class="spec-pill">Key Topic 5 London &amp; WWII Milestones (1939–1945)</span>
      </div>
      <div class="q-title">Teacher Key &bull; Pages 2–3 Revision Timeline Spine (Nodes 1–6)</div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Node</th>
            <th>Specification Turning Point</th>
            <th>Left Margin Branch (Targets, Raids &amp; Grit)</th>
            <th>Right Margin Branch (Shelters, Survival &amp; Sources)</th>
          </tr>
        </thead>
        <tbody>${spineRows}</tbody>
      </table>
    </div>`;
  }

  const cf = booklet.centrefold;
  const allBoxes = [...cf.leftBoxes, ...cf.rightBoxes];
  const rowsHtml = allBoxes
    .map(
      (b) => `
      <tr>
        <td style="font-weight: 800; white-space: nowrap; width: 70px;">Node ${b.boxNum}</td>
        <td style="font-weight: 700; width: 175px;">${b.date}<br><span style="color: #991b1b;">${b.title}</span> (${b.kt})</td>
        <td><strong>&#9666; ${b.leftCue}:</strong><br>${b.teacherLeft}</td>
        <td><strong>${b.rightCue} &#9656;:</strong><br>${b.teacherRight}</td>
      </tr>`,
    )
    .join('\n');

  return `
    <div class="q-card break-page" style="border-color: #991b1b;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #991b1b;">Printed Centrefold Pages 8–9</span>
        <span class="spec-pill">Open Centre-Spine Mind-Map Canvas (Nodes 1–8)</span>
      </div>
      <div class="q-title">Teacher Key &bull; Centrefold Mind-Map Spine (${booklet.dateRange})</div>
      <table class="level-table">
        <thead>
          <tr>
            <th>Node</th>
            <th>Specification Turning Point</th>
            <th>Left Branch (Causes, Actors &amp; Key Details)</th>
            <th>Right Branch (Direct Consequences)</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

function renderWorkoutKeySection(booklet) {
  const wk = booklet.workout;
  const msKey = WORKOUT_MS_KEYS[booklet.id];
  const seqItems = wk.chronologyItems.map((it, idx) => ({
    ...it,
    year: msKey.years[idx],
    order: msKey.orders[idx],
  }));
  const seqSummary = seqItems.map((it) => `<strong>${it.order}. ${it.letter}</strong> (${it.year})`).join(' &rarr; ');

  const seqTableRows = seqItems
    .map(
      (it) => `
      <tr>
        <td style="font-weight: 800; text-align: center; width: 44px;">${it.letter}</td>
        <td>${it.event}</td>
        <td style="font-weight: 700; white-space: nowrap; width: 100px;">${it.year}</td>
        <td style="font-weight: 800; text-align: center; width: 64px;">${it.order}</td>
      </tr>`,
    )
    .join('\n');

  const causeRows = wk.causeConsequenceRows
    .map(
      (r, idx) => `
      <tr>
        <td style="font-weight: 700; width: 38%;">${r.cause}<div style="font-weight: 400; font-style: italic; color: #475569; margin-top: 2px;">${r.prompt}</div></td>
        <td>${msKey.causes[idx]}</td>
      </tr>`,
    )
    .join('\n');

  return `
    <div class="q-card break-page" style="border-color: #475569;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #334155;">Printed Workbook Pages 12–13 &bull; Consolidation Workout</span>
        <span class="spec-pill">20 Marks Total (Task A: 8m &bull; Task B: 4m &bull; 2&times;4m Drills: 8m)</span>
      </div>
      <div class="q-title">${wk.titleLeft}</div>
      <div class="clue-box"><strong>Task A Quick-Mark Order (1 &rarr; 8):</strong> ${seqSummary}</div>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead><tr><th>ID</th><th>Specification Event</th><th>Year</th><th>Order</th></tr></thead>
        <tbody>${seqTableRows}</tbody>
      </table>

      <div class="sub-q-header" style="margin-top: 10px;">
        <span>Page 12 &bull; Task B: Cause &rarr; Direct Consequence Chain [4 Marks]</span>
      </div>
      <table class="level-table" style="margin-bottom: 12px;">
        <thead><tr><th>Cause &amp; Prompt</th><th>Model Historical Explanation</th></tr></thead>
        <tbody>${causeRows}</tbody>
      </table>

      <div class="sub-q-block">
        <div class="sub-q-header"><span>Page 13 &bull; 4-Mark Exam Drill 1</span><span class="tariff-chip">4 Marks</span></div>
        <div class="stem-line">${wk.drill1.question}</div>
        <div class="model-box" style="margin-bottom: 10px;">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatSpacedModelHtml(msKey.drill1Wagoll, '#991b1b', 'short')}
        </div>

        <div class="sub-q-header"><span>Page 13 &bull; 4-Mark Exam Drill 2</span><span class="tariff-chip">4 Marks</span></div>
        <div class="stem-line">${cleanEsc(wk.drill2.question)}</div>
        <div class="model-box">
          <div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>
          ${formatSpacedModelHtml(msKey.drill2Wagoll, '#991b1b', 'short')}
        </div>
      </div>
    </div>`;
}

function renderColdMiniMockKeySection(booklet) {
  const mm = booklet.miniMock;
  const msKey = WORKOUT_MS_KEYS[booklet.id];
  return `
    <div class="q-card break-page" style="border: 2px solid #991b1b;">
      <div class="page-pill-row">
        <span class="page-pill" style="background: #991b1b;">Printed Workbook Pages 14–15 &bull; Closed-Book Section B Mini-Mock</span>
        <span class="spec-pill">16 Marks Total (4m + 12m) &bull; 23 Minutes</span>
      </div>
      <div class="q-title">${cleanEsc(mm.title)}</div>

      <div class="sub-q-block">
        <div class="sub-q-header"><span>Page 14 &bull; Question 3: Cross-Period Comparison [4 Marks]</span><span class="tariff-chip">AO1: 2m + AO2: 2m</span></div>
        <div class="stem-line">3 &nbsp;${cleanEsc(mm.q3.stem)}</div>
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (4 / 4 Marks):</div>${formatSpacedModelHtml(msKey.mockQ3Wagoll, '#991b1b', 'short')}</div>
      </div>

      <div class="sub-q-block" style="margin-top: 12px;">
        <div class="sub-q-header"><span>Page 15 &bull; ${cleanEsc(mm.q4.tariff)} (Unscaffolded)</span><span class="tariff-chip">12 Marks (AO1: 6 + AO2: 6)</span></div>
        <div class="stem-line">4 &nbsp;${cleanEsc(mm.q4.stem)}</div>
        ${Array.isArray(mm.q4.stimulus) && mm.q4.stimulus.length >= 2 ? `<div style="font-size: 0.82rem; color: #475569; margin-bottom: 6px;"><strong>Stimulus bullets printed:</strong> &bull; ${cleanEsc(mm.q4.stimulus[0])} &bull; ${cleanEsc(mm.q4.stimulus[1])}</div>` : ''}
        <div class="model-box"><div class="wagoll-label">Grade 9 Model Answer (12 / 12 Marks):</div>${formatSpacedModelHtml(msKey.mockQ4Wagoll, '#991b1b', 'explain_why_12')}</div>
      </div>
    </div>`;
}

function renderBookletMarkSchemeBody(booklet) {
  const pagesLabel = `${booklet.totalPages}-Page`;
  const secPagePairs = [[2, 3], [4, 5], [6, 7], [10, 11]];
  const overviewItems = (booklet.lessons || []).map((lesson, idx) => {
    const spread = booklet.isHistoricEnv
      ? (lesson.pages ? lesson.pages.replace(/^Pages\s*/i, 'pp. ') : `pp. ${lesson.startPage}–${lesson.endPage}`)
      : `pp. ${(secPagePairs[idx] || [2, 3])[0]}–${(secPagePairs[idx] || [2, 3])[1]}`;
    return {
      spread,
      title: `${lesson.code}: ${lesson.subTitle}`,
      hint: { code: lesson.code, subTitle: lesson.subTitle, id: lesson.id, slug: lesson.slug },
    };
  });

  let out = `
    <div class="gcse-p1-wrap">
      <div class="banner" data-department-name="The History Department">
        <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: #fecaca; font-weight: 800;">
          <span class="school-brand-target">The History Department</span> &bull; HistoryStep Page-Matched Teacher Mark Scheme &amp; Grade 9 WAGOLLs
        </div>
        <h1 style="margin: 5px 0 4px 0; font-size: 1.42rem;">${cleanEsc(booklet.title)}</h1>
        <div style="font-size: 0.9rem; color: #fff1f2;">
          Matches ${pagesLabel} Printed Pupil Workbook Page-for-Page (Pages 1–${booklet.totalPages}) &bull; Pearson Edexcel GCSE History Paper 1 (Option 12 / 1HI0/12)
        </div>
      </div>

      ${renderGcsePage1OverviewCard('warfare_british_society', overviewItems, {
        coverLabel: 'Printed Cover Page 1',
        coverCredit: `${booklet.cover.title} (${booklet.cover.date})`,
        coverPrompt: booklet.cover.discussionPrompt || '',
        yearBadge: booklet.isHistoricEnv ? 'Paper 1A • Historic Environment' : 'Paper 1B • Thematic Unit',
        accentHex: '#991b1b',
        howToUse: booklet.isHistoricEnv
          ? 'Pages 2–3 key the <strong>Revision Timeline Spine</strong>, followed by dedicated pages for each London WWII case study pairing <strong>5-Stage Verso factual cribs</strong> with full <strong>Q2(a) Utility</strong>, <strong>Q1 Feature</strong>, and <strong>Q2(b) Follow-Up</strong> keys.'
          : 'Each lesson starts cleanly on a new printable page matching its pupil workbook spread, pairing <strong>5-Stage Verso factual cribs</strong> with Grade 9 WAGOLLs, plus the <strong>Centrefold Mind-Map Key (pp. 8–9)</strong>, <strong>Consolidation Workout Key (pp. 12–13)</strong>, and <strong>Closed-Book Mini-Mock (pp. 14–15)</strong>.',
      })}
    </div>
  `;

  if (booklet.isHistoricEnv) {
    out += renderCentrefoldTimelineKeySection(booklet);
    for (const lesson of booklet.lessons) {
      out += renderLessonMarkSchemeSection(lesson, lesson.startPage, lesson.endPage, booklet.id);
    }
    return out;
  }

  out += renderLessonMarkSchemeSection(booklet.lessons[0], 2, 3, booklet.id);
  out += renderLessonMarkSchemeSection(booklet.lessons[1], 4, 5, booklet.id);
  out += renderLessonMarkSchemeSection(booklet.lessons[2], 6, 7, booklet.id);
  out += renderCentrefoldTimelineKeySection(booklet);
  out += renderLessonMarkSchemeSection(booklet.lessons[3], 10, 11, booklet.id);
  out += renderWorkoutKeySection(booklet);
  out += renderColdMiniMockKeySection(booklet);
  return out;
}

function wrapMarkSchemeHtml(docTitle, innerBodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${docTitle}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a; max-width: 940px; }
    .banner { background: linear-gradient(135deg, #7f1d1d 0%, #b91c1c 100%); color: #ffffff; padding: 22px 26px; border-radius: 10px; margin-bottom: 20px; }
    .q-card { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 18px 20px; margin-bottom: 18px; box-shadow: 0 2px 5px rgba(15, 23, 42, 0.04); }
    .page-pill-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-pill { background: #0f172a; color: #ffffff; font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; padding: 3px 9px; border-radius: 4px; }
    .spec-pill { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.74rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .q-title { font-weight: 800; font-size: 1.12rem; color: #0f172a; margin-bottom: 6px; }
    .sub-q-block { border-top: 1px solid #e2e8f0; padding-top: 10px; }
    .sub-q-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; font-weight: 800; color: #991b1b; text-transform: uppercase; margin-bottom: 4px; gap: 8px; flex-wrap: wrap; }
    .tariff-chip { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; padding: 1px 7px; border-radius: 4px; font-size: 0.72rem; font-weight: 700; text-transform: none; }
    .stem-line { font-weight: 700; font-size: 0.95rem; color: #0f172a; margin-bottom: 8px; }
    .clue-box { background: #fff7ed; border-left: 4px solid #b91c1c; padding: 8px 12px; border-radius: 4px; font-size: 0.83rem; line-height: 1.45; margin-bottom: 8px; color: #1e293b; }
    .model-box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 12px 14px; border-radius: 6px; font-size: 0.9rem; line-height: 1.6; color: #0f172a; }
    .wagoll-label { font-size: 0.78rem; font-weight: 800; text-transform: uppercase; color: #991b1b; margin-bottom: 4px; letter-spacing: 0.03em; }
    .level-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 0.82rem; line-height: 1.45; }
    .level-table th, .level-table td { border: 1px solid #cbd5e1; padding: 7px 9px; text-align: left; vertical-align: top; }
    .level-table th { background: #f1f5f9; color: #0f172a; font-weight: 800; }
    .print-btn { background: #991b1b; color: #ffffff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 0.85rem; }
    @page { size: A4 portrait; margin: 12mm; }
    @media print {
      .no-print { display: none !important; }
      body { padding: 0; background: #ffffff; max-width: none; }
      .q-card { box-shadow: none; break-inside: avoid; page-break-inside: avoid; }
    }
    ${buildGcseNqtPrintCss('#991b1b')}
  </style>
</head>
<body>
  <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <a href="/?unit=warfare_british_society&view=lessons" style="color: #991b1b; text-decoration: none; font-weight: 700; font-size: 0.9rem;">&larr; Back to Warfare &amp; British Society Hub</a>
    <button class="print-btn" onclick="window.print()">Print Teacher Mark Scheme &amp; WAGOLLs</button>
  </div>
  ${innerBodyHtml}
  <footer style="margin-top: 24px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 0.74rem; color: #64748b; text-align: center; line-height: 1.5;">
    Edexcel and Pearson Edexcel are registered trademarks of Pearson Education Limited. HistoryStep is an independent educational publisher and is not affiliated with, endorsed by, or approved by Pearson Education Limited. All practice questions, mark-scheme ladders, and model answers are original works authored by HistoryStep.
  </footer>
  ${GCSE_PAGE1_AUTOFIT_SCRIPT}
</body>
</html>`;
}

async function run() {
  fs.mkdirSync(PUBLIC_UNIT_DIR, { recursive: true });
  fs.mkdirSync(UNIT_DIR, { recursive: true });
  fs.mkdirSync(PDFS_DIR, { recursive: true });

  const eraKeys = ['medieval', 'early_modern', '18th_19th', 'modern', 'london_ww2'];
  const masterBodies = [];
  const pdfJobs = [];

  for (const eraKey of eraKeys) {
    const booklet = buildBookletConfig(eraKey);
    const bodyHtml = renderBookletMarkSchemeBody(booklet);
    masterBodies.push(bodyHtml);

    const msHtml = wrapMarkSchemeHtml(
      `Teacher Mark Scheme & WAGOLLs — Warfare and British society (${eraKey}) Pupil Workbook`,
      bodyHtml,
    );
    const pubMsPath = path.join(PUBLIC_UNIT_DIR, `pupil_workbook_${eraKey}_markscheme.html`);
    const unitMsPath = path.join(UNIT_DIR, `pupil_workbook_${eraKey}_markscheme.html`);
    fs.writeFileSync(pubMsPath, msHtml, 'utf8');
    fs.writeFileSync(unitMsPath, msHtml, 'utf8');

    pdfJobs.push({
      htmlPath: pubMsPath,
      pdfPath: path.join(PDFS_DIR, `warfare_british_society_pupil_workbook_${eraKey}_markscheme.pdf`),
    });
  }

  const masterMsHtml = wrapMarkSchemeHtml(
    'Complete Teacher Mark Scheme & WAGOLLs — Warfare and British society & London WWII (KT1–KT5)',
    masterBodies.join('\n<hr style="border: none; border-top: 3px solid #0f172a; margin: 28px 0;">\n'),
  );
  const pubMasterMs = path.join(PUBLIC_UNIT_DIR, 'pupil_workbook_master_markscheme.html');
  const unitMasterMs = path.join(UNIT_DIR, 'pupil_workbook_master_markscheme.html');
  fs.writeFileSync(pubMasterMs, masterMsHtml, 'utf8');
  fs.writeFileSync(unitMasterMs, masterMsHtml, 'utf8');
  pdfJobs.push({
    htmlPath: pubMasterMs,
    pdfPath: path.join(PDFS_DIR, 'warfare_british_society_pupil_workbook_master_markscheme.pdf'),
  });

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
    for (const job of pdfJobs) {
      const page = await browser.newPage();
      await page.setViewport({ width: 718, height: 1055, deviceScaleFactor: 1 });
      await page.emulateMediaType('print');
      await page.goto('file:///' + job.htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
      await page.evaluateHandle('document.fonts.ready');
      await page.evaluate(() => window.__autoFitGcsePage1 && window.__autoFitGcsePage1());
      await page.pdf({
        path: job.pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        timeout: 120000,
      });
      await page.close();
      console.log(`✅ Compiled Mark Scheme PDF -> ${job.pdfPath}`);
    }
  } finally {
    try {
      await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 2500))]);
      const p = browser.process && browser.process();
      if (p && !p.killed) p.kill('SIGKILL');
    } catch (e) {}
  }
}

if (require.main === module) {
  run()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { run };
