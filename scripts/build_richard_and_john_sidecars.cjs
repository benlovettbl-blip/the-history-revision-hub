/**
 * Deterministic Sidecar & Engine Bank Compiler for `richard_and_john` (1HI0/B2)
 *
 * Writes ONLY `richard_and_john`-scoped files:
 *  1. data/timelines/richard_and_john.json (+ public/data/timelines/...)
 *  2. data/stage_answers/richard_and_john.json (+ public/data/stage_answers/...)
 *  3. data/mindmaps/richard_and_john.json (+ public/data/mindmaps/...)
 *  4. data/spec_trees/richard_and_john.json (+ public/data/spec_trees/...)
 *  5. data/glossary/richard_and_john.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/richard_and_john.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/richard_and_john.js
 *  8. src/engine/arena_standoffs/richard_and_john.js
 *  9. src/engine/mock_exam_bank_richard_and_john.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'richard_and_john';

const unitData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'),
);
const specData = JSON.parse(
  fs.readFileSync(
    path.join(ROOT, 'public', 'data', 'specifications', 'paper2_b2_richard_and_john.json'),
    'utf8',
  ),
);

function cleanSpecText(s) {
  return String(s || '')
    .replace(/\bt he\b/gi, (m) => (m[0] === 'T' ? 'The' : 'the'))
    .replace(/^\d+\.\s*/, '')
    .trim();
}

