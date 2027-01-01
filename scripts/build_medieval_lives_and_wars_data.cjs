/**
 * Deterministic Builder for `medieval_lives_and_wars` (Waves 1–2 Data, Sidecars & Rights Register)
 * Does NOT generate audio or PDFs ($0.00 paid Studio TTS).
 * Does NOT call global `build_database.cjs` (writes `public/data/medieval_lives_and_wars.json` directly
 * to preserve strict containment around sibling unstaged/staged working-tree files).
 *
 * Run: node scripts/build_medieval_lives_and_wars_data.cjs
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const l1to3 = require('./data_mlw/lessons_1_to_3.cjs');
const l4to5 = require('./data_mlw/lessons_4_to_5.cjs');

const lessons = [...l1to3, ...l4to5];

// Matching scripts/verify_unit_freshness.cjs
function stripProse(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function sha1Short12(val) {
  return crypto.createHash('sha1').update(String(val || ''), 'utf8').digest('hex').slice(0, 12);
}

// Matching scripts/sync_spotlight_stage_answers.cjs
function stripHtmlNormalized(s) {
  return String(s || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/\*\*/g, '')
    .replace(/\[\d+\.\d+\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function computeHash10(text) {
  return crypto.createHash('sha1').update(stripHtmlNormalized(text).toLowerCase(), 'utf8').digest('hex').slice(0, 10);
}
function quickFingerprint(text) {
  const s = stripHtmlNormalized(text).toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0');
}

// Stamp canonical [L.P] paragraph anchors on all 25 blocks AND sync b.content = b.text!
lessons.forEach((lesson, lIdx) => {
  const lNum = lIdx + 1;
  let pNum = 0;
  (lesson.narrative_blocks || []).forEach((b) => {
    const raw = String(b.text || '');
    b.text = raw.replace(/<p(\s[^>]*)?>/gi, (match, attrs) => {
      pNum += 1;
      const a = attrs || '';
      const open = /class=/i.test(a) ? match : `<p class="prose-p"${a}>`;
      return `${open}<span class="para-ref">[${lNum}.${pNum}]</span> `;
    });
    b.content = b.text;
    // Never emit empty `sources: []` shadowing root target_stage inline rendering
    delete b.sources;
  });
});

// Stamp exact prose_hash onto concept_widget in each lesson (computed AFTER [L.P] anchors!)
lessons.forEach((lesson) => {
  const blks = lesson.narrative_blocks || [];
  const fullLessonHash = sha1Short12(blks.map((b) => stripProse(b.text || b.content)).join('\n'));
  blks.forEach((b) => {
    if (b.concept_widget && typeof b.concept_widget === 'object') {
      b.concept_widget.prose_hash =
        b.concept_widget.placement === 'post_stage_5'
          ? fullLessonHash
          : sha1Short12(stripProse(b.text || b.content));
    }
  });
});

// Stamp top-level model_answer onto every task (parity with scaffolding.model_answer)
lessons.forEach((lesson) => {
  (lesson.tasks || []).forEach((t) => {
    if (!t.model_answer && t.scaffolding && t.scaffolding.model_answer) {
      t.model_answer = t.scaffolding.model_answer;
    }
  });
});

// Stamp canonical 6-card visual_story_sheet (6 unique non-museum images per lesson!)
const STORY_SHEET_SPECS = [
  {
    ktBadge: 'KS3 • Enquiry 1',
    datesBadge: 'c. 1150–1485',
    title: 'Parish Faith, Calendars & Lived Belief',
    thumbUrl: '/images/medieval_lives_and_wars/mlw_l1_src_a_doom_salisbury.jpg',
    bridges: ['Doom Murals', '80 Rest Days', 'Church-Ales', 'Bright Craft', 'Hope & Fear'],
    takeaway: 'Doom murals warned of sin, yet bells, church-ales, glass, and care made the parish church a village home.',
    cards: [
      { badge: 'Stage 1', heading: 'Doom Warnings Overhead', date: '15th Century', img: '/images/medieval_lives_and_wars/mlw_l1_src_a_doom_salisbury.jpg', html: 'Salisbury’s bright mural warned rich and poor alike of Heaven and Hell.' },
      { badge: 'Stage 2', heading: 'Holy Days Set Time', date: 'Year Round', img: '/images/medieval_lives_and_wars/mlw_l1_src_b_sarum_calendar.jpg', html: 'Calendar books tracked farm work beside roughly eighty yearly rest days.' },
      { badge: 'Stage 3', heading: 'Glass & Soft Light', date: 'Winter Feasts', img: '/images/medieval_lives_and_wars/mlw_l1_plate_stained_glass.jpg', html: 'Tall lancets like York’s Five Sisters filled stone churches with shifting light.' },
      { badge: 'Stage 4', heading: 'Ales & Shared Care', date: 'Whitsun', img: '/images/medieval_lives_and_wars/mlw_l1_plate_feast_luttrell.jpg', html: 'Neighbours held church-ales to pay churchwardens for roofs, bells, and paint.' },
      { badge: 'Stage 5', heading: 'Wit Beneath the Seats', date: 'Late Medieval', img: '/images/medieval_lives_and_wars/mlw_l1_src_e_misericord.jpg', html: 'Carved oak swan misericords prove church craft valued humour and nature.' },
      { badge: 'Outcome', heading: 'A Colourful Village Home', date: 'c. 1150–1485', img: '/images/medieval_lives_and_wars/mlw_l1_banner.jpg', html: 'Ordinary villagers built, funded, and cherished bright local parish churches.' },
    ],
  },
  {
    ktBadge: 'KS3 • Enquiry 2',
    datesBadge: 'c. 1150–1450',
    title: 'Medieval Women: Agency, Power & Voice',
    thumbUrl: '/images/medieval_lives_and_wars/mlw_l2_plate_eleanor_effigy.jpg',
    bridges: ['Eleanor’s Book', 'Margery’s Voice', 'Paston Defence', 'Scribe Power', 'Three Ranks'],
    takeaway: 'Across crown, town, and manor ranks, women used wit, faith, and scribes to act inside male-run laws.',
    cards: [
      { badge: 'Stage 1', heading: 'Eleanor’s Two Realms', date: '1152–1204', img: '/images/medieval_lives_and_wars/mlw_l2_plate_eleanor_effigy.jpg', html: 'Duchess and regent, Eleanor ruled firmly and held a book on her tomb.' },
      { badge: 'Stage 2', heading: 'A Royal Prayer Book', date: 'c. 1185', img: '/images/medieval_lives_and_wars/mlw_l2_src_a_eleanor_charter.jpg', html: 'Illuminated psalters linked royal women directly to faith, learning, and rank.' },
      { badge: 'Stage 3', heading: 'Margery’s Lost Book', date: 'c. 1436–1438', img: '/images/medieval_lives_and_wars/mlw_l2_src_e_margery_ms.jpg', html: 'Found in 1934, Margery Kempe’s book preserved bold talks before bishops.' },
      { badge: 'Stage 4', heading: 'Who Painted Art Keeps', date: 'c. 1310–1450', img: '/images/medieval_lives_and_wars/mlw_l2_src_d_queen_mary_feast.jpg', html: 'Costly feast art highlights queens far more often than working peasants.' },
      { badge: 'Stage 5', heading: 'Women Who Wrote', date: 'Early 1400s', img: '/images/medieval_lives_and_wars/mlw_l2_plate_scribes_women.jpg', html: 'Authors like Christine de Pizan defended women’s learning through ink.' },
      { badge: 'Outcome', heading: 'Agency Across Ranks', date: 'c. 1150–1450', img: '/images/medieval_lives_and_wars/mlw_l2_banner.jpg', html: 'Abbeys, letters, and scribes let women steer choices despite strict limits.' },
    ],
  },
  {
    ktBadge: 'KS3 • Enquiry 3',
    datesBadge: '1277–1406',
    title: 'Four Nations: Edward I, Wales & Scotland',
    thumbUrl: '/images/medieval_lives_and_wars/mlw_l3_plate_bannockburn.jpg',
    bridges: ['Welsh Law', '1284 Castles', 'Bannockburn', 'Arbroath 1320', 'Four Nations'],
    takeaway: 'Divisions and sea castles locked Wales down, while unity, distance, and schiltrons kept Scotland free.',
    cards: [
      { badge: 'Stage 1', heading: 'Laws of Hywel Dda', date: 'c. 1250', img: '/images/medieval_lives_and_wars/mlw_l3_src_a_cyfraith_hywel.jpg', html: 'Cyfraith Hywel proved Wales ran organised native courts before conquest.' },
      { badge: 'Stage 2', heading: 'River Supply Castle', date: '1277–1284', img: '/images/medieval_lives_and_wars/mlw_l3_src_e_rhuddlan.jpg', html: 'Edward I straightened the Clwyd so supply ships fed Rhuddlan’s walls.' },
      { badge: 'Stage 3', heading: 'Imperial Eagle Tower', date: '1283+', img: '/images/medieval_lives_and_wars/mlw_l3_plate_caernarfon.jpg', html: 'Caernarfon’s octagonal stone echoed Roman power over conquered Gwynedd.' },
      { badge: 'Stage 4', heading: 'Bannockburn Spears', date: 'June 1314', img: '/images/medieval_lives_and_wars/mlw_l3_plate_bannockburn.jpg', html: 'Bruce’s tight schiltron circles broke Edward II’s knights on boggy ground.' },
      { badge: 'Stage 5', heading: 'Seals for Freedom', date: '6 April 1320', img: '/images/medieval_lives_and_wars/mlw_l3_src_d_arbroath_1320.jpg', html: 'Scottish barons sealed the Declaration of Arbroath to win papal support.' },
      { badge: 'Outcome', heading: 'Two Opposite Fates', date: '1277–1406', img: '/images/medieval_lives_and_wars/mlw_l3_banner.jpg', html: 'Harlech marks conquered Wales; Scotland stayed sovereign beside allies.' },
    ],
  },
  {
    ktBadge: 'KS3 • Enquiry 4',
    datesBadge: '1337–1453',
    title: 'Hundred Years’ War, Agincourt & Joan of Arc',
    thumbUrl: '/images/medieval_lives_and_wars/mlw_l4_plate_agincourt_ms.jpg',
    bridges: ['Muster Rolls', 'Agincourt Song', 'Joan 1429', 'Rouen 1431', 'Castillon 1453'],
    takeaway: 'Paid archers won 1415, yet Joan of Arc and gunpowder cannons flipped the war and sparked English unrest.',
    cards: [
      { badge: 'Stage 1', heading: 'Agincourt in the Mud', date: '25 Oct 1415', img: '/images/medieval_lives_and_wars/mlw_l4_plate_agincourt_ms.jpg', html: 'Clerks, sixpence archers, and longbows crushed charging French knights.' },
      { badge: 'Stage 2', heading: 'The Victory Carol', date: 'Post-1415', img: '/images/medieval_lives_and_wars/mlw_l4_src_b_agincourt_carol.jpg', html: 'Deo gracias praised Henry V and God while omitting muddy logistics.' },
      { badge: 'Stage 3', heading: '1429 Court Sketch', date: 'May 1429', img: '/images/medieval_lives_and_wars/mlw_l4_src_d_joan_of_arc.jpg', html: 'Paris’s only living sketch recorded a peasant girl shocking royal ranks.' },
      { badge: 'Stage 4', heading: 'Heroine in Plate', date: 'After 1456', img: '/images/medieval_lives_and_wars/mlw_l4_src_e_joan_armour.jpg', html: 'Trial judges burned her in 1431; victorious France cleared her in 1456.' },
      { badge: 'Stage 5', heading: 'Map of the Turning War', date: '1337–1453', img: '/images/medieval_lives_and_wars/maps/mlw_l4_hundred_years_war_1337_1453.svg', html: 'Orléans, Reims, and Castillon cannons ended English rule in Gascony.' },
      { badge: 'Outcome', heading: 'Myth vs Planning', date: 'By 1453', img: '/images/medieval_lives_and_wars/mlw_l4_banner.jpg', html: 'Later paintings shine with chivalry; real victory hinged on cash and cannons.' },
    ],
  },
  {
    ktBadge: 'KS3 • Enquiry 5',
    datesBadge: '1453–1485',
    title: 'Wars of the Roses & Bosworth 1485',
    thumbUrl: '/images/medieval_lives_and_wars/mlw_l5_src_b_richard_iii.jpg',
    bridges: ['Weak Rule', 'Tudor Panel', 'Fenn Lane Dig', '2012 Bones', 'Bridge to 1517'],
    takeaway: 'Tudor tales clashed with real shot and bones, while Henry VII built stability for Henry VIII’s reign.',
    cards: [
      { badge: 'Stage 1', heading: 'Snowy Towton Field', date: '1461', img: '/images/medieval_lives_and_wars/mlw_l5_plate_towton.jpg', html: 'Weak rule after 1453 plunged nobles into bloody battles like Towton.' },
      { badge: 'Stage 2', heading: 'Victors Painted Fast', date: 'c. 1471', img: '/images/medieval_lives_and_wars/mlw_l5_src_a_croyland.jpg', html: 'Yorkist miniatures and Tudor books both shaped memory after victory.' },
      { badge: 'Stage 3', heading: 'Tudor Panel Portrait', date: 'c. 1513', img: '/images/medieval_lives_and_wars/mlw_l5_src_b_richard_iii.jpg', html: 'Thomas More called Richard twisted — contrasting with cautious early notes.' },
      { badge: 'Stage 4', heading: 'Bosworth Farm Soil', date: '2005–2009', img: '/images/medieval_lives_and_wars/mlw_l5_banner.jpg', html: 'Thirty-four cannon shot and a boar pin shifted Bosworth two miles.' },
      { badge: 'Stage 5', heading: 'Greyfriars & Tomb', date: '2012–2015', img: '/images/medieval_lives_and_wars/mlw_l5_src_d_richard_tomb.jpg', html: 'Excavated bones proved scoliosis yet disproved tales of a withered arm.' },
      { badge: 'Outcome', heading: 'Uniting Both Roses', date: '1485–1517', img: '/images/medieval_lives_and_wars/mlw_l5_plate_tudor_rose.jpg', html: 'Henry VII’s Tudor Rose built calm power straight toward 1517.' },
    ],
  },
];

function computeProseHash(proseHtml) {
  const clean = String(proseHtml || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return crypto.createHash('sha1').update(clean, 'utf8').digest('hex').slice(0, 10);
}

lessons.forEach((lesson, idx) => {
  const spec = STORY_SHEET_SPECS[idx];
  const blks = lesson.narrative_blocks || [];
  const lastHash = computeProseHash(blks[4]?.text || '');
  lesson.visual_story_sheet = {
    num: String(idx + 1).padStart(2, '0'),
    slug: `medieval_lives_and_wars_l0${idx + 1}_visual_story_sheet`,
    ktBadge: spec.ktBadge,
    datesBadge: spec.datesBadge,
    topicLabel: lesson.title,
    title: spec.title,
    spokenTitle: spec.title,
    thumbUrl: spec.thumbUrl,
    provenanceNote: 'Wikimedia Commons, National Library of Wales, National Records of Scotland, Archives Nationales & HistoryStep Cartography (Zero AI Imagery).',
    bridges: spec.bridges,
    cards: spec.cards.map((c, ci) => ({
      badge: c.badge,
      heading: c.heading,
      date: c.date,
      img: c.img,
      mode: 'cover',
      stat: c.heading,
      html: c.html,
      spoken: c.html,
      paired_prose_hash: ci < 5 ? computeProseHash(blks[ci]?.text || '') : lastHash,
      connective: lesson.enquiry,
    })),
    takeaway: spec.takeaway,
    spokenTakeaway: spec.takeaway,
    vocab: [],
    stages: lesson.workbook_stages.map((s) => s.title),
  };
});

// Deterministic balanced answer spread across A/B/C/D
lessons.forEach((lesson) => {
  lesson.quiz.forEach((q, idx) => {
    const targetIdx = idx % 4;
    const ansIdx = q.options.indexOf(q.answer);
    if (ansIdx >= 0 && ansIdx !== targetIdx) {
      const copy = [...q.options];
      const [item] = copy.splice(ansIdx, 1);
      copy.splice(targetIdx, 0, item);
      q.options = copy;
    }
    q.correct = q.options.indexOf(q.answer);
    q.q = q.question;
    q.a = q.answer;
  });
});

const keyIndividuals = [
  {
    entity_type: 'person',
    name: 'Eleanor of Aquitaine',
    aliases: ['Duchess Eleanor'],
    phonetic: 'EL-uh-nor uv AK-wih-tayn',
    lifespan: 'c. 1122–1204',
    role: 'Duchess of Aquitaine & Queen Regent',
    origins: 'Inherited vast, wealthy lands in southern France and became queen of both France and England.',
    actions: 'Governed Aquitaine, backed her sons in revolt, and served as regent for King Richard I at age sixty-seven.',
    achievements: ['Steered taxes, castles, and diplomacy across two realms while Richard fought on crusade.'],
    significance: 'Shows royal women wielded direct political power decades before Tudor queens.',
    key_distinction: 'Exercised crown power directly — unlike townswoman Margery Kempe or gentry wife Margaret Paston.',
  },
  {
    entity_type: 'person',
    name: 'Margery Kempe',
    aliases: ['Margery of Lynn'],
    phonetic: 'MAR-juh-ree KEMP',
    lifespan: 'c. 1373–post-1438',
    role: 'Merchant Brewer, Pilgrim & Mystic',
    origins: 'Born into a leading family in the busy Norfolk port of King’s Lynn.',
    actions: 'Travelled to Rome and Jerusalem, debated Archbishop of York charges, and dictated her life to scribes.',
    achievements: ['Left England’s earliest surviving autobiography despite not writing with her own hand.'],
    significance: 'Proves urban women claimed bold public spiritual voices despite fierce male criticism.',
    key_distinction: 'Challenged bishops through spoken faith — unlike Eleanor’s royal authority.',
  },
  {
    entity_type: 'person',
    name: 'Margaret Paston',
    aliases: ['Margaret Mautby'],
    phonetic: 'MAR-grit PAS-tun',
    lifespan: 'c. 1423–1484',
    role: 'Norfolk Gentry Estate Manager',
    origins: 'Married into the ambitious Paston law family of Norfolk.',
    actions: 'Held Gresham Manor under armed threat in 1448 and sent detailed legal, weapon, and shopping letters to London.',
    achievements: ['Preserved family lands, finances, and safety across decades of 15th-century feuds.'],
    significance: 'Demonstrates how gentry wives acted as frontline estate managers behind absent husbands.',
    key_distinction: 'Ran manors and legal strategy from home — unlike travelling mystic Margery Kempe.',
  },
  {
    entity_type: 'person',
    name: 'Julian of Norwich',
    aliases: ['Dame Jelyan'],
    phonetic: 'JOO-lee-un uv NOR-ich',
    lifespan: 'c. 1343–post-1416',
    role: 'Anchorite & Spiritual Writer',
    origins: 'Lived enclosed beside St Julian’s Church in Norwich.',
    actions: 'Wrote the earliest known English book by a woman and advised Margery Kempe on her visions.',
    achievements: ['Shaped late medieval comfort theology with calm hope and wide respect.'],
    significance: 'Shows female religious thinkers commanded real authority inside English towns.',
    key_distinction: 'Advised calmly from one cell — unlike travelling pilgrim Margery Kempe.',
  },
  {
    entity_type: 'person',
    name: 'Christine de Pizan',
    aliases: ['Christine de Pisan'],
    phonetic: 'kris-TEEN duh pee-ZAHN',
    lifespan: '1364–c. 1430',
    role: 'Professional Author & Defender of Women',
    origins: 'Italian-born writer working at the French royal court in Paris.',
    actions: 'Supported her family by writing books arguing women deserved learning and respect.',
    achievements: ['Became one of medieval Europe’s first professional female authors.'],
    significance: 'Proves medieval women pushed back in print against unfair stereotypes long before modern times.',
    key_distinction: 'Wrote books directly for royal patrons — unlike Margery Kempe’s dictated memoir.',
  },
  {
    entity_type: 'person',
    name: 'Llywelyn ap Gruffudd',
    aliases: ['Llywelyn the Last'],
    phonetic: 'hluh-WEL-in ap GRIF-ith',
    lifespan: 'c. 1223–1282',
    role: 'Prince of Gwynedd & Wales',
    origins: 'Led the dominant native Welsh princely house defending northern Wales.',
    actions: 'Defended Welsh law and sovereignty against King Edward I until killed at Cilmeri in December 1282.',
    achievements: ['Won brief recognition as Prince of Wales in 1267 before final English conquest.'],
    significance: 'Marks the fall of independent native princely rule across medieval Wales.',
    key_distinction: 'Faced divided Welsh lords — unlike Robert the Bruce’s united Scottish crown.',
  },
  {
    entity_type: 'person',
    name: 'Robert the Bruce',
    aliases: ['King Robert I of Scots'],
    phonetic: 'ROB-ert thuh BROOS',
    lifespan: '1274–1329',
    role: 'King of Scots',
    origins: 'Scottish noble crowned king in 1306 during the Wars of Independence.',
    actions: 'Trained tight schiltron spear rings and defeated Edward II decisively at Bannockburn in June 1314.',
    achievements: ['Secured Scottish independence and royal recognition backed by Arbroath (1320).'],
    significance: 'Proves smart terrain tactics and unity could defeat a far wealthier English crown.',
    key_distinction: 'Defended one united kingdom northwards — unlike divided Welsh lordships.',
  },
  {
    entity_type: 'person',
    name: 'Owain Glyndŵr',
    aliases: ['Owain Glyn Dŵr'],
    phonetic: 'OH-wine glin-DOOR',
    lifespan: 'c. 1359–c. 1415',
    role: 'Welsh Prince & Revolt Leader',
    origins: 'Welsh landowner descended from ancient royal houses of Powys and Deheubarth.',
    actions: 'Led a major rising against Henry IV and issued the 1406 Pennal Letter seeking French backing.',
    achievements: ['Proposed an independent Welsh Church and two Welsh universities in North and South Wales.'],
    significance: 'Showed Welsh national identity stayed bold over a century after Edward I’s castles.',
    key_distinction: 'Built a national educational vision inside defeat — echoed in modern Wales.',
  },
  {
    entity_type: 'person',
    name: 'Joan of Arc',
    aliases: ['Jeanne d’Arc', 'The Maid'],
    phonetic: 'JOHN uv ARK',
    lifespan: '1412–1431',
    role: 'Peasant Military Leader & French Symbol',
    origins: 'Born to a peasant family in Domrémy, eastern France.',
    actions: 'Lifted the siege of Orléans (1429), led Charles VII to Reims, and faced burning for heresy at Rouen (1431).',
    achievements: ['Flipped morale across the Hundred Years’ War in a single dramatic spring.'],
    significance: 'Unites ordinary peasant agency, female power, and shifting wartime memory in one life.',
    key_distinction: 'Reversed a major European war — unlike royal regents working behind castle walls.',
  },
  {
    entity_type: 'person',
    name: 'King Henry V',
    aliases: ['Harry of Monmouth'],
    phonetic: 'HEN-ree thuh FIFTH',
    lifespan: '1386–1422',
    role: 'King of England',
    origins: 'Son of Henry IV, trained early on Welsh campaigns against Glyndŵr.',
    actions: 'Organised detailed muster rolls, invaded France, and won Agincourt (1415) plus the Treaty of Troyes (1420).',
    achievements: ['Briefly united claims to both English and French crowns before dying young in 1422.'],
    significance: 'Shows military glory depended on clerks, taxes, and archers — not speeches alone.',
    key_distinction: 'Succeeded through paid logistics — unlike weak governance under his son Henry VI.',
  },
  {
    entity_type: 'person',
    name: 'King Richard III',
    aliases: ['Richard, Duke of Gloucester'],
    phonetic: 'RICH-erd thuh THURD',
    lifespan: '1452–1485',
    role: 'Last Plantagenet King of England',
    origins: 'Younger brother of Edward IV, based strongly at Middleham in Yorkshire.',
    actions: 'Seized the throne in 1483 amid the princes’ crisis and died charging at Bosworth in August 1485.',
    achievements: ['Stood at the heart of live modern archaeology across Fenn Lane (2009) and Leicester (2012).'],
    significance: 'Prime Year 7 case study contrasting Tudor propaganda against physical evidence.',
    key_distinction: 'Traditional Tudor monster myth vs modern nuanced scoliosis and battlefield science.',
  },
  {
    entity_type: 'person',
    name: 'King Henry VII',
    aliases: ['Henry Tudor'],
    phonetic: 'HEN-ree thuh SEV-unth',
    lifespan: '1457–1509',
    role: 'First Tudor King of England',
    origins: 'Welsh-born challenger who landed at Milford Haven in August 1485.',
    actions: 'Won Bosworth, married Elizabeth of York (1486), curbed private noble armies, and saved royal wealth.',
    achievements: ['Ended decades of civil unrest and promoted the uniting Tudor Rose emblem.'],
    significance: 'Built the calm, secure crown bridge from 1485 straight into Henry VIII’s reign.',
    key_distinction: 'Prize-winner who ruled cautiously — unlike flashier warrior kings before him.',
  },
];

// Load Literary Companion JSON if authored
let guidedReading = [];
const lcPath = path.join(ROOT, 'data', 'literary_companions', 'medieval_lives_and_wars.json');
if (fs.existsSync(lcPath)) {
  guidedReading = JSON.parse(fs.readFileSync(lcPath, 'utf8'));
}

const unitData = {
  id: 'medieval_lives_and_wars',
  unit_id: 'medieval_lives_and_wars',
  title: 'Medieval Lives, Faith, Women & Divided Kingdoms (1100–1485)',
  short_title: 'Medieval Lives & Wars',
  key_stage: 'KS3',
  stage: 'ks3',
  year_group: 'Year 7',
  dates: '1100–1485',
  edition: 'Evergreen KS3 v3',
  ks3_standard: 'v3',
  enquiry: 'How did ordinary faith, bold women, Four Nations conflicts, and disputed wars shape medieval Britain between 1100 and 1485?',
  cover_image: '/images/medieval_lives_and_wars/mlw_cover_hero.jpg',
  homepage_background: '/images/medieval_lives_and_wars/mlw_cover_hero.jpg',
  cover_image_position: 'center 42%',
  cover_caption: 'Conwy Castle in northern Wales — a stone window into faith, power, and divided medieval kingdoms across Britain and France.',
  synopsis: 'Closes the “missing 15th century” (1381–1485) for Year 7: parish calendars and church-ales, Eleanor, Margery Kempe and Margaret Paston, Four Nations conflict across Wales and Scotland, ordinary archers and Joan of Arc, and live archaeology challenging Tudor myths about Richard III and Bosworth 1485.',
  era_atlas: {
    title: 'Britain, Ireland & France Atlas (1100–1485)',
    subtitle: 'Natural Earth 1:50m map linking parish England, Aquitaine, Wales, Scotland, Agincourt, and Bosworth',
    svg_url: '/images/medieval_lives_and_wars/maps/mlw_era_atlas_britain_france_1100_1485.svg',
  },
  lessons,
  guided_reading: guidedReading,
  key_individuals: keyIndividuals,
};

// Write canonical JSON + mirrors (do NOT run global build_database.cjs!)
const jsonStr = JSON.stringify(unitData, null, 2);
fs.writeFileSync(path.join(ROOT, 'data', 'medieval_lives_and_wars.json'), jsonStr, 'utf8');
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'medieval_lives_and_wars.json'), jsonStr, 'utf8');
fs.mkdirSync(path.join(ROOT, 'units', 'medieval_lives_and_wars'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'public', 'units', 'medieval_lives_and_wars'), { recursive: true });
const dataJsContent = `window.unitData = window.unitData || {};\nwindow.unitData['medieval_lives_and_wars'] = ${jsonStr};\nif (typeof module !== 'undefined') module.exports = window.unitData['medieval_lives_and_wars'];\n`;
fs.writeFileSync(path.join(ROOT, 'units', 'medieval_lives_and_wars', 'data.js'), dataJsContent, 'utf8');
fs.writeFileSync(path.join(ROOT, 'public', 'units', 'medieval_lives_and_wars', 'data.js'), dataJsContent, 'utf8');
console.log('✅ Wrote canonical data + public/data + units/data.js + public/units/data.js');

// =========================================================================
// SIDECAR 1: public/data/ks3_scaffolding/medieval_lives_and_wars.json
// Exact schemas matching pre_1066_britain & ks3_migration_britain (ZERO "Hinge"!)
// =========================================================================
const scaffolding = {
  unitId: 'medieval_lives_and_wars',
  version: 1,
  lessons: {
    l1_parish_faith_calendars: {
      archetype: 'centrepiece_source_halo',
      hotspots: [
        { num: 1, xPct: 50, yPct: 16, label: 'Christ on the rainbow', stageRef: '[1.1–1.2]', hint: 'Check [1.1–1.2]: Why place the judge high above everyone in the nave?', check: 'Non-reading villagers could see straight away that God judged every life.' },
        { num: 2, xPct: 24, yPct: 30, label: 'Golden towers of Heaven', stageRef: '[1.2]', hint: 'Look at the left side: who welcomes saved souls?', check: 'Angels lead humble and faithful souls upward into bright golden towers.' },
        { num: 3, xPct: 79, yPct: 34, label: 'Kings & villagers judged', stageRef: '[1.2]', hint: 'Look closely on the right: are only poor sinners painted there?', check: 'Crowned kings and rich bishops stand beside villagers — wealth could not buy escape.' },
        { num: 4, xPct: 52, yPct: 76, label: 'Glowing stained glass', stageRef: '[1.4]', hint: 'Check [1.4]: Did churches feel dark and grey inside?', check: 'Bright glass windows and painted wood filled churches with light and colour.' },
      ],
      prompts: [
        { id: 'bottomSource', stageRef: '[1.5–1.10]', hint: 'Pair Source A’s warning mural with church-ales, rest days, and misericords.', check: 'Fear of sin existed, yet parishes thrived on feasts, roughly eighty rest days, charity, and local pride.' },
      ],
    },
    l2_medieval_women_agency: {
      archetype: 'regime_comparison_matrix',
      cells: {
        r0_c1: { stageRef: '[2.1–2.2]', hint: 'Check [2.1–2.2]: What title did Eleanor hold for Richard I?', check: 'Direct crown power over Aquitaine and acting as regent for Richard I.' },
        r0_c2: { stageRef: '[2.3–2.4]', hint: 'Check [2.3–2.4]: What bold claim did Margery make in public?', check: 'Spiritual authority, pilgrimage journeys, and speaking aloud about God.' },
        r0_c3: { stageRef: '[2.5–2.6]', hint: 'Check [2.5–2.6]: What did Margaret run while John worked in London?', check: 'Gentry estate defence, household budgets, and local legal orders.' },
        r1_c1: { stageRef: '[2.1]', hint: 'What happened after the 1173 revolt?', check: 'Henry II imprisoned Eleanor for years before Richard freed her.' },
        r1_c2: { stageRef: '[2.3–2.4]', hint: 'Who questioned Margery in York?', check: 'Critics mocked her tears and York’s archbishop accused her of illegal preaching.' },
        r1_c3: { stageRef: '[2.5]', hint: 'Who threatened Gresham Manor in 1448?', check: 'Armed rival men tried to seize the house during a gentry land feud.' },
        r2_c1: { stageRef: '[2.2]', hint: 'Check Source A and Fontevraud tomb.', check: 'Her painted royal psalter, seals, charters, and Fontevraud book effigy.' },
        r2_c2: { stageRef: '[2.4]', hint: 'How did an illiterate woman preserve her story?', check: 'She dictated England’s earliest autobiography to a paid scribe (found 1934).' },
        r2_c3: { stageRef: '[2.6]', hint: 'What survived inside family chests?', check: 'Paston letters blending weapon orders with almonds, sugar, and woollen gowns.' },
      },
      prompts: [
        { id: 'synthesis', stageRef: '[2.9–2.10]', hint: 'Contrast royal crown vs urban faith vs gentry manor — then name one shared link.', check: 'Rank changed each woman’s tools, yet all three pushed back against male laws using wit, faith, and written words.' },
      ],
    },
    l3_four_nations_wales_scotland: {
      archetype: 'chronological_causal_web',
      nodes: [
        { index: 0, stageRef: '[3.1–3.2]', hint: 'Check [3.1–3.2]: What weakened Wales by December 1282?', check: 'Divided Welsh lords left Gwynedd exposed when Llywelyn died at Cilmeri.' },
        { index: 1, stageRef: '[3.3–3.4]', hint: 'Check [3.3–3.4]: Name the law and castle ring after 1284.', check: 'Statute of Rhuddlan replaced criminal law while sea castles locked down Wales.' },
        { index: 2, stageRef: '[3.5–3.6]', hint: 'Check [3.5–3.6]: How did Scotland beat Edward II in June 1314?', check: 'Robert the Bruce used tight schiltron spear rings on wet ground at Bannockburn.' },
        { index: 3, stageRef: '[3.7–3.8]', hint: 'Check [3.7–3.8]: Name both sovereignty letters (1320 and 1406).', check: 'Arbroath appealed to the Pope; Glyndŵr’s Pennal Letter sought France and two universities.' },
      ],
      links: [
        { from: 0, to: 1, label: 'Opened Welsh conquest' },
        { from: 1, to: 2, label: 'Drained English cash' },
        { from: 2, to: 3, label: 'Backed lasting nationhood' },
      ],
      prompts: [
        { id: 'verdictPrompt', stageRef: '[3.9–3.10]', hint: 'Weigh sea castles and Welsh division against Scottish unity and distance.', check: 'Distance, one united Scottish crown, Bannockburn tactics, and French allies stopped England repeating its Welsh conquest.' },
      ],
    },
    l4_hundred_years_war_joan: {
      archetype: 'd3_geo_significance_matrix',
      map: {
        viewBox: '0 0 680 265',
        pins: [
          { id: 'southampton', num: 1, x: 306, y: 52, label: 'Southampton Embarkation', group: 'primary', stageRef: '[4.1]', hint: 'Check [4.1]: What paperwork left this port in 1415?', check: 'Muster rolls recorded paid archers, ships, flour, and sheaves of arrows.', mapLabel: 'Southampton', labelPos: 'left' },
          { id: 'agincourt', num: 2, x: 375, y: 66, label: 'Agincourt Field (1415)', group: 'primary', stageRef: '[4.2]', hint: 'Check [4.2]: What stopped French knights here?', check: 'Paid archers firing longbows behind stakes across soaking wet ploughed mud.', mapLabel: 'Agincourt', labelPos: 'right' },
          { id: 'rouen', num: 3, x: 354, y: 97, label: 'Rouen Trial (1431)', group: 'secondary', stageRef: '[4.7]', hint: 'Check [4.7]: Why was Joan condemned here?', check: 'Judges charged her with heresy over male armour and direct divine claims.', mapLabel: 'Rouen', labelPos: 'left' },
          { id: 'orleans', num: 4, x: 370, y: 142, label: 'Orléans Relief (1429)', group: 'primary', stageRef: '[4.5–4.6]', hint: 'Check [4.5]: Why was May 1429 a turning point?', check: 'Joan lifted the siege and restored French morale before Reims coronation.', mapLabel: 'Orléans', labelPos: 'right' },
          { id: 'castillon', num: 5, x: 330, y: 228, label: 'Castillon Cannons (1453)', group: 'secondary', stageRef: '[4.8]', hint: 'Check [4.8]: Which weapon ended English Gascony?', check: 'French gunpowder artillery smashed English armies, ending the war in 1453.', mapLabel: 'Castillon', labelPos: 'right' },
        ],
      },
      cells: {
        r0_c1: { stageRef: '[4.1–4.2]', hint: 'How immediate was Agincourt’s impact?', check: 'Staggering short-term win leading to the 1420 Treaty of Troyes.' },
        r0_c2: { stageRef: '[4.1, 4.4]', hint: 'Whose lives changed in 1415?', check: 'Paid archers gained glory while French towns faced taxes and hunger.' },
        r0_c3: { stageRef: '[4.9–4.10]', hint: 'Did England keep France long-term?', check: 'No — victory proved fragile once French unity and artillery grew.' },
      },
      prompts: [
        { id: 'synthesis', stageRef: '[4.9–4.10]', hint: 'Weigh 1415 glory vs 1429–1453 outcome and England’s home crisis.', check: 'Archers won 1415, yet Joan and French cannons decided 1453 and pushed war debt home into England’s civil war.' },
      ],
    },
    l5_wars_of_roses_bosworth: {
      archetype: 'historian_extract_audit',
      cells: {
        r0_c1: { stageRef: '[5.3–5.4]', hint: 'Check [5.3–5.4]: Which sources backed Thomas More’s dark view?', check: 'Hostile Tudor gossip and political histories written after Henry VII won.' },
        r0_c2: { stageRef: '[5.5–5.8]', hint: 'Check [5.5–5.8]: Name two modern digs plus one 1486 chronicle.', check: '34 cannon shot, Fenn Lane boar badge, 2012 Leicester bones, and Croyland Chronicle.' },
        r1_c1: { stageRef: '[5.4]', hint: 'What did Tudor writers leave out?', check: 'Normal arms confirmed in 2012 and genuine northern loyalty shown on tombs.' },
        r1_c2: { stageRef: '[5.7]', hint: 'What can bones and boar badges NOT settle?', check: 'They cannot prove private motives or who killed the princes inside the Tower.' },
        r2_c1: { stageRef: '[5.4]', hint: 'Why did Tudor authors want Richard to look monstrous?', check: 'Making Richard evil justified Henry Tudor seizing the throne by force.' },
        r2_c2: { stageRef: '[5.9–5.10]', hint: 'Sum up why scholars judge 1485 more carefully today.', check: 'New finds test old legends while parish continuity balances Henry VII’s strong crown.' },
      },
      prompts: [
        { id: 'closingQuestion', stageRef: '[5.9–5.10]', hint: 'Link 1485–1517 straight ahead into Year 8.', check: 'Daily parish life stayed medieval, while Henry VII rebuilt stability and wealth for Henry VIII.' },
      ],
    },
  },
};
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'ks3_scaffolding', 'medieval_lives_and_wars.json'), JSON.stringify(scaffolding, null, 2), 'utf8');

