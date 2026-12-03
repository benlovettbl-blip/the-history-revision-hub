/**
 * Deterministic Sidecar & Engine Bank Compiler for `anglo_saxon_norman` (1HI0/B1)
 *
 * Writes ONLY `anglo_saxon_norman`-scoped files:
 *  1. data/timelines/anglo_saxon_norman.json (+ public/data/timelines/...)
 *  2. data/stage_answers/anglo_saxon_norman.json (+ public/data/stage_answers/...)
 *  3. data/mindmaps/anglo_saxon_norman.json (+ public/data/mindmaps/...)
 *  4. data/spec_trees/anglo_saxon_norman.json (+ public/data/spec_trees/...)
 *  5. data/glossary/anglo_saxon_norman.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/anglo_saxon_norman.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/anglo_saxon_norman.js
 *  8. src/engine/arena_standoffs/anglo_saxon_norman.js
 *  9. src/engine/mock_exam_bank_anglo_saxon_norman.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'anglo_saxon_norman';

const unitData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'),
);
const specData = JSON.parse(
  fs.readFileSync(
    path.join(ROOT, 'public', 'data', 'specifications', 'paper2_b1_anglo_saxon_norman.json'),
    'utf8',
  ),
);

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
    url: '/images/anglo_saxon_norman/atlas/asn_atlas_era_1_1066_invasions_hastings.svg',
    caption: 'Reference Map: Anglo-Saxon Earldoms, Gate Fulford, Stamford Bridge & Hastings (1060–66).',
  },
  kt2: {
    url: '/images/anglo_saxon_norman/atlas/asn_atlas_era_2_rebellions_harrying_marches_1066_75.svg',
    caption: 'Reference Map: Berkhamsted, Marcher Earldoms, Rebellions & Harrying of the North (1066–75).',
  },
  kt3: {
    url: '/images/anglo_saxon_norman/atlas/asn_atlas_era_3_castles_cathedrals_domesday_1066_88.svg',
    caption: 'Reference Map: Castles, Reformed Cathedrals, New Forest & Domesday Circuits (1066–88).',
  },
};

const RAW_MILESTONES = [
  // L1 (idx 0)
  {
    era: 'kt1', stream: 'feudal_government', date: 'c1060', shortDate: 'c1060',
    shortTitle: 'Saxon Hierarchy & Wergild',
    title: 'Anglo-Saxon Social Hierarchy, Thegns & Wergild Law',
    specTag: 'KT 1.1 • Society & Law', lessonIndex: 0, stageNum: 1,
    imageUrl: '/images/anglo_saxon_norman/l01_b1_anglo_saxon_calendar_ploughing.jpg',
    imageCaption: 'Eleventh-century Anglo-Saxon ploughing calendar folio from the Cotton Tiberius manuscript.',
    catalyst: 'Two million people farmed England in c1060 under a graded social order linking earls, 4,500 warrior thegns, free ceorls, tied geburs, and enslaved thralls.',
    turningPoint: 'Status carried distinct legal blood-prices called wergild—1,200 shillings for a thegn and 200 for a ceorl—while promotions let rich merchants or thriving farmers climb in rank.',
    impact: 'Collective tithings, the hue and cry, and wergild compensation maintained local peace across forty shires without needing a paid royal police force.',
    bridgeToNext: 'Above shire and hundred courts stood King Edward’s sealed writs, uniform silver mints, and great regional earls.',
    keyAgents: ['Edward the Confessor', 'Thegns', 'Ceorls'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'feudal_government', date: 'c1060', shortDate: 'c1060',
    shortTitle: 'Shires, Burhs & Silver Mints',
    title: 'Royal Writs, Geld Tax, Fortified Burhs & Silver Coinage',
    specTag: 'KT 1.1 • Monarchy & Economy', lessonIndex: 0, stageNum: 4,
    imageUrl: '/images/anglo_saxon_norman/l01_b2_edward_confessor_silver_penny.jpg',
    imageCaption: 'Struck silver penny of King Edward the Confessor from a regulated English burh mint.',
    catalyst: 'Viking threats across earlier generations had pushed Anglo-Saxon kings to build Europe’s most efficient tax, minting, and local court machinery.',
    turningPoint: 'Every shire answered royal Old English writs through a shire reeve, collected hide-based geld tax, and traded inside fortified burhs where royal mints re-struck silver pennies.',
    impact: 'England’s silver wealth and nationwide tax system made the kingdom an irresistible prize for rival foreign claimants—and later funded William’s rule.',
    bridgeToNext: 'Yet inside this rich kingdom, the House of Godwin controlled more land wealth than King Edward himself.',
    keyAgents: ['Edward the Confessor', 'Witan', 'Shire Reeves'],
    vocabIdx: [3, 4, 5],
  },
  // L2 (idx 1)
  {
    era: 'kt1', stream: 'succession_conquest', date: '1064', shortDate: '1064',
    shortTitle: 'Harold’s Embassy to Normandy',
    title: 'Harold Godwinson’s Embassy & Sacred Relic Oath in Normandy',
    specTag: 'KT 1.2 • Godwin Power & Oath', lessonIndex: 1, stageNum: 3,
    imageUrl: '/images/anglo_saxon_norman/l02_b3_bayeux_harold_oath_scene23.jpg',
    imageCaption: 'Bayeux Tapestry Scene 23 showing Harold swearing between two reliquary altars before Duke William.',
    catalyst: 'By the 1060s the Godwins held Wessex, Northumbria, and East Anglia; in 1064 Earl Harold sailed across the Channel and was seized by Count Guy of Ponthieu.',
    turningPoint: 'Rescued by Duke William of Normandy, Harold fought beside him in Brittany and swore a solemn public oath over sacred relics to back William’s claim to England.',
    impact: 'When Harold later accepted the English crown in 1066, William used this broken relic oath to brand Harold an oath-breaker and win Pope Alexander II’s blessing.',
    bridgeToNext: 'Back home in October 1065, rebellion in Northumbria split Harold from his own brother Tostig.',
    keyAgents: ['Harold Godwinson', 'Duke William', 'Guy of Ponthieu'],
    vocabIdx: [0, 3],
  },
  {
    era: 'kt1', stream: 'succession_conquest', date: 'Oct 1065–Jan 1066', shortDate: '1065–66',
    shortTitle: 'Tostig’s Exile & 1066 Crown',
    title: 'Rising Against Tostig, Edward’s Death & Harold’s Coronation',
    specTag: 'KT 1.2 • Succession Crisis', lessonIndex: 1, stageNum: 5,
    imageUrl: '/images/anglo_saxon_norman/l02_b5_bayeux_edward_death_scene27.jpg',
    imageCaption: 'Bayeux Tapestry Scene 27–28 showing King Edward’s deathbed and funeral procession to Westminster Abbey.',
    catalyst: 'Northern rebels rose against Tostig’s harsh taxes in October 1065; fearing civil war, Harold backed Mercian Morcar as Earl of Northumbria and sent Tostig into exile.',
    turningPoint: 'Childless King Edward died on 5 January 1066 after naming Harold protector, and the Witan crowned King Harold II at Westminster Abbey the very next day, 6 January.',
    impact: 'Bitterly betrayed, exiled Tostig sought foreign vengeance while Duke William and Harald Hardrada prepared rival invasion fleets for autumn 1066.',
    bridgeToNext: 'Four rival claimants now contested England’s throne as Harold garrisoned the southern Channel coast.',
    keyAgents: ['Tostig Godwinson', 'Morcar', 'Harold II'],
    vocabIdx: [4, 6, 7],
  },
  // L3 (idx 2)
  {
    era: 'kt1', stream: 'succession_conquest', date: '20 Sept 1066', shortDate: '20 Sept 1066',
    shortTitle: 'Battle of Gate Fulford',
    title: 'Hardrada & Tostig Defeat Edwin and Morcar at Gate Fulford',
    specTag: 'KT 1.3 • Northern Invasion', lessonIndex: 2, stageNum: 3,
    imageUrl: '/images/anglo_saxon_norman/l03_b3_viking_longship_oseberg.jpg',
    imageCaption: 'Preserved clinker-built Scandinavian oak warship illustrating Hardrada’s Humber fleet.',
    catalyst: 'Twelve days after food shortages forced Harold to disband his southern fyrd on 8 September, Harald Hardrada and Tostig sailed 300 longships up the Humber and Ouse.',
    turningPoint: 'At Gate Fulford outside York on 20 September 1066, Hardrada outflanked young Earls Edwin and Morcar, driving hundreds of English troops into deep marshland.',
    impact: 'York agreed to hand over hostages, while heavy northern losses prevented Edwin and Morcar’s shattered levies from fighting alongside Harold three weeks later at Hastings.',
    bridgeToNext: 'Marching 185 miles north in five days, King Harold raced up Roman Ermine Street to rescue Yorkshire.',
    keyAgents: ['Harald Hardrada', 'Tostig Godwinson', 'Edwin and Morcar'],
    vocabIdx: [0, 4],
  },
  {
    era: 'kt1', stream: 'succession_conquest', date: '25 Sept 1066', shortDate: '25 Sept 1066',
    shortTitle: 'Victory at Stamford Bridge',
    title: 'Harold’s Rapid March & Triumph at Stamford Bridge',
    specTag: 'KT 1.3 • Stamford Bridge', lessonIndex: 2, stageNum: 4,
    imageUrl: '/images/anglo_saxon_norman/l03_b4_stamford_bridge_derwent.jpg',
    imageCaption: 'The River Derwent crossing at Stamford Bridge in East Yorkshire.',
    catalyst: 'Expecting peaceful hostage handovers on a warm morning at Stamford Bridge, Hardrada and Tostig left their heavy chainmail shirts back on their ships at Riccall.',
    turningPoint: 'Surprising the Norwegians on 25 September 1066, Harold’s troops stormed across the Derwent and broke the Viking shield wall, killing both Hardrada and Tostig.',
    impact: 'Only twenty-four of 300 ships sailed home, yet elite housecarls fell and Channel winds shifted on 27 September, landing William unopposed at Pevensey on 28 September.',
    bridgeToNext: 'Overconfident in rapid surprise marches, Harold hurried 190 miles back south without waiting for full shire levies.',
    keyAgents: ['Harold II', 'Harald Hardrada', 'Duke William'],
    vocabIdx: [3, 5, 7],
  },
  // L4 (idx 3)
  {
    era: 'kt1', stream: 'succession_conquest', date: '14 Oct 1066', shortDate: '14 Oct 1066',
    shortTitle: 'Battle of Hastings',
    title: 'Shield Wall, Feigned Retreats & Harold’s Death at Hastings',
    specTag: 'KT 1.4 • Battle of Hastings', lessonIndex: 3, stageNum: 4,
    imageUrl: '/images/anglo_saxon_norman/l04_b2_bayeux_infantry_cavalry_scene52.jpg',
    imageCaption: 'Bayeux Tapestry Scene 52 showing Norman cavalry charging the dense Anglo-Saxon shield wall.',
    catalyst: 'Provoked by William burning Wessex villages around Pevensey and Hastings, Harold anchored 7,000 foot soldiers atop Senlac Hill against William’s archers, foot, and 2,000 knights.',
    turningPoint: 'After raising his helmet at noon to halt Breton panic, William used two afternoon feigned retreats and high arrow volleys to thin the shield wall and slay Harold at dusk.',
    impact: 'With Harold and his brothers Gyrth and Leofwine all killed on 14 October 1066, England lost its warrior king and core housecarl leadership in one day.',
    bridgeToNext: 'When London’s Witan proclaimed teenager Edgar Aethling instead of surrendering, William marched round the capital.',
    keyAgents: ['Duke William', 'Harold II', 'Bishop Odo'],
    vocabIdx: [0, 3, 5],
  },
  {
    era: 'kt1', stream: 'succession_conquest', date: 'Oct–Nov 1066', shortDate: 'Autumn 1066',
    shortTitle: 'Scorched March on London',
    title: 'Dover, Winchester’s Treasury & the Scorched Loop Around London',
    specTag: 'KT 1.4 • March on London', lessonIndex: 3, stageNum: 5,
    imageUrl: '/images/anglo_saxon_norman/l04_b1_pevensey_castle_keep.jpg',
    imageCaption: 'Roman and Norman fortifications at Pevensey in Sussex guarding William’s Channel base.',
    catalyst: 'Dysentery struck Norman troops at Dover while surviving English earls and archbishops gathered behind London’s fortified Thames bridge.',
    turningPoint: 'Avoiding a costly frontal assault on Southwark, William seized Canterbury and Winchester’s royal treasury, crossed at Wallingford, and burned a wide ring north to Berkhamsted.',
    impact: 'Cut off from supplies and supplies from the shires, England’s surviving leaders abandoned armed defiance and rode out to submit before Christmas.',
    bridgeToNext: 'Submission at Berkhamsted opened Key Topic 2 as William turned from battlefield victor into anointed King.',
    keyAgents: ['Duke William', 'Edgar Aethling', 'Queen Edith'],
    vocabIdx: [6, 7],
  },
  // L5 (idx 4)
  {
    era: 'kt2', stream: 'resistance_control', date: 'Dec 1066–Mar 1067', shortDate: 'Dec 1066',
    shortTitle: 'Berkhamsted & Coronation',
    title: 'Submission at Berkhamsted, Christmas Coronation & Hostage Tour',
    specTag: 'KT 2.1 • Establishing Control', lessonIndex: 4, stageNum: 1,
    imageUrl: '/images/anglo_saxon_norman/l05_b1_berkhamsted_castle_plan.jpg',
    imageCaption: 'Ground plan of Berkhamsted motte-and-bailey castle in Hertfordshire.',
    catalyst: 'Isolated by William’s scorched loop and lacking a mature royal general, Edgar Aethling, Edwin, Morcar, and Archbishop Ealdred rode to Berkhamsted in December 1066.',
    turningPoint: 'After swearing loyalty, Ealdred crowned William at Westminster on 25 December 1066; William seized Godwin lands, taxed heavily, and carried key English leaders to Normandy in March 1067.',
    impact: 'Sacred anointing made resistance treason, while parading English earls as hostages in Rouen kept England leaderless during William’s first absence.',
    bridgeToNext: 'Along the turbulent Welsh frontier, however, Shropshire raids demanded tough new border earldoms and castles.',
    keyAgents: ['William I', 'Archbishop Ealdred', 'Edgar Aethling'],
    vocabIdx: [0, 1, 7],
  },
  {
    era: 'kt2', stream: 'resistance_control', date: '1067–1068', shortDate: '1067–68',
    shortTitle: 'Marcher Earldoms & Castles',
    title: 'Three Welsh Marcher Earldoms & ~500 Motte-and-Bailey Castles',
    specTag: 'KT 2.1 • Borders & Castles', lessonIndex: 4, stageNum: 3,
    imageUrl: '/images/anglo_saxon_norman/l05_b3_chepstow_great_tower.jpg',
    imageCaption: 'William FitzOsbern’s stone Great Tower at Chepstow guarding the southern Welsh March.',
    catalyst: 'Fewer than 10,000 Normans had to police two million angry English subjects while Welsh princes aided border rebel Eadric the Wild in 1067.',
    turningPoint: 'William created three tax-exempt Marcher earldoms at Chester, Shrewsbury, and Hereford under trusted friends and raised ~500 earth-and-timber motte-and-bailey castles across England.',
    impact: 'Unlike public Anglo-Saxon burhs, private castles sheltered mobile mounted garrisons and towered over demolished urban homes in Lincoln, Norwich, and York.',
    bridgeToNext: 'Heavy geld taxes and regents Odo and FitzOsbern’s castle abuses soon provoked regional uprisings in 1068.',
    keyAgents: ['William FitzOsbern', 'Roger de Montgomery', 'Hugh d’Avranches'],
    vocabIdx: [2, 3, 4],
  },
  // L6 (idx 5)
  {
    era: 'kt2', stream: 'resistance_control', date: '1068', shortDate: '1068',
    shortTitle: 'Exeter & Mercian Revolts',
    title: 'Countess Gytha at Exeter & Revolt of Earls Edwin and Morcar',
    specTag: 'KT 2.2 • 1068 Rebellions', lessonIndex: 5, stageNum: 2,
    imageUrl: '/images/anglo_saxon_norman/l06_b1_rougemont_gatehouse_exeter.jpg',
    imageCaption: 'Early Norman red-stone gatehouse of Rougemont Castle at Exeter.',
    catalyst: 'Resenting heavy geld taxes, shrinking Mercian lands, and William’s broken marriage promise to Edwin, Countess Gytha at Exeter and Earls Edwin and Morcar rebelled in 1068.',
    turningPoint: 'Summoning loyal English fyrd levies, William besieged Exeter for eighteen days and built Rougemont Castle, then built Warwick Castle to force Edwin and Morcar’s surrender.',
    impact: 'Edgar Aethling fled north to King Malcolm III in Scotland while William planted castles across Nottingham, York, Lincoln, and Cambridge.',
    bridgeToNext: 'Far deadlier violence exploded in 1069 when northern rebels united with a massive Danish fleet.',
    keyAgents: ['Countess Gytha', 'Edwin and Morcar', 'William I'],
    vocabIdx: [0, 3],
  },
  {
    era: 'kt2', stream: 'resistance_control', date: '1069–1071', shortDate: '1069–71',
    shortTitle: 'York Rising & Stand at Ely',
    title: 'Northern Uprising With Sweyn’s Danes (1069) & Hereward at Ely (1070–71)',
    specTag: 'KT 2.2 • York & Ely', lessonIndex: 5, stageNum: 4,
    imageUrl: '/images/anglo_saxon_norman/l06_banner_ely_cathedral_fens.jpg',
    imageCaption: 'Ely rising above the Cambridgeshire Fens where Hereward and Morcar held out in 1070–71.',
    catalyst: 'After Durham townsfolk burned looting Norman Earl Robert Cumin in January 1069, Edgar Aethling joined 240 Danish ships sent by King Sweyn to wipe out 3,000 Normans in York.',
    turningPoint: 'William paid the Danes silver to leave Yorkshire, then crossed secret Fenland marsh paths shown by Ely monks in 1071 to crush Hereward the Wake and jail Earl Morcar.',
    impact: 'Fragmented regional leadership and opportunist Danish allies doomed large-scale Anglo-Saxon resistance, convincing William to sweep English nobles from power.',
    bridgeToNext: 'To ensure Yorkshire could never again feed a rebel or Danish army, William unleashed winter terror in 1069–70.',
    keyAgents: ['Edgar Aethling', 'Hereward the Wake', 'Sweyn Estrithson'],
    vocabIdx: [1, 3, 4],
  },
  // L7 (idx 6)
  {
    era: 'kt2', stream: 'resistance_control', date: 'Winter 1069–70', shortDate: '1069–70',
    shortTitle: 'Harrying of the North',
    title: 'Systematic Winter Scorched Earth & Long-Term Yorkshire Waste',
    specTag: 'KT 2.3 • Harrying of the North', lessonIndex: 6, stageNum: 2,
    imageUrl: '/images/anglo_saxon_norman/l07_b1_domesday_sneculfcros_yorkshire.jpg',
    imageCaption: 'Yorkshire Domesday folio recording estates after the 1069–70 devastation.',
    catalyst: 'Outraged by the slaughter of 3,000 Normans at York and determined to deny Danes or northern guerrillas any food base, William marched north in winter 1069–70.',
    turningPoint: 'Mobile detachments between the Humber and Tees burned barns, tools, and spring seed-corn while slaughtering livestock, triggering freezing famine and refugee flight to Evesham.',
    impact: 'Orderic Vitalis estimated over 100,000 starved, and in 1086 roughly 60 per cent of Yorkshire holdings still lay recorded as uncultivated waste—ending northern revolts permanently.',
    bridgeToNext: 'Across England as a whole, rebel forfeitures transferred ninety-five per cent of land to Norman lords.',
    keyAgents: ['William I', 'Orderic Vitalis', 'Abbot Aethelwig'],
    vocabIdx: [0, 1],
  },
  {
    era: 'kt2', stream: 'feudal_government', date: '1066–1087', shortDate: '1066–87',
    shortTitle: 'Norman Land Revolution',
    title: 'Dispossession of 4,000 Saxon Thegns & Three Royal Crown-Wearings',
    specTag: 'KT 2.3 • Land & Royal Power', lessonIndex: 6, stageNum: 3,
    imageUrl: '/images/anglo_saxon_norman/ki_robert_de_mortain_bayeux.jpg',
    imageCaption: 'Bayeux Tapestry detail of Count Robert of Mortain, granted 793 English manors.',
    catalyst: 'Repeated rebellions between 1068 and 1071 ended early conciliation and gave William legal pretexts to confiscate Anglo-Saxon estates by forfeiture.',
    turningPoint: 'Over 4,000 English thegns lost independent bookland to ~190 conditional tenants-in-chief led by Robert of Mortain and Odo, while William staged three annual crown-wearings.',
    impact: 'By 1086 under five per cent of land remained in English hands, binding barons via feudal reliefs while coins, writs, and sacred ceremony projected lawful kingship.',
    bridgeToNext: 'By 1075, the next conspiracy came not from English peasants, but from discontented young Norman earls.',
    keyAgents: ['Robert of Mortain', 'William I', 'Dispossessed Thegns'],
    vocabIdx: [2, 5, 6],
  },
  // L8 (idx 7)
  {
    era: 'kt2', stream: 'resistance_control', date: 'Spring–Autumn 1075', shortDate: '1075',
    shortTitle: 'Revolt of the Three Earls',
    title: 'Exning Bridal Plot & Lanfranc’s Containment of the 1075 Revolt',
    specTag: 'KT 2.4 • Revolt of the Earls', lessonIndex: 7, stageNum: 2,
    imageUrl: '/images/anglo_saxon_norman/l08_banner_norwich_castle_keep.jpg',
    imageCaption: 'Romanesque blind-arcaded keep of Norwich Castle besieged for three months in 1075.',
    catalyst: 'Resenting shrunken second-generation earldoms and sheriff interference while William was in Normandy, Earls Ralph de Gael and Roger de Breteuil recruited Saxon Earl Waltheof at Exning.',
    turningPoint: 'Waltheof confessed to Regent Lanfranc, who excommunicated Roger while English Bishop Wulfstan and fyrd troops blocked the Severn and Bishop Odo besieged Countess Emma in Norwich.',
    impact: 'Crushing two earls before William even crossed the Channel—and before Prince Cnut’s 200 Danish ships arrived—proved Anglo-Saxon communities now backed royal peace.',
    bridgeToNext: 'Returning in autumn 1075, William drew a sharp line between Norman and Anglo-Saxon rebels.',
    keyAgents: ['Archbishop Lanfranc', 'Roger de Breteuil', 'Bishop Wulfstan'],
    vocabIdx: [0, 1, 4],
  },
  {
    era: 'kt2', stream: 'resistance_control', date: '31 May 1076', shortDate: 'May 1076',
    shortTitle: 'Execution of Earl Waltheof',
    title: 'Winchester Beheading of Waltheof & Eleven Years of Internal Peace',
    specTag: 'KT 2.4 • Waltheof’s Execution', lessonIndex: 7, stageNum: 3,
    imageUrl: '/images/anglo_saxon_norman/l08_b2_crowland_abbey_waltheof.jpg',
    imageCaption: 'Crowland Abbey in Lincolnshire, burial shrine of executed Earl Waltheof.',
    catalyst: 'Although Norman rebel Roger de Breteuil fought openly, Norman custom spared barons from the axe, whereas Waltheof had been pardoned once before in 1069.',
    turningPoint: 'Condemned under harsh English treason law despite confessing, England’s last Anglo-Saxon earl was beheaded at dawn outside Winchester on 31 May 1076.',
    impact: 'Leaving Hereford and East Anglia vacant ended great regional earldoms; England saw zero internal rebellions across 1076–87 while Cnut’s 1075 raid ended Viking landings.',
    bridgeToNext: 'Behind this military security stood a transformed feudal hierarchy and powerful Norman sheriffs.',
    keyAgents: ['Earl Waltheof', 'William I', 'Prince Cnut'],
    vocabIdx: [3, 6, 7],
  },
  // L9 (idx 8)
  {
    era: 'kt3', stream: 'feudal_government', date: '1066–1087', shortDate: '1066–87',
    shortTitle: 'Feudalism & 5,000 Knights',
    title: 'Homage, 40-Day Knight Service & Tied Manorial Villeinage',
    specTag: 'KT 3.1 • Feudal Hierarchy', lessonIndex: 8, stageNum: 2,
    imageUrl: '/images/anglo_saxon_norman/l09_b3_portchester_castle_keep.jpg',
    imageCaption: 'Norman stone keep at Portchester Castle garrisoned via rotational castle-guard duty.',
    catalyst: 'Needing a permanent mounted army without draining royal cash, William made all landholding conditional upon sworn homage, fealty, and threat of forfeiture.',
    turningPoint: 'Roughly 190 lay and church tenants-in-chief sub-let manors to ~5,000 knights owing forty days of unpaid service yearly, funded by tied villeins working lords’ land.',
    impact: 'Crown military strength soared at zero wage cost while free ceorls dropped sharply into tied villeinage—though enslaved thralls fell by a quarter by 1086.',
    bridgeToNext: 'Alongside feudalism, William centralised government through his royal demesne, regents, and baron-sheriffs.',
    keyAgents: ['Tenants-in-Chief', 'Norman Knights', 'Villeins'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt3', stream: 'feudal_government', date: 'c1070–1086', shortDate: 'c1070–86',
    shortTitle: 'Sheriffs, Demesne & Murdrum',
    title: 'Centralised Royal Demesne, Baron-Sheriffs & PAXS Government',
    specTag: 'KT 3.2 • Norman Government', lessonIndex: 8, stageNum: 4,
    imageUrl: '/images/anglo_saxon_norman/l09_b5_william_paxs_penny.jpg',
    imageCaption: 'Uniform silver PAXS penny of William I struck at regulated royal mints.',
    catalyst: 'Long absences defending Normandy required reliable central machinery in England without allowing any baron to rival royal wealth.',
    turningPoint: 'William kept 20 per cent of England as royal demesne, relied on regent Lanfranc, replaced English reeves with castle-holding Norman sheriffs, and added the 46-mark murdrum fine.',
    impact: 'Keeping profitable Saxon geld taxes, tithings, and PAXS mints while shifting writs to Latin made Anglo-Norman England Europe’s most centralised monarchy.',
    bridgeToNext: 'From 1070, Archbishop Lanfranc carried out an equally sweeping Normanisation of the English Church.',
    keyAgents: ['Urse d’Abetot', 'Sheriff Picot', 'Archbishop Lanfranc'],
    vocabIdx: [5, 6, 7],
  },
  // L10 (idx 9)
  {
    era: 'kt3', stream: 'church_culture', date: '1070–1080', shortDate: '1070–80',
    shortTitle: 'Lanfranc’s Church Reforms',
    title: 'Deposition of Stigand, Synods, Church Courts & Romanesque Stone',
    specTag: 'KT 3.1 • Lanfranc’s Reforms', lessonIndex: 9, stageNum: 1,
    imageUrl: '/images/anglo_saxon_norman/l10_banner_durham_cathedral_nave.jpg',
    imageCaption: 'Monumental Romanesque stone columns and round arches inside Durham Cathedral.',
    catalyst: 'After the 1069–70 rebellions, William could no longer leave a quarter of England’s feudal land under native prelates like pluralist Archbishop Stigand.',
    turningPoint: 'Consecrated in 1070, Lanfranc subordinated York, held synods banning simony and clerical marriage, moved sees to cities, created separate Church courts, and rebuilt cathedrals in Romanesque stone.',
    impact: 'By 1080 only Wulfstan remained among English bishops, while William paid Peter’s Pence yet firmly refused Pope Gregory VII’s 1080 demand for fealty.',
    bridgeToNext: 'Inside castles and cathedrals alike, French speech and chivalric culture set Norman lords apart.',
    keyAgents: ['Archbishop Lanfranc', 'Archbishop Stigand', 'Pope Gregory VII'],
    vocabIdx: [0, 3, 4],
  },
  {
    era: 'kt3', stream: 'church_culture', date: '1076–1082', shortDate: '1076–82',
    shortTitle: 'French Culture & Odo Jailed',
    title: 'Aristocratic Chivalry, French-Latin Shift & Odo’s 1082 Arrest',
    specTag: 'KT 3.3 • Aristocracy & Odo', lessonIndex: 9, stageNum: 5,
    imageUrl: '/images/anglo_saxon_norman/l10_src_d_bayeux_feast_pevensey.jpg',
    imageCaption: 'Bayeux Tapestry Scene 43 showing Bishop Odo blessing a Norman aristocratic banquet.',
    catalyst: 'England’s new ruling aristocracy spoke Anglo-Norman French, wrote laws in Latin, and flaunted wealth—none more extravagantly than William’s half-brother Bishop Odo of Bayeux.',
    turningPoint: 'Forced by Lanfranc at Penenden Heath in 1076 to return stolen Canterbury manors, Odo went too far in 1082 by recruiting royal knights to march to Rome and buy the papacy.',
    impact: 'William arrested Odo personally as secular Earl of Kent rather than bishop, keeping even his richest kinsman jailed in Rouen until September 1087.',
    bridgeToNext: 'Across the countryside, royal deer reserves and the 1086 Domesday inquest pushed royal control deeper still.',
    keyAgents: ['Bishop Odo', 'William I', 'Archbishop Lanfranc'],
    vocabIdx: [5, 7],
  },
  // L11 (idx 10)
  {
    era: 'kt3', stream: 'feudal_government', date: 'c1079–1087', shortDate: 'c1079',
    shortTitle: 'New Forest & Forest Laws',
    title: 'Creation of the New Forest & Harsh Venison and Vert Laws',
    specTag: 'KT 3.2 • Royal Forest Laws', lessonIndex: 10, stageNum: 1,
    imageUrl: '/images/anglo_saxon_norman/l11_b1_new_forest_ancient_oak.jpg',
    imageCaption: 'Ancient oak and holly woodland in Hampshire’s New Forest royal hunting reserve.',
    catalyst: 'Obsessed with hunting red deer and wild boar, William extended special royal Forest jurisdiction over roughly eighteen per cent of royal demesne plus private woods.',
    turningPoint: 'Clearing roughly thirty Hampshire settlements around 1079 for the New Forest, William enforced Forest laws punishing stag poachers with blinding and fining felled trees or unclipped dogs.',
    impact: 'Forest fines and paid hunting permits enriched Winchester’s treasury and subordinated barons, yet earned bitter moral condemnation from rich and poor alike.',
    bridgeToNext: 'In 1085, a threatened Danish-Flemish invasion prompted Europe’s greatest medieval wealth survey.',
    keyAgents: ['William I', 'Royal Foresters', 'Hampshire Villagers'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt3', stream: 'feudal_government', date: 'Dec 1085–Aug 1086', shortDate: '1085–86',
    shortTitle: 'Domesday & Salisbury Oath',
    title: 'Compilation of Domesday Book & Direct Oath of Salisbury',
    specTag: 'KT 3.2 • Domesday Book (1086)', lessonIndex: 10, stageNum: 5,
    imageUrl: '/images/anglo_saxon_norman/l11_banner_great_domesday_book.jpg',
    imageCaption: 'Great Domesday Book entry recording 1066 and 1086 landholders, ploughs, and values.',
    catalyst: 'Alarmed after billeting thousands of mercenaries against King Knut IV of Denmark’s 1085 invasion threat, William ordered a nationwide survey at Gloucester at Christmas 1085.',
    turningPoint: 'Outsider commissioners toured seven circuits questioning mixed half-English, half-French hundred juries across 13,418 settlements before knights swore direct fealty at Salisbury on 1 August 1086.',
    impact: 'Nicknamed Domesday because its Latin title verdicts allowed zero appeal, the survey maximised geld taxes and reliefs while binding every sub-tenant warrior directly to William.',
    bridgeToNext: 'Yet inside William’s own family, bitter conflict with eldest son Robert Curthose split his empire in 1087.',
    keyAgents: ['William I', 'Knut IV of Denmark', 'Royal Commissioners'],
    vocabIdx: [3, 4, 7],
  },
  // L12 (idx 11)
  {
    era: 'kt3', stream: 'succession_conquest', date: '1077–Sept 1087', shortDate: '1077–87',
    shortTitle: 'Curthose Revolt & 1087 Split',
    title: 'Gerberoy Humiliation (1079), Mantes Injury & Split Succession (1087)',
    specTag: 'KT 3.4 • Robert & 1087 Death', lessonIndex: 11, stageNum: 3,
    imageUrl: '/images/anglo_saxon_norman/ki_robert_curthose_effigy.jpg',
    imageCaption: 'Painted medieval bog-oak effigy of Duke Robert Curthose in Gloucester Cathedral.',
    catalyst: 'Denied real castles or cash and mocked as Curthose, eldest son Robert rebelled after the 1077 L’Aigle brawl and unhorsed his own father at Gerberoy in January 1079.',
    turningPoint: 'Fatally injured on his saddle pommel burning Mantes, William died at Rouen on 9 September 1087 leaving ancestral Normandy to Robert, £5,000 to Henry, and England via Lanfranc to loyal William Rufus.',
    impact: 'Splitting Normandy from England created an acute feudal dilemma for cross-Channel barons who feared losing half their estates serving two rival brothers.',
    bridgeToNext: 'Freed reluctantly on William’s deathbed, Bishop Odo immediately plotted an Easter 1088 rebellion.',
    keyAgents: ['William I', 'Robert Curthose', 'William Rufus'],
    vocabIdx: [0, 1, 3],
  },
  {
    era: 'kt3', stream: 'succession_conquest', date: 'Spring–Summer 1088', shortDate: '1088',
    shortTitle: 'Rufus Defeats Odo in 1088',
    title: 'English Fyrd Alliance, Siege of Rochester & Exile of Bishop Odo',
    specTag: 'KT 3.4 • 1088 Rebellion Defeated', lessonIndex: 11, stageNum: 5,
    imageUrl: '/images/anglo_saxon_norman/l12_b4_rochester_castle_siege_site.jpg',
    imageCaption: 'Rochester Castle on the River Medway where Bishop Odo surrendered in summer 1088.',
    catalyst: 'Hoping to reunite England and Normandy under pliable Duke Robert, Bishop Odo rallied six of England’s ten richest barons at Easter 1088 and fortified Pevensey and Rochester.',
    turningPoint: 'Backed by Lanfranc and Winchester’s gold, William Rufus detached Roger de Montgomery, summoned 30,000 English fyrd troops with tax and Forest promises, and starved Odo out while Robert never sailed.',
    impact: 'Odo was stripped of Kent and banished forever amid jeering English horns, sealing a lasting royal alliance with Church and English subjects that secured Norman England.',
    bridgeToNext: '',
    keyAgents: ['William Rufus', 'Bishop Odo', 'Archbishop Lanfranc'],
    vocabIdx: [2, 5, 6],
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
      imageCaption: (blk && blk.caption) || lesson.banner.caption || m.imageCaption,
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
    courseTitle: 'Anglo-Saxon and Norman England, c1060–88',
    eyebrow: 'EDEXCEL GCSE OPTION B1 (PAPER 2B) • CHRONOLOGICAL & 4-STRAND THEMATIC TIMELINE • 24 MILESTONES',
    beatLabels: {
      catalyst: '1. Trigger / Cause',
      turningPoint: '2. Key Action / Turning Point',
      impact: '3. Consequence & Significance (Q4b/Q4c)',
      bridgeBadge: '🔗 Chronological Bridge',
    },
    streamFilters: [
      { id: 'succession_conquest', label: 'Succession, Battles & Conquest' },
      { id: 'resistance_control', label: 'Rebellions, Castles & Deterrence' },
      { id: 'feudal_government', label: 'Feudalism, Sheriffs, Forest & Domesday' },
      { id: 'church_culture', label: 'Church Reform, Aristocracy & Culture' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'KT 1',
        badge: 'KEY TOPIC 1',
        pillLabel: 'KT 1: Conquest (c1060–66)',
        title: 'Key Topic 1: Anglo-Saxon England and the Norman Conquest, 1060–66',
        color: '#92400e',
        accent: '#d97706',
        softBg: '#fffbeb',
        softBorder: '#fde68a',
      },
      {
        id: 'kt2',
        code: 'KT 2',
        badge: 'KEY TOPIC 2',
        pillLabel: 'KT 2: Securing Power (1066–75)',
        title: 'Key Topic 2: William I in Power — Securing the Kingdom, 1066–87',
        color: '#991b1b',
        accent: '#dc2626',
        softBg: '#fef2f2',
        softBorder: '#fecaca',
      },
      {
        id: 'kt3',
        code: 'KT 3',
        badge: 'KEY TOPIC 3',
        pillLabel: 'KT 3: Norman England (1066–88)',
        title: 'Key Topic 3: Norman England, 1066–88',
        color: '#1e3a8a',
        accent: '#2563eb',
        softBg: '#eff6ff',
        softBorder: '#bfdbfe',
      },
    ],
    milestones,
  };
}

// ============================================================================
// 2. CLASSROOM SPOTLIGHT STAGE ANSWERS (60 Stages, 0 (), Synced Hashes)
// ============================================================================
const STEM_FAMILIES = [
  [
    { badge: 'CAUSAL DRIVER', stem: 'Driven by ____________, ____________ acted to' },
    { badge: 'KEY MECHANISM', stem: 'Through ____________ and ____________, royal or noble power' },
    { badge: 'DIRECT IMPACT', stem: 'Consequently, ____________ shifted control toward' },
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
    { badge: 'ENFORCEMENT', stem: 'Backed by ____________, officials and lords enforced' },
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

      // Build 4 crisp `Term -> Shorthand cue` bullets grounded in block sentences (zero verbatim full-block dump, zero parens)
      const passage = [];
      const cueSources = [
        stripParens(wb.trigger || '').replace(/\.$/, ''),
        sentences[0] || '',
        sentences[1] || sentences[0] || '',
        stripParens(wb.connective || sentences[sentences.length - 1] || '').replace(/\.$/, ''),
      ];
      for (let i = 0; i < 4; i++) {
        const hint = stripParens(cueTerms[i])
          .split(/\s+/)
          .slice(0, 5)
          .join(' ');
        let cue = stripParens(cueSources[i] || '')
          .replace(/^\[\d+\.\d+\]\s*/, '')
          .trim();
        if (cue.length > 105) {
          const cut = cue.slice(0, 102);
          const sp = cut.lastIndexOf(' ');
          cue = (sp > 45 ? cut.slice(0, sp) : cut).replace(/[,;:]$/, '');
        }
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
          bullet: `${stripParens(nextWb.title)} → ${stripParens(nextWb.question)}`,
        });
      } else if (lIdx + 1 < unitData.lessons.length) {
        const nextL = unitData.lessons[lIdx + 1];
        context.push({
          hint: `Bridges to ${nextL.prefix}`,
          bullet: `${stripParens(nextL.prefix)} → ${stripParens(nextL.enquiry)}`,
        });
      } else {
        context.push({
          hint: 'Course Synthesis',
          bullet: 'Completes the transition from Anglo-Saxon kingdom in c1060 to consolidated Norman rule in 1088',
        });
      }

      if (prevWb) {
        context.push({
          hint: `Builds on Stage ${stageNum - 1}`,
          bullet: `Links back to ${stripParens(prevWb.title)} → trace how one turning point caused the next`,
        });
      } else {
        context.push({
          hint: `Paper 2 ${lesson.prefix} anchor`,
          bullet: `Anchor specific names and dates from ${stripParens(wb.date)} for full AO1 and AO2 marks`,
        });
      }

      const stems = STEM_FAMILIES[(lIdx * 2 + sIdx) % STEM_FAMILIES.length];
      const watchOut = stripParens(
        `Stay within ${wb.date} and tie ${cueTerms[0]} directly to the question without drifting into other Key Topics`,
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
  const clean = stripParens(String(s || '')).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return (sp > 18 ? cut.slice(0, sp) : cut).replace(/[,;:\-–—]+$/, '').trim();
}

