/**
 * scripts/render_richard_and_john_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/richard_and_john_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine, Pages 4–27 12 Pure Narrative Spreads, Page 28 60-Q Quiz)
 *  2. 3 x 12-Page Slim Key Topic Textbooks -> `public/pdfs/richard_and_john_textbook_KT1..KT3.pdf`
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
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\d89c1a44-38c2-4785-ba26-c6655f38c2fb\\scratch\\print_previews_rj';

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
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'richard_and_john.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: '1189–1216', title: 'Feudal Hierarchy, Knight Service & Parish Church Authority', desc: 'Land and 40-day knight service flow from the Crown through tenants-in-chief while villeins owe labour and the Church collects tenth tithes.' },
  { date: 'Sep 1189', title: 'Coronation of King Richard I & Antisemitic Riot in London', desc: 'Anointed at Westminster Abbey, Richard swears justice and gathers funds for crusade, yet anti-Jewish violence flares outside the palace.' },
  { date: 'Mar 1190', title: 'The Clifford’s Tower Pogrom & 150 Jewish Deaths at York', desc: 'Indebted Yorkshire gentry led by Richard Malebisse burn debt bonds after besieging York’s Jewish community inside royal Clifford’s Tower.' },
  { date: '1191–1192', title: 'Siege of Acre, Battle of Arsuf & the Treaty of Jaffa', desc: 'Richard captures Cyprus and Acre, defeats Saladin’s cavalry in disciplined march at Arsuf, halts shy of Jerusalem, and signs a 3-year truce.' },
  { date: '1192–1194', title: 'Vienna Capture, 150,000-Mark Ransom & Winchester Return', desc: 'Leopold V arrests shipwrecked Richard; Eleanor and Hubert Walter levy a 25% tax, Cistercian wool, and chalices before Richard crushes John’s revolt.' },
  { date: '1193–1198', title: 'Chief Justiciar Hubert Walter’s Governance, Archae & Peacekeepers', desc: 'Archbishop Walter keeps absent England calm through 1194 Jewish debt Archae registries, Eyre audits, and local knights of the peace.' },
  { date: '1196–1199', title: 'Building Chateau Gaillard & Richard’s Death at Chalus', desc: 'Spending £12,000–£20,000 on concentric Seine fortifications shields Normandy until a French crossbow bolt kills Richard at Chalus (April 1199).' },
  { date: '1199–1203', title: 'John’s Disputed Succession, Isabella & Murder of Arthur', desc: 'Crowned ahead of twelve-year-old Arthur, John loses Lusignan loyalty over Isabella’s marriage before Arthur vanishes at Rouen (1203).' },
  { date: 'Mar–Jun 1204', title: 'Fall of Chateau Gaillard & Capetian Conquest of Normandy', desc: 'After starving Roger de Lacy’s garrison across an eight-month Seine blockade, Philip II breaches Château Gaillard and takes Rouen as John retreats.' },
  { date: '1205–1209', title: 'Canterbury Dispute, 1208 Papal Interdict & Excommunication', desc: 'Refusing Stephen Langton brings Pope Innocent III’s five-year Interdict silencing churches and personal Excommunication while John seizes Church income.' },
  { date: '1207–1210', title: '1207 Thirteenth Tax, Maud de Braose & 66,000-Mark Bristol Tallage', desc: 'Raising ~£60,000 via the thirteenth tax, starving debtor Maud de Braose, and imposing a 66,000-mark tallage on Jews deepens terror across England.' },
  { date: '1212–1213', title: 'Plot of 1212 & Submission to Pandulf as a Papal Fief at Dover', desc: 'Exposing baronial assassination plots while France readies an invasion fleet, John surrenders England to Rome for 1,000 marks yearly (May 1213).' },
  { date: '27 Jul 1214', title: 'Battle of Bouvines & Crumbling of John’s French Alliance', desc: 'Philip II crushes John’s German-Flemish coalition at Bouvines while John flees Poitou, igniting northern baronial tax refusal.' },
  { date: 'May–Aug 1215', title: 'Capture of London, Magna Carta at Runnymede & Papal Annulment', desc: 'Robert FitzWalter’s Army of God seizes London and compels Clauses 39–40 & 61 at Runnymede before Innocent III annuls Magna Carta (August).' },
  { date: 'Oct 1215–16', title: 'First Barons’ War, Rochester Siege & Prince Louis’s Invasion', desc: 'John mines Rochester with pig fat before barons offer the crown to Prince Louis, who captures London as Dover Castle resists.' },
  { date: '1216–1217', title: 'John’s Death, Bristol Charter & William Marshal’s Victory', desc: 'After John dies at Newark (Oct 1216), Protector William Marshal crowns Henry III, reissues Magna Carta at Bristol, and wins at Lincoln and Sandwich.' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'KT 1.1', ktGroup: 'KEY TOPIC 1 (1189–1216)', title: 'The Feudal System & Role of the Church, 1189–1216', shortTitle: 'Feudal System & Church', conciseQuestion: 'How did the feudal pyramid and Church bind England from 1189 to 1216?', enquiryQuestion: 'How did the feudal hierarchy and the medieval Church hold England together between 1189 and 1216?', versoSubtitle: 'Part I: Feudal Hierarchy, Homage, Knight Service & Village Obligations', rectoSubtitle: 'Part II: Royal Forfeiture & the Spiritual Power of the Parish Church', rectoAnchor: 'Land tenure, knight service, and the threat of forfeiture bound barons to the Crown while tithes and salvation anchored every parish.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'KT 1.2', ktGroup: 'KEY TOPIC 1 (1189–1216)', title: 'Kingship, Richard I & King John’s Succession, 1189–1203', shortTitle: 'Kingship & 1199 Succession', conciseQuestion: 'Why was Richard I revered while John’s succession damaged his rule?', enquiryQuestion: 'Why did Richard I command fierce loyalty despite his flaws, while King John’s disputed succession stained his rule?', versoSubtitle: 'Part I: Anointed Coronation Oaths, Chivalry & Richard’s 1189 Route', rectoSubtitle: 'Part II: Richard’s Character vs John’s 1199 Coup & Prince Arthur (1203)', rectoAnchor: 'Richard fulfilled medieval expectations of chivalric triumph; John’s treacherous capture and presumed murder of nephew Arthur broke baronial trust.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'KT 1.3', ktGroup: 'KEY TOPIC 1 (1189–1216)', title: 'Royal Government, Sheriffs & Crown Finances, 1189–1216', shortTitle: 'Sheriffs & Crown Finances', conciseQuestion: 'How did Richard’s absence and John’s presence shape royal government?', enquiryQuestion: 'How did Richard’s absence and John’s presence shape royal government and Crown revenues?', versoSubtitle: 'Part I: Longchamp vs Hubert Walter in Absence; John’s Eyre Supervision', rectoSubtitle: 'Part II: Sheriffs, Feudal Incidents, Scutage & the 1207 Thirteenth Tax', rectoAnchor: 'Trained regent Hubert Walter kept absentee England calm; John’s relentless personal audits, reliefs, and eleven scutages bred simmering anger.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'KT 1.4', ktGroup: 'KEY TOPIC 1 (1189–1216)', title: 'Countryside, Towns & Jews in Medieval England, 1189–1216', shortTitle: 'Towns, Manor & English Jewry', conciseQuestion: 'Why did chartered towns thrive while English Jews faced persecution?', enquiryQuestion: 'How did rural life contrast with towns, and why did Jews face pogroms and royal exploitation?', versoSubtitle: 'Part I: Open-Field Farming & Chartered Boroughs; Jewish Legal Status', rectoSubtitle: 'Part II: 1189–90 London & York Pogroms & John’s 1210 Bristol Tallage', rectoAnchor: 'While royal charters freed bustling merchant towns from feudal control, Crown debt registries exposed Jewish families to pogroms and 66,000-mark extortion.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'KT 2.1', ktGroup: 'KEY TOPIC 2 (1189–1204)', title: 'The Concept of Crusade & England’s Crusading Army, 1187–90', shortTitle: 'Crusade & Richard’s Army', conciseQuestion: 'What inspired English crusaders, and who marched inside Richard’s army?', enquiryQuestion: 'What did crusading mean to medieval England, and who marched inside Richard I’s crusading army?', versoSubtitle: 'Part I: 1187 Hattin Crisis, Papal Indulgence, Baldwin & Saladin Tithe', rectoSubtitle: 'Part II: Knights, Welsh Archers, Templars, Costs & Naval Discipline', rectoAnchor: 'Salvation vows, chivalric pride, and the 10% Saladin Tithe forged an unusually disciplined royal expedition of knights, sailors, sappers, and Templars.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'KT 2.2', ktGroup: 'KEY TOPIC 2 (1189–1204)', title: 'Richard I, Saladin & the Third Crusade, 1189–92', shortTitle: 'Acre, Arsuf & Jerusalem', conciseQuestion: 'Why did Richard I win at Acre and Arsuf yet fail to take Jerusalem?', enquiryQuestion: 'Why did Richard I win at Acre and Arsuf, yet fail to recapture Jerusalem?', versoSubtitle: 'Part I: Sicily, Cyprus, Capture of Acre (1191) & Arsuf Victory', rectoSubtitle: 'Part II: Saladin’s Scorched Earth, Beit Nuba & Treaty of Jaffa (1192)', rectoAnchor: 'Crusader splits after Philip’s exit alongside Saladin’s poisoned wells forced Richard to accept a 3-year coastal truce rather than risk losing Jerusalem.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'KT 2.3', ktGroup: 'KEY TOPIC 2 (1189–1204)', title: 'Richard’s Capture, 150,000-Mark Ransom & Aftermath, 1192–94', shortTitle: 'Capture & 150,000-Mark Ransom', conciseQuestion: 'Why was Richard I captured in 1192, and how heavy was his ransom?', enquiryQuestion: 'Why was Richard I captured returning from Outremer, and how heavy was the ransom’s burden on England?', versoSubtitle: 'Part I: Aquileia Shipwreck, Leopold’s Vienna Arrest & Henry VI’s Demand', rectoSubtitle: 'Part II: 25% Tax, Wool, Chalices, Crushing John & 1194 Crown-Wearing', rectoAnchor: 'Paying 150,000 marks drained English wool, silver, and tax coffers dry—yet Richard instantly forgave John and restored royal majesty at Winchester.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'KT 2.4', ktGroup: 'KEY TOPIC 2 (1189–1204)', title: 'Richard, John, Chateau Gaillard & the Loss of Normandy, 1194–1204', shortTitle: 'Chateau Gaillard & Normandy', conciseQuestion: 'Why was Château Gaillard built, and how did John lose Normandy in 1204?', enquiryQuestion: 'Why did Richard build Chateau Gaillard to save Normandy, and why did John lose both in 1204?', versoSubtitle: 'Part I: Angevin-Capetian Aims & Concentric Engineering at Les Andelys', rectoSubtitle: 'Part II: Le Goulet, Roger de Lacy’s Siege & Why Normandy Fell (1204)', rectoAnchor: 'Not even Europe’s finest concentric stone fortress could hold Normandy once John lost Lusignan and Norman loyalties through Isabella and Arthur’s murder.', densityClass: 'spread-density-medium' },
  { num: 9, ktCode: 'KT 3.1', ktGroup: 'KEY TOPIC 3 (1205–1216)', title: 'King John, Pope Innocent III & the Interdict, 1205–13', shortTitle: 'Papal Interdict & Submission', conciseQuestion: 'Why did John clash with Rome, and how did the Interdict strike England?', enquiryQuestion: 'Why did King John quarrel with the Papacy, and how did the Interdict affect everyday life?', versoSubtitle: 'Part I: Canterbury Election, Stephen Langton & 1208 Church Lockout', rectoSubtitle: 'Part II: Excommunication, Seized Sees & Dover Submission (May 1213)', rectoAnchor: 'Facing French crusade threats and the 1212 plot, John made England a papal fief at Dover—gaining papal protection right before baronial revolt.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'KT 3.2', ktGroup: 'KEY TOPIC 3 (1205–1216)', title: 'Worsening Relations, Financial Impositions & Rebellion, 1204–15', shortTitle: 'Tax Extortion & Bouvines', conciseQuestion: 'Why did John’s baronial ties shatter after taxation and Bouvines?', enquiryQuestion: 'Why did relations between King John and his barons collapse so catastrophically between 1204 and May 1215?', versoSubtitle: 'Part I: Eleven Scutages, Poitevins, Maud de Braose & Plot of 1212', rectoSubtitle: 'Part II: Bouvines Catastrophe (July 1214) & Northern Tax Strike', rectoAnchor: 'Once Bouvines proved 200,000 marks of extortion bought humiliation rather than Normandy, terrified and bankrupt barons chose open rebellion.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'KT 3.3', ktGroup: 'KEY TOPIC 3 (1205–1216)', title: 'Magna Carta, Runnymede & the First Barons’ War, 1215–16', shortTitle: 'Magna Carta & Civil War', conciseQuestion: 'Why did Magna Carta collapse at Runnymede, sparking civil war?', enquiryQuestion: 'Why did Magna Carta fail at Runnymede, and how did the First Barons’ War erupt?', versoSubtitle: 'Part I: Army of God Takes London; Runnymede & Clauses 39–40 / 61', rectoSubtitle: 'Part II: Papal Annulment, Rochester Mine & Prince Louis’s Invasion', rectoAnchor: 'Clause 61’s twenty-five-baron council provoked immediate rejection by John and Innocent III—turning Rochester and London into French-backed civil war.', densityClass: 'spread-density-medium' },
  { num: 12, ktCode: 'KT 3.4', ktGroup: 'KEY TOPIC 3 (1205–1216)', title: 'John’s Death, the 1216 Succession & William Marshal as Protector', shortTitle: '1216 Succession & Marshal', conciseQuestion: 'How did John’s death reshape 1216, and how did William Marshal win?', enquiryQuestion: 'How did John’s death change 1216, and how did William Marshal save Henry III?', versoSubtitle: 'Part I: Wash Disaster, Death at Newark & Boy King’s Gloucester Crown', rectoSubtitle: 'Part II: Bristol Magna Carta, Nicola de la Haye, Lincoln & Sandwich', rectoAnchor: 'Free from hatred of John, William Marshal paired Bristol’s Magna Carta reissue with sharp victories at Lincoln and Sandwich to drive Prince Louis home.', densityClass: 'spread-density-medium' },
];

function truncateQuizLine(str, maxChars = 120) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxChars) return s;
  const cut = s.slice(0, maxChars - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > Math.floor(maxChars * 0.5) ? cut.slice(0, sp) : cut) + '?';
}

function buildQuizQuestionsFromUnit(unitData) {
  const out = {};
  for (let c = 0; c < 6; c++) {
    const lA = unitData.lessons[c * 2];
    const lB = unitData.lessons[c * 2 + 1];
    const pick5 = (l) => (l.quiz || []).slice(0, 5).map((q) => truncateQuizLine(q.question || q.q || '', 120));
    out['card' + (c + 1)] = [...pick5(lA), ...pick5(lB)];
  }
  return out;
}

function generateInsideFrontCover(unitData) {
  const specData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'paper2_b2_richard_and_john.json'), 'utf8'),
  );
  const ktTitles = [
    'Life and Government in England, 1189–1216',
    'Involvements Overseas, 1189–1204',
    'King John’s Downfall, 1205–16',
  ];
  let html = '';
  for (let ktIdx = 0; ktIdx < 3; ktIdx++) {
    const ktNum = ktIdx + 1;
    const ktLessons = unitData.lessons.slice(ktIdx * 4, ktIdx * 4 + 4);
    const topics = (specData.sections[ktIdx] && specData.sections[ktIdx].topics) || [];
    const rowsHtml = ktLessons
      .map((l, idx) => {
        const globalIdx = ktIdx * 4 + idx;
        const ed = ENQUIRY_EDITORIAL[globalIdx];
        const startP = globalIdx * 2 + 4;
        const pages = 'Spread ' + (globalIdx + 1) + ' &bull; pp. ' + startP + '–' + (startP + 1);
        const topObj = topics[idx];
        const specPoint = topObj ? topObj.points.join(' • ') : l.specification_anchor;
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

function extractTemplateParts() {
  const awSrc = fs.readFileSync(path.join(__dirname, 'render_american_west_28page_master_textbook.cjs'), 'utf8');
  const styleMatch = awSrc.match(/<style>[\s\S]*?<\/style>/);
  const scriptMatch = awSrc.match(/<script>[\s\S]*?<\/script>/);
  if (!styleMatch || !scriptMatch) throw new Error('Could not extract CSS/JS from 28p master textbook template');
  const fontFloorOverride = `
    #page-1 .masthead-title,
    #page-1 .masthead-badge,
    #page-1 .cover-spec-pill,
    #page-1 .cover-hero-caption,
    #page-1 .cover-synopsis-badge,
    #page-1 .cover-synopsis-tag,
    #page-1 .cover-footer-meta,
    #page-28 .qtm-title-group p,
    #page-28 .qtm-badge,
    #page-28 .quiz-instructions-banner {
      font-size: 7.6pt !important;
      line-height: 1.2 !important;
    }
    #page-1 .cover-hero-img-box { height: 58mm !important; background: #faf8f5 !important; }
    #page-1 .cover-title-group h1 { font-size: 22pt !important; line-height: 1.05 !important; }
    #page-1 .cover-title-group { margin-bottom: 2mm !important; }
    #page-1 .cover-top-masthead,
    #page-1 .cover-synopsis-header,
    #page-1 .cover-footer-meta { flex-wrap: wrap !important; gap: 4px !important; }
    #page-2 .page-running-header,
    #page-3 .page-running-header { display: flex !important; justify-content: space-between !important; align-items: center !important; flex-wrap: nowrap !important; gap: 8px !important; }
    #page-2 .page-running-header span,
    #page-3 .page-running-header span { white-space: nowrap !important; font-size: 7.5pt !important; width: auto !important; flex: 0 0 auto !important; }
    #page-1 span { white-space: normal !important; max-width: 100% !important; min-width: 0 !important; }
    #page-1 .aw-cov-enq-title,
    #page-1 .aw-cov-enq-q,
    #page-1 #cover-enquiries-grid span { font-size: 7.5pt !important; line-height: 1.13 !important; }
    #page-1 #cover-enquiries-grid { gap: 3px 5px !important; }
    #page-28 .quiz-top-masthead { padding: 4px 10px !important; margin-bottom: 3px !important; }
    #page-28 .quiz-top-masthead h2 { font-size: 13pt !important; }
    #page-28 .quiz-instructions-banner { padding: 3px 8px !important; margin-bottom: 4px !important; }
    #page-28 .quiz-grid { gap: 4px 6px !important; }
    #page-28 .quiz-card { padding: 4px 6px !important; }
    #page-28 .quiz-card-head { margin-bottom: 2px !important; padding-bottom: 1.5px !important; }
    #page-28 .quiz-q-item { font-size: 7.5pt !important; line-height: 1.13 !important; margin-bottom: 1.5px !important; }
    #page-28 .quiz-card-title, #page-28 .quiz-card-range { font-size: 7.5pt !important; }
  </style>`;
  return { styleBlock: styleMatch[0].replace(/<\/style>/, fontFloorOverride), scriptBlock: scriptMatch[0] };
}

function buildRjTextbookHtml() {
  const unitData = loadUnitData();
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image('/images/richard_and_john/unit_cover_richard_john_ms.jpg');
  const insideCoverHtml = generateInsideFrontCover(unitData);
  const QUIZ_QUESTIONS = buildQuizQuestionsFromUnit(unitData);

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.96); color: #0f172a; border-radius: 3px; border-left: 3px solid #1e3a8a; padding: 2.5px 5px; overflow: hidden;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 4px;">
          <span class="aw-cov-enq-title" style="font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; color: #0f172a;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span style="font-family: var(--font-sans); font-size: 7.5pt; font-weight: 700; color: #1e3a8a; white-space: nowrap;">pp. ${pStart}&ndash;${pStart + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family: var(--font-body); font-style: italic; font-size: 7.5pt; color: #334155; line-height: 1.13; margin-top: 1px;">${esc(ed.conciseQuestion || ed.enquiryQuestion)}</div>
      </div>`;
  }).join('');

  const milestoneItemsHtml = MILESTONE_SPINE.map((m) => `
      <div class="spine-item">
        <div class="spine-date-badge">${esc(m.date)}</div>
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
        <span class="rh-left">KING RICHARD I &amp; KING JOHN (1189&ndash;1216) &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; GCSE OPTION B2</span>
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
        <span>HistoryStep &bull; King Richard I &amp; King John (1189&ndash;1216) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">KING RICHARD I &amp; KING JOHN (1189&ndash;1216)</span>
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
        <span>HistoryStep &bull; King Richard I &amp; King John (1189&ndash;1216) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7 • Enquiries 01–02', title: 'FEUDAL SYSTEM, CHURCH & KINGSHIP (1189–1203)', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11 • Enquiries 03–04', title: 'ROYAL GOVERNMENT, TOWNS & ENGLISH JEWRY', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15 • Enquiries 05–06', title: 'THIRD CRUSADE: VÉZELAY, ACRE, ARSUF & JAFFA', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19 • Enquiries 07–08', title: '150,000-MARK RANSOM & LOSS OF NORMANDY', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23 • Enquiries 09–10', title: 'PAPAL INTERDICT, EXACTIONS & BOUVINES (1214)', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27 • Enquiries 11–12', title: 'MAGNA CARTA, BARONS’ WAR & 1216 RECOVERY', qKey: 'card6' },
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
  <title>The reigns of King Richard I and King John, 1189–1216 &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; PEARSON EDEXCEL GCSE OPTION B2</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">1189 – 1216 &bull; Pearson Edexcel GCSE (9–1) History (1HI0/B2)</span>
      <h1>King Richard I &amp; King John</h1>
      <p>Feudal Hierarchy &bull; Third Crusade &amp; Ransom &bull; Loss of Normandy &bull; Interdict, Magna Carta &amp; Barons’ War</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: start; margin-bottom: 2.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0;">
        <div class="cover-hero-img-box" style="height: 58mm; background: #faf8f5;">
          <img src="${coverImgData}" alt="Thirteenth-century illuminated manuscript miniature of King John of England by chronicler Matthew Paris (Historia Anglorum, British Library Royal MS 14 C. VII)" style="object-fit: contain; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption">
          Plate I: Portrait Miniature of King John of England, Historia Anglorum by Matthew Paris (c. 1250, British Library Royal MS 14 C. VII, Public Domain).
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">HISTORICAL OVERVIEW &bull; 1189–1216</span>
          <span class="cover-synopsis-tag">CRUSADE, NORMANDY &amp; MAGNA CARTA</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            When King Richard I took the throne in 1189, medieval England stood bound by feudal homage, parish church tithes, and a formidable Exchequer overseen by Hubert Walter during the king’s long absence on the Third Crusade. Yet antisemitic pogroms at York, victory at Arsuf without Jerusalem, and a 150,000-mark ransom left England taxed heavily even as Richard forged Château Gaillard.
          </p>
          <p>
            After King John seized power over nephew Arthur in 1199, political distrust ruined Normandy’s defence by 1204. Eleven punitive scutages, the five-year Papal Interdict, submission at Dover, and defeat at Bouvines sparked baronial revolt—forcing Magna Carta at Runnymede in June 1215 before William Marshal rescued nine-year-old Henry III during the First Barons’ War.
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
      <span class="header-left">HISTORYSTEP</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) &bull; OPTION B2</span>
      <span class="header-right">INSIDE FRONT COVER &bull; P. 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Key Topics 1–3) &bull; Option B2 (1HI0/B2)</p>
      </div>
      <span class="ichs-badge">Official Specification Alignment</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; King Richard I &amp; King John (1189&ndash;1216) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP</span>
      <span class="header-center">PEARSON EDEXCEL GCSE (9–1) &bull; OPTION B2</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; P. 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (1189–1217) &bull; Advance Organizer</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; King Richard I &amp; King John (1189&ndash;1216) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; King Richard I and King John (1189–1216)</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points explained across the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; King Richard I &amp; King John (1189&ndash;1216) &bull; Master Knowledge Retrieval Quiz</span>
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
      key: 'richard_and_john_KT1',
      editionId: 'KT1',
      lessonIndices: [0, 1, 2, 3],
      period: '1189–1216',
      accent: '#7f1d1d', accentDark: '#450a0a', accentSoft: '#fee2e2', accentTint: '#fef2f2', secondary: '#b45309',
      coverTitle: 'Life & Government in England',
      coverSubtitle: 'Feudal Hierarchy, Angevin Kingship, Sheriffs, Towns & Medieval Jewry',
      heroImage: '/images/richard_and_john/kt1_cover_three_estates_ms.jpg',
      heroCaption: 'Medieval miniature of the Three Estates: cleric, knight, and peasant labourer (British Library Sloane MS 2435, Public Domain).',
      synopsis: 'Examine the feudal hierarchy, knight service, and parish Church, contrast Richard I’s chivalric kingship with John’s tainted 1199 coup, analyse Justiciar Hubert Walter and rising Crown revenues, and investigate countryside vs chartered towns and the 1189–1210 persecution of English Jewry.',
      milestones: MILESTONE_SPINE.slice(0, 6).concat([MILESTONE_SPINE[7], MILESTONE_SPINE[10]]).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 7, 8, 9, 2],
    },
    {
      key: 'richard_and_john_KT2',
      editionId: 'KT2',
      lessonIndices: [4, 5, 6, 7],
      period: '1189–1204',
      accent: '#1e3a8a', accentDark: '#172554', accentSoft: '#dbeafe', accentTint: '#eff6ff', secondary: '#991b1b',
      coverTitle: 'Involvements Overseas',
      coverSubtitle: 'Third Crusade, Acre & Arsuf, Richard’s Ransom & Loss of Normandy',
      heroImage: '/images/richard_and_john/kt2_cover_chateau_gaillard_seine.jpg',
      heroCaption: 'Ruins of King Richard I’s concentric fortress of Château Gaillard overlooking the River Seine at Les Andelys (CC BY-SA 4.0).',
      synopsis: 'Trace why England took the Cross after Hattin, follow Richard I and Saladin across Acre, Arsuf, and the Treaty of Jaffa, measure the heavy burden of Richard’s 150,000-mark ransom, and explain why Château Gaillard and Normandy fell to Philip II in 1204.',
      milestones: [MILESTONE_SPINE[1], MILESTONE_SPINE[3], MILESTONE_SPINE[4], MILESTONE_SPINE[6], MILESTONE_SPINE[7], MILESTONE_SPINE[8], MILESTONE_SPINE[5], MILESTONE_SPINE[0]].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 2, 3, 4, 10, 11],
    },
    {
      key: 'richard_and_john_KT3',
      editionId: 'KT3',
      lessonIndices: [8, 9, 10, 11],
      period: '1205–1216',
      accent: '#065f46', accentDark: '#064e3b', accentSoft: '#d1fae5', accentTint: '#ecfdf5', secondary: '#92400e',
      coverTitle: 'King John’s Downfall',
      coverSubtitle: 'Papal Interdict, Bouvines, Magna Carta, Barons’ War & 1216 Recovery',
      heroImage: '/images/richard_and_john/kt3_cover_magna_carta_1215.jpg',
      heroCaption: 'Original 1215 Latin sheepskin charter of Magna Carta sealed at Runnymede (British Library Cotton MS Augustus II.106, Public Domain).',
      synopsis: 'Investigate King John’s quarrel with Pope Innocent III and five-year Interdict, eleven scutages and arbitrary punishments before Bouvines (1214), Magna Carta’s failure into the First Barons’ War, and how John’s 1216 death allowed Protector William Marshal and Nicola de la Haye to save Henry III.',
      milestones: MILESTONE_SPINE.slice(8, 16).map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [1, 5, 6, 12, 13, 14],
    },
  ];

  const shortRoleMap = {
    'King Richard I (‘Lionheart’)': 'Angevin King (1189–99)',
    'King John (‘Lackland’)': 'Angevin King (1199–1216)',
    'Queen Eleanor of Aquitaine': 'Queen Mother & Regent',
    'King Philip II Augustus of France': 'Capetian Rival King',
    'Sultan Saladin (Salah al-Din Yusuf)': 'Sultan of Egypt & Syria',
    'Pope Innocent III': 'Supreme Pontiff (1198–1216)',
    'William Marshal (Earl of Pembroke)': 'Protector of England (1216–19)',
    'Archbishop Hubert Walter': 'Justiciar & Archbishop',
    'Geoffrey fitz Peter (Earl of Essex)': 'Chief Justiciar (1198–1213)',
    'Benedict of York & England’s Jewish Communities': 'Jewish Financiers & Wards',
    'Archbishop Baldwin & Ordinary English Crusaders': 'English Crusade Preachers & Ranks',
    'Constable Roger de Lacy': 'Defender of Château Gaillard',
    'Archbishop Stephen Langton': 'Archbishop & Runnymede Mediator',
    'Robert FitzWalter (‘Marshal of the Army of God’)': 'Baronial Rebel Leader',
    'Nicola de la Haye (Castellan of Lincoln)': 'Castellan & Sheriff of Lincoln',
    'Prince Louis of France (Later King Louis VIII)': 'Capetian Invader (1216–17)',
  };

  for (const kc of ktConfigs) {
    const terms = kc.lessonIndices.flatMap((li) => unitData.lessons[li].vocab.slice(0, 2)).map((v) => ({
      term: v.term,
      def: v.definition,
    }));
    const figures = kc.figIdx.map((fi) => {
      const f = unitData.key_individuals[fi];
      const shortRole = shortRoleMap[f.name] || String(f.role || '').slice(0, 22).trim();
      return { name: f.name, role: shortRole, detail: f.significance };
    });

    TEXTBOOK_UNIT_REGISTRY[kc.key] = {
      key: kc.key,
      unitId: 'richard_and_john',
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `richard_and_john_textbook_${kc.editionId}.pdf`,
      seriesKicker: `PEARSON EDEXCEL GCSE (9–1) · PAPER 2 OPTION B2 · KEY TOPIC ${kc.editionId.slice(2)}`,
      unitKicker: `KING RICHARD I & KING JOHN · ${kc.editionId} (${kc.period})`,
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
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p KT TEXTBOOKS (1HI0/B2)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  const htmlContent = buildRjTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'richard_and_john');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'richard_and_john');
  const pdfOutputDir = path.join(ROOT_DIR, 'public', 'pdfs');

  fs.mkdirSync(htmlOutputDir, { recursive: true });
  fs.mkdirSync(rootHtmlOutputDir, { recursive: true });
  fs.mkdirSync(pdfOutputDir, { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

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
    printSpaceAuditReport(auditResults, 'richard_and_john/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('Richard I & King John 28-page reprographic audit failed');
    }

    for (const pNum of [1, 2, 3, 4, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `tb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    const pdfPath = path.join(pdfOutputDir, 'richard_and_john_textbook.pdf');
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

    if (!process.argv.includes('--master-only')) {
      registerKtBookletsInMemory(unitData);
      for (const ktKey of ['richard_and_john_KT1', 'richard_and_john_KT2', 'richard_and_john_KT3']) {
        await compileUnit(ktKey, browser);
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

module.exports = { buildRjTextbookHtml, main };
