/**
 * scripts/render_anglo_saxon_norman_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/anglo_saxon_norman_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine, Pages 4–27 12 Pure Narrative Spreads, Page 28 60-Q Quiz)
 *  2. 3 x 12-Page Slim Key Topic Textbooks -> `public/pdfs/anglo_saxon_norman_textbook_KT1..KT3.pdf`
 *     via `compile_master_textbook.cjs` (`12p_4spreads`, 20/20 verbatim block sync each, zero shared registry edits)
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');
const { compileUnit } = require('./compile_master_textbook.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relativePath) {
  if (!relativePath) return '';
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  const cand = path.join(ROOT_DIR, 'public', cleanPath);
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    const ext = path.extname(cand).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    return 'data:' + mime + ';base64,' + fs.readFileSync(cand).toString('base64');
  }
  return relativePath;
}

function cleanProse(text) {
  if (!text) return '';
  return String(text)
    .replace(/<span\s+class=["'](?:para-ref|para-pill|archival-meta-tag)["']>[^<]*<\/span>\s*/gi, '')
    .replace(/\[\d+\.\d+[A-Z]?\]\s*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function formatMarkdown(text) {
  if (!text) return '';
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>');
}

function extractParagraphs(rawHtml) {
  if (!rawHtml) return [];
  return String(rawHtml)
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n')
    .replace(/<\/?p[^>]*>/gi, '')
    .split(/\n\s*\n|\n/)
    .map((p) => cleanProse(p))
    .filter((p) => p.length > 0);
}

function loadUnitData() {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'anglo_saxon_norman.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: 'c1060', title: 'Anglo-Saxon Hierarchy, Shires, Writs & Burh Silver Mints', desc: 'Two million people live under wergild law, forty shires, hundreds, tithings, sealed Old English writs, hide-based geld tax, and royal silver mints.' },
  { date: '1053–1064', title: 'Rise of the House of Godwin & Harold’s Normandy Embassy', desc: 'Earl Harold of Wessex eclipses royal land wealth, defeats Gruffudd ap Llywelyn (1063), and swears a sacred relic oath to Duke William in 1064.' },
  { date: 'Oct–Nov 1065', title: 'Northumbrian Uprising Against Earl Tostig Godwinson', desc: 'Northern thegns rebel against Tostig’s heavy taxes and harsh rule; fearing civil war, Harold backs Mercian Morcar and exiles Tostig.' },
  { date: '5–6 Jan 1066', title: 'Death of Edward the Confessor & Coronation of Harold II', desc: 'Childless King Edward dies on 5 January; chosen by the Witan, Harold II is crowned next day as William, Hardrada, and Edgar claim the throne.' },
  { date: 'Sept 1066', title: 'Gate Fulford (20 Sept) & Stamford Bridge (25 Sept)', desc: 'Hardrada and Tostig maul Edwin and Morcar at Gate Fulford before Harold marches 185 miles in five days to slay both invaders at Stamford Bridge.' },
  { date: '14 Oct 1066', title: 'The Battle of Hastings on Senlac Hill', desc: 'Landing unopposed at Pevensey (28 Sept), Duke William uses combined archers, infantry, and feigned cavalry retreats to break Harold’s shield wall.' },
  { date: 'Dec 1066', title: 'Scorched March on London, Berkhamsted & Coronation', desc: 'After seizing Winchester’s treasury and burning a ring via Wallingford, English leaders submit at Berkhamsted and Ealdred crowns William (25 Dec).' },
  { date: '1067–1068', title: 'Hostage Tour, Welsh Marcher Earldoms & ~500 Castles', desc: 'William carries English earls to Normandy, creates compact Marcher earldoms at Chester, Shrewsbury, and Hereford, and builds motte-and-bailey castles.' },
  { date: '1068–1069', title: 'Exeter Siege, Edwin & Morcar’s Revolt & York Massacre', desc: 'William besieges Gytha at Exeter and builds Warwick Castle (1068), before Edgar Aethling and 240 Danish ships wipe out 3,000 Normans in York (Sept 1069).' },
  { date: '1069–1071', title: 'Harrying of the North & Hereward’s Last Stand at Ely', desc: 'Winter scorched earth leaves 60% of Yorkshire waste in 1086; after paying off Danes, William crosses Fenland marshes to defeat Hereward and Morcar (1071).' },
  { date: '1066–1086', title: 'Revolution in Landownership & Conditional Feudal Hierarchy', desc: 'Over 4,000 Saxon thegns lose bookland to ~190 conditional tenants-in-chief supplying ~5,000 knights for 40 days yearly above tied manorial villeins.' },
  { date: '1070–1080', title: 'Lanfranc’s Church Reforms & Romanesque Rebuilding', desc: 'Replacing Stigand (1070), Lanfranc holds reform synods, creates separate Church courts, moves sees to cities, and raises Romanesque stone cathedrals.' },
  { date: '1075–1076', title: 'Revolt of the Earls & Execution of Earl Waltheof', desc: 'Regent Lanfranc and loyal English fyrd under Bishop Wulfstan crush Ralph de Gael and Roger de Breteuil; Saxon Waltheof is beheaded at Winchester (May 1076).' },
  { date: 'c1079–1082', title: 'Hampshire’s New Forest Laws & Arrest of Bishop Odo', desc: 'Harsh Forest laws protect venison and vert with blinding penalties; in 1082 William arrests half-brother Odo as Earl of Kent for luring knights toward Rome.' },
  { date: '1085–1086', title: 'Domesday Survey (Dec 1085) & Salisbury Oath (Aug 1086)', desc: 'Triggered by Knut IV’s invasion threat, mixed juries audit 13,418 settlements across seven circuits before sub-tenants swear direct fealty at Salisbury.' },
  { date: '1087–1088', title: 'Death of William I at Rouen & Rufus’s Defeat of Odo', desc: 'Dying William splits Normandy (Robert Curthose) from England (William Rufus); Rufus rallies Lanfranc and 30,000 English fyrd men to banish Odo at Rochester.' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'KT 1.1', ktGroup: 'KEY TOPIC 1 (c1060–1066)', title: 'Anglo-Saxon Society, Economy & the Earldoms, c1060', shortTitle: 'Saxon Society, Law & Earldoms', enquiryQuestion: 'How was Anglo-Saxon England governed, policed, and enriched on the eve of 1066?', versoSubtitle: 'Part I: Social Hierarchy, Edward’s Kingship, Witan & Earldoms', rectoSubtitle: 'Part II: Shires, Tithings, Wergild, Burh Mints & the Church', rectoAnchor: 'Efficient shires, writs, hide-based geld taxes, and regulated silver mints made England rich—yet dependent on great regional earls.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'KT 1.2', ktGroup: 'KEY TOPIC 1 (c1060–1066)', title: 'The House of Godwin, Tostig’s Exile & the 1066 Crisis', shortTitle: 'Godwins, Tostig & 1066 Crisis', enquiryQuestion: 'Why did Godwin power, Tostig’s exile, and Edward’s death trigger a crisis in January 1066?', versoSubtitle: 'Part I: Godwin Wealth, Welsh Campaign & 1064 Normandy Oath', rectoSubtitle: 'Part II: Rising Against Tostig (1065) & Edward’s Death (Jan 1066)', rectoAnchor: 'Harold’s disputed 1064 relic oath in Normandy and his 1065 break with exiled brother Tostig primed rival invasions the day Edward died.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'KT 1.3', ktGroup: 'KEY TOPIC 1 (c1060–1066)', title: 'Rival Claimants, Gate Fulford & Stamford Bridge, 1066', shortTitle: 'Claimants, Fulford & Stamford Bridge', enquiryQuestion: 'How did Harold crush Hardrada in Yorkshire yet leave the south coast open?', versoSubtitle: 'Part I: Four Rival Claimants, Southern Watch & Gate Fulford', rectoSubtitle: 'Part II: Stamford Bridge (25 Sept) & Strategic Cost for Sussex', rectoAnchor: 'Marching 185 miles north slew Hardrada and Tostig, yet mauled English housecarls just as Channel winds landed William unopposed.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'KT 1.4', ktGroup: 'KEY TOPIC 1 (c1060–1066)', title: 'The Battle of Hastings & the March on London, 1066', shortTitle: 'Battle of Hastings & London March', enquiryQuestion: 'Why did Duke William win at Hastings on 14 October 1066 and force England’s surrender?', versoSubtitle: 'Part I: Pevensey Raids, Shield Wall vs Knights & Breton Panic', rectoSubtitle: 'Part II: Afternoon Feigned Retreats, Harold’s Death & Scorched Ring', rectoAnchor: 'Disciplined feigned retreats and combined-arms volleys shattered the thinned shield wall, before scorched encirclement starved London into submission.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'KT 2.1', ktGroup: 'KEY TOPIC 2 (1066–1087)', title: 'Submission of the Earls, Marcher Earldoms & Castles', shortTitle: 'Berkhamsted, Marches & Castles', enquiryQuestion: 'How did William secure initial control through oaths, Marcher earldoms, and castles?', versoSubtitle: 'Part I: Berkhamsted, Christmas Coronation, Hostages & Welsh Marches', rectoSubtitle: 'Part II: Motte-and-Bailey Features & Strategic Dominance Over Burhs', rectoAnchor: 'Compact tax-exempt Marcher earldoms sealed the Welsh border while ~500 private castles allowed mounted Norman garrisons to dominate hostile shires.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'KT 2.2', ktGroup: 'KEY TOPIC 2 (1066–1087)', title: 'Anglo-Saxon Resistance: Exeter, Mercia, York & Ely, 1068–71', shortTitle: 'Anglo-Saxon Rebellions, 1068–71', enquiryQuestion: 'Why did fierce Anglo-Saxon rebellions erupt across 1068–71 yet fail to topple William?', versoSubtitle: 'Part I: Gytha at Exeter, Edwin & Morcar (1068) & York (1069)', rectoSubtitle: 'Part II: Hereward at Ely (1070–71) & Why Resistance Failed', rectoAnchor: 'Fragmented regional risings and bribed Danish fleets allowed William to isolate and crush each rebellion through speed, castles, and terror.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'KT 2.3', ktGroup: 'KEY TOPIC 2 (1066–1087)', title: 'The Harrying of the North & Changes in Landownership', shortTitle: 'Harrying & Land Revolution', enquiryQuestion: 'How did the Harrying of the North and the revolution in landownership secure royal power?', versoSubtitle: 'Part I: Winter Scorched Earth (1069–70), Famine, Waste & Dispossession', rectoSubtitle: 'Part II: Conditional Feudal Tenure, Reliefs & Sacred Crown-Wearings', rectoAnchor: 'Turning Yorkshire to waste ended northern separatism, while transferring 95% of land to ~190 conditional Norman lords removed rebel wealth everywhere.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'KT 2.4', ktGroup: 'KEY TOPIC 2 (1066–1087)', title: 'The Revolt of the Earls (1075) & Execution of Waltheof', shortTitle: '1075 Revolt & Waltheof’s Death', enquiryQuestion: 'Why did three earls rebel in 1075, and what did their swift defeat prove?', versoSubtitle: 'Part I: Exning Wedding Plot, Lanfranc’s Action & Severn Blockade', rectoSubtitle: 'Part II: Execution of Waltheof (1076) & Eleven Years of Internal Peace', rectoAnchor: 'Defeating rebel earls via Lanfranc and loyal English fyrd troops—before William even left Normandy—proved the Conquest inside England was secure.', densityClass: 'spread-density-medium' },
  { num: 9, ktCode: 'KT 3.1', ktGroup: 'KEY TOPIC 3 (1066–1088)', title: 'The Feudal System, Tenants-in-Chief & Norman Government', shortTitle: 'Feudalism & Norman Sheriffs', enquiryQuestion: 'How deeply did feudalism and centralisation transform English landholding and government?', versoSubtitle: 'Part I: Homage, 5,000 Knights, Labour Service & 20% Royal Demesne', rectoSubtitle: 'Part II: Norman Baron-Sheriffs, PAXS Coinage & Murdrum Law', rectoAnchor: 'William fused kept Anglo-Saxon geld, shires, and mints with conditional feudal knight service, regents, and unchecked castle-holding sheriffs.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'KT 3.2', ktGroup: 'KEY TOPIC 3 (1066–1088)', title: 'Lanfranc’s Church Reforms & Norman Aristocratic Culture', shortTitle: 'Lanfranc’s Church & Odo', enquiryQuestion: 'How did Lanfranc Normanise the English Church while aristocratic culture reshaped elite life?', versoSubtitle: 'Part I: Stigand Deposed, Synods, Romanesque Stone & Pope Gregory VII', rectoSubtitle: 'Part II: Chivalry, French-Latin Shift & Arrest of Bishop Odo (1082)', rectoAnchor: 'Lanfranc’s synods, urban Romanesque cathedrals, and Church courts partnered royal control, while even half-brother Odo was jailed in 1082.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'KT 3.3', ktGroup: 'KEY TOPIC 3 (1066–1088)', title: 'The Forest Laws, the Sheriff & Domesday Book, 1086', shortTitle: 'Forest Laws & Domesday (1086)', enquiryQuestion: 'Why did William enforce harsh Forest laws and compile Domesday Book in 1086?', versoSubtitle: 'Part I: Hampshire’s New Forest, Blinding Laws & 1085 Invasion Scare', rectoSubtitle: 'Part II: Financial/Legal Finality & Direct Oath of Salisbury (Aug 1086)', rectoAnchor: 'Auditing 13,418 settlements across seven circuits maximised royal geld and reliefs while binding every sub-tenant knight directly to William at Salisbury.', densityClass: 'spread-density-medium' },
  { num: 12, ktCode: 'KT 3.4', ktGroup: 'KEY TOPIC 3 (1066–1088)', title: 'William I’s Personality, Robert Curthose & the 1088 Rebellion', shortTitle: 'Curthose, 1087 Split & 1088', enquiryQuestion: 'Why did William quarrel with Robert Curthose, and how did William Rufus defeat Odo in 1088?', versoSubtitle: 'Part I: William’s Character, Gerberoy (1079) & Split Bequest (Sept 1087)', rectoSubtitle: 'Part II: Cross-Channel Dilemma, Siege of Rochester & Odo’s Exile (1088)', rectoAnchor: 'Backed by Lanfranc, Winchester’s gold, and 30,000 English fyrd troops, energetic William Rufus starved Odo out of Rochester while Robert never sailed.', densityClass: 'spread-density-medium' },
];

function buildQuizQuestionsFromUnit(unitData) {
  const out = {};
  for (let c = 0; c < 6; c++) {
    const lA = unitData.lessons[c * 2];
    const lB = unitData.lessons[c * 2 + 1];
    const pick5 = (l) => (l.quiz || []).slice(0, 5).map((q) => String(q.question || q.q || '').trim());
    out['card' + (c + 1)] = [...pick5(lA), ...pick5(lB)];
  }
  return out;
}

function generateInsideFrontCover(unitData) {
  const specData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'paper2_b1_anglo_saxon_norman.json'), 'utf8'),
  );
  const ktTitles = [
    'Anglo-Saxon England and the Norman Conquest, 1060–66',
    'William I in power: securing the kingdom, 1066–87',
    'Norman England, 1066–88',
  ];
  let html = '';
  for (let ktIdx = 0; ktIdx < 3; ktIdx++) {
    const ktNum = ktIdx + 1;
    const ktLessons = unitData.lessons.slice(ktIdx * 4, ktIdx * 4 + 4);
    const topics = (specData.sections[ktIdx] && specData.sections[ktIdx].topics) || [];
    const customSpecBlurbs = {
      8: 'Feudal hierarchy; tenants-in-chief, knight service, homage, labour service & forfeiture • Centralised government, reduced earls, regents & royal demesne; scale of social change',
      9: 'The Church in England (Stigand & Lanfranc); Normanisation, synods, Church courts & Romanesque rebuilding • Culture & language of the Norman aristocracy; career & significance of Bishop Odo',
      10: 'Office of sheriff & the demesne; introduction & significance of the Royal ‘Forest’ • The Domesday survey & Domesday Book (1086) & their significance for Norman government, finance & Salisbury Oath',
      11: 'Character & personality of William I & his relations with Robert Curthose (incl. revolt in Normandy, 1077–80) • William’s death (1087), disputed succession & William Rufus’s defeat of Robert & Odo (1088)',
    };
    const rowsHtml = ktLessons
      .map((l, idx) => {
        const globalIdx = ktIdx * 4 + idx;
        const ed = ENQUIRY_EDITORIAL[globalIdx];
        const startP = globalIdx * 2 + 4;
        const pages = 'Spread ' + (globalIdx + 1) + ' &bull; pp. ' + startP + '–' + (startP + 1);
        const topObj = topics[idx];
        const specPoint = customSpecBlurbs[globalIdx] || (topObj ? topObj.points.join(' • ') : l.specification_anchor);
        return `
        <div class="inside-spec-row">
          <div class="isr-header">
            <div class="isr-left">
              <span class="isr-code">${ed.ktCode}</span>
              <span class="isr-question">${esc(ed.title)}</span>
            </div>
            <span class="isr-pages">${pages}</span>
          </div>
          <p class="isr-blurb">${esc(specPoint)}</p>
        </div>`;
      })
      .join('');
    html += `
      <div class="inside-kt-group">
        <div class="inside-kt-header">
          <span class="ikt-badge">KEY TOPIC ${ktNum}</span>
          <span class="ikt-title">${ktTitles[ktIdx].toUpperCase()}</span>
        </div>
        <div class="inside-kt-rows">${rowsHtml}</div>
      </div>`;
  }
  return html;
}