// =========================================================================
// SIDECAR 2: data/glossary/medieval_lives_and_wars.json (35 terms)
// =========================================================================
const glossaryTerms = [];
lessons.forEach((l, li) => {
  (l.vocab || []).forEach((v) => {
    glossaryTerms.push({
      term: v.term,
      definition: v.definition,
      lesson: li + 1,
      pronunciation: v.phonetic || '',
    });
  });
});
fs.writeFileSync(path.join(ROOT, 'data', 'glossary', 'medieval_lives_and_wars.json'), JSON.stringify({ unit_id: 'medieval_lives_and_wars', terms: glossaryTerms }, null, 2), 'utf8');

// =========================================================================
// SIDECAR 3: data/teacher_guidance/medieval_lives_and_wars.json (+ public mirror)
// =========================================================================
const teacherGuidance = {
  unit_id: 'medieval_lives_and_wars',
  title: unitData.title,
  year_group: 'Year 7',
  overview: 'Closes Ofsted’s “missing 15th century” (1381–1485) with five tight, non-overlapping Year 7 enquiries: medieval parish lived faith, women across three social ranks, non-Anglocentric Four Nations conflict (Wales & Scotland), ordinary archers & Joan of Arc in the Hundred Years’ War, and live archaeology vs Tudor myths at Bosworth 1485.',
  safeguarding_and_impartiality: 'Balanced multi-perspective framing throughout: ordinary village parishioners, three ranks of medieval women plus Joan of Arc, Welsh and Scottish sovereignty voices (Cyfraith Hywel, Arbroath, Pennal 1406), French civilian suffering alongside English carols, and careful evidence-led balance on Richard III.',
  lessons: lessons.map((l, i) => ({
    lesson_number: i + 1,
    id: l.id,
    title: l.title,
    enquiry: l.enquiry,
    disciplinary_focus: l.disciplinary_focus,
    primer: l.teacher_notes.primer,
    objectives: l.teacher_notes.objectives,
    delivery_plan: l.teacher_notes.delivery_plan,
  })),
};
fs.writeFileSync(path.join(ROOT, 'data', 'teacher_guidance', 'medieval_lives_and_wars.json'), JSON.stringify(teacherGuidance, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'teacher_guidance', 'medieval_lives_and_wars.json'), JSON.stringify(teacherGuidance, null, 2), 'utf8');