function buildMindmapSidecar() {
  const ktLabels = {
    1: { label: 'KT1: 1060–66 Conquest', dateChip: 'c1060–66', side: 'left', color: '#92400e', search: 'Hastings' },
    2: { label: 'KT2: Securing Power', dateChip: '1066–87', side: 'right', color: '#991b1b', search: 'Castles' },
    3: { label: 'KT3: Norman England', dateChip: '1066–88', side: 'left', color: '#1e3a8a', search: 'Domesday Book' },
  };

  const ktChildren = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const meta = ktLabels[ktNum];
    const fullKtSpecDump = sec.topics
      .map((t) => `${t.title}: ${t.points.join('; ')}`)
      .join(' | ')
      .replace(/\(incl\.\s*/gi, '')
      .replace(/[()]/g, '');

    const subChildren = sec.topics.map((top, tIdx) => {
      const lessonIdx = (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const shortSubTitle = trunc(`${code} ${top.title}`, 38);
      const q2Chain = lesson.workbook_stages
        .slice(0, 3)
        .map((s) => trunc(s.title, 24))
        .join(' → ');

      // Split the 5 lesson stages across 2 Ring-3 clusters (Stages 1–2 and Stages 3–5) -> 2..3 Ring-4 nodes -> 2 Ring-5 twigs each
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
        gloss: `${top.title}: ${top.points.join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}`,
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
      gloss: `${sec.keyTopic} — ${fullKtSpecDump}`,
      children: subChildren,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v9-5ring-twigs',
    optionCode: '1HI0/B1',
    paperType: 'Paper 2B',
    paperLabel: 'Paper 2 · Booklet B (British Depth Study)',
    courseTitle: 'Anglo-Saxon and Norman England, c1060–88',
    examDateBoundary: 'c1060–1088',
    disclaimer:
      'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0/B1). Independent educational resource — not endorsed by Pearson.',
    contextBoundaryNote:
      'Earlier Viking rule under Cnut (1016–35) and post-1088 events such as Rufus’s death (1100) provide context only; Edexcel Option B1 strictly examines c1060–88.',
    root: {
      id: 'root',
      tier: 0,
      label: 'Anglo-Saxon & Norman, c1060–88',
      subLabel: 'Edexcel Option B1',
      dateChip: 'c1060–88',
      gloss:
        'Twenty-eight transformative years from Edward the Confessor’s Anglo-Saxon kingdom and the 1066 triple crisis to castles, the Harrying of the North, feudalism, Lanfranc’s Church, Domesday Book, and the 1088 rebellion.',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/anglo_saxon_norman.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: 'c1060–65',
      event: 'Anglo-Saxon Society, Royal Government & Rising Against Earl Tostig',
      significance:
        'Shires, hundreds, tithings, writs, geld tax, and burhs made England rich yet overshadowed by Godwin wealth until Northumbria’s October 1065 rising exiled Tostig.',
    },
    {
      year: 'Jan 1066',
      event: 'Death of Edward the Confessor & Four Rival Claimants to the Throne',
      significance:
        'Edward’s childless death on 5 January 1066 and Harold II’s Witan coronation on 6 January triggered rival claims from Edgar Aethling, Harald Hardrada, and Duke William.',
    },
    {
      year: '20 & 25 Sept 1066',
      event: 'Battles of Gate Fulford and Stamford Bridge in Yorkshire',
      significance:
        'Hardrada mauled Edwin and Morcar at Gate Fulford before Harold marched 185 miles to slay Hardrada and Tostig at Stamford Bridge—depleting housecarls as William landed.',
    },
    {
      year: '14 Oct–Dec 1066',
      event: 'Battle of Hastings, Scorched March on London & Berkhamsted Submission',
      significance:
        'Combined-arms tactics and feigned retreats broke Harold’s shield wall on Senlac Hill; burning a ring via Wallingford to Berkhamsted forced English leaders to submit before Christmas.',
    },
    {
      year: '1067–68',
      event: 'Welsh Marcher Earldoms & ~500 Motte-and-Bailey Castles',
      significance:
        'Compact tax-exempt Marcher earldoms at Chester, Shrewsbury, and Hereford guarded Wales while rapid earth-and-timber castles let mounted Norman garrisons dominate towns.',
    },
    {
      year: '1068–71',
      event: 'Anglo-Saxon Resistance: Exeter, Edwin & Morcar, York (1069) & Ely (1070–71)',
      significance:
        'Divided rebel aims and bribed Danish fleets allowed William to crush Gytha, Edwin and Morcar, Edgar Aethling’s 1069 York rising, and Hereward’s Fenland stand at Ely.',
    },
    {
      year: '1069–86',
      event: 'The Harrying of the North (1069–70) & Revolution in Landownership',
      significance:
        'Winter scorched earth left 60 per cent of Yorkshire waste in 1086 while forfeitures replaced over 4,000 Saxon thegns with ~190 conditional Norman tenants-in-chief.',
    },
    {
      year: '1075–76',
      event: 'The Revolt of the Earls (1075) & Execution of Earl Waltheof',
      significance:
        'Regent Lanfranc and loyal English fyrd under Bishop Wulfstan defeated Ralph de Gael and Roger de Breteuil before William returned; Saxon Waltheof was beheaded in May 1076.',
    },
    {
      year: '1070–86',
      event: 'Feudalism, Lanfranc’s Church Reforms, Forest Laws & Domesday Book',
      significance:
        'Homage, 5,000 knights, Norman baron-sheriffs, Romanesque cathedrals, Church courts, blinding Forest laws, and the 1086 Domesday Book + Salisbury Oath centralised royal rule.',
    },
    {
      year: '1077–88',
      event: 'Robert Curthose’s Revolt, 1087 Split Succession & Odo’s 1088 Defeat',
      significance:
        'After Robert unhorsed William at Gerberoy (1079), dying William split Normandy from England in September 1087; William Rufus rallied Lanfranc and the English fyrd to banish Odo in 1088.',
    },
  ];

  const fences = {
    1: {
      fence: 'c1060–Dec 1066',
      warn: 'Keep strictly inside c1060 to late 1066: post-coronation rebellions (1068–75), the Harrying of the North, and Domesday Book belong to KT2 and KT3.',
    },
    2: {
      fence: 'Dec 1066–1087',
      warn: 'Focus on establishing and securing royal power (Berkhamsted, Marcher earldoms, castles, 1068–71 risings, Harrying, land transfer, and 1075 revolt); 1088 belongs to KT3.4.',
    },
    3: {
      fence: '1066–1088',
      warn: 'Focus on Norman feudalism, Lanfranc’s Church reforms, government, sheriffs, Forest laws, Domesday Book (1086), aristocratic culture, and the 1087–88 succession.',
    },
  };

  const keyTopics = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const f = fences[ktNum];
    const subTopics = sec.topics.map((top, tIdx) => {
      const lessonIdx = (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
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
            `Specification focus: ${top.points.slice(0, Math.ceil(top.points.length / 2)).join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}.`,
          ],
          examLens: {
            lensType: 'Paper 2 British Depth',
            points: [
              {
                label: 'Q4(a) Two Features (4m)',
                text: `Identify two clear features of ${lesson.workbook_stages[0].title.toLowerCase()} supported by specific names, dates, and Anglo-Saxon/Norman terms.`,
              },
              {
                label: 'Q4(b) Explain Why (12m)',
                text: `Connect ${lesson.workbook_stages[0].title.toLowerCase()} directly to ${lesson.workbook_stages[1].title.toLowerCase()} using independent own knowledge beyond the two stimulus bullets.`,
              },
              {
                label: 'Q4(c) Verdict (16m)',
                text: `Weigh ${lesson.workbook_stages[0].title.toLowerCase()} against wider military, political, and economic factors across ${lesson.visual_story_sheet.datesBadge}.`,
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
            `${lesson.narrative_blocks[4].level_4} (${top.points.slice(Math.ceil(top.points.length / 2)).join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}).`,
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
        title: `${top.title}`,
        dateFence: lesson.visual_story_sheet.datesBadge,
        outsideFenceTrap: f.warn,
        linkedLessonIndices: [lessonIdx],
        anchors,
      };
    });

    return {
      id: `kt${ktNum}`,
      number: ktNum,
      title: sec.keyTopic,
      dateFence: f.fence,
      outsideFenceWarning: f.warn,
      subTopics,
    };
  });

  return {
    unitId: UNIT_ID,
    optionCode: '1HI0/B1',
    paperLabel: 'Paper 2 · Booklet B (British Depth Study)',
    courseTitle: 'Anglo-Saxon and Norman England, c1060–88',
    examDateBoundary: 'c1060–1088',
    disclaimer:
      'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0/B1). Independent educational resource — not endorsed by Pearson.',
    nonExaminedContextNote:
      'Events before c1060 (such as King Cnut’s reign) or after 1088 (such as William Rufus’s death in 1100) provide background context only.',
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
      curriculum_link: l.teacher_notes.curriculum_link,
      hinge_question: l.enquiry,
      hinge_guidance: l.narrative_blocks[4].level_4,
      misconceptions: l.teacher_notes.misconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality:
        idx === 6
          ? 'Approach the winter 1069–70 Harrying of the North with solemn historical dignity: foreground human suffering recorded by Orderic Vitalis and Evesham monks, and evaluate historical causes and consequences analytically without celebratory military framing or perpetrator roleplay.'
          : null,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'Pearson Edexcel GCSE (9–1) History Paper 2 Booklet B Option B1: Anglo-Saxon and Norman England, c1060–88 (1HI0/B1).',
      disciplinary_threads:
        'Key Features (Q4a: 4 marks, 2×2m), Causal Explanation (Q4b: 12 marks + independent own knowledge), and Substantiated Evaluative Judgement (Q4c: 16 marks, choice of i or ii, zero SPaG).',
      non_specialist_summary:
        'This British Depth Study traces twenty-eight pivotal years in which Europe’s wealthiest vernacular kingdom—governed through shires, hundreds, writs, mints, and the Witan—experienced the dramatic three-way crisis of 1066 and wholesale transformation under William the Conqueror. Emphasise the balance between shrewd institutional continuity (geld tax, shires, writs, silver pennies) and revolutionary Norman change (500 castles, 95% land transfer, conditional feudalism, Lanfranc’s Romanesque Church, blinding Forest laws, and the 1086 Domesday Book), culminating in English fyrd soldiers rallying behind William Rufus against rebel Norman barons in 1088.',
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
 * ARENA FOUR CORNERS: Anglo-Saxon and Norman England, c1060–88 (anglo_saxon_norman)
 * 12 Curated Evaluative Historical Debates across Key Topics 1–3 (1HI0/B1).
 */
export const ANGLO_SAXON_NORMAN_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

function buildArenaStandoffsJs() {
  const out = {};
  unitData.lessons.forEach((l, idx) => {
    const st = l.standoff;
    const isHarrying = idx === 6;
    out[l.id] = {
      title: st.prompt,
      subtitle: l.title,
      roleA: {
        name: isHarrying ? 'Historians Emphasising Strategic Denial' : st.leftSide.title,
        title: st.leftSide.points[0],
        objective: st.leftSide.points.join(' '),
        starter: isHarrying
          ? '&ldquo;Historians who analyse William’s winter campaign as calculated strategic warfare point out that...&rdquo;'
          : `&ldquo;The evidence supports ${st.leftSide.title} primarily because...&rdquo;`,
        keyTerms: l.vocab.slice(0, 4).map((v) => v.term),
      },
      roleB: {
        name: isHarrying ? 'Historians Emphasising Destructive Excess' : st.rightSide.title,
        title: st.rightSide.points[0],
        objective: st.rightSide.points.join(' '),
        starter: isHarrying
          ? '&ldquo;Conversely, historians and contemporary chroniclers like Orderic Vitalis condemn its destructive excess because...&rdquo;'
          : `&ldquo;On the contrary, ${st.rightSide.title} is more convincing because...&rdquo;`,
        keyTerms: l.vocab.slice(4, 8).map((v) => v.term),
      },
    };
  });
  return `/**
 * ARENA STANDOFFS: Anglo-Saxon and Norman England, c1060–88 (anglo_saxon_norman)
 * Strict Pedagogical Ethics Standard: L7 (Harrying of the North) uses a solemn
 * Historiographical Evaluation Duel — pupils NEVER roleplay perpetrators defending atrocities.
 */
export const ANGLO_SAXON_NORMAN_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 12 Unseen Paper 2 Option B1 Questions (zero overlap with lesson.exam_practice or workbooks)
const EXTRA_BANK_ITEMS = [
  {
    lesson: 'lesson_1',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of Anglo-Saxon local law enforcement in c1060.',
    stimulus: [],
    f1: 'One feature of Anglo-Saxon law enforcement was collective community policing through tithings and the hue and cry. Every free male aged twelve or over belonged to a ten-man tithing bound for one another’s behaviour, and when a crime occurred the whole village had to raise the hue and cry to pursue the suspect.',
    f2: 'A second feature was blood-price compensation called wergild alongside religious trial by ordeal. Rather than relying on family blood-feuds, hundred courts enforced fixed cash wergild payments set by social rank—such as 1,200 shillings for a thegn and 200 shillings for a ceorl—or tested guilt before God using hot iron or blessed water.',
  },
  {
    lesson: 'lesson_2',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of Harold Godwinson’s embassy to Normandy in 1064.',
    stimulus: [],
    f1: 'One feature of the 1064 embassy was Harold’s capture in Ponthieu and military service alongside Duke William. Blown ashore by Channel storms and imprisoned by Count Guy of Ponthieu, Harold was rescued by Duke William and campaigned with him in Brittany, receiving Norman arms and armour.',
    f2: 'A second feature was Harold’s solemn public oath sworn over sacred Christian relics. As depicted on the Bayeux Tapestry, Harold placed his hands on two reliquary altars and swore to support William’s claim to the English throne after Edward’s death—giving William a powerful propaganda weapon in 1066.',
  },
  {
    lesson: 'lesson_3',
    qCode: '4(c)', type: '16-Mark Evaluative Essay', marks: 16, targetMins: 24,
    questionText: '‘Duke William’s preparations and papal backing were the main reason why he was in such a strong position when he landed at Pevensey on 28 September 1066.’ How far do you agree? Explain your answer.',
    stimulus: ['Pope Alexander II’s papal banner', 'The Battle of Stamford Bridge (25 September 1066)'],
    l1: 'I agree that William’s preparations and the Pope’s banner made him very strong because he built 700 ships and brought horses and castle kits. However, he was also lucky that Harold had to march 185 miles north to fight Harald Hardrada at Stamford Bridge and disband his southern fyrd.',
    l2: 'William’s meticulous preparations and papal diplomacy gave him a formidable invasion force. Securing Pope Alexander II’s consecrated papal banner turned the campaign into a holy enterprise that recruited knights from Brittany and Flanders, while building 700 transport ships and pre-cut castle kits let him land 2,000 warhorses cleanly at Pevensey. However, Harald Hardrada’s northern invasion at Gate Fulford and Stamford Bridge on 20–25 September was equally vital because it pulled Harold 250 miles north and mauled English housecarls just as Channel winds shifted south.',
    l4: '<p>Duke William’s logistical mastery and papal diplomacy created an army capable of conquering England, yet the decisive reason he landed unopposed at Pevensey in such a commanding position on 28 September 1066 was the timing of Harald Hardrada’s northern invasion and the exhaustion of Harold’s coastal defences.</p><p>First, William’s own preparations and papal backing built a cohesive combined-arms expeditionary force. By sending Lanfranc and diplomats to Rome to condemn Harold’s broken 1064 oath and pluralist Archbishop Stigand, William won Pope Alexander II’s papal banner—attracting mercenary knights across northern France. Constructing roughly 700 ships able to ferry 2,000 warhorses and pre-cut timber castle kits meant William fortified Pevensey and Hastings within hours of landing.</p><p>Second, however, those ships would have faced a formidable English fleet and select fyrd had provisions not forced King Harold to stand down his southern defences on 8 September. Adverse northerly winds across August unintentionally saved William from crossing while Harold guarded the Isle of Wight and Sussex.</p><p>Finally, the Battles of Gate Fulford (20 September) and Stamford Bridge (25 September) transformed the strategic map. Hardrada’s landing forced Harold to march 185 miles north in five days; although Harold slew Hardrada and Tostig, fierce combat depleted irreplaceable housecarls, crippled Edwin and Morcar’s northern levies, and left the King 250 miles away in York when winds turned on 27 September. Overall, William’s planning forged the sword, yet northern attrition and Channel timing opened England’s unguarded door.</p>',
  },
  {
    lesson: 'lesson_4',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why England’s surviving leaders submitted to Duke William by December 1066 after the Battle of Hastings.',
    stimulus: ['William’s march via Dover, Winchester, and Wallingford', 'Weaknesses of English leadership in London'],
    l1: 'English leaders gave in at Berkhamsted because William burned lots of farms around London and took the royal money at Winchester. Also, King Harold and his brothers were dead and Edgar Aethling was only a young boy.',
    l2: 'First, William’s destructive circuit via Dover, Canterbury, Winchester, and Wallingford cut London off from supplies and cash. Securing the Dover-to-Channel lifeline and seizing the royal treasury at Winchester starved London’s defenders while scorched-earth burning broke noble morale. Second, surviving English leadership inside London was deeply divided because King Harold, Gyrth, and Leofwine had all perished at Hastings, leaving untried teenager Edgar Aethling unable to command wavering Earls Edwin and Morcar.',
    l4: '<p>First, William’s calculated scorched-earth encirclement during the March on London strangled the capital without risking a costly street battle. After securing Channel ports at Romney and Dover and receiving Canterbury’s submission, William seized England’s royal treasury at Winchester from Queen Edith. Crossing the Thames west at Wallingford—where Archbishop Stigand submitted—and burning a wide ring of shires north to Berkhamsted cut London off from reinforcement and threatened every noble’s estates.</p><p>Second, catastrophic English command losses on 14 October left anti-Norman resistance without a credible military general. Because King Harold and both adult brothers Gyrth and Leofwine had fallen beneath their banners alongside core housecarls, the Witan in London could rally only behind fourteen-year-old Edgar Aethling, who lacked wealth, battlefield experience, or personal retinues, while Earls Edwin and Morcar hesitated to risk fresh losses.</p><p>Finally, religious anxiety and William’s offer of lawful kingship encouraged pragmatic accommodation. Fighting an invader carrying Pope Alexander II’s consecrated banner who had just defeated Harold in battle looked to medieval churchmen like Archbishop Ealdred as resisting God’s judgement; when William promised gracious lordship at Berkhamsted, submission offered safer continuity than ruin.</p>',
  },
  {
    lesson: 'lesson_5',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of Norman motte-and-bailey castles built after 1066.',
    stimulus: [],
    f1: 'One feature was the elevated earthwork motte crowned by a timber keep and palisade. Conscripted local villagers dug a deep ditch and piled soil into a steep five-to-ten-metre mound accessed across a removable wooden bridge, giving defenders a fire-resistant last-stand tower.',
    f2: 'A second feature was the enclosed lower bailey courtyard sheltering a mobile mounted garrison. Surrounded by a timber palisade and ditch, the bailey held stables, smithies, wells, and barracks from which twenty to thirty knights could ride out twenty miles to police surrounding shires.',
  },
  {
    lesson: 'lesson_6',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why Anglo-Saxon rebellions broke out repeatedly against William I between 1068 and 1071.',
    stimulus: ['Heavy geld taxation and regents’ rule', 'Loss of land and power by Anglo-Saxon nobles'],
    l1: 'Anglo-Saxons kept rebelling between 1068 and 1071 because William made them pay huge geld taxes and Bishop Odo and FitzOsbern bullied people while building castles. Also, English earls and thegns like Edwin, Morcar, and Hereward were angry about losing their lands.',
    l2: 'First, heavy geld taxation and harsh rule by Regents Odo of Bayeux and William FitzOsbern in 1067 provoked widespread popular anger. Exeter defied William in early 1068 over fealty and taxes, while unpaid castle labour and looting garrisons—such as Robert Cumin’s 700 troops in Durham in January 1069—sparked violent uprisings. Second, steady loss of land and status drove English nobles into revolt: Edwin and Morcar saw Mercia trimmed and Edwin’s royal marriage blocked in 1068, while dispossessed Lincolnshire thegn Hereward the Wake returned in 1070 to find his Bourne estates seized.',
    l4: '<p>First, harsh geld taxes, urban house demolitions for castles, and abusive garrisons alienated townsfolk and peasants across conquered regions. During William’s 1067 absence in Normandy, Regents Bishop Odo and William FitzOsbern ignored complaints against plundering soldiers while forcing unpaid castle-digging. Resentment of heavy geld demands drove Countess Gytha and Exeter into defiance in early 1068, while Flemish-Norman Earl Robert Cumin’s looting in Durham in January 1069 provoked townsfolk to burn his force alive.</p><p>Second, broken promises and steady erosion of native noble power pushed surviving Anglo-Saxon earls and thegns from submission into rebellion. Kept as hostages in 1067, Earls Edwin and Morcar returned to find western Mercia carved into Marcher earldoms, northern Northumbria sold to Gospatric, and Edwin’s promised marriage to William’s daughter withheld (1068). By 1070, wholesale forfeiture of family estates—coupled with Norman Abbot Turold’s appointment at Peterborough—drove Lincolnshire thegn Hereward the Wake to lead guerrilla defiance on Ely.</p><p>Finally, the survival of royal claimant Edgar Aethling and foreign encouragement from Scotland and Denmark repeatedly revived hopes of overthrowing Norman rule. Sheltered by King Malcolm III in Scotland and reinforced in September 1069 by King Sweyn Estrithson’s 240 Danish warships on the Humber, northern rebels gained the dynastic figurehead and naval muscle needed to storm York.</p>',
  },
  {
    lesson: 'lesson_7',
    qCode: '4(c)', type: '16-Mark Evaluative Essay', marks: 16, targetMins: 24,
    questionText: '‘The Harrying of the North (1069–70) was the most important way in which William I secured long-term control over England.’ How far do you agree? Explain your answer.',
    stimulus: ['Devastation of Yorkshire', 'Changes in landownership (1066–87)'],
    l1: 'I agree that the Harrying of the North helped William keep control because burning Yorkshire’s food and farms stopped Vikings and northern rebels ever attacking York again. However, taking land away from 4,000 English thegns and building 500 castles across the whole country mattered even more.',
    l2: 'The Harrying of the North permanently eliminated William’s deadliest regional threat. By burning crops, livestock, tools, and seed-corn between the Humber and Tees in winter 1069–70, William starved tens of thousands and left 60% of Yorkshire uncultivated waste in 1086, denying future Danish fleets or Edgar Aethling a northern supply base. However, nationwide changes in landownership mattered across every shire: dispossessing over 4,000 Saxon thegns left under 5% of land in English hands by 1086, transferring estates to ~190 loyal Norman tenants-in-chief.',
    l4: '<p>While the Harrying of the North (1069–70) decisively neutralised Anglo-Danish separatism in Yorkshire, nationwide changes in landownership—backed by castles and sacred royal legitimacy—proved far more important in securing long-term control across England as a whole down to 1087.</p><p>First, the winter 1069–70 Harrying permanently broke the military capacity of England’s most rebellious province. Following the slaughter of 3,000 Normans at York, William’s mobile detachments systematically burned barns, ploughs, herds, and spring seed-corn from Humber to Tees. Causing mass winter famine and leaving roughly sixty per cent of Yorkshire recorded as tax-less waste (wasta) in 1086, scorched earth ensured future Danish fleets—such as Cnut’s in 1075—could never establish a northern base while terrifying other shires.</p><p>Second, however, terror in one region could not police an entire kingdom; transferring ninety-five per cent of English land from over 4,000 Anglo-Saxon thegns to roughly 190 conditional Norman tenants-in-chief removed the economic foundation of English resistance everywhere. Grouping manors into compact castleries around ~500 castles while binding barons through feudal reliefs and threat of forfeiture gave William loyal military commanders in every county.</p><p>Finally, William sustained obedience across twenty-one years by pairing military might with lawful Anglo-Saxon royal legitimacy and Lanfranc’s Church reforms: staging three annual crown-wearings at Winchester, Westminster, and Gloucester, re-minting uniform silver coins, and issuing royal writs convinced English communities by 1075 to back royal peace against rebel earls. Overall, the Harrying solved the acute 1069 northern crisis, whereas the revolution in landownership and castles locked Norman control permanently across every shire.</p>',
  },
  {
    lesson: 'lesson_8',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why Earls Ralph de Gael, Roger de Breteuil, and Waltheof plotted the Revolt of the Earls in 1075.',
    stimulus: ['Loss of land, wealth, and authority', 'William’s absence in Normandy'],
    l1: 'The three earls plotted in 1075 because Ralph and Roger were angry that William gave them smaller lands than their fathers and let sheriffs boss their courts around. They also thought they had a great chance while William was away in Normandy and hoped Denmark would send 200 ships.',
    l2: 'First, second-generation grievances over shrunken estates and royal sheriffs angered both Norman earls. Roger de Breteuil inherited less land than his famous father William FitzOsbern and resented royal sheriffs interfering in Herefordshire, while Ralph de Gael inherited a trimmed East Anglian earldom and defied William’s ban on marrying Roger’s sister Emma at Exning. Second, William’s prolonged absence in Normandy since 1073 tempted the plotters to strike, believing Waltheof’s Anglo-Saxon name and Prince Cnut’s 200 promised Danish warships would overwhelm Regent Lanfranc.',
    l4: '<p>First, acute resentment over shrinking second-generation earldoms and expanding royal centralisation drove young Anglo-Norman magnates into treason. Once the 1068–71 English rebellions ended, William deliberately curbed border autonomy: Roger de Breteuil inherited a smaller Hereford earldom after his father William FitzOsbern’s death in 1071 and fumed as royal sheriffs intruded into his Marcher courts, while Anglo-Breton Ralph de Gael received reduced East Anglian estates and resented William forbidding his marriage alliance with Roger’s sister Emma.</p><p>Second, dynastic vulnerability and temptation drew in England’s last surviving Anglo-Saxon earl, Waltheof of Northumbria. At the unauthorised Exning wedding feast, Ralph and Roger offered Waltheof a third of England as king or autonomous ruler; needed by the Normans for his prestigious English name and northern links, hesitant Waltheof initially agreed before losing nerve.</p><p>Finally, favourable external timing convinced the conspirators that William was vulnerable in spring 1075. With William tied down across the Channel in Normandy facing hostile Breton and French neighbours—where Ralph held Breton castles—and King Sweyn’s son Prince Cnut promising an invasion fleet of 200 Danish warships, the plotters miscalculated that English subjects would rise alongside foreign allies.</p>',
  },
  {
    lesson: 'lesson_9',
    qCode: '4(c)', type: '16-Mark Evaluative Essay', marks: 16, targetMins: 24,
    questionText: '‘Norman government under William I owed more to Anglo-Saxon continuity than to Norman change.’ How far do you agree? Explain your answer.',
    stimulus: ['The geld tax, royal writs, and shire courts', 'The feudal system and the office of sheriff'],
    l1: 'Norman government kept lots of clever Anglo-Saxon ideas like forty shires, hundred courts, tithings, royal writs, silver pennies, and the geld tax. However, I disagree overall because William changed the whole top of government using feudalism, 20% royal demesne, Latin writs, and tough Norman sheriffs.',
    l2: 'At local and tax levels, William shrewdly preserved Anglo-Saxon machinery. Forty shires, monthly hundred courts, ten-man tithings, and the hue and cry policed villages unchanged, while William retained England’s unique hide-based geld tax, uniform royal silver mints (striking PAXS pennies), and fast royal writs. Yet fundamental Norman changes transformed who held power and how land worked: conditional feudal landholding bound ~190 tenants-in-chief and 5,000 knights, giant earldoms gave way to a 20% royal demesne, and ambitious Norman baron-sheriffs like Picot and Urse ruled counties unchecked.',
    l4: '<p>Although William I sensibly preserved late Anglo-Saxon England’s unrivalled tax, coinage, and local policing machinery, Norman government overall owed more to transformative change because William rewired every kept institution to serve conditional feudalism and unprecedented royal centralisation.</p><p>First, strong administrative continuity endured across taxation, currency, and village law. Recognising that Edward the Confessor’s state outperformed Normandy in revenue collection, William kept England’s forty shires, hundred courts, ten-man tithings, and the hue and cry intact. Crucially, he retained the royal writ chancery, uniform silver mints (re-striking high-purity PAXS pennies), and the nationwide geld land tax—levying it more heavily and frequently than pre-1066 kings.</p><p>Second, however, feudal landholding and royal centralisation revolutionised the structure of power at the top. Whereas over-mighty earldoms like Godwin Wessex had constrained Edward, William abolished or shrank great earldoms, doubled Crown land to a twenty per cent royal demesne across almost every shire, and replaced permanent Saxon bookland with conditional fiefs owing ~5,000 knights, reliefs, and homage—sealed by direct sub-tenant oaths at Salisbury in 1086.</p><p>Finally, personnel, language, and legal additions altered how kept institutions actually operated on the ground. Replacing English shire reeves by c1071 with castle-holding Norman barons turned the office of sheriff into an unchecked county boss farming taxes for profit, while writs switched from Old English to Latin, separate Church courts left hundred courts, and trial by combat plus the 46-mark murdrum fine protected the French elite. Overall, Saxon pipes remained in place, yet Norman feudal centralisation completely transformed the pressure and purpose running through them.</p>',
  },
  {
    lesson: 'lesson_10',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of Bishop Odo of Bayeux’s career in Norman England before 1087.',
    stimulus: [],
    f1: 'One feature was Odo’s immense wealth and vice-regal power as William’s maternal half-brother. Rewarded with the strategic Earldom of Kent and estates across twenty-two shires worth over £3,000 a year—second only to the King—Odo served as co-regent in 1067, helped crush the 1075 revolt, and commissioned the Bayeux Tapestry.',
    f2: 'A second feature was his ruthless land-grabbing and dramatic royal arrest in 1082. Forced by Archbishop Lanfranc at the 1076 Trial of Penenden Heath to return twenty-five stolen Canterbury manors, Odo was personally arrested by William in 1082 as secular ‘Earl of Kent’ for illegally recruiting royal knights toward Rome.',
  },
  {
    lesson: 'lesson_11',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of how the Domesday survey was compiled in 1086.',
    stimulus: [],
    f1: 'One feature was the division of England south of the River Tees into seven regional circuits audited by outsider commissioners. Each team of four bishops and barons held zero personal land inside their assigned circuit, asking every manor’s holder, hides, ploughs, and value across 1066, grant date, and 1086.',
    f2: 'A second feature was public verification on oath before mixed Anglo-Saxon and French hundred juries. Inside each hundred court, the sheriff, parish priest, reeve, three Frenchmen, and three English villagers cross-checked barons’ claims openly before one master scribe compiled Great Domesday in Latin.',
  },
  {
    lesson: 'lesson_12',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why there was a disputed succession and baronial rebellion after William I’s death in 1087–88.',
    stimulus: ['Division of Normandy and England', 'Bishop Odo of Bayeux'],
    l1: 'There was a big rebellion in 1088 because dying William split his lands—giving Normandy to eldest son Robert Curthose and England to second son William Rufus—which upset rich barons owning land in both places. Also, newly freed Bishop Odo hated Lanfranc and stirred up six top barons to put weak Robert on the throne.',
    l2: 'First, William’s September 1087 deathbed decision to split ancestral Normandy (under Robert Curthose) from conquered England (under William Rufus) created an impossible loyalty dilemma for cross-Channel barons. Six of England’s ten wealthiest magnates owned estates on both sides of the Channel and feared forfeiting half their lands if the rival brothers fought—preferring easy-going Robert over stern Rufus. Second, releasing ambitious Bishop Odo of Bayeux from Rouen prison gave discontented barons a ruthless organiser who fortified Pevensey and Rochester in Easter 1088 to reclaim his lost power from Lanfranc.',
    l4: '<p>First, years of poisonous father-son conflict prevented a single clean inheritance when William I died at Rouen on 9 September 1087. Because eldest son Robert Curthose had rebelled across 1077–80, unhorsed his father at Gerberoy (1079), and stood in fresh revolt with King Philip I in 1087, dying William reluctantly left ancestral Normandy to Robert by custom while sending loyal favourite William Rufus with a letter to Archbishop Lanfranc to claim conquered England.</p><p>Second, separating England from Normandy created an acute structural dilemma for England’s greatest feudal tenants-in-chief. Magnates such as Robert of Mortain, Roger de Montgomery, and Geoffrey of Coutances held vast honours on BOTH sides of the Channel; as Orderic Vitalis noted, serving two hostile brothers risked losing one half of their fortune. Uniting both realms under spendthrift, pliable Duke Robert promised barons far greater freedom than energetic Rufus.</p><p>Finally, William’s reluctant deathbed release of his half-brother Bishop Odo of Bayeux supplied the spark and leadership for Easter 1088. Restored to the Earldom of Kent yet bitterly resentful that Regent Lanfranc eclipsed him at Rufus’s court, Odo organised six of England’s ten richest barons and fortified coastal Pevensey and Rochester Castle to welcome Robert’s expected Norman fleet.</p>',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  for (const item of EXTRA_BANK_ITEMS) {
    if (item.marks === 4) {
      const full = `${item.f1}<br><br>${item.f2}`;
      lessonsObj[item.lesson] = [
        {
          id: `asn_${item.lesson}_extra_q4a`,
          mockId: 'asn_b1_practice',
          qCode: item.qCode,
          mockTitle: 'Edexcel-Style Option B1 Practice Station',
          paperCode: 'Option B1 (1HI0/B1)',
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
              verdict: '4/4 marks — Two distinct features, each developed with precise B1 historical detail.',
            },
          },
          pdfUrl: '/pdfs/anglo_saxon_norman_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/anglo_saxon_norman_mastery_pack_FULL.pdf',
        },
      ];
    } else if (item.marks === 12) {
      lessonsObj[item.lesson] = [
        {
          id: `asn_${item.lesson}_extra_q4b`,
          mockId: 'asn_b1_practice',
          qCode: item.qCode,
          mockTitle: 'Edexcel-Style Option B1 Practice Station',
          paperCode: 'Option B1 (1HI0/B1)',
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
              verdict: 'Level 1 (3/12) — Valid general points; add precise B1 evidence and causal ("this meant that...") links.',
            },
            tier_6m: {
              title: '6/12 Stimulus-Bound',
              score: '6 / 12 Marks',
              level: 'Level 2 (Stimulus Cap)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 2 (6/12) — Sound detail on both stimulus bullets; also note stimulus-only answers are capped at 8/12 without a third independent factor.',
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
          pdfUrl: '/pdfs/anglo_saxon_norman_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/anglo_saxon_norman_mastery_pack_FULL.pdf',
        },
      ];
    } else {
      lessonsObj[item.lesson] = [
        {
          id: `asn_${item.lesson}_extra_q4c`,
          mockId: 'asn_b1_practice',
          qCode: item.qCode,
          mockTitle: 'Edexcel-Style Option B1 Practice Station',
          paperCode: 'Option B1 (1HI0/B1)',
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
              verdict: 'Level 1 (4/16) — Recognises both sides in everyday language; add precise B1 evidence and judgement criteria.',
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
              verdict: 'Level 4 (16/16) — Sustained criteria-based thesis weighing the stated factor against two counter-factors (0 SPaG on B1).',
            },
          },
          pdfUrl: '/pdfs/anglo_saxon_norman_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/anglo_saxon_norman_mastery_pack_FULL.pdf',
        },
      ];
    }
  }

  return `/**
 * Paper 2 Option B1 (1HI0/B1): Anglo-Saxon and Norman England, c1060–88
 * Unseen Additional Practice Question Bank across Lessons 1–12.
 *
 * Strictly calibrated to:
 *  - Paper 2 Booklet B British Depth Tariffs: Q4(a) 4m, Q4(b) 12m, Q4(c) 16m (0 SPaG)
 *  - Zero question duplication with data/anglo_saxon_norman.json or Printed Pupil Workbooks
 *  - Full 3-level model_tiers across extended essays
 */
export const MOCK_BANK_ANGLO_SAXON_NORMAN = ${JSON.stringify({ anglo_saxon_norman: lessonsObj }, null, 2)};\n`;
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
    `✅ Built all B1 sidecars & engine banks: ${tl.milestones.length} timeline milestones, 60 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
