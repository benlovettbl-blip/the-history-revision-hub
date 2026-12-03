/**
 * Deterministic Sidecar & Engine Bank Compiler for `migrants_britain` (Paper 1 Option 13: 1HI0/13)
 *
 * Writes ONLY `migrants_britain`-scoped files:
 *  1. data/timelines/migrants_britain.json (+ public/data/timelines/...)
 *  2. data/stage_answers/migrants_britain.json (+ public/data/stage_answers/...)
 *  3. data/mindmaps/migrants_britain.json (+ public/data/mindmaps/...)
 *  4. data/spec_trees/migrants_britain.json (+ public/data/spec_trees/...)
 *  5. data/glossary/migrants_britain.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/migrants_britain.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/migrants_britain.js
 *  8. src/engine/arena_standoffs/migrants_britain.js
 *  9. src/engine/mock_exam_bank_migrants_britain.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'migrants_britain';

const unitData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'),
);
const specData = JSON.parse(
  fs.readFileSync(
    path.join(ROOT, 'public', 'data', 'specifications', 'paper1_13_migrants_britain.json'),
    'utf8',
  ),
);

function sanitizeReadabilityWords(s) {
  return String(s || '')
    .replace(/\borganized\b/gi, 'organised')
    .replace(/\bMetropolitan Police\b/gi, 'London police')
    .replace(/\bmetropolitan\b/gi, 'London')
    .replace(/\bprecedents?\b/gi, 'examples')
    .replace(/\benclaves?\b/gi, 'quarters')
    .replace(/\bubiquitous\b/gi, 'widespread');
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
    url: '/images/migrants_britain/atlas/mb_atlas_era_1_2_medieval_early_modern.svg',
    caption: 'Reference Map: Medieval & Early Modern Migration Routes & Settlement Hubs (c800–c1700).',
  },
  kt2: {
    url: '/images/migrants_britain/atlas/mb_atlas_era_1_2_medieval_early_modern.svg',
    caption: 'Reference Map: Medieval & Early Modern Migration Routes & Settlement Hubs (c800–c1700).',
  },
  kt3: {
    url: '/images/migrants_britain/atlas/mb_atlas_era_3_industrial_empire_1700_1900.svg',
    caption: 'Reference Map: Industrial Britain, Imperial Shipping Lanes & Migrant Hubs (c1700–c1900).',
  },
  kt4: {
    url: '/images/migrants_britain/atlas/mb_atlas_era_4_modern_commonwealth_1900_present.svg',
    caption: 'Reference Map: Global Commonwealth, Wartime & European Migration to Modern Britain (c1900–present).',
  },
  kt5: {
    url: '/images/migrants_britain/atlas/mb_atlas_era_5_notting_hill_1948_70.svg',
    caption: 'Reference Map: Street-Level Historic Environment Plan of Notting Hill (W11 / W10, c1948–c1970).',
  },
};

const RAW_MILESTONES = [
  // KT1: Medieval England (6 milestones)
  {
    era: 'kt1', stream: 'empire_war', date: '865–878', shortDate: '865–878',
    shortTitle: 'Great Army & the Danelaw',
    title: 'Great Heathen Army Invasion & Danelaw Settlement',
    specTag: 'KT 1.1 • Viking Settlement', lessonIndex: 0, stageNum: 2,
    catalyst: 'Shortage of Norwegian and Danish ploughland met England’s rich lowland soil, sheep pastures, and silver mints.',
    turningPoint: 'Landing in 865 under Halfdan and Ivar, Scandinavian forces agreed the 878 Danelaw boundary with King Alfred and farmed fifteen eastern and northern shires.',
    impact: 'Over 1,500 ‘-by’ and ‘-thorpe’ village names, thriving Five Borough towns, and everyday Old Norse words permanently reshaped English life.',
    bridgeToNext: 'Where the Ouse and Foss met in Yorkshire, Viking York grew into England’s second city.',
    keyAgents: ['Halfdan & Ivar', 'King Alfred', 'Guthrum'], vocabIdx: [0, 1],
  },
  {
    era: 'kt1', stream: 'economic_opportunity', date: '866–954', shortDate: '866–954',
    shortTitle: 'Viking Jorvik & Coppergate',
    title: 'Scandinavian Jorvik & Global Trade Along Coppergate',
    specTag: 'KT 1.3 • Case Study: York', lessonIndex: 3, stageNum: 3,
    catalyst: 'Capturing Anglian Eoforwic in November 866 gave Scandinavian rulers tidal river access down the Ouse and Humber to the North Sea.',
    turningPoint: 'Viking rulers laid out planned ‘-gate’ streets like Coppergate where smiths, cobblers, and antler-carvers traded Baltic amber, Rhineland jars, Asian silk, and Samarkand coins.',
    impact: 'Allied with the Archbishop of York and striking bilingual silver pennies, Anglo-Danish Jorvik swelled to 10,000–15,000 residents.',
    bridgeToNext: 'In 1066, an elite invasion from northern France replaced Anglo-Danish earls nationwide.',
    keyAgents: ['Ivar the Boneless', 'King Guthfrith', 'Eric Bloodaxe'], vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'empire_war', date: '1066–1086', shortDate: '1066–86',
    shortTitle: 'Norman Conquest & Domesday',
    title: 'Battle of Hastings, 500 Castles & Feudal Land Transfer',
    specTag: 'KT 1.1 • Norman Conquest', lessonIndex: 0, stageNum: 4,
    catalyst: 'Edward the Confessor’s childless death in January 1066 led Duke William of Normandy to invade with papal backing and 7,000 French warriors.',
    turningPoint: 'Defeating Harold II at Hastings on 14 October 1066, fewer than 20,000 French newcomers seized 95 per cent of English land by the 1086 Domesday Book.',
    impact: 'Around 500 castles, urban French boroughs, Latin royal courts, and Anglo-Norman French reshaped England from the top down.',
    bridgeToNext: 'Needing cash loans for stone castles when Christians were barred from usury, William I invited Rouen Jews.',
    keyAgents: ['William I', 'Tenants-in-Chief', 'French Burgesses'], vocabIdx: [3, 4],
  },
  {
    era: 'kt1', stream: 'religion_persecution', date: 'c1070–1290', shortDate: '1070–1290',
    shortTitle: 'Royal Finance to Expulsion',
    title: 'Jewish Communities From Rouen Invitation to 1290 Expulsion',
    specTag: 'KT 1.1 & 1.2 • Finance & 1290', lessonIndex: 2, stageNum: 1,
    catalyst: 'Invited from Rouen around 1070 to supply royal cash loans, financiers like Aaron of Lincoln and Licoricia of Winchester funded abbeys and castles.',
    turningPoint: 'False blood-libel slurs, the March 1190 York tower massacre, crushing royal tallages, and the 1275 Statute of Jewry ruined communities as Edward I turned to Lombard bankers.',
    impact: 'In July 1290 Edward I signed Europe’s first nationwide Edict of Expulsion, banishing around 3,000 surviving English Jews for 366 years.',
    bridgeToNext: 'Italian Lombard bankers and Flemish weavers now took centre stage in royal economic policy.',
    keyAgents: ['Licoricia of Winchester', 'Aaron of Lincoln', 'Edward I'], vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'economic_opportunity', date: '1303–1337', shortDate: '1303–37',
    shortTitle: 'Carta Mercatoria & Weavers',
    title: 'Carta Mercatoria, Lombard Street & Edward III’s Flemish Weavers',
    specTag: 'KT 1.1 • Wool & Bankers', lessonIndex: 1, stageNum: 2,
    catalyst: 'Exporting raw wool fleeces to Flanders and buying back expensive cloth drained profit while kings needed foreign credit.',
    turningPoint: 'Edward I’s 1303 Carta Mercatoria protected Hanseatic Steelyard and Lombard traders, and Edward III’s 1331–37 letters invited Flemish master weaver John Kempe.',
    impact: 'Flemish looms turned England into Europe’s premier cloth exporter while Italian banking houses named Lombard Street.',
    bridgeToNext: 'Guild jealousy and plague labour shortages tested relations during the 1381 Peasants’ Revolt.',
    keyAgents: ['Edward III', 'John Kempe', 'Riccardi & Bardi'], vocabIdx: [1, 2, 3],
  },
  {
    era: 'kt1', stream: 'government_law', date: '1381–1440', shortDate: '1381–1440',
    shortTitle: '1381 Revolt & Alien Subsidy',
    title: 'Flemish Massacre (1381), Denization & 1440 Alien Subsidy',
    specTag: 'KT 1.2 • Alien Status', lessonIndex: 2, stageNum: 3,
    catalyst: 'Post-Black Death labour shortages welcomed European artisans, yet London guilds resented independent Flemish workshops.',
    turningPoint: 'Rebels murdered 40–60 Flemings in June 1381, while Parliament formalised ‘alien’ property bars, paid Letters of Denization, and the 1440 Alien Subsidy tax.',
    impact: 'Tax rolls recorded over 16,000 peaceful foreign-born residents across every English county alongside periodic London riots.',
    bridgeToNext: 'After Henry VIII broke with Rome, Protestant Reformation wars transformed England into a religious sanctuary.',
    keyAgents: ['Flemish Weavers', 'Crown Chancery', 'London Guilds'], vocabIdx: [3, 4, 5],
  },

  // KT2: Early Modern England (6 milestones)
  {
    era: 'kt2', stream: 'community_activism', date: '1507–1547', shortDate: '1507–47',
    shortTitle: 'John Blanke & Free Africans',
    title: 'Royal Trumpeter John Blanke & Free Africans in Tudor England',
    specTag: 'KT 2.1 • Migrants From Africa', lessonIndex: 4, stageNum: 2,
    catalyst: 'Expanding trade with Iberia, North Africa, and West Africa brought over 300 documented Africans to Tudor England before plantation slavery.',
    turningPoint: 'Court trumpeter John Blanke petitioned Henry VIII in 1507 to double his daily wage to 16d, while diver Jacques Francis salvaged cannon off Portsmouth in 1547.',
    impact: 'Baptism records and parish rolls prove Black Tudors like Reasonable Blackman and Mary Fillis lived and married as free parishioners.',
    bridgeToNext: 'In London’s workshops, however, apprentice anger exploded on Evil May Day in 1517.',
    keyAgents: ['John Blanke', 'Jacques Francis', 'Mary Fillis'], vocabIdx: [2, 3],
  },
  {
    era: 'kt2', stream: 'government_law', date: '1517–1550', shortDate: '1517–50',
    shortTitle: 'Evil May Day & Austin Friars',
    title: 'Evil May Day Riot (1517) & Charter of the Stranger Churches (1550)',
    specTag: 'KT 2.2 • Authorities & Churches', lessonIndex: 5, stageNum: 2,
    catalyst: 'On 1 May 1517 around 1,000 London apprentices rioted against Flemish, French, and Italian artisans before royal cannon restored order.',
    turningPoint: 'Once England turned Protestant, Edward VI’s July 1550 charter founded self-governing Dutch and French Stranger Churches at Austin Friars and Threadneedle Street.',
    impact: 'Stranger elders funded their own poor relief and schools, shielding Protestant newcomers from English parish resentment.',
    bridgeToNext: 'Declining Kentish towns soon petitioned Elizabeth I to invite Flemish and Walloon weavers.',
    keyAgents: ['Edward VI', 'Elizabeth I', 'Stranger Elders'], vocabIdx: [0, 1],
  },
  {
    era: 'kt2', stream: 'economic_opportunity', date: '1561–1575', shortDate: '1561–75',
    shortTitle: 'Sandwich & Canterbury Revival',
    title: 'Flemish & Walloon ‘New Draperies’ in Sandwich and Canterbury',
    specTag: 'KT 2.3 • Case Study: Kent', lessonIndex: 6, stageNum: 2,
    catalyst: 'Silted Sandwich harbour and shrine-less Canterbury needed new trades just as Spain’s Duke of Alba persecuted Low Countries Protestants.',
    turningPoint: 'Invited in 1561 (Sandwich) and 1575 (Canterbury Cathedral’s Western Crypt), Strangers wove light bays, says, and silk while introducing celery and carrot market gardening.',
    impact: 'Migrants grew to a third of Sandwich, employed over 1,000 English spinners in Canterbury, and relocated peacefully when 1582 retail caps arose.',
    bridgeToNext: 'Under the Stuarts, Dutch engineers and global trading charters widened migration further.',
    keyAgents: ['Flemish Strangers', 'Walloon Silk Weavers', 'Queen Elizabeth I'], vocabIdx: [0, 1, 3],
  },
  {
    era: 'kt2', stream: 'economic_opportunity', date: '1600–1656', shortDate: '1600–56',
    shortTitle: 'East India, Fens & Readmission',
    title: 'East India Company (1600), Vermuyden’s Fens & 1656 Jewish Return',
    specTag: 'KT 2.1 & 2.2 • Trade & Readmission', lessonIndex: 4, stageNum: 4,
    catalyst: 'Oceanic charters founded the East India Company (1600) bringing early ayahs and lascars, while Charles I hired Dutch engineer Cornelius Vermuyden in 1626.',
    turningPoint: 'Vermuyden drained 40,000+ Fenland acres despite ‘Fen Tiger’ sabotage, and in 1655–56 Rabbi Menasseh ben Israel persuaded Oliver Cromwell to allow Jewish resettlement.',
    impact: 'Sephardic Jewish merchants opened London’s Creechurch Lane synagogue in 1656, ending 366 years of exclusion.',
    bridgeToNext: 'In October 1685 Louis XIV’s Revocation triggered early modern Britain’s largest refugee wave.',
    keyAgents: ['Cornelius Vermuyden', 'Menasseh ben Israel', 'Oliver Cromwell'], vocabIdx: [4, 6],
  },
  {
    era: 'kt2', stream: 'religion_persecution', date: 'Oct 1685', shortDate: '1685',
    shortTitle: 'Huguenots & the Royal Bounty',
    title: 'Revocation of the Edict of Nantes & 50,000 Huguenot Refugees',
    specTag: 'KT 2.3 • Case Study: Huguenots', lessonIndex: 7, stageNum: 2,
    catalyst: 'Following brutal dragonnades, Louis XIV revoked the Edict of Nantes in October 1685, outlawing Protestantism across France.',
    turningPoint: 'Between 40,000 and 50,000 French réfugiés crossed the Channel, aided by £40,000–£64,000+ raised in English parish churches for the Royal Bounty.',
    impact: 'Settling Spitalfields, Soho, Canterbury, and Wandsworth, Huguenots gave English the word ‘refugee’ and built thirty London churches.',
    bridgeToNext: 'Huguenot silk looms, silversmiths, and capital soon powered Britain’s financial revolution.',
    keyAgents: ['French Huguenots', 'James II', 'William III & Mary II'], vocabIdx: [0, 2, 3],
  },
  {
    era: 'kt2', stream: 'economic_opportunity', date: '1694–1724', shortDate: '1694–1724',
    shortTitle: 'Silk Boom & Bank of England',
    title: 'Spitalfields Silk, Bank of England (1694) & Portal Banknotes',
    specTag: 'KT 2.2 & 2.3 • Financial Impact', lessonIndex: 7, stageNum: 4,
    catalyst: 'After Dutch Prince William III took the throne in 1688, Dutch, Sephardic Jewish, and Huguenot capital flowed into London.',
    turningPoint: 'Huguenots multiplied English silk exports twentyfold, subscribed £104,000 to launch the 1694 Bank of England under first Governor Sir John Houblon, and won banknote paper contracts under Henri de Portal (1724).',
    impact: 'Shared Protestantism and industrial brilliance allowed seamless Huguenot assimilation within three generations.',
    bridgeToNext: 'After 1750 steam mills, transatlantic slavery, and Empire transformed migration’s global scale.',
    keyAgents: ['Sir John Houblon', 'Paul de Lamerie', 'Henri de Portal'], vocabIdx: [4, 5, 6],
  },

  // KT3: 18th & 19th Century Britain (6 milestones)
  {
    era: 'kt3', stream: 'community_activism', date: '1772–1789', shortDate: '1772–89',
    shortTitle: 'Somerset Ruling & Equiano',
    title: 'Somerset Case (1772), Ignatius Sancho & Olaudah Equiano (1789)',
    specTag: 'KT 3.1 • Slavery & Abolition', lessonIndex: 8, stageNum: 2,
    catalyst: 'Profits from transatlantic slavery and 1783 Black Loyalist arrivals brought 10,000–15,000 Black residents to Georgian London, Liverpool, and Bristol.',
    turningPoint: 'Lord Mansfield’s June 1772 Somerset ruling barred forced deportation into colonial slavery, Ignatius Sancho voted in Westminster (1774), and Olaudah Equiano published his 1789 Narrative.',
    impact: 'First-hand Black writing and nationwide lecture tours mobilised mass abolitionist petitions ahead of the 1807 and 1833 Acts.',
    bridgeToNext: 'Across the Irish Sea, industrial jobs and catastrophic potato blight triggered mass migration.',
    keyAgents: ['James Somerset', 'Olaudah Equiano', 'Ignatius Sancho'], vocabIdx: [2, 3],
  },
  {
    era: 'kt3', stream: 'economic_opportunity', date: '1845–1851', shortDate: '1845–51',
    shortTitle: 'An Gorta Mór & Liverpool',
    title: 'Great Irish Famine, 300,000 Liverpool Arrivals & Dr Duncan',
    specTag: 'KT 3.3 • Case Study: Liverpool', lessonIndex: 10, stageNum: 2,
    catalyst: 'Potato blight during An Gorta Mór (1845–52) met cheap Irish Sea steamer tickets to Britain’s premier cotton and transshipment port.',
    turningPoint: 'Nearly 300,000 Irish migrants landed at Liverpool in 1847 alone; 22.3 per cent of Liverpool was Irish-born by 1851, while Vauxhall cellar typhus prompted appointing Britain’s first MOH, Dr Duncan.',
    impact: 'Over 805,000 Irish-born workers lived across Britain by 1861, digging canals and railways and electing Liverpool MP T.P. O’Connor from 1885.',
    bridgeToNext: 'Open Victorian borders and expanding civil liberties also drew European revolutionaries and Chartists.',
    keyAgents: ['Dr William Duncan', 'Kitty Wilkinson', 'T.P. O’Connor'], vocabIdx: [0, 2, 4],
  },
  {
    era: 'kt3', stream: 'community_activism', date: '1848–1857', shortDate: '1848–57',
    shortTitle: 'Cuffay, Marx & Mary Seacole',
    title: 'Chartist Leader William Cuffay (1848), Karl Marx & Mary Seacole',
    specTag: 'KT 3.1 & 3.2 • Politics & Culture', lessonIndex: 9, stageNum: 2,
    catalyst: 'Zero peacetime border controls (1826–1905) and working-class democratic campaigns placed migrants at the centre of Victorian public life.',
    turningPoint: 'Black tailor William Cuffay chaired London Chartism in 1848, Karl Marx moved to Soho in 1849, and Jamaican-Scottish nurse Mary Seacole funded her Crimean ‘British Hotel’ and 1857 memoir.',
    impact: 'Working-class solidarity and popular admiration coexisted with hostile Punch cartoons and 1852 Stockport anti-Irish riots.',
    bridgeToNext: 'Opening the Suez Canal in 1869 multiplied Asian and African maritime settlement across UK docklands.',
    keyAgents: ['William Cuffay', 'Karl Marx', 'Mary Seacole'], vocabIdx: [1, 2, 3],
  },
  {
    era: 'kt3', stream: 'empire_war', date: '1869–1892', shortDate: '1869–92',
    shortTitle: 'Suez Canal, Lascars & Naoroji',
    title: 'Lascar Crews, Hackney’s Ayahs’ Home, Pitt St & MP Dadabhai Naoroji',
    specTag: 'KT 3.1 & 3.2 • Empire & Orientalism', lessonIndex: 8, stageNum: 3,
    catalyst: 'Opening the Suez Canal in 1869 halved India-to-Britain steam voyages while Blue Funnel and Elder Dempster ships linked Shanghai and West Africa to Liverpool.',
    turningPoint: 'Tens of thousands of lascars, Kru sailors, and Chinese seamen anchored Tiger Bay, Limehouse, and Pitt Street Chinatown; Hackney’s Ayahs’ Home sheltered dismissed nannies; Dadabhai Naoroji won Finsbury in 1892.',
    impact: 'Despite 1823 Merchant Shipping Act pay discrimination and imperial Orientalism, Britain’s first mosques (1889) and Asian MP transformed Victorian Britain.',
    bridgeToNext: 'From 1881, violent Tsarist pogroms drove over 120,000 Ashkenazi Jews to East London.',
    keyAgents: ['Ayahs & Lascars', 'Kru Sailors', 'Dadabhai Naoroji'], vocabIdx: [4, 5],
  },
  {
    era: 'kt3', stream: 'religion_persecution', date: '1881–1898', shortDate: '1881–98',
    shortTitle: 'Pogroms & Jewish East End',
    title: 'Russian Pogroms, Jews’ Free School, Sweating & 1889 Strike',
    specTag: 'KT 3.3 • Case Study: East End', lessonIndex: 11, stageNum: 2,
    catalyst: 'Tsar Alexander II’s 1881 assassination unleashed violent Pale of Settlement pogroms and the 1882 May Laws.',
    turningPoint: '120,000–150,000 Ashkenazi Jews settled in Britain; Whitechapel garment workshops kept Saturday Shabbat, JFS anglicised 4,000 children, 59 Brick Lane became a synagogue, and 10,000 tailors struck in 1889.',
    impact: 'Communal charities kept families off parish poor relief while Michael Marks (1884) and writer Israel Zangwill (1892) enriched British commerce and literature.',
    bridgeToNext: 'East End rent hikes and cottage demolitions soon fuelled Britain’s first mass anti-alien lobby.',
    keyAgents: ['Moses Angel (JFS)', 'Israel Zangwill', 'East End Tailors'], vocabIdx: [0, 2, 3, 5],
  },
  {
    era: 'kt3', stream: 'government_law', date: '1901–1905', shortDate: '1901–05',
    shortTitle: 'British Brothers & 1905 Act',
    title: 'British Brothers’ League (1901) & Passage of the Aliens Act (1905)',
    specTag: 'KT 3.3 & 4.1 • End of Open Door', lessonIndex: 12, stageNum: 1,
    catalyst: 'Railway clearances and ‘key-money’ rents in Stepney let MP Major Evans-Gordon and the 1901 British Brothers’ League gather 45,000 signatures.',
    turningPoint: 'Following the 1902–03 Royal Commission, Arthur Balfour’s Aliens Act (1905) empowered port officers to refuse ‘undesirable’ poor steerage passengers while keeping a refugee asylum clause.',
    impact: 'Ended eighty years of open Victorian borders and inaugurated modern parliamentary immigration control.',
    bridgeToNext: 'Two World Wars soon brought Belgian refugees, Kindertransport children, and Allied Polish squadrons.',
    keyAgents: ['Major Evans-Gordon', 'Arthur Balfour', 'Port Officers'], vocabIdx: [0, 3],
  },

  // KT4: Modern Britain (6 milestones)
  {
    era: 'kt4', stream: 'empire_war', date: '1914–1947', shortDate: '1914–47',
    shortTitle: 'Kindertransport & Polish Act',
    title: 'Belgian Refugees, 1919 Riots, Kindertransport & 1947 Polish Act',
    specTag: 'KT 4.1 • World Wars & Sanctuary', lessonIndex: 12, stageNum: 2,
    catalyst: 'Two World Wars uprooted European civilians and mobilised millions of Empire and Allied troops alongside shameful 1919 port seamen’s riots.',
    turningPoint: 'Britain rescued ~250,000 Belgians (1914), nearly 10,000 unaccompanied Jewish children on the 1938–39 Kindertransport, and settled 160,000 Poles under the 1947 Polish Resettlement Act.',
    impact: 'Refugee scientists and doctors like Ernst Chain (penicillin) and Ludwig Guttmann (1948 Paralympics) transformed British medicine and sport.',
    bridgeToNext: 'In summer 1948 shared Commonwealth citizenship and NHS founding launched the Windrush era.',
    keyAgents: ['Kindertransport Children', 'No. 303 Squadron', 'Ludwig Guttmann'], vocabIdx: [1, 2],
  },
  {
    era: 'kt4', stream: 'economic_opportunity', date: 'June–July 1948', shortDate: '1948',
    shortTitle: 'Windrush, CUKC & the NHS',
    title: 'Empire Windrush (22 June), 1948 Nationality Act & NHS Launch (5 July)',
    specTag: 'KT 4.1 & 4.2 • Windrush & NHS', lessonIndex: 13, stageNum: 1,
    catalyst: 'Post-war reconstruction left Britain short of over one million workers just as 1947 Indian Partition and decolonisation reshaped the Empire.',
    turningPoint: 'HMT Empire Windrush docked at Tilbury on 22 June 1948, the British Nationality Act confirmed CUKC rights for 800 million citizens, and the NHS launched on 5 July 1948.',
    impact: 'Irish builders, Caribbean and Irish nurses, Barbados transport crews, and South Asian doctors (30%+ of 1970s hospital doctors) rebuilt modern Britain.',
    bridgeToNext: 'Informal housing and job colour bars soon sparked both restrictive visas and civil-rights boycotts.',
    keyAgents: ['Windrush Generation', 'NHS Nurses & Doctors', 'London Transport'], vocabIdx: [0, 2],
  },
  {
    era: 'kt4', stream: 'community_activism', date: 'Apr–Aug 1963', shortDate: '1963',
    shortTitle: 'Bristol Bus Boycott Victory',
    title: 'Paul Stephenson, Guy Bailey & the 1963 Bristol Bus Boycott',
    specTag: 'KT 4.3 • Case Study: Bristol', lessonIndex: 14, stageNum: 3,
    catalyst: 'Shut into St Paul’s by housing bars, Bristol’s 3,000 Caribbean residents faced a state-owned Bristol Omnibus and local TGWU ban on Black bus crews.',
    turningPoint: 'Roy Hackett, Owen Henry, and Paul Stephenson used Guy Bailey’s cancelled April 1963 interview to launch a four-month boycott backed by students, Tony Benn, and Learie Constantine.',
    impact: 'Victory on 28 August 1963 hired Sikh graduate Raghbir Singh and Jamaican conductors, directly inspiring Wilson’s 1965 Race Relations Act and 1968 St Paul’s Festival.',
    bridgeToNext: 'Westminster now paired anti-discrimination statutes with ever tighter Commonwealth entry laws.',
    keyAgents: ['Paul Stephenson', 'Roy Hackett & Guy Bailey', 'Raghbir Singh'], vocabIdx: [1, 3, 4, 5],
  },
  {
    era: 'kt4', stream: 'government_law', date: '1962–1981', shortDate: '1962–81',
    shortTitle: 'Immigration & Race Laws',
    title: '1962–81 Immigration Curbs vs 1965, 1968 & 1976 Race Relations Acts',
    specTag: 'KT 4.1 & 4.2 • Twin Legal Tracks', lessonIndex: 13, stageNum: 3,
    catalyst: 'Political pressure—heightened by Enoch Powell’s April 1968 ‘Rivers of Blood’ speech—pushed MPs to curb non-white entry while addressing domestic discrimination.',
    turningPoint: 'The 1962/1968 Commonwealth Acts, 1971 ‘patrial’ Immigration Act, and 1981 Nationality Act closed free entry, while the 1965, 1968, and 1976 Race Relations Acts outlawed public, housing, job, and indirect discrimination.',
    impact: 'Solo earners reunited families permanently before curbs bit, while Rock Against Racism (1978) confronted National Front street marches.',
    bridgeToNext: 'In August 1972 Idi Amin’s 90-day expulsion tested British sanctuary and transformed Leicester.',
    keyAgents: ['Roy Jenkins', 'CARD & RAR', 'Enoch Powell'], vocabIdx: [0, 1, 4],
  },
  {
    era: 'kt4', stream: 'economic_opportunity', date: '1972–1987', shortDate: '1972–87',
    shortTitle: 'Leicester Golden Mile & Grunwick',
    title: 'Ugandan Asians (1972), Imperial Typewriters, Grunwick & Golden Mile',
    specTag: 'KT 4.2 & 4.3 • Case Study: Leicester', lessonIndex: 15, stageNum: 4,
    catalyst: 'After Idi Amin expelled Uganda’s Asians in August 1972, Leicester City Council’s 15 September Uganda Argus warning advert ironically drew 10,000+ refugees to the city.',
    turningPoint: 'Workers fought unequal quotas at Imperial Typewriters (1974) and under Jayaben Desai at Grunwick (1976–78), defeated the National Front, and turned Belgrave Road into the thriving ‘Golden Mile’.',
    impact: 'Leicester launched Europe’s largest Diwali lights (1983) and in 1987 elected Keith Vaz MP alongside Diane Abbott, Paul Boateng, and Bernie Grant.',
    bridgeToNext: 'After 2004 EU enlargement and global conflicts reshaped settlement across rural towns and cities.',
    keyAgents: ['Ugandan Asians', 'Jayaben Desai', 'Keith Vaz'], vocabIdx: [1, 2, 3, 4],
  },
  {
    era: 'kt4', stream: 'government_law', date: '1999–2021', shortDate: '1999–2021',
    shortTitle: 'Macpherson, EU A8 & Brexit',
    title: 'Macpherson Report (1999), 2004 EU Enlargement, Windrush Scandal & Brexit',
    specTag: 'KT 4.1 & 4.2 • 21st-Century Britain', lessonIndex: 12, stageNum: 5,
    catalyst: 'Stephen Lawrence’s 1993 murder exposed policing failures while May 2004 EU enlargement opened UK jobs to eight Eastern European states.',
    turningPoint: 'Macpherson condemned ‘institutional racism’ (1999), 800,000+ Polish and Baltic workers settled cities and market towns like Boston, 2018 exposed the Windrush Scandal, and Brexit introduced a 2021 points visa system.',
    impact: 'Modern Britain emerged as a plural society led across NHS medicine, culture, Olympic sport (Mo Farah), City Halls, and No. 10.',
    bridgeToNext: 'Zooming into Section A examines Notting Hill (c1948–c1970) street by street.',
    keyAgents: ['Doreen & Neville Lawrence', 'Polish EU Workers', 'Windrush Campaigners'], vocabIdx: [5, 6],
  },

  // KT5: Historic Environment — Notting Hill, c1948–c1970 (6 milestones)
  {
    era: 'kt5', stream: 'economic_opportunity', date: '1948–1963', shortDate: '1948–63',
    shortTitle: 'W11 HMOs, Rachman & NHHT',
    title: 'Subdivided HMOs, Peter Rachman’s Empire & Notting Hill Housing Trust',
    specTag: 'KT 5.1 • Housing & Rachmanism', lessonIndex: 16, stageNum: 3,
    catalyst: 'Barred from Kensington council flats by five-year residency rules and ‘Whites Only’ signs, Caribbean rail and hospital staff rented subdivided Colville and Golborne HMOs.',
    turningPoint: 'Exploiting the 1957 Rent Act, slum landlord Peter Rachman harassed sitting tenants with dogs and charged Black families £4–£6 per room—prompting Bruce Kenrick to found the Notting Hill Housing Trust in 1963.',
    impact: 'NHHT rehoused nearly 1,000 people in five years, inspired Shelter (1966), and forced criminal bans on tenant harassment in 1964–65.',
    bridgeToNext: 'Meanwhile, Caribbean grocers, shebeens, and pardner pools built community life across Portobello and All Saints Road.',
    keyAgents: ['Peter Rachman', 'Bruce Kenrick', 'Pearl Jephcott'], vocabIdx: [0, 2, 3, 4],
  },
  {
    era: 'kt5', stream: 'community_activism', date: '1955–1968', shortDate: '1955–68',
    shortTitle: 'All Saints Rd, Music & Pardner',
    title: 'Portobello Market, Shebeens, Pardner Schemes & All Saints Road',
    specTag: 'KT 5.1 • Culture & Self-Help', lessonIndex: 17, stageNum: 5,
    catalyst: 'Cramped HMO kitchens, pub colour bars, and high-street bank mortgage refusals pushed Caribbean Londoners to build independent institutions.',
    turningPoint: 'Portobello stalls sold yams and saltfish, Duke Vin (1955) and Count Suckle powered basement blues dances, weekly ‘pardner’ draws funded house deposits, and Frank Crichlow opened El Rio (1959) and the Mangrove at 8 All Saints Road (1968).',
    impact: 'Turned W11 into a vibrant hub of calypso (Lord Kitchener), steelpan (Russ Henderson), ska, and Black homeownership.',
    bridgeToNext: 'In late August 1958, far-right gangs and ‘sus’ policing ignited seven nights of street violence.',
    keyAgents: ['Frank Crichlow', 'Lord Kitchener & Count Suckle', 'Pardner Bankers'], vocabIdx: [0, 1, 2, 6],
  },
  {
    era: 'kt5', stream: 'religion_persecution', date: '29 Aug–15 Sept 1958', shortDate: 'Aug–Sept 1958',
    shortTitle: 'Notting Hill Riots (1958)',
    title: 'Seven Nights of Racist Riots, Blenheim Defence & Salmon Sentences',
    specTag: 'KT 5.1 • 1958 Riots', lessonIndex: 18, stageNum: 2,
    catalyst: 'Colin Jordan’s White Defence League at 74 Princedale Road and Union Movement rallies incited Teddy Boy gangs amid ‘Keep Britain White’ slogans.',
    turningPoint: 'Following attacks on Majbritt and Raymond Morrison at Latimer Road (29–30 Aug), 300–400-strong white mobs hurled iron bars and petrol bombs until Caribbean residents defended Blenheim Crescent and Justice Salmon jailed nine youths for four years.',
    impact: 'Halted mass Teddy Boy rampages, yet police reports still dismissed racism as ‘hooliganism’ and MPs pushed toward the 1962 Immigration Act.',
    bridgeToNext: 'Nine months later, an unsolved racist murder on Southam Street united 1,200 mourners.',
    keyAgents: ['Majbritt Morrison', 'Blenheim Defenders', 'Mr Justice Salmon'], vocabIdx: [2, 3, 5],
  },
  {
    era: 'kt5', stream: 'community_activism', date: 'May–Oct 1959', shortDate: '1959',
    shortTitle: 'Kelso Cochrane & Mosley Lost',
    title: 'Murder of Kelso Cochrane (May 1959) & Mosley’s Election Defeat (Oct)',
    specTag: 'KT 5.1 • Cochrane & 1959 Poll', lessonIndex: 18, stageNum: 4,
    catalyst: 'On 17 May 1959 Antiguan carpenter Kelso Cochrane was fatally stabbed by white youths at Southam Street and Golborne Road; police claimed ‘robbery’ and convicted nobody.',
    turningPoint: 'The Interracial Committee led 1,200 Black and white mourners to Kensal Green Cemetery (6 June), and in October 1959 North Kensington voters crushed Oswald Mosley into last place (8.1%, lost deposit).',
    impact: 'Dignified cross-racial solidarity defeated fascist hopes of race war and drove Mosley back into exile.',
    bridgeToNext: 'Claudia Jones’s journalism and Carnival turned resilience into cultural triumph.',
    keyAgents: ['Kelso Cochrane', 'Interracial Committee', 'North Kensington Voters'], vocabIdx: [4, 6],
  },
  {
    era: 'kt5', stream: 'community_activism', date: 'Jan 1959–Sept 1966', shortDate: '1959–66',
    shortTitle: 'Claudia Jones & Carnival Born',
    title: 'West Indian Gazette (1958), 1959 Hall Carnival & 1966 Street Parade',
    specTag: 'KT 5.1 • Gazette & Carnival', lessonIndex: 19, stageNum: 2,
    catalyst: 'Determined to heal morale after the 1958 riots (‘A people’s art is the genesis of their freedom’), Trinidadian activist Claudia Jones mobilised Caribbean artists and readers.',
    turningPoint: 'Jones staged the BBC-televised indoor Caribbean Carnival at St Pancras Town Hall on 30 January 1959; in September 1966 Rhaune Laslett’s street fayre and Russ Henderson’s steelband marched down Portobello Road.',
    impact: 'Grew with 1970s Jamaican sound systems under Leslie Palmer into Europe’s largest street festival, the Notting Hill Carnival.',
    bridgeToNext: 'On All Saints Road in 1969–70, twelve fruitless police raids sparked a historic Old Bailey showdown.',
    keyAgents: ['Claudia Jones', 'Rhaune Laslett', 'Russ Henderson'], vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt5', stream: 'government_law', date: 'Aug–Dec 1970', shortDate: '1970',
    shortTitle: 'Mangrove Nine Old Bailey Win',
    title: '9 August Protest March & Acquittal of the Mangrove Nine (Dec 1970)',
    specTag: 'KT 5.1 & 5.2 • Mangrove Nine & Archives', lessonIndex: 19, stageNum: 4,
    catalyst: 'PC Frank Pulley’s Notting Hill officers raided Frank Crichlow’s Mangrove Restaurant twelve times without finding drugs while revoking its night licence.',
    turningPoint: 'After 500+ police clashed with 150 marchers on 9 August 1970, Darcus Howe and Altheia Jones-LeCointe defended themselves over 55 days at the Old Bailey, seating two Black jurors and winning riot acquittals for all nine.',
    impact: 'Forced Judge Edward Clarke’s landmark December 1970 admission of ‘evidence of racial hatred on both sides’—preserved across TNA CRIM 1/5261 and HO 325 archives.',
    bridgeToNext: '',
    keyAgents: ['Frank Crichlow', 'Altheia Jones-LeCointe', 'Darcus Howe'], vocabIdx: [3, 4, 5],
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
    courseTitle: 'Migrants in Britain, c800–present & Notting Hill, c1948–c1970',
    eyebrow: 'EDEXCEL GCSE OPTION 13 (PAPER 1) • 5-ERA & 5-FACTOR LIVING TIMELINE • 30 MILESTONES',
    beatLabels: {
      catalyst: '1. Push & Pull Context',
      turningPoint: '2. Migrant Experience & Action',
      impact: '3. Impact & Exam Significance (Q3/Q4/Q5 & Sec A)',
      bridgeBadge: '🔗 Thematic & Chronological Bridge',
    },
    streamFilters: [
      { id: 'economic_opportunity', label: 'Trade, Industry & Jobs' },
      { id: 'religion_persecution', label: 'Religion, Persecution & Refuge' },
      { id: 'government_law', label: 'Crown, Parliament & Laws' },
      { id: 'empire_war', label: 'Conquest, Empire & Wars' },
      { id: 'community_activism', label: 'Culture, Self-Help & Activism' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'KT 1',
        badge: 'ERA 1 • MEDIEVAL',
        pillLabel: 'KT 1: Medieval (c800–1500)',
        title: 'Key Topic 1: c800–c1500 — Migration in Medieval England',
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
        title: 'Key Topic 2: c1500–c1700 — Migration in Early Modern England',
        color: '#6d28d9',
        accent: '#7c3aed',
        softBg: '#f5f3ff',
        softBorder: '#ddd6fe',
      },
      {
        id: 'kt3',
        code: 'KT 3',
        badge: 'ERA 3 • INDUSTRIAL & EMPIRE',
        pillLabel: 'KT 3: Industrial (1700–1900)',
        title: 'Key Topic 3: c1700–c1900 — Migration in 18th- & 19th-Century Britain',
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
        title: 'Key Topic 4: c1900–present — Migration in Modern Britain',
        color: '#1d4ed8',
        accent: '#2563eb',
        softBg: '#eff6ff',
        softBorder: '#bfdbfe',
      },
      {
        id: 'kt5',
        code: 'KT 5',
        badge: 'SECTION A • HISTORIC ENV',
        pillLabel: 'KT 5: Notting Hill (1948–70)',
        title: 'Key Topic 5: Notting Hill, c1948–c1970 (Historic Environment)',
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
// 2. CLASSROOM SPOTLIGHT STAGE ANSWERS (100 Stages, 0 (), Synced Hashes)
// ============================================================================
const STEM_FAMILIES = [
  [
    { badge: 'CAUSAL DRIVER', stem: 'Driven by ____________, ____________ migrated or acted to' },
    { badge: 'KEY MECHANISM', stem: 'Through ____________ and ____________, communities or rulers' },
    { badge: 'DIRECT IMPACT', stem: 'Consequently, ____________ reshaped British life by' },
  ],
  [
    { badge: 'CONTRASTING FORCE', stem: 'Whereas ____________ experienced ____________, ____________ instead' },
    { badge: 'TURNING POINT', stem: 'Once ____________ occurred, ____________ rapidly' },
    { badge: 'SIGNIFICANCE', stem: 'This proved decisive for ____________ by ensuring' },
  ],
  [
    { badge: 'TRIGGER', stem: 'Triggered by ____________, ____________ confronted' },
    { badge: 'DECISIVE ACTION', stem: 'By combining ____________ with ____________, migrants achieved' },
    { badge: 'LONG-TERM LEGACY', stem: 'Over time, ____________ transformed Britain through' },
  ],
  [
    { badge: 'CORE FEATURE', stem: 'A defining feature of ____________ was ____________, which' },
    { badge: 'STATE & PUBLIC', stem: 'In response to ____________, authorities or locals' },
    { badge: 'HUMAN CONSEQUENCE', stem: 'For migrant families, ____________ meant that' },
  ],
  [
    { badge: 'CHALLENGE FACED', stem: 'Faced with ____________, ____________ organised to' },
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
          bullet: 'Completes Paper 1 Option 13 across c800–present and Notting Hill c1948–c1970',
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
          bullet: `Anchor specific names, communities, and dates from ${stripParens(wb.date)} for top-level marks`,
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
  '1.1': [0, 1],
  '1.2': [2],
  '1.3': [3],
  '2.1': [4],
  '2.2': [5],
  '2.3': [6, 7],
  '3.1': [8],
  '3.2': [9],
  '3.3': [10, 11],
  '4.1': [12],
  '4.2': [13],
  '4.3': [14, 15],
  '5.1': [16, 17, 18],
  '5.2': [19],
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
    1: { label: 'KT1: Medieval (c800–1500)', dateChip: 'c800–1500', side: 'left', color: '#92400e', search: 'Danelaw' },
    2: { label: 'KT2: Early Modern (1500–1700)', dateChip: 'c1500–1700', side: 'right', color: '#6d28d9', search: 'Huguenots' },
    3: { label: 'KT3: Industrial (1700–1900)', dateChip: 'c1700–1900', side: 'left', color: '#0f766e', search: 'Liverpool' },
    4: { label: 'KT4: Modern (1900–present)', dateChip: 'c1900–present', side: 'right', color: '#1d4ed8', search: 'Windrush' },
    5: { label: 'KT5: Notting Hill (1948–70)', dateChip: 'c1948–1970', side: 'left', color: '#b91c1c', search: 'Mangrove Nine' },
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
      const shortSubTitle = trunc(`${code} ${top.title}`, 38);
      const q2Chain = primaryLesson.workbook_stages
        .slice(0, 3)
        .map((s) => trunc(s.title, 22))
        .join(' → ');

      // Build Ring-3 nodes across mapped lessons (each Ring-3 node has <= 3 Ring-4 claims, each with 2 Ring-5 twigs)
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
                { suffix: `l${lIdx + 1}`, stages: [0, 2, 4], label: trunc(lObj.title.replace(/^KT\s*[\d.& ]+:\s*(Case Study:\s*)?/i, ''), 38) },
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
            const tagPool = ktNum === 5 ? ['Feature', 'Utility', 'Follow-Up', 'Context'] : ['Cause', 'Experience', 'Impact', 'Compare'];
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
    optionCode: '1HI0/13',
    paperType: 'Paper 1',
    paperLabel: 'Paper 1 · Option 13 (Thematic Study & Historic Environment)',
    courseTitle: 'Migrants in Britain, c800–present and Notting Hill, c1948–c1970',
    examDateBoundary: 'c800–present & Notting Hill c1948–c1970',
    disclaimer:
      'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0/13). Independent educational resource — not endorsed by Pearson.',
    contextBoundaryNote:
      'Section A examines ONLY Notting Hill, c1948–c1970 (Q1, Q2a, Q2b); Section B examines thematic change and continuity across c800–present (Q3, Q4, Q5/Q6).',
    root: {
      id: 'root',
      tier: 0,
      label: 'Migrants in Britain, c800–present',
      subLabel: 'Edexcel Option 13 + Notting Hill',
      dateChip: 'c800–present',
      gloss:
        'Twelve centuries of British migration across Medieval, Early Modern, Industrial/Imperial, and Modern eras alongside the Notting Hill Historic Environment (c1948–c1970).',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/migrants_britain.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: '865–1086',
      event: 'Viking Danelaw & Jorvik vs Norman Elite Conquest',
      significance:
        'Contrasts regional Scandinavian peasant farming and Coppergate craft trade in Jorvik with nationwide Norman elite rule (95% land transfer & 500 castles).',
    },
    {
      year: 'c1070–1337',
      event: 'Royal Finance, 1290 Expulsion, Lombard Bankers & Flemish Weavers',
      significance:
        'Shows royal self-interest: inviting Rouen Jews (1070) then expelling them (1290) once Lombards lent cash, while Edward III invited Flemish cloth masters (1331–37).',
    },
    {
      year: '1507–1656',
      event: 'Black Tudors, Stranger Churches (1550), Kentish Towns & 1656 Readmission',
      significance:
        'Free Black Tudors (John Blanke), Dutch/Walloon bays-and-says revival in Sandwich (1561) and Canterbury (1575), Vermuyden’s Fens, and Cromwell’s 1656 Jewish readmission.',
    },
    {
      year: '1685–1724',
      event: '50,000 French Huguenots, Royal Bounty, Spitalfields Silk & 1694 Bank',
      significance:
        'Louis XIV’s 1685 Revocation inspired £64,000+ Royal Bounty charity; Huguenots multiplied silk exports 20× and backed the 1694 Bank of England under Sir John Houblon.',
    },
    {
      year: '1772–1892',
      event: 'Somerset Ruling (1772), Abolitionists, Lascars/Ayahs, Chartism & Naoroji',
      significance:
        'Mansfield’s 1772 ruling, Equiano & Sancho, 1869 Suez lascar/ayah routes, 1848 Chartist leader William Cuffay, Mary Seacole (1857), and first Asian MP Dadabhai Naoroji (1892).',
    },
    {
      year: '1845–1905',
      event: 'Irish Liverpool (1847), Jewish East End (1881+) & the Aliens Act (1905)',
      significance:
        '300,000 Irish Famine arrivals in 1847 Liverpool (Dr Duncan & T.P. O’Connor) and 120,000+ Russian Jews in Whitechapel (JFS & sweating) led via the 1901 BBL to the 1905 Aliens Act.',
    },
    {
      year: '1938–1948',
      event: 'Kindertransport, 1947 Polish Resettlement, Empire Windrush & NHS (1948)',
      significance:
        '10,000 Kindertransport children, 160,000 Poles (1947), 1948 Nationality Act CUKC rights, HMT Empire Windrush (22 June 1948), and NHS/London Transport recruitment.',
    },
    {
      year: '1962–1981',
      event: 'Bristol Bus Boycott (1963), Race Relations Acts (1965–76) & Immigration Curbs',
      significance:
        'Stephenson, Hackett, and Bailey’s 1963 Bristol win spurred the 1965/1968/1976 Race Relations Acts even as 1962/1968/1971/1981 Acts restricted Commonwealth entry.',
    },
    {
      year: '1972–2021',
      event: 'Ugandan Asians in Leicester (1972), Grunwick (1976–78), EU A8 (2004) & Brexit',
      significance:
        'Leicester’s backfiring 1972 Uganda Argus advert, Belgrave’s Golden Mile & Diwali, Jayaben Desai at Grunwick, 1999 Macpherson Report, and 2004 Polish rural-town settlement.',
    },
    {
      year: '1948–1970 (Sec A)',
      event: 'Notting Hill: Rachman/NHHT, All Saints Rd/Pardner, 1958–59, Carnival & Mangrove Nine',
      significance:
        'Colville HMOs, Rachman vs Kenrick’s 1963 NHHT, pardner pools, 1958 Riots & Kelso Cochrane (1959), Mosley’s 8.1% defeat, Claudia Jones & Carnival, and 1970 Mangrove Nine victory.',
    },
  ];

  const fences = {
    1: {
      fence: 'c800–c1500 (Medieval)',
      warn: 'Keep inside c800–c1500: Flemish bays/says in Sandwich (1561) and Huguenots (1685) belong to Early Modern (c1500–c1700), not Medieval.',
    },
    2: {
      fence: 'c1500–c1700 (Early Modern)',
      warn: 'Keep inside c1500–c1700: Edward III’s 1331 Flemish weavers and 1290 Expulsion belong to Medieval; 1881 East End pogroms belong to KT3.',
    },
    3: {
      fence: 'c1700–c1900 (Industrial & Imperial)',
      warn: 'Keep inside c1700–c1900: the Aliens Act (1905), 1919 port riots, and 1948 Windrush belong to Modern Britain (c1900–present).',
    },
    4: {
      fence: 'c1900–present (Modern Britain)',
      warn: 'Keep inside c1900–present for Section B essays; reserve detailed street-level W11 source analysis for Section A unless deployed as a modern example.',
    },
    5: {
      fence: 'c1948–c1970 (Section A: Notting Hill)',
      warn: 'Section A strictly examines Notting Hill c1948–c1970 (Q1 Two Features, Q2a Source Utility, Q2b Follow-Up Archive)—never drift into Bristol or Leicester here.',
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
          title: lesson.title.replace(/^KT\s*[\d.& ]+:\s*/, ''),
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
                    text: `State two specific features from ${lesson.workbook_stages[0].title.toLowerCase()} or ${lesson.workbook_stages[2].title.toLowerCase()}, adding named W11 streets and dates.`,
                  },
                  {
                    label: 'Q2(a) Source Utility (8m)',
                    text: 'Evaluate Content + Notting Hill Context + Provenance (Nature, Origin, Purpose) across BOTH Sources A and B.',
                  },
                  {
                    label: 'Q2(b) Follow-Up (4m)',
                    text: 'Link 1 quoted detail → 1 enquiry question → 1 specific KT 5.2 archive (RBKC Sanitary Register, MEPO 2, 1961 Census, West Indian Gazette) → exact evidence gained.',
                  },
                ]
              : [
                  {
                    label: 'Q3 Similarity / Difference (4m)',
                    text: `Compare ${lesson.visual_story_sheet.datesBadge} directly against another era using specific evidence from BOTH periods.`,
                  },
                  {
                    label: 'Q4 Explain Why (12m)',
                    text: `Write 3 causal PEEL paragraphs connecting ${lesson.workbook_stages[0].title.toLowerCase()} and ${lesson.workbook_stages[3].title.toLowerCase()} plus own knowledge beyond the stimulus.`,
                  },
                  {
                    label: 'Q5 / Q6 Verdict (16m + 4 SPaG)',
                    text: `Weigh economic, religious, government, and cultural factors across centuries to reach a sustained judgement on: ${lesson.enquiry}`,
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
      title: sec.keyTopic,
      dateFence: f.fence,
      outsideFenceWarning: f.warn,
      subTopics,
    };
  });

  return {
    unitId: UNIT_ID,
    optionCode: '1HI0/13',
    paperLabel: 'Paper 1 · Option 13 (Thematic Study & Historic Environment)',
    courseTitle: 'Migrants in Britain, c800–present and Notting Hill, c1948–c1970',
    examDateBoundary: 'c800–present & Notting Hill c1948–c1970',
    disclaimer:
      'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0/13). Independent educational resource — not endorsed by Pearson.',
    nonExaminedContextNote:
      'Roman and early Anglo-Saxon migration before c800 provide background context only; Edexcel Option 13 begins at c800.',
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
  2: 'Approach the March 1190 York massacre, blood-libel accusations, the 1290 Expulsion, and the 1381 murder of Flemish weavers with solemn historical dignity. Emphasise how royal financial expediency and debt scapegoating drove persecution, and never ask pupils to roleplay medieval perpetrators.',
  8: 'Teach Britain’s involvement in transatlantic slavery with solemn dignity and historical accuracy: foreground the agency, legal resistance, and literary leadership of Black Britons such as James Somerset, Olaudah Equiano, and Ignatius Sancho rather than framing enslaved Africans solely as passive victims.',
  11: 'Handle anti-Jewish pogroms in the Tsarist Pale of Settlement and 1901 anti-alien scapegoating sensitively, distinguishing economic housing shortages in Stepney from political scapegoating by the British Brothers’ League.',
  13: 'Teach the 1919 port race riots, Enoch Powell’s 1968 speech, the 1993 racist murder of Stephen Lawrence, and the 2018 Windrush Scandal factually and analytically under statutory political-impartiality duties, highlighting statutory remedies and civic solidarity.',
  18: 'Approach the August–September 1958 Notting Hill Riots, racial slurs in historical court records, the unsolved May 1959 racist murder of Kelso Cochrane, and Oswald Mosley’s fascist campaign with solemn care: frame tasks strictly around historical causation, evidence evaluation, and the dignified 1,200-strong Kensal Green community response—never perpetrator roleplay.',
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
        'Pearson Edexcel GCSE (9–1) History Paper 1 Option 13: Migrants in Britain, c800–present and Notting Hill, c1948–c1970 (1HI0/13).',
      disciplinary_threads:
        'Section A Historic Environment (16 marks: Q1 Two Features [4m], Q2a Source Utility [8m], Q2b Follow-Up Investigation [4m]) + Section B Thematic Study (36 marks: Q3 Similarity/Difference [4m], Q4 Explain Why [12m], Q5 OR Q6 Evaluative Judgement [16m + 4 SPaG]).',
      non_specialist_summary:
        'Option 13 pairs a twelve-hundred-year thematic sweep (Medieval, Early Modern, Industrial/Imperial, Modern) with a street-level Historic Environment study of post-war Notting Hill (c1948–c1970). Anchor teaching around five recurring thematic lenses—economic demand, religious/political refuge, Crown/parliamentary border laws, Empire and war, and migrant self-help and activism—while training students on KT 5.2 local versus national archival sources for Section A.',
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
        starter: `&ldquo;Our corner (${c.label}) mattered most in this enquiry because ${c.summary.charAt(0).toLowerCase()}${c.summary.slice(1).replace(/\.$/, '')}, which directly shaped the historical outcome.&rdquo;`,
      })),
    };
  });
  return `/**
 * ARENA FOUR CORNERS: Migrants in Britain, c800–present & Notting Hill (migrants_britain)
 * 20 Curated Evaluative Historical Debates across Key Topics 1–5 (1HI0/13).
 */
export const MIGRANTS_BRITAIN_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

// Strict Ethical Pedagogy: ALL 20 Standoffs are framed as analytical Historiographical Evaluation Duels (zero perpetrator roleplay!)
function buildArenaStandoffsJs() {
  const out = {};
  unitData.lessons.forEach((l) => {
    const st = l.standoff;
    out[l.id] = {
      title: st.prompt,
      subtitle: l.title,
      roleA: {
        name: `Historians Arguing: ${st.leftSide.title}`,
        title: st.leftSide.points[0],
        objective: st.leftSide.points.join(' '),
        starter: `&ldquo;Historical evidence supports the view that ${st.leftSide.title.toLowerCase()} because...&rdquo;`,
        keyTerms: l.vocab.slice(0, 4).map((v) => v.term),
      },
      roleB: {
        name: `Historians Arguing: ${st.rightSide.title}`,
        title: st.rightSide.points[0],
        objective: st.rightSide.points.join(' '),
        starter: `&ldquo;Conversely, wider evidence suggests ${st.rightSide.title.toLowerCase()} because...&rdquo;`,
        keyTerms: l.vocab.slice(3, 7).map((v) => v.term),
      },
    };
  });
  return `/**
 * ARENA STANDOFFS: Migrants in Britain, c800–present & Notting Hill (migrants_britain)
 * Strict Pedagogical Ethics Standard: Every debate across KT1–KT5 is framed as an analytical
 * Historiographical Evaluation Duel — students NEVER roleplay racists, fascists, or perpetrators.
 */