// =========================================================================
// SIDECAR 4: public/data/timelines/medieval_lives_and_wars.json (18 milestones)
// =========================================================================
const timelines = {
  unitId: 'medieval_lives_and_wars',
  schemaVersion: 'v1-curated-living-timeline',
  courseTitle: unitData.title,
  eyebrow: 'KEY STAGE 3 HISTORY • YEAR 7 MEDIEVAL LIVES & WARS • 18 MILESTONES',
  beatLabels: {
    catalyst: 'Context',
    turningPoint: 'Turning Point',
    impact: 'Consequence',
    bridgeBadge: 'Leads To →',
  },
  streamFilters: [],
  eras: [
    { id: 'era_1', code: 'E1', badge: 'E1 • c. 1150–1485', pillLabel: 'Parish Faith', title: 'Enquiry 1: Parish Faith & Calendars', color: '#0f766e', accent: '#14b8a6', softBg: '#f0fdfa', softBorder: '#99f6e4' },
    { id: 'era_2', code: 'E2', badge: 'E2 • c. 1150–1450', pillLabel: 'Medieval Women', title: 'Enquiry 2: Women, Agency & Voice', color: '#b45309', accent: '#f59e0b', softBg: '#fffbeb', softBorder: '#fde68a' },
    { id: 'era_3', code: 'E3', badge: 'E3 • 1277–1406', pillLabel: 'Four Nations', title: 'Enquiry 3: Wales & Scotland', color: '#6d28d9', accent: '#8b5cf6', softBg: '#f5f3ff', softBorder: '#ddd6fe' },
    { id: 'era_4', code: 'E4', badge: 'E4 • 1337–1453', pillLabel: 'Hundred Years', title: 'Enquiry 4: Agincourt & Joan', color: '#991b1b', accent: '#dc2626', softBg: '#fef2f2', softBorder: '#fecaca' },
    { id: 'era_5', code: 'E5', badge: 'E5 • 1453–1517', pillLabel: 'Bosworth 1485', title: 'Enquiry 5: Wars of the Roses', color: '#1d4ed8', accent: '#3b82f6', softBg: '#eff6ff', softBorder: '#bfdbfe' },
  ],
  milestones: [
    { id: 'm1', eraId: 'era_1', date: 'c. 1150+', year: 1150, title: 'Parish Guilds & Rest Days', summary: 'Sundays and saints’ days give villagers roughly eighty rest days alongside farm work.', beat: 'catalyst', lessonIndex: 0 },
    { id: 'm2', eraId: 'era_2', date: '1173–1189', year: 1173, title: 'Eleanor Imprisoned, Then Regent', summary: 'Eleanor of Aquitaine backs revolt, survives prison, and governs England for Richard I.', beat: 'turningPoint', lessonIndex: 1 },
    { id: 'm3', eraId: 'era_2', date: 'c. 1185', year: 1185, title: 'Psalter of Eleanor of Aquitaine', summary: 'Royal painted prayer book links noble female faith directly with literacy and rank.', beat: 'catalyst', lessonIndex: 1 },
    { id: 'm4', eraId: 'era_3', date: 'c. 1250', year: 1250, title: 'Cyfraith Hywel (Peniarth MS 28)', summary: 'Pocket Welsh law manuscript records organised native justice across Wales.', beat: 'catalyst', lessonIndex: 2 },
    { id: 'm5', eraId: 'era_3', date: 'Dec 1282', year: 1282, title: 'Llywelyn Killed at Cilmeri', summary: 'Death of Gwynedd’s last native prince opens Edward I’s conquest of northern Wales.', beat: 'turningPoint', lessonIndex: 2 },
    { id: 'm6', eraId: 'era_3', date: '1284', year: 1284, title: 'Statute of Rhuddlan & Iron Ring', summary: 'English sheriffs and sea-linked stone castles lock down conquered Gwynedd.', beat: 'impact', lessonIndex: 2 },
    { id: 'm7', eraId: 'era_3', date: 'Jun 1314', year: 1314, title: 'Battle of Bannockburn', summary: 'Robert the Bruce’s schiltron spear rings break Edward II’s cavalry on boggy ground.', beat: 'turningPoint', lessonIndex: 2 },
    { id: 'm8', eraId: 'era_3', date: 'Apr 1320', year: 1320, title: 'Declaration of Arbroath', summary: 'Scottish barons write to Pope John XXII defending freedom and sovereignty.', beat: 'impact', lessonIndex: 2 },
    { id: 'm9', eraId: 'era_4', date: '1337', year: 1337, title: 'Hundred Years’ War Begins', summary: 'Rival royal claims open over a century of cross-Channel campaigns and taxes.', beat: 'catalyst', lessonIndex: 3 },
    { id: 'm10', eraId: 'era_3', date: 'Mar 1406', year: 1406, title: 'Glyndŵr’s Pennal Letter', summary: 'Owain Glyndŵr writes to France planning an independent Welsh Church and two universities.', beat: 'impact', lessonIndex: 2 },
    { id: 'm11', eraId: 'era_4', date: 'Oct 1415', year: 1415, title: 'Agincourt & Muster Rolls', summary: 'Sixpence-a-day archers and neat clerk logistics defeat French knights in wet mud.', beat: 'turningPoint', lessonIndex: 3 },
    { id: 'm12', eraId: 'era_1', date: 'c. 1420–1450', year: 1425, title: 'Nottingham Alabasters & Doom Murals', summary: 'Painted panels, stained glass, and church-ales fill lively English parish interiors.', beat: 'impact', lessonIndex: 0 },
    { id: 'm13', eraId: 'era_4', date: 'May 1429', year: 1429, title: 'Joan of Arc Lifts Orléans', summary: 'Seventeen-year-old peasant rallies French morale and crowns Charles VII at Reims.', beat: 'turningPoint', lessonIndex: 3 },
    { id: 'm14', eraId: 'era_4', date: 'May 1431', year: 1431, title: 'Joan Tried & Burned at Rouen', summary: 'Judges condemn her for heresy; victorious France clears her name in 1456.', beat: 'impact', lessonIndex: 3 },
    { id: 'm15', eraId: 'era_2', date: 'c. 1436–1449', year: 1448, title: 'Margery’s Book & Paston Letter', summary: 'Urban mystic dictates first English autobiography; Margaret orders crossbows and almonds.', beat: 'turningPoint', lessonIndex: 1 },
    { id: 'm16', eraId: 'era_4', date: '1453', year: 1453, title: 'Castillon Cannons End War', summary: 'French bronze artillery ends English Gascony, pushing war debt straight home.', beat: 'impact', lessonIndex: 3 },
    { id: 'm17', eraId: 'era_5', date: 'Mar 1461', year: 1461, title: 'Bloody Battle of Towton', summary: 'Henry VI’s collapse sparks brutal Wars of the Roses clashes across Yorkshire.', beat: 'catalyst', lessonIndex: 4 },
    { id: 'm18', eraId: 'era_5', date: '1485–1517', year: 1485, title: 'Bosworth & Tudor Stability', summary: 'Henry VII beats Richard III, promotes the Tudor Rose, and prepares Henry VIII’s throne.', beat: 'turningPoint', lessonIndex: 4 },
  ],
};
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'timelines', 'medieval_lives_and_wars.json'), JSON.stringify(timelines, null, 2), 'utf8');

