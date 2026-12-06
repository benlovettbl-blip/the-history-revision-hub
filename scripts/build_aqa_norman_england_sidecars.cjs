/**
 * Builds all digital & print sidecars for `aqa_norman_england` (AQA 8145/2B/A, c1066–c1100):
 *  1. `timelines/aqa_norman_england.json` (24 curated Living Timeline milestones across Parts 1–4)
 *  2. `stage_answers/aqa_norman_england.json` (65 Spotlight Stage Answers, zero `()`, varied stems)
 *  3. `mindmaps/aqa_norman_england.json` (5-Ring Mind Map `v9-5ring-twigs`, 100% Spec Word-Lock)
 *  4. `spec_trees/aqa_norman_england.json` (10 Rescue Top-10s + KT sub-topics & c1066–c1100 fences)
 *  5. `glossary/aqa_norman_england.json`
 *  6. `teacher_guidance/aqa_norman_england.json`
 *  7. `src/engine/arena_corners/aqa_norman_england.js`
 *  8. `src/engine/arena_standoffs/aqa_norman_england.js`
 *  9. `src/engine/mock_exam_bank_aqa_norman_england.js` (15 unseen Paper 2B Q1–Q4 mocks, Object model_tiers)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_norman_england';

const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'aqa_8145_norman_england.json'), 'utf8'),
);

function writeDualJson(subdir, obj) {
  const txt = JSON.stringify(obj, null, 2) + '\n';
  for (const base of [path.join(ROOT, 'data'), path.join(ROOT, 'public', 'data')]) {
    const dir = path.join(base, subdir);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${UNIT_ID}.json`), txt, 'utf8');
  }
}

function stripHtmlNormalized(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripParens(str) {
  return String(str || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/[()]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function computeHash(text) {
  return crypto
    .createHash('sha1')
    .update(stripHtmlNormalized(text).toLowerCase(), 'utf8')
    .digest('hex')
    .slice(0, 10);
}

function quickFingerprint(text) {
  const s = stripHtmlNormalized(text).toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// ============================================================================
// 1. LIVING TIMELINE (24 MILESTONES WIRED TO d3-geo ATLASES & HASTINGS MAPS)
// ============================================================================
const ERA_MAPS = {
  kt1: {
    url: '/images/aqa_norman_england/atlas/aqa_norman_england_era_1_conquest_control.svg',
    caption: 'Reference Map: Conquest & Control Corridors — Pevensey, Senlac, Exeter, Ely, York & Rochester (1066–c1100).',
  },
  kt2: {
    url: '/images/aqa_norman_england/atlas/aqa_norman_england_era_2_feudal_domesday_towns.svg',
    caption: 'Reference Map: Feudalism, Forests & Domesday Boroughs — Winchester, Salisbury, New Forest, Lincoln & Norwich (1066–c1100).',
  },
  kt3: {
    url: '/images/aqa_norman_england/atlas/aqa_norman_england_era_3_church_monasticism.svg',
    caption: 'Reference Map: Norman Church & Monasticism — Canterbury, Durham, Lewes, Castle Acre, Rockingham & Glastonbury (1066–c1100).',
  },
  kt4_battle: {
    url: '/images/aqa_norman_england/hastings_phase2_senlac_shieldwall.svg',
    caption: '2027 Historic Environment Map: Senlac Ridge Shieldwall & Flanking Valleys (14 October 1066).',
  },
  kt4_tower: {
    url: '/images/aqa_norman_england/atlas/aqa_norman_england_era_1_conquest_control.svg',
    caption: '2028 Historic Environment Corridor: The White Tower watching Thames trade inside London’s Roman wall.',
  },
  kt4_priory: {
    url: '/images/aqa_norman_england/atlas/aqa_norman_england_era_3_church_monasticism.svg',
    caption: '2029 Historic Environment Corridor: Cluniac expansion from Lewes into Norfolk’s River Nar valley at Castle Acre.',
  },
};

const CURATED_MILESTONES = [
  // PART 1 (KT1: 7 milestones)
  {
    era: 'kt1', stream: 'conquest_control', date: '5–6 Jan 1066', shortDate: 'Jan 1066',
    shortTitle: 'Edward Dies & Harold Crowned',
    title: 'Death of Edward the Confessor & The Four-Way Succession Crisis',
    specTag: 'Part 1.1 • Claimants & Crisis',
    factorTags: ['Witan Election', 'Deathbed Gift', '4 Claimants'],
    q3Compare: 'Account for why Edward the Confessor’s death immediately triggered rival claims in 1066.',
    lessonIdx: 0, stageNum: 1,
    img: '/images/aqa_norman_england/l01_edward_funeral_westminster.jpg',
    caption: 'Bayeux Tapestry Scene 26: King Edward’s funeral beside newly built Westminster Abbey in January 1066 (Public Domain).',
    catalyst: 'Childless King Edward the Confessor died on 5 January 1066, leaving an immensely wealthy kingdom without an adult royal son.',
    turningPoint: 'Passing over young blood heir Edgar Ætheling, the Witan elected England’s richest nobleman, Earl Harold Godwinson, on 6 January.',
    impact: 'Triggered rival claims from Norwegian King Harald Hardrada and Duke William of Normandy—backed by Pope Alexander II’s consecrated banner.',
    bridgeToNext: 'Two separate overseas invasion fleets gathered to strike England in September 1066.',
    keyAgents: ['Edward the Confessor', 'Harold II Godwinson', 'Edgar Ætheling'],
  },
  {
    era: 'kt1', stream: 'conquest_control', date: '25 Sept 1066', shortDate: 'Sept 1066',
    shortTitle: 'Stamford Bridge Triumph',
    title: 'Harald Hardrada & Tostig Crushed at Stamford Bridge',
    specTag: 'Part 1.2 • Northern Campaign',
    factorTags: ['190-Mile March', 'Housecarls', 'Attrition'],
    q3Compare: 'Explain what was important about the Battle of Stamford Bridge for the outcome of 1066.',
    lessonIdx: 1, stageNum: 1,
    img: '/images/aqa_norman_england/l02_stamford_bridge_derwent.jpg',
    caption: 'River Derwent crossing at Stamford Bridge in Yorkshire, site of Harold II’s surprise victory on 25 September 1066 (CC BY-SA 2.0).',
    catalyst: 'Allied with Harold’s bitter brother Tostig, Harald Hardrada sailed 300 longships up the Ouse and defeated Edwin and Morcar at Gate Fulford.',
    turningPoint: 'Harold marched 190 miles north in four days, surprising unarmoured Vikings at Stamford Bridge and killing both Hardrada and Tostig.',
    impact: 'Ended Scandinavian conquest threats permanently—only 24 Norse ships returned—yet killed key English housecarls days before William landed.',
    bridgeToNext: 'Three days later, southerly winds carried Duke William’s fleet onto the unguarded Sussex coast.',
    keyAgents: ['Harold II Godwinson', 'Harald Hardrada', 'Tostig Godwinson'],
  },
  {
    era: 'kt1', stream: 'conquest_control', date: '28 Sept – 14 Oct 1066', shortDate: 'Oct 1066',
    shortTitle: 'Pevensey & Battle of Hastings',
    title: 'Duke William’s Landing, Combined Arms & Hastings Victory',
    specTag: 'Part 1.2 • 14 October 1066',
    factorTags: ['Pevensey Fort', 'Shieldwall', 'Feigned Retreats'],
    q3Compare: 'Account for how Norman tactics broke Harold’s shieldwall after six hours at Hastings.',
    lessonIdx: 1, stageNum: 4,
    img: '/images/aqa_norman_england/l02_bayeux_william_unmasks.jpg',
    caption: 'Bayeux Tapestry Scene 55: Duke William lifting his helmet beside Bishop Odo to rally retreating knights at Hastings (Public Domain).',
    catalyst: 'Landing unopposed at Pevensey (28 Sept), Normans raised pre-cut timber castles and harried Harold’s estates to lure him into a hasty clash.',
    turningPoint: 'When Breton flight showed fyrdmen breaking rank downhill, William rallied knights and combined feigned retreats with high-angle archers.',
    impact: 'King Harold and brothers Gyrth and Leofwine died on Senlac Ridge, leaving surviving English nobles to surrender at Berkhamsted.',
    bridgeToNext: 'Crowned on Christmas Day 1066, William needed rapid fortresses to hold two million hostile English subjects.',
    keyAgents: ['William I', 'Harold II', 'Bishop Odo of Bayeux'],
  },
  {
    era: 'kt1', stream: 'conquest_control', date: '1067–1068', shortDate: '1067–68',
    shortTitle: 'Castles, Marches & Early Revolts',
    title: 'Motte-and-Bailey Network, Marcher Earls & Exeter Siege',
    specTag: 'Part 1.3 • Early Consolidation',
    factorTags: ['500 Castles', 'Marcher Earldoms', 'Exeter 1068'],
    q3Compare: 'Explain why rapid motte-and-bailey castles and Marcher earldoms were decisive in 1067–68.',
    lessonIdx: 2, stageNum: 1,
    img: '/images/aqa_norman_england/l03_berkhamsted_castle_plan.jpg',
    caption: 'Archaeological plan of Berkhamsted Castle’s steep circular motte mound and defensive ditches (Public Domain).',
    catalyst: 'Fewer than ten thousand Normans faced tax protests from Eadric the Wild, Gytha Thorkelsdóttir in Exeter (1068), and Earls Edwin and Morcar.',
    turningPoint: 'Forced English labour erected ~500 timber motte-and-bailey forts within weeks while Chester, Shrewsbury, and Hereford guarded Wales.',
    impact: 'Exeter yielded after an 18-day siege onto generous terms and Rougemont Castle, crushing uncoordinated southern and Mercian risings.',
    bridgeToNext: 'Once Danish ships joined northern English rebels in 1069, measured mercy ended completely.',
    keyAgents: ['William I', 'Gytha Thorkelsdóttir', 'Edwin & Morcar'],
  },
  {
    era: 'kt1', stream: 'conquest_control', date: '1069–1075', shortDate: '1069–75',
    shortTitle: 'Harrying, Ely & 1075 Earls',
    title: 'Harrying of the North (1069–70), Hereward at Ely & 1075 Plot',
    specTag: 'Part 1.3 • Scorched Earth & Resistance',
    factorTags: ['Yorkshire Waste', 'Hereward 1071', 'Waltheof 1076'],
    q3Compare: 'Account for how William’s methods shifted between the Harrying of the North and 1075.',
    lessonIdx: 2, stageNum: 3,
    img: '/images/aqa_norman_england/l03_richmond_castle_yorkshire.jpg',
    caption: 'Richmond Castle in North Yorkshire, built to rivet Norman baronial power over devastated northern shires (CC BY-SA 2.0).',
    catalyst: 'Edgar Ætheling and Sweyn’s Danes wiped out York’s garrison in 1069 before Hereward the Wake fortified Ely’s fens in 1070–71.',
    turningPoint: 'William burned Yorkshire barns, ploughs, and herds—then bridged two miles of swamp at Ely and relied on Lanfranc to smash the 1075 Earls.',
    impact: 'Domesday listed a third of Yorkshire "waste" and Waltheof’s 1076 execution left England entirely devoid of native higher earls.',
    bridgeToNext: 'Conquest then pivoted from military suppression into cross-Channel writs, patronage, and dynastic inheritance.',
    keyAgents: ['William I', 'Hereward the Wake', 'Earl Waltheof'],
  },
  {
    era: 'kt1', stream: 'conquest_control', date: '1075–1087', shortDate: '1082–87',
    shortTitle: 'Writs, Regents & 1087 Split',
    title: 'Great Seal Writs, Odo’s Arrest & William I’s 1087 Inheritance',
    specTag: 'Part 1.4 • Cross-Channel Government',
    factorTags: ['Royal Writs', 'Odo Arrest 1082', '1087 Split'],
    q3Compare: 'Explain what was important about William I’s division of his realm in September 1087.',
    lessonIdx: 3, stageNum: 3,
    img: '/images/aqa_norman_england/l04_william_great_seal.jpg',
    caption: 'Double-sided Great Seal of William I depicting him enthroned as King of England and charging as Duke of Normandy (Public Domain).',
    catalyst: 'Spending half his reign fighting in France, William ruled via sealed writs, Winchester’s treasury, and regents like Lanfranc—jailing Odo in 1082.',
    turningPoint: 'Dying in Rouen in September 1087, William left Normandy to rebel Robert Curthose and England to loyal second son William II Rufus.',
    impact: 'Splitting Normandy from England tore cross-Channel barons between two rival brothers holding their continental and English fiefs.',
    bridgeToNext: 'Freed from Rouen tower, ambitious Bishop Odo immediately launched a 1088 baronial war.',
    keyAgents: ['William I', 'William II Rufus', 'Robert Curthose'],
  },
  {
    era: 'kt1', stream: 'conquest_control', date: '1088–c1100', shortDate: '1088–1100',
    shortTitle: '1088 Revolt & Rufus to c1100',
    title: 'Bishop Odo’s 1088 Revolt, Ranulf Flambard & Rufus’s Death (1100)',
    specTag: 'Part 1.4 • William II Rufus',
    factorTags: ['Rochester 1088', 'Flambard Taxes', '1096 Lease'],
    q3Compare: 'Account for how William II Rufus secured his throne in 1088 and extended power to c1100.',
    lessonIdx: 3, stageNum: 5,
    img: '/images/aqa_norman_england/l04_rochester_castle.jpg',
    caption: 'Rochester Castle in Kent, where William II Rufus and English fyrd armies forced Bishop Odo to surrender in 1088 (CC BY-SA 3.0).',
    catalyst: 'In 1088 Bishop Odo rallied barons behind Robert Curthose across Kent and Sussex to reunite England and Normandy under one weak ruler.',
    turningPoint: 'Promising English fyrd troops fairer laws and lower taxes, Rufus took Pevensey and Rochester while minister Ranulf Flambard squeezed royal cash.',
    impact: 'Danegeld taxes funded Rufus’s 1096 10,000-mark lease of Normandy and Carlisle border fort until an arrow slew him in August 1100.',
    bridgeToNext: 'Across every reign from 1066 to c1100, feudal landholding tied knights, courts, and villages straight to royal power.',
    keyAgents: ['William II Rufus', 'Bishop Odo of Bayeux', 'Ranulf Flambard'],
  },

  // PART 2 (KT2: 6 milestones)
  {
    era: 'kt2', stream: 'society_law', date: '1066–1086', shortDate: '1066–86',
    shortTitle: 'Feudal Pyramid & Scutage',
    title: 'Feudal Landholding, Knight Service, Reliefs & Subinfeudation',
    specTag: 'Part 2.1 • Feudal Structures',
    factorTags: ['Tenants-in-Chief', '40 Days Service', 'Primogeniture'],
    q3Compare: 'Explain how feudal inheritance rules and scutage strengthened Norman monarchy.',
    lessonIdx: 4, stageNum: 2,
    img: '/images/aqa_norman_england/l05_bayeux_dinan.jpg',
    caption: 'Bayeux Tapestry Scene 19 showing mounted knights storming Dinan castle, capturing warrior feudal loyalty (Public Domain).',
    catalyst: 'Claiming ownership of every English acre, William I kept 20% for the Crown and granted scattered fiefs to ~200 tenants-in-chief.',
    turningPoint: 'Knights owed forty days’ yearly cavalry service via subinfeudation (or cash scutage by the 1090s) while reliefs and wardship bound noble heirs.',
    impact: 'Combined with primogeniture and forfeiture, feudalism supplied ~5,000 knights and swept native owners below 5% of land by 1086.',
    bridgeToNext: 'Controlling aristocratic fiefs ran alongside tight Norman policing, trial by battle, and Royal Forests.',
    keyAgents: ['William I', 'Tenants-in-Chief', 'Mounted Knights'],
  },
  {
    era: 'kt2', stream: 'society_law', date: '1067–c1100', shortDate: '1067–1100',
    shortTitle: 'Ordeal, Battle & Murdrum Law',
    title: 'Shire Continuity, Trial by Battle & Collective Murdrum Fines',
    specTag: 'Part 2.2 • Law & Justice',
    factorTags: ['Shire Courts', 'Trial by Battle', '46-Mark Murdrum'],
    q3Compare: 'Account for how Normans blended Saxon policing with harsher conqueror justice.',
    lessonIdx: 5, stageNum: 2,
    img: '/images/aqa_norman_england/l06_trial_by_ordeal_ms.jpg',
    caption: 'Twelfth-century liturgical manuscript illuminating priests blessing red-hot iron before an Anglo-Norman trial by ordeal (Public Domain).',
    catalyst: 'Saxon shire courts, hundred courts, tithings, and trial by ordeal (hot iron and cold water) already kept cheap village order.',
    turningPoint: 'William retained Saxon courts under Norman sheriffs while adding knightly trial by battle, baronial honorial courts, and abolishing wergild.',
    impact: 'Collective 46-mark murdrum fines halted hidden guerrilla killings of Normans by forcing entire hundreds to surrender killers within five days.',
    bridgeToNext: 'Even bitterer local anger greeted Norman kings carving royal deer reserves out of English woodland.',
    keyAgents: ['Norman Sheriffs', 'Hundred Tithings', 'Crown Judges'],
  },
  {
    era: 'kt2', stream: 'society_law', date: '1079–c1100', shortDate: '1079+',
    shortTitle: 'Forest Laws & New Forest',
    title: 'Norman Forest Laws: Royal Leisure, Fines & Blinding Penalties',
    specTag: 'Part 2.2 • Forest Laws',
    factorTags: ['New Forest', 'Woodland Fines', 'Poaching Blinding'],
    q3Compare: 'Explain the purpose and harsh social impact of Norman Forest laws.',
    lessonIdx: 5, stageNum: 3,
    img: '/images/aqa_norman_england/l06_new_forest_oak.jpg',
    caption: 'Ancient woodland in Hampshire’s New Forest near Winchester, cleared of villages under William I’s Forest laws (CC BY-SA 2.0).',
    catalyst: 'William I and William II Rufus loved deer hunting and wanted fresh judicial income across nearly one-third of English counties.',
    turningPoint: 'Harsh Forest laws forbade bows, firewood cutting, fenced fields, or unclipped hunting dogs inside New Forest reserves.',
    impact: 'Cleared peasant hamlets, stoked intense hatred of Norman "love of tall deer", and punished poachers with blinding or mutilation.',
    bridgeToNext: 'When invasion threatened in 1085, the Crown counted every hide, plough, and penny in an unprecedented survey.',
    keyAgents: ['William I', 'William II Rufus', 'Royal Foresters'],
  },
  {
    era: 'kt2', stream: 'society_law', date: '1085–1086', shortDate: '1085–86',
    shortTitle: 'Domesday Survey & Salisbury',
    title: 'The Domesday Book (1085–1086) & August 1086 Oath of Salisbury',
    specTag: 'Part 2.2 • Great Survey',
    factorTags: ['13,418 Villages', 'No Appeal', 'Salisbury 1086'],
    q3Compare: 'Explain why the Domesday Book was significant for royal wealth and legal control.',
    lessonIdx: 5, stageNum: 4,
    img: '/images/aqa_norman_england/l06_great_domesday_book.jpg',
    caption: 'Great Domesday Book (1086), compiled in Latin on sheepskin at Winchester to audit taxable estates across England (Public Domain).',
    catalyst: 'Facing Cnut IV of Denmark’s 1085 invasion fleet, William needed exact taxable revenue to pay mercenary armies.',
    turningPoint: 'Seven commissioner circuits audited 13,418 settlements under oath within eight months, backed by the August 1086 Oath of Salisbury.',
    impact: 'Locked into Winchester’s triple-locked chest, Domesday let William and Rufus squeeze Danegeld while making Norman seizures irreversible.',
    bridgeToNext: 'Down inside Domesday’s 13,000 villages, ordinary English families experienced deep continuity beneath harsher rents.',
    keyAgents: ['William I', 'Royal Commissioners', 'English Shire Juries'],
  },
  {
    era: 'kt2', stream: 'society_law', date: 'c1066–c1100', shortDate: 'Villages',
    shortTitle: 'Peasant Continuity vs Villeinage',
    title: 'Rural Continuity (Open Strips & Cottages) vs Rising Manorial Dues',
    specTag: 'Part 2.3 • Rural Villages',
    factorTags: ['Open Fields', 'Wattle & Daub', 'Villein Labour'],
    q3Compare: 'Account for why rural village life mixed unchanging farming routines with shrinking freedom.',
    lessonIdx: 6, stageNum: 5,
    img: '/images/aqa_norman_england/l07_ox_plough_ms.jpg',
    caption: 'Medieval illumination of peasant villagers guiding heavy ox-drawn ploughs across open-field strips (Public Domain).',
    catalyst: 'Norman lords relied on experienced English reeves to keep open-field wheat, oats, and barley productive across stable southern manors.',
    turningPoint: 'Peasants kept eating barley bread and pottage inside smoky wattle-and-daub huts, while lords pushed free ceorls into tied villeins.',
    impact: 'Two or three weekly demesne days, mill/oven tolls, and northern harried "waste" coexisted alongside declining chattel slavery.',
    bridgeToNext: 'Meanwhile, English towns and trade pivoted away from Scandinavia toward France and Flanders.',
    keyAgents: ['English Reeves', 'Unfree Villeins', 'Village Parish Priests'],
  },
  {
    era: 'kt2', stream: 'society_law', date: '1070–c1100', shortDate: 'Towns & Law',
    shortTitle: 'Norman Towns, Guilds & Trade',
    title: 'Norman Towns, Guilds, Rouen Jewish Credit & Bilingual England',
    specTag: 'Part 2.4 • Towns & Language',
    factorTags: ['Burgage Tenure', 'Wool Trade', 'French & Latin'],
    q3Compare: 'Explain how cross-Channel towns, guilds, and language shifts changed Norman society.',
    lessonIdx: 7, stageNum: 5,
    img: '/images/aqa_norman_england/l08_lincoln_jews_house.jpg',
    caption: 'Norman stone townhouse ("Jew’s House") in Lincoln, showcasing stone urban architecture and Rouen credit networks (CC BY-SA 2.0).',
    catalyst: 'After initial house demolitions for urban castles, garrison demand, cathedrals, and royal markets revived English boroughs.',
    turningPoint: 'Burgesses paid cash burgage rent and formed guilds, wool exports linked ports to Flanders, and Rouen Jewish financiers lent building credit.',
    impact: 'Monumental stone skylines and a lasting bilingual split left French in law courts, Latin in scrolls, and Old English on village streets.',
    bridgeToNext: 'Rebuilding those towering stone cathedrals formed the centrepiece of Archbishop Lanfranc’s Church revolution.',
    keyAgents: ['Town Burgesses', 'Craft Guilds', 'Rouen Jewish Financiers'],
  },

  // PART 3 (KT3: 6 milestones)
  {
    era: 'kt3', stream: 'church_monasticism', date: '1070', shortDate: '1070 Purge',
    shortTitle: 'Stigand Deposed & Normanisation',
    title: 'Deposition of Archbishop Stigand & Normanisation of Bishops (1070)',
    specTag: 'Part 3.1 • Church Purge',
    factorTags: ['Simony & Pluralism', '1070 Legates', 'Lanfranc Named'],
    q3Compare: 'Explain why deposing Stigand and appointing Lanfranc in 1070 transformed English bishops.',
    lessonIdx: 8, stageNum: 2,
    img: '/images/aqa_norman_england/ki_archbishop_stigand.jpg',
    caption: 'Bayeux Tapestry Scene 31 showing Archbishop Stigand—soon deposed by papal legates at Winchester in 1070 (Public Domain).',
    catalyst: 'Archbishop Stigand practised pluralism and received his pallium from an antipope, handing William moral backing from Rome in 1066.',
    turningPoint: 'After quelling northern revolts, William used papal legates at Winchester (1070) to depose Stigand and elevate Abbot Lanfranc of Caen.',
    impact: 'Rapid Normanisation replaced nearly every Saxon bishop and abbot within a decade—leaving pious Wulfstan of Worcester as sole native survivor.',
    bridgeToNext: 'With loyal French prelates in charge, Lanfranc overhauled Church discipline, courts, and bishopric seats.',
    keyAgents: ['Archbishop Stigand', 'Archbishop Lanfranc', 'Bishop Wulfstan'],
  },
  {
    era: 'kt3', stream: 'church_monasticism', date: '1070–1089', shortDate: '1072–76',
    shortTitle: 'Synods, Church Courts & Primacy',
    title: 'Lanfranc’s Reforms: Celibacy, Church Courts & 1072 Accord',
    specTag: 'Part 3.1 • Lanfranc’s Reforms',
    factorTags: ['Canon Law Courts', 'Urban Sees', '1072 Accord'],
    q3Compare: 'Account for how Lanfranc reorganised Church law, celibacy, and Canterbury’s authority.',
    lessonIdx: 8, stageNum: 4,
    img: '/images/aqa_norman_england/ki_archbishop_lanfranc.jpg',
    caption: 'Archival manuscript illumination of Archbishop Lanfranc (1070–89), architect of Norman Church synods and courts (Public Domain).',
    catalyst: 'Anglo-Saxon priests frequently married and sat inside secular shire courts while York challenged Canterbury’s rank.',
    turningPoint: 'Lanfranc held national synods, eased celibacy for existing village priests (1076), split off Church courts, and moved sees into fortified towns.',
    impact: 'At the 1072 Accord of Winchester, York bowed to Canterbury—creating a unified Church working smoothly beside William I until 1087.',
    bridgeToNext: 'Backed by 26% of Domesday soil, Norman bishops soon reshaped every major English skyline.',
    keyAgents: ['Archbishop Lanfranc', 'Archbishop Thomas of York', 'William I'],
  },
  {
    era: 'kt3', stream: 'church_monasticism', date: '1070–c1100', shortDate: '1070–1100',
    shortTitle: 'Cathedrals & Latin Schools',
    title: 'Romanesque Cathedrals, Parish Chancels & Latin Education',
    specTag: 'Part 3.2 • Cathedrals & Learning',
    factorTags: ['Romanesque Arches', 'Durham 1093', 'Latin Grammar'],
    q3Compare: 'Explain what was important about Norman cathedral rebuilding and Latin cathedral schools.',
    lessonIdx: 9, stageNum: 3,
    img: '/images/aqa_norman_england/l10_peterborough_cathedral_nave.jpg',
    caption: 'Three-tiered Romanesque round-arched arcade at Peterborough Cathedral, showcasing massive piers and symmetry (CC0).',
    catalyst: 'Owning over a quarter of Domesday estates and parish tithes, Norman bishops disliked smaller Saxon minsters and vernacular schooling.',
    turningPoint: 'Masons demolished nearly every pre-1066 cathedral to raise Caen- and Barnack-stone Romanesque giants at Canterbury, Ely, Winchester, and Durham (1093).',
    impact: 'Two thousand village churches gained stone chancels as cathedral schools replaced Old English tuition with European Latin and Canon Law.',
    bridgeToNext: 'Under William II Rufus after 1089, royal greed smashed the easy truce between Crown and Church.',
    keyAgents: ['Norman Bishops', 'Master Masons', 'Cathedral Schoolmasters'],
  },
  {
    era: 'kt3', stream: 'church_monasticism', date: '1073–1093', shortDate: '1080–93',
    shortTitle: 'Gregory VII & Vacant Abbey Greed',
    title: 'William I’s Papal Balance vs Rufus & Flambard’s Exploitation',
    specTag: 'Part 3.3 • Crown & Papacy',
    factorTags: ['Peter’s Pence', 'Canterbury Empty', '1093 Illness'],
    q3Compare: 'Account for why relations with the Papacy worsened sharply from William I to William II Rufus.',
    lessonIdx: 10, stageNum: 2,
    img: '/images/aqa_norman_england/ki_william_rufus.jpg',
    caption: 'Silver coin portrait of King William II Rufus, whose financial raids on Church vacancies sparked clerical outrage (CC BY-SA 2.0).',
    catalyst: 'William I paid Peter’s Pence while flatly refusing Pope Gregory VII’s 1080 demand for feudal homage and vetoing unread papal letters.',
    turningPoint: 'After Lanfranc died in 1089, William II Rufus and Ranulf Flambard plundered vacant bishoprics—keeping Canterbury empty nearly four years.',
    impact: 'Terrified of hell during sudden 1093 sickness, Rufus forced weeping Italian scholar Anselm onto Canterbury—only to clash immediately upon recovery.',
    bridgeToNext: 'Whether an archbishop owed supreme obedience to the king or Pope Urban II exploded at Rockingham in 1095.',
    keyAgents: ['William I', 'William II Rufus', 'Ranulf Flambard'],
  },
  {
    era: 'kt3', stream: 'church_monasticism', date: '1095–c1100', shortDate: '1095–1100',
    shortTitle: 'Rockingham 1095 & Investiture',
    title: 'Council of Rockingham (1095), Anselm’s Exile & Investiture Clash',
    specTag: 'Part 3.3 • Anselm vs Rufus',
    factorTags: ['Rockingham 1095', '1097 Exile', 'Ring & Staff'],
    q3Compare: 'Explain what was important about the 1095 Council of Rockingham and Anselm’s exile.',
    lessonIdx: 10, stageNum: 4,
    img: '/images/aqa_norman_england/l11_council_rockingham_king_bishops.jpg',
    caption: 'Medieval depiction of English bishops and barons assembled in royal council—mirroring the tense 1095 Rockingham standoff (Public Domain).',
    catalyst: 'Anselm demanded empty abbeys be filled, refused inflated royal gifts, and sought his archbishop’s pallium straight from Pope Urban II.',
    turningPoint: 'At Rockingham Castle (March 1095), lay barons blocked Rufus from deposing Anselm over spiritual obedience to Rome vs Crown custom.',
    impact: 'Harried over Welsh knight quotas, Anselm fled into 1097 exile until Rufus died in August 1100, joining Europe’s wider Investiture Controversy.',
    bridgeToNext: 'Meanwhile inside cloisters across England, monastic life surged from 60 Saxon houses past 250 foundations.',
    keyAgents: ['Archbishop Anselm', 'William II Rufus', 'Pope Urban II'],
  },
  {
    era: 'kt3', stream: 'church_monasticism', date: '1077–c1100', shortDate: '1077–1100',
    shortTitle: 'Cluniac Revival & Constitutions',
    title: 'Monastic Constitutions, Cluniac Priories, Charity & Scriptoria',
    specTag: 'Part 3.4 • Monasticism',
    factorTags: ['Glastonbury 1083', 'Cluniac Order', 'Scriptoria Latin'],
    q3Compare: 'Account for how Norman rule reshaped monastic discipline, charity, and scholarship.',
    lessonIdx: 11, stageNum: 3,
    img: '/images/aqa_norman_england/l12_medieval_scriptorium_monk.jpg',
    caption: 'Canterbury monk Eadwine copying manuscripts in the monastic scriptorium (Public Domain).',
    catalyst: 'William replaced rebellious native abbots (triggering Glastonbury’s 1083 altar bloodshed) while barons feared purgatory after 1066.',
    turningPoint: 'Lanfranc’s Monastic Constitutions (c1077) enforced silence, poverty, and eight daily services as Warenne founded Cluniac Lewes (1077) and Castle Acre (c1089).',
    impact: 'Over 250 abbeys combined gatehouse bread charity and herb infirmaries with rich Latin libraries—while only Peterborough kept Old English chronicles.',
    bridgeToNext: 'Three prescribed Historic Environment sites turn every strand of Part 1–3 history into 16-mark Q4 evidence.',
    keyAgents: ['Abbot Thurstan', 'William de Warenne', 'Orderic Vitalis'],
  },

  // PART 4 (KT4 Historic Environment Sites: 5 milestones)
  {
    era: 'kt4', stream: 'historic_env', date: '2027 Site · 14 Oct 1066', shortDate: '2027 Site',
    shortTitle: '2027 HE: Senlac Ridge Slope',
    title: '2027 Battle of Hastings: Terrain, Pevensey Fort & Battle Abbey',
    specTag: 'Part 4 · 2027 Battle of Hastings',
    factorTags: ['750m Ridge', 'Boggy Flanks', 'Battle Abbey'],
    q3Compare: '2027 Q4: Weigh tactics and leadership against Senlac terrain and Stamford Bridge fatigue.',
    lessonIdx: 12, stageNum: 2,
    mapOverride: 'kt4_battle',
    img: '/images/aqa_norman_england/he_2027_battle_abbey_senlac_ridge.jpg',
    caption: 'View uphill toward Senlac Ridge and Battle Abbey in East Sussex, 2027 Historic Environment site (CC BY-SA 4.0).',
    catalyst: 'Blocking the dry Weald road atop 750-metre Senlac Ridge with marshy flanks let Harold’s tired housecarls blunt morning Norman attacks.',
    turningPoint: 'William’s Pevensey fort forced hasty battle before feigned retreats and plunging arrows finally shattered the crest and slew Harold.',
    impact: 'Remembering to tie slope gradient, Anderida forest, and Battle Abbey’s altar directly to conquest avoids the descriptive Q4 tour-guide trap.',
    bridgeToNext: 'Turning Hastings victory into permanent rule over London required Bishop Gundulf’s gleaming limestone keep.',
    keyAgents: ['William I', 'Harold II', 'Housecarls & Fyrd'],
  },
  {
    era: 'kt4', stream: 'historic_env', date: '2028 Site · c1078–1100', shortDate: '2028 Site',
    shortTitle: '2028 HE: White Tower Design',
    title: '2028 The White Tower: Roman Wall Corner, 4.6m Caen Walls & Defence',
    specTag: 'Part 4 · 2028 White Tower Defence',
    factorTags: ['4.6m Walls', 'First-Floor Door', 'Roman Corner'],
    q3Compare: '2028 Q4: Link the White Tower’s masonry, height, and siting to intimidation and Thames control.',
    lessonIdx: 12, stageNum: 3,
    mapOverride: 'kt4_tower',
    img: '/images/aqa_norman_england/he_2028_white_tower_exterior.jpg',
    caption: 'The White Tower keep at the Tower of London with pale Caen stone dressings, 2028 Historic Environment site (CC BY 2.0).',
    catalyst: 'London’s huge timber city sheltered rebellious citizens and rich Thames port shipping exposed to Danish fleets after 1066.',
    turningPoint: 'From c1078 monk-architect Bishop Gundulf raised a 27m stone keep inside London’s south-east Roman wall with 4.6m walls, raised doorway, and deep well.',
    impact: 'Its gleaming whitewashed Caen stone broadcast unmistakable conquest intimidation over Londoners while Rufus added outer curtain walls in 1097.',
    bridgeToNext: 'Yet climbing past lower stores reveals St John’s Chapel and royal palace grandeur inside those thick walls.',
    keyAgents: ['Bishop Gundulf', 'William I', 'William II Rufus'],
  },
  {
    era: 'kt4', stream: 'historic_env', date: '2028 Site · c1080–1100', shortDate: '2028 Palace',
    shortTitle: '2028 HE: St John’s Chapel & Hall',
    title: '2028 The White Tower: Palace Splendour, St John’s Chapel & Status',
    specTag: 'Part 4 · 2028 Palace & Religion',
    factorTags: ['St John’s Chapel', 'Council Chamber', 'Royal Status'],
    q3Compare: '2028 Q4: Balance royal prestige and Christian kingship against military intimidation at the White Tower.',
    lessonIdx: 12, stageNum: 3,
    mapOverride: 'kt4_tower',
    img: '/images/aqa_norman_england/he_2028_st_johns_chapel.jpg',
    caption: 'Round Romanesque arches and smooth Caen ashlar columns inside St John’s Chapel, White Tower (CC BY-SA 3.0).',
    catalyst: 'Norman kings sought not merely frightened submission, but sacred royal legitimacy beside England’s largest commercial port.',
    turningPoint: 'Upper floors boasted stone fireplaces, latrines, the Council Chamber, and serene St John’s Chapel carved cleanly from imported Caen ashlar.',
    impact: 'High-scoring 2028 Q4 essays weigh palace authority, Romanesque piety, and trade security equally beside fortress terror.',
    bridgeToNext: 'In rural Norfolk, a decade later, aristocratic wealth and pious fear of purgatory raised Castle Acre Priory.',
    keyAgents: ['William I', 'William II Rufus', 'Ranulf Flambard (1100 Prisoner)'],
  },
  {
    era: 'kt4', stream: 'historic_env', date: '2029 Site · c1089–1100', shortDate: '2029 Site',
    shortTitle: '2029 HE: Warenne Castle & Valley',
    title: '2029 Castle Acre Priory: Warenne Lordship, Cluny & River Nar',
    specTag: 'Part 4 · 2029 Castle Acre Priory',
    factorTags: ['Warenne Earls', 'Cluniac Daughter', 'River Nar Drain'],
    q3Compare: '2029 Q4: Weigh baronial feudal status against Cluniac religious reform at Castle Acre Priory.',
    lessonIdx: 12, stageNum: 4,
    mapOverride: 'kt4_priory',
    img: '/images/aqa_norman_england/he_2029_castle_acre_aerial_plan.jpg',
    caption: 'Wide precinct view of Castle Acre Priory beside Norfolk’s River Nar valley, 2029 Historic Environment site (CC BY 3.0).',
    catalyst: 'Outgrowing cramped rooms inside Warenne’s Norfolk castle bailey around 1089, monks needed peace beside Peddars Way and running water.',
    turningPoint: 'William de Warenne II endowed two carucates, mills, and River Nar drainage half a mile west of his fortress under Cluniac Lewes Priory.',
    impact: 'River channels flushed the two-storey stone reredorter cleanly while gatehouse alms fed Norfolk poor—pairing baronial sword and Cluniac prayer.',
    bridgeToNext: 'Meanwhile, Castle Acre’s soaring West Front and Prior’s Lodging flaunted dazzling Norman status.',
    keyAgents: ['William de Warenne II', 'Gundrada de Warenne', 'Cluniac Priors'],
  },
  {
    era: 'kt4', stream: 'historic_env', date: '2029 Site · c1090–1100', shortDate: '2029 Front',
    shortTitle: '2029 HE: West Front & Cloister',
    title: '2029 Castle Acre Priory: Barnack West Front, Cloister & Prior’s Lodging',
    specTag: 'Part 4 · 2029 Architecture & Faith',
    factorTags: ['Barnack Stone', 'Blind Arcading', 'Prior’s Lodging'],
    q3Compare: '2029 Q4: Explain how the West Front, cloister, and Prior’s Lodging reflect both wealth and salvation.',
    lessonIdx: 12, stageNum: 4,
    mapOverride: 'kt4_priory',
    img: '/images/aqa_norman_england/he_2029_castle_acre_west_front.jpg',
    caption: 'Tiered Romanesque Barnack-limestone blind arcading on Castle Acre Priory’s West Front (CC BY-SA 2.0).',
    catalyst: 'Warenne magnates wanted Norfolk’s finest Romanesque display alongside heated noble hospitality next to silent monastic cloisters.',
    turningPoint: 'Shipped via Fenland barges, cream Barnack limestone shaped tiered West Front blind arcading beside the comfortable Prior’s Lodging and cloister.',
    impact: 'Evaluative 2029 essays balance aristocratic prestige and Cluniac worship—anchored strictly in site evidence without provenance.',
    bridgeToNext: 'Practise all three Historic Environment sites inside the Lesson 13 Interactive Studio and 3 unseen Mocks.',
    keyAgents: ['William de Warenne II', 'Master Masons', 'Cluniac Monks'],
  },
];

function buildTimelineSidecar() {
  const glossaryMap = {};
  unitData.lessons.forEach((l) => {
    (l.vocab || []).forEach((v) => {
      glossaryMap[v.term.toLowerCase()] = { term: v.term, definition: v.definition || v.def };
    });
  });

  const milestones = CURATED_MILESTONES.map((m, idx) => {
    const les = unitData.lessons[m.lessonIdx];
    const st = les.workbook_stages[m.stageNum - 1] || les.workbook_stages[0];
    const eraMeta = m.mapOverride ? ERA_MAPS[m.mapOverride] : ERA_MAPS[m.era];
    const keyTerms = (les.vocab || []).slice(0, 4).map((v) => ({
      term: v.term,
      definition: v.definition || v.def,
    }));

    return {
      id: `${UNIT_ID}_ms_${String(idx + 1).padStart(2, '0')}`,
      num: idx + 1,
      order: idx + 1,
      era: m.era,
      stream: m.stream,
      date: m.date,
      shortDate: m.shortDate,
      shortTitle: m.shortTitle,
      title: m.title,
      specTag: m.specTag,
      factorTags: m.factorTags,
      q3Compare: m.q3Compare,
      lessonId: les.id,
      lessonIndex: m.lessonIdx,
      stageNum: m.stageNum,
      imageUrl: m.img,
      image: m.img,
      caption: m.caption,
      mapUrl: eraMeta.url,
      mapCaption: eraMeta.caption,
      catalyst: m.catalyst,
      turningPoint: m.turningPoint,
      impact: m.impact,
      bridgeToNext: m.bridgeToNext,
      keyAgents: m.keyAgents,
      keyTerms,
      vocabTerms: keyTerms.map((k) => k.term),
      stageQuestion: st ? st.question : les.enquiry,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v1-curated-living-timeline',
    courseTitle: 'Norman England, c1066–c1100',
    eyebrow: 'AQA GCSE 8145/2B/A (PAPER 2B) • NORMAN ENGLAND TIMELINE & 2027–2029 SITES • 24 MILESTONES',
    beatLabels: {
      catalyst: '1. Context / Historical Catalyst',
      turningPoint: '2. Crucial Turning Point / Action',
      impact: '3. Political, Social & Church Impact',
      bridgeBadge: '🔗 Causal Chain Bridge',
    },
    streamFilters: [
      { id: 'conquest_control', label: 'Conquest, Castles & Rufus' },
      { id: 'society_law', label: 'Feudalism, Law & Domesday' },
      { id: 'church_monasticism', label: 'Church, Anselm & Monasticism' },
      { id: 'historic_env', label: 'Historic Environment (2027–29)' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'Part 1',
        badge: 'PART 1 (KT1)',
        pillLabel: 'Part 1: Conquest & Control',
        title: 'Part 1: The Normans: conquest and control, c1066–c1100',
        color: '#1e3a8a',
        accent: '#2563eb',
        softBg: '#eff6ff',
        softBorder: '#bfdbfe',
      },
      {
        id: 'kt2',
        code: 'Part 2',
        badge: 'PART 2 (KT2)',
        pillLabel: 'Part 2: Life Under Normans',
        title: 'Part 2: Life under the Normans, c1066–c1100',
        color: '#92400e',
        accent: '#b45309',
        softBg: '#fffbeb',
        softBorder: '#fde68a',
      },
      {
        id: 'kt3',
        code: 'Part 3',
        badge: 'PART 3 (KT3)',
        pillLabel: 'Part 3: Church & Abbeys',
        title: 'Part 3: The Norman Church and monasticism, c1066–c1100',
        color: '#6b1d2f',
        accent: '#991b1b',
        softBg: '#fef2f2',
        softBorder: '#fecaca',
      },
      {
        id: 'kt4',
        code: 'Part 4',
        badge: 'PART 4 (KT4)',
        pillLabel: 'Part 4: Historic Environment',
        title: 'Part 4: Historic Environment Sites (2027 · 2028 · 2029)',
        color: '#047857',
        accent: '#059669',
        softBg: '#ecfdf5',
        softBorder: '#a7f3d0',
      },
    ],
    milestones,
  };
}

// ============================================================================
// 2. SPOTLIGHT STAGE ANSWERS (`stage_answers/aqa_norman_england.json`, 65 stages)
// ============================================================================
function buildVariedStemsForStage(question, stageTitle, stageNum, lessonIdx) {
  const q = stripParens(question || '').toLowerCase();
  const topic = stripParens(stageTitle || 'this turning point')
    .replace(/^Stage\s*\d+\s*[:•-]\s*/i, '')
    .trim();

  if (/how far|more by|continuity|change|balance|compare/.test(q)) {
    return [
      { badge: 'CONTINUITY ANCHOR', stem: `In ${topic}, ____________ largely endured because ____________.` },
      { badge: 'SHIFT & MECHANISM', stem: `Under Norman rule, ____________ reshaped ____________ by ____________.` },
      { badge: 'OVERALL JUDGEMENT', stem: `Weighing both sides, ____________ outweighed ____________ because...` },
    ];
  }
  if (/why|trigger|spark|cause|threat|fail/.test(q)) {
    return [
      { badge: 'ROOT TRIGGER', stem: `${topic} emerged first because ____________ left ____________ exposed.` },
      { badge: 'DECISIVE PRESSURE', stem: `Matters escalated rapidly once ____________ used ____________ to ____________.` },
      { badge: 'WIDER CONSEQUENCE', stem: `Ultimately this proved decisive for ____________ because...` },
    ];
  }
  if (/how did|how do|effect|impact|affect|reform|protect/.test(q)) {
    return [
      { badge: 'PRACTICAL ACTION', stem: `Applying ____________ across ____________ enabled Norman rulers to ____________.` },
      { badge: 'SOCIAL & POLITICAL REACH', stem: `Consequently, ____________ shifted while enforcing ____________ over...` },
      { badge: 'WIDER NORMAN LINK', stem: `Connecting ${topic} to ____________ shows that power rested on...` },
    ];
  }
  const offset = (stageNum + lessonIdx) % 3;
  const banks = [
    [
      { badge: 'KEY FACTOR', stem: `During ${topic}, ____________ became central because ____________.` },
      { badge: 'CAUSAL LINK', stem: `As a direct result of ____________, ____________ transformed ____________.` },
      { badge: 'LONG-TERM SIGNIFICANCE', stem: `Beyond the immediate clash, this shaped ____________ down to c1100 by...` },
    ],
    [
      { badge: 'EVIDENCE POINT', stem: `A crucial feature of ${topic} was ____________, shown when ____________.` },
      { badge: 'STRATEGIC EFFECT', stem: `This strengthened ____________ and weakened ____________ because ____________.` },
      { badge: 'EVALUATION', stem: `Therefore, ${topic} demonstrates that ____________ mattered most when...` },
    ],
    [
      { badge: 'CONQUEST CONTEXT', stem: `Between 1066 and c1100, ____________ shaped ${topic} through ____________.` },
      { badge: 'TURN & CONSEQUENCE', stem: `Once ____________ occurred, ordinary villagers / elites faced ____________.` },
      { badge: 'SYNTHESIS', stem: `Linking this stage to wider Norman rule reveals how ____________ sustained...` },
    ],
  ];
  return banks[offset];
}

