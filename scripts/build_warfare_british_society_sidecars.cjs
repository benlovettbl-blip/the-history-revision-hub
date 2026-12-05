/**
 * Deterministic Sidecar & Engine Bank Compiler for `warfare_british_society` (Paper 1 Option 12: 1HI0/12)
 *
 * Writes ONLY `warfare_british_society`-scoped files:
 *  1. data/timelines/warfare_british_society.json (+ public/data/timelines/...)
 *  2. data/stage_answers/warfare_british_society.json (+ public/data/stage_answers/...)
 *  3. data/mindmaps/warfare_british_society.json (+ public/data/mindmaps/...)
 *  4. data/spec_trees/warfare_british_society.json (+ public/data/spec_trees/...)
 *  5. data/glossary/warfare_british_society.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/warfare_british_society.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/warfare_british_society.js
 *  8. src/engine/arena_standoffs/warfare_british_society.js
 *  9. src/engine/mock_exam_bank_warfare_british_society.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'warfare_british_society';

const unitData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'),
);
const specData = JSON.parse(
  fs.readFileSync(
    path.join(ROOT, 'public', 'data', 'specifications', 'paper1_12_warfare_british_society.json'),
    'utf8',
  ),
);

function sanitizeReadabilityWords(s) {
  return String(s || '')
    .replace(/\borganized\b/gi, 'organised')
    .replace(/\borganization\b/gi, 'organisation')
    .replace(/\bmobilized\b/gi, 'mobilised')
    .replace(/\bmobilization\b/gi, 'mobilisation')
    .replace(/\bmechanized\b/gi, 'mechanised')
    .replace(/\bstandardize\b/gi, 'standardise')
    .replace(/\bstandardized\b/gi, 'standardised')
    .replace(/\bprecedents?\b/gi, 'examples')
    .replace(/\benclaves?\b/gi, 'districts')
    .replace(/\bubiquitous\b/gi, 'widespread')
    .replace(/\bmetropolitan\b/gi, 'London');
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
  return sanitizeReadabilityWords(str)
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
// 1. LIVING TIMELINE (30 Curated Milestones across 5 Eras & 5 Thematic Streams)
// ============================================================================
const ERA_MAPS = {
  kt1: {
    url: '/images/warfare_british_society/atlas/wb_atlas_era_1_2_medieval_early_modern.svg',
    caption: 'Reference Map: Medieval & Early Modern British Battlefields — Falkirk (1298), Agincourt (1415) & Naseby (1645).',
  },
  kt2: {
    url: '/images/warfare_british_society/atlas/wb_atlas_era_1_2_medieval_early_modern.svg',
    caption: 'Reference Map: Medieval & Early Modern British Battlefields — Falkirk (1298), Agincourt (1415) & Naseby (1645).',
  },
  kt3: {
    url: '/images/warfare_british_society/atlas/wb_atlas_era_3_industrial_1700_1900.svg',
    caption: 'Reference Map: Britain, Continental Waterloo (1815) & Crimean Balaclava Supply Lines (c1700–c1900).',
  },
  kt4: {
    url: '/images/warfare_british_society/atlas/wb_atlas_era_4_modern_1900_present.svg',
    caption: 'Reference Map: Modern British Warfare — Somme (1916), Cold War, Falklands & Iraq (2003).',
  },
  kt5: {
    url: '/images/warfare_british_society/atlas/wb_atlas_era_5_london_ww2_1939_45.svg',
    caption: 'Reference Map: Historic Environment — London Boroughs, Docks, Shelters & Bomb Sites (1939–45).',
  },
};

const RAW_MILESTONES = [
  // KT1: Medieval Warfare (6 milestones)
  {
    era: 'kt1', stream: 'recruitment_army', date: 'c1250–1285', shortDate: 'c1250–85',
    shortTitle: 'Feudal Levy & Assize of Arms',
    title: 'Feudal Knight Service, Scutage & the 1285 Statute of Winchester',
    specTag: 'KT 1.1 & 1.2 • Recruitment', lessonIndex: 1, stageNum: 1,
    catalyst: 'Kings needed larger, more reliable field armies for Welsh and Scottish wars than the 40-day feudal knight service could supply.',
    turningPoint: 'The Assize of Arms and Edward I’s 1285 Statute of Winchester required free men to keep weapons by wealth and serve in shire Arrays.',
    impact: 'Created paid infantry arrays alongside mounted knights who increasingly paid scutage instead of fighting in person.',
    bridgeToNext: 'On the battlefield, English commanders combined infantry longbows with disciplined schiltrons and cavalry.',
    keyAgents: ['Edward I', 'Feudal Tenants', 'Commissioners of Array'], vocabIdx: [0, 1],
  },
  {
    era: 'kt1', stream: 'weaponry_tactics', date: '22 July 1298', shortDate: '1298',
    shortTitle: 'Battle of Falkirk',
    title: 'Edward I’s Longbowmen Break Wallace’s Schiltrons at Falkirk',
    specTag: 'KT 1.3 • Case Study: Falkirk', lessonIndex: 2, stageNum: 3,
    catalyst: 'After defeat at Stirling Bridge (1297), Edward I marched north to crush William Wallace’s Scottish spear schiltrons.',
    turningPoint: 'Impulsive English cavalry charges failed against dense hedges of 12-foot spears until Edward brought up his Welsh longbowmen to shatter the static rings.',
    impact: 'Demonstrated the devastating power of massed archery combined with heavy cavalry against unshielded infantry.',
    bridgeToNext: 'Over the next century, plate armour evolved while gunpowder cannon began to appear at sieges.',
    keyAgents: ['Edward I', 'William Wallace', 'Welsh Longbowmen'], vocabIdx: [0, 2],
  },
  {
    era: 'kt1', stream: 'weaponry_tactics', date: '1337–1453', shortDate: '1337–1453',
    shortTitle: 'Longbow Dominance & Gunpowder',
    title: 'Yew Longbows, Steel Plate Armour & Early Siege Cannon',
    specTag: 'KT 1.1 • Weapons & Decline of Knight', lessonIndex: 0, stageNum: 3,
    catalyst: 'Long campaigns in France demanded cheap missile troops who could pierce chainmail from 250 yards at high rates of fire.',
    turningPoint: 'Yeomen firing yew longbows forced knights into costly full steel plate, while Kings invested in iron bombards for castle sieges.',
    impact: 'Dismounted men-at-arms fighting alongside ranked archers replaced lone cavalry charges as the decisive English tactic.',
    bridgeToNext: 'Mercenary indentures and purveyance funded and supplied these long expeditions.',
    keyAgents: ['English Archers', 'Men-at-Arms', 'Royal Ordnance'], vocabIdx: [1, 3],
  },
  {
    era: 'kt1', stream: 'civilian_impact', date: 'c1340–1450', shortDate: '1340–1450',
    shortTitle: 'Purveyance & Coastal Raids',
    title: 'Purveyance, War Taxation & French Raids on South Coast Towns',
    specTag: 'KT 1.2 • Civilian Experience', lessonIndex: 1, stageNum: 4,
    catalyst: 'Feeding and shipping armies to France and Scotland required huge quantities of grain, salted meat, and coin.',
    turningPoint: 'Royal purveyors seized food at fixed low prices while Parliament levied regular subsidies and French galleys burned Rye and Winchelsea.',
    impact: 'Ordinary farmers and townspeople bore mounting financial strain and coastal terror even without national conscription.',
    bridgeToNext: 'In October 1415, purveyance supplied Henry V’s battered force marching toward Calais.',
    keyAgents: ['Royal Purveyors', 'County Taxpayers', 'Coastal Townsmen'], vocabIdx: [2, 3],
  },
  {
    era: 'kt1', stream: 'weaponry_tactics', date: '25 Oct 1415', shortDate: '1415',
    shortTitle: 'Battle of Agincourt',
    title: 'Henry V’s Archers, Wooden Stakes & Mud Crush French Cavalry at Agincourt',
    specTag: 'KT 1.4 • Case Study: Agincourt', lessonIndex: 3, stageNum: 3,
    catalyst: 'Trapped with dysentery-hit troops between two woodland hedges after capturing Harfleur, Henry V stood his ground at Agincourt.',
    turningPoint: 'Outnumbered heavily, 5,000 English archers hammered sharpened stakes into ploughed mud, funnelled French knights, and battered them in hand-to-hand mêlée.',
    impact: 'Up to 6,000 French nobles fell against a few hundred English losses, cementing the fame of the medieval longbow.',
    bridgeToNext: 'Within forty years, improved French field artillery ended English longbow supremacy at Castillon (1453).',
    keyAgents: ['Henry V', 'Duke of York', 'Constable d’Albret'], vocabIdx: [0, 3],
  },
  {
    era: 'kt1', stream: 'transport_reporting', date: 'c1450–1500', shortDate: '1450–1500',
    shortTitle: 'Decline of the Mounted Knight',
    title: 'Royal Artillery & End of Castle Dominance by c1500',
    specTag: 'KT 1.1 • Shift to Early Modern', lessonIndex: 0, stageNum: 5,
    catalyst: 'Cast-bronze trunnioned cannon mounted on wheeled carriages made high vertical stone curtain walls obsolete.',
    turningPoint: 'Kings monopolised expensive siege trains, reducing over-mighty barons’ private castles and feudal retinues.',
    impact: 'Set the stage for gunpowder infantry—pike and musket—and royal naval power after 1500.',
    bridgeToNext: 'Early modern warfare after 1500 centred on matchlock muskets, 18-foot pikes, and Cromwell’s standing army.',
    keyAgents: ['Master Gunners', 'Tudor Crown', 'Baronial Retinues'], vocabIdx: [3, 4],
  },

  // KT2: Early Modern Warfare (6 milestones)
  {
    era: 'kt2', stream: 'weaponry_tactics', date: 'c1540–1642', shortDate: '1540–1642',
    shortTitle: 'Pike-and-Shot & Dragoons',
    title: 'Matchlock Muskets, Pike Squares & Mounted Dragoons Replace Longbows',
    specTag: 'KT 2.1 • Nature of Warfare', lessonIndex: 4, stageNum: 1,
    catalyst: 'Longbows required decades of muscle training, whereas peasants could learn basic matchlock loading and pike drill in weeks.',
    turningPoint: 'Armies combined sleeves of slow-loading musketeers with blocks of 18-foot pikemen and mounted dragoons for scouting.',
    impact: 'Replaced the medieval longbow by 1595 and demanded coordinated volley fire, linear tactics, and safer flintlocks.',
    bridgeToNext: 'During the English Civil Wars, Oliver Cromwell moulded these troops into Parliament’s first standing army.',
    keyAgents: ['Musketeers', 'Pikemen', 'Dragoons'], vocabIdx: [0, 1],
  },
  {
    era: 'kt2', stream: 'recruitment_army', date: 'Feb 1645', shortDate: '1645',
    shortTitle: 'The New Model Army',
    title: 'Self-Denying Ordinance & Creation of Parliament’s New Model Army',
    specTag: 'KT 2.2 • Recruitment & Training', lessonIndex: 5, stageNum: 2,
    catalyst: 'Regional Parliamentary armies failed to finish the war in 1644 because aristocratic generals hesitated to defeat the King.',
    turningPoint: 'Parliament passed the Self-Denying Ordinance and forged a national 22,000-strong force under Sir Thomas Fairfax and Oliver Cromwell.',
    impact: 'Regular pay, uniform red coats, strict godly discipline, and promotion by merit rather than birth created England’s first permanent army.',
    bridgeToNext: 'Within four months, the New Model Army faced Charles I on a ridge in Northamptonshire.',
    keyAgents: ['Sir Thomas Fairfax', 'Oliver Cromwell', 'Ironsides'], vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt2', stream: 'weaponry_tactics', date: '14 June 1645', shortDate: '1645',
    shortTitle: 'Battle of Naseby',
    title: 'Cromwell’s Disciplined Cavalry & Reserves Crush Royalists at Naseby',
    specTag: 'KT 2.4 • Case Study: Naseby', lessonIndex: 7, stageNum: 3,
    catalyst: 'Outnumbering Charles I by roughly 14,000 to 9,000, Fairfax chose an elevated reverse-slope ridge near Naseby.',
    turningPoint: 'Prince Rupert’s cavalry chased loot in the baggage train while Cromwell rallied his troopers after breaking Langdale’s horse and hit exposed Royalist infantry in the flank.',
    impact: 'Captured the King’s private correspondence, destroyed his veteran field army, and sealed Parliamentary victory.',
    bridgeToNext: 'Yet maintaining 22,000–50,000 soldiers meant unprecedented war taxation, free quarter, and town sieges.',
    keyAgents: ['Oliver Cromwell', 'Prince Rupert', 'Philip Skippon'], vocabIdx: [0, 2],
  },
  {
    era: 'kt2', stream: 'civilian_impact', date: '1642–1651', shortDate: '1642–51',
    shortTitle: 'Free Quarter, Plunder & Clubmen',
    title: 'Monthly Assessments, Free Quarter, Devastated Sieges & Neutralist Clubmen',
    specTag: 'KT 2.3 • Civil War Impact', lessonIndex: 6, stageNum: 2,
    catalyst: 'Sustaining huge field armies across Britain strained local harvests far worse than medieval overseas expeditions.',
    turningPoint: 'Both sides levied weekly assessments, forced families to house soldiers under "free quarter", burned suburbs at Colchester and Bristol, and faced armed Clubmen.',
    impact: 'Proportionally around 3.7% of England’s population died from war and disease—a higher casualty share than the First World War.',
    bridgeToNext: 'After 1660, the monarchy kept a small permanent force despite deep public suspicion of military rule.',
    keyAgents: ['Dorset Clubmen', 'Town Defenders', 'Tax Assessors'], vocabIdx: [1, 2, 3],
  },
  {
    era: 'kt2', stream: 'transport_reporting', date: '1642–1695', shortDate: '1642–95',
    shortTitle: 'Newsbooks & Supply Trains',
    title: 'Civil War Newsbooks, Commissariat Carts & Naval Dockyard Expansion',
    specTag: 'KT 2.1 & 2.3 • Reporting & Logistics', lessonIndex: 4, stageNum: 4,
    catalyst: 'Collapsing royal censorship let weekly broadsheets report every skirmish while armies needed reliable gunpowder and bread.',
    turningPoint: 'Mercurius Aulicus and Mercurius Britanicus waged printed propaganda war as the New Model Army centralised wagon trains.',
    impact: 'Politically engaged citizens followed military events closely while professional logistics reduced catastrophic shortages.',
    bridgeToNext: 'By 1694, the Bank of England and national debt financed Britain’s rising permanent forces.',
    keyAgents: ['Printers', 'Wagonmasters', 'Charles II'], vocabIdx: [3, 4],
  },
  {
    era: 'kt2', stream: 'recruitment_army', date: '1660–1700', shortDate: '1660–1700',
    shortTitle: 'Standing Army & 1689 Law',
    title: 'Restoration Guards, Tangier Regiment & the 1689 Mutiny Act Balance',
    specTag: 'KT 2.1 & 2.2 • Standing Army', lessonIndex: 4, stageNum: 5,
    catalyst: 'Disbanding Cromwell’s army left Charles II needing royal protection without repeating military dictatorship.',
    turningPoint: 'Charles II kept Lifeguards and garrison regiments, and the 1689 Bill of Rights banned standing armies without annual Parliamentary consent.',
    impact: 'Established constitutional civilian control over a permanent professional army outfitted with flintlock muskets and ring bayonets.',
    bridgeToNext: 'After 1700, iron factories, steam ships, and breech-loading rifles industrialised warfare.',
    keyAgents: ['Charles II', 'William III', 'Parliament'], vocabIdx: [3, 4],
  },

  // KT3: Industrial & Imperial Warfare (6 milestones)
  {
    era: 'kt3', stream: 'weaponry_tactics', date: '18 June 1815', shortDate: '1815',
    shortTitle: 'Battle of Waterloo',
    title: 'Wellington’s Reverse Slope, Squares & Prussian Relief Defeat Napoleon',
    specTag: 'KT 3.3 • Case Study: Waterloo', lessonIndex: 10, stageNum: 3,
    catalyst: 'Returning from Elba, Napoleon sought to split Wellington’s Anglo-Allied army from Blücher’s Prussians south of Brussels.',
    turningPoint: 'Hiding infantry behind the Mont-Saint-Jean ridge, Wellington formed impenetrable squares against Ney’s unsupported cavalry while Hougoumont held until Blücher struck Napoleon’s flank.',
    impact: 'Ended 22 years of French wars and marked the peak of smoothbore Brown Bess muskets and close-order line tactics.',
    bridgeToNext: 'Over the next forty years, percussion caps, Minié bullets, and rifled guns rendered bright red lines lethal.',
    keyAgents: ['Duke of Wellington', 'Napoleon Bonaparte', 'Marshal Blücher'], vocabIdx: [0, 1],
  },
  {
    era: 'kt3', stream: 'weaponry_tactics', date: '1800–1875', shortDate: '1800–75',
    shortTitle: 'Industrial Rifles & Maxim',
    title: 'Minié Conical Bullets, Breech-Loaders, Bessemer Steel & Smokeless Powder',
    specTag: 'KT 3.1 • Industrialisation', lessonIndex: 8, stageNum: 2,
    catalyst: 'Steam factories, precision machine tools, and Henry Bessemer’s cheap 1856 steel process transformed gunmaking.',
    turningPoint: 'Enfield and Snider breech-loading rifles multiplied accurate range to 800+ yards, while Gatling and Maxim machine guns poured 600 rounds a minute.',
    impact: 'Cavalry lances became obsolete on open battlefields, forcing scarlet tunics into camouflage khaki by 1899.',
    bridgeToNext: 'Yet when Britain sent troops to Crimea in 1854, ancient purchase commissions led to disaster.',
    keyAgents: ['Henry Bessemer', 'Hiram Maxim', 'Small Arms Factories'], vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt3', stream: 'transport_reporting', date: '25 Oct 1854', shortDate: '1854',
    shortTitle: 'Balaclava & Light Brigade',
    title: 'Thin Red Line, Heavy Brigade & the Tragic Charge at Balaclava',
    specTag: 'KT 3.4 • Case Study: Balaclava', lessonIndex: 11, stageNum: 3,
    catalyst: 'Russian forces attacked the vital British supply port of Balaclava; confusion followed between Lord Raglan on the heights and Lords Lucan and Cardigan below.',
    turningPoint: 'While Colin Campbell’s 93rd Highlanders ("Thin Red Line") and Heavy Brigade won triumphs, Nolan’s vague dispatch sent the 670-strong Light Brigade straight down a 1.2-mile valley into three Russian batteries.',
    impact: 'Outraged telegraph readers at home after William Howard Russell published his eyewitness dispatch in The Times.',
    bridgeToNext: 'Telegraph journalism and Fenton’s camera shattered romantic myths of glorious gentleman amateurs.',
    keyAgents: ['Lord Raglan', 'Lord Cardigan', 'W.H. Russell'], vocabIdx: [1, 2, 3],
  },
  {
    era: 'kt3', stream: 'transport_reporting', date: '1854–1899', shortDate: '1854–99',
    shortTitle: 'Telegraph, Rail & Photos',
    title: 'War Correspondents, Roger Fenton’s Camera, Steamships & Supply Railways',
    specTag: 'KT 3.1 & 3.2 • Reporting & Transport', lessonIndex: 9, stageNum: 3,
    catalyst: 'Electric telegraph cables and railways compressed distance from months to hours, bringing battles directly to Victorian parlours.',
    turningPoint: 'W.H. Russell exposed Crimean winter squalor, Roger Fenton brought wet-plate photography back in 1855, and steamships moved troops to empire ports in weeks.',
    impact: 'Public shock at starvation and disease forced Whitehall into army reform and higher public scrutiny of generals.',
    bridgeToNext: 'Between 1868 and 1874, Secretary for War Edward Cardwell dismantled the old purchase system.',
    keyAgents: ['William Howard Russell', 'Roger Fenton', 'Florence Nightingale'], vocabIdx: [2, 3],
  },
  {
    era: 'kt3', stream: 'recruitment_army', date: '1868–1881', shortDate: '1868–81',
    shortTitle: 'Cardwell’s & Childers’ Reforms',
    title: 'Abolition of Purchase, Short Enlistment & Linked County Regiments',
    specTag: 'KT 3.2 • Professionalisation', lessonIndex: 9, stageNum: 2,
    catalyst: 'Scandals in Crimea plus Prussia’s lightning 1870 victory over France warned Britain that aristocratic incompetence endangered the empire.',
    turningPoint: 'Edward Cardwell abolished the purchase of commissions, ended peacetime flogging, cut enlistment to 6–12 years with paid reserves, and linked double-battalion county regiments.',
    impact: 'Modernised army training, lifted soldiers’ barracks conditions, and raised recruitment quality ahead of the Boer War.',
    bridgeToNext: 'Despite reform, the 1899–1902 Boer War exposed lingering fitness crises and forced khaki field tactics.',
    keyAgents: ['Edward Cardwell', 'Hugh Childers', 'County Reserves'], vocabIdx: [0, 1],
  },
  {
    era: 'kt3', stream: 'civilian_impact', date: '1870–1902', shortDate: '1870–1902',
    shortTitle: 'Jingoism, Empire & Boer Shock',
    title: 'Imperial Popular Nationalism, Music Hall Jingoism & Boer Health Rejections',
    specTag: 'KT 3.2 • Public Attitudes', lessonIndex: 9, stageNum: 4,
    catalyst: 'Expanded telegraph news and cheap daily papers sold thrilling imperial victories to literate working-class voters.',
    turningPoint: 'Music hall songs celebrated "jingoism" during 1878–99 crises, yet 40% of urban volunteers failed Boer War medical inspections.',
    impact: 'Sparked Liberal welfare debates on poverty while prompting Haldane’s pre-1914 British Expeditionary Force plans.',
    bridgeToNext: 'After 1900, mechanised slaughter and aerial bombing erased the boundary between front lines and British streets.',
    keyAgents: ['Richard Haldane', 'Working-Class Recruits', 'Fleet Street Editors'], vocabIdx: [3, 4],
  },

  // KT4: Modern Warfare (6 milestones)
  {
    era: 'kt4', stream: 'weaponry_tactics', date: '1 July–Nov 1916', shortDate: '1916',
    shortTitle: 'The Somme & Industrial Slaughter',
    title: 'Machinery, Mud & 57,470 First-Day Casualties at the Battle of the Somme',
    specTag: 'KT 4.3 • Case Study: Somme', lessonIndex: 14, stageNum: 2,
    catalyst: 'Seeking to relieve French forces bled white at Verdun, General Haig launched a massive Franco-British offensive north of the Somme.',
    turningPoint: 'After 1.5 million mostly shrapnel shells failed to cut German wire or wreck deep chalk dugouts, 19,240 British men fell dead on Day One before tanks debuted at Flers-Courcelette in September.',
    impact: 'Cost 420,000 British and Empire casualties for six miles, driving bitter debate over "Lions led by Donkeys" versus "learning curve" tactics.',
    bridgeToNext: 'Back home, shells shortages and mounting casualties transformed Britain into a Total War state.',
    keyAgents: ['General Haig', 'Henry Rawlinson', 'Pals Battalions'], vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt4', stream: 'civilian_impact', date: '1916–1945', shortDate: '1916–45',
    shortTitle: 'Total War, Conscription & COs',
    title: 'Compulsory Conscription, Women’s War Work & Conscientious Objectors',
    specTag: 'KT 4.2 • Home Front Experience', lessonIndex: 13, stageNum: 2,
    catalyst: 'Voluntary recruitment collapsed under million-man trench losses while munitions factories demanded vast female labour.',
    turningPoint: 'The 1916 Military Service Act introduced Britain’s first conscription (widened to unmarried women in 1941), while ~16,000 WW1 and ~60,000 WW2 Conscientious Objectors faced tribunals, jail, or medical service.',
    impact: 'Permanently changed women’s economic and political status while DORA and rationing gave the state unprecedented domestic control.',
    bridgeToNext: 'Meanwhile, armoured blitzkrieg, radar, rockets, and atomic weapons reshaped every battlefield.',
    keyAgents: ['Munitionettes', 'Fenner Brockway', 'Ernest Bevin'], vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt4', stream: 'weaponry_tactics', date: '1939–1991', shortDate: '1939–91',
    shortTitle: 'Radar, Jets & Nuclear Fear',
    title: 'Chain Home Radar, Rockets, Logistics Corps & Cold War Nuclear Fear',
    specTag: 'KT 4.1 & 4.2 • High-Tech & Nuclear', lessonIndex: 12, stageNum: 2,
    catalyst: 'Industrial air war demanded electronic early warning, long-range strategic bombers, and rapid mechanical recovery.',
    turningPoint: 'Britain built Chain Home radar (1940), REME and Special Forces, tested its atomic bomb in 1952, and lived under Cold War civil defence advice ("Protect and Survive").',
    impact: 'Replaced million-man mass conscription (ended 1960–63) with smaller, highly technical all-volunteer specialist corps.',
    bridgeToNext: 'Television coverage from Vietnam to Baghdad ensured instant scrutiny of military ethics and losses.',
    keyAgents: ['Chain Home Operators', 'REME Engineers', 'CND Marchers'], vocabIdx: [1, 3],
  },
  {
    era: 'kt4', stream: 'transport_reporting', date: '1965–2003', shortDate: '1965–2003',
    shortTitle: 'Live TV, Press & IED War',
    title: 'Falklands Censorship, Embedded Press & Asymmetric EOD Warfare',
    specTag: 'KT 4.1 & 4.2 • Media & Guerrilla War', lessonIndex: 12, stageNum: 4,
    catalyst: 'Satellite television and mobile cameras brought graphic combat footage into living rooms within hours.',
    turningPoint: 'Ministry of Defence officials embedded journalists tightly in the Falklands (1982) and Iraq (2003), while roadside IEDs turned Royal Logistic Corps Felix bomb-disposal specialists into front-line lifesavers.',
    impact: 'Precision technology crushed conventional forces rapidly, yet guerrilla ambushes strained public morale for years.',
    bridgeToNext: 'This paradox defined Britain’s most controversial post-Cold War campaign in Iraq (2003).',
    keyAgents: ['EOD Technicians', 'Embedded Journalists', 'Defence Planners'], vocabIdx: [3, 4],
  },
  {
    era: 'kt4', stream: 'weaponry_tactics', date: 'March–May 2003', shortDate: '2003',
    shortTitle: 'Iraq War Invasion & Basra',
    title: 'Shock and Awe Precision Strikes, Basra Capture & Bitter Insurgency',
    specTag: 'KT 4.4 • Case Study: Iraq 2003', lessonIndex: 15, stageNum: 2,
    catalyst: 'Joint US–UK claims over unverified Iraqi weapons of mass destruction triggered a million-strong London protest yet led to invasion in March 2003.',
    turningPoint: 'Stealth bombers, cruise missiles, GPS tanks, and thermal sights felled Saddam’s regime in weeks, but disbanding the Iraqi army unleashed years of sectarian IED warfare around Basra.',
    impact: 'Exposed the gap between superior western high-tech firepower and post-war counter-insurgency political rebuilding.',
    bridgeToNext: 'Section A zooms back to London’s civilian front line during the Second World War (1939–45).',
    keyAgents: ['Tony Blair', '7th Armoured Brigade', 'UK EOD Teams'], vocabIdx: [0, 2, 4],
  },
  {
    era: 'kt4', stream: 'civilian_impact', date: '2003–2016', shortDate: '2003–16',
    shortTitle: 'Chilcot Inquiry & Legacy',
    title: '15 February 2003 March, Embedded Scrutiny & 2016 Chilcot Verdict',
    specTag: 'KT 4.4 • Public Opinion & Scrutiny', lessonIndex: 15, stageNum: 5,
    catalyst: 'Over a million demonstrators marched through Hyde Park against invasion before intelligence on WMDs proved deeply flawed.',
    turningPoint: 'Rising British casualties in Basra and Helmand fuelled intense parliamentary, media, and public scepticism over foreign interventions.',
    impact: 'Sir John Chilcot’s 2016 Inquiry concluded military action was not a last resort, reshaping 21st-century war consent.',
    bridgeToNext: 'To see how Britain’s capital survived direct total war, turn to Section A: London 1939–45.',
    keyAgents: ['Hyde Park Marchers', 'Sir John Chilcot', 'British Families'], vocabIdx: [2, 3],
  },

  // KT5: Historic Environment — London & WWII, 1939–45 (6 milestones)
  {
    era: 'kt5', stream: 'london_homefront', date: '1939–Aug 1940', shortDate: '1939–40',
    shortTitle: 'Target London & Pied Piper',
    title: 'Capital Docks, ARP Wardens, Gas Masks & 1939 Mass Evacuation',
    specTag: 'KT 5.1 • Preparations', lessonIndex: 16, stageNum: 2,
    catalyst: 'As Britain’s political capital, rail hub, and eastern docks port, London was Germany’s prime bombing target—triggering pre-war fears of massive gas deaths.',
    turningPoint: 'Operation Pied Piper evacuated 600,000+ London schoolchildren and mothers in September 1939, while ARP wardens fitted 38 million gas masks, dug Anderson garden shelters, and enforced total blackout.',
    impact: 'When raids delayed during the Phoney War, half the evacuees drifted home before bombs began falling in earnest.',
    bridgeToNext: 'On Saturday 7 September 1940, nearly a thousand Luftwaffe bombers darkened the East End sky.',
    keyAgents: ['ARP Wardens', 'London Dockers', 'Evacuee Children'], vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt5', stream: 'london_homefront', date: '7 Sept 1940–May 1941', shortDate: '1940–41',
    shortTitle: 'Black Saturday & 57 Nights',
    title: 'Black Saturday Dockland Fires, Incendiaries & Second Great Fire (Dec 1940)',
    specTag: 'KT 5.1 • The Blitz', lessonIndex: 17, stageNum: 1,
    catalyst: 'Switching from RAF airfields after the Battle of Britain, Hitler ordered the Luftwaffe to break London’s transport, docks, and morale.',
    turningPoint: 'High explosives and thousands of magnesium incendiary bombs pounded London for 57 consecutive nights (and until May 1941), climaxing on 29 December 1940 when low Thames tide starved fire hoses around St Paul’s.',
    impact: 'Over 20,000 London civilians died in the 1940–41 Blitz and more than a million homes were destroyed or damaged.',
    bridgeToNext: 'Families crowded into backyard Andersons, basement arches, and banned-then-opened Tube platforms.',
    keyAgents: ['Auxiliary Fire Service', 'Stepney Families', 'Herbert Mason'], vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt5', stream: 'london_homefront', date: 'Sept 1940–Mar 1943', shortDate: '1940–43',
    shortTitle: 'Shelters, Tube & Twin Tragedies',
    title: 'Deep Tube Shelters, Mickey’s Shelter, South Hallsville & Bethnal Green (1943)',
    specTag: 'KT 5.1 • Shelters & Disasters', lessonIndex: 18, stageNum: 3,
    catalyst: 'Poor East End clay soils barred Anderson shelters while the government initially locked Tube stations fearing "deep-shelter mentality".',
    turningPoint: 'Working-class crowds forced stations open with tickets and bunks; up to 5,000 packed Stepney’s "Mickey’s Shelter", yet South Hallsville School collapsed (10 Sept 1940) and 173 died crushed on unlit Bethnal Green stairs (3 March 1943).',
    impact: 'Exposed deep class inequality between wealthy West End hotel cellars and overcrowded East End shelters, prompting silent official cover-ups during wartime.',
    bridgeToNext: 'Between alerts, Londoners refused to halt offices, docks, dancehalls, and theatres.',
    keyAgents: ['Mickey Davies', 'Bethnal Green Crowds', 'Laurence Dunne'], vocabIdx: [0, 2, 3],
  },
  {
    era: 'kt5', stream: 'london_homefront', date: '1940–1944', shortDate: '1940–44',
    shortTitle: 'War Rooms & Royal Solidarity',
    title: 'Buckingham Palace Bombed, Churchill’s Bunker & Dig for Victory in Victoria Park',
    specTag: 'KT 5.1 • Response & Morale', lessonIndex: 20, stageNum: 2,
    catalyst: 'Keeping government functioning and public spirits steady required visible shared sacrifice alongside secure command.',
    turningPoint: 'King George VI and Queen Elizabeth stayed through bombings ("Now we can look the East End in the face"), Churchill ran operations from subterranean Cabinet War Rooms, and Victoria Park and the Tower moat grew cabbages and pigs.',
    impact: 'Combined with Myra Hess’s National Gallery concerts and BBC news, official leadership reinforced everyday civic endurance.',
    bridgeToNext: 'Yet just after D-Day in 1944, silent pilotless V1 buzz bombs and supersonic V2 rockets struck London anew.',
    keyAgents: ['King George VI & Queen', 'Winston Churchill', 'Myra Hess'], vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt5', stream: 'london_homefront', date: 'June 1944–Mar 1945', shortDate: '1944–45',
    shortTitle: 'V1 Bombs & Deptford V2 (1944)',
    title: 'Pilotless V1 Flying Bombs & the Supersonic Deptford Woolworths V2 Strike',
    specTag: 'KT 5.1 • Late War Rockets', lessonIndex: 17, stageNum: 4,
    catalyst: 'Seeking terror vengeance after Normandy D-Day, Germany launched unmanned V1 pulse-jets and 3,500 mph V2 ballistic rockets from occupied Europe.',
    turningPoint: 'With zero siren warning, a V2 smashed New Cross Road Woolworths in Deptford on Saturday 25 November 1944, killing 168 queuing shoppers and staff.',
    impact: 'Proved far harder to endure psychologically than the 1940–41 Blitz because civilians heard no approaching engine before impact.',
    bridgeToNext: 'Across all six years, Ministry of Information censors filtered photos and casualty reports closely.',
    keyAgents: ['Deptford Shoppers', 'Anti-Aircraft Gunners', 'Rescue Squads'], vocabIdx: [3, 4],
  },
  {
    era: 'kt5', stream: 'london_homefront', date: '1939–1945 (Sec A)', shortDate: '1939–45',
    shortTitle: 'Blitz Censorship & Sources',
    title: 'Ministry of Information Censorship, Mass Observation & KT 5.2 Archival Enquiries',
    specTag: 'KT 5.1 & 5.2 • Myth vs Reality & Archives', lessonIndex: 21, stageNum: 3,
    catalyst: 'Ministers worried grim images of Bethnal Green, looting, or East End panic might shatter civilian resolve or aid German intelligence.',
    turningPoint: 'Censors shaped St Paul’s icons and London Can Take It while hiding class friction and panic—yet Mass Observation diaries, borough ARP logs, and hospital records preserve unvarnished local reality.',
    impact: 'Mastering cross-referencing national newsreels against local East End borough records is the key to top marks on Paper 1 Section A Q2(a) and Q2(b).',
    bridgeToNext: '',
    keyAgents: ['Ministry of Information', 'Mass Observation', 'Local ARP Clerks'], vocabIdx: [0, 1, 3],
  },
];

function buildTimelineSidecar() {
  const milestones = RAW_MILESTONES.map((m, idx) => {
    const lesson = unitData.lessons[m.lessonIndex];
    const st = lesson.workbook_stages[m.stageNum - 1];
    const eraMap = ERA_MAPS[m.era];
    const keyTerms = m.vocabIdx.map((vi) => ({
      term: lesson.vocab[vi].term,
      definition: sanitizeReadabilityWords(lesson.vocab[vi].definition),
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
      imageCaption: sanitizeReadabilityWords((blk && blk.caption) || lesson.banner.caption),
      mapUrl: eraMap.url,
      mapCaption: eraMap.caption,
      catalyst: sanitizeReadabilityWords(m.catalyst),
      turningPoint: sanitizeReadabilityWords(m.turningPoint),
      impact: sanitizeReadabilityWords(m.impact),
      bridgeToNext: sanitizeReadabilityWords(m.bridgeToNext),
      keyAgents: m.keyAgents,
      keyTerms,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v1-curated-living-timeline',
    courseTitle: 'Warfare and British society, c1250–present & London in WWII, 1939–45',
    eyebrow: 'EDEXCEL GCSE OPTION 12 (PAPER 1) • 5-ERA & 5-FACTOR LIVING TIMELINE • 30 MILESTONES',
    beatLabels: {
      catalyst: '1. Strategic & Social Context',
      turningPoint: '2. Battlefield or Home Front Action',
      impact: '3. Impact & Exam Significance (Q3/Q4/Q5 & Sec A)',
      bridgeBadge: '🔗 Thematic & Chronological Bridge',
    },
    streamFilters: [
      { id: 'weaponry_tactics', label: 'Weaponry, Tactics & Command' },
      { id: 'recruitment_army', label: 'Recruitment, Training & Logistics' },
      { id: 'civilian_impact', label: 'Civilians, Tax & Home Front' },
      { id: 'transport_reporting', label: 'Transport, Press & Propaganda' },
      { id: 'london_homefront', label: 'Section A: London & WWII' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'KT 1',
        badge: 'ERA 1 • MEDIEVAL',
        pillLabel: 'KT 1: Medieval (c1250–1500)',
        title: 'Key Topic 1: c1250–c1500 — Medieval Warfare and English Society',
        color: '#92400e',
        accent: '#d97706',
        softBg: '#fffbeb',
        softBorder: '#fde68a',
      },
      {
        id: 'kt2',
        code: 'KT 2',
        badge: 'ERA 2 • EARLY MODERN',
        pillLabel: 'KT 2: Early Modern (1500–1700)',
        title: 'Key Topic 2: c1500–c1700 — Early Modern Warfare and English Society',
        color: '#6d28d9',
        accent: '#7c3aed',
        softBg: '#f5f3ff',
        softBorder: '#ddd6fe',
      },
      {
        id: 'kt3',
        code: 'KT 3',
        badge: 'ERA 3 • INDUSTRIAL',
        pillLabel: 'KT 3: Industrial (1700–1900)',
        title: 'Key Topic 3: c1700–c1900 — Warfare in 18th- & 19th-Century Britain',
        color: '#0f766e',
        accent: '#0d9488',
        softBg: '#f0fdfa',
        softBorder: '#99f6e4',
      },
      {
        id: 'kt4',
        code: 'KT 4',
        badge: 'ERA 4 • MODERN BRITAIN',
        pillLabel: 'KT 4: Modern (c1900–present)',
        title: 'Key Topic 4: c1900–present — Modern Warfare and British Society',
        color: '#1d4ed8',
        accent: '#2563eb',
        softBg: '#eff6ff',
        softBorder: '#bfdbfe',
      },
      {
        id: 'kt5',
        code: 'KT 5',
        badge: 'SECTION A • HISTORIC ENV',
        pillLabel: 'KT 5: London & WWII (1939–45)',
        title: 'Key Topic 5: London and the Second World War, 1939–45 (Historic Environment)',
        color: '#b91c1c',
        accent: '#dc2626',
        softBg: '#fef2f2',
        softBorder: '#fecaca',
      },
    ],
    milestones,
  };
}

// ============================================================================
// 2. CLASSROOM SPOTLIGHT STAGE ANSWERS (110 Stages, 0 (), Synced Hashes)
// ============================================================================
const STEM_FAMILIES = [
  [
    { badge: 'CAUSAL DRIVER', stem: 'Driven by ____________, commanders or ministers decided to' },
    { badge: 'KEY MECHANISM', stem: 'Through ____________ and ____________, forces or civilians' },
    { badge: 'DIRECT IMPACT', stem: 'Consequently, ____________ changed British warfare by' },
  ],
  [
    { badge: 'CONTRASTING FORCE', stem: 'Whereas ____________ relied on ____________, ____________ instead' },
    { badge: 'TURNING POINT', stem: 'Once ____________ occurred, ____________ rapidly' },
    { badge: 'SIGNIFICANCE', stem: 'This proved decisive for ____________ by ensuring' },
  ],
  [
    { badge: 'TRIGGER', stem: 'Triggered by ____________, authorities or armies confronted' },
    { badge: 'DECISIVE ACTION', stem: 'By combining ____________ with ____________, Britain achieved' },
    { badge: 'LONG-TERM LEGACY', stem: 'Over time, ____________ reshaped society through' },
  ],
  [
    { badge: 'CORE FEATURE', stem: 'A defining feature of ____________ was ____________, which' },
    { badge: 'STATE & PUBLIC', stem: 'In response to ____________, government or civilians' },
    { badge: 'HUMAN CONSEQUENCE', stem: 'For ordinary families and troops, ____________ meant that' },
  ],
  [
    { badge: 'CHALLENGE FACED', stem: 'Faced with ____________, planners or Londoners acted to' },
    { badge: 'COMBINED FACTORS', stem: 'Linking ____________ alongside ____________ enabled' },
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
          bullet: 'Completes Paper 1 Option 12 across c1250–present and London in WWII 1939–45',
        });
      }

      if (prevWb) {
        context.push({
          hint: `Builds on Stage ${stageNum - 1}`,
          bullet: `Links back to ${stripParens(prevWb.title)} → trace change and continuity across stages`,
        });
      } else {
        context.push({
          hint: `Paper 1 ${lesson.prefix} anchor`,
          bullet: `Anchor specific names, weapons, tactics, and dates from ${stripParens(wb.date)} for top-level marks`,
        });
      }

      const stems = STEM_FAMILIES[(lIdx * 2 + sIdx) % STEM_FAMILIES.length];
      const watchOut = stripParens(
        `Keep examples inside ${wb.date} and link ${cueTerms[0]} directly to the question focus`,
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
// 3. 5-RING MIND MAP (`v9-5ring-twigs`, 100% KT1–KT5 Spec Word-Lock)
// ============================================================================
const TOPIC_TO_LESSON_INDICES = {
  '1.1': [0],
  '1.2': [1],
  '1.3': [2, 3],
  '2.1': [4],
  '2.2': [5, 6],
  '2.3': [7],
  '3.1': [8],
  '3.2': [9],
  '3.3': [10, 11],
  '4.1': [12],
  '4.2': [13],
  '4.3': [14, 15],
  '5.1': [16, 17, 18, 19, 20],
  '5.2': [21],
};

function trunc(s, max) {
  const clean = stripParens(String(s || '')).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return (sp > 16 ? cut.slice(0, sp) : cut).replace(/[,;:\-–—]+$/, '').trim();
}

function buildMindmapSidecar() {
  const ktLabels = {
    1: { label: 'KT1: Medieval (c1250–1500)', dateChip: 'c1250–1500', side: 'left', color: '#92400e', search: 'Longbow' },
    2: { label: 'KT2: Early Modern (1500–1700)', dateChip: 'c1500–1700', side: 'right', color: '#6d28d9', search: 'New Model Army' },
    3: { label: 'KT3: Industrial (1700–1900)', dateChip: 'c1700–1900', side: 'left', color: '#0f766e', search: 'Cardwell' },
    4: { label: 'KT4: Modern (c1900–present)', dateChip: 'c1900–present', side: 'right', color: '#1d4ed8', search: 'Somme' },
    5: { label: 'KT5: London & WWII (1939–45)', dateChip: '1939–1945', side: 'left', color: '#b91c1c', search: 'Blitz' },
  };

  const ktChildren = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const meta = ktLabels[ktNum];
    const fullKtSpecDump = sanitizeReadabilityWords(
      sec.topics
        .map((t) => `${t.title}: ${t.points.join('; ')}`)
        .join(' | ')
        .replace(/\(incl\.\s*/gi, '')
        .replace(/[()]/g, ''),
    );

    const subChildren = sec.topics.map((top, tIdx) => {
      const code = `${ktNum}.${tIdx + 1}`;
      const mappedLessons = TOPIC_TO_LESSON_INDICES[code] || [(ktNum - 1) * 4];
      const primaryLessonIdx = mappedLessons[0];
      const primaryLesson = unitData.lessons[primaryLessonIdx];
      const shortSubTitle = trunc(`${code} ${top.title.replace(/^\d+\.\s*/, '')}`, 38);
      const q2Chain = primaryLesson.workbook_stages
        .slice(0, 3)
        .map((s) => trunc(s.title, 22))
        .join(' → ');

      const ring3Nodes = [];
      mappedLessons.forEach((lIdx, mPos) => {
        const lObj = unitData.lessons[lIdx];
        const stagePairs =
          mappedLessons.length === 1
            ? [
                { suffix: `l${lIdx + 1}a`, stages: [0, 1], label: trunc(`${lObj.workbook_stages[0].title} & ${lObj.workbook_stages[1].title}`, 38) },
                { suffix: `l${lIdx + 1}b`, stages: [2, 3, 4], label: trunc(`${lObj.workbook_stages[2].title} to ${lObj.workbook_stages[4].title}`, 38) },
              ]
            : [
                { suffix: `l${lIdx + 1}`, stages: [0, 2, 4], label: trunc(lObj.title.replace(/^KT\s*[\d.a-z& ]+:\s*(Case Study\s*[—-]\s*)?/i, ''), 38) },
              ];

        stagePairs.forEach((sp) => {
          const ring4Nodes = sp.stages.map((stIdx, cIdx) => {
            const st = lObj.workbook_stages[stIdx];
            const blk = lObj.narrative_blocks[stIdx];
            const bolds = extractBoldTermsFromHtml(blk.text);
            const descItems = String(st.desc || '')
              .split('•')
              .map((x) => stripParens(x).trim())
              .filter(Boolean);
            const tagPool = ktNum === 5 ? ['Feature', 'Utility', 'Follow-Up', 'Context'] : ['Weaponry', 'Recruitment', 'Civilians', 'Impact'];
            const r4Label = trunc(st.title, 44);
            const twig1 = trunc(`${descItems[0] || bolds[0] || st.date}: ${stripParens(st.trigger).split(',')[0]}`, 44);
            const twig2 = trunc(`${descItems[1] || bolds[1] || 'Impact'}: ${stripParens(st.connective).split(',')[0]}`, 44);

            return {
              id: `kt${ktNum}_${tIdx + 1}_${sp.suffix}_c${cIdx + 1}`,
              tier: 4,
              tag: tagPool[(stIdx + mPos) % tagPool.length],
              label: r4Label,
              lessonIndex: lIdx,
              stageIndex: stIdx,
              searchTerm: bolds[0] || descItems[0] || st.title,
              gloss: `${stripParens(st.trigger)} ${stripParens(st.connective)}`,
              children: [
                {
                  id: `kt${ktNum}_${tIdx + 1}_${sp.suffix}_c${cIdx + 1}_t1`,
                  tier: 5,
                  label: twig1,
                  lessonIndex: lIdx,
                  stageIndex: stIdx,
                  searchTerm: bolds[0] || st.title,
                  gloss: twig1,
                },
                {
                  id: `kt${ktNum}_${tIdx + 1}_${sp.suffix}_c${cIdx + 1}_t2`,
                  tier: 5,
                  label: twig2,
                  lessonIndex: lIdx,
                  stageIndex: stIdx,
                  searchTerm: bolds[1] || bolds[0] || st.title,
                  gloss: twig2,
                },
              ],
            };
          });

          ring3Nodes.push({
            id: `kt${ktNum}_${tIdx + 1}_${sp.suffix}`,
            tier: 3,
            label: sp.label,
            dateChip: lObj.workbook_stages[sp.stages[0]].date,
            lessonIndex: lIdx,
            stageIndex: sp.stages[0],
            searchTerm: lObj.vocab[0].term,
            gloss: sanitizeReadabilityWords(sp.stages.map((si) => lObj.narrative_blocks[si].level_4).join(' ')),
            children: ring4Nodes,
          });
        });
      });

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        tier: 2,
        label: shortSubTitle,
        dateChip: primaryLesson.visual_story_sheet.datesBadge,
        lessonIndex: primaryLessonIdx,
        stageIndex: 0,
        searchTerm: primaryLesson.vocab[0].term,
        q2Chain,
        gloss: sanitizeReadabilityWords(
          `${top.title}: ${top.points.join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}`,
        ),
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
      lessonIndex: ktNum === 5 ? 16 : (ktNum - 1) * 4,
      stageIndex: 0,
      searchTerm: meta.search,
      gloss: `${sec.keyTopic || sec.title} — ${fullKtSpecDump}`,
      children: subChildren,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v9-5ring-twigs',
    optionCode: '1HI0/12',
    paperType: 'Paper 1',
    paperLabel: 'Paper 1 · Option 12 (Thematic Study & Historic Environment)',
    courseTitle: 'Warfare and British society, c1250–present and London and the Second World War, 1939–45',
    examDateBoundary: 'c1250–present & London 1939–45',
    disclaimer:
      'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0/12). Independent educational resource — not endorsed by Pearson.',
    contextBoundaryNote:
      'Section A examines ONLY London and the Second World War, 1939–45 (Q1, Q2a, Q2b); Section B examines thematic change and continuity across c1250–present (Q3, Q4, Q5/Q6).',
    root: {
      id: 'root',
      tier: 0,
      label: 'Warfare & British society, c1250–present',
      subLabel: 'Edexcel Option 12 + London WWII',
      dateChip: 'c1250–present',
      gloss:
        'Eight centuries of British warfare across Medieval, Early Modern, Industrial, and Modern eras alongside London and the Second World War (1939–45).',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/warfare_british_society.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: '1285–1453',
      event: 'Feudal Levy, Statute of Winchester, Longbows & Decline of the Knight',
      significance:
        'Traces how Assize of Arms, scutage, and paid infantry longbowmen displaced the medieval mounted knight as plate armour and early siege cannon changed tactics.',
    },
    {
      year: '1298 & 1415',
      event: 'Battle of Falkirk (1298) & Battle of Agincourt (1415)',
      significance:
        'Contrasts Edward I breaking Wallace’s schiltrons with massed Welsh longbowmen against Henry V using wooden stakes, narrow woods, and mud to crush French heavy cavalry.',
    },
    {
      year: '1642–1689',
      event: 'Pike-and-Shot, New Model Army (1645), Naseby & Civilian Civil War Strain',
      significance:
        'New Model Army merit promotion, red coats, and discipline at Naseby contrasted with free quarter, monthly assessments, town sieges, and neutralist Clubmen.',
    },
    {
      year: '1815',
      event: 'Battle of Waterloo — Reverse Slope, Squares & Prussian Allies',
      significance:
        'Peak of smoothbore Brown Bess muskets and infantry squares; Wellington’s reverse-slope shelter held Hougoumont until Blücher crushed Napoleon’s flank.',
    },
    {
      year: '1854–1881',
      event: 'Balaclava (1854), W.H. Russell, Cardwell Reforms & Rifle Industrialisation',
      significance:
        'Minié bullets, Bessemer steel, steam logistics, and Crimea telegraph/photo reporting drove Edward Cardwell to end purchase, link county regiments, and ban peacetime flogging.',
    },
    {
      year: '1916',
      event: 'Battle of the Somme — Artillery Failure, Pals Battalions & Tank Debut',
      significance:
        'Britain’s bloodiest day (57,470 casualties on 1 July) tested General Haig’s attrition strategy and accelerated creeping barrages, light machine guns, and Mark I tanks.',
    },
    {
      year: '1916–1980s',
      event: 'Total War Conscription, Women’s Roles, Conscientious Objectors & Nuclear Fear',
      significance:
        '1916 and 1941 conscription, munitionettes, ~16,000 WW1 and ~60,000 WW2 Conscientious Objectors, radar, and Cold War nuclear anxieties ended mass separation of home front from front line.',
    },
    {
      year: '2003–2016',
      event: 'Iraq War (2003) — High-Tech Invasion vs Asymmetric IED Insurgency',
      significance:
        'GPS precision strikes toppled Saddam in weeks while disbanding the Iraqi army sparked roadside IED war in Basra, RLC EOD bomb disposal, embedded scrutiny, and the 2016 Chilcot Report.',
    },
    {
      year: '1939–1943 (Sec A)',
      event: 'Blitz London: Operation Pied Piper, Black Saturday, Tube Shelters & Disasters',
      significance:
        'Evaluates evacuation, ARP preparations, Docklands raids, 29 Dec 1940 Second Great Fire, "Mickey’s shelter", and tragedies at South Hallsville School (1940) and Bethnal Green (1943).',
    },
    {
      year: '1940–1945 (Sec A)',
      event: 'V1/V2 Deptford (1944), Royal Family, Cabinet War Rooms, Censorship & Sources',
      significance:
        'Contrasts wartime morale posters and MOI censorship against Victoria Park "Dig for Victory", Tower moat allotments, Mass Observation diaries, and local East End borough archives.',
    },
  ];

  const fences = {
    1: {
      fence: 'c1250–c1500 (Medieval)',
      warn: 'Keep inside c1250–c1500: matchlock muskets, pike-and-shot, and the New Model Army belong to Early Modern (c1500–c1700), not Medieval.',
    },
    2: {
      fence: 'c1500–c1700 (Early Modern)',
      warn: 'Keep inside c1500–c1700: Falkirk (1298) and Agincourt (1415) belong to Medieval; Cardwell’s reforms and rifled breech-loaders belong to c1700–c1900.',
    },
    3: {
      fence: 'c1700–c1900 (Industrial)',
      warn: 'Keep inside c1700–c1900: tanks, conscription, and World War aerial bombing belong to Modern Britain (c1900–present), not the 19th century.',
    },
    4: {
      fence: 'c1900–present (Modern Britain)',
      warn: 'Keep inside c1900–present for Section B essays; reserve detailed street-level Blitz shelter, Tube, and MOI censorship analysis for Section A.',
    },
    5: {
      fence: '1939–1945 (Section A: London & WWII)',
      warn: 'Section A strictly examines London 1939–45 (Q1 Two Features, Q2a Source Utility, Q2b Follow-Up Archive)—never drift into Somme trenches or Cardwell’s reforms here.',
    },
  };

  const keyTopics = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const f = fences[ktNum];
    const subTopics = sec.topics.map((top, tIdx) => {
      const code = `${ktNum}.${tIdx + 1}`;
      const mappedLessons = TOPIC_TO_LESSON_INDICES[code] || [(ktNum - 1) * 4];
      const anchors = mappedLessons.map((lessonIdx, aPos) => {
        const lesson = unitData.lessons[lessonIdx];
        const isSecA = ktNum === 5;
        return {
          id: `kt${ktNum}_${tIdx + 1}_a${aPos + 1}`,
          title: lesson.title.replace(/^KT\s*[\d.a-z& ]+:\s*/i, ''),
          dateTag: lesson.visual_story_sheet.datesBadge,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.enquiry,
          facts: [
            sanitizeReadabilityWords(lesson.narrative_blocks[0].level_4),
            sanitizeReadabilityWords(lesson.narrative_blocks[2].level_4),
            sanitizeReadabilityWords(
              `${lesson.narrative_blocks[4].level_4} Specification focus: ${top.points.join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}.`,
            ),
          ],
          examLens: {
            lensType: isSecA ? 'Paper 1 Section A (Historic Environment)' : 'Paper 1 Section B (Thematic Study)',
            points: isSecA
              ? [
                  {
                    label: 'Q1 Two Features (4m)',
                    text: `State two specific features from ${lesson.workbook_stages[0].title.toLowerCase()} or ${lesson.workbook_stages[2].title.toLowerCase()}, adding named London districts, shelters, and dates.`,
                  },
                  {
                    label: 'Q2(a) Source Utility (8m)',
                    text: 'Evaluate Content + London WWII Context + Provenance (Nature, Origin, Purpose) across BOTH Sources A and B.',
                  },
                  {
                    label: 'Q2(b) Follow-Up (4m)',
                    text: 'Link 1 quoted detail → 1 enquiry question → 1 specific KT 5.2 archive (East End borough shelter log, Mass Observation diary, MOI press file, LCC casualty list) → exact evidence gained.',
                  },
                ]
              : [
                  {
                    label: 'Q3 Similarity / Difference (4m)',
                    text: `Compare ${lesson.visual_story_sheet.datesBadge} directly against another era using specific warfare evidence from BOTH periods.`,
                  },
                  {
                    label: 'Q4 Explain Why (12m)',
                    text: `Write 3 causal PEEL paragraphs connecting ${lesson.workbook_stages[0].title.toLowerCase()} and ${lesson.workbook_stages[3].title.toLowerCase()} plus own knowledge beyond the stimulus.`,
                  },
                  {
                    label: 'Q5 / Q6 Verdict (16m + 4 SPaG)',
                    text: `Weigh science/technology, government recruitment, transport/communication, and command tactics across centuries to judge: ${lesson.enquiry}`,
                  },
                ],
          },
          questionSearchTerm: lesson.vocab[0].term.toLowerCase(),
        };
      });

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        title: top.title,
        dateFence: unitData.lessons[mappedLessons[0]].visual_story_sheet.datesBadge,
        outsideFenceTrap: f.warn,
        linkedLessonIndices: mappedLessons,
        anchors,
      };
    });

    return {
      id: `kt${ktNum}`,
      number: ktNum,
      title: sec.keyTopic || sec.title,
      dateFence: f.fence,
      outsideFenceWarning: f.warn,
      subTopics,
    };
  });

  return {
    unitId: UNIT_ID,
    optionCode: '1HI0/12',
    paperLabel: 'Paper 1 · Option 12 (Thematic Study & Historic Environment)',
    courseTitle: 'Warfare and British society, c1250–present and London and the Second World War, 1939–45',
    examDateBoundary: 'c1250–present & London 1939–45',
    disclaimer:
      'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0/12). Independent educational resource — not endorsed by Pearson.',
    nonExaminedContextNote:
      'Anglo-Saxon and early Norman campaigns before c1250 provide background context only; Edexcel Option 12 begins at c1250.',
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
        definition: sanitizeReadabilityWords(v.definition),
      });
    }
  }
  return out;
}