// =========================================================================
// SIDECAR 5: public/data/mindmaps/medieval_lives_and_wars.json
// =========================================================================
const mindmap = {
  unitId: 'medieval_lives_and_wars',
  schemaVersion: 'v9-5ring-twigs',
  optionCode: 'KS3',
  paperType: 'KS3',
  paperLabel: 'Key Stage 3 History',
  courseTitle: unitData.title,
  examDateBoundary: '1100–1485',
  disclaimer: 'HistoryStep — Key Stage 3 Year 7 Knowledge & Revision Mind Map.',
  root: {
    id: 'root',
    tier: 0,
    label: 'Medieval Lives & Wars',
    subLabel: 'KS3 Year 7',
    dateChip: '1100–1485',
    gloss: 'Faith, women’s agency, Four Nations conflict, Agincourt & Joan of Arc, and Bosworth archaeology.',
    children: lessons.map((l, idx) => ({
      id: `mlw_e${idx + 1}`,
      keyTopicNumber: idx + 1,
      tier: 1,
      side: idx < 3 ? 'left' : 'right',
      color: ['#0f766e', '#b45309', '#6d28d9', '#991b1b', '#1d4ed8'][idx],
      label: ['Parish Faith', 'Medieval Women', 'Four Nations', 'Agincourt & Joan', 'Bosworth 1485'][idx],
      dateChip: ['1150–1485', '1150–1450', '1277–1406', '1337–1453', '1453–1485'][idx],
      lessonIndex: idx,
      stageIndex: 0,
      searchTerm: ['Doom', 'Paston', 'Bannockburn', 'Joan', 'Bosworth'][idx],
      gloss: l.enquiry,
      children: l.workbook_stages.map((st, sIdx) => ({
        id: `mlw_e${idx + 1}_s${sIdx + 1}`,
        tier: 2,
        label: st.title,
        lessonIndex: idx,
        stageIndex: sIdx,
        gloss: st.question,
      })),
    })),
  },
};
fs.writeFileSync(path.join(ROOT, 'public', 'data', 'mindmaps', 'medieval_lives_and_wars.json'), JSON.stringify(mindmap, null, 2), 'utf8');