export const MIGRANTS_BRITAIN_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 20 Unseen Paper 1 Option 13 Questions across Lessons 1–20 (Section B Q3/Q4/Q5 on L1–L16; Section A Q1/Q2a/Q2b on L17–L20)
const EXTRA_BANK_ITEMS = [
  {
    lesson: 'lesson_1', qCode: '3', type: '4-Mark Similarity', marks: 4, targetMins: 5,
    questionText: 'Explain one way in which the causes of Viking migration in the ninth century were similar to the causes of Norman migration in 1066.',
    f1: 'One clear similarity was the pull of England’s rich agricultural land and silver wealth. After 865, warriors of the Great Heathen Army stayed in England to divide fertile lowland ploughland across the Danelaw and profit from thriving burh trade.',
    f2: 'Similarly, in 1066 Duke William recruited 7,000 Norman, Breton, and Flemish soldiers by promising forfeited English estates—transferring 95 per cent of England’s rich manors and silver tax base to roughly 190 tenants-in-chief by 1086.',
  },
  {
    lesson: 'lesson_2', qCode: '5', type: '16-Mark + 4 SPaG Evaluative Essay', marks: 16, spag: 4, targetMins: 25,
    questionText: '‘The need for royal finance was the main reason why European migrants settled in medieval England between c1070 and c1500.’ How far do you agree? Explain your answer.',
    stimulus: ['Jewish communities and Italian Lombard bankers', 'Flemish weavers and the English wool industry'],
    l1: 'I partly agree because kings invited Jewish lenders in 1070 and Lombard bankers later to pay for castles and wars. However, the wool trade also brought lots of Flemish weavers and German Hanseatic merchants.',
    l2: 'Royal finance clearly pulled important migrant financiers: William I invited Rouen Jews around 1070 because Christians could not charge interest, and Edward I and Edward III relied on Lombard families like the Riccardi and Bardi for £100,000 war and castle loans. However, trade and the wool industry drew far larger numbers of artisans and merchants, such as Flemish weavers under Edward III’s 1331–37 protections and German Hanseatic traders at the London Steelyard.',
    l4: '<p>While the monarchy’s urgent need for royal finance directly explains the arrival of specialist Jewish and Italian Lombard financiers, the booming wool trade, skilled craft opportunities, and shared Catholic Christendom drew far broader numbers of European migrants between c1070 and c1500.</p><p>First, royal financial need was decisive for elite credit providers. Barred by Church usury laws from borrowing at interest from Christians, William I invited Jewish families from Rouen around 1070, enabling Aaron of Lincoln and Licoricia of Winchester to fund abbeys and Westminster. When heavy tallages drained Jewish capital, Edward I turned to Christian Lombard houses like the Riccardi and Bardi along Lombard Street, pledging wool customs for £100,000 in castle loans.</p><p>Second, however, England’s wool and cloth economy attracted much larger working populations across provincial towns. Edward III’s 1331 protection for John Kempe and 1337 statute drew hundreds of Flemish weavers to Norwich, Colchester, and York, while German Hanseatic merchants shipped Baltic timber and cloth through London’s Steelyard under the 1303 Carta Mercatoria and post-1348 Black Death labour shortages pulled thousands of Irish, Scottish, and Low Countries workers.</p><p>Finally, England’s place inside Christendom brought continental archbishops like Lanfranc, Cistercian monks at Yorkshire wool abbeys, and Roman Cosmati craftsmen. Overall, royal finance unlocked specialist banking migration, whereas wool, post-plague wages, and trade drove wider medieval settlement.</p>',
  },
  {
    lesson: 'lesson_3', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why medieval Jewish and European migrant communities sometimes experienced hostility in England between c1190 and c1500.',
    stimulus: ['blood-libel accusations and royal debts', 'craft guild rivalry in London'],
    l1: 'Migrants faced hostility because false stories blamed Jews and nobles owed them money, leading to the 1190 York attack and 1290 expulsion. Also, London craft guilds were jealous of Flemish weavers and killed them in 1381.',
    l2: 'First, religious prejudice and noble debt fuelled anti-Jewish violence and expulsion: false blood-libel rumours and crusade fervour sparked the March 1190 York massacre of 150 Jews, while Edward I’s 1275 Statute of Jewry and 1290 Expulsion appeased indebted knights once Lombard credit existed. Second, economic jealousy from London guilds sparked attacks on European craftsmen and merchants, including murdering 40–60 Flemings during the 1381 Peasants’ Revolt and attacking the Hanseatic Steelyard in 1493.',
    l4: '<p>First, toxic religious antisemitism combined with noble indebtedness and royal opportunism destroyed medieval Jewish security. False ‘blood libel’ slurs begun at Norwich (1144) and crusade preaching inflamed mobs who trapped 150 Jews inside York’s tower in March 1190 so debtors could burn loan tallies. Once Henry III’s tallages drained Jewish wealth and Italian Lombards offered alternative loans, Edward I traded the July 1290 Edict of Expulsion for a £116,000 parliamentary tax grant.</p><p>Second, urban guild protectionism repeatedly turned English artisans against privileged European rivals. London’s weavers’ guild resented Edward III allowing Flemish masters independent courts, culminating in rebels slaughtering forty to sixty Flemings in June 1381 using the ‘bread and cheese’ shibboleth, while resentment of low Hanseatic tariffs triggered London apprentices’ 1493 Steelyard raid.</p><p>Finally, wartime politics during the Hundred Years’ War and Wars of the Roses sharpened legal boundaries around ‘aliens’, prompting the 1440 Alien Subsidy tax and anti-Italian riots in London in 1456–57 whenever trade slumped.</p>',
  },
  {
    lesson: 'lesson_4', qCode: '3', type: '4-Mark Difference', marks: 4, targetMins: 5,
    questionText: 'Explain one way in which the experience of Viking migrants in York (c866–1066) was different from the experience of Flemish and Walloon migrants in Sandwich (1561–1600).',
    f1: 'One clear difference was political authority over local trades. In Viking York after 866, Scandinavian newcomers ruled the city directly as kings and leading citizens, striking their own silver coins at Coppergate and trading freely without guild caps.',
    f2: 'By contrast, Flemish and Walloon Strangers in Sandwich arrived as invited guests under Elizabeth I’s 1561 patent, and when English shopkeepers complained in 1569–82 the Privy Council barred non-denizen Strangers from retail trades outside bays, says, and fishing.',
  },
  {
    lesson: 'lesson_5', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why new groups of migrants arrived in England in the period c1500–c1700.',
    stimulus: ['the Reformation and religious persecution in Europe', 'global trading companies'],
    l1: 'New groups came between 1500 and 1700 because Protestant England gave safety to Dutch, Walloon, and Huguenot Protestants fleeing Catholic rulers. Also, new trading companies like the East India Company brought Africans and Indian ayahs and lascars.',
    l2: 'First, England’s emergence as a Protestant nation after Henry VIII and Elizabeth I made it a refuge from Catholic persecution: the Duke of Alba’s 1567 crackdown in Flanders, the 1572 St Bartholomew’s Day Massacre, and Louis XIV’s 1685 Revocation drove thousands of Dutch, Walloon, and Huguenot weavers to England. Second, royal charters for the East India Company (1600) and Royal African Company (1660/72) connected London and Plymouth to Asia and West Africa, bringing Indian ayahs, lascars, and Africans.',
    l4: '<p>First, the Protestant Reformation transformed England from a Catholic kingdom into Europe’s premier sanctuary for persecuted Protestants. When Spain’s Duke of Alba crushed Low Countries Protestants from 1567, followed by France’s 1572 St Bartholomew’s Day Massacre and Louis XIV’s October 1685 Revocation of the Edict of Nantes, tens of thousands of Flemish, Walloon, and 50,000 Huguenot refugees crossed the Channel.</p><p>Second, Tudor maritime trade and Stuart global trading companies forged direct links to Africa and Asia. Iberian links and privateering brought over 300 free Black Tudors—including court trumpeter John Blanke and diver Jacques Francis—before the East India Company (1600) brought South Asian ayahs and lascar seamen and the Royal African Company (1672) expanded involvement in transatlantic slavery.</p><p>Finally, pragmatic state economic and religious shifts drew specialist groups: Romani Gypsies arrived via continental Europe from c1505, Charles I recruited Dutch engineer Cornelius Vermuyden to drain the Fens (1626), and Oliver Cromwell informally readmitted Sephardic Jewish merchants in 1656.</p>',
  },
  {
    lesson: 'lesson_6', qCode: '3', type: '4-Mark Similarity', marks: 4, targetMins: 5,
    questionText: 'Explain one way in which London’s Evil May Day riot (1517) was similar to anti-Flemish violence in London during the Peasants’ Revolt (1381).',
    f1: 'One clear similarity was urban craft resentment against foreign artisans working outside City guild rules. In June 1381, Londoners angry at independent Flemish cloth masters murdered forty to sixty Flemings in Vintry and Southwark.',
    f2: 'Similarly, on Evil May Day (1 May 1517), around 1,000 London apprentices stirred by claims that aliens undercut native livelihoods smashed Flemish shoemakers’ stalls in St Martin le Grand and attacked French and Italian merchants’ homes.',
  },
  {
    lesson: 'lesson_7', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why Flemish and Walloon migrants were largely successful in Sandwich and Canterbury in the sixteenth century.',
    stimulus: ['‘new draperies’ (bays, says and silk)', 'Stranger Churches and royal/civic support'],
    l1: 'Flemish and Walloon migrants succeeded in Sandwich and Canterbury because they wove popular bays, says, and silk that made the towns rich again, and Queen Elizabeth gave them their own churches like Canterbury Cathedral’s crypt.',
    l2: 'First, their specialist textile and market-gardening skills revived two struggling Kentish towns: in silted-up Sandwich (from 1561) they wove top-priced bays and says and grew commercial celery and carrots, while in post-pilgrimage Canterbury (from 1575) 800 Walloon looms wove silk and employed over 1,000 poor English spinners. Second, royal charters and Stranger Churches—in St Clement’s and Canterbury Cathedral’s Western Crypt—let elders fund their own poor relief so they never burdened English ratepayers.',
    l4: '<p>First, Flemish and Walloon weavers brought high-value ‘new draperies’ and market gardening that directly solved acute economic decline in both towns. Invited to silted-up Sandwich in 1561, Strangers trebled harbour customs through lead-sealed bays and says alongside commercial celery and hop growing; invited to post-Reformation Canterbury in 1575, up to 3,000 Walloons ran 800 silk and bombazine looms employing over a thousand poor English women and children.</p><p>Second, supportive royal patents and self-regulating Stranger Churches prevented welfare resentment. Granted St Clement’s in Sandwich and Canterbury Cathedral’s Western Crypt by Elizabeth I and Archbishop Parker, French and Dutch elders policed trade quality and paid both English parish rates and 100 per cent of their own widows’ and sick care.</p><p>Finally, shared Protestant loyalty and flexible Privy Council mediation defused guild friction peacefully: when Sandwich retailers complained in 1569–82, magistrates channelled Strangers strictly into cloth and fishing or onward to Canterbury without violent riots, while Stranger militias marched loyally against the 1588 Spanish Armada.</p>',
  },
  {
    lesson: 'lesson_8', qCode: '3', type: '4-Mark Difference', marks: 4, targetMins: 5,
    questionText: 'Explain one way in which the reception of French Huguenots in the 1680s was different from the reception of Romani Gypsies in Tudor England.',
    f1: 'One stark difference was how authorities and law treated them. Under Henry VIII’s 1530 Egyptians Act and Mary I’s 1554 Act, nomadic Romani Gypsies were branded masterless vagabonds and threatened with deportation or execution.',
    f2: 'By contrast, French Huguenots fleeing Louis XIV in the 1680s received free royal Letters of Denization from Charles II and £40,000–£64,000+ in nationwide Royal Bounty church donations.',
  },
  {
    lesson: 'lesson_9', qCode: '5', type: '16-Mark + 4 SPaG Evaluative Essay', marks: 16, spag: 4, targetMins: 25,
    questionText: '‘Economic opportunity in Britain was the main reason for migration to Britain in the period c1700–c1900.’ How far do you agree? Explain your answer.',
    stimulus: ['factory, canal and railway jobs during the Industrial Revolution', 'Russian pogroms and the Irish Famine'],
    l1: 'I agree jobs were a huge pull because factories, docks, and railways needed hundreds of thousands of workers. However, terrible disasters abroad like the Irish Potato Famine and violent Russian pogroms forced people to flee just to survive.',
    l2: 'Industrial jobs in cotton mills, coal valleys, docks, and railway construction powerfully pulled migrants to Manchester, Glasgow, Liverpool, and Cardiff, aided by cheap steamships and imperial Suez shipping routes. Yet violent push factors and Britain’s civil liberties were equally decisive: over 300,000 Irish fled starvation in Liverpool in 1847 alone during An Gorta Mór, 120,000+ Ashkenazi Jews fled post-1881 Russian pogroms, and 1848 political exiles like Karl Marx sought open-border asylum.',
    l4: '<p>While Britain’s Industrial Revolution and imperial shipping created the employment capacity and cheap steam transport that drew migrants specifically to British cities between c1700 and c1900, acute survival crises abroad—famine, pogroms, and colonial coercion—combined with British civil liberties were equally decisive in triggering mass departures.</p><p>First, industrial urbanisation undeniably acted as a magnet for mass labour and enterprise. Growing mills in Lancashire and Bradford, Welsh coal docks, and 20,000 miles of canals and railways pulled seasonal and permanent Irish workers (805,000+ Irish-born by 1861), German wool merchants, Clerkenwell Italian artisans, and tens of thousands of Indian lascar seamen after the 1869 Suez Canal opened.</p><p>Second, however, sudden survival emergencies rather than calm wage calculation drove the century’s two largest waves: potato blight during <em>An Gorta Mór</em> (1845–52) sent 300,000 starving refugees into Liverpool in 1847 alone, while Tsarist pogroms (1881+) and the 1882 May Laws forced 120,000–150,000 Ashkenazi Jews out of the Pale of Settlement—alongside eighteenth-century Africans brought involuntarily through transatlantic slavery.</p><p>Finally, Britain’s open peacetime borders (1826–1905) and expanding civil liberties (1829 and 1858 emancipations) explain why political exiles like Karl Marx and Giuseppe Mazzini and Russian Jews chose Britain over continental monarchies. Overall, overseas crises pushed millions from home, while British industrial jobs and open borders determined why they landed and stayed in Britain.</p>',
  },
  {
    lesson: 'lesson_10', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why migrants had such a significant impact on British politics and culture in the period c1700–c1900.',
    stimulus: ['abolitionism and the Chartist movement', 'food, music and literature'],
    l1: 'Migrants changed politics because Olaudah Equiano helped end the slave trade, William Cuffay led the Chartists, and Dadabhai Naoroji became the first Asian MP. They also gave Britain curry houses, fish and chips, and orchestras.',
    l2: 'First, migrants spearheaded democratic and anti-colonial politics: formerly enslaved writers Olaudah Equiano (1789) and Ignatius Sancho rallied abolitionism, Irish MP Feargus O’Connor and Black tailor William Cuffay led 1848 Chartism, Karl Marx wrote socialist texts in Soho, and Dadabhai Naoroji won election as first Asian MP in 1892. Second, migrants transformed everyday British dining and arts through Sake Dean Mahomed’s 1810 curry house, East End fish and chips (c1860), Charles Hallé’s 1858 Manchester orchestra, and Mary Seacole’s 1857 memoir.',
    l4: '<p>First, articulate migrant campaigners and exiles placed themselves at the vanguard of British abolitionist, working-class, and parliamentary reform. Olaudah Equiano’s bestselling 1789 narrative and nationwide tours alongside Westminster voter Ignatius Sancho galvanised the 1807 slave-trade ban; in 1848 Irish orator Feargus O’Connor and Black tailor William Cuffay led mass Chartist rallies for male suffrage; open asylum sheltered Karl Marx in Soho; and 1858 Jewish emancipation plus Dadabhai Naoroji’s 1892 Finsbury victory diversified Westminster itself.</p><p>Second, urban concentration allowed migrant culinary and artistic traditions to cross into mainstream Victorian life: Bengali pioneer Sake Dean Mahomed opened London’s first curry restaurant (1810), Jewish fried fish merged with chipped potatoes around 1860 at Joseph Malin’s shop to create fish and chips, Italian vendors spread penny ice cream, Charles Hallé founded Manchester’s symphony orchestra (1858), and Israel Zangwill’s 1892 novel portrayed East End life.</p><p>Finally, civic and medical pioneers reshaped urban pride and healthcare—from Jamaican-Scottish nurse Mary Seacole’s celebrated Crimean ‘British Hotel’ and 1857 benefit festival to Irish parish clubs like Celtic FC (1887), Bradford’s Little Germany, and Britain’s first mosques in 1889.</p>',
  },
  {
    lesson: 'lesson_11', qCode: '3', type: '4-Mark Similarity', marks: 4, targetMins: 5,
    questionText: 'Explain one way in which the settlement of maritime migrants in nineteenth-century Liverpool was similar to maritime settlement in Cardiff and London’s East End.',
    f1: 'One clear similarity was the growth of permanent multi-ethnic dockside boarding-house quarters tied to imperial steam lines. In Liverpool, Elder Dempster and Blue Funnel steamers anchored West African Kru sailors and Europe’s oldest Chinatown around Pitt Street.',
    f2: 'Similarly, global steam coaling and shipping lanes anchored Chinese seamen in East London’s Limehouse and Somali, Yemeni, Indian lascar, and Caribbean seafaring families in Cardiff’s Butetown (‘Tiger Bay’).',
  },
  {
    lesson: 'lesson_12', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why anti-alien agitation grew in the East End of London by 1901–05.',
    stimulus: ['housing shortages and ‘key-money’ rents', 'Major Evans-Gordon and the British Brothers’ League'],
    l1: 'Anti-alien protests grew in East London because over 120,000 poor Jewish refugees crowded into Whitechapel where landlords charged key-money bribes, and MP Major Evans-Gordon started the British Brothers’ League in 1901.',
    l2: 'First, acute housing pressure and workshop misunderstandings in Whitechapel and Stepney caused friction: railway and warehouse demolitions shrank cottage stock while landlords charged upfront ‘key-money’, and Sunday garment shifts after the Saturday Sabbath annoyed some neighbours. Second, Stepney Tory MP Major William Evans-Gordon and the 1901 British Brothers’ League organised packed Mile End rallies (‘England for the English’) and a 45,000-signature petition that forced the 1902–03 Royal Commission and 1905 Aliens Act.',
    l4: '<p>First, commercial demolitions collided with dense arrival numbers to create an acute East End housing squeeze. Between 1881 and 1900 roughly half of Britain’s 120,000–150,000 Yiddish-speaking Russian refugees clustered within two square miles of Whitechapel and Stepney just as railways, schools, and warehouses demolished thousands of cottages—letting landlords demand upfront ‘key-money’ deposits for which evicted English tenants scapegoated newcomers.</p><p>Second, visible cultural differences and myths about ‘sweated’ garment workshops bred everyday suspicion. Although police and economists confirmed Jewish streets had low crime and ready-to-wear tailoring created a new cheap coat market rather than stealing bespoke jobs, Yiddish street signs and Sunday working after Saturday Sabbath rest irritated Sabbatarians and trade rivals.</p><p>Finally, ambitious Conservative politicians turned local grumbles into an organised national campaign during the patriotic Boer War climate: Stepney MP Major William Evans-Gordon co-launched the British Brothers’ League in May 1901, staging packed People’s Palace rallies and presenting 45,000 signatures that pressured Arthur Balfour’s government into the 1902–03 Royal Commission and 1905 Aliens Act.</p>',
  },
  {
    lesson: 'lesson_13', qCode: '5', type: '16-Mark + 4 SPaG Evaluative Essay', marks: 16, spag: 4, targetMins: 25,
    questionText: '‘Government legislation was the main factor shaping migration to Britain in the period c1900–present.’ How far do you agree? Explain your answer.',
    stimulus: ['the Aliens Act (1905) and Commonwealth Immigrants Acts (1962 & 1968)', 'the World Wars and economic demand for labour'],
    l1: 'I agree laws were very powerful because the 1905 Aliens Act ended open borders, the 1948 Nationality Act welcomed Windrush citizens, and the 1962–81 Acts stopped free Commonwealth entry. However, World Wars and Britain needing NHS and farm workers also drove migration.',
    l2: 'Parliamentary laws directly controlled who could enter Britain: the 1905 Aliens Act started port checks, the 1947 Polish Resettlement Act and 1948 British Nationality Act enabled wartime and Windrush settlement, and the 1962, 1968, 1971, and 1981 Acts curbed non-white Commonwealth entry before 2004 EU access and 2021 Brexit visas. Yet laws themselves responded to deeper drivers—especially the two World Wars (250,000 Belgians, Kindertransport, 160,000 Poles) and post-1945 shortages of 1m+ workers in the NHS, transport, and textile mills.',
    l4: '<p>Government legislation acted as the decisive gatekeeper regulating who could legally enter and settle in Britain after 1905, yet laws rarely operated in a vacuum: World Wars, decolonisation, and British labour shortages repeatedly forced governments to open or redirect that gate.</p><p>First, statutory border and nationality laws directly shaped the timing and composition of flows. Balfour’s Aliens Act (1905) ended Victorian open borders; Attlee’s 1947 Polish Resettlement Act and 1948 British Nationality Act legally enabled 160,000 Poles and the Caribbean Windrush generation to settle; conversely, the 1962 and 1968 Commonwealth Immigrants Acts, 1971 patriality rules, and 1981 Nationality Act shut primary Commonwealth labour entry (while prompting family reunification), before Blair’s immediate May 2004 EU A8 access brought 800,000+ Eastern Europeans and post-Brexit 2021 rules introduced global points visas.</p><p>Second, however, acute labour demand inside Britain’s economy and public services drove recruitment even when politicians hesitated. Facing a post-1945 deficit of over one million workers, the newly founded NHS (1948), London Transport in Barbados (1956), Midlands foundries, and post-2004 Lincolnshire agribusinesses actively pulled Irish, Commonwealth, and EU workers.</p><p>Finally, global wars, decolonisation, and humanitarian emergencies—from 1914 Belgians, the 1938–39 Kindertransport, and 1947 Indian Partition to 1972 Ugandan Asians and 21st-century Syrian and Ukrainian refugees—generated urgent movements beyond Westminster’s planning. Overall, economic demand and global crises created the pressure to move, while parliamentary legislation controlled the legal tap.</p>',
  },
  {
    lesson: 'lesson_14', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why migrants made such a vital contribution to British public services and economic life after 1945.',
    stimulus: ['the National Health Service (NHS) and London Transport', 'textile mills, factories and high-street enterprise'],
    l1: 'Migrants were vital after 1945 because Britain was short of over a million workers after WWII. Thousands of Irish and Caribbean nurses and South Asian doctors ran the NHS, Barbados recruits drove London buses, and Asian families revived mills and corner shops.',
    l2: 'First, post-war public services could not have functioned without overseas recruitment: launched in July 1948 short of 50,000 nurses, the NHS trained tens of thousands of Irish and Caribbean nurses and relied on South Asian doctors for over 30% of hospital posts by the 1970s, while London Transport recruited 4,500+ staff directly in Barbados from 1956. Second, migrants sustained manufacturing and retail—Irish navvies built motorways, South Asian night shifts kept northern textile mills open, East African Asians revitalised high streets like Leicester’s Golden Mile, and post-2004 EU workers staffed farming and logistics.',
    l4: '<p>First, acute post-war labour shortages made migrant professionals and staff the backbone of Britain’s welfare state and transport infrastructure. Founded on 5 July 1948 with a deficit of 50,000 nurses, the NHS depended on tens of thousands of Irish, Caribbean, and later Filipino nurses alongside overseas-qualified South Asian doctors who filled over thirty per cent of hospital doctor posts by the 1970s, while London Transport’s 1956 Bridgetown office recruited over 4,500 Barbadian and Trinidadian bus and Tube staff.</p><p>Second, migrant industrial workers sustained post-war reconstruction and traditional manufacturing sectors that struggled to retain domestic staff. Half a million Irish workers alongside Polish veterans and Italian brickmakers built Britain’s housing estates and motorways, while Punjabi, Mirpuri, and Gujarati operatives worked continuous night shifts keeping Yorkshire woollen mills and Midlands foundries internationally competitive.</p><p>Finally, migrant entrepreneurship and post-2004 European mobility revitalised British retail, hospitality, and food production—from Sylheti Bangladeshi restaurateurs building a £4bn+ curry sector and Ugandan Asians regenerating Leicester’s Belgrave Road ‘Golden Mile’ to 800,000+ Polish and Baltic workers sustaining Lincolnshire food processing after 2004.</p>',
  },
  {
    lesson: 'lesson_15', qCode: '3', type: '4-Mark Difference', marks: 4, targetMins: 5,
    questionText: 'Explain one way in which trade-union involvement in the 1963 Bristol Bus Boycott was different from trade-union involvement in the 1976–78 Grunwick Strike.',
    f1: 'One sharp difference was whether union members opposed or supported migrant workers’ struggle on the ground. In Bristol between 1955 and August 1963, the local TGWU passenger branch actively enforced the colour bar threatening strikes if a Black conductor was hired, until national leader Frank Cousins intervened.',
    f2: 'By contrast, during Jayaben Desai’s 1976–78 Grunwick Strike in Willesden, local postmen, Yorkshire miners, and 20,000 trade unionists marched side by side with East African Asian women strikers in mass anti-racist solidarity.',
  },
  {
    lesson: 'lesson_16', qCode: '4', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why over 10,000 Ugandan Asian migrants settled in Leicester in the 1970s and transformed the city.',
    stimulus: ['Idi Amin’s 1972 expulsion and the Uganda Argus advertisement', 'Belgrave Road and East African Asian business skills'],
    l1: 'Over 10,000 Ugandan Asians came to Leicester after Idi Amin kicked them out in 1972 because Leicester Council’s advert in the Uganda Argus telling them not to come accidentally told families Asians already lived there. Then they used business skills to turn Belgrave Road into the Golden Mile.',
    l2: 'First, Idi Amin’s August 1972 90-day expulsion forced 27,000 UK-passport-holding Ugandan Asians to Britain, and Leicester City Council’s 15 September Uganda Argus warning advert backfired by alerting families to Leicester’s existing Highfields Asian community. Second, arriving as educated ‘twice migrants’ with fluent English and Kampala retail experience, families pooled night-shift wages to buy decaying Belgrave terraces, transforming Belgrave Road into the booming ‘Golden Mile’ and founding knitwear firms.',
    l4: '<p>First, Idi Amin’s sudden August 1972 expulsion collided with Leicester’s existing chain-migration networks and a famous municipal miscalculation. Because post-1945 Punjabi and Gujarati factory workers and 1968 Kenyan Asians had already established temples, gurdwaras, and grocers around Highfields, Leicester City Council’s 15 September 1972 <em>Uganda Argus</em> advert warning refugees away paradoxically broadcast Leicester’s Asian community across Kampala—drawing 6,000 arrivals within months and over 10,000 by 1978.</p><p>Second, East African ‘twice migrants’ possessed exceptional human and family capital despite arriving with £55. Fluent in English and experienced in Kampala commerce and administration, multi-earner households pooled factory wages to purchase unmodernised Victorian houses in Belgrave that had been slated for demolition, converting boarded-up shops along Belgrave Road into the nationally famous ‘Golden Mile’ and launching hundreds of knitwear firms.</p><p>Finally, determined collective action in the 1974 Imperial Typewriters strike, defeating the National Front in 1976–79, and entering Labour council wards transformed civic policy—unlocking improvement grants, Europe’s largest Diwali lights outside India (from 1983), and 1987 parliamentary and Lord Mayoral representation.</p>',
  },
  {
    lesson: 'lesson_17', qCode: '1', type: '4-Mark Two Features (Section A)', marks: 4, targetMins: 5,
    questionText: 'Describe two features of Portobello Road market in Notting Hill in the 1950s and 1960s.',
    f1: 'One feature of Portobello Road market was the adaptation of its central fruit-and-vegetable stalls and shops to serve Caribbean households. Traders imported tropical staples such as yams, green bananas, plantain, sweet potatoes, dasheen, and saltfish so families in nearby Colville HMOs could cook island meals.',
    f2: 'A second feature was the rise of fashionable ‘Swinging Sixties’ antique arcades and vintage boutiques at its southern end toward Chepstow Villas. Every Saturday affluent collectors, photographers, and musicians mingled minutes away from overcrowded North Kensington tenements.',
  },
  {
    lesson: 'lesson_18', qCode: '1', type: '4-Mark Two Features (Section A)', marks: 4, targetMins: 5,
    questionText: 'Describe two features of basement shebeens and blues parties in Notting Hill, c1948–c1970.',
    f1: 'One feature of basement shebeens was that they provided welcoming late-night music, dancing, and island food when West End clubs enforced colour bars and pubs shut at 11 p.m. Hosts cleared basement rooms around Powis Terrace and Talbot Road, serving rum punch, Red Stripe, and curried goat.',
    f2: 'A second feature was custom-built amplified sound systems—pioneered in W11 by Duke Vin (1955) and Count Suckle—playing imported Jamaican ska and R&B, which attracted Swinging Sixties youth yet triggered frequent Notting Hill police raids.',
  },
  {
    lesson: 'lesson_19', qCode: '1', type: '4-Mark Two Features (Section A)', marks: 4, targetMins: 5,
    questionText: 'Describe two features of Oswald Mosley’s 1959 General Election campaign in North Kensington.',
    f1: 'One feature of Mosley’s October 1959 campaign was his Union Movement’s attempt to exploit the 1958 Notting Hill Riots and HMO housing shortages through racist propaganda. Standing on a platform of halting non-white entry and compulsory repatriation, Mosley sent loudspeaker vans and smear leaflets around Latimer and Golborne Road.',
    f2: 'A second feature was his humiliating ballot-box rejection by North Kensington’s Black and white voters. On 8 October 1959 Mosley finished dead last out of four candidates with just 2,821 votes (8.1 per cent), forfeiting his £150 deposit.',
  },
  {
    lesson: 'lesson_20', qCode: '1', type: '4-Mark Two Features (Section A)', marks: 4, targetMins: 5,
    questionText: 'Describe two features of Claudia Jones’s West Indian Gazette (founded 1958).',
    f1: 'One feature of the West Indian Gazette was that it served as Britain’s first major commercial monthly Black newspaper, reaching around 15,000 readers. Founded in March 1958 by Trinidad-born journalist Claudia Jones with Amy Ashwood Garvey, it fostered pan-Caribbean unity across islanders.',
    f2: 'A second feature was its active civil-rights campaigning in Notting Hill—exposing police denials after Kelso Cochrane’s May 1959 murder, lobbying against the 1962 Commonwealth Immigrants Act, and organising the televised January 1959 indoor Caribbean Carnival.',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  for (const item of EXTRA_BANK_ITEMS) {
    if (item.marks === 4) {
      const full = `${item.f1}<br><br>${item.f2}`;
      lessonsObj[item.lesson] = [
        {
          id: `mb_${item.lesson}_extra_q${item.qCode}`,
          mockId: 'mb_13_practice',
          qCode: item.qCode,
          mockTitle: 'Edexcel-Style Paper 1 Option 13 Practice Station',
          paperCode: 'Option 13 (1HI0/13)',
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
              verdict: '2/4 marks — Valid identification; add specific supporting dates, streets, or named examples to both parts for 4/4.',
            },
            tier_4m: {
              title: '4/4 Grade 9 Exam ★',
              score: '4 / 4 Marks',
              level: 'Full Marks (Pearson Benchmark)',
              badge: 'Edexcel Benchmark',
              text: full,
              verdict: '4/4 marks — Fully developed with accurate Paper 1 Option 13 historical evidence.',
            },
          },
          pdfUrl: '/pdfs/migrants_britain_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/migrants_britain_mastery_pack_FULL.pdf',
        },
      ];
    } else if (item.marks === 12) {
      lessonsObj[item.lesson] = [
        {
          id: `mb_${item.lesson}_extra_q4`,
          mockId: 'mb_13_practice',
          qCode: '4',
          mockTitle: 'Edexcel-Style Paper 1 Option 13 Practice Station',
          paperCode: 'Option 13 (1HI0/13)',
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
              verdict: 'Level 1 (3/12) — Valid general points; add precise Option 13 evidence and explicit causal links.',
            },
            tier_6m: {
              title: '6/12 Stimulus-Bound',
              score: '6 / 12 Marks',
              level: 'Level 2 (Stimulus Cap)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 2 (6/12) — Accurate detail on both stimulus bullets; also note stimulus-only answers are capped at 8/12 without a third independent factor.',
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
          pdfUrl: '/pdfs/migrants_britain_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/migrants_britain_mastery_pack_FULL.pdf',
        },
      ];
    } else {
      lessonsObj[item.lesson] = [
        {
          id: `mb_${item.lesson}_extra_q5`,
          mockId: 'mb_13_practice',
          qCode: '5',
          mockTitle: 'Edexcel-Style Paper 1 Option 13 Practice Station',
          paperCode: 'Option 13 (1HI0/13)',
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
              verdict: 'Level 1 (4/16) — Recognises both sides in everyday language; add precise Option 13 evidence and judgement criteria.',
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
          pdfUrl: '/pdfs/migrants_britain_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/migrants_britain_mastery_pack_FULL.pdf',
        },
      ];
    }
  }

  return `/**
 * Paper 1 Option 13 (1HI0/13): Migrants in Britain, c800–present & Notting Hill, c1948–c1970
 * Unseen Additional Practice Question Bank across Lessons 1–20.
 *
 * Strictly calibrated to:
 *  - Paper 1 Section B Thematic Tariffs (L1–L16): Q3 4m, Q4 12m, Q5/Q6 16m + 4 SPaG
 *  - Paper 1 Section A Historic Environment Tariffs (L17–L20): Q1 4m Two Features
 *  - Zero question duplication with data/migrants_britain.json or Printed Pupil Workbooks
 */
export const MOCK_BANK_MIGRANTS_BRITAIN = ${JSON.stringify({ migrants_britain: lessonsObj }, null, 2)};\n`;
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
    `✅ Built all Option 13 sidecars & engine banks: ${tl.milestones.length} timeline milestones, 100 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