function buildStageAnswersSidecar() {
  const lessonsOut = {};
  unitData.lessons.forEach((les, lIdx) => {
    const stagesArr = les.workbook_stages.map((ws, sIdx) => {
      const nb = les.narrative_blocks[sIdx];
      const rawText = nb.text || (nb.paragraphs || []).join(' ');
      const plain = stripParens(stripHtmlNormalized(rawText).replace(/\[\d+\.\d+\]\s*/g, ''));
      const sents = plain
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 25);

      // Select crisp sentences without parentheses directly answering the stage question
      const p1 = sents[1] || sents[0] || stripParens(ws.trigger || '');
      const p2 = sents[Math.min(2, sents.length - 1)] || stripParens(ws.level_4 || '');
      const passage = [
        { hint: `Key evidence from paragraph [${sIdx + 1}.1]`, bullet: stripParens(p1) },
      ];
      if (p2 && p2 !== p1) {
        passage.push({ hint: `Causal mechanism from [${sIdx + 1}.2]`, bullet: stripParens(p2) });
      }

      const nextStage = les.workbook_stages[sIdx + 1];
      const prevStage = les.workbook_stages[sIdx - 1];
      const context = [];
      if (nextStage) {
        context.push({
          hint: `Leads to Stage ${sIdx + 2}`,
          bullet: stripParens(`${nextStage.title} → ${nextStage.question}`),
        });
      }
      if (prevStage) {
        context.push({
          hint: `Builds on Stage ${sIdx}`,
          bullet: stripParens(`Connects from ${prevStage.title} to explain c1066–c1100 change or continuity`),
        });
      } else {
        context.push({
          hint: `AQA Paper 2B ${les.prefix}`,
          bullet: stripParens(
            les.ktNum === 4
              ? 'Link named physical site features directly to wider Norman context with zero tour-guide lists'
              : 'Anchor exact names, dates, and causal mechanisms clearly without Q1 provenance',
          ),
        });
      }

      return {
        stage: sIdx + 1,
        prose_hash: computeHash(rawText),
        question_hash: computeHash(ws.question || ''),
        passage,
        context,
        stems: buildVariedStemsForStage(ws.question, ws.title, sIdx + 1, lIdx),
        watch_out: stripParens(`Tie specific evidence squarely to the enquiry: ${ws.connective || ws.trigger || ''}`),
        prose_fp: quickFingerprint(rawText),
      };
    });
    lessonsOut[les.id] = stagesArr;
  });

  return {
    unit_id: UNIT_ID,
    lessons: lessonsOut,
  };
}

