/**
 * scripts/render_aqa_norman_england_28page_master_textbook.cjs
 *
 * Compiles BOTH:
 *  1. Unified 28-Page Master Classroom Textbook -> `public/pdfs/aqa_norman_england_textbook.pdf`
 *     (Page 1 Cover, Page 2 Spec Directory, Page 3 Zero-Maps 16-Milestone Spine,
 *      Pages 4–27 12 Pure Narrative Spreads [Parts 1–3], Page 28 60-Q Retrieval Quiz)
 *  2. 3 x 12-Page Slim Part/Key Topic Textbooks -> `public/pdfs/aqa_norman_england_textbook_KT1..KT3.pdf`
 *     via `compile_master_textbook.cjs` (`12p_4spreads`, in-memory registry only)
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');

function loadAqaPatchedCompileUnit() {
  const cmtPath = path.join(__dirname, 'compile_master_textbook.cjs');
  const src = fs
    .readFileSync(cmtPath, 'utf8')
    .replace(
      'HistoryStep · Independent Publication for Pearson Edexcel GCSE (Not Endorsed by Pearson)',
      'HistoryStep · Independent Publication for AQA GCSE 8145/2B/A (Not Endorsed by AQA)',
    );
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', src);
  fn(require, mod, mod.exports, __dirname, cmtPath);
  return mod.exports.compileUnit;
}
const compileUnit = loadAqaPatchedCompileUnit();

const ROOT_DIR = path.resolve(__dirname, '..');
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\af555b65-e764-4e7f-bf24-18e930dbf7bc\\scratch\\print_previews_aqa_norman';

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
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'aqa_norman_england.json'), 'utf8'));
}

const MILESTONE_SPINE = [
  { date: 'Jan 1066', title: 'Death of Edward the Confessor & Coronation of Harold II', desc: 'Childless King Edward dies on 5 January; the Witan elects experienced Earl Harold Godwinson rather than young Edgar Ætheling, sparking rival claims.' },
  { date: 'Sep 1066', title: 'Battles of Fulford Gate & Stamford Bridge in Yorkshire', desc: 'Harald Hardrada and Tostig crush Edwin and Morcar at Fulford before Harold II marches north 190 miles to destroy the Viking host at Stamford Bridge.' },
  { date: '14 Oct 1066', title: 'Battle of Hastings: Norman Combined Arms Break the Shieldwall', desc: 'Marching south exhausted, Harold’s housecarls hold Senlac Ridge for hours until Norman archers, cavalry, feigned retreats, and Harold’s death seal victory.' },
  { date: 'Dec 1066', title: 'Submission at Berkhamsted & Coronation at Westminster', desc: 'After terrorising south-east shires and isolating London, William accepts English noble submission and is crowned king on Christmas Day.' },
  { date: '1067–1070', title: 'Motte-and-Bailey Castles, Exeter Siege & the Harrying of the North', desc: 'Facing rebellions across the West, North, and Fenland Ely, William secures towns with castles and ravages Yorkshire crops and villages in winter 1069–70.' },
  { date: '1070–1076', title: 'Council of Winchester & Archbishop Lanfranc’s Church Reforms', desc: 'Reforming Archbishop Lanfranc replaces Stigand, enforces clerical celibacy, bans simony, creates Church courts, and shifts sees from villages to major cities.' },
  { date: '1075–1077', title: 'Revolt of the Earls & Foundation of Lewes Cluniac Priory', desc: 'Waltheof’s betrayal crushes the 1075 earls’ conspiracy while William de Warenne and Gundrada plant England’s first Cluniac priory at Lewes.' },
  { date: '1078–1097', title: 'Construction of the White Tower & Monumental Romanesque Cathedrals', desc: 'Gundulf supervises London’s mighty limestone keep while Normans rebuild Canterbury, Winchester, Ely, and Durham on vast stone arches.' },
  { date: 'c1070–1086', title: 'Feudal Hierarchy, Knight Service & Royal Forest Laws', desc: 'William distributes forfeited English estates in compact fiefs for military knight service and places royal woodlands under harsh Forest law.' },
  { date: '1085–1086', title: 'Gloucester Council & Compilation of the Domesday Book', desc: 'Spurred by Danish invasion fears, royal commissioners survey hides, ploughs, mills, and rents across England to lock in tenure and Danegeld revenue.' },
  { date: '1087–1088', title: 'Death of William I & Baronial Rebellion Against William II Rufus', desc: 'William leaves Normandy to Robert Curthose and England to William II Rufus, who rallies loyal English fyrd troops to crush Odo’s 1088 rising.' },
  { date: 'c1089–1095', title: 'Castle Acre Priory Charter & Towns Growing Around Stone Keeps', desc: 'Normans expand urban markets and wool/silver trade alongside Cluniac daughter-houses like Norfolk’s Castle Acre and Jewish merchant quarters.' },
  { date: '1093–1095', title: 'Anselm Made Archbishop & the Showdown at Rockingham Council', desc: 'Rufus exploits vacant sees via Ranulf Flambard before investing reluctant scholar Anselm, then tries blocking Anselm’s loyalty to Pope Urban II.' },
  { date: '1096–1097', title: 'Robert Curthose Pawns Normandy & Anselm Goes into Exile', desc: 'William II lends 10,000 marks for Robert’s First Crusade pledge while deadlock over papal reform drives Archbishop Anselm out of England.' },
  { date: '1099–1100', title: 'Trial of Ranulf Flambard’s Vacancies & Crisis Before New Forest', desc: 'Chronicles denounce Flambard for squeezing vacant bishoprics and abbeys while Norman rule reaches peak tax strain across England.' },
  { date: 'Aug 1100', title: 'Sudden Death of William II Rufus in the New Forest', desc: 'Struck fatally by a hunting arrow on 2 August 1100, Rufus leaves England to his younger brother Henry I, who recalls Anselm.' },
];

const ENQUIRY_EDITORIAL = [
  { num: 1, ktCode: 'Part 1.1', ktGroup: 'PART 1: CONQUEST & CONTROL (c1066–c1100)', title: 'Causes of Norman Conquest: Rival Claimants & 1066 Crisis', shortTitle: 'Claimants & 1066 Crisis', enquiryQuestion: 'Why did Edward’s death trigger a four-way struggle for the English throne in 1066?', versoSubtitle: 'Part I: Confessor’s Governance, Godwin Wealth & Conflicting Promises', rectoSubtitle: 'Part II: Harold’s Oath, Tostig’s Treason & Four Rival Cases', rectoAnchor: 'No written succession law bound England in 1066, letting Harold II seize Witan backing while Hardrada and Duke William marshalled armed invasion.', densityClass: 'spread-density-medium' },
  { num: 2, ktCode: 'Part 1.2', ktGroup: 'PART 1: CONQUEST & CONTROL (c1066–c1100)', title: 'Military Aspects: Stamford Bridge, Hastings & Tactics (1066)', shortTitle: 'Stamford Bridge & Hastings', enquiryQuestion: 'Why did Harold II win at Stamford Bridge yet fall three weeks later at Hastings?', versoSubtitle: 'Part I: Rapid Northern March, Fulford Recovery & Pevensey Landfall', rectoSubtitle: 'Part II: Senlac Shieldwall, Feigned Retreats & Combined-Arms Shock', rectoAnchor: 'Exhausting twin forced marches stripped Harold’s infantry reserve, yet Norman discipline, knights, archers, and William’s rally broke the line.', densityClass: 'spread-density-medium' },
  { num: 3, ktCode: 'Part 1.3', ktGroup: 'PART 1: CONQUEST & CONTROL (c1066–c1100)', title: 'Establishing Control: Harrying, Castles & Revolts (1067–1075)', shortTitle: 'Harrying, Castles & Revolts', enquiryQuestion: 'How did King William I turn military victory at Hastings into permanent mastery across England?', versoSubtitle: 'Part I: Berkhamsted Submission, Exeter Siege & Motte Network', rectoSubtitle: 'Part II: Harrying of the North, Hereward at Ely & 1075 Earls', rectoAnchor: 'Pairing rapid timber castles and Marcher earldoms with scorched-earth terror in Yorkshire broke fractured English and Anglo-Danish revolts.', densityClass: 'spread-density-medium' },
  { num: 4, ktCode: 'Part 1.4', ktGroup: 'PART 1: CONQUEST & CONTROL (c1066–c1100)', title: 'William I’s Government & William II’s Inheritance (1087–c1100)', shortTitle: 'Government & William II Rufus', enquiryQuestion: 'How did William I govern England, and how securely did William II Rufus rule?', versoSubtitle: 'Part I: Writs, Sheriffs, Writ-Seals & Cross-Channel Kingship', rectoSubtitle: 'Part II: 1087 Split, 1088 Rising, Scotland/Wales & New Forest', rectoAnchor: 'Retaining Anglo-Saxon shires, sheriffs, and royal coinage let William I rule across two lands before Rufus secured his throne with English fyrd aid.', densityClass: 'spread-density-medium' },
  { num: 5, ktCode: 'Part 2.1', ktGroup: 'PART 2: LIFE UNDER THE NORMANS', title: 'Feudalism, Landholding, Lordship & Norman Patronage', shortTitle: 'Feudalism & Lordship', enquiryQuestion: 'How did the Norman feudal system transform landholding, lordship, and England’s aristocracy?', versoSubtitle: 'Part I: Homage, Tenant-in-Chiefs, Subinfeudation & Reliefs', rectoSubtitle: 'Part II: Knight Service quotas, Forfeiture & Dispossessed English', rectoAnchor: 'Replacing 4,000 English thegns with fewer than 200 French barons linked every acre to sworn homage, castle-guard, and military quota.', densityClass: 'spread-density-medium' },
  { num: 6, ktCode: 'Part 2.2', ktGroup: 'PART 2: LIFE UNDER THE NORMANS', title: 'Law, Justice, Forest Laws & the 1086 Domesday Book', shortTitle: 'Law, Forest & Domesday Book', enquiryQuestion: 'How did the legal system, Forest laws, and the Domesday Book tighten Norman royal control?', versoSubtitle: 'Part I: Shire Courts, Honorial Courts, Ordeal by Combat & Murdrum', rectoSubtitle: 'Part II: Royal Forests, Mutilation Penalties & the 1086 Domesday Audit', rectoAnchor: 'Keeping Anglo-Saxon tithings while adding battle ordeals, Murdrum fines, hated Forest laws, and Domesday locked down royal tax and law.', densityClass: 'spread-density-medium' },
  { num: 7, ktCode: 'Part 2.3', ktGroup: 'PART 2: LIFE UNDER THE NORMANS', title: 'Economic & Social Continuity and Change in Rural Villages', shortTitle: 'Rural Villages & Peasantry', enquiryQuestion: 'How much did daily life really change for ordinary peasants in Norman villages?', versoSubtitle: 'Part I: Seasonal Ploughing, Open Fields & Subsistence Continuity', rectoSubtitle: 'Part II: Rising Manor Rents, Watermill Tolls & Sokemen Unfreedom', rectoAnchor: 'While farming rhythms stayed unchanged, harsher Norman bailiffs raised rents, fenced mills, and pushed free English sokemen down into villeinage.', densityClass: 'spread-density-medium' },
  { num: 8, ktCode: 'Part 2.4', ktGroup: 'PART 2: LIFE UNDER THE NORMANS', title: 'Norman Towns, Trade, Guilds & Cultural Changes (c1066–c1100)', shortTitle: 'Towns, Trade & Language', enquiryQuestion: 'How did Norman rule transform English towns, commerce, architecture, and everyday language?', versoSubtitle: 'Part I: Urban Demolitions, Borough Charters, Wool Markets & Guilds', rectoSubtitle: 'Part II: Anglo-Jewish Moneylending, French Law Terms & Chivalry', rectoAnchor: 'Castle clearances initially scarred towns, yet Cross-Channel wool exports, burgage charters, guilds, and Norman-French court culture spurred growth.', densityClass: 'spread-density-medium' },
  { num: 9, ktCode: 'Part 3.1', ktGroup: 'PART 3: THE NORMAN CHURCH & MONASTICISM', title: 'The Anglo-Saxon Church & Archbishop Lanfranc’s Reforms', shortTitle: 'Lanfranc & Church Reforms', enquiryQuestion: 'Why and how did Archbishop Lanfranc reform and Normanise the English Church after 1070?', versoSubtitle: 'Part I: Stigand’s Pluralism, Winchester 1070 & European Critique', rectoSubtitle: 'Part II: Clerical Celibacy, Archdeacons, Ecclesiastical Courts & Sees', rectoAnchor: 'Lanfranc swept away lax pluralism and married priests via separate Church courts, rural archdeacons, and cathedral moves into fortified towns.', densityClass: 'spread-density-medium' },
  { num: 10, ktCode: 'Part 3.2', ktGroup: 'PART 3: THE NORMAN CHURCH & MONASTICISM', title: 'Monumental Cathedrals, Church Wealth & Cathedral Education', shortTitle: 'Cathedrals, Wealth & Learning', enquiryQuestion: 'How did monumental Romanesque cathedrals, Church wealth, and education reinforce Norman rule?', versoSubtitle: 'Part I: Romanesque Piers, Caen Limestone & Cathedral Building Boom', rectoSubtitle: 'Part II: Vast Church Landholdings, Choir Schools & French Liturgies', rectoAnchor: 'Raising towering stone cathedrals across Winchester, Durham, and Ely displayed God’s backing for conquest while training Latin royal clerks.', densityClass: 'spread-density-medium' },
  { num: 11, ktCode: 'Part 3.3', ktGroup: 'PART 3: THE NORMAN CHURCH & MONASTICISM', title: 'Crown, Papacy, William II Rufus & Archbishop Anselm', shortTitle: 'Rufus, Papacy & Anselm', enquiryQuestion: 'Why did harmonious Crown–Papacy partnership under William I collapse into fierce conflict under William II Rufus?', versoSubtitle: 'Part I: William I’s 1080 Balance & Flambard’s Vacant-See Profiteering', rectoSubtitle: 'Part II: 1093 Anselm Investiture, Rockingham 1095 & 1097 Exile', rectoAnchor: 'Whereas William I balanced Gregory VII’s reforms cleanly, Rufus drained empty bishoprics and tried breaking Anselm’s papal allegiance.', densityClass: 'spread-density-medium' },
  { num: 12, ktCode: 'Part 3.4', ktGroup: 'PART 3: THE NORMAN CHURCH & MONASTICISM', title: 'Norman Monasticism, Cluniac Reform & Everyday Monastic Life', shortTitle: 'Cluniac Reform & Monasticism', enquiryQuestion: 'How did Norman rulers and monks transform English monasteries, learning, and Latin scholarship?', versoSubtitle: 'Part I: Glastonbury Clashes, Lewes Priory & Strict Cluniac Obedience', rectoSubtitle: 'Part II: Rule of St Benedict, Scriptoria, Latin Literacy & Hospitality', rectoAnchor: 'Replacing English abbots with Cluniac and Norman reformers bound English cloisters strictly to continental vows, scholarship, and stone rebuilding.', densityClass: 'spread-density-medium' },
];

function buildQuizQuestionsFromUnit() {
  return {
    card1: [
      'When did childless King Edward the Confessor die, triggering a four-way crisis?',
      'Which body of senior nobles and bishops chose Harold Godwinson as king?',
      'Which fourteen-year-old boy held the closest Wessex royal blood claim in 1066?',
      'Why did Harald Hardrada, King of Norway, claim England in 1066?',
      'Whose treacherous alliance brought Hardrada’s Viking fleet to Yorkshire?',
      'Which two northern earls were defeated by Hardrada at Fulford Gate?',
      'How did Harold II surprise Hardrada at Stamford Bridge on 25 September 1066?',
      'Why had Duke William stayed pinned in Normandy until late September 1066?',
      'Where did Harold II anchor his Anglo-Saxon shieldwall near Hastings?',
      'What Norman combined-arms tactic lured shieldwall defenders down Senlac Hill?',
    ],
    card2: [
      'Where did English bishops and Edwin and Morcar finally submit in December 1066?',
      'Which 1068 western rising led by Gytha did William I break by mining city walls?',
      'Which type of rapid timber fortification anchored Norman control within days?',
      'Who were the three powerful Marcher earls guarding the Welsh frontier?',
      'Why did King William I unleash the Harrying of the North in winter 1069–70?',
      'Which Anglo-Saxon rebel defended marshy Ely with Danish allies in 1070–71?',
      'Which 1075 conspiracy ended with Earl Waltheof’s beheading in Winchester?',
      'How did Anglo-Saxon writs, sheriffs, and the silver penny help William I govern?',
      'Which half-brother led barons in the 1088 rebellion against William II Rufus?',
      'How did Rufus rally English fyrd soldiers to defeat Odo at Rochester?',
    ],
    card3: [
      'Roughly how many French tenants-in-chief replaced 4,000 Anglo-Saxon thegns?',
      'What ceremony saw a vassal kneel unarmed to swear lifelong loyalty to his lord?',
      'How many days a year were knights normally bound to perform royal military service?',
      'What feudal payment did an heir owe the king to inherit his dead father’s estate?',
      'What process saw barons grant portions of land onward to sub-vassal knights?',
      'Which Norman trial settled disputes through armed duel before God’s judgement?',
      'What heavy community fine punished an entire hundred if a dead Norman went unsolved?',
      'What severe mutilation punished peasants who hunted deer inside Royal Forests?',
      'Which midwinter council ordered the 1085–86 Domesday Book survey?',
      'How did Domesday Book strengthen both Norman land tenure and royal taxation?',
    ],
    card4: [
      'What share of ordinary English families stayed peasant farmers after 1066?',
      'Why did many former free sokemen sink into unfree villein status by 1086?',
      'What feudal monopoly forced villagers to grind corn at the lord’s watermill?',
      'Why did York, Lincoln, and London suffer early demolitions after 1066?',
      'What new urban privilege fixed cash rents for townsmen in a royal charter?',
      'Why did Norman kings invite small Anglo-Jewish communities from Rouen into towns?',
      'Which craft associations regulated town standards, prices, and apprenticeships?',
      'What high-status agricultural export linked English towns to Flemish looms?',
      'How did Norman-French replace Old English across royal courts and law?',
      'Which medieval board game reflected new Anglo-Norman knightly leisure culture?',
    ],
    card5: [
      'Why did Rome back Duke William’s 1066 banner against Archbishop Stigand?',
      'What corrupt Church practice involved buying or selling sacred ecclesiastical offices?',
      'What 1070 council saw Papal legates depose Stigand for Archbishop Lanfranc?',
      'Which single surviving Anglo-Saxon bishop held Worcester cleanly until 1095?',
      'Why did Lanfranc create new diocesan Archdeacons and Church courts?',
      'What monastic-inspired rule banned newly ordained English priests from marrying?',
      'Name two rural sees shifted by Lanfranc into fortified Norman urban towns.',
      'How did Romanesque architecture use rounded arches, thick piers, and transepts?',
      'Which pale Normandy quarry supplied fine freestone for major English cathedrals?',
      'What proportion of England’s recorded land belonged to the Church by 1086?',
    ],
    card6: [
      'How did William I’s 1080 reply treat Pope Gregory VII’s demand for fealty?',
      'Which ruthless royal treasurer kept bishoprics vacant to drain revenues for Rufus?',
      'Which pious scholar of Bec became reluctant Archbishop of Canterbury in 1093?',
      'Over which papal claimant did Rufus and Anselm clash at Rockingham in 1095?',
      'Why did Archbishop Anselm choose continental exile in 1097 rather than submit?',
      'Which strict reformed Burgundian abbey inspired England’s Cluniac wave?',
      'Who founded England’s first Cluniac priory at Lewes in 1077?',
      'Why did English monks at Glastonbury resist Norman Abbot Thurstan in 1083?',
      'Which handbook governed daily prayer, silence, reading, and work in abbeys?',
      'Which monastic workshop copied Latin manuscripts, chronicles, and charters?',
    ],
  };
}

function generateInsideFrontCover(unitData) {
  const specData = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', 'aqa_8145_norman_england.json'), 'utf8'),
  );
  const ktTitles = [
    'Part one: The Normans: conquest and control, c1066–c1100',
    'Part two: Life under the Normans',
    'Part three: The Norman Church and monasticism',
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
          <span class="ikt-badge">PART ${ktNum}</span>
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
  const themedStyle = styleMatch[0].replace(
    '</style>',
    `
    :root { --accent-primary: #1b365d; --accent-dark: #0f223d; --accent-gold: #b45309; }
    .front-cover { background: linear-gradient(160deg, #0b192e 0%, #162f52 55%, #1b365d 100%) !important; }
    .cover-spec-pill { background: #b45309 !important; color: #fff !important; }
    .inside-kt-header, .spine-header-strip, .quiz-top-masthead { border-color: #1b365d !important; }
    .ikt-badge, .isr-code, .block-ref, .eq-badge, .anchor-badge { background: #1b365d !important; color: #ffffff !important; border-radius: 3px; }
    .isr-code { padding: 1.5px 6px !important; font-weight: 800 !important; flex-shrink: 0; }
    .ikt-badge { padding: 2px 7px !important; font-weight: 800 !important; flex-shrink: 0; }
    .isr-header { gap: 8px !important; }
    .isr-left { min-width: 0 !important; flex: 1 !important; }
    .isr-pages { white-space: nowrap !important; flex-shrink: 0 !important; color: #1b365d !important; }
    .cover-hero-caption, .cover-synopsis-badge, .cover-synopsis-tag { white-space: nowrap !important; font-size: 7.5pt !important; }
    .cover-hero-caption { white-space: normal !important; line-height: 1.25 !important; font-size: 7.5pt !important; padding: 4px 7px !important; }
    .masthead-title, .masthead-badge, .cover-spec-pill { font-size: 7.6pt !important; }
    .cover-title-group { margin-bottom: 2.2mm !important; }
    .cover-title-group h1 { margin: 1.5mm 0 1mm !important; }
    .cover-synopsis-body p { font-size: 9.0pt !important; line-height: 1.32 !important; }
    .aw-cov-enq-title { font-size: 8.0pt !important; }
    .aw-cov-enq-pp { font-size: 7.5pt !important; }
    .aw-cov-enq-q { font-size: 7.55pt !important; line-height: 1.18 !important; }
    .quiz-page { padding: 8mm 14mm 7mm 14mm !important; }
    .quiz-top-masthead { padding-bottom: 1.2mm !important; margin-bottom: 1.4mm !important; }
    .qtm-title-group p { font-size: 7.6pt !important; }
    .qtm-badge { font-size: 7.5pt !important; }
    .quiz-instructions-banner { font-size: 7.5pt !important; line-height: 1.22 !important; padding: 1.4mm 3mm !important; margin-bottom: 1.6mm !important; }
    .quiz-grid { gap: 2.2mm 10px !important; }
    .quiz-card { padding: 1.8mm 2.8mm !important; }
    .quiz-card-head { padding-bottom: 0.7mm !important; margin-bottom: 1mm !important; }
    .quiz-card-title { font-size: 7.6pt !important; }
    .quiz-card-range { font-size: 7.5pt !important; }
    .quiz-card-list { gap: 1px !important; }
    .quiz-q-item { font-size: 7.5pt !important; line-height: 1.14 !important; }
    .block-header, .block-header *, .sec-head, .sec-head *, .block-title { text-align: left !important; }
    .spine-date-badge { background: #1b365d !important; color: #fff !important; }
    .spine-dot { border-color: #1b365d !important; }
    .quiz-card-head { border-bottom-color: #1b365d !important; }
    .quiz-card-title, .q-num { color: #1b365d !important; }
    .spread-stage-q { break-inside: avoid; break-before: avoid; background: #f0f9ff; border-left: 2.5px solid #1b365d; padding: 3px 6.5px; margin: 4px 0 0 0; border-radius: 0 3px 3px 0; display: flex; align-items: baseline; gap: 5px; line-height: 1.24; }
    .spread-stage-q .sq-kicker { font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; letter-spacing: 0.05em; text-transform: uppercase; color: #1b365d; background: #dbeafe; padding: 1px 4px; border-radius: 2px; flex-shrink: 0; }
    .spread-stage-q .sq-text { font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 700; color: #1b365d; line-height: 1.24; text-align: left; }
    </style>`,
  );
  const patchedScript = scriptMatch[0]
    .replace('let fs = 6.5;', 'let fs = 8.2;')
    .replace('(f - 0.65).toFixed(2)', 'Math.max(7.55, f - 0.5).toFixed(2)')
    .replace('fs > 5.0', 'fs > 7.8')
    .replace('let fs = 8.8;', 'let fs = 9.2;')
    .replace('fs > 6.0', 'fs > 9.0')
    .replace("'p, h2, h3, h4, .block-header, .sec-head, .block-hdr, li'", "'p, h2, h3, h4, .block-header, .sec-head, .block-hdr, .spread-stage-q, li'");
  return { styleBlock: themedStyle, scriptBlock: patchedScript };
}

function buildAqaNormanTextbookHtml() {
  const unitData = loadUnitData();
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image('/images/aqa_norman_england/cover_unit_norman.jpg');
  const insideCoverHtml = generateInsideFrontCover(unitData);
  const QUIZ_QUESTIONS = buildQuizQuestionsFromUnit();

  const coverTocHtml = ENQUIRY_EDITORIAL.map((ed, idx) => {
    const pStart = idx * 2 + 4;
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.97); color: #0f172a; border-radius: 4px; border-left: 3.5px solid #b45309; padding: 4px 7px; display: flex; flex-direction: column; justify-content: center;">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px;">
          <span class="aw-cov-enq-title" style="font-family: var(--font-sans); font-size: 8.0pt; font-weight: 800; color: #0f172a;">${ed.ktCode}: ${esc(ed.shortTitle)}</span>
          <span class="aw-cov-enq-pp" style="font-family: var(--font-sans); font-size: 7.5pt; font-weight: 800; color: #1b365d; white-space: nowrap;">pp. ${pStart}–${pStart + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family: var(--font-body); font-style: italic; font-size: 7.55pt; color: #334155; line-height: 1.18; margin-top: 1.5px;">${esc(ed.enquiryQuestion)}</div>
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
    const rawBlocks = (lesson.narrative_blocks || []).filter((b) => b.text && b.text.trim());

    const wbStages = Array.isArray(lesson.workbook_stages) ? lesson.workbook_stages : [];
    const parsedBlocks = rawBlocks.map((b, bIdx) => {
      const date = b.period || (spStages[bIdx] && spStages[bIdx].date) || '';
      let rawTitle = String((spStages[bIdx] && spStages[bIdx].title) || b.heading || b.theme_heading || b.title || 'Section')
        .replace(/^\d+\.\s*/, '')
        .trim();
      if (date && rawTitle.toLowerCase().startsWith(date.toLowerCase() + ':')) {
        rawTitle = rawTitle.slice(date.length + 1).trim();
      }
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
        <span class="rh-left">NORMAN ENGLAND, c1066&ndash;c1100 &bull; ${config.ktGroup}</span>
        <span class="rh-right">${config.ktCode} &bull; PART I</span>
      </header>
      <div class="enquiry-title-banner">
        <div class="enquiry-meta-row">
          <span class="enquiry-badge">${config.ktCode} &bull; ENQUIRY ${String(num).padStart(2, '0')} &bull; AQA 8145/2B/A</span>
          <span class="enquiry-subtitle-tag">${esc(config.versoSubtitle)}</span>
        </div>
        <h1 class="enquiry-main-title">${esc(config.title)}</h1>
        <div class="enquiry-question-box">
          <span class="eq-badge">KEY ENQUIRY QUESTION</span>
          <span class="eq-text">${esc(config.enquiryQuestion)}</span>
        </div>
      </div>
      <div class="prose-body"><div class="prose-columns">${parsedBlocks.slice(0, 3).map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Norman England, c1066&ndash;c1100 (AQA 8145/2B/A) &bull; Enquiry ${String(num).padStart(2, '0')} Part I</span>
        <span class="page-num">Page ${versoPage} / 28</span>
      </footer>
    </div>

    <div class="a4-page recto textbook-page ${config.densityClass}" data-page="${rectoPage}" id="page-${rectoPage}">
      <header class="page-running-header">
        <span class="rh-left">NORMAN ENGLAND, c1066&ndash;c1100</span>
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
      <div class="prose-body"><div class="prose-columns">${parsedBlocks.slice(3, 5).map(renderBlock).join('')}</div></div>
      <footer class="page-running-footer">
        <span>HistoryStep &bull; Norman England, c1066&ndash;c1100 (AQA 8145/2B/A) &bull; Enquiry ${String(num).padStart(2, '0')} Part II</span>
        <span class="page-num">Page ${rectoPage} / 28</span>
      </footer>
    </div>`;
  });

  const quizCardsConfig = [
    { num: 1, range: 'pp. 4–7 • Enquiries 01–02', title: 'CLAIMANTS, STAMFORD BRIDGE & HASTINGS (1066)', qKey: 'card1' },
    { num: 2, range: 'pp. 8–11 • Enquiries 03–04', title: 'HARRYING, CASTLES, WILLIAM I & WILLIAM II RUFUS', qKey: 'card2' },
    { num: 3, range: 'pp. 12–15 • Enquiries 05–06', title: 'FEUDALISM, JUSTICE, FOREST LAWS & DOMESDAY BOOK', qKey: 'card3' },
    { num: 4, range: 'pp. 16–19 • Enquiries 07–08', title: 'RURAL VILLAGES, TOWNS, TRADE & NORMAN LANGUAGE', qKey: 'card4' },
    { num: 5, range: 'pp. 20–23 • Enquiries 09–10', title: 'LANFRANC’S REFORMS, CATHEDRALS & CHURCH WEALTH', qKey: 'card5' },
    { num: 6, range: 'pp. 24–27 • Enquiries 11–12', title: 'CROWN VS PAPACY, ANSELM & CLUNIAC MONASTICISM', qKey: 'card6' },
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
  <title>Norman England, c1066–c1100 &bull; 28-Page Master Classroom Textbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  ${styleBlock}
</head>
<body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department">
      <span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span>
      <span class="masthead-badge">KEY STAGE 4 &bull; AQA GCSE PAPER 2B (8145/2B/A)</span>
    </header>
    <div class="cover-title-group">
      <span class="cover-spec-pill">c1066 – c1100 &bull; AQA GCSE (9–1) History Paper 2 Section B (8145/2B/A)</span>
      <h1>Norman England</h1>
      <p>c1066–c1100 &bull; Conquest &amp; Control &bull; Life Under the Normans &bull; Church &amp; Monasticism</p>
    </div>
    <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 10px; align-items: stretch; margin-bottom: 2.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom: 0; display: flex; flex-direction: column;">
        <div class="cover-hero-img-box" style="height: 50mm; background: #0f172a; overflow: hidden;">
          <img src="${coverImgData}" alt="Bayeux Tapestry detail showing Norman mailed cavalry charging at the Battle of Hastings, c1070s" style="object-fit: contain; width: 100%; height: 100%;">
        </div>
        <div class="cover-hero-caption" style="flex: 1; display: flex; align-items: center;">
          Plate I: The Bayeux Tapestry, c1070s (Musée de Bayeux / Public Domain) — embroidered chronicle of Duke William’s invasion and Hastings victory.
        </div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom: 0; justify-content: center;">
        <div class="cover-synopsis-header">
          <span class="cover-synopsis-badge">OVERVIEW &bull; c1066–c1100</span>
          <span class="cover-synopsis-tag">CONQUEST, LORDSHIP &amp; CHURCH</span>
        </div>
        <div class="cover-synopsis-body" id="cover-synopsis-body">
          <p>
            From the four-way succession crisis of 1066 to King William II Rufus’s sudden death in 1100, Norman conquest remade England’s crown, aristocracy, castles, and countryside across thirty-four turbulent years.
          </p>
          <p>
            Across twelve narrative enquiries, trace Stamford Bridge, Hastings, and the Harrying of the North; weigh feudal tenure, Forest laws, Domesday Book, and peasant life; and examine Lanfranc’s reforms, Rufus’s clash with Anselm, and Cluniac monasteries.
          </p>
        </div>
      </div>
    </div>
    <div id="cover-enquiries-grid" style="display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: 6px 8px; flex: 1; min-height: 0; align-content: stretch; margin-bottom: 2.5mm;">
      ${coverTocHtml}
    </div>
    <footer class="cover-footer-meta">
      <span>Page 1 &bull; Master Cover</span>
      <span>HistoryStep &bull; Independent Publication (Not Endorsed by AQA)</span>
      <span>Course Specification Directory &bull; Inside Front Cover (p. 2)</span>
    </footer>
  </div>

  <div class="a4-page inside-cover-page" id="page-2" data-page="2">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 2B (8145/2B/A)</span>
      <span class="header-right">INSIDE FRONT COVER &bull; PAGE 2</span>
    </header>
    <div class="inside-cover-header-strip">
      <div class="ichs-title-group">
        <h2>COURSE SPECIFICATION &amp; DISCIPLINARY DIRECTORY</h2>
        <p>Full Syllabus Alignment Across All 12 Canonical Enquiries (Parts 1–3) &bull; AQA 8145/2B/A</p>
      </div>
      <span class="ichs-badge">AQA Specification Word-Lock</span>
    </div>
    <div class="inside-cover-content">${insideCoverHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Norman England, c1066&ndash;c1100 (AQA 8145/2B/A) &bull; Course Specification Directory</span>
      <span class="page-num">Page 2 / 28</span>
    </footer>
  </div>

  <div class="a4-page spine-page" id="page-3" data-page="3">
    <header class="page-running-header">
      <span class="header-left">HISTORYSTEP &bull; MASTER CURRICULUM SERIES</span>
      <span class="header-center">AQA GCSE (9–1) HISTORY &bull; PAPER 2B (8145/2B/A)</span>
      <span class="header-right">CHRONOLOGICAL SPINE &bull; PAGE 3</span>
    </header>
    <div class="spine-header-strip">
      <div class="shs-title-group">
        <h2>MASTER CHRONOLOGICAL MILESTONE SPINE</h2>
        <p>16 Defining Turning Points &amp; Causal Dominoes (c1066–c1100) &bull; Advance Organiser</p>
      </div>
      <span class="shs-badge">Causal Turning Points</span>
    </div>
    <div class="spine-container">${milestoneItemsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Norman England, c1066&ndash;c1100 (AQA 8145/2B/A) &bull; Master Chronological Milestone Spine</span>
      <span class="page-num">Page 3 / 28</span>
    </footer>
  </div>

  ${spreadsHtml}

  <div class="a4-page quiz-page" id="page-28" data-page="28">
    <header class="quiz-top-masthead">
      <div class="qtm-title-group">
        <h2>MASTER KNOWLEDGE RETRIEVAL QUIZ</h2>
        <p>60 Essential Recall Questions &bull; Norman England, c1066–c1100</p>
      </div>
      <span class="qtm-badge">Partner Quiz or Solo Practice</span>
    </header>
    <div class="quiz-instructions-banner">
      <strong>Active Recall Protocol:</strong> Work systematically with a study partner or complete solo in your revision notebook. Each topic card targets 10 core specification facts, individuals, and turning points explained across the 12 narrative spreads. <em>(Zero answers printed.)</em>
    </div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer">
      <span>HistoryStep &bull; Norman England, c1066&ndash;c1100 (AQA 8145/2B/A) &bull; Master Knowledge Retrieval Quiz</span>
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
      key: 'aqa_norman_england_KT1',
      editionId: 'KT1',
      lessonIndices: [0, 1, 2, 3],
      period: 'c1066–c1100',
      accent: '#1b365d', accentDark: '#0f223d', accentSoft: '#dbeafe', accentTint: '#eff6ff', secondary: '#b45309',
      coverTitle: 'Normans: Conquest & Control',
      coverSubtitle: '1066 Claimants, Stamford Bridge, Hastings, Harrying, Castles & William II Rufus',
      heroImage: '/images/aqa_norman_england/l02_bayeux_william_unmasks.jpg',
      heroCaption: 'Bayeux Tapestry Scene 55 (Public Domain) — Duke William lifts his nasal helmet at Hastings to rally wavering troops before breaking the English shieldwall.',
      synopsis: 'Follow the dramatic crisis from Edward the Confessor’s death through Stamford Bridge and Hastings, timber motte-and-bailey castles, the Harrying of the North, and William II Rufus surviving the 1088 Baronial Rebellion until 1100.',
      milestones: [
        MILESTONE_SPINE[0],
        MILESTONE_SPINE[1],
        MILESTONE_SPINE[2],
        MILESTONE_SPINE[3],
        MILESTONE_SPINE[4],
        { date: '1075', title: 'Revolt of the Earls & Beheading of Waltheof', desc: 'Norman barons Roger de Breteuil and Ralph de Gael join Waltheof in rebellion, yet loyal bishops and sheriff armies isolate and crush the rising.' },
        MILESTONE_SPINE[10],
        MILESTONE_SPINE[15],
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [0, 1, 2, 5, 6, 10],
    },
    {
      key: 'aqa_norman_england_KT2',
      editionId: 'KT2',
      lessonIndices: [4, 5, 6, 7],
      period: 'c1066–c1100',
      accent: '#047857', accentDark: '#064e3b', accentSoft: '#d1fae5', accentTint: '#ecfdf5', secondary: '#b45309',
      coverTitle: 'Life Under the Normans',
      coverSubtitle: 'Feudalism, Justice, Forest Laws, 1086 Domesday Book, Villages, Towns & Trade',
      heroImage: '/images/aqa_norman_england/l06_domesday_yorkshire.jpg',
      heroCaption: 'Great Domesday Book folio in red and black Latin ink, 1086 (The National Archives / Public Domain) — recording hides, mills, and rents nationwide.',
      synopsis: 'Examine how feudal homage, knight service, trial by combat, Murdrum fines, Royal Forest laws, and the 1086 Domesday survey transformed aristocratic power, while testing village continuity against borough charters and French court culture.',
      milestones: [
        MILESTONE_SPINE[8],
        { date: 'c1070–1086', title: 'Honorial Courts, Murdrum Fines & Battle Ordeals', desc: 'Normans preserve local shire and hundred justice while adding noble honorial courts, trial by battle, and collective Murdrum penalties.' },
        { date: '1079', title: 'Creation of the New Forest Hunting Preserve', desc: 'William I places southern Hampshire woodlands under strict Forest law, punishing deer poachers with blinding and peasant evictions.' },
        MILESTONE_SPINE[9],
        { date: '1086', title: 'Sokemen Squeezed & Mill Monopolies Tightened', desc: 'Domesday entries reveal higher manor renders, mandatory lordly watermill dues, and former free English peasants recorded as villeins.' },
        { date: '1070–1100', title: 'Royal Charters & Jewish Quarter in Towns', desc: 'Urban settlements recover around Norman stone keeps as sheep-wool exports, craft guilds, and Rouen Jewish financiers expand commerce.' },
        { date: '1087–1100', title: 'Anglo-Norman Chivalry, Castles & Law French', desc: 'French replaces English across elite courts and charters, though English farmers keep everyday speech alive in the countryside.' },
        { date: '1100', title: 'Charter of Liberties Pledges Moderation Under Henry I', desc: 'William II Rufus’s successor vows to end arbitrary feudal reliefs and Forest abuse, confirming how deeply Norman dues bit landowners.' },
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [9, 8, 17, 7, 4, 3],
    },
    {
      key: 'aqa_norman_england_KT3',
      editionId: 'KT3',
      lessonIndices: [8, 9, 10, 11],
      period: 'c1066–c1100',
      accent: '#7c2d12', accentDark: '#431407', accentSoft: '#ffedd5', accentTint: '#fff7ed', secondary: '#b45309',
      coverTitle: 'Norman Church & Monasticism',
      coverSubtitle: 'Lanfranc’s Reforms, Romanesque Cathedrals, Crown vs Papacy, Rufus, Anselm & Cluniac Abbeys',
      heroImage: '/images/aqa_norman_england/l10_winchester_transept.jpg',
      heroCaption: 'Romanesque arches of Winchester Cathedral transept, begun 1079 (CC BY-SA / Public Domain) — monumental stone symbol of Norman Church authority.',
      synopsis: 'Explore Archbishop Lanfranc’s sweeping 1070–89 reforms, Romanesque cathedral building and Church wealth, William II Rufus and Ranulf Flambard’s fierce clash with Anselm at the 1095 Council of Rockingham, and the Cluniac monastic revival.',
      milestones: [
        { date: '1066–1070', title: 'Stigand Deposed at the Council of Winchester', desc: 'Papal legates remove pluralist Archbishop Stigand and appoint Lanfranc of Bec, opening systematic Norman replacement of English bishops.' },
        MILESTONE_SPINE[5],
        MILESTONE_SPINE[6],
        MILESTONE_SPINE[7],
        { date: '1080', title: 'William I Refuses Fealty to Pope Gregory VII', desc: 'William pays customary Peter’s Pence cleanly yet draws a clear line rejecting papal overlordship over the English Crown.' },
        MILESTONE_SPINE[12],
        MILESTONE_SPINE[13],
        MILESTONE_SPINE[14],
      ].map((m, i) => ({ date: m.date, stage: `Enquiry ${Math.min(4, Math.floor(i / 2) + 1)}`, title: m.title, desc: m.desc })),
      figIdx: [13, 14, 15, 16, 12, 11],
    },
  ];

  for (const kc of ktConfigs) {
    const terms = kc.lessonIndices.flatMap((li) => unitData.lessons[li].vocab.slice(0, 2)).map((v) => ({
      term: v.term,
      def: v.definition,
    }));
    const figures = kc.figIdx.map((fi) => {
      const f = unitData.key_individuals[fi];
      const shortRole = String(f.role || '').slice(0, 26).trim();
      return { name: f.name, role: shortRole, detail: f.significance };
    });

    TEXTBOOK_UNIT_REGISTRY[kc.key] = {
      key: kc.key,
      unitId: 'aqa_norman_england',
      editionId: kc.editionId,
      template: '12p_4spreads',
      lessonIndices: kc.lessonIndices,
      htmlNames: [`textbook_${kc.editionId}_PUBLISHER.html`, `textbook_${kc.editionId}.html`],
      pdfName: `aqa_norman_england_textbook_${kc.editionId}.pdf`,
      seriesKicker: `AQA GCSE (9–1) HISTORY · PAPER 2B (8145/2B/A) · PART ${kc.editionId.slice(2)}`,
      unitKicker: `NORMAN ENGLAND, c1066–c1100 · ${kc.editionId} (${kc.period})`,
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
      heroBg: '#0f172a',
      heroCaption: kc.heroCaption,
      synopsis: kc.synopsis,
      driveTargets: [],
      desktopSandboxName: null,
      milestonesHeading: `Eight Defining Turning Points of Part ${kc.editionId.slice(2)} (${kc.period})`,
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
  console.log('🏛️ COMPILING 28-PAGE MASTER TEXTBOOK + 3x 12p PART TEXTBOOKS (AQA 8145/2B/A)');
  console.log('======================================================================\n');

  const unitData = loadUnitData();
  const htmlContent = buildAqaNormanTextbookHtml();
  const htmlOutputDir = path.join(ROOT_DIR, 'public', 'units', 'aqa_norman_england');
  const rootHtmlOutputDir = path.join(ROOT_DIR, 'units', 'aqa_norman_england');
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
    printSpaceAuditReport(auditResults, 'aqa_norman_england/textbook_UNIFIED.html');
    if (auditResults.hasErrors) {
      throw new Error('AQA Norman England 28-page Master Textbook reprographic audit failed');
    }

    for (const pNum of [1, 2, 3, 4, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_norman_tb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }

    const pdfPath = path.join(pdfOutputDir, 'aqa_norman_england_textbook.pdf');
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
    const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
    console.log(`✅ Compiled & Verified 28-Page Master Textbook (${parsed.numpages}/28p, ${mb} MB) -> ${pdfPath}`);

    registerKtBookletsInMemory(unitData);
    for (const ktKey of ['aqa_norman_england_KT1', 'aqa_norman_england_KT2', 'aqa_norman_england_KT3']) {
      await compileUnit(ktKey, browser);
      const qaDir = path.join(__dirname, 'qa_screenshots', ktKey);
      if (fs.existsSync(qaDir)) fs.rmSync(qaDir, { recursive: true, force: true });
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

module.exports = { buildAqaNormanTextbookHtml, main };