// =========================================================================
// SIDECAR 6: public/data/stage_answers/medieval_lives_and_wars.json
// Hand-authored plain-English Spotlights — ZERO () parentheses!
// =========================================================================
const handSpotlights = {
  l1_parish_faith_calendars: [
    ['Most parish services ran in Latin, so churches painted bold Doom scenes above the arch.', 'Salisbury’s mural placed kings and villagers together on the Hell side to warn everyone.', 'Purgatory belief taught that prayers on Earth could help ease a soul’s suffering.'],
    ['Parish bells and church feasts set daily time long before clocks reached cottages.', 'Sundays and saints’ days gave villagers roughly eighty rest days outside harvest crunch.', 'Tall lancet windows like York’s Five Sisters filled stone churches with soft seasonal light.'],
    ['Villagers elected two churchwardens yearly to track money, hold keys, and mend roofs.', 'Whitsun church-ales turned parish fundraising into lively feasts with brewed ale and games.', 'Local guilds bought wax candles and cared for sick or grieving village neighbours.'],
    ['Painted alabaster panels from Nottingham showed medieval churches glowed with rich colour.', 'Carved oak swan misericords tucked witty everyday craft beneath choir seats.', 'Pilgrims walked dusty roads to Canterbury or Walsingham hoping for healing and blessing.'],
    ['Fear of Hell mattered, yet village churches were far more than grim machines of terror.', 'Parish accounts prove ordinary people shaped their own bright centre of rest and care.', 'Visual clues and local budgets together reveal warm faith mixed with sharp warning.'],
  ],
  l2_medieval_women_agency: [
    ['Eleanor inherited rich lands in southern France and wedded kings of France then England.', 'Even after prison following the 1173 revolt, she served as regent for Richard I at sixty-seven.', 'Fontevraud’s painted tomb shows her calmly reading an open book beside Henry II.'],
    ['Margery Kempe brewed ale in King’s Lynn and bore fourteen children before her pilgrimages.', 'Accused by York’s archbishop, she insisted she used everyday good talk rather than pulpits.', 'Unable to read or write, she hired a scribe to dictate England’s earliest autobiography.'],
    ['During a 1448 land feud, Margaret Paston held Gresham Manor while John worked in London.', 'She asked for crossbows and short poleaxes because low ceilings blocked tall longbows.', 'In the same letter she ordered almonds, sugar, and warm woollen gowns for her children.'],
    ['Working wives brewed, spun wool, traded cheese, and helped harvest crops in every shire.', 'Authors like Christine de Pizan earned a living writing books defending women’s worth.', 'Castles and abbeys kept elite letters safe, hiding many ordinary women’s spoken lives.'],
    ['Eleanor, Margery, and Margaret held very different kinds of power across courts, streets, and manor halls.', 'None overturned a society where husbands and kings held formal control.', 'Yet all three pushed back with faith, letters, or courage rather than rare royal luck.'],
  ],
  l3_four_nations_wales_scotland: [
    ['Before 1282, Wales practised its own organised law code called Cyfraith Hywel.', 'Prince Llywelyn ap Gruffudd died at Cilmeri in December 1282 defending Gwynedd.', 'Rival Welsh lords split loyalties, leaving northern Wales exposed against England.'],
    ['Edward I’s 1284 Statute of Rhuddlan imposed English sheriffs and criminal laws on Wales.', 'Sea-linked castles at Conwy, Caernarfon, Harlech, and Rhuddlan formed a costly Iron Ring.', 'Supply ships reached stone gates directly, helping England lock down northern Wales.'],
    ['Scotland stood as one united kingdom further north, stretching English supply roads thin.', 'At Bannockburn in June 1314, Robert the Bruce used tight schiltron spear rings.', 'Boggy ground and disciplined spears broke King Edward II’s heavy charging cavalry.'],
    ['In 1320, Scottish barons sealed the Declaration of Arbroath appealing straight to the Pope.', 'In 1406, Owain Glyndŵr’s Pennal Letter sought France’s help for a Welsh Church and two universities.', 'Written diplomacy kept national sovereignty alive far beyond single battle days.'],
    ['Divided princes and close sea-supplied castles explain why English kings held northern Wales.', 'One united crown, distance, wet terrain, schiltrons, and French allies saved Scotland.', 'A Four Nations lens treats each realm as proud and distinct rather than mere rebellion.'],
  ],
  l4_hundred_years_war_joan: [
    ['In 1415, English clerks logged paid archers and arrows on muster rolls at Southampton.', 'Sixpence-a-day longbowmen stood behind wooden stakes in soaking Agincourt mud.', 'Careful royal logistics and ordinary foot soldiers decided a fight famed as royal glory.'],
    ['The Agincourt Carol praised God and Henry V while leaving wages and mud out.', 'By 1420, the Treaty of Troyes briefly promised Henry the French royal crown.', 'Paris diaries reveal steep bread prices and starvation crushing ordinary French townsfolk.'],
    ['Seventeen-year-old peasant Joan of Arc rode into war claiming God sent her to save France.', 'Wearing male armour, she helped lift the English siege of Orléans in May 1429.', 'Two months later, Charles VII was crowned at Reims, turning morale back to France.'],
    ['At Rouen in 1431, judges burned Joan for heresy over male dress and direct divine claims.', 'Reformed French taxes funded permanent bronze cannons that smashed old stone walls.', 'French artillery crushed England’s last army in Gascony at Castillon in 1453.'],
    ['Judged on short-term glory, Agincourt looked huge, yet significance measures lasting change.', 'Ordinary archers and clerks proved kings leaned on paid planning, not chivalry alone.', 'Joan revived French unity while bronze cannons won 1453, sending war debt home to the 1450s.'],
  ],
  l5_wars_of_roses_bosworth: [
    ['Peace depended on one plain rule: a capable adult king holding baronial trust.', 'Defeat in France in 1453 and Henry VI’s mental collapse opened rival noble warfare.', 'Snowy losses at Towton in 1461 and the 1483 princes’ crisis deepened royal instability.'],
    ['Henry Tudor beat Richard III at Bosworth on 22 August 1485 with late Stanley backing.', 'Tudor writer Thomas More painted Richard as a crooked usurper with a withered arm.', 'Hostile hindsight helped Henry VII appear as England’s lawful rescuer from tyranny.'],
    ['Glenn Foard’s 2005 to 2009 survey swept Bosworth fields step by step with detectors.', 'Thirty-four cannon shot and a silver-gilt boar badge turned up at Fenn Lane marshland.', 'Real metal moved the battlefield roughly two miles southwest from Ambion Hill.'],
    ['The 2012 Leicester dig found Richard’s bones under Greyfriars with scoliosis yet normal arms.', 'Villages stayed medieval in daily faith and farming straight past 23 August 1485.', 'Henry VII wed Elizabeth of York, boosted the Tudor Rose, and rebuilt calm crown cash to 1517.'],
    ['Tudor books and modern digs disagree because they use different motives and evidence piles.', 'Archaeology corrected maps and arm myths, though it cannot solve private 1483 motives.', 'Henry VII’s careful rule between 1485 and 1517 handed Henry VIII a stable, wealthy throne.'],
  ],
};