const SAFEGUARDING_NOTES = {
  6: 'Teach English Civil War sieges, plunder, and civilian deaths (~3.7% population toll) with factual clarity; distinguish disciplined Parliamentary requisitioning under assessment from local suffering and Clubmen neutralism.',
  11: 'Approach the Charge of the Light Brigade calmly through historical evidence: avoid romanticised Victorian verse alone and focus on command confusion, terrain, and eyewitness reporting.',
  13: 'Approach twentieth-century Total War, civilian casualties, and Conscientious Objectors with solemn balance; present tribunal debates neutrally under statutory impartiality duties without asking pupils to roleplay shaming tribunals.',
  14: 'Teach the Battle of the Somme (1916) and Pals Battalion community losses with solemn dignity—avoid gratuitous medical gore and balance Haig historiography fairly.',
  15: 'Handle the 2003 Iraq War, 15 February 2003 Hyde Park protests, roadside IED injuries, and the 2016 Chilcot Inquiry with strict political impartiality, evaluating primary evidence cleanly.',
  18: 'Teach South Hallsville School (10 Sept 1940) and the Bethnal Green Tube disaster (3 March 1943, 173 dead) with solemn dignity and historical care; focus on official safety responses and class inequality rather than sensationalising panic.',
};

function buildTeacherGuidanceSidecar() {
  const lessonsObj = {};
  unitData.lessons.forEach((l, idx) => {
    lessonsObj[l.id] = {
      curriculum_link: l.teacher_notes.curriculum_link,
      hinge_question: l.enquiry,
      hinge_guidance: sanitizeReadabilityWords(l.narrative_blocks[4].level_4),
      misconceptions: l.teacher_notes.misconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality: SAFEGUARDING_NOTES[idx] || null,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'Pearson Edexcel GCSE (9–1) History Paper 1 Option 12: Warfare and British society, c1250–present and London and the Second World War, 1939–45 (1HI0/12).',
      disciplinary_threads:
        'Section A Historic Environment (16 marks: Q1 Two Features [4m], Q2a Source Utility [8m], Q2b Follow-Up Investigation [4m]) + Section B Thematic Study (36 marks: Q3 Similarity/Difference [4m], Q4 Explain Why [12m], Q5 OR Q6 Evaluative Judgement [16m + 4 SPaG]).',
      non_specialist_summary:
        'Option 12 pairs an eight-hundred-year thematic sweep (Medieval, Early Modern, Industrial, Modern) with a detailed Historic Environment study of wartime London (1939–45). Anchor teaching around five recurring thematic lenses—weaponry and technology, command and tactics, recruitment and training, logistics and transport, and civilian experience and reporting—while training students on KT 5.2 local versus national wartime sources for Section A.',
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
    const fc = Array.isArray(l.four_corners) ? l.four_corners[0] : l.four_corners;
    const st1 = l.workbook_stages[1]?.title || l.workbook_stages[0]?.title || 'key evidence';
    const st3 = l.workbook_stages[3]?.title || l.workbook_stages[2]?.title || 'wider context';
    const stanceDefs = [
      {
        label: 'STRONGLY AGREE',
        title: 'Strongly Agree',
        detail: `${fc.for_arg} Primary case focus: ${st1}.`,
      },
      {
        label: 'AGREE WITH QUALIFICATION',
        title: 'Agree with Qualification',
        detail: `${fc.for_arg} However, ${st3} shows additional pressures also mattered.`,
      },
      {
        label: 'DISAGREE WITH QUALIFICATION',
        title: 'Disagree with Qualification',
        detail: `${fc.against_arg} Although ${st1} played a part, wider causes outweigh it.`,
      },
      {
        label: 'STRONGLY DISAGREE',
        title: 'Strongly Disagree',
        detail: `${fc.against_arg} Crucial evidence from ${st3} overturns the opening claim.`,
      },
    ];
    out[l.id] = {
      enquiry: fc.statement,
      corners: stanceDefs.map((c, idx) => ({
        ...CORNER_STYLES[idx],
        label: c.label,
        title: c.title,
        detail: sanitizeReadabilityWords(c.detail),
        starter: `&ldquo;Our corner (${c.title}) is strongest on this judgement because ${sanitizeReadabilityWords(c.detail).charAt(0).toLowerCase()}${sanitizeReadabilityWords(c.detail).slice(1).replace(/\.$/, '')}.&rdquo;`,
      })),
    };
  });
  return `/**
 * ARENA FOUR CORNERS: Warfare and British society, c1250–present & London WWII (warfare_british_society)
 * 22 Curated Evaluative Historical Debates across Key Topics 1–5 (1HI0/12).
 */
export const WARFARE_BRITISH_SOCIETY_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

// Strict Ethical Pedagogy: ALL 22 Standoffs are framed as analytical Historiographical Evaluation Duels
function buildArenaStandoffsJs() {
  const out = {};
  unitData.lessons.forEach((l) => {
    const st = l.standoff;
    const sideA = sanitizeReadabilityWords(st.side_a || '');
    const sideB = sanitizeReadabilityWords(st.side_b || '');
    out[l.id] = {
      title: st.prompt,
      subtitle: l.title,
      roleA: {
        name: 'Historians Arguing: Case A',
        title: sideA,
        objective: `${sideA} Draw directly upon ${l.workbook_stages[0]?.title || ''} and ${l.workbook_stages[2]?.title || ''}.`,
        starter: `&ldquo;Historical evidence supports Case A (${sideA.split('—')[0].trim()}) because...&rdquo;`,
        keyTerms: l.vocab.slice(0, 4).map((v) => v.term),
      },
      roleB: {
        name: 'Historians Arguing: Case B',
        title: sideB,
        objective: `${sideB} Counter with evidence from ${l.workbook_stages[3]?.title || ''} and ${l.workbook_stages[4]?.title || ''}.`,
        starter: `&ldquo;Conversely, wider evidence favours Case B (${sideB.split('—')[0].trim()}) because...&rdquo;`,
        keyTerms: l.vocab.slice(3, 7).map((v) => v.term),
      },
    };
  });
  return `/**
 * ARENA STANDOFFS: Warfare and British society, c1250–present & London WWII (warfare_british_society)
 * Strict Pedagogical Ethics Standard: Every debate across KT1–KT5 is framed as an analytical
 * Historiographical Evaluation Duel — evaluating competing historical interpretations cleanly.
 */
export const WARFARE_BRITISH_SOCIETY_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 22 Unseen Paper 1 Option 12 Questions across Lessons 1–22
const EXTRA_BANK_ITEMS = [
  {
    lesson: 'lesson_1', qCode: '3', type: '4-Mark Similarity', marks: 4, targetMins: 5,
    questionText: 'Explain one way in which the role of infantry changed between c1250 and c1500.',
    f1: 'At c1250, mounted heavy knights formed the social elite and tactical shock weapon of English armies, while feudal infantry often acted in secondary supporting roles.',
    f2: 'By c1500, paid yeomen longbowmen and dismounted men-at-arms dominated English tactics after victories such as Falkirk (1298) and Agincourt (1415), reducing reliance on expensive cavalry charges.',
  },
  {
    lesson: 'lesson_2', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why medieval warfare placed growing burdens on English civilians between c1250 and c1500.',
    stimulus: ['purveyance and war taxation', 'Scottish and French coastal raids'],
    l1: 'Civilians suffered because kings took their food using purveyance and charged heavy taxes. French and Scottish raids also burned coastal and northern towns.',
    l2: 'Purveyance forced farmers to sell grain, wagons, and livestock to royal agents below market prices, while regular parliamentary subsidies raised cash for the Hundred Years War. Meanwhile, French galley raids on Rye and Winchelsea and Scottish border raids destroyed homes and disrupted trade.',
    l4: '<p>Medieval campaigns burdened English civilians through state financial demands, military requisitioning, and direct enemy raids between c1250 and c1500.</p><p>First, royal purveyance compelled shire farmers to surrender grain, salted meat, and carts to feed campaigning armies at fixed crown rates, often paid slowly by tallies that sparked bitter complaints in Parliament.</p><p>Second, prolonged warfare against Scotland and France forced the Crown to levy repeated parliamentary lay subsidies and poll taxes alongside scutage, draining ordinary village incomes.</p><p>Finally, physical destruction hit frontier and maritime communities directly through Scottish border chevauchées and French galley raids on south coast ports such as Rye, Winchelsea, and Southampton, while commissioners of array drafted local men into county infantry quotas.</p>',
  },
  {
    lesson: 'lesson_3', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why Edward I defeated William Wallace’s army at the Battle of Falkirk in 1298.',
    stimulus: ['Welsh longbowmen', 'mistakes by Scottish cavalry'],
    l1: 'Edward I won at Falkirk because his Welsh longbowmen shot into the Scottish schiltrons until they broke. Also, the Scottish cavalry rode off the field.',
    l2: 'When early English cavalry charges failed against Wallace’s tightly packed 12-foot spear schiltrons, Edward I ordered his Welsh archers to rain arrows onto the static rings, opening huge gaps. At the same time, the Scottish nobility’s small cavalry force fled early, leaving Wallace’s archers and footmen unprotected.',
    l4: '<p>Edward I defeated William Wallace at Falkirk on 22 July 1298 through tactical adaptation using massed longbow fire, combined-arms coordination, and Scottish battlefield weaknesses.</p><p>First, after impulsive English cavalry charges rebounded off Wallace’s four static spear schiltrons, Edward restored order and moved his Welsh longbowmen forward to pour lethal volleys into dense rows lacking overhead shields.</p><p>Second, Scottish cavalry fled the field almost immediately before crossing spears, exposing Wallace’s lighter Scottish archers to annihilation by English knights and stripping the flanks of support.</p><p>Finally, Edward’s larger, balanced host of heavy men-at-arms, crossbowmen, and longbowmen exploited the gaps blown in the schiltrons, riding inside the broken rings to scatter the infantry decisively.</p>',
  },
  {
    lesson: 'lesson_4', qCode: '5', type: '16-Mark + 4 SPaG Evaluative Essay', marks: 16, spag: 4, targetMins: 25,
    questionText: '‘The use of the longbow was the main reason why the English army won the Battle of Agincourt (1415).’ How far do you agree? Explain your answer.',
    stimulus: ['wooden stakes and arrow storms', 'muddy terrain and French errors'],
    l1: 'I partly agree because English longbowmen fired thousands of arrows and set up wooden stakes. However, the muddy ground and poor French leadership also helped Henry V win.',
    l2: 'Massed English longbowmen clearly crippled the French advance: around 5,000 archers behind sharpened stakes poured arrow storms into oncoming cavalry and infantry. However, ploughed waterlogged fields between narrow woodland belts compressed French knights into a jammed crush where they could barely stand up or swing weapons.',
    l4: '<p>While Henry V’s longbowmen delivered the decisive missile pressure and protective hedge at Agincourt in October 1415, geography, mud, and disastrous French command multiplied the bow’s lethal impact.</p><p>First, the longbow played a central role. Outnumbered roughly three or four to one, Henry V deployed around 5,000 archers anchored by sharpened wooden stakes angled outward against cavalry, unleashing relentless arrow volleys that panicked French horses and exhausted heavy men-at-arms stumbling forward.</p><p>Second, however, terrain and weather proved equally vital. Two thick woods pinched the ploughed battlefield narrow, preventing France’s massive host from flanking, while heavy October rain turned soil into thick mud that dragged down plate-armoured knights.</p><p>Finally, fractured French leadership compounded both factors: rival nobles fought for places in the front vanguard, launching poorly coordinated cavalry charges followed by dense infantry waves that trampled retreating riders and left fallen knights helpless before light English archers wielding mallets. Overall, the longbow could only crush such a huge host because terrain and French disorder trapped the enemy inside its killing zone.</p>',
  },
  {
    lesson: 'lesson_5', qCode: '3', type: '4-Mark Difference', marks: 4, targetMins: 5,
    questionText: 'Explain one way in which weapons used in 1700 differed from those used in 1500.',
    f1: 'In c1500, English field forces still relied primarily on yew longbows and close-combat bills alongside early matchlock harquebuses and heavy siege cannon.',
    f2: 'By c1700, longbows had vanished from battlefields, replaced uniformly by flintlock muskets fitted with socket bayonets that let infantry both fire reliably in wet weather and defend against cavalry without separate pikemen.',
  },
  {
    lesson: 'lesson_6', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why Parliament’s New Model Army was more effective than earlier English armies by 1650.',
    stimulus: ['regular pay and national recruitment', 'discipline and merit promotion'],
    l1: 'The New Model Army was better because Parliament paid soldiers regularly and trained them well. Officers were also promoted on skill rather than noble rank.',
    l2: 'Under the Self-Denying Ordinance, Fairfax and Cromwell forged a national 22,000-strong army backed by regular taxation rather than reluctant local county militias. Crucially, soldiers promoted men like cavalry officers on military ability and followed strict moral codes against looting.',
    l4: '<p>Created in February 1645, the New Model Army outperformed earlier royalist and county forces through national organisation, merit promotion, regular pay, and disciplined battlefield training.</p><p>First, passing the Self-Denying Ordinance removed divided aristocratic MPs from command, uniting regional forces into a single 22,000-man national standing force willing to march anywhere under Sir Thomas Fairfax and Oliver Cromwell.</p><p>Second, regular parliamentary assessment taxes paid troops more reliably than royalist treasuries, reducing desertion and empowering strict codes against plunder and swearing.</p><p>Finally, promotion by merit and religious conviction fostered fierce unit cohesion—most visibly in Cromwell’s disciplined Ironsides cavalry, who learned to rally after breaking enemy wings rather than chasing baggage plunder.</p>',
  },
  {
    lesson: 'lesson_7', qCode: '5', type: '16-Mark + 4 SPaG Evaluative Essay', marks: 16, spag: 4, targetMins: 25,
    questionText: '‘Free quarter was the worst hardship experienced by English civilians during the Civil Wars (1642–51).’ How far do you agree? Explain your answer.',
    stimulus: ['free quarter and army plunder', 'monthly tax assessments and town sieges'],
    l1: 'Free quarter was terrible because families had to house and feed soldiers with paper IOUs. However, high taxes and destructive sieges also ruined people’s lives.',
    l2: 'Forced billeting under free quarter drained household larders and provoked violent clashes that spurred Dorset and Wiltshire Clubmen to arm themselves. Yet monthly assessments taxed wealth continuously at unprecedented levels, while drawn-out sieges at Colchester, Bristol, and Basing House levelled suburbs and spread deadly typhus.',
    l4: '<p>While forced free quarter provoked widespread daily resentment and triggered Clubmen resistance, relentless financial taxation and catastrophic town sieges inflicted broader and longer-lasting hardship across Civil War Britain.</p><p>First, free quarter hit rural households harshly: unpaid soldiers quartered in family cottages ate winter grain and seized horses in return for paper IOUs, driving neutralist Clubmen bands in Somerset and Dorset to bar both armies.</p><p>Second, Parliament’s weekly and monthly assessments alongside excise taxes on beer and salt extracted far more money overall than medieval lay subsidies, while Royalist fines crippled defeated estates.</p><p>Finally, urban sieges and disease caused the sharpest human misery: garrisons burned suburbs outside Worcester and Colchester to clear lines of fire, typhus swept crowded towns, and roughly 3.7 per cent of England’s population perished. Overall, free quarter caused intense rural friction, yet taxation and siege destruction scarred the widest cross-section of society.</p>',
  },
  {
    lesson: 'lesson_8', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why Parliament won the Battle of Naseby in 1645.',
    stimulus: ['Oliver Cromwell’s cavalry', 'numerical superiority'],
    l1: 'Parliament won at Naseby because Cromwell controlled his horsemen and attacked the Royalist foot soldiers. Parliament also had many more soldiers than Charles I.',
    l2: 'Numbering roughly 14,000 men against Charles I’s 9,000, Fairfax hid reserves behind a ridge so Royalists underestimated his strength. While Prince Rupert’s Royalist horse chased Parliament’s baggage train off the field, Cromwell rallied his Ironsides after routing Langdale and attacked the King’s exposed infantry.',
    l4: '<p>Parliament crushed Charles I’s main field army at Naseby on 14 June 1645 through superior numbers, disciplined New Model cavalry, and astute use of terrain.</p><p>First, Fairfax commanded roughly 14,000 seasoned troops against barely 9,000 Royalists, enabling a deep reserve line to blunt initial Royalist infantry gains under Philip Skippon.</p><p>Second, command discipline on the cavalry wings proved decisive: after Prince Rupert routed Henry Ireton’s horse, he lost control as troopers looted the baggage train, whereas Oliver Cromwell checked his pursuit after breaking Marmaduke Langdale and wheeled inward against the Royalist centre.</p><p>Finally, Fairfax placed his main line just behind a gentle ridge slope, masking his troop strength and artillery until combat locked, trapping the surviving Royalist foot in encirclement.</p>',
  },
  {
    lesson: 'lesson_9', qCode: '3', type: '4-Mark Similarity', marks: 4, targetMins: 5,
    questionText: 'Explain one way in which technology changed the role of cavalry between 1700 and 1900.',
    f1: 'Between 1700 and 1900, steel bayonets and infantry squares already checked unsupported horsemen, as seen against French cuirassiers at Waterloo in 1815.',
    f2: 'By the late nineteenth century, long-range rifled breech-loaders, smokeless cordite, and Maxim machine guns turned open cavalry charges suicidal, confining horsemen to scouting and mounted-infantry dismounted fire.',
  },
  {
    lesson: 'lesson_10', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why public attitudes toward the British Army began to change after 1854.',
    stimulus: ['William Howard Russell’s reporting', 'Edward Cardwell’s reforms'],
    l1: 'Public attitudes changed because W.H. Russell wrote honest reports in The Times from the Crimean War, and Cardwell later abolished bad practices like flogging and buying commissions.',
    l2: 'Using the new electric telegraph, Russell’s dispatches and Roger Fenton’s photographs showed ordinary readers that ordinary troops suffered frostbite and muddling aristocratic generals. Later, Edward Cardwell’s reforms ended commission purchase, cut enlistment terms, and linked regiments to local counties, lifting respectability.',
    l4: '<p>Public attitudes toward the British Army shifted sharply between 1854 and 1900 because rapid war journalism stripped away aristocratic illusions while Cardwell’s reforms improved soldiers’ conditions and reputation.</p><p>First, William Howard Russell’s telegraph reports in The Times during the 1854–55 Crimean War exposed freezing trenches, cholera, and the reckless Light Brigade blunder, winning middle-class sympathy for neglected redcoats.</p><p>Second, Roger Fenton’s 1855 photographs and rising cheap daily newspapers brought empire campaigns directly into British homes, swinging public sentiment between outrage over mismanagement and patriotic enthusiasm.</p><p>Finally, Edward Cardwell’s 1868–74 reforms ended the corrupt purchase of officer commissions, stopped peacetime flogging, raised pay, and built county-linked barracks, making army service far more respectable for working-class families.</p>',
  },
  {
    lesson: 'lesson_11', qCode: '5', type: '16-Mark + 4 SPaG Evaluative Essay', marks: 16, spag: 4, targetMins: 25,
    questionText: '‘The arrival of Blücher’s Prussian army was the most important reason for Allied victory at Waterloo (1815).’ How far do you agree? Explain your answer.',
    stimulus: ['Blücher’s flank attack', 'Wellington’s reverse-slope tactics'],
    l1: 'Blücher’s Prussians were crucial because they attacked Napoleon’s right flank in the afternoon and forced him to split his troops. However, Wellington’s infantry squares also held off the French all day.',
    l2: 'Prussian pressure from 4.30 pm forced Napoleon to divert his Young Guard and reserves to defend Plancenoit, starving his main assault on Wellington. Yet Wellington had already sheltered his infantry behind the Mont-Saint-Jean reverse slope and held Hougoumont and La Haye Sainte long enough for Blücher to arrive.',
    l4: '<p>While Marshal Blücher’s timely Prussian flank assault decisively broke Napoleon’s numerical balance at Waterloo on 18 June 1815, Wellington’s reverse-slope defensive mastery and French tactical blunders were equally essential.</p><p>First, Prussian arrival transformed survival into victory. Marching through mud after Ligny, Blücher’s corps attacked Plancenoit from 4.30 pm, pinning Napoleon’s Young Guard reserves and precipitating French collapse after 7.30 pm.</p><p>Second, however, without Wellington’s defensive discipline the Anglo-Allied army would have broken long before dusk. Sheltering his foot behind the Mont-Saint-Jean ridge cut French Grand Battery casualties, while solid infantry squares and fortified Hougoumont repelled Ney’s unsupported cavalry charges.</p><p>Finally, Napoleon’s delayed morning start—waiting for wet ground to dry—alongside Ney’s poorly supported horse assaults wasted precious hours. Overall, Wellington’s tactical endurance created the stalemate that Blücher’s arrival turned into total defeat.</p>',
  },
  {
    lesson: 'lesson_12', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why the Charge of the Light Brigade took place at Balaclava in 1854.',
    stimulus: ['Lord Raglan’s unclear written order', 'rivalry between British commanders'],
    l1: 'The Charge happened because Lord Raglan’s written message from the ridge was confusing and Captain Nolan pointed down the wrong valley. Also, Lords Lucan and Cardigan hated each other.',
    l2: 'From high Sapoune Ridge, Raglan saw Russian forces hauling captured redoubt guns away and wrote an urgent order lacking clear landmarks for Lord Lucan in the valley. Bitter personal rivalry between Lucan and his brother-in-law Lord Cardigan prevented calm questioning, while Nolan’s impatient gesture aimed the Light Brigade toward the main Russian battery.',
    l4: '<p>The tragic Charge of the Light Brigade on 25 October 1854 stemmed from poor terrain visibility, an ambiguous written command, and toxic aristocratic rivalry.</p><p>First, topography divided vision: sitting high on Sapoune Ridge, Lord Raglan spotted Russians removing captured naval guns from Causeway Heights, whereas Lord Lucan down in North Valley could see only the heavily defended Russian battery straight ahead.</p><p>Second, Raglan’s fourth hurried note omitted compass bearings or clear hill names, creating fatal ambiguity once delivered by Captain Louis Nolan.</p><p>Finally, bitter aristocratic feud crippled communication: Lucan and his brother-in-law Lord Cardigan loathed one another, so after Nolan snapped angrily toward the valley end, neither commander clarified the target before 670 horsemen rode into crossfire from three sides.</p>',
  },
  {
    lesson: 'lesson_13', qCode: '3', type: '4-Mark Difference', marks: 4, targetMins: 5,
    questionText: 'Explain one way in which guerrilla warfare in the late twentieth and early twenty-first centuries differed from conventional warfare in 1914.',
    f1: 'In 1914, large uniformed national armies clashed openly along fixed geographic front lines using mass artillery, trenches, and formal infantry assaults.',
    f2: 'By the early twenty-first century, asymmetric insurgents lacked uniform, blended into civilian cities, and relied on hidden roadside IEDs and hit-and-run ambushes rather than open pitched battles.',
  },
  {
    lesson: 'lesson_14', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why government control over British civilians increased sharply during the two World Wars.',
    stimulus: ['Military Service Acts and conscription', 'DORA, rationing and censorship'],
    l1: 'Government control grew because ministers brought in conscription in 1916 and 1939 to keep armies full. They also controlled food with rationing and censored newspapers.',
    l2: 'Heavy casualties in France forced Parliament to pass the 1916 Military Service Act, compelling millions of men to fight while tribunals judged Conscientious Objectors. Under DORA in WW1 and the Emergency Powers Act in WW2, Whitehall seized factories, imposed blackouts, directed women’s war work, and rationed food and petrol.',
    l4: '<p>Total industrial warfare forced the British state to expand dramatically into private lives between 1914 and 1945 to sustain manpower, industrial output, and home-front morale.</p><p>First, manpower demands overwhelmed voluntary recruitment: the 1916 Military Service Acts and wider 1939–41 conscription drafted millions of men—and later unmarried women—while tribunals examined ~16,000 WW1 and ~60,000 WW2 Conscientious Objectors.</p><p>Second, economic survival demanded total resource planning through DORA (1914) and WW2 rationing, shifting civilian factories to shells, restricting pub hours, and converting parks and gardens under Dig for Victory.</p><p>Finally, fear of panic and espionage led ministers to censor letters, control BBC news, evacuate cities, and manage civilian morale directly.</p>',
  },
  {
    lesson: 'lesson_15', qCode: '5', type: '16-Mark + 4 SPaG Evaluative Essay', marks: 16, spag: 4, targetMins: 25,
    questionText: '‘General Haig’s leadership was the main reason for high British casualties at the Battle of the Somme (1916).’ How far do you agree? Explain your answer.',
    stimulus: ['Haig’s attrition strategy and walking-pace orders', 'failure of preliminary artillery and German dugouts'],
    l1: 'Haig was partly to blame because he insisted on massive frontal attacks and walked Pals battalions straight into machine guns. However, weak shells and strong German chalk dugouts also caused terrible casualties.',
    l2: 'Haig prioritised wearing down German reserves and pressed attacks into November mud despite 57,470 casualties on Day One. Yet British artillery fired high proportions of dud and shrapnel shells rather than heavy high-explosive blasts, leaving deep German chalk bunkers and barbed wire intact across sweeping chalk slopes.',
    l4: '<p>While General Sir Douglas Haig’s persistence in attritional frontal assaults amplified losses across five months at the Somme, faulty artillery shells, deep German fortifications, and inexperienced Kitchener battalions were equally responsible for the slaughter.</p><p>First, Haig’s strategic choices drove casualties higher. Committed to relieving Verdun through attrition, he accepted optimistic artillery forecasts before 1 July and kept launching costly local assaults into autumn rain long after breakthrough hopes faded.</p><p>Second, however, Britain’s fledgling industrial artillery lacked precision: 1.5 million preliminary shells contained too many light shrapnel rounds and duds that bounced off uncut wire, while German troops sheltered 30 feet underground inside deep chalk dugouts and scrambled up in seconds once bombardment lifted.</p><p>Finally, Rawlinson’s inexperienced Pals battalions marched slowly in predictable lines carrying 66-pound packs across bare uphill slopes, leaving no room for small-unit tactical initiative. Only later battles saw combined creeping barrages, light Lewis guns, and Mark I tanks repair early structural weaknesses.</p>',
  },
  {
    lesson: 'lesson_16', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why British forces found it difficult to maintain peace in Iraq after the swift 2003 invasion.',
    stimulus: ['disbanding the Iraqi army', 'roadside IEDs and sectarian insurgency'],
    l1: 'Peace was hard to keep because coalition leaders disbanded the Iraqi army, leaving angry soldiers without jobs. Militia fighters also planted roadside bombs called IEDs.',
    l2: 'While precision stealth bombs and Challenger 2 tanks toppled Saddam’s regime within weeks, Coalition Provisional Authority decisions to disband Iraq’s army and Ba’ath police flooded towns with unemployed armed men. Armed Sunni and Shia militias turned Basra into a lethal asymmetric warzone of hidden IEDs, straining limited British troops and bomb-disposal teams.',
    l4: '<p>After swiftly crushing conventional Iraqi forces in March–April 2003, British troops faced a fierce years-long insurgency in southern Iraq due to political missteps, asymmetric IED tactics, and under-resourced post-war planning.</p><p>First, the Coalition Provisional Authority’s May 2003 decision to dissolve Iraq’s 400,000-strong army and civil ministries created an instant security vacuum and drove trained soldiers into armed militias.</p><p>Second, insurgents bypassed Western high-tech air superiority by hiding improvised explosive devices along supply roads in Basra, forcing Royal Logistic Corps EOD operators into constant life-or-death bomb clearance.</p><p>Finally, weak pre-war reconstruction planning and growing domestic opposition after the failure to uncover WMD stockpiles—later criticised in the 2016 Chilcot Report—undermined long-term legitimacy on Basra’s streets.</p>',
  },
  // KT5 Section A Lessons 17-22: 4-Mark Two Features Questions
  {
    lesson: 'lesson_17', qCode: '1', type: '4-Mark Two Features (Section A)', marks: 4, targetMins: 5,
    questionText: 'Describe two features of London’s civil defence preparations in 1939.',
    f1: 'One feature was mass child evacuation under Operation Pied Piper from 1 September 1939. Over 600,000 London schoolchildren, mothers, and teachers left main rail terminals for safer rural billets.',
    f2: 'A second feature was household blackout and shelter distribution run by ARP wardens. Families received 38 million gas masks, taped windows against shatter, covered every chink of light after dusk, and assembled corrugated-iron Anderson shelters in gardens.',
  },
  {
    lesson: 'lesson_18', qCode: '1', type: '4-Mark Two Features (Section A)', marks: 4, targetMins: 5,
    questionText: 'Describe two features of the V1 and V2 attacks on London in 1944–45.',
    f1: 'One feature was that both weapons were unmanned German vengeance missiles launched after D-Day. V1 flying bombs carried a loud pulse-jet engine whose sudden silence gave civilians seconds to dive for cover before detonation.',
    f2: 'A second feature was the supersonic speed of V2 ballistic rockets, which arrived faster than sound with zero siren warning. On 25 November 1944, a single V2 obliterated the Woolworths store on New Cross Road in Deptford, killing 168 people.',
  },
  {
    lesson: 'lesson_19', qCode: '1', type: '4-Mark Two Features (Section A)', marks: 4, targetMins: 5,
    questionText: 'Describe two features of communal air-raid sheltering in wartime London.',
    f1: 'One feature was the improvised conversion of Underground stations once East Enders pushed past initial government bans in September 1940. Authorities installed three-tier metal bunks, medical posts, and ticket passes for thousands nightly.',
    f2: 'A second feature was extreme overcrowding in large basement depots such as Stepney’s Fruit and Wool Exchange ("Mickey’s Shelter"), where up to 5,000 residents gathered beneath Michael Davies’s voluntary canteen and safety marshals.',
  },
  {
    lesson: 'lesson_20', qCode: '1', type: '4-Mark Two Features (Section A)', marks: 4, targetMins: 5,
    questionText: 'Describe two features of London’s leisure and workplace survival during the Blitz.',
    f1: 'One feature was stubborn continuation of daily work and late-night entertainment despite sirens. Docks unloaded convoys, underground workshops ran shifts, and cramped dancehalls like the Café de Paris drew couples until a March 1941 bomb killed 34 inside.',
    f2: 'A second feature was official cultural support to steady civic resolve without silencing anxiety. Pianist Dame Myra Hess staged daily lunchtime concerts inside the emptied National Gallery while ENSA troupes toured factories and Underground stations.',
  },
  {
    lesson: 'lesson_21', qCode: '1', type: '4-Mark Two Features (Section A)', marks: 4, targetMins: 5,
    questionText: 'Describe two features of London’s home-front leadership response during the Second World War.',
    f1: 'One feature was visible royal solidarity after Buckingham Palace took nine bomb hits between 1940 and 1941. Touring bombed Stepney terraces, Queen Elizabeth remarked that she could "look the East End in the face", boosting public respect.',
    f2: 'A second feature was secret subterranean command paired with civic self-sufficiency. Winston Churchill directed military chiefs beneath reinforced concrete in the Cabinet War Rooms, while Londoners grew potatoes and raised pigs inside Victoria Park and the Tower of London dry moat.',
  },
  {
    lesson: 'lesson_22', qCode: '1', type: '4-Mark Two Features (Section A)', marks: 4, targetMins: 5,
    questionText: 'Describe two features of wartime censorship and propaganda in London, 1939–45.',
    f1: 'One feature was tight Ministry of Information control over photography, newspapers, and newsreels to preserve morale and hide intelligence. Official releases highlighted St Paul’s standing amid smoke while suppressing panic or exact V2 landing locations.',
    f2: 'A second feature was sharp private contrast preserved in Mass Observation diaries and local borough files. While propaganda posters proclaimed "London Can Take It", secret home intelligence reports recorded bitter working-class anger over West End shelter inequality and looting.',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  for (const item of EXTRA_BANK_ITEMS) {
    if (item.marks === 4) {
      const full = `${item.f1}<br><br>${item.f2}`;
      lessonsObj[item.lesson] = [
        {
          id: `wb_${item.lesson}_extra_q${item.qCode}`,
          mockId: 'wb_12_practice',
          qCode: item.qCode,
          mockTitle: 'Edexcel-Style Paper 1 Option 12 Practice Station',
          paperCode: 'Option 12 (1HI0/12)',
          type: item.type,
          marks: 4,
          targetMins: 5,
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: full,
          model_tiers: {
            tier_2m: {
              title: '2/4 Basic Point / Single Detail',
              score: '2 / 4 Marks',
              level: 'Level 1 / Partial Support',
              text: `${item.f1.split('.')[0]}.<br><br>${item.f2.split('.')[0]}.`,
              verdict: '2/4 marks — Valid identification; add specific dates, weapons, shelters, or named examples to both parts for 4/4.',
            },
            tier_4m: {
              title: '4/4 Grade 9 Exam ★',
              score: '4 / 4 Marks',
              level: 'Full Marks (Pearson Benchmark)',
              badge: 'Edexcel Benchmark',
              text: full,
              verdict: '4/4 marks — Fully developed with accurate Paper 1 Option 12 historical evidence.',
            },
          },
          pdfUrl: '/pdfs/warfare_british_society_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/warfare_british_society_mastery_pack_FULL.pdf',
        },
      ];
    } else if (item.marks === 12) {
      lessonsObj[item.lesson] = [
        {
          id: `wb_${item.lesson}_extra_q4`,
          mockId: 'wb_12_practice',
          qCode: '4',
          mockTitle: 'Edexcel-Style Paper 1 Option 12 Practice Station',
          paperCode: 'Option 12 (1HI0/12)',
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
              verdict: 'Level 1 (3/12) — Valid general points; add precise Option 12 evidence and explicit causal links.',
            },
            tier_6m: {
              title: '6/12 Stimulus-Bound',
              score: '6 / 12 Marks',
              level: 'Level 2 (Stimulus Cap)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 2 (6/12) — Accurate detail on both stimulus bullets; note stimulus-only answers are capped at 8/12 without a third independent factor.',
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
          pdfUrl: '/pdfs/warfare_british_society_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/warfare_british_society_mastery_pack_FULL.pdf',
        },
      ];
    } else {
      lessonsObj[item.lesson] = [
        {
          id: `wb_${item.lesson}_extra_q5`,
          mockId: 'wb_12_practice',
          qCode: '5',
          mockTitle: 'Edexcel-Style Paper 1 Option 12 Practice Station',
          paperCode: 'Option 12 (1HI0/12)',
          type: item.type,
          marks: 16,
          spagMarks: 4,
          targetMins: 25,
          questionText: item.questionText,
          stimulus: item.stimulus,
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_4m: {
              title: '4/16 Simple Judgement',
              score: '4 / 16 Marks (+1 SPaG)',
              level: 'Level 1 (General Assertions)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 (4/16) — Recognises both sides in everyday language; add precise Option 12 evidence and judgement criteria.',
            },
            tier_8m: {
              title: '8/16 Stimulus-Bound Balance',
              score: '8 / 16 Marks (+2–3 SPaG)',
              level: 'Level 2 (Stimulus Cap)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 2 (8/16) — Sound knowledge on both bullets, needing independent own knowledge and sustained criteria.',
            },
            tier_16m: {
              title: '16/16 + 4 SPaG Grade 9 ★',
              score: '20 / 20 Marks (16 + 4 SPaG)',
              level: 'Level 4 Top + High SPaG',
              badge: 'Edexcel Benchmark',
              text: item.l4,
              verdict: 'Level 4 (16/16 + 4/4 SPaG) — Sustained criteria-based thesis weighing three factors with accurate Tier-3 terminology.',
            },
          },
          pdfUrl: '/pdfs/warfare_british_society_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/warfare_british_society_mastery_pack_FULL.pdf',
        },
      ];
    }
  }

  return `/**
 * Paper 1 Option 12 (1HI0/12): Warfare and British society, c1250–present & London in WWII, 1939–45
 * Unseen Additional Practice Question Bank across Lessons 1–22.
 *
 * Strictly calibrated to:
 *  - Paper 1 Section B Thematic Tariffs (L1–L16): Q3 4m, Q4 12m, Q5/Q6 16m + 4 SPaG
 *  - Paper 1 Section A Historic Environment Tariffs (L17–L22): Q1 4m Two Features
 *  - Zero question duplication with data/warfare_british_society.json or Printed Pupil Workbooks
 */
export const MOCK_BANK_WARFARE_BRITISH_SOCIETY = ${JSON.stringify({ warfare_british_society: lessonsObj }, null, 2)};\n`;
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
    `✅ Built all Option 12 sidecars & engine banks: ${tl.milestones.length} timeline milestones, ${Object.values(sa.lessons).reduce((a, b) => a + b.length, 0)} Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
