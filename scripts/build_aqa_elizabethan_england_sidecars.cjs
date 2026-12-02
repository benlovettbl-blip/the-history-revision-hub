/**
 * build_aqa_elizabethan_england_sidecars.cjs
 * Generates all digital sidecars & interactive engine banks for AQA Paper 2B (8145/2B/C):
 * Elizabethan England, c1568–1603:
 *   1. data/timelines/aqa_elizabethan_england.json        (+ public/)
 *   2. data/stage_answers/aqa_elizabethan_england.json    (+ public/)
 *   3. data/mindmaps/aqa_elizabethan_england.json         (+ public/)
 *   4. data/spec_trees/aqa_elizabethan_england.json       (+ public/)
 *   5. data/glossary/aqa_elizabethan_england.json         (+ public/)
 *   6. data/teacher_guidance/aqa_elizabethan_england.json (+ public/)
 *   7. src/engine/arena_corners/aqa_elizabethan_england.js
 *   8. src/engine/arena_standoffs/aqa_elizabethan_england.js
 *   9. src/engine/mock_exam_bank_aqa_elizabethan_england.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_elizabethan_england';

const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'aqa_8145_elizabethan_england.json'), 'utf8'),
);

function stripProseRefs(html) {
  return String(html || '')
    .replace(/<span[^>]*class=["']para-ref["'][^>]*>.*?<\/span>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripParens(text) {
  let prev = '';
  let out = String(text || '');
  while (out !== prev) {
    prev = out;
    out = out.replace(/\s*\([^()]*\)/g, '');
  }
  return out.replace(/[()]/g, '').replace(/\s+/g, ' ').trim();
}

function capWords(text, maxWords) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return words.slice(0, maxWords).join(' ').replace(/[,;:\-–—]+$/, '');
}

function computeHash(text) {
  return crypto.createHash('md5').update(stripProseRefs(text)).digest('hex').slice(0, 12);
}

function quickFingerprint(text) {
  const clean = stripProseRefs(text);
  let hash = 0;
  for (let i = 0; i < clean.length; i += 1) {
    hash = ((hash << 5) - hash + clean.charCodeAt(i)) | 0;
  }
  return `${clean.length.toString(36)}-${Math.abs(hash).toString(36)}`;
}

function cleanSpecText(s) {
  return String(s || '')
    .replace(/^Content:\s*/i, '')
    .replace(/^Focus:\s*/i, '')
    .replace(/^Part \d+:\s*/i, '')
    .trim();
}

function writeDualJson(folder, obj) {
  const txt = JSON.stringify(obj, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data', folder), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data', folder), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'data', folder, `${UNIT_ID}.json`), txt, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', folder, `${UNIT_ID}.json`), txt, 'utf8');
}

// ============================================================================
// 1. LIVING TIMELINE (24 Milestones across Parts 1–4)
// ============================================================================
const ERA_MAPS = {
  kt1: {
    url: '/images/aqa_elizabethan_england/atlas/aqa_elizabethan_england_era_1_court_parliament.svg',
    caption: 'Reference Map: Elizabeth’s Court & Governance — Whitehall, Hampton Court, Nonsuch, Kenilworth & Tilbury (c1568–1603).',
  },
  kt2: {
    url: '/images/aqa_elizabethan_england/atlas/aqa_elizabethan_england_era_2_society_voyages.svg',
    caption: 'Reference Map: Life in Elizabethan Times — Norwich, Stamford Almshouses, Hardwick Hall, Stratford, Bankside Globe & Plymouth.',
  },
  kt3: {
    url: '/images/aqa_elizabethan_england/atlas/aqa_elizabethan_england_era_3_troubles_armada.svg',
    caption: 'Reference Map: Troubles at Home & Abroad — Durham Cathedral, Chartley Hall, Fotheringhay, Plymouth, Calais & Gravelines.',
  },
  kt4: {
    url: '/images/aqa_elizabethan_england/armada_phase2_calais_fireships.svg',
    caption: 'Reference Map: Historic Environment Focus — Calais Fireships (2027), Kenilworth Castle (2028) & Stamford Almshouses (2029).',
  },
};