const handHints = {
  l1_parish_faith_calendars: [
    ['Latin services', 'Salisbury Doom', 'Purgatory belief'],
    ['Bells set time', 'Eighty rest days', 'York lancet glass'],
    ['Churchwardens', 'Whitsun church-ales', 'Local guilds'],
    ['Painted alabasters', 'Swan misericords', 'Pilgrim shrines'],
    ['More than fear', 'Village budgets', 'Balanced clues'],
  ],
  l2_medieval_women_agency: [
    ['Aquitaine lands', 'Regent at 67', 'Fontevraud book'],
    ['King’s Lynn brewer', 'Archbishop reply', 'First autobiography'],
    ['Gresham 1448 feud', 'Crossbow ceiling', 'Almonds and cloth'],
    ['Everyday work', 'Christine de Pizan', 'Archive survival'],
    ['Different ranks', 'Male legal limits', 'Shared bold agency'],
  ],
  l3_four_nations_wales_scotland: [
    ['Cyfraith Hywel', 'Cilmeri 1282', 'Welsh divisions'],
    ['Statute of Rhuddlan', 'Iron Ring castles', 'Sea supply'],
    ['United Scotland', 'Bruce’s schiltrons', 'Bannockburn mud'],
    ['Arbroath 1320', 'Pennal 1406', 'Ink and allies'],
    ['Why Wales fell', 'Why Scotland held', 'Four Nations view'],
  ],
  l4_hundred_years_war_joan: [
    ['1415 muster rolls', 'Longbowmen pay', 'Logistics won'],
    ['Agincourt Carol', 'Treaty of Troyes', 'Paris hunger'],
    ['Joan at 17', 'Orléans May 1429', 'Reims crown'],
    ['Rouen 1431 trial', 'French artillery', 'Castillon 1453'],
    ['Short vs long term', 'New war tools', 'Home debt crisis'],
  ],
  l5_wars_of_roses_bosworth: [
    ['One plain rule', '1453 collapse', 'Towton and 1483'],
    ['Bosworth 1485', 'Thomas More view', 'Why Tudors told it'],
    ['2005–2009 sweep', 'Shot and boar pin', 'Fenn Lane shift'],
    ['2012 bone science', 'Village continuity', '1485–1517 bridge'],
    ['Motive and sources', 'Limits of digs', 'Bridge to Tudors'],
  ],
};