// ============================================================================
// 3. 5-RING MIND MAP (`mindmaps/aqa_norman_england.json`, v9-5ring-twigs)
// ============================================================================
const SPEC_TOPIC_LESSON_MAP = {
  '1_0': [0],
  '1_1': [1],
  '1_2': [2],
  '1_3': [3],
  '2_0': [4],
  '2_1': [5],
  '2_2': [6],
  '2_3': [7],
  '3_0': [8],
  '3_1': [9],
  '3_2': [10],
  '3_3': [11],
  '4_0': [12],
};

const KT_META = {
  1: { side: 'left', color: '#1e3a8a', label: 'The Normans: Conquest & Control', dateChip: '1066–c1100', search: 'William' },
  2: { side: 'right', color: '#b45309', label: 'Life Under the Normans', dateChip: '1066–c1100', search: 'Domesday' },
  3: { side: 'left', color: '#6b1d2f', label: 'Norman Church & Monasticism', dateChip: '1066–c1100', search: 'Lanfranc' },
  4: { side: 'right', color: '#047857', label: 'Historic Environment Q4 Sites', dateChip: '2027–2029', search: 'White Tower' },
};

const SUBTOPIC_STAGE_GROUPS = {
  '1_0': [
    { idSuffix: 'crisis', label: '1066 Crisis & Blood Heir', stages: [0, 1] },
    { idSuffix: 'rivals', label: 'Harold, Hardrada & William', stages: [2, 3, 4] },
  ],
  '1_1': [
    { idSuffix: 'campaigns', label: 'Stamford Bridge & Pevensey', stages: [0, 1] },
    { idSuffix: 'hastings', label: 'Shieldwall, Feigned Retreat & Death', stages: [2, 3, 4] },
  ],
  '1_2': [
    { idSuffix: 'castles_revolts', label: 'Castles, Marches & Early Revolts', stages: [0, 1] },
    { idSuffix: 'harrying_earls', label: 'Harrying, Ely & 1075 Earls', stages: [2, 3, 4] },
  ],
  '1_3': [
    { idSuffix: 'government', label: 'Writs, Patronage & Odo Arrest', stages: [0, 1] },
    { idSuffix: 'rufus', label: '1087 Split, 1088 Revolt & Rufus', stages: [2, 3, 4] },
  ],
  '2_0': [
    { idSuffix: 'pyramid', label: 'Landholding, Knights & Peasants', stages: [0, 1, 2] },
    { idSuffix: 'elites', label: 'Inheritance, Patronage & Aristocracy', stages: [3, 4] },
  ],
  '2_1': [
    { idSuffix: 'courts_forest', label: 'Courts, Murdrum & Forest Laws', stages: [0, 1, 2] },
    { idSuffix: 'domesday', label: 'Domesday Survey & Royal Control', stages: [3, 4] },
  ],
  '2_2': [
    { idSuffix: 'rural_life', label: 'Work, Food & Cottage Continuity', stages: [0, 1, 2] },
    { idSuffix: 'rural_change', label: 'Rents, Harried Waste & Balance', stages: [3, 4] },
  ],
  '2_3': [
    { idSuffix: 'urban_trade', label: 'Towns, Markets & Craft Guilds', stages: [0, 1, 2] },
    { idSuffix: 'stone_speech', label: 'Stone Skylines & French Language', stages: [3, 4] },
  ],
  '3_0': [
    { idSuffix: 'purge', label: 'Stigand, Bishops & Celibacy', stages: [0, 1, 2] },
    { idSuffix: 'synods', label: 'Church Courts & 1072 Accord', stages: [3, 4] },
  ],
  '3_1': [
    { idSuffix: 'buildings', label: 'Wealth, Cathedrals & Romanesque', stages: [0, 1, 2] },
    { idSuffix: 'education', label: 'Parishes, Archdeacons & Latin Schools', stages: [3, 4] },
  ],
  '3_2': [
    { idSuffix: 'papacy', label: 'Gregory VII, Rufus & Flambard', stages: [0, 1] },
    { idSuffix: 'anselm', label: 'Anselm, Rockingham & Investiture', stages: [2, 3, 4] },
  ],
  '3_3': [
    { idSuffix: 'revival', label: 'Abbot Purge & Cluniac Revival', stages: [0, 1] },
    { idSuffix: 'cloister', label: 'Constitutions, Charity & Latin Scriptoria', stages: [2, 3, 4] },
  ],
  '4_0': [
    { idSuffix: 'lenses_hastings_tower', label: '5 Lenses, 2027 Hastings & 2028 White Tower', stages: [0, 1, 2] },
    { idSuffix: 'priory_q4', label: '2029 Castle Acre Priory & Q4 Method', stages: [3, 4] },
  ],
};