// Reuse exact battle-tested CSS and auto-fit script from render_american_west_28page_master_textbook.cjs
function extractTemplateParts() {
  const awSrc = fs.readFileSync(path.join(__dirname, 'render_american_west_28page_master_textbook.cjs'), 'utf8');
  const styleMatch = awSrc.match(/<style>[\s\S]*?<\/style>/);
  const scriptMatch = awSrc.match(/<script>[\s\S]*?<\/script>/);
  if (!styleMatch || !scriptMatch) throw new Error('Could not extract CSS/JS from 28p master textbook template');
  return { styleBlock: styleMatch[0], scriptBlock: scriptMatch[0] };
}

function buildAsnTextbookHtml() {
  const unitData = loadUnitData();
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image('/images/anglo_saxon_norman/unit_cover_bayeux_hastings_wide.jpg');
  const insideCoverHtml = generateInsideFrontCover(unitData);
  const QUIZ_QUESTIONS = buildQuizQuestionsFromUnit(unitData);

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.96); color: #0f172a; border-radius: 3px; border-left: 3px solid #b45309; padding: 3.5px 6px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 4px;">
          <span class="aw-cov-enq-title" style="font-family: var(--font-sans); font-size: 6.4pt; font-weight: 800; color: #0f172a;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span style="font-family: var(--font-sans); font-size: 5.5pt; font-weight: 700; color: #78350f; white-space: nowrap;">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family: var(--font-body); font-style: italic; font-size: 5.8pt; color: #334155; line-height: 1.18; margin-top: 1px;">${esc(ed.enquiryQuestion)}</div>
      </div>`;
  }).join('');

  const milestoneItemsHtml = MILESTONE_SPINE.map((m) => `
      <div class="spine-item">
        <div class="spine-date-badge">${m.date}</div>
        <div class="spine-dot"></div>
        <div class="spine-content">
          <div class="spine-title-row"><span class="spine-title">${esc(m.title)}</span></div>
          <p class="spine-desc">${esc(m.desc)}</p>
        </div>
      </div>`).join('');

  let spreadsHtml = '';
  ENQUIRY_EDITORIAL.forEach((config, idx) => {
    const lesson = unitData.lessons[idx];
    const num = config.num;
    const versoPage = num * 2 + 2;
    const rectoPage = versoPage + 1;
    const spStages = (lesson.causal_domino_spine && lesson.causal_domino_spine.stages) || [];
    const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
    const rawBlocks = (lesson.narrative_blocks || []).filter((b) => b.text && b.text.trim());
    const parsedBlocks = rawBlocks.map((b, bIdx) => {
      const rawTitle = String(b.heading || b.theme_heading || b.title || (spStages[bIdx] && spStages[bIdx].title) || 'Section')
        .replace(/^\d+\.\s*/, '')
        .trim();
      const date = b.period || (spStages[bIdx] && spStages[bIdx].date) || '';
      const rawQ = (wbStages[bIdx] && wbStages[bIdx].question) || (spStages[bIdx] && spStages[bIdx].question) || b.question || '';
      const question = String(rawQ).replace(/<[^>]+>/g, ' ').replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
      return {
        stageBadge: `Stage ${bIdx + 1}`,
        date,
        title: rawTitle,
        paras: extractParagraphs(b.text),
        question,
      };
    });

    const renderBlock = (b) => `
      <section class="narrative-block">
        <div class="block-header">
          <span class="block-ref">${b.stageBadge}</span>
          ${b.date ? '<span class="block-date">' + esc(b.date) + '</span>' : ''}
          <h2 class="block-title">${esc(b.title)}</h2>
        </div>
        ${b.paras.map((p) => '<p class="prose-p">' + formatMarkdown(p) + '</p>').join('')}
        ${b.question ? '<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">' + esc(b.question) + '</span></div>' : ''}
      </section>`;

    spreadsHtml += `
    <div class="a4-page verso textbook-page ${config.densityClass}" data-page="${versoPage}" id="page-${versoPage}">
      <header class="page-running-header">
        <span class="rh-left">ANGLO-SAXON &amp; NORMAN ENGLAND (c1060&ndash;88) &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; GCSE OPTION B1</span>
          <span class="enquiry-subtitle-tag">${esc(config.versoSubtitle)}</span>
        </div>
        <h1 class="enquiry-main-title">${esc(config.title)}</h1>
        <div class="enquiry-question-box">
          <span class="eq-badge">KEY ENQUIRY QUESTION</span>
          <span class="eq-text">${esc(config.enquiryQuestion)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${parsedBlocks.slice(0, 2).map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Anglo-Saxon &amp; Norman England (c1060&ndash;88) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">ANGLO-SAXON &amp; NORMAN ENGLAND (c1060&ndash;88)</span>
        <span class="rh-right">${config.ktCode} &bull; PART II</span>
      </header>
      <div class="recto-header-banner">
        <div class="recto-meta-row">
          <span class="recto-part-tag">${config.ktCode} PART II: CONTINUED (STAGES 3&ndash;5)</span>
          <span class="recto-subhead">${esc(config.rectoSubtitle)}</span>
        </div>
        <div class="recto-anchor-box">
          <span class="anchor-badge">KEY IDEA</span>
          <span class="anchor-text">${esc(config.rectoAnchor)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${parsedBlocks.slice(2, 5).map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Anglo-Saxon &amp; Norman England (c1060&ndash;88) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7 • Enquiries 01–02', title: 'SAXON SOCIETY & HOUSE OF GODWIN', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11 • Enquiries 03–04', title: 'STAMFORD BRIDGE & BATTLE OF HASTINGS', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15 • Enquiries 05–06', title: 'MARCHER EARLDOMS, CASTLES & REBELLIONS', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19 • Enquiries 07–08', title: 'HARRYING, LAND TRANSFER & 1075 REVOLT', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23 • Enquiries 09–10', title: 'FEUDALISM, SHERIFFS, LANFRANC & ODO', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27 • Enquiries 11–12', title: 'FOREST LAWS, DOMESDAY & 1088 CRISIS', qKey: 'card6' },
  ];

  const quizCardsHtml = quizCardsConfig
    .map((c) => {
      const baseNum = (c.num - 1) * 10;
      const qList = (QUIZ_QUESTIONS[c.qKey] || [])
        .map((q, qIdx) => `<li class="quiz-q-item"><span class="q-num">${baseNum + qIdx + 1}.</span><span class="q-text">${esc(q)}</span></li>`)
        .join('');
      return `<div class="quiz-card"><div class="quiz-card-head"><span class="quiz-card-title">${c.title}</span><span class="quiz-card-range">${c.range}</span></div><ol class="quiz-card-list">${qList}</ol></div>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Anglo-Saxon and Norman England, c1060–88 &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; PEARSON EDEXCEL GCSE OPTION B1</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">c1060 – 1088 &bull; Pearson Edexcel GCSE (9–1) History (1HI0/B1)</span>
      <h1>Anglo-Saxon &amp; Norman England</h1>
      <p>Edward’s Kingdom &bull; 1066 Battles &bull; Castles &amp; Harrying &bull; Feudalism, Lanfranc &amp; Domesday Book</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 2.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0;">
        <div class="cover-hero-img-box" style="height: 76mm; background: #0c0a09;">
          <img src="${coverImgData}" alt="Bayeux Tapestry panorama of mounted Norman knights charging at the Battle of Hastings (14 October 1066)" style="object-fit: contain; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption">
          Plate I: The Bayeux Tapestry (c1070s) — Mounted Norman knights and archers in action at the Battle of Hastings on 14 October 1066 (Musée de la Tapisserie de Bayeux, Public Domain).
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">HISTORICAL OVERVIEW &bull; c1060–1088</span>
          <span class="cover-synopsis-tag">CONQUEST, RESISTANCE &amp; STATECRAFT</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            In 1060, two million people inhabited one of Europe’s wealthiest kingdoms, governed through forty shires, royal writs, regulated silver mints, and great regional earls. When childless King Edward the Confessor died on 5 January 1066, one dramatic autumn brought Gate Fulford, Stamford Bridge, and Duke William’s triumph at the Battle of Hastings.
          </p>
          <p>
            Winning Senlac Hill was only the start. Across twenty-two turbulent years—from Exeter, York, Ely, and the winter Harrying of the North to 500 castles, conditional feudalism, Lanfranc’s Romanesque cathedrals, blinding Forest laws, the 1086 Domesday Book, and Odo’s 1088 rebellion—Norman rule remade England forever.
          </p>
        </div>
      </div>
    </div>
    <div id="cover-enquiries-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 6px; flex: 1; min-height: 0; align-content: space-between; margin-bottom: 2mm;">
      ${coverTocHtml}
    </div>
    <footer class="cover-footer-meta">
      <span>Page 1 &bull; Master Cover</span>
      <span>HistoryStep &bull; Independent Publication (Not Endorsed by Pearson)</span>
      <span>Course Specification Directory &bull; Inside Front Cover (p. 2)</span>
    </footer>
  </div>

  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) HISTORY &bull; OPTION B1</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Key Topics 1–3) &bull; Option B1 (1HI0/B1)</p>
      </div>
      <span class="ichs-badge">Official Specification Alignment</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Anglo-Saxon &amp; Norman England (c1060&ndash;88) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) HISTORY &bull; OPTION B1</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (c1060–1088) &bull; Advance Organizer</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Anglo-Saxon &amp; Norman England (c1060&ndash;88) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Anglo-Saxon and Norman England (c1060–88)</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points explained across the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Anglo-Saxon &amp; Norman England (c1060&ndash;88) &bull; Master Knowledge Retrieval Quiz</span>
      <span class="page-num">Page 28 / 28</span>
    </footer>
  </div>
  ${scriptBlock}
</body>
</html>`;
}

function registerKtBookletsInMemory(unitData) {
  const ktConfigs = [
    {
      key: 'anglo_saxon_norman_KT1',
      editionId: 'KT1',
      lessonIndices: [0, 1, 2, 3],
      period: 'c1060–1066',
      accent: '#92400e', accentDark: '#78350f', accentSoft: '#fef3c7', accentTint: '#fffbeb', secondary: '#b91c1c',
      coverTitle: 'Saxon England & Conquest',
      coverSubtitle: 'Society, House of Godwin, Gate Fulford, Stamford Bridge & Battle of Hastings',
      heroImage: '/images/anglo_saxon_norman/unit_cover_bayeux_hastings_wide.jpg',
      heroCaption: 'The Bayeux Tapestry (c1070s): Mounted Norman knights and archers charging at the Battle of Hastings on 14 October 1066 (Public Domain).',
      synopsis: 'Explore late Anglo-Saxon England’s silver-rich shires, writs, and great earldoms, trace Harold Godwinson’s 1064 Normandy embassy and Tostig’s 1065 exile, and follow the dramatic three-battle climax of 1066 at Gate Fulford, Stamford Bridge, and Hastings.',
      milestones: MILESTONE_SPINE.slice(0, 8).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 9, 10, 4, 8],
    },
    {
      key: 'anglo_saxon_norman_KT2',
      editionId: 'KT2',
      lessonIndices: [4, 5, 6, 7],
      period: '1066–1087',
      accent: '#991b1b', accentDark: '#7f1d1d', accentSoft: '#fee2e2', accentTint: '#fef2f2', secondary: '#0284c7',
      coverTitle: 'Securing the Kingdom',
      coverSubtitle: 'Berkhamsted, Marcher Earldoms, Castles, Rebellions, Harrying of the North & 1075',
      heroImage: '/images/anglo_saxon_norman/l06_banner_ely_cathedral_fens.jpg',
      heroCaption: 'Ely rising above the Cambridgeshire Fens, where Hereward the Wake and Earl Morcar led the final Anglo-Saxon rebellion in 1070–71 (CC BY-SA 2.0).',
      synopsis: 'Follow how King William turned victory at Hastings into permanent control: from Berkhamsted, Marcher earldoms, and 500 motte-and-bailey castles to crushing rebellions at Exeter, York, and Ely, the winter Harrying of the North, 95% land transfer, and the 1075 Revolt of the Earls.',
      milestones: MILESTONE_SPINE.slice(6, 14).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [2, 3, 4, 5, 6, 7],
    },
    {
      key: 'anglo_saxon_norman_KT3',
      editionId: 'KT3',
      lessonIndices: [8, 9, 10, 11],
      period: '1066–1088',
      accent: '#1e3a8a', accentDark: '#172554', accentSoft: '#dbeafe', accentTint: '#eff6ff', secondary: '#b45309',
      coverTitle: 'Norman England, 1066–88',
      coverSubtitle: 'Feudalism, Sheriffs, Lanfranc’s Church, Odo, Forest Laws, Domesday Book & 1088',
      heroImage: '/images/anglo_saxon_norman/l11_banner_great_domesday_book.jpg',
      heroCaption: 'Great Domesday Book entry (1086) recording 1066 and 1086 values, ploughs, villeins, and woodland across Archbishop Lanfranc’s Croydon manor (Public Domain).',
      synopsis: 'Examine the institutional and cultural transformation of Norman England: conditional feudal hierarchy, 5,000 knights, baron-sheriffs, Lanfranc’s Romanesque Church reforms, French-speaking chivalry, Odo’s arrest, blinding Forest laws, the 1086 Domesday Book, and William Rufus’s 1088 victory.',
      milestones: MILESTONE_SPINE.slice(10, 16).concat(MILESTONE_SPINE.slice(6, 8)).slice(0, 8).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [10, 11, 12, 13, 7, 8],
    },
  ];

  for (const kc of ktConfigs) {
    const terms = kc.lessonIndices.flatMap((li) => unitData.lessons[li].vocab.slice(0, 2)).map((v) => ({
      term: v.term,
      def: v.definition,
    }));
    const shortRoleMap = {
      'Edward the Confessor': 'Anglo-Saxon King',
      'Harold II Godwinson': 'Earl of Wessex & King',
      'William I (the Conqueror)': 'Duke & Norman King',
      'Harald Hardrada': 'Norwegian Claimant',
      'Tostig Godwinson': 'Exiled Northern Earl',
      'Edgar the Aethling': 'Anglo-Saxon Prince',
      'Earls Edwin & Morcar': 'Mercian & Northern Earls',
      'Hereward the Wake': 'Ely Resistance Leader',
      'Earl Waltheof': 'Last English Earl',
      'Countess Gytha': 'Godwin Matriarch',
      'Archbishop Stigand': 'Deposed Archbishop',
      'Archbishop Lanfranc': 'Reformist Archbishop',
      'Bishop Odo of Bayeux': 'Earl of Kent & Regent',
      'Robert Curthose': 'Eldest Son & Duke',
      'William II (Rufus)': 'Successor King (1087)',
    };
    const figures = kc.figIdx.map((fi) => {
      const f = unitData.key_individuals[fi];
      const shortRole = shortRoleMap[f.name] || String(f.role || '').slice(0, 22).trim();
      return { name: f.name, role: shortRole, detail: f.significance };
    });

    TEXTBOOK_UNIT_REGISTRY[kc.key] = {
      key: kc.key,
      unitId: 'anglo_saxon_norman',
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `anglo_saxon_norman_textbook_${kc.editionId}.pdf`,
      seriesKicker: `PEARSON EDEXCEL GCSE (9–1) · PAPER 2 OPTION B1 · KEY TOPIC ${kc.editionId.slice(2)}`,
      unitKicker: `ANGLO-SAXON & NORMAN ENGLAND · ${kc.editionId} (${kc.period})`,
      coverTitle: kc.coverTitle,
      coverSubtitle: kc.coverSubtitle,
      period: kc.period,
      accent: kc.accent,
      accentDark: kc.accentDark,
      accentSoft: kc.accentSoft,
      accentTint: kc.accentTint,
      secondary: kc.secondary,
      heroImage: kc.heroImage,
      heroLayout: 'wide',
      heroFit: 'contain',
      heroBg: '#1c1917',
      heroCaption: kc.heroCaption,
      synopsis: kc.synopsis,
      driveTargets: [],
      desktopSandboxName: null,
      milestonesHeading: `Eight Defining Turning Points of ${kc.editionId} (${kc.period})`,
      milestonesSub: kc.coverSubtitle,
      milestones: kc.milestones,
      referencePage: {
        kicker: `SPECIFICATION DOSSIER · KEY INDIVIDUALS & CORE TERMINOLOGY (${kc.editionId})`,
        heading: `Key Historical Figures & Core Concepts (${kc.period})`,
        figures,
        terms,
      },
    };
  }
}

async function main() {
  console.log('======================================================================');
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p KT TEXTBOOKS (1HI0/B1)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  const htmlContent = buildAsnTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'anglo_saxon_norman');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'anglo_saxon_norman');
  const pdfOutputDir = path.join(ROOT_DIR, 'public', 'pdfs');

  fs.mkdirSync(htmlOutputDir, { recursive: true });
  fs.mkdirSync(rootHtmlOutputDir, { recursive: true });
  fs.mkdirSync(pdfOutputDir, { recursive: true });

  const htmlPath = path.join(htmlOutputDir, 'textbook_UNIFIED.html');
  const rootHtmlPath = path.join(rootHtmlOutputDir, 'textbook_UNIFIED.html');
  fs.writeFileSync(htmlPath, htmlContent, 'utf8');
  fs.writeFileSync(rootHtmlPath, htmlContent, 'utf8');
  fs.writeFileSync(path.join(htmlOutputDir, 'textbook.html'), htmlContent, 'utf8');
  fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook.html'), htmlContent, 'utf8');

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
    await page.goto('file://' + htmlPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'] });
    await page.evaluateHandle('document.fonts.ready');

    await page.evaluate(() => {
      if (typeof autoFitCoverBlurb === 'function') autoFitCoverBlurb();
      if (typeof autoFitCoverEnquiries === 'function') autoFitCoverEnquiries();
      const p1 = document.querySelector('#page-1');
      if (p1) {
        p1.querySelectorAll('.aw-cov-enq-title').forEach((el) => { el.style.fontSize = '7.7pt'; });
        p1.querySelectorAll('.aw-cov-enq-q').forEach((el) => { el.style.fontSize = '7.5pt'; el.style.lineHeight = '1.14'; });
        p1.querySelectorAll('.aw-cov-enq-card span').forEach((el) => {
          if (!el.classList.contains('aw-cov-enq-title')) el.style.fontSize = '7.5pt';
        });
        p1.querySelectorAll('.cover-curriculum-strip, .cover-footer-meta').forEach((el) => {
          el.style.fontSize = '7.5pt';
          el.style.whiteSpace = 'normal';
          el.style.flexWrap = 'wrap';
          el.style.gap = '3px 8px';
        });
        p1.querySelectorAll('.cover-curriculum-strip span, .cover-footer-meta span').forEach((s) => {
          s.style.whiteSpace = 'normal';
        });
        const grid = p1.querySelector('#cover-enquiries-grid');
        if (grid) grid.style.gap = '2.5px 6px';
        p1.querySelectorAll('.aw-cov-enq-card').forEach((c) => { c.style.padding = '2px 5px'; });
        const hero = p1.querySelector('.cover-hero-img-box, .cover-hero-wrap');
        const syn = p1.querySelector('.cover-synopsis-card');
        if (syn) syn.style.padding = '8px 12px';
        p1.querySelectorAll('.cover-synopsis-body p').forEach((p) => { p.style.fontSize = '9.0pt'; p.style.lineHeight = '1.34'; p.style.marginBottom = '3px'; });
        if (hero && p1.scrollHeight > p1.clientHeight) {
          hero.style.height = '62mm';
        }
      }
      if (typeof autoFitInsideCoverDirectory === 'function') autoFitInsideCoverDirectory();
      if (typeof autoFitPage3Milestones === 'function') autoFitPage3Milestones();
      if (typeof autoFitSpreadTypography === 'function') autoFitSpreadTypography();
    });

    await new Promise((r) => setTimeout(r, 800));
    const calibratedHtml = await page.content();
    fs.writeFileSync(htmlPath, calibratedHtml, 'utf8');
    fs.writeFileSync(rootHtmlPath, calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(htmlOutputDir, 'textbook.html'), calibratedHtml, 'utf8');
    fs.writeFileSync(path.join(rootHtmlOutputDir, 'textbook.html'), calibratedHtml, 'utf8');

    const auditResults = await auditPageBudget(page, {
      maxPages: 28,
      exactPageCount: 28,
      footerVoidWarningThresholdPx: 45,
      pageSelector: '.a4-page',
    });
    printSpaceAuditReport(auditResults, 'anglo_saxon_norman/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('Anglo-Saxon & Norman 28-page reprographic audit failed');
    }

    const pdfPath = path.join(pdfOutputDir, 'anglo_saxon_norman_textbook.pdf');
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    await page.close();

    const parsed = await pdfParse(fs.readFileSync(pdfPath));
    if (parsed.numpages !== 28) {
      throw new Error('Skia page count mismatch on 28p Master Textbook: expected 28, got ' + parsed.numpages);
    }
    console.log(`✅ Compiled & Verified 28-Page Master Textbook (${parsed.numpages}/28p) -> ${pdfPath}`);

    // Now compile the 3 x 12-Page Slim Key Topic Textbooks via compileUnit()
    if (!process.argv.includes('--master-only')) {
      registerKtBookletsInMemory(unitData);
      for (const ktKey of ['anglo_saxon_norman_KT1', 'anglo_saxon_norman_KT2', 'anglo_saxon_norman_KT3']) {
        await compileUnit(ktKey, browser);
        // Clean up any QA screenshot artifacts compileUnit may place in scripts/qa_screenshots/anglo_saxon_norman*
        const qaDir = path.join(__dirname, 'qa_screenshots', ktKey);
        if (fs.existsSync(qaDir)) fs.rmSync(qaDir, { recursive: true, force: true });
      }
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

module.exports = { buildAsnTextbookHtml, main };