const RAW_MILESTONES = [
  // PART 1 (KT1)
  {
    era: 'kt1', stream: 'court_governance', date: '1558–1573', shortDate: '1558–73',
    shortTitle: 'Court, Patronage & Ministers',
    title: 'Elizabeth’s Court Life, Royal Patronage & Key Ministers',
    specTag: 'Part 1.1 • Court & Ministers', lessonIndex: 0, stageNum: 3,
    factorTags: ['Patronage', 'Privy Council', 'Royal Progresses'],
    q3Compare: 'Account for how Elizabeth combined William Cecil, Walsingham, Leicester, and Hatton to rule securely.',
    catalyst: 'Surviving childhood threats under Henry VIII and Mary I taught Elizabeth I caution and fierce personal control.',
    turningPoint: 'Elizabeth bound nobles via court patronage and summer progresses while balancing cautious Burghley against Leicester and Walsingham (1573).',
    impact: 'Secured smooth governance without a standing army while keeping the casting vote strictly in the Queen’s hands.',
    bridgeToNext: 'Daily administration ran through the streamlined Privy Council, Parliament, and local officials.',
    keyAgents: ['Elizabeth I', 'William Cecil (Lord Burghley)', 'Sir Francis Walsingham'],
    vocabIdx: [0, 1, 2, 4],
  },
  {
    era: 'kt1', stream: 'court_governance', date: '1576 & 1593', shortDate: '1576',
    shortTitle: 'Parliament & Free Speech',
    title: 'The Privy Council, Peter Wentworth & Clashes Over Freedom of Speech',
    specTag: 'Part 1.2 • Parliament & Prerogative', lessonIndex: 1, stageNum: 3,
    factorTags: ['Parliament', 'Prerogative', 'Local Government'],
    q3Compare: 'Account for why Elizabeth summoned Parliament only 13 times yet jailed defiant MPs like Wentworth.',
    catalyst: 'Wars drained Crown income, forcing Elizabeth to summon MPs for subsidies while barring religion and succession debate.',
    turningPoint: 'Puritan MP Peter Wentworth challenged royal limits on freedom of speech in 1576 and 1593, ending in Tower imprisonment.',
    impact: 'Proved MPs held tax leverage yet accepted royal prerogative on religion and marriage, while Lords Lieutenant and JPs ruled counties.',
    bridgeToNext: 'Parliament’s sharpest marriage and succession pleas occurred during Elizabeth’s first twenty years.',
    keyAgents: ['Peter Wentworth', 'Sir Christopher Hatton', 'Lords Lieutenant & JPs'],
    vocabIdx: [0, 2, 4, 6],
  },
  {
    era: 'kt1', stream: 'court_governance', date: '1562–1581', shortDate: '1562–81',
    shortTitle: 'Marriage Dilemma & Anjou',
    title: 'The Virgin Queen Dilemma, 1562 Smallpox & French Anjou Talks',
    specTag: 'Part 1.3 • Marriage & Succession', lessonIndex: 2, stageNum: 2,
    factorTags: ['Marriage Diplomacy', 'Succession Crisis', 'Propaganda'],
    q3Compare: 'Account for how Elizabeth’s refusal to marry created danger yet strengthened her foreign diplomacy.',
    catalyst: 'Near-fatal smallpox in 1562 exposed England’s lack of a named heir, yet marriage risked a foreign husband or factional civil war.',
    turningPoint: 'Rejecting Philip II, Robert Dudley, and the Catholic Duke of Anjou (1579–81), Elizabeth crafted the mystical "Virgin Queen" image.',
    impact: 'Twenty-three years of courtship talks divided Spain and France while leaving the succession unresolved until 1603.',
    bridgeToNext: 'In the 1590s, deaths of old councillors triggered sharper court faction and open monopolies rebellion.',
    keyAgents: ['Elizabeth I', 'Duke of Anjou', 'John Stubbs'],
    vocabIdx: [0, 3, 5],
  },
  {
    era: 'kt1', stream: 'court_governance', date: 'Feb & Nov 1601', shortDate: '1601',
    shortTitle: 'Essex & the Golden Speech',
    title: 'Robert Cecil vs Earl of Essex, 1601 Rebellion & Golden Speech',
    specTag: 'Part 1.4 • Late Authority', lessonIndex: 3, stageNum: 4,
    factorTags: ['Faction', 'Monopolies', 'Golden Speech'],
    q3Compare: 'Account for how Elizabeth crushed Essex’s 1601 rising and charmed MPs weeks before her peaceful 1603 legacy.',
    catalyst: 'Four bad harvests (1594–97), Irish war, and Cecil’s promotion stripped desperate Earl of Essex of his sweet wines monopoly.',
    turningPoint: 'Essex staged Richard II and marched into London on 8 Feb 1601 with zero citizen help; on 30 Nov Elizabeth’s Golden Speech cancelled hated monopolies.',
    impact: 'Proved Crown authority held strong until 1603 despite late strain, ensuring peaceful succession to James VI.',
    bridgeToNext: 'Behind high politics, economic and cultural shifts were transforming Tudor homes, fashions, and towns.',
    keyAgents: ['Robert Cecil', 'Earl of Essex', 'Elizabeth I'],
    vocabIdx: [1, 2, 5, 6],
  },
  {
    era: 'kt1', stream: 'court_governance', date: '1558–1603', shortDate: '1558–1603',
    shortTitle: 'Lords Lieutenant & JPs',
    title: 'Local County Control Through Lords Lieutenant & Unpaid JPs',
    specTag: 'Part 1.2 • Local Government', lessonIndex: 1, stageNum: 5,
    factorTags: ['Local Government', 'Gentry', 'Militias'],
    q3Compare: 'Account for how unpaid gentry JPs kept Tudor villages orderly without a standing police force.',
    catalyst: 'The Tudor Crown had no salaried national bureaucracy or permanent army to enforce laws outside Westminster.',
    turningPoint: 'Noble Lords Lieutenant ran county militias and coastal beacons while unpaid gentry JPs judged crimes and fixed prices at Quarter Sessions.',
    impact: 'Bound county gentlemen directly to Crown stability while lowering taxes and enabling national poor relief.',
    bridgeToNext: 'Country gentlemen simultaneously drove England’s social and architectural "Golden Age".',
    keyAgents: ['Lords Lieutenant', 'Justices of the Peace', 'County Gentry'],
    vocabIdx: [5, 6, 7],
  },
  {
    era: 'kt1', stream: 'court_governance', date: '1597–1601', shortDate: '1597–1601',
    shortTitle: 'The Monopolies Crisis',
    title: 'War Taxation, Courtier Patents & Parliament’s Monopolies Protest',
    specTag: 'Part 1.2 / 1.4 • Monopolies', lessonIndex: 1, stageNum: 4,
    factorTags: ['Parliament', 'Patronage', 'Golden Speech'],
    q3Compare: 'Account for why royal monopolies threatened Elizabethan harmony and how the Queen defused anger.',
    catalyst: 'Short of cash during Irish and Spanish wars, Elizabeth rewarded courtiers with sole licences over everyday salt, starch, and vinegar.',
    turningPoint: 'Outraged Commons MPs shouted down patent lists in November 1601 until Elizabeth swiftly cancelled abusive grants.',
    impact: 'Preserved MPs’ goodwill and secured vital war taxation while proving late-reign Crown flexibility.',
    bridgeToNext: 'Meanwhile, wider society experienced both glittering elite display and widening poverty.',
    keyAgents: ['House of Commons', 'Robert Cecil', 'Elizabeth I'],
    vocabIdx: [1, 2, 3],
  },

  // PART 2 (KT2)
  {
    era: 'kt2', stream: 'society_culture', date: '1570–1597', shortDate: '1597',
    shortTitle: 'Gentry & Hardwick Hall',
    title: 'Rise of the Gentry, Fashions & Bess of Hardwick’s Hardwick Hall',
    specTag: 'Part 2.1 • Golden Age & Architecture', lessonIndex: 4, stageNum: 3,
    factorTags: ['Gentry Rise', 'Great Rebuilding', 'Inequality'],
    q3Compare: 'Account for how ex-monastic lands and peace transformed noble houses while wages for the poor fell.',
    catalyst: 'Buying former monastic estates and selling wool and food enriched gentry squires beneath the Great Chain of Being.',
    turningPoint: 'Bess of Hardwick and Robert Smythson built Hardwick Hall ("more glass than wall", 1590–97) while 70+ grammar schools expanded male literacy.',
    impact: 'Created dazzling Renaissance display for elites even as food inflation halved real wages for farm labourers.',
    bridgeToNext: 'Just as mansions dazzled countryside estates, permanent playhouses transformed Bankside London.',
    keyAgents: ['Bess of Hardwick', 'Robert Smythson', 'Labouring Poor'],
    vocabIdx: [1, 3, 4, 5],
  },
  {
    era: 'kt2', stream: 'society_culture', date: '1576 & 1599', shortDate: '1599',
    shortTitle: 'The Theatre & The Globe',
    title: 'From Bankside Bear-Baiting to Shakespeare’s Globe & Puritan Critics',
    specTag: 'Part 2.1 • Elizabethan Theatre', lessonIndex: 5, stageNum: 2,
    factorTags: ['Theatre', 'Court Support', 'Puritan Opposition'],
    q3Compare: 'Account for why permanent playhouses flourished under royal patronage despite City bans and Puritan attacks.',
    catalyst: 'London City Council banned inn-yard plays inside walls in 1574 over plague, apprentice truancy, and crowd disorder.',
    turningPoint: 'James Burbage opened The Theatre (1576) outside London walls, rebuilt in 1599 as the Globe for Shakespeare’s Lord Chamberlain’s Men.',
    impact: 'Protected by noble patrons and the Master of the Revels, drama bridged penny groundlings and Whitehall nobility.',
    bridgeToNext: 'Beyond Southwark playhouses, rising prices pushed urban streets and villages into acute hardship.',
    keyAgents: ['James Burbage', 'William Shakespeare', 'Philip Stubbes & London Mayor'],
    vocabIdx: [1, 2, 4, 5],
  },
  {
    era: 'kt2', stream: 'society_culture', date: '1567–1572', shortDate: '1570',
    shortTitle: 'Norwich Census vs Vagabonds',
    title: 'Inflation, Enclosure, Thomas Harman & Norwich’s 1570 Census',
    specTag: 'Part 2.2 • Causes & Attitudes', lessonIndex: 6, stageNum: 3,
    factorTags: ['Poverty Causes', 'Attitudes', 'Norwich Reform'],
    q3Compare: 'Account for how Norwich’s 1570 survey challenged Harman’s fearful stereotypes of idle vagabonds.',
    catalyst: 'Population rising past 4 million, enclosure for sheep, Antwerp cloth slumps, and closed monasteries swelled poverty.',
    turningPoint: 'Harman’s 1567 book fuelled the harsh 1572 Vagabonds Act (whipping/ear-boring), whereas Norwich’s 1570 Census proved widows needed honest work.',
    impact: 'Pioneered local compulsory poor taxes and yarn spinning schemes in Norwich, Ipswich, and York.',
    bridgeToNext: 'Famine harvests in 1594–97 finally turned pioneering town experiments into nationwide law.',
    keyAgents: ['Thomas Harman', 'Agnes Hargrave (Norwich)', 'Civic Magistrates'],
    vocabIdx: [0, 1, 2, 5],
  },
  {
    era: 'kt2', stream: 'society_culture', date: '1597–1601', shortDate: '1601',
    shortTitle: '1601 Elizabethan Poor Law',
    title: '1590s Famine Crisis & Parliament’s Landmark 1601 Poor Law',
    specTag: 'Part 2.2 • Government Action', lessonIndex: 6, stageNum: 5,
    factorTags: ['Poor Law', 'Overseers', 'Deserving vs Idle'],
    q3Compare: 'Account for why the serious 1590s crisis compelled Parliament to enact mandatory parish welfare in 1601.',
    catalyst: 'Four consecutive failed harvests (1594–97), war taxation, and Oxfordshire unrest exposed the failure of voluntary charity.',
    turningPoint: 'The 1601 Poor Law appointed parish Overseers to collect compulsory poor rates, feed deserving elders, supply work flax, and punish refusers.',
    impact: 'Established England’s first permanent nationwide welfare framework, lasting cleanly until 1834.',
    bridgeToNext: 'While home parishes tackled want, daring English seamen crossed Atlantic and Asian oceans.',
    keyAgents: ['Parliament', 'Overseers of the Poor', 'Deserving & Able Poor'],
    vocabIdx: [3, 4, 6, 7],
  },
  {
    era: 'kt2', stream: 'society_culture', date: '1562–1580', shortDate: '1577–80',
    shortTitle: 'Hawkins & Drake 1577–80',
    title: 'John Hawkins’s Slave Trade & Francis Drake’s Circumnavigation',
    specTag: 'Part 2.3 • English Sailors', lessonIndex: 7, stageNum: 3,
    factorTags: ['Navigation', 'Slave Trade', 'Privateering'],
    q3Compare: 'Account for how Hawkins’s Caribbean slaving and Drake’s 1577–80 voyage transformed trade and angered Spain.',
    catalyst: 'Blocked Antwerp cloth ports, astrolabes, Ortelius maps, and race-built galleons pushed sailors beyond European coasts.',
    turningPoint: 'Hawkins forced England into the transatlantic slave trade (1562–68), before Drake circled the globe (1577–80) looting £400,000 aboard Golden Hind.',
    impact: 'Won 4,700% investor profits and a 1581 knighthood that helped push Philip II toward open conflict.',
    bridgeToNext: 'From piracy and slaving, Elizabethans next turned toward permanent settlement and chartered trade.',
    keyAgents: ['John Hawkins', 'Francis Drake', 'Matthew Baker'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt2', stream: 'society_culture', date: '1584–1600', shortDate: '1600',
    shortTitle: 'Roanoke & East India Co.',
    title: 'Walter Raleigh’s Roanoke Colonies & the 1600 East India Company',
    specTag: 'Part 2.3 • Colonisation & Trade', lessonIndex: 7, stageNum: 5,
    factorTags: ['Roanoke', 'East India Company', 'Trade Shift'],
    q3Compare: 'Account for why Roanoke failed while joint-stock Asian charters transformed global English commerce.',
    catalyst: 'Raleigh won a 1584 patent to plant "Virginia", while London merchants sought direct eastern spices past Dutch rivals.',
    turningPoint: 'Roanoke (1585–87) collapsed after English grain raids killed Secotan chief Wingina and Armada delays stranded White; Elizabeth chartered East India Co. in 1600.',
    impact: 'Left zero permanent colonies by 1603 yet laid enduring commercial routes across Russia, the Levant, and Asia.',
    bridgeToNext: 'Meanwhile, sharpening Catholic and Puritan religious tensions tested England’s unity at home.',
    keyAgents: ['Walter Raleigh', 'Chief Wingina', 'East India Merchants'],
    vocabIdx: [5, 6, 7],
  },

  // PART 3 (KT3)
  {
    era: 'kt3', stream: 'religion_threats', date: '1559–1569', shortDate: '1569',
    shortTitle: 'Middle Way & North Revolt',
    title: 'The 1559 Middle Way & the 1569 Northern Rebellion at Durham',
    specTag: 'Part 3.1 • Settlement & Rebellion', lessonIndex: 8, stageNum: 2,
    factorTags: ['Middle Way', 'Northern Rebellion', 'Catholic Threat'],
    q3Compare: 'Account for how Elizabeth’s 1559 religious compromise cracked during the 1569 Northern Rebellion.',
    catalyst: 'Restoring English worship under "Supreme Governor" Elizabeth angered northern Catholic earls losing court patronage.',
    turningPoint: 'Northumberland and Westmorland led 4,000 men into Durham Cathedral in Nov 1569 to hear Latin Mass before fleeing loyal forces.',
    impact: 'Ended in 450 rebel hangings and proved southern Catholics would not rise automatically against their Queen.',
    bridgeToNext: 'Within months, Rome turned private Catholic faith into an international loyalty crisis.',
    keyAgents: ['Elizabeth I', 'Earls of Northumberland & Westmorland', 'Duke of Norfolk'],
    vocabIdx: [0, 1],
  },
  {
    era: 'kt3', stream: 'religion_threats', date: '1570–1586', shortDate: '1580–85',
    shortTitle: 'Papal Bull & Jesuits',
    title: '1570 Papal Bull, Campion’s Jesuits & £20 Recusancy Crackdown',
    specTag: 'Part 3.1 • Excommunication & Missionaries', lessonIndex: 8, stageNum: 4,
    factorTags: ['Papal Bull', 'Jesuits', 'Recusancy'],
    q3Compare: 'Account for why Pius V’s 1570 Bull and 1580 Jesuit missions led directly to the 1585 Priests Act.',
    catalyst: 'Pope Pius V excommunicated Elizabeth (1570), while Douai priests (1574) and Jesuits (1580) revived manor worship in priest holes.',
    turningPoint: 'Edmund Campion was executed at Tyburn (1581) as fines leaped to £20/month and the 1585 Priests Act made priesthood high treason.',
    impact: 'Confined open recusants below 2% (hanging 180+ priests and protectors like Margaret Clitherow), yet most Catholics stayed loyal in 1588.',
    bridgeToNext: 'At the opposite extreme, Protestant Puritans pushed persistently to strip Bishops and Prayer Book robes away.',
    keyAgents: ['Pope Pius V', 'Edmund Campion', 'Margaret Clitherow'],
    vocabIdx: [2, 3, 4, 5],
  },
  {
    era: 'kt3', stream: 'religion_threats', date: '1566–1577', shortDate: '1577',
    shortTitle: 'Vestments & Grindal Fall',
    title: 'Parker’s Vestments Clash & Archbishop Grindal’s 1577 Suspension',
    specTag: 'Part 3.1 • Puritan Challenge', lessonIndex: 9, stageNum: 3,
    factorTags: ['Vestments', 'Prophesyings', 'Royal Prerogative'],
    q3Compare: 'Account for why Elizabeth crushed vestments resistance in 1566 and suspended her own Archbishop in 1577.',
    catalyst: 'Exiles returning from Calvin’s Geneva hated white surplices as "popish" and held lively clergy Bible prophesyings.',
    turningPoint: 'Parker’s 1566 Advertisements sacked 37 London ministers; in 1576 Archbishop Grindal refused Elizabeth’s ban on prophesyings and suffered 6-year suspension.',
    impact: 'Showed Elizabeth’s iron determination to shield her 1559 Church settlement against bishops and MPs alike.',
    bridgeToNext: 'In 1583 Elizabeth appointed an iron-fisted disciplinarian to break Presbyterianism completely.',
    keyAgents: ['Matthew Parker', 'Edmund Grindal', 'Elizabeth I'],
    vocabIdx: [0, 2, 4, 5],
  },
  {
    era: 'kt3', stream: 'religion_threats', date: '1583–1593', shortDate: '1583–93',
    shortTitle: 'Whitgift’s Three Articles',
    title: 'Archbishop Whitgift, Marprelate Tracts & 1593 Separatist Containment',
    specTag: 'Part 3.1 • Limits of Puritans', lessonIndex: 9, stageNum: 5,
    factorTags: ['Whitgift', 'High Commission', 'Puritan Limits'],
    q3Compare: 'Account for why the Puritan threat collapsed cleanly by 1593 despite strong sympathy in Parliament.',
    catalyst: 'Presbyterian Thomas Cartwright wanted bishops abolished, threatening Elizabeth’s royal supremacy over the Church.',
    turningPoint: 'Whitgift’s 1583 Three Articles suspended 300+ refusers; vulgar 1588–89 Marprelate Tracts and deaths of Leicester/Walsingham led to 1593 execution of Separatists.',
    impact: 'Demonstrated severe limits on Puritanism as loyal moderates waited peacefully until 1603.',
    bridgeToNext: 'Far deadlier than domestic preaching disputes was the captive Catholic queen inside England’s castles.',
    keyAgents: ['John Whitgift', 'Henry Barrow', 'Lord Burghley'],
    vocabIdx: [1, 6, 7],
  },
  {
    era: 'kt3', stream: 'religion_threats', date: '1568–1585', shortDate: '1571–84',
    shortTitle: 'Mary Stuart, Ridolfi & 1583',
    title: 'Mary’s 1568 Arrival, Ridolfi Plot (1571), Throckmorton (1583) & Bond',
    specTag: 'Part 3.2 • Mary Stuart Threat', lessonIndex: 10, stageNum: 3,
    factorTags: ['Dynastic Threat', 'Ridolfi & Throckmorton', 'Bond of Association'],
    q3Compare: 'Account for how escalating foreign-backed plots around Mary Stuart stripped away her royal legal immunity by 1585.',
    catalyst: 'Fleeing Lochleven in 1568, legitimate Catholic cousin Mary became magnet for foreign invasion plots against Elizabeth.',
    turningPoint: 'Norfolk died for Ridolfi (1571–72); Throckmorton (1583) expelled Ambassador Mendoza and spurred the 1584–85 Bond of Association.',
    impact: 'Closed legal shields protecting anointed Mary while turning Parliament overwhelmingly against her life.',
    bridgeToNext: 'Spymaster Walsingham now needed one undeniable document in Mary’s own words.',
    keyAgents: ['Mary, Queen of Scots', 'Duke of Norfolk', 'Francis Throckmorton'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt3', stream: 'religion_threats', date: '1586–1587', shortDate: '1587',
    shortTitle: 'Babington & Fotheringhay 1587',
    title: 'Walsingham’s Beer-Barrel Sting & Mary’s 1587 Execution at Fotheringhay',
    specTag: 'Part 3.2 • Babington & Execution', lessonIndex: 10, stageNum: 5,
    factorTags: ['Walsingham', 'Babington Plot', 'Fotheringhay 1587'],
    q3Compare: 'Account for why Walsingham’s 1586 cipher sting ended nineteen years of royal hesitation at Fotheringhay.',
    catalyst: 'Elizabeth refused to execute a sister queen without written proof tying Mary directly to assassination plans.',
    turningPoint: 'Chartley beer-barrel double agents let Phelippes decode Mary’s 17 July 1586 assent to Babington; she was beheaded on 8 February 1587.',
    impact: 'Ended domestic Catholic claimant plots (as Mary willed England to Philip II, not James VI) while firing Spain’s Armada launch.',
    bridgeToNext: 'With Mary dead and English troops in the Netherlands, war with Philip II exploded in the Channel.',
    keyAgents: ['Sir Francis Walsingham', 'Anthony Babington', 'William Davison'],
    vocabIdx: [4, 5, 6, 7],
  },
  {
    era: 'kt3', stream: 'religion_threats', date: '1585–1587', shortDate: '1585–87',
    shortTitle: 'Nonsuch & Cadiz Raid',
    title: '1585 Treaty of Nonsuch & Drake’s 1587 Raid on Cadiz Harbour',
    specTag: 'Part 3.2 • Conflict with Spain', lessonIndex: 11, stageNum: 2,
    factorTags: ['Treaty of Nonsuch', 'Cadiz 1587', 'Naval Readiness'],
    q3Compare: 'Account for why England intervened in the Netherlands in 1585 and how Cadiz crippled Armada rations.',
    catalyst: 'Parma’s 1585 capture of Antwerp terrified England, prompting Elizabeth’s Treaty of Nonsuch sending Dudley and 7,000 troops to aid Dutch rebels.',
    turningPoint: 'In April 1587 Drake burned 30 Spanish vessels and seasoned oak barrel staves at Cadiz ("singeing the King’s beard").',
    impact: 'Delayed Philip II’s fleet by a full year and forced Spain’s 1588 crews to rely on green, leaking food and water barrels.',
    bridgeToNext: 'Despite Cadiz, 130 Spanish ships entered the English Channel in July 1588.',
    keyAgents: ['King Philip II', 'Francis Drake', 'Duke of Parma'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt3', stream: 'religion_threats', date: 'Jul–Sept 1588', shortDate: '1588',
    shortTitle: 'Fireships, Gravelines & Storms',
    title: 'Channel Crescent, Calais Fireships, Gravelines & North Sea Victory',
    specTag: 'Part 3.2 • Defeat of Armada', lessonIndex: 11, stageNum: 4,
    factorTags: ['Calais Fireships', 'Gravelines', 'Tilbury & Storms'],
    q3Compare: 'Account for how English tactics, fireships, Spanish errors, and gales combined to defeat the 1588 Armada.',
    catalyst: 'Medina Sidonia’s disciplined seven-mile crescent repelled Channel gunfire until anchoring off Calais near blockaded Dunkirk.',
    turningPoint: 'Eight midnight fireships (7 Aug) cut Spanish anchors; agile race-built galleons shattered ships at Gravelines while Elizabeth rallied Tilbury.',
    impact: 'Atlantic storms wrecked half Spain’s fleet around Scotland and Ireland, boosting English pride even though war lasted till 1604.',
    bridgeToNext: 'AQA Paper 2B Question 4 turns straight to the physical environments shaping 1588, Kenilworth, and Stamford.',
    keyAgents: ['Lord Charles Howard', 'Medina Sidonia', 'Elizabeth I at Tilbury'],
    vocabIdx: [3, 4, 5, 6, 7],
  },

  // PART 4 (KT4) Historic Environment Anchors
  {
    era: 'kt4', stream: 'historic_env', date: '2027 Prescribed Site', shortDate: '2027 HE',
    shortTitle: '2027: The Spanish Armada',
    title: '2027 Historic Environment: The English Channel, Calais & Gravelines (1588)',
    specTag: 'Part 4.1 • 2027 Exam Site', lessonIndex: 12, stageNum: 2,
    factorTags: ['Channel Geography', 'Race-Built Galleons', 'Tactics vs Weather'],
    q3Compare: '2027 Q4 Forecast: Weigh English tactics and ship technology against Spanish planning flaws and Channel storms.',
    catalyst: 'Philip II ordered Medina Sidonia up the narrow Channel without a deep harbour to meet Parma’s flat-bottomed Dunkirk barges.',
    turningPoint: 'English coastal supply ports, Baker’s nimble warships, four-wheeled gunnery, Calais fireships, and northern gales destroyed half Spain’s fleet.',
    impact: 'Shows how maritime location, warship design, and human leadership converged to defend Protestant England.',
    bridgeToNext: 'Compare military sea-defence at Gravelines with courtly stone display inside Kenilworth Castle.',
    keyAgents: ['Lord Charles Howard', 'Francis Drake', 'Matthew Baker'],
    vocabIdx: [0, 1],
  },
  {
    era: 'kt4', stream: 'historic_env', date: '2028 Prescribed Site', shortDate: '2028 HE',
    shortTitle: '2028: Kenilworth Castle',
    title: '2028 Historic Environment: Kenilworth Castle & the 1575 Royal Progress',
    specTag: 'Part 4.1 • 2028 Exam Site', lessonIndex: 12, stageNum: 3,
    factorTags: ['Patronage', 'Leicester’s Building', 'Great Rebuilding'],
    q3Compare: '2028 Q4 Forecast: Weigh Robert Dudley’s personal ambition against Great Rebuilding fashions and royal politics.',
    catalyst: 'Granted Kenilworth in 1563, favourite Robert Dudley rebuilt a Norman castle to host and court Elizabeth during her 1575 progress.',
    turningPoint: 'Master mason William Spicer raised soaring four-storey glazed Leicester’s Building, a stone Gatehouse, and gardens for 19 days of pageants.',
    impact: 'Embodies both peak Renaissance gentry display and the political tension surrounding Elizabeth’s refusal to marry.',
    bridgeToNext: 'Contrast Dudley’s luxury suite with dying Lord Burghley’s practical stone welfare at Stamford.',
    keyAgents: ['Robert Dudley (Leicester)', 'William Spicer', 'Queen Elizabeth I'],
    vocabIdx: [2, 3, 4],
  },
  {
    era: 'kt4', stream: 'historic_env', date: '2029 Prescribed Site', shortDate: '2029 HE',
    shortTitle: '2029: Burghley Almshouses',
    title: '2029 Historic Environment: Lord Burghley’s Almshouses, Stamford (1597)',
    specTag: 'Part 4.1 • 2029 Exam Site', lessonIndex: 12, stageNum: 4,
    factorTags: ['Deserving Poor', 'Burghley Prestige', '1601 Poor Law Link'],
    q3Compare: '2029 Q4 Forecast: Weigh genuine Christian care against social order fears and Cecil family status.',
    catalyst: 'Four terrible 1594–97 harvests deepened poverty just as ageing chief minister William Cecil rebuilt St Martin’s Hospital in 1597.',
    turningPoint: 'Neat Stamford limestone chambers housed 12 virtuous, church-going local bedesmen over 60 in blue Cecil livery with weekly coin pay.',
    impact: 'Mirrored exact deserving-versus-idle principles codified in Parliament’s 1597–1601 Poor Laws while showcasing Cecil generosity.',
    bridgeToNext: 'Mastery of Q4 combines physical evidence from all three sites with comparative causal judgement.',
    keyAgents: ['William Cecil (Burghley)', 'Twelve Elderly Bedesmen', 'Warden'],
    vocabIdx: [5, 6, 7],
  },
  {
    era: 'kt4', stream: 'historic_env', date: 'Exam Synthesis', shortDate: 'Q4 Method',
    shortTitle: 'Five Lenses for Q4 (16m)',
    title: 'Connecting Location, Function, Structure & People to Wider Society',
    specTag: 'Part 4.1 • 16-Mark Technique', lessonIndex: 12, stageNum: 5,
    factorTags: ['Location', 'Function & Structure', 'Sustained Judgement'],
    q3Compare: 'Compare three factors systematically on Q4 (16m, 0 SPaG) without writing descriptive guidebook prose.',
    catalyst: 'AQA Paper 2B Q4 tests whether candidates can convert architectural or maritime specifics into causal argument.',
    turningPoint: 'High-scoring essays link named physical evidence first to the prompt factor, then weigh two alternative factors cleanly.',
    impact: 'Earns Level 4 (13–16 marks, 10% of full GCSE) with zero wasted time on provenance or SPaG padding.',
    bridgeToNext: 'Every historic site ties directly back to Elizabeth’s court, society, religion, and Spanish war.',
    keyAgents: ['Paper 2B Candidates', 'State Builders', 'Naval Architects'],
    vocabIdx: [0, 7],
  },
];

function buildTimelineSidecar() {
  const milestones = RAW_MILESTONES.map((m, i) => {
    const lesson = unitData.lessons[m.lessonIndex];
    const blk = lesson.narrative_blocks[m.stageNum - 1] || lesson.narrative_blocks[0];
    const st = lesson.workbook_stages[m.stageNum - 1] || lesson.workbook_stages[0];
    const eraMap = ERA_MAPS[m.era];
    const keyTerms = (m.vocabIdx || [])
      .map((vi) => lesson.vocab[vi])
      .filter(Boolean)
      .map((v) => ({ term: v.term, definition: v.definition }));
    const resolvedImg = blk.image || lesson.banner_image || '/images/aqa_elizabethan_england/cover_unit_elizabethan.jpg';

    return {
      id: `${UNIT_ID}_ms_${String(i + 1).padStart(2, '0')}`,
      num: i + 1,
      order: i + 1,
      era: m.era,
      stream: m.stream,
      date: m.date,
      shortDate: m.shortDate,
      shortTitle: m.shortTitle,
      title: m.title,
      specTag: m.specTag,
      factorTags: m.factorTags || [],
      q3Compare: m.q3Compare || '',
      lessonId: lesson.id,
      lessonIndex: m.lessonIndex,
      stageNum: m.stageNum,
      imageUrl: resolvedImg,
      image: resolvedImg,
      caption: blk.caption || lesson.banner.caption,
      mapUrl: eraMap.url,
      mapCaption: eraMap.caption,
      catalyst: m.catalyst,
      turningPoint: m.turningPoint,
      impact: m.impact,
      bridgeToNext: m.bridgeToNext,
      keyAgents: m.keyAgents,
      keyTerms,
      vocabTerms: keyTerms.map((k) => k.term),
      stageQuestion: st.question,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v1-curated-living-timeline',
    courseTitle: 'Elizabethan England, c1568–1603',
    eyebrow: 'AQA GCSE 8145/2B/C (PAPER 2B) • BRITISH DEPTH STUDY TIMELINE & 2027–2029 SITES • 24 MILESTONES',
    beatLabels: {
      catalyst: '1. Context / Historical Catalyst',
      turningPoint: '2. Crucial Turning Point / Action',
      impact: '3. Political, Social & Religious Impact',
      bridgeBadge: '🔗 Causal Chain Bridge',
    },
    streamFilters: [
      { id: 'court_governance', label: 'Court, Parliament & Governance' },
      { id: 'society_culture', label: 'Golden Age, Poverty & Sailors' },
      { id: 'religion_threats', label: 'Religion, Mary Stuart & Spain' },
      { id: 'historic_env', label: 'Historic Environment (2027–29)' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'Part 1',
        badge: 'PART 1 (KT1)',
        pillLabel: 'Part 1: Court & Parliament',
        title: 'Part 1: Elizabeth’s Court and Parliament, c1568–1603',
        color: '#92400e',
        accent: '#b45309',
        softBg: '#fffbeb',
        softBorder: '#fde68a',
      },
      {
        id: 'kt2',
        code: 'Part 2',
        badge: 'PART 2 (KT2)',
        pillLabel: 'Part 2: Life in Elizabethan Times',
        title: 'Part 2: Life in Elizabethan Times',
        color: '#0369a1',
        accent: '#0284c7',
        softBg: '#f0f9ff',
        softBorder: '#bae6fd',
      },
      {
        id: 'kt3',
        code: 'Part 3',
        badge: 'PART 3 (KT3)',
        pillLabel: 'Part 3: Troubles Home & Abroad',
        title: 'Part 3: Troubles at Home and Abroad',
        color: '#991b1b',
        accent: '#dc2626',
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
// 2. CLASSROOM SPOTLIGHT STAGE ANSWERS (65 Stages, 0 (), <= 19w Clauses)
// ============================================================================
const STEM_FAMILIES = [
  [
    { badge: 'CAUSAL TRIGGER', stem: 'Faced with ____________, Elizabeth I and her councillors' },
    { badge: 'MECHANISM OF RULE', stem: 'Through ____________ and ____________, Tudor authority' },
    { badge: 'HISTORICAL IMPACT', stem: 'Ultimately, ____________ reshaped Elizabethan England because' },
  ],
  [
    { badge: 'POWER VS CHALLENGE', stem: 'Whereas ____________ threatened stability, ____________ instead' },
    { badge: 'TURNING POINT', stem: 'Once ____________ occurred, Parliament and the Crown' },
    { badge: 'LIMITS & BALANCE', stem: 'Even so, royal control stayed strained because' },
  ],
  [
    { badge: 'CLASS & SOCIETY', stem: 'Across England, ____________ transformed daily life for' },
    { badge: 'POLICY SHIFT', stem: 'Responding to ____________, authorities moved from' },
    { badge: 'SIGNIFICANCE & IMPACT', stem: 'In the short term ____________ mattered, yet long term' },
  ],
  [
    { badge: 'PLOT & SECURITY', stem: 'Driven by ____________, Walsingham’s spies and MPs' },
    { badge: 'RELIGIOUS TENSION', stem: 'Between ____________ and ____________, Elizabeth’s Middle Way' },
    { badge: 'INTERNATIONAL LINK', stem: 'Overseas, this crisis affected Spain and Scotland by' },
  ],
  [
    { badge: 'Q4 SITE LENS', stem: 'Through ____________ and ____________, the physical site reveals' },
    { badge: 'TACTICS & DESIGN', stem: 'Compared with ____________, ____________ demonstrated' },
    { badge: 'EVALUATION VERDICT', stem: 'Therefore, ____________ mattered most overall because' },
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
        const cleanCand = cand.replace(/["'“”‘’]/g, '').trim();
        const words = cleanCand.split(/\s+/).filter(Boolean);
        const cleanHint = words.length > 4 ? words.slice(0, 4).join(' ') : cleanCand;
        if (cleanHint && !cueTerms.some((c) => c.toLowerCase() === cleanHint.toLowerCase())) {
          cueTerms.push(cleanHint);
        }
      }
      while (cueTerms.length < 4) cueTerms.push(`Key point ${cueTerms.length + 1}`);

      const passage = [];
      const cueSources = [
        stripParens(wb.trigger || '').replace(/\.$/, ''),
        sentences[0] || '',
        sentences[1] || sentences[0] || '',
        stripParens(wb.connective || sentences[sentences.length - 1] || '').replace(/\.$/, ''),
      ];
      for (let i = 0; i < 4; i++) {
        const hint = capWords(cueTerms[i], 5);
        const cue = capWords(stripParens(cueSources[i] || '').replace(/^\[\d+\.\d+\]\s*/, ''), 18);
        passage.push({ hint, bullet: `${hint} → ${cue}` });
      }

      const nextWb = lesson.workbook_stages[sIdx + 1];
      const prevWb = sIdx > 0 ? lesson.workbook_stages[sIdx - 1] : null;
      const context = [];
      if (nextWb) {
        context.push({
          hint: `Leads to Stage ${stageNum + 1}`,
          bullet: `${capWords(stripParens(nextWb.title), 6)} → ${capWords(stripParens(nextWb.question), 16)}`,
        });
      } else if (lIdx + 1 < unitData.lessons.length) {
        const nextL = unitData.lessons[lIdx + 1];
        context.push({
          hint: `Bridges to ${nextL.prefix}`,
          bullet: `${stripParens(nextL.prefix)} → ${capWords(stripParens(nextL.enquiry), 16)}`,
        });
      } else {
        context.push({
          hint: 'Historic Environment Synthesis',
          bullet: 'Links 2027 Armada, 2028 Kenilworth Castle & 2029 Burghley’s Almshouses directly to 16m Q4 arguments',
        });
      }

      if (prevWb) {
        context.push({
          hint: `Builds on Stage ${stageNum - 1}`,
          bullet: `Connects back to ${capWords(stripParens(prevWb.title), 6)} → explain change and political effect`,
        });
      } else {
        context.push({
          hint: `AQA Paper 2B ${lesson.prefix}`,
          bullet: `Anchor exact names, dates, and causal terms from ${stripParens(wb.date)} without Q1 provenance`,
        });
      }

      const stems = STEM_FAMILIES[(lIdx * 2 + sIdx) % STEM_FAMILIES.length];
      const watchOut = capWords(
        `Anchor ${stripParens(wb.date)} clearly and tie ${cueTerms[0]} directly to wider Tudor power or society`,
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

  return { unit_id: UNIT_ID, lessons: lessonsMap };
}

// ============================================================================
// 3. 5-RING MIND MAP (`v9-5ring-twigs`, Exact Spec-Topic Mapping)
// ============================================================================
function trunc(s, max) {
  const clean = stripParens(cleanSpecText(s)).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return (sp > 18 ? cut.slice(0, sp) : cut).replace(/[,;:\-–—]+$/, '').trim();
}

// Explicit mapping of each (ktNum, topicIdx) to canonical lessonIndices in unitData.lessons
const SPEC_TOPIC_LESSON_MAP = {
  '1_0': [0],
  '1_1': [1],
  '1_2': [2],
  '1_3': [3],
  '2_0': [4, 5],
  '2_1': [6],
  '2_2': [7],
  '3_0': [8, 9],
  '3_1': [10, 11],
  '4_0': [12],
};

function buildMindmapSidecar() {
  const ktLabels = {
    1: { label: 'Part 1: Court & Parliament', dateChip: 'c1568–1603', side: 'left', color: '#92400e', search: 'Burghley' },
    2: { label: 'Part 2: Life in Elizabethan Times', dateChip: '1568–1603', side: 'right', color: '#0369a1', search: 'Hardwick' },
    3: { label: 'Part 3: Troubles Home & Abroad', dateChip: '1568–1588', side: 'left', color: '#991b1b', search: 'Armada' },
    4: { label: 'Part 4: Historic Environment', dateChip: '2027–2029', side: 'right', color: '#047857', search: 'Kenilworth' },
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

    const firstLessonIdx = SPEC_TOPIC_LESSON_MAP[`${ktNum}_0`][0];

    const subChildren = sec.topics.map((top, tIdx) => {
      const mappedIndices = SPEC_TOPIC_LESSON_MAP[`${ktNum}_${tIdx}`] || [firstLessonIdx];
      const primaryLessonIdx = mappedIndices[0];
      const primaryLesson = unitData.lessons[primaryLessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const shortSubTitle = trunc(`${code} ${cleanTopTitle}`, 38);
      const q2Chain = primaryLesson.workbook_stages
        .slice(0, 3)
        .map((s) => trunc(s.title, 24))
        .join(' → ');

      const ring3Nodes = mappedIndices.flatMap((lIdx) => {
        const les = unitData.lessons[lIdx];
        const groups = [
          { idSuffix: `l${lIdx + 1}_s1`, stages: [0, 1], label: trunc(`${les.workbook_stages[0].title} & ${les.workbook_stages[1].title}`, 40) },
          { idSuffix: `l${lIdx + 1}_s2`, stages: [2, 3, 4], label: trunc(`${les.workbook_stages[2].title} to ${les.workbook_stages[4].title}`, 40) },
        ];
        return groups.map((g) => {
          const ring4Nodes = g.stages.map((stIdx, cIdx) => {
            const st = les.workbook_stages[stIdx];
            const blk = les.narrative_blocks[stIdx];
            const bolds = extractBoldTermsFromHtml(blk.text);
            const descItems = String(st.desc || '')
              .split('•')
              .map((x) => stripParens(x).trim())
              .filter(Boolean);
            const tagPool = ['Q1 Interpret', 'Q2 Importance', 'Q3 Account', 'Q4 Site Study'];
            const r4Label =
              cIdx === 0
                ? trunc(`${descItems[0] || st.title} → ${descItems[1] || 'Impact'}`, 46)
                : trunc(st.title, 46);
            const twig1 = trunc(`${descItems[0] || bolds[0] || st.date}: ${stripParens(st.trigger).split(',')[0]}`, 44);
            const twig2 = trunc(`${descItems[1] || bolds[1] || 'Impact'}: ${stripParens(st.connective).split(',')[0]}`, 44);

            return {
              id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}`,
              tier: 4,
              tag: tagPool[(stIdx + tIdx) % tagPool.length],
              label: r4Label,
              lessonIndex: lIdx,
              stageIndex: stIdx,
              searchTerm: bolds[0] || descItems[0] || st.title,
              gloss: `${stripParens(st.trigger)} ${stripParens(st.connective)}`,
              children: [
                {
                  id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t1`,
                  tier: 5,
                  label: twig1,
                  lessonIndex: lIdx,
                  stageIndex: stIdx,
                  searchTerm: bolds[0] || st.title,
                  gloss: twig1,
                },
                {
                  id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t2`,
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

          return {
            id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}`,
            tier: 3,
            label: g.label,
            dateChip: les.workbook_stages[g.stages[0]].date,
            lessonIndex: lIdx,
            stageIndex: g.stages[0],
            searchTerm: les.vocab[0].term,
            gloss: g.stages.map((si) => les.workbook_stages[si].level_4 || '').join(' '),
            children: ring4Nodes,
          };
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
    optionCode: '8145/2B/C',
    paperType: 'AQA Paper 2B',
    paperLabel: 'AQA Paper 2 · Section B (British Depth Study)',
    courseTitle: 'Elizabethan England, c1568–1603',
    examDateBoundary: 'c1568–1603',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/2B/C). Independent educational resource — not endorsed by AQA.',
    contextBoundaryNote:
      'Covers the final thirty-five years of Queen Elizabeth I’s reign (c1568–1603): Court & Parliament, Life & Culture, Troubles Home & Abroad, and the 2027–2029 Historic Environment sites.',
    root: {
      id: 'root',
      tier: 0,
      label: 'Elizabethan England',
      subLabel: 'AQA 8145/2B/C',
      dateChip: 'c1568–1603',
      gloss:
        'British Depth Study exploring Elizabeth I’s court patronage, Parliament, Essex’s 1601 rising, the Great Rebuilding, Shakespeare’s Globe, the 1601 Poor Law, Drake & Raleigh, Catholics, Puritans, Mary Stuart, the 1588 Armada, and 2027–2029 Historic Environment studies.',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/aqa_elizabethan_england.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: '1558–1590',
      event: 'Royal Court, Patronage, Progresses & Balanced Privy Council',
      significance:
        'Elizabeth bound ambitious nobles with patronage and progresses while playing cautious Burghley and Hatton off against Walsingham and Leicester, preserving final royal decision.',
    },
    {
      year: '1566–1601',
      event: 'Parliament, Free Speech (Wentworth), Monopolies & Local JPs',
      significance:
        'Elizabeth called only 13 sessions for subsidies, jailed defiant Puritan Peter Wentworth over royal prerogative, calmed 1601 anger in her Golden Speech, and ruled counties via Lords Lieutenant and JPs.',
    },
    {
      year: '1568–1601',
      event: 'Marriage Dilemma, Virgin Queen Propaganda, Cecil vs Essex (1601)',
      significance:
        'Elizabeth’s 23-year marriage diplomacy split France and Spain before glorifying the "Virgin Queen"; Robert Cecil’s swift crushing of Essex’s 1601 rising proved late-reign Crown authority held.',
    },
    {
      year: '1570–1603',
      event: 'Rise of the Gentry, Great Rebuilding, Hardwick Hall & Theatre',
      significance:
        'Ex-abbey lands enriched gentry like Bess of Hardwick (Hardwick Hall) while Burbage’s 1599 Globe thrived under court patrons despite Puritan critics—even while inflation squeezed labourers.',
    },
    {
      year: '1563–1601',
      event: 'Poverty Crisis, Norwich Census (1570) & 1601 Elizabethan Poor Law',
      significance:
        'Population growth, inflation, enclosure, and 1594–97 failed harvests overwhelmed 1572 whipping laws, prompting Norwich-style poor rates culminating in the permanent 1601 Poor Law.',
    },
    {
      year: '1562–1600',
      event: 'Hawkins, Drake’s Circumnavigation (1577–80), Roanoke & East India Co.',
      significance:
        'Hawkins initiated English transatlantic slaving and Drake plundered Spanish Pacific silver before Raleigh’s failed Roanoke settlements and the 1600 East India Company shifted England toward global trade.',
    },
    {
      year: '1559–1588',
      event: 'Northern Rebellion (1569), 1570 Papal Bull, Campion & Recusancy',
      significance:
        'Pius V’s excommunication and 1580 Jesuits pushed Parliament from 1559 mildness to £20 recusancy fines and the 1585 Priests Act, isolating active plotters while most Catholics stayed loyal in 1588.',
    },
    {
      year: '1566–1593',
      event: 'Puritan Challenge: Parker, Grindal Prophesyings & Whitgift’s Crackdown',
      significance:
        'Elizabeth suspended Grindal in 1577 over prophesyings before hardline Whitgift’s 1583 Three Articles, backlash against the 1588–89 Marprelate Tracts, and the 1593 Act broke Presbyterian dissent.',
    },
    {
      year: '1568–1587',
      event: 'Mary, Queen of Scots: Ridolfi, Throckmorton, Babington & Fotheringhay',
      significance:
        'Walsingham’s 1586 Chartley beer-barrel cipher sting finally gave Elizabeth undeniable written treason proof under the 1585 Act, ending Mary’s 19-year threat on 8 February 1587.',
    },
    {
      year: '1585–1588',
      event: 'Treaty of Nonsuch (1585), Cadiz (1587) & Spanish Armada Victory (1588)',
      significance:
        'Drake’s Cadiz barrel strike, race-built galleons, Calais fireships (7 Aug), Gravelines four-wheeled broadsides, flawed Dunkirk plans, and northern storms smashed half Spain’s fleet.',
    },
  ];

  const ktFences = {
    1: { fence: 'c1568–1603 (1558–59 context)', warn: 'Avoid James I (1603+) clashes or Edward VI policies.' },
    2: { fence: 'c1568–1603 (Tudor Economy/Arts)', warn: 'Stay before 1607 Jamestown permanent colonisation or Jacobean masques.' },
    3: { fence: '1568–1588 (1559 Settlement background)', warn: 'Do NOT bring in the 1605 Gunpowder Plot (James I reign).' },
    4: { fence: 'Exam Year Specific (2027 · 2028 · 2029)', warn: 'Always tie physical site structure directly to Paper 2B Q4 debate (0 SPaG).' },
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
    optionCode: '8145/2B/C',
    paperLabel: 'AQA Paper 2 · Section B (British Depth Study)',
    courseTitle: 'Elizabethan England, c1568–1603',
    examDateBoundary: 'c1568–1603',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/2B/C). Independent educational resource — not endorsed by AQA.',
    nonExaminedContextNote:
      'Brief 1558–59 accession and Religious Settlement facts anchor c1568–1603 answers cleanly; keep every Q1/Q2/Q3/Q4 argument inside Elizabeth I’s reign (never 1605 Gunpowder Plot or 1607 Jamestown).',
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
    let safeg = null;
    if (idx === 7) {
      safeg = 'Teach John Hawkins’s 1562–68 transatlantic slave trade and Roanoke clashes (murder of Secotan chief Wingina) calmly with non-sensationalised historical empathy and African/Indigenous agency.';
    } else if (idx === 8 || idx === 10) {
      safeg = 'Present sixteenth-century executions (450 Northern Rebellion rebels, Edmund Campion, Margaret Clitherow, Mary Queen of Scots) strictly in objective historical context without graphic gore.';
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
        'AQA GCSE (9–1) History Paper 2 Section B Option BC: Elizabethan England, c1568–1603 (8145/2B/C).',
      disciplinary_threads:
        'Strict AQA Paper 2B Tariffs (40 marks, 50 mins, 0 SPaG marks): Q1 How convincing is Interpretation A? (8m — zero provenance!), Q2 Explain what was important about X (8m), Q3 Write an account of... (8m), Q4 Historic Environment Site Study (16m — 2027 Spanish Armada, 2028 Kenilworth Castle, 2029 Burghley’s Almshouses).',
      non_specialist_summary:
        'Covers 12 permanent lessons across Court & Parliament (KT1), Life in Elizabethan Times (KT2), Troubles Home & Abroad (KT3), plus Lesson 13 Interactive Historic Environment Hub (KT4).',
    },
    lessons: lessonsObj,
  };
}

// ============================================================================
// 6. PLENARY ARENA CORNERS, STANDOFFS & 13-QUESTION UNSEEN MOCK BANK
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
 * ARENA FOUR CORNERS: Elizabethan England, c1568–1603 (aqa_elizabethan_england)
 * 13 Curated Evaluative Historical Debates across Parts 1–4 (AQA 8145/2B/C).
 */
export const AQA_ELIZABETHAN_ENGLAND_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

const STANDOFF_DEBATES = [
  {
    prompt: 'Who actually drove Elizabethan court decisions: Queen Elizabeth I or her Male Ministers?',
    left: { name: 'Historian A: Personal Rule', title: 'Royal Caution & Patronage Control', points: ['Elizabeth pitted cautious Burghley against Leicester and Walsingham to keep the final casting vote.', 'She rebuked Dudley furiously in 1586 and controlled offices, monopolies, and summer progresses directly.'] },
    right: { name: 'Historian B: Ministerial Engine', title: 'Burghley & Walsingham’s Machinery', points: ['For 40 years Burghley ran royal finances and Parliament while Walsingham built Europe’s spy network.', 'On war with Spain and executing Mary Stuart, Council pressure narrowed Elizabeth’s room to stall.'] },
  },
  {
    prompt: 'Was Elizabeth I’s relationship with Parliament mainly Cooperative or Conflict-Ridden?',
    left: { name: 'Historian A: Broad Cooperation', title: '13 Productive Sessions', points: ['Elizabeth called Parliament just 13 times when needing war taxes, keeping daily relations smooth via Hatton and Cecil.', 'Even when Peter Wentworth protested in 1576, MPs themselves arrested him to protect harmony.'] },
    right: { name: 'Historian B: Sharp Friction', title: 'Free Speech & Monopolies Rows', points: ['Puritan MPs pressed persistently on religion and succession, seeing Wentworth jailed permanently in 1593.', 'In 1601 angry Commons protests over monopolies forced an urgent royal retreat in the Golden Speech.'] },
  },
  {
    prompt: 'Did Refusing to Marry Ultimately Strengthen or Weaken Queen Elizabeth I’s Rule?',
    left: { name: 'Historian A: Shrewd Protection', title: 'Virgin Queen & Diplomatic Leverage', points: ['Twenty-three years of courtship with Philip II and Anjou stopped France and Spain invading together.', 'Dressing as "Virgin Queen" Gloriana united subjects behind female rule while sparing England a foreign king.'] },
    right: { name: 'Historian B: Reckless Gamble', title: '1562 Smallpox & Succession Crisis', points: ['Almost dying of smallpox in 1562 without an heir risked instant Tudor civil war.', 'Leaving no named heir kept Mary Stuart’s Catholic plots alive until 1587 and strained late 1590s politics.'] },
  },
  {
    prompt: 'By 1601, was Elizabeth I’s Authority Crumbling or Still Securely Intact?',
    left: { name: 'Historian A: Authority Intact', title: '0 Londoners Backed Essex', points: ['When Essex rebelled in February 1601 and staged Richard II, not one London citizen joined him.', 'Elizabeth’s 30 Nov 1601 Golden Speech rallied MPs cleanly before a peaceful 1603 handover to James VI.'] },
    right: { name: 'Historian B: Strained Decline', title: '1590s Crisis & Faction', points: ['Four bad harvests, Irish war losses, and dying veteran ministers sparked vicious Cecil–Essex faction.', 'Even after victory, public criticism of monopolies showed waning prestige and weary rule.'] },
  },
  {
    prompt: 'Does England between 1568 and 1603 truly deserve the title ‘Golden Age’?',
    left: { name: 'Historian A: Elite Cultural Bloom', title: 'Gentry, Hardwick & Schools', points: ['Ex-abbey lands enriched country gentry who built glass-filled Hardwick Hall and expanded 70+ grammar schools.', 'Domestic peace avoided bloody continental religious wars while arts and portraits flourished.'] },
    right: { name: 'Historian B: Deep Class Divide', title: 'Halved Wages & 1590s Hunger', points: ['Food inflation cut real daily wages in half for over half the nation—the labouring poor.', 'Pottage diets, closed monasteries, and 1594–97 famine hit cottages harshly behind palace glamour.'] },
  },
  {
    prompt: 'What mattered more to the Elizabethan theatre’s survival: Royal Support or Popular Crowds?',
    left: { name: 'Historian A: Support from Court', title: 'Patrons & Master of Revels', points: ['Under 1572 vagrancy laws, only noble patrons kept actors safe from arrest and whipping.', 'Privy Council backing overturned London Mayor bans while Whitehall hired Chamberlain’s Men every Christmas.'] },
    right: { name: 'Historian B: Mass Audience', title: 'Penny Groundlings on Bankside', points: ['Southwark sat outside the Mayor’s walls, letting 3,000 daily tickets pay Oak bills at the 1599 Globe.', 'Penny apprentices and traders financed permanent stages even when preachers raged from pulpits.'] },
  },
  {
    prompt: 'What drove the 1601 Poor Law more: Genuine Pity for the Poor or Fear of Rebellion?',
    left: { name: 'Historian A: Compassionate Reform', title: 'Norwich Census & Work Schemes', points: ['Norwich’s 1570 survey proved widows and sick artisans genuinely lacked jobs, ending pure brutality.', 'Supplying parish wool and food doles showed real Christian civic duty (as at Burghley’s Almshouses).'] },
    right: { name: 'Historian B: Class Fear', title: 'Oxfordshire Riots & Vagabonds', points: ['Thomas Harman’s pamphlets and 1594–97 famine bread riots terrified gentlemen of armed uprisings.', 'Strict Houses of Correction and parish boundaries kept control tight over mobile "idle" strangers.'] },
  },
  {
    prompt: 'Should Elizabethan Sailors Be Remembered Mainly as Heroic Explorers or Ruthless Raiders?',
    left: { name: 'Historian A: Maritime Pioneers', title: 'Circumnavigation & Global Trade', points: ['Drake’s 1577–80 voyage, astrolabes, and race-built galleons proved global English seamanship.', 'Muscovy, Levant, and the 1600 East India Company opened enduring worldwide trade routes.'] },
    right: { name: 'Historian B: Slaving & Plunder', title: 'Hawkins, Piracy & Roanoke Violence', points: ['Hawkins launched violent transatlantic slave raids along Guinea from 1562–68 for profit.', 'Roanoke soldiers killed Secotan leader Wingina, and privateers raided unguarded Spanish towns.'] },
  },
  {
    prompt: 'Were English Catholics after 1570 a Mortal Danger or Mainly Loyal Subjects?',
    left: { name: 'Historian A: Serious Threat', title: '1569 Rising, Bull & Jesuits', points: ['Northern earls seized Durham (1569), Pope Pius V ordered disobedience (1570), and Allen urged Spanish invasion.', 'Smuggled Jesuits toured priest holes, pushing terrified ministers to enact £20 fines and the 1585 Priests Act.'] },
    right: { name: 'Historian B: Contained & Loyal', title: 'Church Papists & 1588 Unity', points: ['Southern Catholics ignored the 1569 rebellion and Campion disavowed treason on the scaffold.', 'By 1600 under 2% stayed open recusants, and Catholic gentlemen fought Spain loyally in 1588.'] },
  },
  {
    prompt: 'Did Puritanism Pose a Real Threat to Elizabeth’s Church, or Stay Safely Contained?',
    left: { name: 'Historian A: Sharp Challenge', title: 'Vestments, Grindal & Presbyterians', points: ['Refusing surplices (1566), parliamentary Prayer Book bills, and Archbishop Grindal’s 1576 defiance shook Church hierarchy.', 'Cartwright’s Presbyterians sought to dismantle royal bishops altogether.'] },
    right: { name: 'Historian B: Firmly Contained', title: 'Whitgift & Puritan Loyalty', points: ['Whitgift’s 1583 Three Articles broke Presbyterian cells while 1588–89 Marprelate Tracts disgusted sober MPs.', 'Fearing Catholic rivals more, loyal moderates submitted quietly after Leicester and Walsingham died.'] },
  },
  {
    prompt: 'Was Walsingham’s Spy Network or Mary’s Own Mistakes the Main Reason for Her 1587 Fall?',
    left: { name: 'Historian A: Walsingham’s Genius', title: 'Beer-Barrel Trap & Codebreakers', points: ['Uncovering Throckmorton (1583) and planting Gifford’s beer-barrel sting isolated Mary completely.', 'Thomas Phelippes’s cipher breakthroughs handed Elizabeth signed written proof under the 1585 Act.'] },
    right: { name: 'Historian B: Mary’s Fatal Choices', title: 'Plots & Babington Letter', points: ['Joining Ridolfi, Throckmorton, and Babington letters turned hesitant Elizabeth against sparing a fellow queen.', 'Willing England’s claim to foreign Philip II lost Mary crucial support even among British Catholics.'] },
  },
  {
    prompt: 'What Won the 1588 Spanish Armada: Superior English Ships & Tactics or Bad Spanish Plans & Storms?',
    left: { name: 'Historian A: English Naval Skill', title: 'Cadiz, Fireships & Gravelines', points: ['Drake wrecked water barrels at Cadiz (1587); Howard stayed upwind firing fast four-wheeled guns.', 'Midnight Calais fireships smashed Spain’s crescent before Gravelines broadsides drove them north.'] },
    right: { name: 'Historian B: Spanish Errors & Gales', title: 'Parma Blockade & Atlantic Storms', points: ['Philip II planned an impossible rendezvous with unready Dunkirk barges and no deep Channel port.', 'Channel guns sank few crescent ships—fierce storms round Scotland and Ireland caused most losses.'] },
  },
  {
    prompt: 'In Paper 2B Question 4, Does Site Design or Wider Tudor Context Carry More Weight?',
    left: { name: 'Historian A: Physical Site Proof', title: 'Stones, Glass & Hulls First', points: ['Named specifics—Leicester’s tall glass, Stamford’s 12 chambers, or 4-wheeled guns—prove grounded site mastery.', 'Physical alterations visibly reveal changing Tudor fashions and function over time.'] },
    right: { name: 'Historian B: Wider Contextual Link', title: 'Power, Poverty & Religion', points: ['Site stones only earn Level 4 when explicitly tied to 1575 marriage politics, 1597 famine, or 1585 war.', 'Weighing alternative Tudor factors transforms description into sustained 16-mark judgement.'] },
  },
];

function buildArenaStandoffsJs() {
  const out = {};
  unitData.lessons.forEach((l, idx) => {
    out[l.id] = STANDOFF_DEBATES[idx] || STANDOFF_DEBATES[0];
  });
  return `/**
 * HISTORIOGRAPHICAL STANDOFF: Elizabethan England, c1568–1603 (aqa_elizabethan_england)
 * 13 Balanced Analytical Debates across Parts 1–4 (AQA 8145/2B/C).
 */
export const AQA_ELIZABETHAN_ENGLAND_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

const UNSEEN_MOCK_BANK = [
  {
    lessonId: 'lesson_1_1', qCode: 'Q1', type: 'aqa_interpretation_8', marks: 8, targetMins: 10,
    questionText: 'How convincing is Interpretation A about the importance of Queen Elizabeth I’s royal progresses and patronage? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
    interpretation: {
      label: 'Interpretation A',
      author: 'Adapted from a modern political survey of Tudor monarchy (2020)',
      text: 'Royal progresses and patronage were little more than costly holidays that weakened Queen Elizabeth I’s control. Staying at noble country mansions left Privy Councillors idle in London while giving greedy favourites too much local independence.',
    },
    l1: 'Interpretation A says progresses weakened Elizabeth because she went on holiday. Actually, nobles had to pay for her food and Elizabeth stayed in control by giving out jobs.',
    l2: 'Interpretation A exaggerates the weakness of progresses and patronage. Far from losing control, Elizabeth used summer progresses to let wealthy hosts like Robert Dudley at Kenilworth absorb royal household costs while showing royal majesty to ordinary villagers. Patronage likewise made nobles compete at court rather than rebel.',
    l4: '<p>Interpretation A is convincing only in recognising the financial and logistical strain court travel placed upon royal hosts—many nobles privately dreaded ruining their estates feeding hundreds of courtiers for weeks. However, its central conclusion that progresses and patronage weakened Elizabeth’s control is largely unconvincing.</p><p>In reality, royal patronage was Elizabeth’s sharpest non-military weapon for holding noble loyalty. Because Tudor England had no salaried bureaucracy or standing army, controlling Crown appointments, titles, and monopolies kept ambitious nobles competing peacefully at Whitehall and Hampton Court around balanced circles led by William Cecil, Walsingham, and Leicester. Similarly, summer royal progresses extended royal authority outward across southern and Midland shires: freeing Elizabeth from London summer plague, dazzling provincial villagers face to face, and draining over-mighty noble fortunes rather than enriching rivals.</p>',
  },
  {
    lessonId: 'lesson_1_2', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how tensions developed between Queen Elizabeth I and Parliament over freedom of speech and monopolies.',
    l1: 'Elizabeth banned MPs from talking about marriage and Church reform. Puritan Peter Wentworth argued for free speech in 1576 and 1593 and went to the Tower. Later MPs complained about monopolies in 1601.',
    l2: 'Early tension surfaced when Puritan MPs such as Peter Wentworth pressed freedom of speech on forbidden royal prerogative subjects (succession and religion) in 1576 and 1593, ending in his imprisonment. Later war costs forced Elizabeth to grant courtier monopolies on salt and starch, sparking bitter 1597 and 1601 Commons protests resolved by her Golden Speech.',
    l4: '<p>Relations between Elizabeth I and Parliament stayed cooperative on local laws and subsidies yet flared sharply whenever finance or religion crossed Elizabeth’s royal prerogative. During her middle decades, friction focused on parliamentary <strong>freedom of speech</strong>. Outspoken Puritan MPs argued representatives should freely debate Elizabeth’s marriage, Prayer Book reform, and naming an heir—matters Elizabeth guarded strictly as Crown business. When Peter Wentworth protested royal intimidation in 1576, cautious fellow MPs briefly sent him to the Tower; when he returned with a 1593 succession petition, Elizabeth jailed him until death.</p><p>By the 1590s, grinding war in Spain and Ireland shifted tension toward <strong>monopolies</strong>. Unable to reward courtiers with cash, Elizabeth granted exclusive patents raising everyday salt, glass, and vinegar prices. Furious MPs challenged royal licences loudly in 1597 and November 1601, stalling subsidy votes until Elizabeth cancelled abusive monopolies and restored loyalty in her Golden Speech.</p>',
  },
  {
    lessonId: 'lesson_1_3', qCode: 'Q2', type: 'aqa_importance_8', marks: 8, targetMins: 10,
    questionText: 'Explain what was important about Queen Elizabeth I’s ‘Virgin Queen’ image and marriage diplomacy.',
    l1: 'The Virgin Queen image made Elizabeth look pure and powerful in paintings after she refused to marry foreign princes like the Duke of Anjou.',
    l2: 'First, twenty-three years of marriage diplomacy with King Philip II, Archduke Charles, and France’s Duke of Anjou stopped Catholic Europe forming a united invasion alliance against England. Second, turning her refusal to marry into the sacred "Virgin Queen" Gloriana image via portraits and Accession Day tilts built deep national loyalty.',
    l4: '<p>Elizabeth’s marriage diplomacy was strategically crucial because dangling courtship talks kept stronger Catholic rivals divided without surrendering English sovereignty. From Philip II in 1559 through Archduke Charles and her 1579–81 talks with France’s Catholic Duke of Anjou, keeping suitors hopeful repeatedly delayed Franco-Spanish alliances against Protestant England while letting Elizabeth maintain independence from any foreign husband.</p><p>Equally important, transforming childless singleness into the mystical <strong>Virgin Queen</strong> myth countered Tudor prejudice against female rule. Controlled portrait patterns—like the Sieve and Ermine portraits—alongside strict printing censorship against critics like John Stubbs and dazzling annual 17 November Accession Day tilts convinced subjects Elizabeth was wedded solely to England’s welfare, fortifying loyalty even while her unresolved succession remained dangerous until 1603.</p>',
  },
  {
    lessonId: 'lesson_1_4', qCode: 'Q1', type: 'aqa_interpretation_8', marks: 8, targetMins: 10,
    questionText: 'How convincing is Interpretation A about why Essex’s Rebellion failed in February 1601? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
    interpretation: {
      label: 'Interpretation A',
      author: 'Adapted from an analytical biography of Tudor courtiers (2018)',
      text: 'The Earl of Essex’s 1601 rising failed solely because bad weather rained heavily on February 8th, spoiling his gunpowder. Had the morning stayed dry, angry Londoners tired of taxes and monopolies would certainly have backed Essex to overthrow Robert Cecil.',
    },
    l1: 'Interpretation A says Essex failed because of rain. That is wrong because Londoners hated treason, locked their doors, and Robert Cecil quickly called Essex a traitor.',
    l2: 'Interpretation A is deeply unconvincing. Although Londoners disliked 1590s monopolies and war taxes, they remained firmly loyal to Queen Elizabeth and refused to risk civil war. Robert Cecil acted rapidly to declare Essex a traitor while Essex’s tiny force of 200 desperate men had already wrecked his standing in Ireland (1599).',
    l4: '<p>Interpretation A is convincing only in noticing genuine urban frustration over late-1590s war taxation, four bad harvests (1594–97), and inflated monopolies. However, blaming rain for Essex’s collapse ignores overwhelming political reasons why his rebellion was doomed from the start.</p><p>First, despite staging Shakespeare’s <em>Richard II</em> at the Globe to stir rebellion, Robert Devereux could muster barely two hundred desperate followers after losing his sweet wines monopoly in 1600 following his 1599 Irish failure. Second, when Essex marched into the City on 8 February 1601 expecting cheering mobs, not a single ordinary London citizen joined him: peaceful shopkeepers and merchants feared street looting and rejected armed treason against an ageing Queen. Finally, Secretary Robert Cecil controlled Whitehall communications, quickly proclaiming Essex a traitor and sealing river approaches until Essex surrendered within hours.</p>',
  },
  {
    lessonId: 'lesson_2_1', qCode: 'Q2', type: 'aqa_importance_8', marks: 8, targetMins: 10,
    questionText: 'Explain what was important about Hardwick Hall and the Great Rebuilding for Elizabethan society.',
    l1: 'Hardwick Hall and the Great Rebuilding were important because rich gentry built comfortable big houses with lots of glass instead of dark castles.',
    l2: 'First, the Great Rebuilding reflected domestic peace and the dramatic rise of untitled gentry enriched by former monastic estates and rising agricultural rents. Second, architect Robert Smythson’s towering glass-filled Hardwick Hall built for Bess of Hardwick showed how luxury display and formal education divided comfortable elites from struggling poor cottagers.',
    l4: '<p>The Great Rebuilding was socially important because it inscribed Tudor stability and shifting wealth directly into England’s countryside. Freed from medieval baronial civil wars, gentry landowners enriched by ex-monastic estates and sheep rents replaced draughty stone castles with comfortable brick and limestone homes fitted with chimneys, oak galleries, and glass panes—seen even at smaller yeomen farmhouses.</p><p>At the elite summit, Bess of Hardwick and Robert Smythson’s <strong>Hardwick Hall</strong> (1590–97)—famed for "more glass than wall"—demonstrated extraordinary gentry ambition alongside rising female property influence. Yet these dazzling prodigy houses simultaneously underlined growing inequality: while gentry sons filled 70+ grammar schools and Oxford colleges, half the nation stayed in bare cottages facing falling real wages.</p>',
  },
  {
    lessonId: 'lesson_2_2', qCode: 'Q1', type: 'aqa_interpretation_8', marks: 8, targetMins: 10,
    questionText: 'How convincing is Interpretation A about who attended and supported the Elizabethan theatre? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
    interpretation: {
      label: 'Interpretation A',
      author: 'Adapted from a literary history of Renaissance London (2020)',
      text: 'The Globe and other Elizabethan playhouses survived because poor uneducated groundlings loved rough violent blood sports, while educated nobles and royal courtiers stayed strictly away in disgust at vulgar tavern entertainment.',
    },
    l1: 'Interpretation A says nobles hated theatres and only poor groundlings went. That is untrue because Elizabeth watched plays at court and nobles sat in cushioned galleries.',
    l2: 'Interpretation A is convincing about strong enthusiasm from ordinary penny groundlings enjoying exciting battles beside Bankside bear-baiting arenas. However, it is completely wrong about nobles staying away: Queen Elizabeth enjoyed court performances, noble patrons licensed acting companies like the Lord Chamberlain’s Men, and wealthier spectators sat in covered Globe galleries.',
    l4: '<p>Interpretation A is convincing only in recognising the huge appetite of ordinary London apprentices, soldiers, and market traders who paid one penny to stand as groundlings round Southwark stages alongside noisy bear-baiting rings. Fast-paced sword fights, ghosts, and comic clowns clearly drew broad working crowds.</p><p>Yet Interpretation A severely misrepresents noble and royal attitudes. Without decisive support from court and wealthy patrons, commercial theatres could never have functioned under the 1572 Vagabonds Act. Queen Elizabeth delighted in holiday performances by Shakespeare’s Lord Chamberlain’s Men, censored safely by the Master of the Revels, while Privy Councillors shielded companies from City aldermen’s 1574 bans. Furthermore, gallery seating costing two to sixpence packed gentry and law students right above the pit.</p>',
  },
  {
    lessonId: 'lesson_2_3', qCode: 'Q2', type: 'aqa_importance_8', marks: 8, targetMins: 10,
    questionText: 'Explain what was important about the 1570 Norwich Census of the Poor in shaping attitudes to poverty.',
    l1: 'The 1570 Norwich Census was important because magistrates counted over 2,000 poor people, saw they were hard workers, taxed rich houses, and gave them wool work.',
    l2: 'First, the 1570 Norwich Census proved that most poor people were elderly widows, injured workers, and low-paid female spinners rather than lazy vagabond tricksters mocked by Thomas Harman. Second, Norwich’s compulsory weekly poor tax and raw wool spinning schemes created the practical blueprint later copied into the national 1601 Elizabethan Poor Law.',
    l4: '<p>Norwich’s 1570 Census of the Poor was crucial because it replaced fearful class stereotypes with hard social evidence. Influenced by sensational 1567 tracts like Thomas Harman’s <em>Caveat</em>, Tudor lawmakers assumed wandering beggars were idle rogues—leading to brutal whipping and ear-boring under the 1572 Vagabonds Act. By interviewing over two thousand local poor residents individually, Norwich magistrates proved most needy folk were respectable elderly widows and underpaid textile spinners desperate for honest wages.</p><p>Consequently, Norwich’s solutions transformed national welfare policy. Combining compulsory weekly local taxes on wealthy citizens with parish wool supplies and youth training, Norwich (alongside Ipswich and York) proved structured municipal relief worked—directly supplying the blueprint Parliament codified nationwide in the 1601 Poor Law.</p>',
  },
  {
    lessonId: 'lesson_2_4', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how English voyages and overseas trade changed between the 1560s and 1600.',
    l1: 'First John Hawkins attacked West Africans for the slave trade in the 1560s. Then Francis Drake sailed round the world in 1577–80. Later Walter Raleigh tried settling Roanoke, and in 1600 the East India Company started.',
    l2: 'Initially blocked Antwerp markets pushed seamen toward armed privateering and slaving—seen in Hawkins’s 1562–68 Guinea raids and Drake’s lucrative 1577–80 circumnavigation. By the 1580s–1600s, ambitions evolved into planned colonisation under Raleigh at Roanoke (1585–90) and regulated joint-stock spice trade via the 1600 East India Company.',
    l4: '<p>Between the 1560s and 1600, English maritime enterprise expanded steadily from violent Atlantic raiding into permanent intercontinental trade. Cut off from Dutch Antwerp cloth ports, Plymouth seamen led by John Hawkins (1562–68) forced England into the transatlantic slave trade until Spain’s 1568 ambush at San Juan de Ulúa ignited open retaliation. Aided by Ortelius charts, brass astrolabes, and Matthew Baker’s swift race-built galleons, Francis Drake took privateering global in 1577–80—plundering Pacific treasure ships aboard the <em>Golden Hind</em> for a 4,700 per cent investor profit.</p><p>Thereafter, English aims broadened beyond short-term plunder. In 1584 Walter Raleigh sponsored permanent settlement attempts at Roanoke Island, though bad planning, violent clashes murdering Secotan chief Wingina, and 1588 Armada delays doomed colonists by 1590. Ultimately, merchant shareholders laid lasting global foundations by pairing Muscovy and Levant diplomacy with Elizabeth’s December 1600 charter creating the East India Company.</p>',
  },
  {
    lessonId: 'lesson_3_1', qCode: 'Q2', type: 'aqa_importance_8', marks: 8, targetMins: 10,
    questionText: 'Explain what was important about the 1569 Northern Rebellion for Elizabethan religious policy.',
    l1: 'The 1569 Northern Rebellion was important because Catholic earls held Mass at Durham Cathedral, failed to beat royal armies, and showed Elizabeth she needed stricter laws.',
    l2: 'First, the 1569 Northern Rebellion shattered Elizabeth’s quiet 1560s Middle Way calm by revealing how dangerous Mary Queen of Scots’s northern presence and disgruntled Catholic earls could be. Second, its rapid defeat with 450 hangings proved southern English Catholics lacked appetite for revolt—just as Rome’s late 1570 Papal Bull hardened government policy permanently.',
    l4: '<p>The November 1569 Northern Rebellion was a vital turning point ending Elizabeth’s first decade of relaxed religious enforcement. Marching four thousand men into Durham Cathedral to burn English Bibles and restore Latin Mass—aiming to restore northern noble influence and wed Mary Stuart to the Duke of Norfolk—the Earls of Northumberland and Westmorland exposed how violently Mary’s 1568 arrival had destabilised northern loyalty.</p><p>Yet the rising’s rapid collapse proved equally important for understanding Catholic limits. Southern English Catholics stayed loyal to their Queen, promised Spanish troops never arrived, and Elizabeth deterred future northern unrest with around 450 village executions. When Pope Pius V issued his 1570 excommunication Bull shortly afterwards, Burghley and Parliament pivoted permanently toward harsh treason and recusancy laws.</p>',
  },
  {
    lessonId: 'lesson_3_2', qCode: 'Q1', type: 'aqa_interpretation_8', marks: 8, targetMins: 10,
    questionText: 'How convincing is Interpretation A about Archbishop Edmund Grindal and Puritan resistance? Explain your answer based on your contextual knowledge and what it says in Interpretation A.',
    interpretation: {
      label: 'Interpretation A',
      author: 'Adapted from a history of Tudor Church leadership (2017)',
      text: 'Archbishop Edmund Grindal openly encouraged radical Separatists to overthrow Queen Elizabeth’s bishops and build an independent Puritan republic, forcing Elizabeth to hang him alongside plotters in 1583.',
    },
    l1: 'Interpretation A says Grindal wanted to overthrow bishops and got hanged in 1583. That is wrong because he stayed loyal, only defended Bible prophesyings, and died under house arrest in 1583.',
    l2: 'Interpretation A is convincing only in recognising that Grindal clashed dramatically with Elizabeth over religion in 1576–77. However, its claims about radical Separatism and execution are completely false: Grindal was a loyal moderate bishop defending clergy preaching meetings called prophesyings to train village vicars, and Elizabeth merely suspended him until his natural death in 1583.',
    l4: '<p>Interpretation A is convincing solely in spotting serious tension between Queen Elizabeth I and Archbishop Edmund Grindal during the late 1570s. When Elizabeth ordered prophesyings outlawed in 1576 fearing they encouraged radical criticism, Grindal famously refused in writing citing God’s Word—exposing sharp limits to Crown authority over sincere Protestant bishops.</p><p>Beyond that clash, Interpretation A is factually wrong and unconvincing. Grindal was never a Separatist seeking to abolish bishops or overthrow the Queen; he valued prophesyings strictly as orderly regional sermon-training seminars to raise poor parish standards within Elizabeth’s 1559 settlement. Moreover, Elizabeth never executed her Archbishop: she placed Grindal under suspended house arrest from 1577 until he died naturally in 1583—reserving 1593 execution laws solely for tiny extremist Separatist groups led by Barrow and Greenwood under hardline successor John Whitgift.</p>',
  },
  {
    lessonId: 'lesson_3_3', qCode: 'Q2', type: 'aqa_importance_8', marks: 8, targetMins: 10,
    questionText: 'Explain what was important about Sir Francis Walsingham in protecting Queen Elizabeth I.',
    l1: 'Francis Walsingham was important because he ran spies across Europe, caught Francis Throckmorton in 1583, and used beer barrels in 1586 to trap Mary, Queen of Scots.',
    l2: 'First, Walsingham built an international intelligence network of spies and codebreakers like Thomas Phelippes that uncovered Catholic invasion and assassination schemes early, including the 1583 Throckmorton Plot. Second, his 1586 Chartley beer-barrel sting finally gave hesitant Elizabeth undeniable written proof of Mary Stuart’s assent in the Babington Plot, unlocking her 1587 execution.',
    l4: '<p>Sir Francis Walsingham’s intelligence service was indispensable to Elizabeth’s personal survival during the perilous 1580s. Taking office as Principal Secretary in 1573 and investing huge personal sums in European agents, Walsingham embedded informants inside Catholic embassies, French Guise circles, and English seminaries. Watching suspect Francis Throckmorton for six months in 1583 exposed Spanish Ambassador Mendoza’s invasion links early—leading directly to Mendoza’s expulsion and the protective 1584–85 Bond of Association.</p><p>Most decisively of all, Walsingham solved the nineteen-year political stalemate over Mary, Queen of Scots. Knowing Elizabeth would never kill an anointed queen without watertight treason proof, Walsingham staged Gilbert Gifford’s 1586 beer-barrel mail trap at Chartley Hall so master decoder Thomas Phelippes copied every word—snaring Mary’s July cipher assent to Anthony Babington’s six assassins and securing Fotheringhay justice in 1587.</p>',
  },
  {
    lessonId: 'lesson_3_4', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of the causes of tension between England and Spain up to the launch of the 1588 Armada.',
    l1: 'Spain hated England because of Protestant religion, Drake stealing silver, Elizabeth helping Dutch Protestants in 1585, and killing Mary Queen of Scots in 1587.',
    l2: 'Long-term religious hostility between Catholic King Philip II and Protestant Elizabeth deepened through John Hawkins’s illegal Caribbean slaving, Francis Drake’s 1577–80 Pacific treasure raids, and Spanish backing for English plots like Throckmorton (1583). Open war followed Elizabeth’s 1585 Treaty of Nonsuch sending soldiers to the Netherlands, Drake’s 1587 Cadiz raid, and Mary Stuart’s execution.',
    l4: '<p>Anglo-Spanish relations deteriorated steadily from uneasy diplomatic coldness in the 1560s into full-scale naval confrontation by 1588 through religious, commercial, and security clashes. Religiously, devout King Philip II backed Catholic counter-reformation against Protestant Elizabeth, while his ambassador Bernardino de Mendoza backed English plots until Walsingham expelled him over the 1583 Throckmorton conspiracy. Economically, English sailors broke Spain’s New World trade monopoly—first via John Hawkins’s 1562–68 slaving raids ending at San Juan de Ulúa, then via Francis Drake’s 1577–80 Pacific plunder crowned by Elizabeth’s 1581 knighthood.</p><p>The decisive break arrived in the Netherlands: alarmed by Duke Parma seizing Antwerp in 1585, Elizabeth signed the Treaty of Nonsuch dispatching Leicester’s army to protect Dutch rebels. Combined with Drake’s 1587 Cadiz strike and Mary, Queen of Scots’s 1587 execution naming Philip II her heir, Spain launched its "Invincible" 1588 Armada.</p>',
  },
  {
    lessonId: 'lesson_13', qCode: 'Q4', type: 'aqa_historic_env_16', marks: 16, spag: 0, targetMins: 20,
    questionText: 'Historic Environment Synthesis Practice (2027/2028/2029): "Politics and patronage were the main reasons why Elizabethan historic sites—such as Kenilworth Castle or the Armada corridor—were shaped and remembered." How far does a study of your chosen Elizabethan site (2027 Armada / 2028 Kenilworth Castle / 2029 Burghley’s Almshouses) support this statement?',
    l1: 'Politics and patronage shaped sites like Kenilworth Castle where Robert Dudley built Leicester’s Building for Elizabeth in 1575, or Stamford where Lord Burghley built almshouses in 1597, while war and weather mattered for the Armada.',
    l2: 'Politics and patronage strongly shaped Elizabethan sites—seen at 2028’s Kenilworth Castle where Dudley rebuilt a royal gift with glazed towers to woo Elizabeth in 1575, and 2029’s Burghley’s Almshouses where Cecil displayed pious family status beside Stamford bridge. Yet military geography, technology, and storms weighed heaviest at 2027’s Spanish Armada corridor, alongside architectural Great Rebuilding fashions and genuine religious charity.',
    l4: '<p>Testing your prescribed Historic Environment site requires judging how far high politics and royal patronage drove physical evidence against competing religious, economic, and tactical realities. For <strong>2028 candidates (Kenilworth Castle)</strong>, politics and patronage provide the sharpest primary explanation: Elizabeth’s 1563 royal grant empowered Earl Robert Dudley to commission master mason William Spicer to add a twin-turreted Gatehouse, formal gardens, and four-storey red-sandstone Leicester’s Building—staging nineteen days of 1575 pageants costing vast fortunes to pursue royal marriage while simultaneously reflecting broader Great Rebuilding fashions and Midlands security.</p><p>For <strong>2029 candidates (Lord Burghley’s Almshouses)</strong>, noble status and orderly governance beside Stamford’s Great North Road bridge similarly shaped golden limestone chambers and blue Cecil livery coats—yet sincere Christian duty toward twelve settled elderly bedesmen during 1594–97 famine harvests proved equally fundamental, prefiguring the 1601 Poor Law.</p><p>Conversely, for <strong>2027 candidates (The Spanish Armada)</strong>, royal court funding backed Hawkins and Matthew Baker’s swift race-built galleons, yet military tactics (Calais fireships, Gravelines rapid four-wheeled gunnery), Spanish Dunkirk harbour flaws, and fierce Scottish/Irish storms proved far more decisive than court patronage alone. Ultimately, strong Question 4 essays integrate exact site structure with multi-factor comparison tailored squarely to your exam year.</p>',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  UNSEEN_MOCK_BANK.forEach((item) => {
    const canonId = unitData.lessons.find((l) => l.alias_ids.includes(item.lessonId))?.id || item.lessonId;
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
            text: `<p>${item.l1}</p>`,
            verdict: 'Level 1 (2/8) — Basic assertion; expand with two precise Elizabethan paragraphs and direct causal explanation.',
          },
          tier_5m: {
            title: '5/8 Developed Response',
            score: '5 / 8 marks',
            level: 'Level 3 (Developed Explanation)',
            text: `<p>${item.l2}</p>`,
            verdict: 'Level 3 (5/8) — Clear two-sided or twin-factor explanation; deepen exact period dates and overall verdict for Level 4.',
          },
          tier_8m: {
            title: '8/8 Grade 9 ★',
            score: '8 / 8 marks',
            level: 'Level 4 Top (Sustained Analysis)',
            badge: 'AQA 2B Benchmark',
            text: item.l4,
            verdict: 'Level 4 (8/8) — Sharp contextual testing / dual-factor depth with zero wasted provenance padding (~250–320w).',
          },
        }
      : {
          tier_4m: {
            title: '4/16 Basic Site Recall',
            score: '4 / 16 marks (0 SPaG)',
            level: 'Level 1 (Descriptive Comments)',
            text: `<p>${item.l1}</p>`,
            verdict: 'Level 1 (4/16) — Descriptive comments; test the named factor directly against two alternatives using physical site details.',
          },
          tier_10m: {
            title: '10/16 Developed Site Essay',
            score: '10 / 16 marks (0 SPaG)',
            level: 'Level 3 (Balanced Evaluation)',
            text: `<p>${item.l2}</p>`,
            verdict: 'Level 3 (10/16) — Solid site details and alternatives; build deeper sustained judgement across physical structure and context.',
          },
          tier_16m: {
            title: '16/16 Grade 9 ★',
            score: '16 / 16 marks (0 SPaG)',
            level: 'Level 4 Top (Complex Comparative Site Judgement)',
            badge: 'AQA 2B Q4 Benchmark',
            text: item.l4,
            verdict: 'Level 4 (16/16, 0 SPaG) — Named physical evidence + 3 balanced factors + clear verdict on how the site reflects Elizabethan England.',
          },
        };

    lessonsObj[canonId] = [
      {
        id: `${UNIT_ID}_${canonId}_extra_${item.qCode.toLowerCase()}`,
        mockId: `${UNIT_ID}_2b_practice`,
        qCode: item.qCode,
        mockTitle: 'AQA Paper 2 Sec B (8145/2B/C) Unseen Practice Station',
        paperCode: 'AQA Paper 2B (8145/2B/C)',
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
      },
    ];
  });

  return `/**
 * AQA GCSE (9–1) Paper 2 Section B Option BC (8145/2B/C):
 * Elizabethan England, c1568–1603
 * Unseen Additional Practice Question Bank across Lessons 1–13.
 *
 * Calibrated strictly to AQA 8145/2B/C tariffs (Q1–Q3 8m, Q4 16m 0 SPaG) with Object model_tiers.
 */
export const MOCK_BANK_AQA_ELIZABETHAN_ENGLAND = ${JSON.stringify({ aqa_elizabethan_england: lessonsObj }, null, 2)};\n`;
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
    `✅ Built all aqa_elizabethan_england sidecars & engine banks: ${tl.milestones.length} timeline milestones, 65 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & 13 unseen mocks.`,
  );
}

main();