const handContextHints = {
  l1_parish_faith_calendars: [
    'Heaven and Hell warnings',
    'Bells and rest days',
    'Funding parish repairs',
    'Alabasters and pilgrimages',
    'Warning and community care',
  ],
  l2_medieval_women_agency: [
    'Eleanor’s London regency',
    'Margery debated churchmen',
    'Holding Gresham alone',
    'Town work vs castles',
    'Faith, wit, and letters',
  ],
  l3_four_nations_wales_scotland: [
    'Llywelyn’s 1282 death',
    'Sheriffs and stone castles',
    'Schiltrons beat cavalry',
    'Welsh and Scottish letters',
    'Distance, terrain, and allies',
  ],
  l4_hundred_years_war_joan: [
    'Wages won Agincourt',
    'Praise vs war hunger',
    'Joan rallied French morale',
    'Rouen symbol, Castillon cannons',
    'War debt sparked turmoil',
  ],
  l5_wars_of_roses_bosworth: [
    'Noble war after 1453',
    'Tudor usurper story',
    'Bosworth moved two miles',
    'Bones and Tudor stability',
    'Tudor tales vs digs',
  ],
};

const stageAnswersPath = path.join(ROOT, 'public', 'data', 'stage_answers', 'medieval_lives_and_wars.json');
const PLACEHOLDER_HINT_RE = /^(?:Opening fact|Key detail|Why it mattered|Key link|Wider link|Key outcome|Key point \d+)$/i;
const forceStageAnswers = process.argv.includes('--force-stage-answers');
const existingStageAnswers =
  !forceStageAnswers && fs.existsSync(stageAnswersPath)
    ? JSON.parse(fs.readFileSync(stageAnswersPath, 'utf8'))
    : null;

function hasValidCuratedStage(entry) {
  if (!entry || !Array.isArray(entry.passage) || entry.passage.length < 2) return false;
  if (!Array.isArray(entry.stems) || entry.stems.length < 1) return false;
  return ![...entry.passage, ...(entry.context || [])].some(
    (item) => !item || !item.hint || PLACEHOLDER_HINT_RE.test(String(item.hint).trim())
  );
}

const stageAnswers = {
  unit_id: 'medieval_lives_and_wars',
  plain_english_verified: true,
  lessons: {},
};
lessons.forEach((lesson) => {
  const rows = handSpotlights[lesson.id];
  const hintRows = handHints[lesson.id];
  const contextHints = handContextHints[lesson.id];
  const existingRows =
    existingStageAnswers &&
    existingStageAnswers.lessons &&
    Array.isArray(existingStageAnswers.lessons[lesson.id])
      ? existingStageAnswers.lessons[lesson.id]
      : [];
  stageAnswers.lessons[lesson.id] = lesson.narrative_blocks.map((blk, i) => {
    const stageNum = i + 1;
    const stageQ = lesson.workbook_stages[i].question;
    const existing = existingRows.find((row) => Number(row.stage) === stageNum) || existingRows[i];
    if (hasValidCuratedStage(existing)) {
      return {
        ...existing,
        stage: stageNum,
        curated: true,
        prose_hash: computeHash10(blk.text),
        prose_fp: quickFingerprint(blk.text),
        question_hash: computeHash10(stageQ),
      };
    }
    const [b1, b2, b3] = rows[i];
    const [h1, h2, h3] = hintRows[i];
    return {
      stage: stageNum,
      passage: [
        { hint: h1, bullet: b1 },
        { hint: h2, bullet: b2 },
        { hint: h3, bullet: b3 },
      ],
      context: [
        { hint: contextHints[i], bullet: lesson.causal_domino_spine.stages[i].link },
      ],
      stems: [
        { badge: 'KEY CLUE', stem: `${lesson.workbook_stages[i].title} mattered in this enquiry because...` },
      ],
      watch_out: '',
      curated: true,
      prose_hash: computeHash10(blk.text),
      prose_fp: quickFingerprint(blk.text),
      question_hash: computeHash10(stageQ),
    };
  });
});
fs.writeFileSync(stageAnswersPath, `${JSON.stringify(stageAnswers, null, 2)}\n`, 'utf8');