function cleanSpecText(str) {
  return String(str || '').replace(/^\d+\.\d+\s+/, '').trim();
}

function buildMindmapSidecar() {
  const ktChildren = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const meta = KT_META[ktNum];
    const secTitleClean = cleanSpecText(sec.title || sec.keyTopic);
    const firstLessonIdx = SPEC_TOPIC_LESSON_MAP[`${ktNum}_0`][0];
    const fullKtSpecDump = sec.topics
      .map((top) => `${cleanSpecText(top.title)}: ${top.points.map(cleanSpecText).join('; ')}`)
      .join(' • ');

    const subChildren = sec.topics.map((top, tIdx) => {
      const key = `${ktNum}_${tIdx}`;
      const mappedIndices = SPEC_TOPIC_LESSON_MAP[key] || [firstLessonIdx];
      const primaryLessonIdx = mappedIndices[0];
      const primaryLesson = unitData.lessons[primaryLessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const shortSubTitle = cleanTopTitle.split(':')[0].split(';')[0].slice(0, 38).trim();
      const q2Chain = mappedIndices
        .map((li) => `${unitData.lessons[li].datesBadge}: ${unitData.lessons[li].workbook_stages[0].title}`)
        .join(' → ');

      const groups = SUBTOPIC_STAGE_GROUPS[key];
      const ring3Nodes = groups.map((g) => {
        const ring4Nodes = g.stages.map((stIdx, cIdx) => {
          const st = primaryLesson.workbook_stages[stIdx];
          const nb = primaryLesson.narrative_blocks[stIdx];
          const rawText = stripHtmlNormalized(nb.text);
          const boldMatches = [...String(nb.text || '').matchAll(/<strong>([^<]+)<\/strong>/gi)].map((m) => m[1]);
          const twig1 = st.trigger || rawText.slice(0, 95);
          const twig2 = st.connective || st.level_4 || rawText.slice(95, 190);
          return {
            id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}`,
            tier: 4,
            label: st.title,
            dateChip: st.date,
            lessonIndex: primaryLessonIdx,
            stageIndex: stIdx,
            searchTerm: boldMatches[0] || st.title,
            gloss: `${st.title} (${st.date}): ${rawText}`,
            children: [
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t1`,
                tier: 5,
                label: twig1,
                lessonIndex: primaryLessonIdx,
                stageIndex: stIdx,
                searchTerm: boldMatches[0] || st.title,
                gloss: twig1,
              },
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t2`,
                tier: 5,
                label: twig2,
                lessonIndex: primaryLessonIdx,
                stageIndex: stIdx,
                searchTerm: boldMatches[1] || boldMatches[0] || st.title,
                gloss: twig2,
              },
            ],
          };
        });

        return {
          id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}`,
          tier: 3,
          label: g.label,
          dateChip: primaryLesson.workbook_stages[g.stages[0]].date,
          lessonIndex: primaryLessonIdx,
          stageIndex: g.stages[0],
          searchTerm: primaryLesson.vocab[0]?.term || shortSubTitle,
          gloss: g.stages.map((si) => primaryLesson.workbook_stages[si].level_4 || '').join(' '),
          children: ring4Nodes,
        };
      });

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        tier: 2,
        label: shortSubTitle,
        dateChip: primaryLesson.datesBadge,
        lessonIndex: primaryLessonIdx,
        stageIndex: 0,
        searchTerm: primaryLesson.vocab[0]?.term || shortSubTitle,
        q2Chain,
        gloss: `${cleanTopTitle}: ${top.points.map(cleanSpecText).join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}`,
        children: ring3Nodes,
      };
    });

    return {
      id: `kt${ktNum}`,
      keyTopicNumber: ktNum,
      tier: 1,
      side: meta.side,
      color: meta.color,
      label: meta.label,
      dateChip: meta.dateChip,
      lessonIndex: firstLessonIdx,
      stageIndex: 0,
      searchTerm: meta.search,
      gloss: `${secTitleClean} — ${fullKtSpecDump}`,
      children: subChildren,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v9-5ring-twigs',
    optionCode: '8145/2B/A',
    paperType: 'AQA Paper 2B',
    paperLabel: 'AQA Paper 2 · Section B (British Depth Study)',
    courseTitle: 'Norman England, c1066–c1100',
    examDateBoundary: 'c1066–c1100',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/2B/A). Independent educational resource — not endorsed by AQA.',
    contextBoundaryNote:
      'Covers Norman rule from the 1066 succession crisis through William I and William II Rufus to c1100 (Rockingham 1095, Anselm, Cluniac reform, and the 2027–2029 Historic Environment sites).',
    root: {
      id: 'root',
      tier: 0,
      label: 'Norman England',
      subLabel: 'AQA 8145/2B/A',
      dateChip: 'c1066–c1100',
      gloss:
        'British Depth Study exploring 1066 claimants, Stamford Bridge and Hastings, motte-and-bailey castles, Harrying of the North, William II Rufus, feudalism, Domesday Book, Forest laws, rural villages and towns, Lanfranc, Anselm, Cluniac monasteries, and 2027–2029 Historic Environment studies.',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/aqa_norman_england.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: 'Jan–Sept 1066',
      event: 'Edward Dies Childless & 4 Claimants Contest the Throne',
      significance:
        'Passing over teenage Edgar Ætheling, the Witan elected Earl Harold Godwinson, drawing Harold’s brother Tostig and Harald Hardrada north while Duke William secured Pope Alexander II’s sacred banner.',
    },
    {
      year: 'Sept–Oct 1066',
      event: 'Stamford Bridge (25 Sept) & Battle of Hastings (14 Oct)',
      significance:
        'Crushing Hardrada cost vital housecarls days before William’s Pevensey landing; combined arms—cavalry feigned retreats plus high-angle arrows—broke Senlac’s shieldwall and killed Harold.',
    },
    {
      year: '1067–1075',
      event: '500 Castles, Exeter, Harrying of the North, Ely & 1075 Earls',
      significance:
        'Rapid motte-and-bailey forts, Marcher earldoms, 1069–70 northern scorched-earth famine ("waste"), bridging Ely against Hereward (1071), and defeating the 1075 Earls ended major revolts.',
    },
    {
      year: '1087–c1100',
      event: '1087 Inheritance, Odo’s 1088 Revolt & William II Rufus',
      significance:
        'Splitting Normandy (Robert Curthose) and England (William II Rufus) sparked Odo’s 1088 rebellion, crushed with English fyrd aid before Ranulf Flambard maximised Danegeld and Church taxes to 1100.',
    },
    {
      year: '1066–1086',
      event: 'Feudal Landholding, Knight Service, Reliefs & Takeover',
      significance:
        'Tenants-in-chief supplied ~5,000 knights (later scutage) under primogeniture and Crown reliefs/wardship while dispossessing native English lords to below 5% of land by 1086.',
    },
    {
      year: '1067–1086',
      event: 'Shire Continuity, Trial by Battle, Murdrum, Forests & Domesday',
      significance:
        'William kept shire courts and trial by ordeal alongside trial by battle, collective 46-mark murdrum fines, harsh New Forest hunting bans, and the 1085–86 Domesday tax audit.',
    },
    {
      year: 'c1066–c1100',
      event: 'Rural Village Continuity & Norman Towns / Language Divide',
      significance:
        'Open strips, pottage, and wattle huts stayed mostly English while rents climbed and villeinage spread; booming towns linked sheep-wool ports to Flanders alongside French and Latin elites.',
    },
    {
      year: '1070–1089',
      event: 'Deposing Stigand, Lanfranc’s Reforms & 1072 Accord',
      significance:
        'Normanisation ousted native bishops except Wulfstan; Lanfranc enforced synods, separate Church courts, clerical celibacy (1076 compromise), urban cathedral sees, and Canterbury primacy over York.',
    },
    {
      year: '1070–c1100',
      event: 'Romanesque Cathedrals, Rockingham (1095) & Anselm’s Exile',
      significance:
        'Normans rebuilt huge Romanesque stone cathedrals and Latin schools; after 1089, Rufus’s empty-see raids clashed with Archbishop Anselm over Pope Urban II at Rockingham (1095) and investiture.',
    },
    {
      year: '1077–c1100',
      event: 'Cluniac Priories, Monastic Constitutions, Charity & Scriptoria',
      significance:
        'Monastic foundations multiplied from 60 past 250 under Lanfranc’s Constitutions and Burgundian Cluniac houses (Lewes, Castle Acre), uniting gatehouse charity with Latin chronicles.',
    },
  ];

  const ktFences = {
    1: { fence: '1066–c1100 (through William II Rufus)', warn: 'Include 1087–c1100 Rufus, 1088 Rochester, and Ranulf Flambard; stay before Henry I’s 1106 Tinchebray campaign.' },
    2: { fence: 'c1066–c1100 (Feudalism, Law, Villages & Towns)', warn: 'Avoid later 1215 Magna Carta clauses or 1348 Black Death labour shifts.' },
    3: { fence: 'c1066–c1100 (Lanfranc, Rufus, Anselm & Cluniacs)', warn: 'Do NOT confuse 1095 Rockingham/Anselm with 1170 Thomas Becket under Henry II.' },
    4: { fence: 'Exam Year Specific (2027 · 2028 · 2029)', warn: 'Always connect physical site features directly to Paper 2B Q4 wider Norman context (0 SPaG).' },
  };

  const keyTopics = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const f = ktFences[ktNum];
    const secTitleClean = cleanSpecText(sec.title || sec.keyTopic);
    const subTopics = sec.topics.map((top, tIdx) => {
      const mappedIndices = SPEC_TOPIC_LESSON_MAP[`${ktNum}_${tIdx}`] || [0];
      const anchors = top.points.map((pt) => {
        const cleanPt = cleanSpecText(pt);
        return {
          title: cleanPt.slice(0, 75),
          specStatement: cleanPt,
        };
      });
      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code: `${ktNum}.${tIdx + 1}`,
        title: cleanSpecText(top.title),
        dateFence: f.fence,
        outsideFenceWarning: f.warn,
        linkedLessonIndices: mappedIndices,
        anchors,
      };
    });

    return {
      id: `kt${ktNum}`,
      number: ktNum,
      title: secTitleClean,
      dateFence: f.fence,
      outsideFenceWarning: f.warn,
      subTopics,
    };
  });

  return {
    unitId: UNIT_ID,
    optionCode: '8145/2B/A',
    paperLabel: 'AQA Paper 2 · Section B (British Depth Study)',
    courseTitle: 'Norman England, c1066–c1100',
    examDateBoundary: 'c1066–c1100',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/2B/A). Independent educational resource — not endorsed by AQA.',
    nonExaminedContextNote:
      'Brief pre-1066 Wessex context anchors Edward the Confessor and Anglo-Saxon institutions; always trace Norman rule right through William II Rufus, Flambard, Anselm, and Cluniac monasticism to c1100.',
    rescueTop10,
    keyTopics,
  };
}