function stripHtmlNormalized(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripProseRefs(html) {
  return stripHtmlNormalized(html).replace(/\[\d+\.\d+\]\s*/g, '').trim();
}

function stripParens(str) {
  return String(str || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/[()]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function capWords(str, maxW = 19) {
  const words = stripParens(str).split(/\s+/).filter(Boolean);
  if (words.length <= maxW) return words.join(' ').replace(/[,;:\-–—]+$/, '');
  return words.slice(0, maxW).join(' ').replace(/[,;:\-–—]+$/, '');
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

function writeDualJson(relSubdir, obj) {
  const str = JSON.stringify(obj, null, 2) + '\n';
  const pData = path.join(ROOT, 'data', relSubdir, `${UNIT_ID}.json`);
  const pPub = path.join(ROOT, 'public', 'data', relSubdir, `${UNIT_ID}.json`);
  fs.mkdirSync(path.dirname(pData), { recursive: true });
  fs.mkdirSync(path.dirname(pPub), { recursive: true });
  fs.writeFileSync(pData, str, 'utf8');
  fs.writeFileSync(pPub, str, 'utf8');
}

// ============================================================================
// 1. LIVING TIMELINE (24 Curated Milestones across 3 Eras & 4 Streams)
// ============================================================================
const ERA_MAPS = {
  kt1: {
    url: '/images/richard_and_john/atlas/rj_atlas_era_1_angevin_england_1189_1216.svg',
    caption: 'Reference Map: Westminster, Winchester, Dover, York, Lincoln & Royal Castles Across England (1189–1216).',
  },
  kt2: {
    url: '/images/richard_and_john/atlas/rj_atlas_era_2_crusade_normandy_1189_1204.svg',
    caption: 'Reference Map: Third Crusade Coastline, German Ransom Corridor & Normandy Seine Front (1189–1204).',
  },
  kt3: {
    url: '/images/richard_and_john/atlas/rj_atlas_era_3_interdict_barons_war_1205_16.svg',
    caption: 'Reference Map: Dover Submission, Runnymede, Northampton, Rochester & Lincoln War Corridors (1205–1216).',
  },
};

const RAW_MILESTONES = [
  // L1 (idx 0)
  {
    era: 'kt1', stream: 'feudal_kingship', date: '1189–1216', shortDate: '1189–1216',
    shortTitle: 'Feudal Hierarchy & Homage',
    title: 'Feudal Landholding, Homage, Knight Service & Labour Service',
    specTag: 'KT 1.1 • Feudal System', lessonIndex: 0, stageNum: 1,
    catalyst: 'Because the Crown owned every acre in England, roughly two hundred tenants-in-chief performed bareheaded homage to hold estates for the king.',
    turningPoint: 'Barons split manors among ~5,000 knights owing forty days of knight service, while unfree villeins performed weekly unpaid labour service.',
    impact: 'Backed by royal forfeiture for treason and wardship over minor heirs, feudal contracts bound England from royal palace to village strip.',
    bridgeToNext: 'Side by side with royal castles, the medieval Church wielded one-fifth of English land and literate ministers.',
    keyAgents: ['The Crown', 'Tenants-in-Chief', 'Villeins'],
    vocabIdx: [0, 1, 3, 4],
  },
  {
    era: 'kt1', stream: 'feudal_kingship', date: '1189–1216', shortDate: 'Church Role',
    shortTitle: 'Wealth & Influence of Church',
    title: 'Clerical Literacy, Independent Church Courts & Dual Loyalty',
    specTag: 'KT 1.1 • Role of Church', lessonIndex: 0, stageNum: 5,
    catalyst: 'Owning roughly twenty per cent of English wealth, cathedrals and abbeys trained the clerks who wrote royal Chancery charters and Exchequer tallies.',
    turningPoint: 'While priests shaped daily parish belief about Heaven and Hell, senior bishops guarded independent Church courts answering spiritually to Rome.',
    impact: 'Clergy made royal government work smoothly, yet overlapping loyalty to King and Pope risked explosive confrontation.',
    bridgeToNext: 'Anointed by Canterbury bishops at Westminster, each new monarch received sacred duties alongside earthly rights.',
    keyAgents: ['Hubert Walter', 'Parish Clergy', 'The Papacy'],
    vocabIdx: [6, 8, 9],
  },
  // L2 (idx 1)
  {
    era: 'kt1', stream: 'feudal_kingship', date: '3 Sept 1189', shortDate: 'Sept 1189',
    shortTitle: 'Richard I Claim & Coronation',
    title: 'Westminster Chrism Anointing, Eleanor’s Tour & Richard’s Accession',
    specTag: 'KT 1.2 • Richard’s Accession (1189)', lessonIndex: 1, stageNum: 2,
    catalyst: 'After Henry II died at Chinon in July 1189, thirty-two-year-old eldest surviving son Richard relied on freed Queen Eleanor to secure England rapidly.',
    turningPoint: 'Eleanor toured England collecting magnate oaths before Richard swore his threefold Westminster coronation oath beneath chrism oil on 3 September 1189.',
    impact: 'Lavish grants to brother John and admired chivalric fame let Richard raise fast crusade silver despite spending barely six months in England.',
    bridgeToNext: 'Ten years later, Richard’s sudden 1199 death at Châlus plunged the succession into bitter dispute.',
    keyAgents: ['King Richard I', 'Eleanor of Aquitaine', 'Prince John'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'feudal_kingship', date: '1199–1203', shortDate: '1199–1203',
    shortTitle: 'John’s Claim & Arthur’s Murder',
    title: 'Disputed 1199 Succession & 1203 Disappearance of Prince Arthur',
    specTag: 'KT 1.2 • John’s Claim & Murder', lessonIndex: 1, stageNum: 5,
    catalyst: 'In April 1199, Anjou backed elder brother Geoffrey’s twelve-year-old son Prince Arthur, leaving John reliant on Eleanor and Archbishop Hubert Walter.',
    turningPoint: 'Though energetic in law courts, suspicious John captured sixteen-year-old Arthur at Mirebeau in 1202 before the boy vanished in Rouen in April 1203.',
    impact: 'Chroniclers’ accusations that John murdered his teenage nephew disgusted nobles across France and England, shattering royal honour permanently.',
    bridgeToNext: 'When Normandy fell, John’s constant physical presence inside England brought royal administration face-to-face with barons.',
    keyAgents: ['King John', 'Prince Arthur', 'Eleanor of Aquitaine'],
    vocabIdx: [4, 5, 8, 9],
  },
  // L3 (idx 2)
  {
    era: 'kt1', stream: 'exchequer_society', date: '1189–1216', shortDate: '1189–1216',
    shortTitle: 'Justiciars & Royal Presence',
    title: 'Hubert Walter’s Absentee Rule vs King John’s Continued Presence',
    specTag: 'KT 1.3 • Royal Government', lessonIndex: 2, stageNum: 2,
    catalyst: 'After Longchamp’s 1191 ousting, Chief Justiciars Hubert Walter (1193) and Geoffrey fitz Peter (1198) kept justice and Pipe Rolls running during Richard’s absence.',
    turningPoint: 'Confined to Britain after 1204, King John rode thirty miles daily, built Chancery Roll archives, sat beside judges, and personally policed earls.',
    impact: 'Whereas trusted ministers shielded absent Richard from personal blame, John’s constant presence made barons blame the king directly for every extortion.',
    bridgeToNext: 'Backing that daily control sat an unmatched royal revenue system anchored at the Westminster Exchequer.',
    keyAgents: ['Hubert Walter', 'Geoffrey fitz Peter', 'King John'],
    vocabIdx: [0, 1, 2, 4],
  },
  {
    era: 'kt1', stream: 'exchequer_society', date: '1189–1207', shortDate: '1207',
    shortTitle: 'Sheriffs, Scutage & 1207 Tax',
    title: 'Demesne Rents, Auctioned Sheriffs, Feudal Incidents & 1207 Thirteenth',
    specTag: 'KT 1.3 • Royal Revenues', lessonIndex: 2, stageNum: 5,
    catalyst: 'Seeking war funds beyond royal demesne farms and auctioned county sheriffdoms, kings squeezed feudal reliefs, wardships, and eleven heavy scutages.',
    turningPoint: 'In 1207, John persuaded an Oxford council to tax one-thirteenth of every layman’s personal moveables and income, raising sixty thousand pounds.',
    impact: 'Raising £60,000 proved the Exchequer’s ruthless efficiency—yet spending it without invading France poisoned taxpayer trust.',
    bridgeToNext: 'Beneath royal tax collectors lived peasants in open-field villages, chartered townsfolk, and endangered Jewish communities.',
    keyAgents: ['County Sheriffs', 'Exchequer Clerks', 'King John'],
    vocabIdx: [5, 6, 7, 9],
  },
  // L4 (idx 3)
  {
    era: 'kt1', stream: 'exchequer_society', date: '1189–1216', shortDate: 'Village & Town',
    shortTitle: 'Open Fields vs Chartered Towns',
    title: 'Three-Field Peasant Toil vs Chartered Wool Towns & Guilds',
    specTag: 'KT 1.4 • Countryside & Towns', lessonIndex: 3, stageNum: 2,
    catalyst: 'Nine in ten subjects lived in open-field rural villages rotating wheat, barley, and fallow strips while paying lord’s watermill tolls.',
    turningPoint: 'Growing centres like London, York, Lincoln, and Norwich purchased royal charters freeing residents who stayed a year and a day and exported wool via guilds.',
    impact: 'Urban commerce generated custom tolls for kings while highlighting sharp contrasts between unfree villeins and chartered townsfolk.',
    bridgeToNext: 'Inside those walled towns lived Jewish creditors barred from guilds and farmland, trapped between debtors and the Crown.',
    keyAgents: ['English Villeins', 'Craft Guilds', 'Wool Merchants'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt1', stream: 'exchequer_society', date: '1189–1210', shortDate: '1189–1210',
    shortTitle: '1189–90 Pogroms & 1210 Tallage',
    title: 'Coronation Riot (1189), York Massacre (1190) & Bristol Tallage (1210)',
    specTag: 'KT 1.4 • Jews in England', lessonIndex: 3, stageNum: 4,
    catalyst: 'Because Church usury rules barred Christians from lending at interest, Jewish Crown wards funded knights and monasteries while facing rising religious hostility.',
    turningPoint: 'Anti-Jewish riots outside Richard’s Sept 1189 coronation spread east until ~150 Jews perished at York Castle (March 1190); John later exacted 66,000 marks at Bristol (1210).',
    impact: 'Indebted knights destroyed loan records in 1190 before Hubert Walter’s 1194 Archae chests locked royal tax control firmly onto Jewish credit.',
    bridgeToNext: 'Meanwhile, the Third Crusade zeal igniting those 1189–90 riots carried thousands of English soldiers east across Europe.',
    keyAgents: ['Benedict of York', 'Richard Malebisse', 'Hubert Walter'],
    vocabIdx: [4, 5, 6, 7, 9],
  },
  // L5 (idx 4)
  {
    era: 'kt2', stream: 'overseas_warfare', date: '1187–1190', shortDate: '1188–90',
    shortTitle: 'Concept of Crusade & Preaching',
    title: 'Papal Indulgences, Baldwin’s 1188 Tour & the Saladin Tithe',
    specTag: 'KT 2.1 • Crusade & Attitudes', lessonIndex: 4, stageNum: 2,
    catalyst: 'Saladin’s 1187 victory at Hattin and capture of Jerusalem led Pope Gregory VIII to promise plenary forgiveness and legal protection to cross-bearers.',
    turningPoint: 'Archbishop Baldwin toured Wales drawing three thousand emotional vows in 1188, even as non-crusaders groaned under the 10% Saladin Tithe.',
    impact: 'English attitudes blended urgent religious dread of Hell with practical anxiety over dangerous voyages and heavy taxation.',
    bridgeToNext: 'Over a hundred coastal vessels soon carried knights, foot soldiers, and camp women from Dartmouth and Chinon.',
    keyAgents: ['Pope Gregory VIII', 'Baldwin of Canterbury', 'Gerald of Wales'],
    vocabIdx: [0, 1, 3, 4],
  },
  {
    era: 'kt2', stream: 'overseas_warfare', date: '1190', shortDate: '1190 Host',
    shortTitle: 'Mixed Host & Naval Discipline',
    title: 'Knights, Archers, Sappers, Mariners, Templars & Chinon Sea Code',
    specTag: 'KT 2.1 • English Crusading Army', lessonIndex: 4, stageNum: 3,
    catalyst: 'Moving thousands across stormy Mediterranean seas demanded varied skills, steady wages, frozen debt interest, and harsh military order.',
    turningPoint: 'Beside noble knights marched English archers, crossbowmen, siege miners, mariners, and camp laundresses governed by Richard’s Chinon laws and Templar guides.',
    impact: 'Strict naval discipline (tarring thieves and drowning killers) forged a hardy combined-arms expedition ready for Acre.',
    bridgeToNext: 'Reaching Syria via Sicily and Cyprus in June 1191, Richard collided both with Saladin and French rival Philip II.',
    keyAgents: ['King Richard I', 'Knights Templar', 'Cinque Ports Mariners'],
    vocabIdx: [5, 6, 7, 8],
  },
  // L6 (idx 5)
  {
    era: 'kt2', stream: 'overseas_warfare', date: '1191', shortDate: 'Jul–Sept 1191',
    shortTitle: 'Acre Siege, Philip & Arsuf Win',
    title: 'Siege of Acre (July 1191), Philip II’s Exit & Victory at Arsuf',
    specTag: 'KT 2.2 • Acre, Quarrel & Arsuf', lessonIndex: 5, stageNum: 3,
    catalyst: 'Breaking Cyprus in May 1191 gave Richard grain supplies, yet jilting Alice for Berengaria and outshining Philip II broke crusade unity after Acre fell (12 July).',
    turningPoint: 'After Philip sailed home and Acre captives died, Richard marched south beside supply ships in padded felt until shattering Saladin’s cavalry at Arsuf on 7 September 1191.',
    impact: 'Victory at Arsuf broke Saladin’s myth of invincibility and reopened Jaffa harbour, turning Lionheart into a European legend.',
    bridgeToNext: 'Despite beating Saladin twice along the sand, harsh inland logistics soon barred the road to Jerusalem.',
    keyAgents: ['King Richard I', 'King Philip II', 'Sultan Saladin'],
    vocabIdx: [1, 2, 3, 4, 6],
  },
  {
    era: 'kt2', stream: 'overseas_warfare', date: '1192', shortDate: 'Sept 1192',
    shortTitle: 'Retreat at Beit Nuba & Jaffa',
    title: 'Turning Back Twice from Jerusalem & September 1192 Treaty of Jaffa',
    specTag: 'KT 2.2 • Failure at Jerusalem', lessonIndex: 5, stageNum: 5,
    catalyst: 'At Beit Nuba twelve miles from Jerusalem, winter rains rotted rations, Saladin poisoned rural wells, Templars warned the city could not be held, and John plotted at home.',
    turningPoint: 'Wading ashore to rescue Jaffa in August 1192, feverish Richard signed the three-year Treaty of Jaffa on 2 September with respectful foe Saladin.',
    impact: 'Saladin kept Jerusalem while Christian cities held the coast from Tyre to Jaffa and unarmed pilgrims gained safe entry.',
    bridgeToNext: 'Leaving Acre in October 1192, shipwreck soon threw disguised Richard into the hands of an outraged crusading duke.',
    keyAgents: ['King Richard I', 'Sultan Saladin', 'Duke of Burgundy'],
    vocabIdx: [5, 7, 8, 9],
  },
  // L7 (idx 6)
  {
    era: 'kt2', stream: 'overseas_warfare', date: 'Dec 1192–Feb 1193', shortDate: 'Dec 1192',
    shortTitle: 'Shipwreck & Austrian Capture',
    title: 'Aquileia Wreck, Erdberg Inn Arrest & Imperial Sale at Trifels',
    specTag: 'KT 2.3 • Return & Capture', lessonIndex: 6, stageNum: 2,
    catalyst: 'Blocked from French Marseille ports by Philip II, Richard wrecked near Aquileia and crept overland in winter disguised as a plain merchant.',
    turningPoint: 'Spotted at Erdberg outside Vienna on 21 December 1192 via Syrian gold coins and royal gloves, Richard was jailed at Dürnstein by offended Duke Leopold.',
    impact: 'Leopold sold England’s crusader king to German Emperor Henry VI at Trifels, turning Philip II and Prince John’s bribes into an existential English crisis.',
    bridgeToNext: 'To beat Franco-John bribes for permanent captivity, England’s administration had to raise an impossible ransom.',
    keyAgents: ['King Richard I', 'Duke Leopold V', 'Emperor Henry VI'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt2', stream: 'overseas_warfare', date: '1193–May 1194', shortDate: '1193–94',
    shortTitle: '150,000-Mark Ransom Burden',
    title: 'Quarter Tax, Church Plate, Ransom Release & John’s Submission',
    specTag: 'KT 2.3 • Ransom Burden & Aftermath', lessonIndex: 6, stageNum: 4,
    catalyst: 'Henry VI fixed Richard’s ransom at 150,000 silver marks (£100,000—double annual royal income) plus 200 hostages and imperial homage.',
    turningPoint: 'Eleanor of Aquitaine and Hubert Walter collected 25% of goods, melted church chalices, and seized Cistercian wool before freeing Richard in February 1194.',
    impact: 'Crushing John’s Nottingham revolt and wearing his crown at Winchester, Richard sailed to France in May 1194—leaving English silver deeply drained.',
    bridgeToNext: 'Across the Seine Valley, Richard instantly poured fresh taxes into European warfare’s greatest castle.',
    keyAgents: ['Eleanor of Aquitaine', 'Hubert Walter', 'Prince John'],
    vocabIdx: [4, 5, 6, 7, 9],
  },
  // L8 (idx 7)
  {
    era: 'kt2', stream: 'overseas_warfare', date: '1196–1198', shortDate: '1196–98',
    shortTitle: 'Chateau Gaillard Built on Seine',
    title: 'Competing Norman Aims & £12,000 Concentric Shield at Les Andelys',
    specTag: 'KT 2.4 • Aims & Chateau Gaillard', lessonIndex: 7, stageNum: 2,
    catalyst: 'While Philip II sought to snap Plantagenet encirclement of Paris, Richard vowed never to yield an inch after his German ransom.',
    turningPoint: 'Between 1196 and 1198, Richard spent £12,000 building Chateau Gaillard atop Seine cliffs with curved walls, machicolations, and river chains guarding Rouen.',
    impact: 'As defensive shield and forward base forty miles from Paris, the fortress defied Philip II completely while Richard lived.',
    bridgeToNext: 'After Richard died in 1199, John’s Le Goulet marriage bluff and Arthur’s killing unravelled his defensive shield.',
    keyAgents: ['King Richard I', 'King Philip II', 'Roger de Lacy'],
    vocabIdx: [3, 4, 5, 6],
  },
  {
    era: 'kt2', stream: 'overseas_warfare', date: 'March–June 1204', shortDate: '1204 Loss',
    shortTitle: 'Fall of Gaillard & Normandy',
    title: 'Failed 1203 Relief, Latrine Breach & Surrender of Rouen (June 1204)',
    specTag: 'KT 2.4 • Loss of Normandy', lessonIndex: 7, stageNum: 5,
    catalyst: 'John’s 1200 marriage to Isabella of Angoulême sparked French war, while John’s 1203 night relief on the Seine bungled tides before John sailed to England.',
    turningPoint: 'French climbers breached Chateau Gaillard via a chapel latrine on 6 March 1204, before alienated Norman towns surrendered Rouen on 24 June 1204.',
    impact: 'Mocked as ‘John Softsword’, John lost continental revenues permanently and returned inside England to squeeze English barons for failed reconquests.',
    bridgeToNext: 'Within a year of losing Normandy, Archbishop Hubert Walter’s 1205 death ignited a five-year clash with Rome.',
    keyAgents: ['King John', 'Roger de Lacy', 'King Philip II'],
    vocabIdx: [0, 1, 7, 8, 9],
  },
  // L9 (idx 8)
  {
    era: 'kt3', stream: 'papacy_magna_carta', date: '1205–1209', shortDate: '1205–09',
    shortTitle: 'Langton Clash & 1208 Interdict',
    title: 'Canterbury Vacancy, 1208 Papal Interdict & John’s Excommunication',
    specTag: 'KT 3.1 • Papacy & Interdict', lessonIndex: 8, stageNum: 2,
    catalyst: 'When Hubert Walter died in July 1205, rival Canterbury picks gave Innocent III cause to impose English scholar Stephen Langton in 1207.',
    turningPoint: 'Barred from England, Innocent laid the March 1208 Interdict—halting normal Sunday Mass, bells, weddings, and churchyard burials—and excommunicated John in 1209.',
    impact: 'Confiscating silent church lands actually poured £100,000 into royal chests while grieving parishioners feared for unburied dead.',
    bridgeToNext: 'Yet when Innocent III backed a French invasion fleet alongside 1212 assassination plots, John turned humiliation into cover.',
    keyAgents: ['Pope Innocent III', 'Stephen Langton', 'King John'],
    vocabIdx: [0, 1, 2, 3, 4],
  },
  {
    era: 'kt3', stream: 'papacy_magna_carta', date: '15 May 1213', shortDate: 'May 1213',
    shortTitle: 'Dover Submission to Rome',
    title: 'Papal Vassalage at Dover, Halting France & Papal Alliance',
    specTag: 'KT 3.1 • 1213 Reconciliation', lessonIndex: 8, stageNum: 4,
    catalyst: 'Threatened with papal deposition, Philip II’s invasion fleet at Boulogne, and domestic treason plots in early 1213, John urgently needed Rome onside.',
    turningPoint: 'Kneeling to Legate Pandulf at Dover on 15 May 1213, John accepted Langton, pledged Church repayments, and held England as Rome’s fief for 1,000 marks yearly.',
    impact: 'Pandulf instantly cancelled Philip’s invasion before England smashed French ships at Damme—and gained John papal protection to void Magna Carta in 1215.',
    bridgeToNext: 'Even with Rome onside, ten years of arbitrary cruelties and Bouvines’s 1214 defeat soon ignited rebellion.',
    keyAgents: ['King John', 'Pandulf', 'Pope Innocent III'],
    vocabIdx: [5, 6, 7, 9],
  },
  // L10 (idx 9)
  {
    era: 'kt3', stream: 'papacy_magna_carta', date: '1204–1212', shortDate: '1210–12',
    shortTitle: 'Arbitrary Rule & 1212 Plot',
    title: 'Crushing Fines, Maud de Braose Starvation & the 1212 Plot',
    specTag: 'KT 3.2 • Baronial Relations & 1212 Plot', lessonIndex: 9, stageNum: 3,
    catalyst: 'Eleven scutages, 20,000-mark marriage reliefs, Poitevin foreign sheriffs, and the 1210 dungeon starvation of Maud de Braose and her son terrified noble families.',
    turningPoint: 'During John’s August 1212 Welsh campaign at Nottingham, conspirators Robert FitzWalter and Eustace de Vesci secretly plotted to betray or slay him before fleeing abroad.',
    impact: 'Shaken John hanged twenty-eight Welsh hostages and staked everything on mercenaries and a vast continental comeback against France.',
    bridgeToNext: 'When that £40,000 comeback crumbled at Bouvines in July 1214, royal fear collapsed overnight.',
    keyAgents: ['King John', 'William de Braose', 'Robert FitzWalter'],
    vocabIdx: [0, 1, 2, 4, 5],
  },
  {
    era: 'kt3', stream: 'papacy_magna_carta', date: 'July 1214–May 1215', shortDate: '1214–15',
    shortTitle: 'Bouvines Defeat & London Fall',
    title: 'Bouvines Disaster (1214), Scutage Strike & March on London',
    specTag: 'KT 3.2 • 1214 Impact & Revolt', lessonIndex: 9, stageNum: 4,
    catalyst: 'Fleeing La Roche-aux-Moines before Philip II crushed Emperor Otto IV at Bouvines (27 July 1214) left £40,000 of English taxes completely wasted.',
    turningPoint: 'When stubborn John demanded a three-mark scutage anyway, barons refused homage as the ‘Army of God’ in May 1215 and entered London peacefully.',
    impact: 'Loss of wealthy London cut John’s war cash and cornered him into negotiating written charter restraints on Thames meadows.',
    bridgeToNext: 'Between Windsor and rebel-held London lay neutral Runnymede.',
    keyAgents: ['King Philip II', 'Robert FitzWalter', 'Geoffrey de Mandeville'],
    vocabIdx: [6, 7, 8, 9],
  },
  // L11 (idx 10)
  {
    era: 'kt3', stream: 'papacy_magna_carta', date: '15 June 1215', shortDate: 'June 1215',
    shortTitle: 'Magna Carta Sealed at Runnymede',
    title: 'March on London, Runnymede Clauses 12, 39, 40 & Clause 61',
    specTag: 'KT 3.3 • Magna Carta (1215)', lessonIndex: 10, stageNum: 3,
    catalyst: 'Checked at Northampton yet holding Lincoln and London, moderate bishop Stephen Langton urged rebels to wrap grievances into written feudal law.',
    turningPoint: 'On 15 June 1215 at Runnymede, isolated John sealed sixty-three clauses curbing scutage without consent (12), promising peer trial (39–40), and facing 25 barons (61).',
    impact: 'Establishing that even the monarch stood beneath fair law endured forever, even as John wrote privately to Rome demanding immediate annulment.',
    bridgeToNext: 'Within nine weeks of Runnymede, papal annulment turned parchment peace into bloody civil war.',
    keyAgents: ['King John', 'Stephen Langton', 'William Marshal'],
    vocabIdx: [1, 2, 3, 4, 5],
  },
  {
    era: 'kt3', stream: 'papacy_magna_carta', date: 'Aug 1215–May 1216', shortDate: '1215–16 War',
    shortTitle: 'Rochester Siege & Prince Louis',
    title: 'Bull Etsi Karissimus, Siege of Rochester & Invasion of Prince Louis',
    specTag: 'KT 3.3 • First Barons’ War', lessonIndex: 10, stageNum: 4,
    catalyst: 'Once Innocent III’s August 1215 bull voided Magna Carta as coerced, First Barons’ War erupted around rebel-held Rochester Keep on the London–Dover road.',
    turningPoint: 'Burning forty fat pigs to topple Rochester’s corner tower in November 1215, John ravaged north—driving desperate barons to welcome French Prince Louis in May 1216.',
    impact: 'Two-thirds of earls, London, and Winchester backed Prince Louis while only Dover under Hubert de Burgh and Lincoln resisted.',
    bridgeToNext: 'Facing near-certain French conquest, disaster in the Wash suddenly flipped England’s political chessboard.',
    keyAgents: ['King John', 'Prince Louis', 'Hubert de Burgh'],
    vocabIdx: [6, 7, 8, 9],
  },
  // L12 (idx 11)
  {
    era: 'kt3', stream: 'papacy_magna_carta', date: '18–28 Oct 1216', shortDate: 'Oct 1216',
    shortTitle: 'John’s Death & Boy-King Henry',
    title: 'Wash Loss, Dysentery Death at Newark & Gloucester Coronation',
    specTag: 'KT 3.4 • 1216 Crisis & Succession', lessonIndex: 11, stageNum: 2,
    catalyst: 'Broken harvests, French invasion, and lost supply wagons in the tidal Wash weakened King John before fatal dysentery killed him at Newark (18–19 Oct 1216).',
    turningPoint: 'Nine days later, loyalists rushed nine-year-old Henry III to Gloucester Abbey, crowning him with his mother’s gold circlet before Papal Legate Guala.',
    impact: 'John’s death stripped rebels of their hated tyrant overnight, leaving English earls questioning why they backed a French prince against an innocent boy.',
    bridgeToNext: 'Turning that opening into recovery required a trusted regent able to unite divided knights.',
    keyAgents: ['King John', 'Henry III', 'Legate Guala'],
    vocabIdx: [0, 1, 2, 3, 4],
  },
  {
    era: 'kt3', stream: 'papacy_magna_carta', date: 'Nov 1216–1217', shortDate: '1216–17 Rescue',
    shortTitle: 'William Marshal Protects Crown',
    title: 'William Marshal as Protector, Bristol Reissue & Invasion Defeated',
    specTag: 'KT 3.4 • Marshal as Protector', lessonIndex: 11, stageNum: 4,
    catalyst: 'Though seventy years old, respected champion William Marshal stepped forward as Rector (Protector) of the boy-king and endangered realm.',
    turningPoint: 'Shrewdly reissuing Magna Carta at Bristol (Nov 1216) without Clause 61 peeled barons from Louis, before Marshal rescued Nicola de la Haye at Lincoln (May 1217).',
    impact: 'Backed by Hubert de Burgh’s sea win off Sandwich and merciful pardons, Marshal saved Plantagenet kingship alongside Magna Carta’s legacy.',
    bridgeToNext: '',
    keyAgents: ['William Marshal', 'Nicola de la Haye', 'Prince Louis'],
    vocabIdx: [6, 7, 8, 9],
  },
];

function buildTimelineSidecar() {
  const milestones = RAW_MILESTONES.map((m, idx) => {
    const lesson = unitData.lessons[m.lessonIndex];
    const st = lesson.workbook_stages[m.stageNum - 1];
    const eraMap = ERA_MAPS[m.era];
    const keyTerms = m.vocabIdx.map((vi) => ({
      term: lesson.vocab[vi].term,
      definition: lesson.vocab[vi].definition,
    }));
    const blk = lesson.narrative_blocks[m.stageNum - 1];
    const resolvedImg = (blk && blk.image) || lesson.banner_image;
    return {
      num: idx + 1,
      id: `${UNIT_ID}_ms_${idx + 1}`,
      era: m.era,
      stream: m.stream,
      date: m.date,
      shortDate: m.shortDate,
      shortTitle: m.shortTitle,
      title: m.title,
      specTag: m.specTag,
      enquiryQuestion: st.question,
      lessonIndex: m.lessonIndex,
      stageNum: m.stageNum,
      imageUrl: resolvedImg,
      imageCaption: (blk && blk.caption) || lesson.banner.caption,
      mapUrl: eraMap.url,
      mapCaption: eraMap.caption,
      catalyst: m.catalyst,
      turningPoint: m.turningPoint,
      impact: m.impact,
      bridgeToNext: m.bridgeToNext,
      keyAgents: m.keyAgents,
      keyTerms,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v1-curated-living-timeline',
    courseTitle: 'King Richard I & King John, 1189–1216',
    eyebrow: 'EDEXCEL GCSE OPTION B2 (PAPER 2B) • CHRONOLOGICAL & 4-STRAND THEMATIC TIMELINE • 24 MILESTONES',
    beatLabels: {
      catalyst: '1. Trigger / Cause',
      turningPoint: '2. Key Action / Turning Point',
      impact: '3. Consequence & Significance (Q4b/Q4c)',
      bridgeBadge: '🔗 Chronological Bridge',
    },
    streamFilters: [
      { id: 'feudal_kingship', label: 'Feudal Order, Kingship & Power' },
      { id: 'exchequer_society', label: 'Exchequer Taxes, Towns & Jews' },
      { id: 'overseas_warfare', label: 'Third Crusade, Ransom & Normandy' },
      { id: 'papacy_magna_carta', label: 'Interdict, Magna Carta & 1216 Rescue' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'KT 1',
        badge: 'KEY TOPIC 1',
        pillLabel: 'KT 1: Life & Gov (1189–1216)',
        title: 'Key Topic 1: Life and government in England, 1189–1216',
        color: '#991b1b',
        accent: '#dc2626',
        softBg: '#fef2f2',
        softBorder: '#fecaca',
      },
      {
        id: 'kt2',
        code: 'KT 2',
        badge: 'KEY TOPIC 2',
        pillLabel: 'KT 2: Overseas (1189–1204)',
        title: 'Key Topic 2: Involvements overseas, 1189–1204',
        color: '#1e3a8a',
        accent: '#2563eb',
        softBg: '#eff6ff',
        softBorder: '#bfdbfe',
      },
      {
        id: 'kt3',
        code: 'KT 3',
        badge: 'KEY TOPIC 3',
        pillLabel: 'KT 3: John’s Downfall (1205–16)',
        title: 'Key Topic 3: King John’s downfall, 1205–16',
        color: '#92400e',
        accent: '#d97706',
        softBg: '#fffbeb',
        softBorder: '#fde68a',
      },
    ],
    milestones,
  };
}

// ============================================================================
// 2. CLASSROOM SPOTLIGHT STAGE ANSWERS (60 Stages, 0 (), <= 20w Clauses)
// ============================================================================
const STEM_FAMILIES = [
  [
    { badge: 'CAUSAL DRIVER', stem: 'Driven by ____________, ____________ acted to' },
    { badge: 'KEY MECHANISM', stem: 'Through ____________ and ____________, royal or baronial power' },
    { badge: 'DIRECT IMPACT', stem: 'Consequently, ____________ shifted loyalty toward' },
  ],
  [
    { badge: 'CONTRASTING FORCE', stem: 'Whereas ____________ relied on ____________, ____________ instead' },
    { badge: 'TURNING POINT', stem: 'Once ____________ occurred, ____________ rapidly' },
    { badge: 'SIGNIFICANCE', stem: 'This proved decisive for ____________ by ensuring' },
  ],
  [
    { badge: 'TRIGGER', stem: 'Triggered by ____________, ____________ confronted' },
    { badge: 'DECISIVE ACTION', stem: 'By deploying ____________ alongside ____________, ____________ secured' },
    { badge: 'LONG-TERM LEGACY', stem: 'Over time, ____________ reshaped England by' },
  ],
  [
    { badge: 'CORE FEATURE', stem: 'A defining feature of ____________ was ____________, which' },
    { badge: 'ENFORCEMENT', stem: 'Backed by ____________, royal officers enforced' },
    { badge: 'HUMAN CONSEQUENCE', stem: 'For ordinary communities, ____________ meant that' },
  ],
  [
    { badge: 'STRATEGIC DILEMMA', stem: 'Faced with ____________, ____________ chose to' },
    { badge: 'COMBINED FACTORS', stem: 'Combining ____________ with ____________ enabled' },
    { badge: 'OVERALL VERDICT', stem: 'Ultimately, ____________ mattered most when explaining' },
  ],
];

function extractBoldTermsFromHtml(html) {
  const out = [];
  const re = /<strong>([^<]+)<\/strong>/gi;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const t = stripParens(m[1]).trim();
    if (t && !out.includes(t)) out.push(t);
  }
  return out;
}

function buildStageAnswersSidecar() {
  const lessonsMap = {};

  unitData.lessons.forEach((lesson, lIdx) => {
    const stageEntries = lesson.narrative_blocks.map((block, sIdx) => {
      const stageNum = sIdx + 1;
      const wb = lesson.workbook_stages[sIdx];
      const spine = lesson.causal_domino_spine.stages[sIdx];
      const rawProse = block.text || block.content || '';
      const plainProse = stripParens(stripProseRefs(rawProse));
      const sentences = plainProse
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.replace(/[.!?]+$/, '').trim())
        .filter(Boolean);

      const boldTerms = extractBoldTermsFromHtml(rawProse);
      const descParts = String(wb.desc || '')
        .split('•')
        .map((x) => stripParens(x).trim())
        .filter(Boolean);

      const cueTerms = [];
      for (const cand of [...boldTerms, ...descParts]) {
        const words = cand.split(/\s+/).filter(Boolean);
        const cleanHint = words.length > 4 ? words.slice(0, 4).join(' ') : cand;
        if (cleanHint && !cueTerms.some((c) => c.toLowerCase() === cleanHint.toLowerCase())) {
          cueTerms.push(cleanHint);
        }
      }
      while (cueTerms.length < 4) {
        cueTerms.push(`Key point ${cueTerms.length + 1}`);
      }

      const passage = [];
      const cueSources = [
        stripParens(wb.trigger || '').replace(/\.$/, ''),
        sentences[0] || '',
        sentences[1] || sentences[0] || '',
        stripParens(wb.connective || sentences[sentences.length - 1] || '').replace(/\.$/, ''),
      ];
      for (let i = 0; i < 4; i++) {
        const hint = capWords(cueTerms[i], 5);
        const cue = capWords(
          stripParens(cueSources[i] || '').replace(/^\[\d+\.\d+\]\s*/, ''),
          18,
        );
        passage.push({
          hint,
          bullet: `${hint} → ${cue}`,
        });
      }

      const nextWb = lesson.workbook_stages[sIdx + 1];
      const prevWb = sIdx > 0 ? lesson.workbook_stages[sIdx - 1] : null;
      const context = [];
      if (nextWb) {
        context.push({
          hint: `Leads to Stage ${stageNum + 1}`,
          bullet: `${capWords(nextWb.title, 6)} → ${capWords(nextWb.question, 16)}`,
        });
      } else if (lIdx + 1 < unitData.lessons.length) {
        const nextL = unitData.lessons[lIdx + 1];
        context.push({
          hint: `Bridges to ${nextL.prefix}`,
          bullet: `${stripParens(nextL.prefix)} → ${capWords(nextL.enquiry, 16)}`,
        });
      } else {
        context.push({
          hint: 'Course Synthesis',
          bullet: 'Completes the arc from 1189 feudal loyalty to Magna Carta and Henry III’s 1216 rescue',
        });
      }

      if (prevWb) {
        context.push({
          hint: `Builds on Stage ${stageNum - 1}`,
          bullet: `Links back to ${capWords(prevWb.title, 6)} → trace how one turning point caused the next`,
        });
      } else {
        context.push({
          hint: `Paper 2 ${lesson.prefix} anchor`,
          bullet: `Anchor specific names and dates from ${stripParens(wb.date)} for full AO1 and AO2 marks`,
        });
      }

      const stems = STEM_FAMILIES[(lIdx * 2 + sIdx) % STEM_FAMILIES.length];
      const watchOut = capWords(
        `Stay inside ${wb.date} and link ${cueTerms[0]} directly to the question without drifting past 1216`,
        19,
      );

      return {
        stage: stageNum,
        passage,
        context,
        stems,
        watch_out: watchOut,
        prose_hash: computeHash(rawProse),
        prose_fp: quickFingerprint(rawProse),
        question_hash: computeHash(wb.question || spine.question),
      };
    });

    lessonsMap[lesson.id] = stageEntries;
  });

  return {
    unit_id: UNIT_ID,
    lessons: lessonsMap,
  };
}

// ============================================================================
// 3. 5-RING MIND MAP (`v9-5ring-twigs`, 100% KT Spec Word-Lock)
// ============================================================================
function trunc(s, max) {
  const clean = stripParens(cleanSpecText(s)).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return (sp > 18 ? cut.slice(0, sp) : cut).replace(/[,;:\-–—]+$/, '').trim();
}

function buildMindmapSidecar() {
  const ktLabels = {
    1: { label: 'KT1: Life & Gov 1189–1216', dateChip: '1189–1216', side: 'left', color: '#991b1b', search: 'Feudal' },
    2: { label: 'KT2: Overseas 1189–1204', dateChip: '1189–1204', side: 'right', color: '#1e3a8a', search: 'Crusade' },
    3: { label: 'KT3: John Downfall 1205–16', dateChip: '1205–16', side: 'left', color: '#92400e', search: 'Magna Carta' },
  };

  const ktChildren = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const meta = ktLabels[ktNum];
    const secTitleClean = cleanSpecText(sec.title || sec.keyTopic);
    const fullKtSpecDump = sec.topics
      .map((t) => `${cleanSpecText(t.title)}: ${t.points.map(cleanSpecText).join('; ')}`)
      .join(' | ')
      .replace(/\(incl\.\s*/gi, '')
      .replace(/[()]/g, '');

    const subChildren = sec.topics.map((top, tIdx) => {
      const lessonIdx = (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const shortSubTitle = trunc(`${code} ${cleanTopTitle}`, 38);
      const q2Chain = lesson.workbook_stages
        .slice(0, 3)
        .map((s) => trunc(s.title, 24))
        .join(' → ');

      const groups = [
        { idSuffix: 's1', stages: [0, 1], label: trunc(`${lesson.workbook_stages[0].title} & ${lesson.workbook_stages[1].title}`, 40) },
        { idSuffix: 's2', stages: [2, 3, 4], label: trunc(`${lesson.workbook_stages[2].title} to ${lesson.workbook_stages[4].title}`, 40) },
      ];

      const ring3Nodes = groups.map((g) => {
        const ring4Nodes = g.stages.map((stIdx, cIdx) => {
          const st = lesson.workbook_stages[stIdx];
          const blk = lesson.narrative_blocks[stIdx];
          const bolds = extractBoldTermsFromHtml(blk.text);
          const descItems = String(st.desc || '')
            .split('•')
            .map((x) => stripParens(x).trim())
            .filter(Boolean);
          const tagPool = ['Feature', 'Why', 'Agree', 'Counter'];
          const r4Label =
            cIdx === 0
              ? trunc(`${descItems[0] || st.title} → ${descItems[1] || 'Impact'}`, 46)
              : trunc(st.title, 46);

          const twig1 = trunc(
            `${descItems[0] || bolds[0] || st.date}: ${stripParens(st.trigger).split(',')[0]}`,
            44,
          );
          const twig2 = trunc(
            `${descItems[1] || bolds[1] || 'Outcome'}: ${stripParens(st.connective).split(',')[0]}`,
            44,
          );

          return {
            id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}`,
            tier: 4,
            tag: tagPool[(stIdx + tIdx) % tagPool.length],
            label: r4Label,
            lessonIndex: lessonIdx,
            stageIndex: stIdx,
            searchTerm: bolds[0] || descItems[0] || st.title,
            gloss: `${stripParens(st.trigger)} ${stripParens(st.connective)}`,
            children: [
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t1`,
                tier: 5,
                label: twig1,
                lessonIndex: lessonIdx,
                stageIndex: stIdx,
                searchTerm: bolds[0] || st.title,
                gloss: twig1,
              },
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t2`,
                tier: 5,
                label: twig2,
                lessonIndex: lessonIdx,
                stageIndex: stIdx,
                searchTerm: bolds[1] || bolds[0] || st.title,
                gloss: twig2,
              },
            ],
          };
        });

        return {
          id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}`,
          tier: 3,
          label: g.label,
          dateChip: lesson.workbook_stages[g.stages[0]].date,
          lessonIndex: lessonIdx,
          stageIndex: g.stages[0],
          searchTerm: lesson.vocab[0].term,
          gloss: g.stages.map((si) => lesson.narrative_blocks[si].level_4).join(' '),
          children: ring4Nodes,
        };
      });

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        tier: 2,
        label: shortSubTitle,
        dateChip: lesson.visual_story_sheet.datesBadge,
        lessonIndex: lessonIdx,
        stageIndex: 0,
        searchTerm: lesson.vocab[0].term,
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
      lessonIndex: (ktNum - 1) * 4,
      stageIndex: 0,
      searchTerm: meta.search,
      gloss: `${secTitleClean} — ${fullKtSpecDump}`,
      children: subChildren,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v9-5ring-twigs',
    optionCode: '1HI0/B2',
    paperType: 'Paper 2B',
    paperLabel: 'Paper 2 · Booklet B (British Depth Study)',
    courseTitle: 'The reigns of King Richard I and King John, 1189–1216',
    examDateBoundary: '1189–1216',
    disclaimer:
      'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0/B2). Independent educational resource — not endorsed by Pearson.',
    contextBoundaryNote:
      'Henry II’s reign before July 1189 and later thirteenth-century events under adult King Henry III (after 1217) lie strictly outside Edexcel Option B2 (1189–1216).',
    root: {
      id: 'root',
      tier: 0,
      label: 'Richard I & John, 1189–1216',
      subLabel: 'Edexcel Option B2',
      dateChip: '1189–1216',
      gloss:
        'Twenty-seven turbulent years spanning England’s feudal hierarchy, Exchequer taxation, the 1189–90 anti-Jewish pogroms, the Third Crusade at Acre and Arsuf, Richard I’s German ransom, the fall of Chateau Gaillard and Normandy, Pope Innocent III’s Interdict, Magna Carta at Runnymede, and William Marshal’s 1216 rescue.',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/richard_and_john.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: '1189–1216',
      event: 'Feudal System, Homage, Knight Service, Labour Service & Church',
      significance:
        'Crown owned all land; ~200 tenants-in-chief swore homage, knights owed 40 days military duty, unfree villeins owed unpaid manor labour, forfeiture punished treason, and literate Church ministers ran Chancery.',
    },
    {
      year: '1189 vs 1199',
      event: 'Richard I’s Clean Succession vs John’s Claim & Arthur’s Murder',
      significance:
        'Queen Eleanor secured undisputed 1189 rule for chivalric absentee Richard I, whereas younger brother John faced nephew Prince Arthur’s 1199 rival claim before Arthur vanished at Rouen in April 1203.',
    },
    {
      year: '1189–1216',
      event: 'Hubert Walter’s Rule, Exchequer Sheriffs, Scutage & 1207 Tax',
      significance:
        'Justiciars Hubert Walter (1193) and Geoffrey fitz Peter governed smoothly when Richard stayed abroad; after 1204 John stayed home auditing demesne rents, selling sheriffdoms, demanding eleven scutages, and levying 1207’s £60k Thirteenth.',
    },
    {
      year: '1189–1210',
      event: 'Countryside, Chartered Towns, 1189–90 Pogroms & 1210 Tallage',
      significance:
        'Rural villages laboured on open strips while wool ports bought charters; Church usury bans pushed Jewish wards into lending before crusade riots struck at Richard’s 1189 coronation and killed 150 at York (1190), followed by John’s 66k-mark Bristol Tallage.',
    },
    {
      year: '1188–1192',
      event: 'Crusading Ideal, Saladin Tithe, Acre, Arsuf & Treaty of Jaffa',
      significance:
        'Baldwin preached papal indulgences while non-crusaders paid the Saladin Tithe; Richard sailed with knights, archers, sappers, and ships, took Cyprus and Acre (quarrelling with Philip II), beat Saladin at Arsuf, yet halted short of Jerusalem before sealing 1192’s Jaffa truce.',
    },
    {
      year: '1192–1194',
      event: 'Capture Outside Vienna, 150,000-Mark Ransom & Release',
      significance:
        'Shipwrecked near Aquileia and seized by Duke Leopold at Erdberg, Richard faced Emperor Henry VI’s 150,000-mark (£100k) ransom—paid via a 25% lay tax, church chalices, and Cistercian wool while Eleanor and Hubert crushed John’s 1193 revolt.',
    },
    {
      year: '1196–1204',
      event: 'Chateau Gaillard (£12,000), Botched 1203 Relief & Fall of Normandy',
      significance:
        'Richard spent £12,000 building curved concentric Chateau Gaillard blocking the Seine to Rouen, yet after Arthur’s 1203 murder and John’s retreat home, French climbers entered a chapel latrine chute in March 1204 and took Rouen in June.',
    },
    {
      year: '1205–1213',
      event: 'Dispute Over Stephen Langton, 1208–13 Interdict & Dover Pact',
      significance:
        'Rejecting Innocent III’s pick Stephen Langton sparked the 1208 Interdict (halting normal Mass and churchyard burials) and 1209 excommunication, until John faced French invasion and knelt to Legate Pandulf at Dover (May 1213) holding England as a papal fief.',
    },
    {
      year: '1204–1215',
      event: 'Arbitrary Fines, De Braose, 1212 Plot, Bouvines & Magna Carta',
      significance:
        'Punishing scutages, 20k-mark reliefs, Maud de Braose’s starvation, and the 1212 plot culminated in July 1214’s Bouvines defeat; rebels entered London in May 1215, forcing John to seal Magna Carta’s Clauses 12, 39, 40, and 61 at Runnymede.',
    },
    {
      year: '1215–1216',
      event: 'First Barons’ War, Rochester Siege, Louis & William Marshal',
      significance:
        'After Innocent III voided Magna Carta, John undermined Rochester’s keep with pig-fat fires before rebels invited French Prince Louis (May 1216); John’s Oct 1216 death after Wash losses let William Marshal crown Henry III at Gloucester and reissue Magna Carta at Bristol.',
    },
  ];

  const fences = {
    1: {
      fence: '1189–1216 (Life & Governance in England)',
      warn: 'Focus across both reigns on England’s feudal order, royal duties/characters, administrative taxation levers, villages, towns, and Jews (never confuse 1194 Archae or 1210 tallages with later 1290 expulsion).',
    },
    2: {
      fence: '1189–June 1204 (Overseas Expeditions & Normandy)',
      warn: 'Keep strictly inside 1189–1204: Third Crusade (1189–92), German capture/ransom (1192–94), and Chateau Gaillard & Loss of Normandy (1194–1204). Post-1204 Papacy/Bouvines crises sit inside KT3.',
    },
    3: {
      fence: '1205–October/November 1216 (King John’s Downfall & 1216 Rescue)',
      warn: 'Anchor tightly inside 1205–16: Interdict (1208–13), 1212 plot, Bouvines (1214), Magna Carta & Rochester (1215), Prince Louis’s landing, John’s Newark death, Gloucester coronation, and William Marshal as Protector.',
    },
  };

  const keyTopics = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const f = fences[ktNum];
    const secTitleClean = cleanSpecText(sec.title || sec.keyTopic);
    const subTopics = sec.topics.map((top, tIdx) => {
      const lessonIdx = (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const cleanPoints = top.points.map(cleanSpecText);
      const anchors = [
        {
          id: `kt${ktNum}_${tIdx + 1}_a1`,
          title: `${lesson.workbook_stages[0].title} & ${lesson.workbook_stages[1].title}`,
          dateTag: lesson.workbook_stages[0].date,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.workbook_stages[0].question,
          facts: [
            lesson.narrative_blocks[0].level_4,
            lesson.narrative_blocks[1].level_4,
            `Specification focus: ${cleanPoints.slice(0, Math.ceil(cleanPoints.length / 2)).join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}.`,
          ],
          examLens: {
            lensType: 'Paper 2 British Depth',
            points: [
              {
                label: 'Q4(a) Two Features (4m)',
                text: `Identify two clear features of ${lesson.workbook_stages[0].title.toLowerCase()} supported by specific Angevin names, terms, and dates.`,
              },
              {
                label: 'Q4(b) Explain Why (12m)',
                text: `Connect ${lesson.workbook_stages[0].title.toLowerCase()} directly to ${lesson.workbook_stages[1].title.toLowerCase()} using independent own knowledge beyond the two stimulus bullets.`,
              },
              {
                label: 'Q4(c) Verdict (16m)',
                text: `Weigh ${lesson.workbook_stages[0].title.toLowerCase()} against wider feudal, financial, and foreign factors across ${lesson.visual_story_sheet.datesBadge}.`,
              },
            ],
          },
          questionSearchTerm: lesson.vocab[0].term.toLowerCase(),
        },
        {
          id: `kt${ktNum}_${tIdx + 1}_a2`,
          title: `${lesson.workbook_stages[2].title}, ${lesson.workbook_stages[3].title} & ${lesson.workbook_stages[4].title}`,
          dateTag: lesson.workbook_stages[3].date,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.workbook_stages[3].question,
          facts: [
            lesson.narrative_blocks[2].level_4,
            lesson.narrative_blocks[3].level_4,
            `${lesson.narrative_blocks[4].level_4} (${cleanPoints.slice(Math.ceil(cleanPoints.length / 2)).join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}).`,
          ],
          examLens: {
            lensType: 'Paper 2 British Depth',
            points: [
              {
                label: 'Q4(a) Two Features (4m)',
                text: `State two distinct features of ${lesson.workbook_stages[3].title.toLowerCase()} and add one concrete supporting fact to each.`,
              },
              {
                label: 'Q4(b) Explain Why (12m)',
                text: `Explain how ${lesson.workbook_stages[2].title.toLowerCase()} and ${lesson.workbook_stages[3].title.toLowerCase()} combined to produce ${lesson.workbook_stages[4].title.toLowerCase()}.`,
              },
              {
                label: 'Q4(c) Verdict (16m)',
                text: `Build a sustained criteria-based judgement on ${lesson.enquiry}`,
              },
            ],
          },
          questionSearchTerm: lesson.vocab[2].term.toLowerCase(),
        },
      ];

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        title: cleanTopTitle,
        dateFence: lesson.visual_story_sheet.datesBadge,
        outsideFenceTrap: f.warn,
        linkedLessonIndices: [lessonIdx],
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
    optionCode: '1HI0/B2',
    paperLabel: 'Paper 2 · Booklet B (British Depth Study)',
    courseTitle: 'The reigns of King Richard I and King John, 1189–1216',
    examDateBoundary: '1189–1216',
    disclaimer:
      'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0/B2). Independent educational resource — not endorsed by Pearson.',
    nonExaminedContextNote:
      'Events before July 1189 (Henry II and Thomas Becket) or after 1216–17 (adult reign of Henry III, Simon de Montfort) provide context only.',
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
        definition: v.definition,
      });
    }
  }
  return out;
}

function buildTeacherGuidanceSidecar() {
  const lessonsObj = {};
  unitData.lessons.forEach((l, idx) => {
    lessonsObj[l.id] = {
      title: l.title,
      enquiry_question: l.enquiry,
      primer: l.teacher_notes.primer,
      curriculum_link: l.teacher_notes.curriculum_link,
      hinge_question: l.enquiry,
      hinge_guidance: l.narrative_blocks[4].level_4,
      misconceptions: l.teacher_notes.misconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality:
        idx === 3 || idx === 5
          ? 'Present the 1189–90 anti-Jewish pogroms (Westminster and York Castle) and the August 1191 Acre prisoner executions with solemn historical dignity, avoiding sensational detail while highlighting structural antisemitism, debt motives, and wartime ruthlessness accurately.'
          : null,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'Pearson Edexcel GCSE (9–1) History Paper 2 Booklet B Option B2: The reigns of King Richard I and King John, 1189–1216 (1HI0/B2).',
      disciplinary_threads:
        'Key Features (Q4a: 4 marks, 2×2m), Causal Explanation (Q4b: 12 marks + independent own knowledge), and Substantiated Evaluative Judgement (Q4c: 16 marks, choice of i or ii, zero SPaG).',
      non_specialist_summary:
        'This British Depth Study contrasts absentee crusader warrior Richard I (1189–99) with permanently resident, embattled administrator King John (1199–1216). Anchor pupils inside 1189–1216—highlighting how Richard’s absences rested securely on Chief Justiciar Hubert Walter and Queen Eleanor despite heavy 1193–94 ransom demands, whereas John’s 1204 loss of Normandy confined him inside England, exposing arbitrary fines, the 1208–13 Interdict, Bouvines defeat (1214), Magna Carta (1215), French invasion, and William Marshal’s November 1216 recovery for nine-year-old Henry III.',
    },
    lessons: lessonsObj,
  };
}

// ============================================================================
// 6. PLENARY ARENA CORNERS, STANDOFFS & UNSEEN MOCK EXAM BANK (`src/engine/`)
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
      corners: fc.corners.map((c, idx) => ({
        ...CORNER_STYLES[idx],
        label: c.label.toUpperCase(),
        title: c.label,
        detail: c.summary,
        starter: `&ldquo;Our corner (${c.label}) mattered most in this enquiry because ${c.summary.charAt(0).toLowerCase()}${c.summary.slice(1).replace(/\.$/, '')}, which directly shaped the outcome.&rdquo;`,
      })),
    };
  });
  return `/**
 * ARENA FOUR CORNERS: King Richard I & King John, 1189–1216 (richard_and_john)
 * 12 Curated Evaluative Historical Debates across Key Topics 1–3 (1HI0/B2).
 */
export const RICHARD_AND_JOHN_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

function buildArenaStandoffsJs() {
  const out = {};
  unitData.lessons.forEach((l) => {
    const st = l.standoff;
    out[l.id] = {
      title: st.prompt,
      subtitle: l.title,
      roleA: {
        name: st.leftSide.title,
        title: st.leftSide.points[0],
        objective: st.leftSide.points.join(' '),
        starter: `&ldquo;The historical evidence supports ${st.leftSide.title} primarily because...&rdquo;`,
        keyTerms: l.vocab.slice(0, 4).map((v) => v.term),
      },
      roleB: {
        name: st.rightSide.title,
        title: st.rightSide.points[0],
        objective: st.rightSide.points.join(' '),
        starter: `&ldquo;On the contrary, ${st.rightSide.title} is far more convincing because...&rdquo;`,
        keyTerms: l.vocab.slice(4, 8).map((v) => v.term),
      },
    };
  });
  return `/**
 * ARENA STANDOFFS: King Richard I & King John, 1189–1216 (richard_and_john)
 * 12 Structured Historiographical Evaluation Duels across Key Topics 1–3 (1HI0/B2).
 */
export const RICHARD_AND_JOHN_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 12 Unseen Paper 2 Option B2 Questions (zero overlap with data/richard_and_john.json or Workbooks)
const EXTRA_BANK_ITEMS = [
  {
    lesson: 'lesson_1',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of the role and influence of the medieval Church in England (1189–1216).',
    stimulus: [],
    f1: 'One feature was the Church’s enormous landed wealth and spiritual hold over every village. Cathedrals and monasteries owned roughly one-fifth of English farmland, while parish priests led baptisms, marriages, and prayers shaping daily hope for Heaven and dread of Hell.',
    f2: 'A second feature was clergy running royal administration alongside separate Church courts. Because trained monks and bishops could read and write Latin, figures like Hubert Walter ran the Chancery while ecclesiastical courts tried clerics and moral cases.',
  },
  {
    lesson: 'lesson_2',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why King John’s succession in 1199 faced stronger opposition than Richard I’s accession in 1189.',
    stimulus: ['The rival claim of Prince Arthur of Brittany', 'Eleanor of Aquitaine and Richard’s deathbed support'],
    l1: 'John faced more opposition because his nephew Arthur had a claim from John’s elder brother Geoffrey. Also Richard was an older warrior whose mother Eleanor freed prisoners for him in 1189, whereas barons distrusted John.',
    l2: 'First, primogeniture norms gave twelve-year-old Prince Arthur—son of John’s late elder brother Geoffrey—strong support across Anjou, Maine, and Touraine alongside Philip II. Second, whereas Eleanor swiftly toured England to crown eldest surviving son Richard unopposed in 1189, in 1199 Eleanor and Hubert Walter had to bargain hard with wary English barons at Northampton.',
    l4: '<p>First, conflicting inheritance customs over Prince Arthur weakened King John immediately in 1199 compared with Richard’s clear 1189 claim. Because Richard was Henry II’s eldest surviving son, nobody contested his title when Henry died. By contrast, when Richard died without children in 1199, primogeniture across northern France favoured twelve-year-old Prince Arthur—son of John’s deceased elder brother Geoffrey—handing Anjou, Brittany, and King Philip II an instant legal rival.</p><p>Second, personal mistrust stemming from John’s past record forced heavy reliance on senior statesmen. Whereas Queen Eleanor had toured England calmly in 1189 taking joyful oaths for famous warrior Richard, barons remembered John’s treacherous 1193–94 rebellion during Richard’s captivity; only swift backing from aged Eleanor, Archbishop Hubert Walter, and William Marshal persuaded reluctant English earls at Northampton to accept John.</p><p>Finally, from my own knowledge, Richard’s glorious deathbed designation and the urgent threat of Philip II’s French invasion convinced practical Anglo-Norman nobles that an adult warrior king—however distrusted—was safer than leaving a twelve-year-old boy under French protection.</p>',
  },
  {
    lesson: 'lesson_3',
    qCode: '4(c)', type: '16-Mark Evaluative Essay', marks: 16, targetMins: 24,
    questionText: '‘England was governed more effectively during King Richard I’s absence (1189–99) than during King John’s continued presence (1199–1216).’ How far do you agree?',
    stimulus: ['The administration of Chief Justiciar Hubert Walter', 'King John’s personal involvement in English government after 1204'],
    l1: 'I mostly agree because Hubert Walter ran England smoothly for absent Richard and kept courts and taxes working well, even raising the big ransom. John stayed in England after 1204 and kept neat records, yet barons hated his meddling and rebelled in 1215.',
    l2: 'On one hand, Hubert Walter (and later Geoffrey fitz Peter) made absentee rule under Richard look extraordinarily steady: Pipe Rolls, itinerant judges, 1194 Archae Jewish registers, and coroners operated efficiently despite William Longchamp’s 1191 slip. On the other hand, John’s presence after 1204 expanded Chancery Rolls and brought personal royal justice to shire towns, yet alienated great earls by charging brutal fines and destroying political buffers.',
    l4: '<p>There is compelling reason to agree that royal government functioned far more smoothly politically during Richard I’s ten-year absence under senior ministers than under King John’s suspicious constant presence inside England after 1204—even though John undeniably streamlined royal paperwork.</p><p>Strong evidence backs the effectiveness of Richard’s absentee administration once William Longchamp was expelled in 1191. Appointing soldier-statesman Archbishop Hubert Walter as Chief Justiciar in 1193 (followed by lawyer Geoffrey fitz Peter in 1198) ensured Exchequer Pipe Rolls, travelling royal judges, 1194 county coroners, and sealed Archae Jewish loan chests operated seamlessly—raising Richard’s colossal 150,000-mark ransom and defeating John’s 1193 revolt without civil breakdown.</p><p>By contrast, from my own knowledge, John’s permanent residence inside England after losing Normandy in June 1204 removed the buffer between Crown and magnates. Riding thirty miles a day, personally reviewing sheriff farms and selling judgements, John bypassed native barons for Poitevin sheriffs, demanded eleven scutages plus the £60,000 1207 Thirteenth, and bred deadly personal resentment culminating in 1215 rebellion.</p><p>Nevertheless, administrative historians highlight genuine efficiency under John’s personal rule: his clerks created permanent Chancery Charter, Patent, and Close Rolls, improved Dover customs duties, tightened Short Cross silver coinage in 1205, and often heard poorer freeholders’ lawsuits swiftly. Overall, however, effective medieval government required noble consent and stability as well as clever paperwork: Hubert Walter’s steady delegated rule preserved unity, whereas John’s omnipresent interference ended in civil war.</p>',
  },
  {
    lesson: 'lesson_4',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of life in medieval English towns between 1189 and 1216.',
    stimulus: [],
    f1: 'One feature was legal freedom guaranteed through royal town charters. Any unfree peasant villein who escaped a rural manor and lived unclaimed inside a chartered town such as London, York, or Lincoln for a year and a day became legally free.',
    f2: 'A second feature was trade regulation through merchant and craft guilds. Bustling workshops of bakers, smiths, and weavers operated along tight cobbled streets while guilds policed product weights, wages, and wool exports to Flemish looms.',
  },
  {
    lesson: 'lesson_5',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why Richard I’s Chinon naval discipline and England’s military orders helped hold the crusading expedition together.',
    stimulus: ['Richard’s 1190 Chinon ordinances at sea', 'The role of the Knights Templar and Hospitallers'],
    l1: 'Richard stopped sailors and soldiers fighting by making brutal ship rules like tying killers to dead bodies and tar-and-feathering thieves. Also the Knights Templar and Hospitallers knew Syria well, banked silver, and fought alongside him.',
    l2: 'First, Richard’s strict Chinon naval ordinances deterred mutiny and theft across three-thousand-mile sea crossings by tying murderers to victims’ corpses and shaving, tarring, and feathering thieves. Second, warrior-monks of the Knights Templar and Hospitaller Orders guarded crusader treasure from London’s Temple Church to Acre, advised on Syrian coasts, and brought seasoned heavy cavalry.',
    l4: '<p>First, King Richard’s harsh naval ordinances issued at Chinon kept potentially fractious sailors, knights, and footmen under iron discipline throughout treacherous sea voyages. Sailing over three thousand miles in cramped cogs risked food riots and bloody brawls; threatening murderers with drowning lashed to their victim’s corpse, and shaming thieves with boiling pitch and feathers, maintained shipboard order all the way from Dartmouth and Messina to Acre.</p><p>Second, permanent military religious orders—above all the Knights Templar and Knights Hospitaller—supplied indispensable logistical and battlefield expertise. Operating international financial networks stretching from London’s Temple Church to Outremer ports, warrior-monks safeguarded English silver transfers, garrisoned desert fortresses, and guided crusaders across unfamiliar Syrian terrain.</p><p>Finally, from my own knowledge, Richard’s effective leadership of non-noble specialists further strengthened cohesion—combining well-paid Cinque Ports mariners, English crossbowmen, skilled mining sappers, and camp laundresses into a single coordinated combined-arms force.</p>',
  },
  {
    lesson: 'lesson_6',
    qCode: '4(c)', type: '16-Mark Evaluative Essay', marks: 16, targetMins: 24,
    questionText: '‘Richard I’s quarrel with Philip II was the main reason why the Third Crusade failed to recapture Jerusalem.’ How far do you agree?',
    stimulus: ['Philip II’s withdrawal after the Siege of Acre (1191)', 'Logistics, poisoned wells, and Saladin’s resistance'],
    l1: 'Quarrelling with Philip II hurt the crusade because Philip took French knights home in July 1191 after falling out over Alice and Cyprus. However, Saladin also poisoned wells, winter rain ruined food, and Templars warned they could not hold Jerusalem even if captured.',
    l2: 'On one hand, the bitter clash between Richard and Philip II fractured crusader manpower badly: angered by Richard jilting sister Alice, seizing Cyprus alone, and backing Guy of Lusignan, sickly Philip returned home in July 1191 while French allies later argued fiercely at Beit Nuba. On the other hand, brutal practical realities defeated Jerusalem’s capture even more decisively: freezing storms, Saladin’s scorched earth and poisoned cisterns, vulnerable coastal supply lines, and Templar warnings that departing pilgrims could never hold an inland city.',
    l4: '<p>While King Richard’s bitter quarrel with King Philip II visibly weakened Christian manpower after Acre’s surrender in July 1191, logistical geography and Saladin’s scorched-earth defence—not French rivalry alone—proved the decisive reasons why the Third Crusade failed to recapture Jerusalem.</p><p>Undoubtedly, Anglo-French feuding inflicted severe strategic damage. Alienated when Richard broke a twenty-year betrothal to Alice for Berengaria, boasted twice Philip’s soldiers, and backed Guy of Lusignan, Philip II sailed back to France weeks after Acre fell—forcing Richard onward with half a coalition while remaining French troops under the Duke of Burgundy later split council meetings over advancing in summer 1192.</p><p>However, even a united Christian army at Beit Nuba twelve miles outside Jerusalem faced near-impossible supply hurdles. Saladin deliberately poisoned inland springs, burned pastures, and fortified Jerusalem’s walls while cold winter rain rotted biscuits and rusted mail. Most tellingly, veteran Knights Templar and Hospitaller masters advised Richard himself against attacking, warning that returning European pilgrims would sail home by winter leaving a tiny garrison doomed inside a waterless inland trap.</p><p>Finally, from my own knowledge, urgent letters confirming Philip II and Prince John were attacking Normandy and England forced Richard to prioritise preserving his homeland. Overall, while Philip’s early exit drained precious knights and threatened Normandy, harsh Syrian water logistics and Saladin’s unyielding containment made holding Jerusalem militarily unworkable.</p>',
  },
  {
    lesson: 'lesson_7',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of Emperor Henry VI’s terms for releasing King Richard I in 1193–94.',
    stimulus: [],
    f1: 'One feature was an enormous financial price of 150,000 silver marks (around £100,000), equal to more than double the English Crown’s annual income, backed by two hundred English noble hostages.',
    f2: 'A second feature was symbolic feudal humiliation: Richard was forced to surrender England’s crown and receive his kingdom back in homage as a vassal paying annual tribute to the German Empire.',
  },
  {
    lesson: 'lesson_8',
    qCode: '4(c)', type: '16-Mark Evaluative Essay', marks: 16, targetMins: 24,
    questionText: '‘Chateau Gaillard fell in March 1204 mainly because of King John’s mistakes rather than the strength of King Philip II.’ How far do you agree?',
    stimulus: ['King John’s failed 1203 relief attempt and return to England', 'Philip II’s siege tactics and growing Capetian resources'],
    l1: 'John made huge mistakes: he bungled the late-1203 rescue by boat and knight at Les Andelys and then sailed home to England in December 1203. Yet Philip II also brought brilliant miners, siege towers, and big money to starve Roger de Lacy for six months.',
    l2: 'On one hand, King John’s botched 1203 Seine relief raid—where tide delays stranded William Marshal while French forces smashed John’s 70 supply boats—and John’s stunning flight back to England in December 1203 abandoned Constable Roger de Lacy to slow starvation. On the other hand, Philip II deployed patient, overwhelming siegecraft: draining river stakes, building bridges, sapping walls, and sending climbers up an unguarded chapel latrine chute on 6 March 1204.',
    l4: '<p>While King Philip II Augustus demonstrated formidable financial resources and determined siegecraft across winter 1203–04, King John’s military blunders and political abandonment of Normandy proved the decisive reasons why Chateau Gaillard finally fell in March 1204.</p><p>Strong evidence highlights how John threw away his brother’s £12,000 engineering masterpiece. Inheriting concentric curved walls designed to hold the Seine corridor cleanly, John first bungled a late-1203 coordinated night attack when river currents split his seventy supply barges from William Marshal’s cavalry. Worse still, sailing back to England in December 1203 and never returning destroyed loyal garrisons’ hope of rescue, forcing brave Roger de Lacy to expel four hundred starving villagers and stretch thin rations alone for six brutal months.</p><p>Nevertheless, Philip II’s strengths were genuine and decisive in cracking Richard’s walls. Buoyed by expanding Paris Crown revenues, French engineers destroyed river stockades, bridged the Seine, battered outer baileys with stone-throwers, and seized a rare architectural weakness—scaling an unguarded chapel latrine chute on 6 March 1204 to drop the drawbridge inside.</p><p>Equally, from my own knowledge, John’s April 1203 murder of nephew Prince Arthur had already turned Breton and Norman barons away from fighting to relieve Les Andelys. Overall, therefore, Philip II executed a brilliant siege, yet no stone castle could stand forever once John killed noble loyalty and fled across the Channel.</p>',
  },
  {
    lesson: 'lesson_9',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why Pope Innocent III’s 1208 Interdict placed severe pressure on ordinary English people without breaking King John immediately.',
    stimulus: ['Closure of parish church services and burials (1208–13)', 'Royal seizure of English Church estates and incomes'],
    l1: 'The Interdict scared ordinary people because priests stopped bells, weddings, Sunday Mass, and churchyard burials so families feared souls went to Hell. However, John survived for five years by seizing bishops’ estates and raising about £100,000.',
    l2: 'First, shutting parish churches under the March 1208 Interdict struck devout ordinary people deeply: church bells fell silent, regular Mass and weddings ceased, and corpses were laid silently in unconsecrated ditches without prayers. Second, John turned Rome’s penalty inside out financially by ordering sheriffs to confiscate vacant bishoprics and abbey harvests, gathering ~£100,000 that let him fight Wales and Ireland until 1212.',
    l4: '<p>First, the March 1208 Interdict inflicted intense spiritual dread on ordinary medieval villages while barely denting royal cash flow. Across parishes in England and Wales, church bells stopped ringing, altar candles stood dark, public weddings paused, and families endured burying loved ones in unconsecrated wayside ditches without funeral Mass—terrifying pious parishioners who believed eternal salvation hung upon Church sacraments.</p><p>Second, King John cleverly converted Rome’s spiritual blockade into a massive five-year financial windfall. Ordering county sheriffs to seize estates from bishops and monks obeying Innocent III’s Interdict, John collected roughly £100,000 of confiscated Church rents while Bishop Peter des Roches stayed loyally by his side—funding successful expeditions across Ireland and Wales through 1210–11.</p><p>Finally, beyond the stimulus, John yielded in May 1213 not because parishes closed in 1208, but when foreign and baronial dangers aligned: discovering the 1212 baronial murder plot at home just as Innocent III blessed Philip II’s French invasion fleet across the Channel.</p>',
  },
  {
    lesson: 'lesson_10',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of the 1212 plot against King John.',
    stimulus: [],
    f1: 'One feature was high-ranking baronial leadership during John’s August 1212 Welsh military muster at Nottingham: conspirators Robert FitzWalter and northern baron Eustace de Vesci plotted either to murder John or hand him over to Welsh princes.',
    f2: 'A second feature was John’s ferocious suspicion once tipped off by secret letters: he abandoned the Welsh campaign, hanged twenty-eight young Welsh hostages at Nottingham, confiscated conspirators’ castles, and relied heavily on foreign mercenaries.',
  },
  {
    lesson: 'lesson_11',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why King John succeeded in storming Rochester Castle in November 1215 yet still failed to crush the barons by summer 1216.',
    stimulus: ['Mining the keep with burning pig-fat at Rochester (1215)', 'The May 1216 invasion of Prince Louis of France'],
    l1: 'John took Rochester in November 1215 by tunnelling beneath the stone tower and burning forty pigs to crack it. However, rebels stayed inside London, and in May 1216 French Prince Louis landed with troops and won two-thirds of English earls.',
    l2: 'First, John’s autumn 1215 siege engineering proved ruthless at Rochester: digging beneath the keep’s south-east corner and setting forty fat bacon pigs ablaze toppled the square corner turret on 30 November. Second, John’s merciless winter ravaging across northern England terrified barons into offering England’s crown to France’s Prince Louis, who slipped past storm-scattered royal ships in May 1216 and occupied London and Winchester.',
    l4: '<p>First, King John captured mighty Rochester Castle in November 1215 because he combined hired Flemish soldiers with brilliant, patient siege engineering. After rebel knights seized Rochester’s Medway crossing to block royal communications, John pinned defender William d’Albini inside for seven weeks until royal miners tunnelled beneath the south-east corner turret and burned forty fat bacon pigs underneath, collapsing the stonework into surrender on 30 November.</p><p>However, military tactical brutality backfired politically across winter 1215–16. As John’s foreign mercenaries pillaged northern manors up to Berwick while London stayed firmly shut in rebel hands, cornered English barons concluded compromise with John was impossible—inviting Capetian heir Prince Louis across to take England’s crown.</p><p>Finally, from my own knowledge, Channel storms in May 1216 scattered John’s coastal fleet cleanly, allowing Prince Louis to land unopposed on Thanet, win joyful homage in St Paul’s Cathedral, and secure two-thirds of English earls and Scottish King Alexander II even while Hubert de Burgh clung fiercely to Dover Castle.</p>',
  },
  {
    lesson: 'lesson_12',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of how William Marshal strengthened Henry III’s government in late 1216.',
    stimulus: [],
    f1: 'One feature was stepping forward as elderly Protector (‘Rector’) to unite royalist captains, crowning nine-year-old Henry III rapidly at Gloucester Abbey with his mother’s gold circlet under Papal Legate Guala’s blessing.',
    f2: 'A second feature was reissuing a revised Magna Carta at Bristol in November 1216 in the boy-king’s name—removing rebellious Clause 61 while confirming fair liberties so moderate English rebels abandoned Prince Louis.',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  for (const item of EXTRA_BANK_ITEMS) {
    if (item.marks === 4) {
      const full = `${item.f1}<br><br>${item.f2}`;
      lessonsObj[item.lesson] = [
        {
          id: `rj_${item.lesson}_extra_q4a`,
          mockId: 'rj_b2_practice',
          qCode: item.qCode,
          mockTitle: 'Edexcel-Style Option B2 Practice Station',
          paperCode: 'Option B2 (1HI0/B2)',
          type: item.type,
          marks: 4,
          targetMins: 5,
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: full,
          model_tiers: {
            tier_2m: {
              title: '2/4 Unsupported Features',
              score: '2 / 4 Marks',
              level: 'AO1 (1 Mark Per Unsupported Feature)',
              text: `${item.f1.split('.')[0]}.<br><br>${item.f2.split('.')[0]}.`,
              verdict: '2/4 marks — Names two valid features clearly; add one specific supporting fact to each feature for 4/4.',
            },
            tier_4m: {
              title: '4/4 Grade 9 Exam ★',
              score: '4 / 4 Marks',
              level: 'AO1 Full Marks (2 Supported Features)',
              badge: 'Edexcel Benchmark',
              text: full,
              verdict: '4/4 marks — Two distinct features, each developed with precise Option B2 historical detail.',
            },
          },
          pdfUrl: '/pdfs/richard_and_john_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/richard_and_john_mastery_pack_FULL.pdf',
        },
      ];
    } else if (item.marks === 12) {
      lessonsObj[item.lesson] = [
        {
          id: `rj_${item.lesson}_extra_q4b`,
          mockId: 'rj_b2_practice',
          qCode: item.qCode,
          mockTitle: 'Edexcel-Style Option B2 Practice Station',
          paperCode: 'Option B2 (1HI0/B2)',
          type: item.type,
          marks: 12,
          targetMins: 18,
          questionText: item.questionText,
          stimulus: item.stimulus,
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_3m: {
              title: '3/12 Simple Assertions',
              score: '3 / 12 Marks',
              level: 'Level 1 (General Statements)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 (3/12) — Valid general points; add precise B2 evidence and causal ("this meant that...") links.',
            },
            tier_6m: {
              title: '6/12 Stimulus-Bound',
              score: '6 / 12 Marks',
              level: 'Level 2 (Stimulus Cap)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 2 (6/12) — Sound detail on both stimulus bullets; note stimulus-only answers are capped at 8/12 without a third independent factor.',
            },
            tier_12m: {
              title: '12/12 Grade 9 Exam ★',
              score: '12 / 12 Marks',
              level: 'Level 4 Top (Pearson Benchmark)',
              badge: 'Edexcel Benchmark',
              text: item.l4,
              verdict: 'Level 4 (12/12) — Three analytical PEEL paragraphs integrating independent own knowledge beyond the stimulus.',
            },
          },
          pdfUrl: '/pdfs/richard_and_john_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/richard_and_john_mastery_pack_FULL.pdf',
        },
      ];
    } else {
      lessonsObj[item.lesson] = [
        {
          id: `rj_${item.lesson}_extra_q4c`,
          mockId: 'rj_b2_practice',
          qCode: item.qCode,
          mockTitle: 'Edexcel-Style Option B2 Practice Station',
          paperCode: 'Option B2 (1HI0/B2)',
          type: item.type,
          marks: 16,
          targetMins: 24,
          questionText: item.questionText,
          stimulus: item.stimulus,
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_4m: {
              title: '4/16 Simple Judgement',
              score: '4 / 16 Marks',
              level: 'Level 1 (General Assertions)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 (4/16) — Recognises both sides in everyday language; add precise B2 evidence and judgement criteria.',
            },
            tier_8m: {
              title: '8/16 Stimulus-Bound Balance',
              score: '8 / 16 Marks',
              level: 'Level 2 (Stimulus Cap)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 2 (8/16) — Accurate knowledge on both bullets, needing independent own knowledge and sustained criteria.',
            },
            tier_16m: {
              title: '16/16 Grade 9 Exam ★',
              score: '16 / 16 Marks',
              level: 'Level 4 Top (Sustained Evaluative Judgement)',
              badge: 'Edexcel Benchmark',
              text: item.l4,
              verdict: 'Level 4 (16/16) — Sustained criteria-based thesis weighing the stated factor against two counter-factors (0 SPaG on B2).',
            },
          },
          pdfUrl: '/pdfs/richard_and_john_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/richard_and_john_mastery_pack_FULL.pdf',
        },
      ];
    }
  }

  return `/**
 * Paper 2 Option B2 (1HI0/B2): The reigns of King Richard I and King John, 1189–1216
 * Unseen Additional Practice Question Bank across Lessons 1–12.
 *
 * Strictly calibrated to:
 *  - Paper 2 Booklet B British Depth Tariffs: Q4(a) 4m, Q4(b) 12m, Q4(c) 16m (0 SPaG)
 *  - Zero question duplication with data/richard_and_john.json or Printed Pupil Workbooks
 *  - Full 3-level model_tiers across extended essays
 */
export const MOCK_BANK_RICHARD_AND_JOHN = ${JSON.stringify({ richard_and_john: lessonsObj }, null, 2)};\n`;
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
  fs.writeFileSync(
    path.join(ROOT, 'src', 'engine', 'arena_corners', `${UNIT_ID}.js`),
    buildArenaCornersJs(),
    'utf8',
  );
  fs.writeFileSync(
    path.join(ROOT, 'src', 'engine', 'arena_standoffs', `${UNIT_ID}.js`),
    buildArenaStandoffsJs(),
    'utf8',
  );
  fs.writeFileSync(
    path.join(ROOT, 'src', 'engine', `mock_exam_bank_${UNIT_ID}.js`),
    buildMockExamBankJs(),
    'utf8',
  );

  console.log(
    `✅ Built all B2 sidecars & engine banks: ${tl.milestones.length} timeline milestones, 60 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