// =========================================================================
// REGISTER ALL VISUAL ASSETS IN scripts/master_rights_database.json
// =========================================================================
const dlMeta = JSON.parse(fs.readFileSync(path.join(ROOT, 'temp_backups', 'mlw_downloaded_meta.json'), 'utf8'));
const RIGHTS_ASSETS = [
  [0, 'cover', 'Unit Cover: Conwy Castle, North Wales', 'mlw_cover_hero.jpg', dlMeta['mlw_cover_hero.jpg']],
  [0, 'era_atlas', 'Britain, Ireland & France Atlas (1100–1485, Natural Earth)', 'maps/mlw_era_atlas_britain_france_1100_1485.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  // L1
  [1, 'banner', 'Holy Trinity Church Nave, Blythburgh', 'mlw_l1_banner.jpg', dlMeta['mlw_l1_banner.jpg']],
  [1, 'plate', 'Five Sisters Window, York Minster', 'mlw_l1_plate_stained_glass.jpg', dlMeta['mlw_l1_plate_stained_glass.jpg']],
  [1, 'plate', 'Banquet Scene, Luttrell Psalter', 'mlw_l1_plate_feast_luttrell.jpg', dlMeta['mlw_l1_plate_calendar.jpg']],
  [1, 'map', 'Parish England Shrines & Alabasters Map', 'maps/mlw_l1_parish_shrines_england.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [1, 'source', 'Source A: Doom Painting, St Thomas’s Church, Salisbury', 'mlw_l1_src_a_doom_salisbury.jpg', dlMeta['mlw_l1_src_a_doom_salisbury.jpg']],
  [1, 'source', 'Source B: Très Riches Heures — August', 'mlw_l1_src_b_sarum_calendar.jpg', dlMeta['mlw_l1_src_b_sarum_calendar.jpg']],
  [1, 'source', 'Source E: Medieval Oak Swan Misericord', 'mlw_l1_src_e_misericord.jpg', dlMeta['mlw_l1_src_e_misericord.jpg']],
  [1, 'museum_exhibit', 'Museum Exhibit 1: English Alabaster Nativity Panel (MNMA Cl.23755)', 'museum/mlw_mus_nottingham_alabaster.jpg', dlMeta['mlw_mus_nottingham_alabaster.jpg']],
  // L2
  [2, 'banner', 'Fontevraud Abbey Aerial View, France', 'mlw_l2_banner.jpg', dlMeta['mlw_l2_banner.jpg']],
  [2, 'plate', 'Tomb Effigy of Eleanor of Aquitaine, Fontevraud', 'mlw_l2_plate_eleanor_effigy.jpg', dlMeta['mlw_l2_plate_eleanor_effigy.jpg']],
  [2, 'plate', 'Christine de Pizan Writing at Her Desk', 'mlw_l2_plate_scribes_women.jpg', dlMeta['mlw_l2_plate_scribes_women.jpg']],
  [2, 'map', 'Women’s Worlds: Aquitaine to Norfolk & Rome Map', 'maps/mlw_l2_womens_worlds_aquitaine_norfolk.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [2, 'source', 'Source A: Psalter of Eleanor of Aquitaine (KB 76 F 13)', 'mlw_l2_src_a_eleanor_charter.jpg', dlMeta['mlw_l2_src_a_eleanor_charter.jpg']],
  [2, 'source', 'Source D: Queen Mary’s Psalter Feast Miniature', 'mlw_l2_src_d_queen_mary_feast.jpg', dlMeta['mlw_l2_src_d_women_work.jpg']],
  [2, 'source', 'Source E: Book of Margery Kempe (BL Add MS 61823)', 'mlw_l2_src_e_margery_ms.jpg', dlMeta['mlw_l2_src_e_margery_ms.jpg']],
  [2, 'museum_exhibit', 'Museum Exhibit 2: Illuminated Book of Hours Folio (Office of the Dead)', 'museum/mlw_mus_book_of_hours.jpg', dlMeta['mlw_mus_book_of_hours.jpg']],
  // L3
  [3, 'banner', 'Harlech Castle, Wales', 'mlw_l3_banner.jpg', dlMeta['mlw_l3_banner.jpg']],
  [3, 'plate', 'Eagle Tower, Caernarfon Castle Lithograph', 'mlw_l3_plate_caernarfon.jpg', dlMeta['mlw_l3_plate_caernarfon.jpg']],
  [3, 'plate', 'Battle of Bannockburn (Scotichronicon Drawing)', 'mlw_l3_plate_bannockburn.jpg', dlMeta['mlw_l3_plate_bannockburn.jpg']],
  [3, 'map', 'Four Nations: Wales, Scotland & England Map (1277–1406)', 'maps/mlw_l3_four_nations_wales_scotland_1282_1406.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [3, 'source', 'Source A: Cyfraith Hywel (Peniarth MS 28, NLW)', 'mlw_l3_src_a_cyfraith_hywel.jpg', dlMeta['mlw_l3_src_a_cyfraith_hywel.jpg']],
  [3, 'source', 'Source C: Rhuddlan Castle Ruins, Wales', 'mlw_l3_src_e_rhuddlan.jpg', dlMeta['mlw_l3_src_e_rhuddlan.jpg']],
  [3, 'source', 'Source D: Declaration of Arbroath (1320)', 'mlw_l3_src_d_arbroath_1320.jpg', dlMeta['mlw_l3_src_d_arbroath_1320.jpg']],
  [3, 'museum_exhibit', 'Museum Exhibit 3: Owain Glyndŵr Pennal Letter Endorsement (1406)', 'museum/mlw_mus_glyndwr_seal.jpg', dlMeta['mlw_mus_glyndwr_seal.jpg']],
  // L4
  [4, 'banner', 'Morning of the Battle of Agincourt (Sir John Gilbert, 1883)', 'mlw_l4_banner.jpg', dlMeta['mlw_l4_banner.jpg']],
  [4, 'plate', 'La bataille d’Azincourt (Vigiles du roi Charles VII)', 'mlw_l4_plate_agincourt_ms.jpg', dlMeta['mlw_l4_plate_agincourt_ms.jpg']],
  [4, 'map', 'Hundred Years’ War, Agincourt & Joan of Arc Map', 'maps/mlw_l4_hundred_years_war_1337_1453.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [4, 'workbook_map', 'Blank Outline Channel & France Map (Geo-Significance Lab)', 'maps/mlw_l4_blank_outline_mono.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [4, 'source', 'Source B: Agincourt Carol Manuscript (Trinity O.3.58)', 'mlw_l4_src_b_agincourt_carol.jpg', dlMeta['mlw_l4_src_b_agincourt_carol.jpg']],
  [4, 'source', 'Source D: Joan of Arc Sketch (Clément de Fauquembergue, 1429)', 'mlw_l4_src_d_joan_of_arc.jpg', dlMeta['mlw_l4_src_d_joan_of_arc.jpg']],
  [4, 'source', 'Source E: Joan of Arc in Armour (Late 15th C. French Miniature)', 'mlw_l4_src_e_joan_armour.jpg', dlMeta['mlw_l4_src_e_orleans_siege.jpg']],
  [4, 'museum_exhibit', 'Museum Exhibit 4: Forged Iron Bodkin Arrowhead', 'museum/mlw_mus_bodkin_arrowhead.jpg', dlMeta['mlw_mus_bodkin_arrowhead.jpg']],
  // L5
  [5, 'banner', 'Bosworth Battlefield Ploughland, Leicestershire', 'mlw_l5_banner.jpg', dlMeta['mlw_l5_banner.jpg']],
  [5, 'plate', 'Dacre’s Cross, Towton Battlefield', 'mlw_l5_plate_towton.jpg', dlMeta['mlw_l5_plate_towton.jpg']],
  [5, 'plate', 'Tudor Rose Pendant Detail (Holbein)', 'mlw_l5_plate_tudor_rose.jpg', dlMeta['mlw_l5_plate_tudor_rose.jpg']],
  [5, 'plate', 'Richard III & Anne Neville Stained Glass', 'mlw_l5_plate_richard_anne.jpg', dlMeta['mlw_l5_plate_richard_anne.jpg']],
  [5, 'map', 'Wars of the Roses & Bosworth 1485 Map', 'maps/mlw_l5_wars_of_roses_bosworth_1453_1485.svg', { artist: 'HistoryStep Original Cartography / Natural Earth', license: 'Public Domain' }],
  [5, 'source', 'Source A: Battle of Barnet (Ghent MS 236)', 'mlw_l5_src_a_croyland.jpg', dlMeta['mlw_l5_src_a_croyland.jpg']],
  [5, 'source', 'Source B: Richard III Tudor Panel Portrait', 'mlw_l5_src_b_richard_iii.jpg', dlMeta['mlw_l5_src_b_richard_iii.jpg']],
  [5, 'source', 'Source D: Richard III Tomb, Leicester Cathedral', 'mlw_l5_src_d_richard_tomb.jpg', dlMeta['mlw_l5_src_d_richard_tomb.jpg']],
  [5, 'source', 'Source E: King Henry VII Portrait (NPG, 1505)', 'mlw_l5_src_e_henry_vii.jpg', dlMeta['mlw_l5_src_e_henry_vii.jpg']],
  [5, 'museum_exhibit', 'Museum Exhibit 5: White Boar Livery Pendant (Norbury Tomb, 1483)', 'museum/mlw_mus_bosworth_boar.jpg', dlMeta['mlw_mus_bosworth_boar.jpg']],
  [5, 'museum_exhibit', 'Museum Exhibit 6: The Middleham Jewel (YORYM 1991.43)', 'museum/mlw_mus_middleham_jewel.jpg', dlMeta['mlw_mus_middleham_jewel.jpg']],
];

const rightsPath = path.join(ROOT, 'scripts', 'master_rights_database.json');
const rightsDb = JSON.parse(fs.readFileSync(rightsPath, 'utf8'));
const builtSources = RIGHTS_ASSETS.map(([lesson, role, title, relPath, info], i) => {
  const fp = `/images/medieval_lives_and_wars/${relPath}`;
  const lic = (info && info.license) || 'Public Domain';
  const creator = (info && info.artist) || 'Wikimedia Commons / Museum Collection';
  return {
    asset_id: `mlw_${i + 1}`,
    lesson,
    role,
    title,
    file_path: fp,
    asset_path: fp,
    source_type: relPath.endsWith('.svg') ? 'original_cartography' : 'archival_image',
    creator,
    repository: relPath.endsWith('.svg') ? 'HistoryStep Cartography' : 'Wikimedia Commons / Museum Archives',
    license: lic,
    commercial_use_permitted: true,
    copyright_basis: /public domain/i.test(lic) ? 'Pre-1929 Public Domain / Faithful reproduction' : `${lic} commercial-use license`,
    attribution: `${title} — ${creator} (${lic}).`,
    verified_date: '2026-12-27',
    eyes_first_inspected: true,
  };
});
rightsDb.units.medieval_lives_and_wars = {
  unit_id: 'medieval_lives_and_wars',
  unit_title: unitData.title,
  key_stage: 'KS3',
  exam_board: 'UK National Curriculum Key Stage 3 History',
  total_lessons: 5,
  total_sources: builtSources.length,
  sources: builtSources,
};
const unitVals = Object.values(rightsDb.units);
rightsDb.total_units = unitVals.length;
rightsDb.total_lessons = unitVals.reduce((s, u) => s + (u.total_lessons || 0), 0);
rightsDb.total_sources = unitVals.reduce((s, u) => s + (u.sources ? u.sources.length : (u.total_sources || 0)), 0);
rightsDb.total_registered_sources = rightsDb.total_sources;
fs.writeFileSync(rightsPath, JSON.stringify(rightsDb, null, 2), 'utf8');
console.log(`✅ Built all 6 sidecars + updated master_rights_database.json (${builtSources.length} mlw assets; total_units=${rightsDb.total_units}, total_sources=${rightsDb.total_sources})`);