// ============================================================================
// 5. COURSE GLOSSARY & TEACHER GUIDANCE SIDECARS
// ============================================================================
function buildGlossarySidecar() {
  const seen = new Set();
  const out = [];
  for (const lesson of unitData.lessons) {
    for (const v of lesson.vocab) {
      const key = v.term.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        term: v.term,
        pronunciation: v.pronunciation || v.term,
        definition: v.definition || v.def,
      });
    }
  }
  return out;
}

function buildTeacherGuidanceSidecar() {
  const lessonsObj = {};
  unitData.lessons.forEach((l, idx) => {
    let safeg = null;
    if (idx === 2) {
      safeg =
        'Present the 1069–70 Harrying of the North and winter starvation in calm, dignified historical terms without sensationalised physical violence.';
    } else if (idx === 5) {
      safeg =
        'Explain medieval corporal and Forest law punishments (blinding, mutilation, hanging) objectively as instruments of conqueror deterrence.';
    } else if (idx === 7) {
      safeg =
        'Teach William I’s invitation of Rouen Jewish financiers and rising medieval hostility sensitively without stereotyping, highlighting their royal protection and urban economic role.';
    } else if (idx === 11) {
      safeg =
        'Teach the 1083 Glastonbury Abbey bloodshed beside the altar objectively as evidence of resistance to enforced Norman liturgical reform.';
    }

    lessonsObj[l.id] = {
      curriculum_link: l.specification_anchor,
      discussion_question: l.enquiry,
      discussion_guidance: l.workbook_stages[4].level_4,
      misconceptions: l.teacher_notes.misconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality: safeg,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'AQA GCSE (9–1) History Paper 2 Section B Option BA: Norman England, c1066–c1100 (8145/2B/A).',
      disciplinary_threads:
        'Strict AQA Paper 2B Tariffs (40 marks, 60 mins, 0 SPaG marks): Q1 How convincing is Interpretation A? (8m — zero provenance!), Q2 Explain what was important about X (8m), Q3 Write an account of... (8m), Q4 Historic Environment Site Study (16m — 2027 Battle of Hastings, 2028 The White Tower, 2029 Castle Acre Priory).',
      non_specialist_summary:
        'Covers 12 permanent lessons across Conquest & Control (KT1), Life under the Normans (KT2), Norman Church & Monasticism (KT3), plus Lesson 13 Interactive Historic Environment Hub (KT4). Extends through William II Rufus to c1100.',
    },
    lessons: lessonsObj,
  };
}

// ============================================================================
// 6. PLENARY ARENA CORNERS, STANDOFFS & 15-QUESTION UNSEEN MOCK BANK
// ============================================================================
const CORNER_STYLES = [
  { corner: 'Corner 1', location: 'Front Left', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', badgeBg: '#fee2e2' },
  { corner: 'Corner 2', location: 'Front Right', color: '#2563eb', bg: '#eff6ff', border: '#93c5fd', badgeBg: '#dbeafe' },
  { corner: 'Corner 3', location: 'Back Left', color: '#d97706', bg: '#fffbeb', border: '#fcd34d', badgeBg: '#fef3c7' },
  { corner: 'Corner 4', location: 'Back Right', color: '#059669', bg: '#f0fdf4', border: '#86efac', badgeBg: '#dcfce7' },
];

function buildArenaCornersJs() {
  const out = {};
  unitData.lessons.forEach((l) => {
    const fc = l.four_corners;
    out[l.id] = {
      enquiry: fc.prompt,
      corners: fc.corners.map((c, idx) => {
        const body = c.summary || c.text || '';
        return {
          ...CORNER_STYLES[idx],
          label: c.label.toUpperCase(),
          title: c.label,
          detail: body,
          starter: `&ldquo;Our corner (${c.label}) mattered most because ${body.charAt(0).toLowerCase()}${body.slice(1).replace(/\.$/, '')}.&rdquo;`,
        };
      }),
    };
  });
  return `/**
 * ARENA FOUR CORNERS: Norman England, c1066–c1100 (aqa_norman_england)
 * 13 Curated Evaluative Historical Debates across Parts 1–4 (AQA 8145/2B/A).
 */
export const AQA_NORMAN_ENGLAND_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

const STANDOFF_DEBATES = [
  {
    prompt: 'Which 1066 claimant possessed the STRONGEST combination of legal right and practical power?',
    left: { name: 'Historian A: Harold Godwinson', title: 'Witan Election, Wessex Wealth & Armies', points: ['Elected legitimately by the Witan, commended beside Edward’s deathbed, and richest earl in England.', 'Proven commander in Wales whom adult English earls trusted against Viking and Norman fleets.'] },
    right: { name: 'Historian B: Duke William', title: '1051 Promise, 1064 Oath & Papal Banner', points: ['Backed by Edward’s 1051 kinship tie and Harold’s 1064 holy relic oath against Stigand’s stained coronation.', 'Secured Pope Alexander II’s banner, 700 vessels, and knights from Brittany, Flanders, and Normandy.'] },
  },
  {
    prompt: 'Did Duke William win Hastings mainly through Superior Tactics or Harold’s Prior Misfortunes?',
    left: { name: 'Historian A: Norman Combined Arms', title: 'Cavalry, Archers & Feigned Retreats', points: ['William lifted his helmet to halt Breton panic and turned accidental flight into repeated feigned retreats.', 'Pairing heavy shock cavalry with high-angle plunging arrows forced gaps in Harold’s locked shieldwall.'] },
    right: { name: 'Historian B: Harold’s Fatigue & Timing', title: 'Stamford Bridge & Unready Fyrd', points: ['Crushing Hardrada 190 miles north cost elite housecarls and left fresh Edwin and Morcar levies absent.', 'For six hours on steep Senlac Ridge, even exhausted defenders held firm until late dusk chaos.'] },
  },
  {
    prompt: 'What Secured Norman Control (1067–75) More Effectively: Rapid Castles or Ruthless Terror?',
    left: { name: 'Historian A: Permanent Castles', title: '500 Mottes & Marcher Earldoms', points: ['Timber motte-and-bailey forts rose in one to two weeks inside cities like York, Lincoln, and Exeter.', 'Autonomous Marcher earldoms at Chester, Shrewsbury, and Hereford anchored border defence permanently.'] },
    right: { name: 'Historian B: Decisive Terror', title: '1069–70 Harrying & Ely', points: ['When northern rebels killed York’s garrison in 1069, burning crops and ploughs crippled resistance for decades.', 'Bridging two miles of swamp at Ely and beheading Waltheof (1076) terrified any surviving native conspirators.'] },
  },
  {
    prompt: 'Under William II Rufus (1087–c1100), was Royal Authority Stronger or Weaker than under William I?',
    left: { name: 'Historian A: Aggressive Royal Grip', title: '1088 Victory & Flambard Finance', points: ['Rufus crushed Odo’s 1088 revolt at Rochester using English fyrd levies without Curthose crossing the Channel.', 'Ranulf Flambard squeezed sky-high reliefs and Church revenues, financing Carlisle’s fort and Normandy’s 1096 lease.'] },
    right: { name: 'Historian B: Brittle & Resented', title: 'Divided Realm & Church Clashes', points: ['Splitting Normandy from England in 1087 left cross-Channel barons chronically uneasy and rebellious.', 'Broken 1088 tax promises and looting vacant bishoprics united monks and barons behind Anselm at Rockingham.'] },
  },
  {
    prompt: 'Was Norman Feudalism Designed Primarily for Military Defence or Royal Financial Control?',
    left: { name: 'Historian A: Military Backbone', title: '5,000 Knights & Castles', points: ['Every tenant-in-chief owed fixed quotas of armed horsemen for 40 days yearly plus castle-guard duty.', 'Primogeniture kept baronies whole specifically so heirs could fund warhorses, chainmail, and garrisons.'] },
    right: { name: 'Historian B: Cash & Patronage Leverage', title: 'Reliefs, Wardships & Scutage', points: ['Crucial feudal incidents—heavy reliefs, orphan wardship, marriage sales, and forfeiture—kept magnates financially chained.', 'By the 1090s Rufus preferred collecting cash scutage to hiring tougher mercenary soldiers directly.'] },
  },
  {
    prompt: 'Did the Domesday Book Represent Mainly Administrative Genius or Conqueror Extortion?',
    left: { name: 'Historian A: Administrative Mastery', title: '13,418 Settlements in 8 Months', points: ['Seven commissioner circuits audited England village by village under oath with unrivalled statistical precision.', 'Combined with the 1086 Oath of Salisbury, it settled disputed feudal titles on permanent legal parchment.'] },
    right: { name: 'Historian B: Tax & Legal Oppression', title: 'Danegeld Squeezes & "Final Judgement"', points: ['Triggered by 1085 mercenary bills, Domesday immediately uncovered under-taxed manors for stiffer geld demands.', 'English subjects called it "Domesday" because dispossessed thegns and humbled ceorls had zero legal appeal.'] },
  },
  {
    prompt: 'Did Rural Village Life (c1066–c1100) Experience Deeper Continuity or Disruptive Change?',
    left: { name: 'Historian A: Enduring Bedrock', title: 'Open Fields, Pottage & Cottages', points: ['Peasants farmed the same open strips with ox-ploughs, guided by English reeves beneath unchanging harvest seasons.', 'Wattle-and-daub hearths, barley bread, pottage, and village Old English speech survived intact below baronial castles.'] },
    right: { name: 'Historian B: Shrinking Freedom & Waste', title: 'Villeinage, Tolls & Yorkshire Ruins', points: ['Free ceorls slipped into tied unfree villeins paying mill, oven, and marriage fines to French-speaking bailiffs.', 'Forest laws banned deer hunting, while one-third of Yorkshire lay recorded as "waste" twenty years after Hastings.'] },
  },
  {
    prompt: 'Did Norman Conquest Harm English Towns First or Spark Lasting Urban Prosperity?',
    left: { name: 'Historian A: Initial Destruction', title: 'House Clearances & Higher Taxes', points: ['Planting urban castles cleared hundreds of houses in York, Lincoln, and Norwich while sieges battered towns.', 'Burdening cities with garrison upkeep and higher royal tallages pinched older Anglo-Saxon burgesses early on.'] },
    right: { name: 'Historian B: Cross-Channel Boom', title: 'Markets, Guilds & Flemish Wool', points: ['By the 1080s trade pivoted south to Flanders and Normandy, exporting wool for French wine and Caen limestone.', 'New French boroughs, burgage cash tenure, craft guilds, and Rouen Jewish credit rebuilt towns in stone.'] },
  },
  {
    prompt: 'Did Archbishop Lanfranc Reform the English Church Mainly for Holiness or Royal Control?',
    left: { name: 'Historian A: Genuine Moral Reform', title: 'Simony Ban, Synods & Celibacy', points: ['Lanfranc banned simony, pluralism, and nepotism while balancing village married clergy cleanly in 1076.', 'National councils, diocesan archdeacons, and Canon Law Church courts raised clerical discipline across England.'] },
    right: { name: 'Historian B: Royal & Norman Consolidation', title: 'Stigand Purge, Urban Sees & York', points: ['Deposing Saxon bishops except Wulfstan gave castles, taxes, and border sees to trusted Norman monks.', 'Shifting cathedrals into boroughs and winning York’s 1072 submission blocked northern ecclesiastical rebellion.'] },
  },
  {
    prompt: 'Did Cathedral Rebuilding Express Christian Devotion More than Norman Political Intimidation?',
    left: { name: 'Historian A: Sacred Romanesque Glory', title: 'Round Arches, Vaults & Schools', points: ['Bishops invested huge Church estates and tithes into Europe’s finest rib vaults at Durham (1093) and Canterbury.', 'Expanding cathedral grammar schools trained literate Latin clerks and preserved European theology.'] },
    right: { name: 'Historian B: Stone Symbols of Conquest', title: 'Dwarfing Timber Cities', points: ['Demolishing revered Saxon minsters beside royal castles at Lincoln and Durham proclaimed native heritage inferior.', 'Soaring bell towers in imported Caen and Barnack limestone broadcast irreversible French lordship overhead.'] },
  },
  {
    prompt: 'In the Clash Over Crown vs Papacy (1066–c1100), Who Held the Upper Hand: Kings or Popes?',
    left: { name: 'Historian A: Royal Supremacy Held', title: 'William I Veto & 1097 Exile', points: ['William I refused Gregory VII’s 1080 homage demand flatly while blocking unread papal bulls and excommunications.', 'William II Rufus raided vacant sees for years and drove stubborn Archbishop Anselm into exile in 1097.'] },
    right: { name: 'Historian B: Rising Papal Independence', title: 'Rockingham 1095 & Investiture', points: ['At Rockingham (1095), even lay Norman barons refused to depose Anselm for obeying Pope Urban II.', 'Separate Church courts and Europe’s Investiture ban forced English kings into bitter retreat after 1100.'] },
  },
  {
    prompt: 'Were Norman Monasteries Driven More by Spiritual Idealism or Aristocratic Status?',
    left: { name: 'Historian A: Pure Liturgy & Charity', title: 'Constitutions, Cluny & Infirmaries', points: ['Lanfranc’s Constitutions (c1077) enforced silence, poverty, and eight daily offices starting at 2 a.m.', 'Almoners fed village poor daily, infirmaries healed travellers, and scriptoria created European Latin libraries.'] },
    right: { name: 'Historian B: Penance & Noble Display', title: 'Battle Abbey & Warenne Pride', points: ['Guilt over Hastings and Yorkshire slaughter drove barons to buy Cluniac prayers escaping purgatory.', 'Ornate Barnack stone facades like Castle Acre beside baronial fortresses projected family prestige cleanly.'] },
  },
  {
    prompt: 'In Paper 2B Question 4, Does Site Physical Structure or Wider Norman Context Carry More Weight?',
    left: { name: 'Historian A: Grounded Site Evidence', title: 'Slopes, Caen Ashlar & Cloisters', points: ['Concrete specifics—750m Senlac slopes, 4.6m White Tower walls, or Barnack arcading—keep answers anchored.', 'Tracking design changes proves whether fortification, royal status, or liturgy dominated each site.'] },
    right: { name: 'Historian B: Wider Contextual Argument', title: 'Escaping the Tour-Guide Trap', points: ['Physical features earn Level 4 only when linked to 1066 conquest, 1070s revolts, or Cluniac salvation.', 'Weighing three causal factors fairly across parts 1–3 turns stone descriptions into 16-mark judgement.'] },
  },
];

function buildArenaStandoffsJs() {
  const out = {};
  unitData.lessons.forEach((l, idx) => {
    out[l.id] = STANDOFF_DEBATES[idx] || STANDOFF_DEBATES[0];
  });
  return `/**
 * HISTORIOGRAPHICAL STANDOFF: Norman England, c1066–c1100 (aqa_norman_england)
 * 13 Balanced Analytical Debates across Parts 1–4 (AQA 8145/2B/A).
 */
export const AQA_NORMAN_ENGLAND_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 15 Unseen Paper 2B Practice Questions (L1–L12 + all 3 HE sites in L13)
const UNSEEN_MOCK_BANK = [
  {
    lessonId: 'lesson_1_1', canonId: 'lesson_1', qCode: 'Q1', type: 'aqa_interpretation_8', marks: 8, targetMins: 10,
    questionText: 'How convincing is Interpretation A about why Harald Hardrada and Tostig threatened King Harold II in 1066? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
    interpretation: {
      label: 'Interpretation A',
      author: 'Adapted from a modern Scandinavian-British history survey (2019)',
      text: 'Harald Hardrada’s 1066 northern invasion was merely an opportunistic pirate raid seeking quick Yorkshire silver rather than a serious claim to rule England, and Tostig brought him little local help.',
    },
    l1: 'Interpretation A says Hardrada only wanted silver and Tostig did not help him. Actually Hardrada had a 1042 pact with Magnus and brought 300 ships with Tostig.',
    l2: 'Interpretation A rightly notes northern raids yielded plunder, yet underestimates both Hardrada’s dynastic claim and Tostig’s role. Hardrada claimed England under the 1042 agreement between Magnus and Danish king Harthacnut, sailed with 300 longships, and used ousted Earl Tostig’s northern contacts to crush Edwin and Morcar at Gate Fulford.',
    l4: '<p>Interpretation A is convincing only in noticing how richly Yorkshire plunder tempted northern sea fleets—Hardrada demanded hostages and tribute promptly after seizing York in September 1066. However, dismissing Hardrada as a mere silver-seeker ignoring Tostig’s impact is deeply unconvincing.</p><p>In reality, Hardrada was Norway’s battle-hardened king asserting a legal inheritance claim rooted in the 1042 succession pact between Magnus of Norway and King Harthacnut. Arriving up the Humber and Ouse with around three hundred longships, he sought the English throne itself. Crucially, Harold’s estranged brother Tostig Godwinson—driven from Northumbria in 1065—supplied vital intelligence, continental mercenaries, and guidance through Danelaw territory, enabling Vikings to defeat Earls Edwin and Morcar at Gate Fulford and pull Harold’s housecarls 190 miles away from England’s exposed southern coast.</p>',
  },
  {
    lessonId: 'lesson_1_2', canonId: 'lesson_2', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of the ways in which King Harold II’s victory at Stamford Bridge affected the Battle of Hastings.',
    l1: 'Harold beat Hardrada at Stamford Bridge on 25 September 1066. Then William landed at Pevensey so Harold marched back fast and lost at Hastings.',
    l2: 'Winning Stamford Bridge (25 September 1066) forced Harold to march 190 miles north and 250 miles south at brutal speed while suffering heavy housecarl losses. When Duke William landed unopposed at Pevensey on 28 September and burned Sussex estates, exhausted English survivors rushed into Hastings without Edwin and Morcar’s fresh northern troops.',
    l4: '<p>Harold II’s stunning victory at Stamford Bridge on 25 September 1066 directly undermined England’s ability to resist Duke William nineteen days later. Having released the southern fyrd on 8 September for lack of food, Harold marched roughly 190 miles in four days to ambush Harald Hardrada beside the Derwent. Although killing Hardrada and Tostig shattered Viking invasions forever, fierce hand-to-hand axe fighting killed irreplaceable chainmailed housecarls and left survivors physically drained.</p><p>Consequently, when shifting southerly winds delivered William’s fleet onto undefended Pevensey Bay on 28 September, Harold rushed swiftly south through London while his earls Edwin and Morcar lingered recovering in York. Goaded by Norman ravaging around his Sussex estates, Harold arrayed an understrength, exhausted army atop Senlac Ridge without archers or fresh northern levies—leaving late afternoon shieldwall gaps wide enough for Norman cavalry to exploit.</p>',
  },
  {
    lessonId: 'lesson_1_3', canonId: 'lesson_3', qCode: 'Q2', type: 'aqa_importance_8', marks: 8, targetMins: 10,
    questionText: 'Explain what was important about the three Marcher earldoms in maintaining Norman control after 1066.',
    l1: 'The three Marcher earldoms were Chester, Shrewsbury, and Hereford on the Welsh border. William gave loyal barons big powers to build castles and fight Welsh rebels.',
    l2: 'First, Chester, Shrewsbury, and Hereford guarded England’s volatile western frontier against Welsh princes and English raiders like Eadric the Wild. Second, granting trusted loyalists Hugh d’Avranches, Roger of Montgomery, and William fitzOsbern rare compact estates, tax freedoms, and unchecked castle-building powers locked the borderlands down rapidly.',
    l4: '<p>Establishing the three Marcher earldoms along the Welsh frontier—Chester (Hugh d’Avranches), Shrewsbury (Roger of Montgomery), and Hereford (William fitzOsbern)—was vital first for military frontier security. Repeated border raids by Welsh rulers and English rebels such as Eadric the Wild in 1067 threatened to destabilise western shires before Norman rule could bed in. Unlike scattered English estates elsewhere, compact Marcher earldoms concentrated armed knights directly across dangerous river valleys.</p><p>Equally important, William granted Marcher earls extraordinary legal and financial autonomy to act without slow royal writs: building stone keeps like Chepstow, keeping local taxes and sheriff control, and planning castles across Powys and Gwent. Their swift loyalty later proved indispensable in 1075, when loyal forces along the River Severn penned rebel Earl Roger de Breteuil inside his western frontier before his revolt could spread eastward.</p>',
  },
  {
    lessonId: 'lesson_1_4', canonId: 'lesson_4', qCode: 'Q1', type: 'aqa_interpretation_8', marks: 8, targetMins: 10,
    questionText: 'How convincing is Interpretation A about how William II Rufus survived Bishop Odo’s 1088 rebellion? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
    interpretation: {
      label: 'Interpretation A',
      author: 'Adapted from an analytical history of Anglo-Norman kingship (2020)',
      text: 'William II Rufus survived Bishop Odo’s 1088 rebellion purely because Normandy sent mercenaries to rescue him from Kentish rebels, while ordinary English townsmen stayed quietly out of the quarrel.',
    },
    l1: 'Interpretation A says Normandy sent soldiers to save Rufus and English people stayed out. Actually, Robert Curthose ruled Normandy against Rufus, and thousands of English fyrdmen helped Rufus win Rochester.',
    l2: 'Interpretation A is unconvincing on every major point. Duke Robert Curthose ruled Normandy in 1088 and actually backed Bishop Odo’s rebels—yet failed to sail across the Channel. Far from staying neutral, thousands of native English fyrd soldiers rallied eagerly to Rufus’s banner at Pevensey and Rochester after he promised milder laws, lower taxes, and hunting rights.',
    l4: '<p>Interpretation A is wholly unconvincing because it reverses both Normandy’s role and English popular involvement during the 1088 crisis. Normandy sent zero rescue forces to William II Rufus; instead, Rufus’s elder brother Duke Robert Curthose was the rebel claimant whom Bishop Odo of Bayeux, Robert of Mortain, and Roger of Montgomery fought to install over a reunited Anglo-Norman realm. It was Robert’s own laziness in Rouen—failing to ship knights across the Channel in time—that doomed Odo inside Kent.</p><p>Even more glaringly, Rufus owed his throne directly to ordinary English fyrd militias alongside loyal English-based bishops led by Archbishop Lanfranc and Bishop Wulfstan of Worcester. Offering fairer laws, lighter Danegeld taxes, and relaxed forest hunting—promises later broken—Rufus marched native English levies straight to Pevensey and starved Odo out of Rochester Castle forever.</p>',
  },
  {
    lessonId: 'lesson_2_1', canonId: 'lesson_5', qCode: 'Q2', type: 'aqa_importance_8', marks: 8, targetMins: 10,
    questionText: 'Explain what was important about the replacement of the Anglo-Saxon aristocracy between 1066 and 1086.',
    l1: 'By 1086 almost all English nobles lost their land and around 200 Norman barons took over, meaning English lords owned less than 5% of England.',
    l2: 'First, replacing Saxon earls with ~200 Norman tenants-in-chief swept away future domestic rebel leadership after 1067–75, leaving less than 5% of land in English hands by 1086. Second, concentrating half England’s wealth in eleven Norman families transformed law, language, castles, and feudal obligations permanently.',
    l4: '<p>The near-total replacement of the pre-1066 Anglo-Saxon ruling class was politically decisive in making Norman conquest irreversible within twenty years. Although William initially left obedient earls like Edwin, Morcar, and Waltheof on their estates, each crushed revolt between 1067 and 1075 triggered mass land forfeitures. By the 1086 Domesday survey, native English landowners controlled under five per cent of England’s soil—only two minor English tenants-in-chief, Thurkill of Arden and Colswein of Lincoln, survived at royal table level.</p><p>Socially and culturally, concentrating half of England’s landed wealth in eleven interrelated Norman houses—headed by Robert of Mortain and Bishop Odo—transformed government and society. Dispossessed Saxon thegns sank into peasants, outlaws, or Byzantine exiles, while French-speaking castles, knight-service quotas, primogeniture, and harsher villein dues anchored Norman lordship permanently.</p>',
  },
  {
    lessonId: 'lesson_2_2', canonId: 'lesson_6', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of the ways in which Normans adapted and changed law and justice in England (c1066–c1100).',
    l1: 'Normans kept shire courts, hundred courts, and trial by ordeal. Then William added trial by battle, baronial courts, and the murdrum fine.',
    l2: 'First, Normans preserved Anglo-Saxon local policing—keeping tithings, shire courts, and trial by ordeal under Norman sheriffs to collect taxes cheaply. Next, they imposed conqueror laws: trial by battle for noble disputes, royal fines replacing Saxon wergild, seigneurial manor courts, and collective 46-mark murdrum fines deterring secret attacks on Normans.',
    l4: '<p>Law and justice under the Normans evolved through calculated continuity at village level paired with tough new conqueror protections above. Immediately after 1066, King William left Anglo-Saxon shire courts, hundred courts, collective tithing groups, and God-tested trial by ordeal (hot iron and cold water) intact, simply installing loyal Norman sheriffs to keep taxes and daily policing cheap and efficient.</p><p>However, military occupation rapidly drove sharp legal innovations. Normans introduced knightly trial by battle for serious land and treason disputes, raised baronial honorial courts over manor tenants, and diverted traditional wergild blood-compensation straight into the royal treasury. Above all, the feared murdrum fine forced any hundred failing to catch a Norman’s killer within five days to pay forty-six silver marks—stopping guerrilla ambushes across conquered shires.</p>',
  },
  {
    lessonId: 'lesson_2_3', canonId: 'lesson_7', qCode: 'Q1', type: 'aqa_interpretation_8', marks: 8, targetMins: 10,
    questionText: 'How convincing is Interpretation A about how much daily village life changed for English peasants after 1066? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
    interpretation: {
      label: 'Interpretation A',
      author: 'Adapted from an economic study of Domesday England (2021)',
      text: 'The Norman Conquest upturned every aspect of English peasant routines: French bailiffs wiped out open-field strip farming, banned home-brewed ale, and forced every southern villager to abandon timber cottages for stone houses.',
    },
    l1: 'Interpretation A says Normans wiped out open fields and forced peasants into stone houses. That is wrong because villagers still farmed strips with oxen and lived in smoky wattle-and-daub huts.',
    l2: 'Interpretation A is convincing only in recognising new French-speaking bailiffs looming over manors—yet completely unconvincing about farming, diet, and housing. Peasants still ploughed unchanged open-field strips guided by English reeves, drank weak ale alongside barley bread and pottage, and lived in timber wattle-and-daub huts while only parish churches turned to stone.',
    l4: '<p>Interpretation A is convincing solely when noting that foreign French-speaking lords and bailiffs replaced Saxon thegns above the village manor—bringing steeper rents, mill and bread-oven monopolies, and falling freedom as ceorls became unfree villeins. Outside that manorial pressure, its picture of uprooted daily routines is deeply unconvincing.</p><p>In reality, rural village life displayed profound continuity between 1060 and c1100. Norman lords wanted steady harvest profits, so native English reeves kept eight-ox plough teams turning unchanged open-field strips. Families still ate dark barley bread and vegetable pottage washed down with safe home-brewed ale, and wintered inside smoky one-room wattle-and-daub thatched cottages shared with cattle. Only timber parish churches gradually gained carved limestone walls—while catastrophic upheaval hit specific harried northern shires recorded as Yorkshire "waste".</p>',
  },
  {
    lessonId: 'lesson_2_4', canonId: 'lesson_8', qCode: 'Q2', type: 'aqa_importance_8', marks: 8, targetMins: 10,
    questionText: 'Explain what was important about guilds and burgage tenure in Norman towns (c1066–c1100).',
    l1: 'Guilds set fair prices and trained apprentices, while burgage tenure meant townsfolk paid cash rent instead of farming the lord’s strips like village villeins.',
    l2: 'First, burgage tenure made towns rare islands of legal freedom where burgesses paid fixed cash rent instead of unpaid farm work, could buy and sell houses freely, and escaped villeinage after a year and a day. Second, merchant and craft guilds regulated prices, protected apprentices, and strengthened middle-class wealth.',
    l4: '<p>Burgage tenure was crucially important because it created a legally free urban population inside feudal England. Unlike tied rural villeins forced to plough demesne strips three days weekly and pay mill or marriage fines, town burgesses paid a simple fixed annual cash rent, freely sold or mortgaged narrow street workshops, and often bought royal borough charters granting self-taxation—allowing even escaped peasants residency freedom after a year and a day.</p><p>Alongside burgage charters, merchant and craft guilds provided the commercial backbone enabling English towns to thrive after early castle clearances. Uniting local weavers, bakers, smiths, and shoemakers, guilds policed honest weights, barred unfair outside undercutting, trained apprentices systematically, and supported sick families—helping urban merchants profit from booming Flemish wool and Caen stone trade.</p>',
  },
  {
    lessonId: 'lesson_3_1', canonId: 'lesson_9', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of the ways in which King William I and Archbishop Lanfranc reorganised Church leadership and courts between 1070 and 1087.',
    l1: 'First they got rid of Stigand in 1070 and put Norman bishops everywhere except Worcester. Next Lanfranc held synods, banned simony, made Church courts, and moved sees to towns.',
    l2: 'Starting at Winchester in 1070, papal legates deposed corrupt Archbishop Stigand and replaced native bishops rapidly with Norman monks until only Wulfstan of Worcester remained by 1080. Lanfranc then used national synods to ban simony and pluralism, built separate Canon Law Church courts (1072–76), moved rural sees to fortified cities, and won Canterbury primacy in 1072.',
    l4: '<p>Between 1070 and 1087, King William I and Archbishop Lanfranc transformed English Church leadership from local autonomy into a disciplined, centralised Norman institution. Moving immediately after northern revolts ended, papal legates at the 1070 Council of Winchester deposed pluralist Archbishop Stigand and began systematic Normanisation—installing continental monks until Bishop Wulfstan of Worcester stood as the lone English bishop by 1080.</p><p>With loyal prelates aligned, Lanfranc rebuilt governance through frequent national councils and synods banning simony, nepotism, and clerical marriage (sparing existing rural wives in 1076). Between 1072 and 1076 separate Church courts removed clerical trials and moral disputes from sheriffs into Canon Law under new archdeacons, while bishoprics shifted from sleepy villages into castles at Lincoln, Norwich, and Salisbury—all crowned by the 1072 Accord of Winchester binding York to Canterbury.</p>',
  },
  {
    lessonId: 'lesson_3_2', canonId: 'lesson_10', qCode: 'Q1', type: 'aqa_interpretation_8', marks: 8, targetMins: 10,
    questionText: 'How convincing is Interpretation A about how Norman rule affected local parish priests and everyday worship? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
    interpretation: {
      label: 'Interpretation A',
      author: 'Adapted from a cultural study of medieval English parishes (2018)',
      text: 'Just as Norman bishops tore down English cathedrals, William I immediately expelled every English village parish priest, forced peasants to worship in new stone buildings within a year, and abolished all village church customs.',
    },
    l1: 'Interpretation A says Normans sacked every village priest. That is wrong because bishops turned Norman while almost all ordinary village priests stayed native English.',
    l2: 'Interpretation A is convincing only in recognising that many wooden parish churches were gradually rebuilt in carved Norman stone—yet totally wrong about parish priests. Unlike senior cathedrals, humble rural priests were nominated by local lords, lived poorly off glebe strips like neighbours, and remained overwhelmingly English-born, with married rural priests even keeping existing wives under Lanfranc’s 1076 compromise.',
    l4: '<p>Interpretation A is convincing only in reflecting physical stone rebuilding across England’s countryside—over two thousand timber village churches gradually acquired durable limestone chancels and chevron-carved Norman arches over the coming decades. Otherwise, it badly confuses elite cathedral purges with humble village life.</p><p>Far from expelling parish clergy, Norman bishops replaced cathedral leadership while relying upon native English village priests who spoke the villagers’ Old English tongue. Paid humbly from small glebe strips and manor tithes, rural priests lived almost identically to peasant neighbours and were even permitted to keep existing wives under Archbishop Lanfranc’s pragmatic 1076 council compromise. While archdeacons now inspected altars and books annually, daily village worship retained deep native continuity.</p>',
  },
  {
    lessonId: 'lesson_3_3', canonId: 'lesson_11', qCode: 'Q2', type: 'aqa_importance_8', marks: 8, targetMins: 10,
    questionText: 'Explain what was important about Ranulf Flambard in shaping Crown–Church relations under William II Rufus (1087–1100).',
    l1: 'Ranulf Flambard helped William Rufus take money from empty churches like Canterbury for four years, making monks hate the king and sparking Anselm’s arguments.',
    l2: 'First, royal treasurer Ranulf Flambard pioneered systematic financial exploitation of Church vacancies—persuading Rufus to leave Canterbury empty (1089–93) and sell offices for mercenary silver. Second, Flambard’s greed destroyed William I and Lanfranc’s harmony with Rome, turning devout monks against the Crown and deepening Anselm’s bitter standoff from 1093 to 1100.',
    l4: '<p>Ranulf Flambard—William II Rufus’s chief financial minister and later Bishop of Durham (1099)—was pivotal first because he turned England’s wealthy bishoprics and abbeys directly into cash machines for royal warfare. Seeing that Church tenants-in-chief owed feudal dues when dying, Flambard systematically kept bishoprics and abbeys vacant for years after Lanfranc’s 1089 death—leaving Canterbury empty nearly four years while royal bailiffs drained manor profits straight into Winchester’s treasury.</p><p>Second, Flambard’s brazen simony and exploitation shattered the cooperative balance William I and Lanfranc had maintained with Rome. Outraged chroniclers branded him an enemy of God, and terrified Rufus himself repented momentarily during his 1093 illness to appoint saintly Anselm. Once Rufus recovered and resumed Flambard’s plundering, violent clashes over reform synods, Rockingham (1095), and Anselm’s 1097 exile became unavoidable.</p>',
  },
  {
    lessonId: 'lesson_3_4', canonId: 'lesson_12', qCode: 'Q2', type: 'aqa_importance_8', marks: 8, targetMins: 10,
    questionText: 'Explain what was important about Archbishop Lanfranc’s Monastic Constitutions (c1077) for English monasteries.',
    l1: 'Lanfranc’s Monastic Constitutions set strict rules of poverty, silence, and obedience for monks at Canterbury and across England.',
    l2: 'First, Lanfranc’s Monastic Constitutions unified England’s scattered, relaxed Benedictine houses under strict French Bec and Cluniac standards—banning private pocket money, hunting dogs, and meat feasts. Second, enforcing silent hand signs, eight daily prayer services, and abbatial obedience boosted monastic spiritual reputation and prepared the way for Cluniac expansion.',
    l4: '<p>Written around 1077 for Christ Church Canterbury and adopted swiftly across England, Archbishop Lanfranc’s Monastic Constitutions proved crucial first for restoring uniform continental Benedictine discipline. Before 1066, wealthier English abbeys had grown slack—allowing monks private coins, personal servants, hunting dogs, and indulgent meals. Blending ancient Benedictine rules with strict Normandy Bec and Cluniac practice, Lanfranc banned private property and luxury outright while demanding total cloister silence backed by coded hand signs.</p><p>Equally important, the Constitutions placed clear abbatial oversight and regular liturgy—eight daily Latin offices starting around 2 a.m.—at the heart of English abbey life. Even where initial enforcement bred hostility (culminating at Glastonbury in 1083), reformed discipline rebuilt baronial respect, anchoring both charity almsgiving and a surge from sixty pre-1066 monasteries past 250 houses by 1100.</p>',
  },
  {
    lessonId: 'lesson_13_2027', canonId: 'lesson_13', qCode: 'Q4 (2027)', type: 'aqa_historic_env_16', marks: 16, spag: 0, targetMins: 20,
    questionText: '2027 Historic Environment Practice (Q4): "Natural terrain and Harold’s exhaustion were more important than Norman preparations and leadership in deciding the Battle of Hastings." How far does a study of the Battle of Hastings support this statement?',
    l1: 'The steep Senlac Ridge hill helped Harold hold on all morning, and his soldiers were tired from Stamford Bridge. But William built forts at Pevensey and used feigned retreats to win.',
    l2: 'Terrain and exhaustion heavily shaped the 14 October battle: 750-metre Senlac Ridge with muddy flanks initially blocked Norman cavalry while Harold fought tiredly days after Stamford Bridge without northern earls. Yet Norman preparation—crossing 700 ships, building Pevensey and Hastings forts to provoke battle—and William’s tactical command (helmet rally, feigned retreats, overhead archers) ultimately broke the ridge.',
    l4: '<p>A study of the Battle of Hastings confirms that physical terrain and pre-battle exhaustion played enormous roles across the first six hours of fighting—though neither alone explains Norman triumph. Blocking the narrow Anderida Weald road atop steep 750-metre Senlac Ridge (guarded by boggy stream flanks), King Harold II neutralised Norman heavy cavalry momentum completely all morning. Moreover, arriving straight after marching 190 miles north to defeat Hardrada at Stamford Bridge (25 September) left Harold short of archers, stripped of veteran housecarls, and lacking Edwin and Morcar’s northern levies.</p><p>Nevertheless, superior Norman preparation and Duke William’s tactical leadership proved decisive in overcoming that tough terrain. Securing Pope Alexander II’s banner, landing unopposed at Pevensey (28 September), and planting rapid coastal timber castles at Pevensey and Hastings protected supply lines while burning Harold’s Sussex estates to force hasty combat. On the hillside itself, when panicked Breton knights fled downhill, William shoved back his nasal helmet to rally his ranks—converting accidental flight into combined-arms feigned retreats and plunging overhead archery until Harold fell late on 14 October, commemorated by Battle Abbey’s high altar.</p>',
  },
  {
    lessonId: 'lesson_13_2028', canonId: 'lesson_13', qCode: 'Q4 (2028)', type: 'aqa_historic_env_16', marks: 16, spag: 0, targetMins: 20,
    questionText: '2028 Historic Environment Practice (Q4): "Royal prestige and Christian kingship were just as important as military intimidation in shaping the design of the White Tower." How far does a study of the White Tower support this statement?',
    l1: 'The White Tower showed royal status with its Council Chamber and St John’s Chapel made of Caen stone, but its 4.6m thick walls and high doorway were built to scare Londoners.',
    l2: 'Royal prestige and Christian kingship clearly shaped the White Tower’s interior: St John’s Chapel’s smooth Romanesque Caen arches, the grand Council Chamber, and heated chambers turned a keep into a royal palace overlooking the Thames. However, after bitter 1067–75 revolts, Bishop Gundulf’s 27m tower, 4.6m ragstone walls, raised doorway, spiral stairs, and internal well still prioritised military security and intimidation first.',
    l4: '<p>A study of the White Tower strongly supports seeing royal majesty and Christian kingship as twin pillars woven right alongside fortress security inside Bishop Gundulf’s c1078 design. Rather than erecting a bare frontier keep, William I and William II Rufus built a monumental royal palace towering 27 metres above wooden London. Spacious upper storeys housed a ceremonial Great Hall, Council Chamber, wall fireplaces, and garderobes—hosting royal assemblies while proclaiming wealth via gleaming whitewashed Caen limestone shipped from Normandy. Anchoring the south-east corner stood serene St John’s Chapel, whose rounded Romanesque arcades proclaimed Norman monarchy blessed by God and continental Church reform.</p><p>Even so, sheer military deterrence inside London’s turbulent Roman wall remained the keep’s overriding foundation. After repeated 1067–75 rebellions and Scandinavian raid fears along the Thames port, 4.6-metre thick outer walls, windowless basement stores, an elevated first-floor entrance requiring removable stairs, clockwise fighting spiral staircases, an internal dividing spine wall, and a deep well enabled a handful of knights to hold London indefinitely—extended by Rufus’s 1097 outer curtain wall. Thus while St John’s Chapel elevated prestige and faith, overawing England’s greatest city came first.</p>',
  },
  {
    lessonId: 'lesson_13_2029', canonId: 'lesson_13', qCode: 'Q4 (2029)', type: 'aqa_historic_env_16', marks: 16, spag: 0, targetMins: 20,
    questionText: '2029 Historic Environment Practice (Q4): "Sincere religious devotion and Cluniac monastic reform mattered more than aristocratic display in the foundation and layout of Castle Acre Priory." How far does a study of Castle Acre Priory support this statement?',
    l1: 'William de Warenne II built Castle Acre Priory to pray for his family’s souls and follow strict Cluniac rules, even though the fancy Barnack stone West Front also showed off his wealth.',
    l2: 'Sincere religious anxiety and Cluniac discipline clearly drove Castle Acre’s foundation (c1089) and core layout: escaping cramped castle quarters into the peaceful River Nar valley let monks keep eight daily Latin offices, square cloister silence, piped reredorter hygiene, and gatehouse alms for Norfolk poor. Yet Warenne patronage—pairing the priory beside their Peddars Way fortress with costly Barnack limestone blind arcading and a heated Prior’s Lodging—ensured feudal prestige dazzled equally.',
    l4: '<p>A study of Castle Acre Priory strongly backs sincere religious anxiety and Cluniac reform as essential foundations shaping the monastery’s life and layout. Following William de Warenne I and Gundrada’s awe-struck pilgrimage to Cluny Abbey in Burgundy (founders of Lewes Priory, 1077), their son William de Warenne II feared purgatory after the slaughter of 1066 and 1069–70. Moving monks around 1089 from cramped castle quarters half a mile down into the tranquil River Nar valley allowed uninterrupted observance of Lanfranc’s and Cluny’s discipline: eight nonstop daily services, a quiet cloister garth, Chapter House governance, piped river drainage flushing the two-storey reredorter, infirmary gardens, and gatehouse charity feeding Norfolk poor.</p><p>Nevertheless, separating Cluniac piety from Norman aristocratic status ignores how brazenly Castle Acre advertised Warenne power. Built beside Peddars Way right next to their earth-and-stone fortress, the priory flaunted Fenland-barged cream Barnack limestone across a soaring Romanesque West Front dense with chevron and tiered blind arches—while the comfortable heated Prior’s Lodging hosted noble patrons in baronial splendour. Ultimately, Warenne prestige funded the stone dazzle, yet eternal Cluniac prayer and reform anchored the site’s soul.</p>',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  UNSEEN_MOCK_BANK.forEach((item) => {
    const canonId = item.canonId || item.lessonId;
    const is8m = item.marks === 8;

    const stim = [];
    if (item.interpretation) {
      stim.push({
        label: item.interpretation.label,
        title: item.interpretation.author,
        provenance: item.interpretation.author,
        type: 'interpretation',
        quote: item.interpretation.text,
      });
    }

    const tiers = is8m
      ? {
          tier_2m: {
            title: '2/8 Basic Recall',
            score: '2 / 8 marks',
            level: 'Level 1 (Simple Assertion)',
            badge: 'Grade 2–3',
            text: `<p>${item.l1}</p>`,
            verdict: 'Level 1 (2/8) — Basic assertion; expand with two precise Norman paragraphs and direct causal explanation.',
          },
          tier_5m: {
            title: '5/8 Developed Response',
            score: '5 / 8 marks',
            level: 'Level 3 (Developed Explanation)',
            badge: 'Grade 5–6',
            text: `<p>${item.l2}</p>`,
            verdict: 'Level 3 (5/8) — Clear two-sided or twin-factor explanation; deepen exact 1066–c1100 precision for Level 4.',
          },
          tier_8m: {
            title: '8/8 Grade 9 ★',
            score: '8 / 8 marks',
            level: 'Level 4 Top (Sustained Analysis)',
            badge: 'AQA 2B Benchmark',
            text: item.l4,
            verdict: 'Level 4 (8/8) — Sharp contextual testing / dual-factor depth with zero wasted provenance padding.',
          },
        }
      : {
          tier_4m: {
            title: '4/16 Basic Site Recall',
            score: '4 / 16 marks (0 SPaG)',
            level: 'Level 1 (Descriptive Comments)',
            badge: 'Grade 2–3',
            text: `<p>${item.l1}</p>`,
            verdict: 'Level 1 (4/16) — Descriptive comments; test the named factor directly against two alternatives using physical site details.',
          },
          tier_10m: {
            title: '10/16 Developed Site Essay',
            score: '10 / 16 marks (0 SPaG)',
            level: 'Level 3 (Balanced Evaluation)',
            badge: 'Grade 5–6',
            text: `<p>${item.l2}</p>`,
            verdict: 'Level 3 (10/16) — Solid site details and alternatives; build deeper sustained judgement across physical structure and context.',
          },
          tier_16m: {
            title: '16/16 Grade 9 ★',
            score: '16 / 16 marks (0 SPaG)',
            level: 'Level 4 Top (Complex Comparative Site Judgement)',
            badge: 'AQA 2B Q4 Benchmark',
            text: item.l4,
            verdict: 'Level 4 (16/16, 0 SPaG) — Named physical evidence + 3 balanced factors + clear verdict on how the site reflects Norman England.',
          },
        };

    if (!lessonsObj[canonId]) lessonsObj[canonId] = [];
    lessonsObj[canonId].push({
      id: `${UNIT_ID}_${item.lessonId}_extra_${item.qCode.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      mockId: `${UNIT_ID}_2b_practice`,
      qCode: item.qCode,
      mockTitle: 'AQA Paper 2 Sec B (8145/2B/A) Unseen Practice Station',
      paperCode: 'AQA Paper 2B (8145/2B/A)',
      type: item.type,
      marks: item.marks,
      spag: 0,
      targetMins: item.targetMins,
      questionText: item.questionText,
      stimulus: stim,
      sourceExtract: item.interpretation ? item.interpretation.text : '',
      modelAnswer: item.l4,
      model_tiers: tiers,
      pdfUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
      mockUrl: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf`,
    });
  });

  return `/**
 * AQA GCSE (9–1) Paper 2 Section B Option BA (8145/2B/A):
 * Norman England, c1066–c1100
 * Unseen Additional Practice Question Bank across Lessons 1–13 (incl. 2027, 2028 & 2029 Q4).
 *
 * Calibrated strictly to AQA 8145/2B/A tariffs (Q1–Q3 8m, Q4 16m 0 SPaG) with Object model_tiers.
 */
export const MOCK_BANK_AQA_NORMAN_ENGLAND = ${JSON.stringify({ [UNIT_ID]: lessonsObj }, null, 2)};\n`;
}

function main() {
  const tl = buildTimelineSidecar();
  writeDualJson('timelines', tl);

  const sa = buildStageAnswersSidecar();
  writeDualJson('stage_answers', sa);

  const mm = buildMindmapSidecar();
  writeDualJson('mindmaps', mm);

  const st = buildSpecTreeSidecar();
  writeDualJson('spec_trees', st);

  const gl = buildGlossarySidecar();
  writeDualJson('glossary', gl);

  const tg = buildTeacherGuidanceSidecar();
  writeDualJson('teacher_guidance', tg);

  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_corners'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_corners', `${UNIT_ID}.js`), buildArenaCornersJs(), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs', `${UNIT_ID}.js`), buildArenaStandoffsJs(), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', `mock_exam_bank_${UNIT_ID}.js`), buildMockExamBankJs(), 'utf8');

  console.log(
    `✅ Built all ${UNIT_ID} sidecars & engine banks: ${tl.milestones.length} timeline milestones, 65 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & 15 unseen mocks.`,
  );
}

main();
