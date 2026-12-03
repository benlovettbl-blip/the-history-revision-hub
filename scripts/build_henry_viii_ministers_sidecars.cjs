/**
 * Deterministic Sidecar & Engine Bank Compiler for `henry_viii_ministers` (1HI0/B3)
 *
 * Writes ONLY `henry_viii_ministers`-scoped files:
 *  1. data/timelines/henry_viii_ministers.json (+ public/data/timelines/...)
 *  2. data/stage_answers/henry_viii_ministers.json (+ public/data/stage_answers/...)
 *  3. data/mindmaps/henry_viii_ministers.json (+ public/data/mindmaps/...)
 *  4. data/spec_trees/henry_viii_ministers.json (+ public/data/spec_trees/...)
 *  5. data/glossary/henry_viii_ministers.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/henry_viii_ministers.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/henry_viii_ministers.js
 *  8. src/engine/arena_standoffs/henry_viii_ministers.js
 *  9. src/engine/mock_exam_bank_henry_viii_ministers.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'henry_viii_ministers';

const unitData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'),
);
const specData = JSON.parse(
  fs.readFileSync(
    path.join(ROOT, 'public', 'data', 'specifications', 'paper2_b3_henry_viii_ministers.json'),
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
    url: '/images/henry_viii_ministers/atlas/h8_atlas_era_1_wolsey_europe_1509_29.svg',
    caption: 'Reference Map: England, Suffolk (1525 Amicable Grant), Cloth of Gold (1520), Pavia (1525) & Rome (1527).',
  },
  kt2: {
    url: '/images/henry_viii_ministers/atlas/h8_atlas_era_2_break_with_rome_1529_36.svg',
    caption: 'Reference Map: Westminster, Blackfriars, Tower of London, Canterbury, Calais & Cleves (1529–40).',
  },
  kt3: {
    url: '/images/henry_viii_ministers/atlas/h8_atlas_era_3_monasteries_pilgrimage_1536_40.svg',
    caption: 'Reference Map: Dissolved Monasteries & the 1536 Lincolnshire and Yorkshire Uprisings (1535–40).',
  },
};

const RAW_MILESTONES = [
  // L1 (idx 0)
  {
    era: 'kt1', stream: 'kingship_marriages', date: 'April–June 1509', shortDate: '1509',
    shortTitle: 'Henry VIII’s 1509 Accession',
    title: 'Young Henry VIII’s Accession, Empson & Dudley & Coronation',
    specTag: 'KT 1.1 • Society & Accession', lessonIndex: 0, stageNum: 3,
    catalyst: 'After frugal Henry VII’s suspicious final years of financial bonds, eighteen-year-old Henry VIII inherited £300,000 and a peaceful kingdom hungry for chivalric generosity.',
    turningPoint: 'Within days of April 1509, Henry cancelled 175 harsh bonds, locked hated tax enforcers Empson and Dudley in the Tower, and wed Catherine of Aragon in June.',
    impact: 'Nobles and humanist scholars hailed a golden age, while Spain’s marriage alliance gave young Henry diplomatic backing to pursue glory in France.',
    bridgeToNext: 'Disliking routine state paperwork, the athletic Renaissance King soon empowered tireless ministers.',
    keyAgents: ['Henry VIII', 'Catherine of Aragon', 'Empson and Dudley'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'kingship_marriages', date: '1509–1514', shortDate: '1509–14',
    shortTitle: 'Renaissance Style & Rule',
    title: 'Divine-Right Sovereignty, Privy Chamber & Part-Time Kingship',
    specTag: 'KT 1.1 • Sovereignty & Style', lessonIndex: 0, stageNum: 5,
    catalyst: 'Educated in Latin, theology, and music yet obsessed with jousting, hunting, and imitating Henry V, Henry found daily treasury and council paperwork tedious.',
    turningPoint: 'Guarding ultimate divine-right sovereignty beneath his closed imperial crown, Henry combined sudden decisive interventions with sweeping delegation of routine business.',
    impact: 'Without a standing army or police force, government relied on the Royal Council, Privy Chamber access, unpaid county JPs—and energetic Chief Ministers.',
    bridgeToNext: 'Organising supplies for 30,000 soldiers invading France in 1513 propelled Thomas Wolsey to the top.',
    keyAgents: ['Henry VIII', 'Royal Council', 'Justices of the Peace'],
    vocabIdx: [3, 4, 6],
  },
  // L2 (idx 1)
  {
    era: 'kt1', stream: 'ministers_government', date: '1515–1526', shortDate: '1515–26',
    shortTitle: 'Star Chamber & Subsidies',
    title: 'Wolsey’s Rise, Tudor Subsidy, Star Chamber & Eltham Ordinances',
    specTag: 'KT 1.2 • Domestic Reforms', lessonIndex: 1, stageNum: 3,
    catalyst: 'Elevated by 1515–18 to Lord Chancellor, Cardinal, and Papal Legate, Ipswich butcher’s son Thomas Wolsey needed war cash and impartial courts to govern as alter rex.',
    turningPoint: 'Wolsey replaced frozen medieval taxes with the income-assessed Tudor subsidy (£322,000), expanded Star Chamber tenfold to 120 cases/yr, probed 1517 enclosures, and halved the Privy Chamber in 1526.',
    impact: 'Poorer litigants gained cheap justice against corrupt peers, yet 264 prosecuted enclosing landlords and sidelined nobles nursed bitter grudges against the Cardinal.',
    bridgeToNext: 'In spring 1525, urgent war demands after Pavia pushed Wolsey into a disastrous unparliamentary tax.',
    keyAgents: ['Cardinal Wolsey', 'Henry Norris', 'Enclosing Landlords'],
    vocabIdx: [0, 3, 4, 6],
  },
  {
    era: 'kt1', stream: 'ministers_government', date: 'March–May 1525', shortDate: 'Spring 1525',
    shortTitle: 'Amicable Grant Resistance',
    title: 'Nationwide Tax Refusal & 4,000 Lavenham Clothworkers',
    specTag: 'KT 1.2 • Amicable Grant (1525)', lessonIndex: 1, stageNum: 5,
    catalyst: 'Determined to invade France immediately after Charles V’s victory at Pavia without waiting for Parliament, Wolsey demanded up to one-sixth of lay wealth within ten weeks.',
    turningPoint: 'Already owed £260,000 in unpaid 1522 loans, taxpayers refused nationwide and 4,000 laid-off Suffolk weavers gathered peacefully at Lavenham citing ‘Captain Poverty’.',
    impact: 'Sent to restore order, Norfolk and Suffolk pleaded for the workers; humiliated Henry cancelled the Grant, scrapped invading France, and blamed Wolsey publicly.',
    bridgeToNext: 'Domestic financial exhaustion left Wolsey dangerously exposed across European diplomacy in the 1520s.',
    keyAgents: ['John Grene', 'Cardinal Wolsey', 'Duke of Norfolk'],
    vocabIdx: [3, 7],
  },
  // L3 (idx 2)
  {
    era: 'kt1', stream: 'foreign_diplomacy', date: '1518–June 1520', shortDate: '1518–20',
    shortTitle: 'Treaty of London & Calais',
    title: 'Treaty of London (1518) & Field of the Cloth of Gold (1520)',
    specTag: 'KT 1.3 • Diplomatic Peak', lessonIndex: 2, stageNum: 3,
    catalyst: 'Having burned £900,000 on Henry’s 1512–14 French war, Wolsey recognised second-rank England won greater prestige cheaply as Christian peacemaker.',
    turningPoint: 'Wolsey united twenty Christian rulers in October 1518’s Treaty of London and staged the dazzling £15,000, eighteen-day Field of the Cloth of Gold with Francis I near Calais in June 1520.',
    impact: 'London stood briefly at Europe’s diplomatic centre and sold costly Tournai back to France, though Henry’s side-meetings with Charles V soon revived Habsburg–Valois war.',
    bridgeToNext: 'Backing Charles V in 1521 cost £430,000 before Pavia shattered Europe’s balance of power.',
    keyAgents: ['Cardinal Wolsey', 'Francis I', 'Henry VIII'],
    vocabIdx: [1, 2],
  },
  {
    era: 'kt1', stream: 'foreign_diplomacy', date: '1525–Aug 1529', shortDate: '1525–29',
    shortTitle: 'Pavia, Rome & Cambrai Snub',
    title: 'Pavia Betrayal (1525), Sack of Rome (1527) & Cambrai Isolation',
    specTag: 'KT 1.3 • 1520s Difficulties', lessonIndex: 2, stageNum: 5,
    catalyst: 'Capturing Francis I alone at Pavia in February 1525, Emperor Charles V snubbed Henry’s French partition plan and cancelled marrying Princess Mary.',
    turningPoint: 'Wolsey pivoted to France via the Treaty of the More (1525), only for Charles V’s troops to sack Rome in May 1527 and France to sign peace behind England’s back at Cambrai in August 1529.',
    impact: 'With Antwerp trade halting Wolsey’s 1528 embargo and Pope Clement VII trapped under Habsburg control, England ended 1529 isolated and powerless.',
    bridgeToNext: 'Habsburg dominance in Italy proved fatal to Wolsey once Henry demanded a papal annulment.',
    keyAgents: ['Emperor Charles V', 'Pope Clement VII', 'Cardinal Wolsey'],
    vocabIdx: [4, 6, 7],
  },
  // L4 (idx 3)
  {
    era: 'kt1', stream: 'kingship_marriages', date: '1527–July 1529', shortDate: 'June–July 1529',
    shortTitle: 'Blackfriars Court Collapses',
    title: 'Catherine’s Plea & Collapse of the Blackfriars Divorce Court',
    specTag: 'KT 1.4 • Annulment & Blackfriars', lessonIndex: 3, stageNum: 4,
    catalyst: 'With Catherine past forty and only Princess Mary surviving, Henry fell for Anne Boleyn and cited Leviticus 20:21 to annul his marriage.',
    turningPoint: 'Opening at Blackfriars in June 1529, Queen Catherine knelt dramatically before Henry, swore Arthur’s union was unconsummated, appealed to Rome, and Cardinal Campeggio adjourned court on 30 July.',
    impact: 'Allied with Charles V under the Treaty of Barcelona, Pope Clement VII recalled the case permanently to Rome—proving Wolsey’s papal powers useless.',
    bridgeToNext: 'Encouraged by Anne Boleyn and Norfolk, furious Henry stripped Wolsey of office within weeks.',
    keyAgents: ['Catherine of Aragon', 'Cardinal Campeggio', 'Pope Clement VII'],
    vocabIdx: [1, 3, 5],
  },
  {
    era: 'kt1', stream: 'ministers_government', date: 'Oct 1529–Nov 1530', shortDate: '1529–30',
    shortTitle: 'Praemunire & Wolsey’s Fall',
    title: 'Boleyn Faction, Praemunire Indictment & Death at Leicester Abbey',
    specTag: 'KT 1.4 • Fall of Wolsey', lessonIndex: 3, stageNum: 5,
    catalyst: 'Convinced by Anne Boleyn, Norfolk, and Suffolk that Papal Legate Wolsey had deliberately dragged his feet to help Rome, Henry withdrew royal protection.',
    turningPoint: 'Charged with Praemunire in October 1529, Wolsey surrendered the Great Seal and York Place; arrested in Yorkshire for treason in November 1530, he died on his way south at Leicester Abbey.',
    impact: 'Fifteen years of government under one churchman ended in drift until Wolsey’s former legal fixer Thomas Cromwell offered a statutory solution.',
    bridgeToNext: 'Elected MP for Taunton in November 1529, Cromwell shifted the divorce from Rome to Westminster.',
    keyAgents: ['Cardinal Wolsey', 'Anne Boleyn', 'Duke of Norfolk'],
    vocabIdx: [6, 7],
  },
  // L5 (idx 4)
  {
    era: 'kt2', stream: 'ministers_government', date: 'Nov 1529–May 1532', shortDate: '1529–32',
    shortTitle: 'Cromwell Rises via Commons',
    title: 'Taunton MP, Royal Council & Submission of the Clergy (1532)',
    specTag: 'KT 2.1 • Rise of Cromwell', lessonIndex: 4, stageNum: 2,
    catalyst: 'Trained as soldier, Antwerp merchant, lawyer, and Wolsey’s fixer, Putney blacksmith’s son Thomas Cromwell won respect defending Wolsey as MP in November 1529.',
    turningPoint: 'Joining the Royal Council by late 1530, Cromwell fined clergy £118,840 (1531) and steered the Commons’ Supplication to force May 1532’s Submission of the Clergy—prompting Sir Thomas More to resign.',
    impact: 'Transferring clerical law-making to the Crown broke bishops’ independence and positioned lay lawyer Cromwell as Henry’s sharpest strategist.',
    bridgeToNext: 'When Anne Boleyn fell pregnant by December 1532, Cromwell had nine months to legalise the baby.',
    keyAgents: ['Thomas Cromwell', 'Archbishop Warham', 'Sir Thomas More'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt2', stream: 'ministers_government', date: 'March 1533–1535', shortDate: '1533–35',
    shortTitle: 'Appeals Act & Chief Minister',
    title: '‘This Realm Is an Empire’, Dunstable Annulment & Chief Minister',
    specTag: 'KT 2.1 • Annulment & Chief Minister', lessonIndex: 4, stageNum: 4,
    catalyst: 'Following Henry and pregnant Anne’s secret January 1533 wedding, Catherine’s marriage had to be annulled inside England without Rome interfering.',
    turningPoint: 'Cromwell’s March 1533 Act in Restraint of Appeals declared England an independent ‘empire’, letting Archbishop Cranmer annul Catherine’s union at Dunstable on 23 May and crown Anne.',
    impact: 'Rewarded as Principal Secretary (1534) and Vicegerent in Spirituals (1535), plain-dressed Cromwell coordinated state and Church as Chief Minister.',
    bridgeToNext: 'Three years later, Princess Elizabeth’s birth and miscarriages turned Henry and Cromwell against Anne.',
    keyAgents: ['Thomas Cromwell', 'Thomas Cranmer', 'Anne Boleyn'],
    vocabIdx: [3, 4, 5, 7],
  },
  // L6 (idx 5)
  {
    era: 'kt2', stream: 'kingship_marriages', date: 'Jan–19 May 1536', shortDate: 'May 1536',
    shortTitle: 'Cromwell Topples Anne Boleyn',
    title: 'January Miscarriage, Smeaton Coup & Execution of Anne Boleyn',
    specTag: 'KT 2.2 • Fall of Anne Boleyn', lessonIndex: 5, stageNum: 2,
    catalyst: 'Catherine’s death (7 Jan 1536) freed Henry to remarry just before Anne miscarried a male foetus (29 Jan), while Anne clashed with Cromwell over abbey funds and foreign policy.',
    turningPoint: 'Fearing Anne would destroy him like Wolsey, Cromwell interrogated musician Mark Smeaton on 30 April, arrested four Privy Chamber courtiers plus George Boleyn, and had Anne beheaded on 19 May 1536.',
    impact: 'In nineteen days Cromwell eliminated the Boleyn faction, purged Privy Chamber rivals, and cleared Henry to wed Jane Seymour eleven days later.',
    bridgeToNext: 'Obedient Queen Jane calmed court faction and reconciled Lady Mary before delivering a son.',
    keyAgents: ['Anne Boleyn', 'Thomas Cromwell', 'Mark Smeaton'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt2', stream: 'kingship_marriages', date: 'Oct 1537', shortDate: 'Oct 1537',
    shortTitle: 'Prince Edward & Jane’s Death',
    title: 'Birth of Male Heir Prince Edward & Death of Queen Jane Seymour',
    specTag: 'KT 2.2 • Jane Seymour & Heir', lessonIndex: 5, stageNum: 4,
    catalyst: 'Married on 30 May 1536 under the Second Succession Act bastardising Mary and Elizabeth, conservative Jane Seymour carried the dynasty’s hopes.',
    turningPoint: 'On 12 October 1537 at Hampton Court Jane delivered healthy Prince Edward—only to die twelve days later on 24 October from postnatal infection.',
    impact: 'Because both earlier wives were dead, Edward’s legitimacy was unchallengeable and elevated Uncle Edward Seymour, yet Jane’s death pushed Cromwell into a risky fourth-bride search.',
    bridgeToNext: 'Meanwhile across 1534–40, Cromwell overhauled royal finance, the Privy Council, and Parliament.',
    keyAgents: ['Jane Seymour', 'Prince Edward', 'Edward Seymour'],
    vocabIdx: [3, 5, 6, 7],
  },
  // L7 (idx 6)
  {
    era: 'kt2', stream: 'ministers_government', date: '1534–1540', shortDate: '1534–40',
    shortTitle: 'Valor & Revenue Courts',
    title: 'Valor Ecclesiasticus (1535), Augmentations & Privy Council',
    specTag: 'KT 2.3 • Finance & Government', lessonIndex: 6, stageNum: 2,
    catalyst: 'First Fruits and Tenths (£40,000/yr) and dissolved monastic estates more than doubled Crown revenue past £250,000, overwhelming informal household accounting.',
    turningPoint: 'After compiling the 1535 Valor Ecclesiasticus, Cromwell created salaried bureaucratic courts—Augmentations (1536) and Wards (1540)—shrunk a 20-man Privy Council, and unified Wales and feudal liberties.',
    impact: 'Self-running state departments and York’s permanent Council of the North outlived Cromwell so smoothly Henry never needed another Chief Minister after 1540.',
    bridgeToNext: 'Alongside bureaucratic departments, Cromwell elevated King-in-Parliament statute law to supreme power.',
    keyAgents: ['Thomas Cromwell', 'Sir Richard Rich', 'Privy Council'],
    vocabIdx: [0, 1, 2, 4],
  },
  {
    era: 'kt2', stream: 'ministers_government', date: '1529–1539', shortDate: '1529–39',
    shortTitle: 'King-in-Parliament Supreme',
    title: 'Managing the Reformation Parliament & Sovereign Statute Law',
    specTag: 'KT 2.3 • Use of Parliament', lessonIndex: 6, stageNum: 4,
    catalyst: 'Whereas Wolsey called only two Parliaments in fifteen years, enacting permanent religious and dynastic change required binding national consent.',
    turningPoint: 'Sitting through seven sessions of the Reformation Parliament (1529–36), Cromwell drafted preambles, guided committees, and passed 137 statutes while removing ~30 abbots from the Lords.',
    impact: 'King-in-Parliament became England’s undisputed sovereign law-maker across Church, succession, treason, and taxation—even forcing compromises on 1539 Proclamations.',
    bridgeToNext: 'Yet when Franco-Imperial peace threatened invasion in 1538, Cromwell’s Cleves marriage gamble misfired.',
    keyAgents: ['Thomas Cromwell', 'House of Commons', 'House of Lords'],
    vocabIdx: [5, 7],
  },
  // L8 (idx 7)
  {
    era: 'kt2', stream: 'foreign_diplomacy', date: 'Oct 1539–Jan 1540', shortDate: 'Jan 1540',
    shortTitle: 'Rochester & Cleves Fiasco',
    title: '1538 Invasion Scare, Six Articles & Humiliation at Rochester',
    specTag: 'KT 2.4 • Anne of Cleves (1540)', lessonIndex: 7, stageNum: 3,
    catalyst: 'Alarmed by the 1538 Franco-Imperial Truce of Nice and papal excommunication, Cromwell used Holbein’s portrait to wed Henry to German princess Anne of Cleves.',
    turningPoint: 'Already at odds over Henry’s Catholic June 1539 Six Articles, forty-eight-year-old Henry burst disguised into Anne’s Rochester chamber on 1 January 1540, recoiled (‘I like her not!’), and left the wedding unconsummated.',
    impact: 'Once Francis I and Charles V quarrelled again in spring 1540, the hated Cleves alliance became redundant and cracked Henry’s faith in Cromwell.',
    bridgeToNext: 'Dangling teenage niece Catherine Howard before Henry, the Duke of Norfolk sprang a lethal trap.',
    keyAgents: ['Anne of Cleves', 'Henry VIII', 'Hans Holbein'],
    vocabIdx: [0, 1, 3],
  },
  {
    era: 'kt2', stream: 'ministers_government', date: '10 June–28 July 1540', shortDate: 'July 1540',
    shortTitle: 'Norfolk’s Coup & Execution',
    title: 'Council Arrest, Act of Attainder & Execution of Cromwell',
    specTag: 'KT 2.4 • Fall of Cromwell (1540)', lessonIndex: 7, stageNum: 5,
    catalyst: 'Promoting niece Catherine Howard while accusing Cromwell of shielding Calais Sacramentarian heretics, Norfolk and Bishop Gardiner convinced Henry his minister was a traitor.',
    turningPoint: 'Arrested at the Council table on 10 June 1540 and condemned unheard by Act of Attainder—kept alive only to help annul Cleves on 9 July—Cromwell was beheaded on Tower Hill on 28 July.',
    impact: 'Henry wed Catherine Howard the very day Cromwell died, yet within months scolded his councillors for making him kill his ‘most faithful servant’ on light pretexts.',
    bridgeToNext: 'Key Topic 3 examines the religious revolution, opposition, dissolutions, and 1536 rising behind these struggles.',
    keyAgents: ['Duke of Norfolk', 'Stephen Gardiner', 'Catherine Howard'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L9 (idx 8)
  {
    era: 'kt3', stream: 'reformation_resistance', date: '1521–Nov 1534', shortDate: 'Nov 1534',
    shortTitle: 'Act of Supremacy Passed',
    title: 'From 1521 Defender of the Faith to 1534 Supreme Head',
    specTag: 'KT 3.1 • Break with Rome (1534)', lessonIndex: 8, stageNum: 3,
    catalyst: 'Praised in 1521 as Pope Leo X’s ‘Defender of the Faith’ against Luther, Henry harnessed anticlericalism and the 1530 Collectanea once Rome blocked his annulment.',
    turningPoint: 'Following March 1534’s Act of Succession vesting the crown in Anne’s heirs, November 1534’s unconditional Act of Supremacy recognised Henry as ‘only Supreme Head in earth of the Church of England’.',
    impact: 'Papal jurisdiction and taxes vanished overnight as the Pope became mere ‘Bishop of Rome’, though Sunday parish Latin Mass remained orthodox Catholic.',
    bridgeToNext: 'To silence private Catholic doubts, Cromwell deployed compulsory oaths and spoken-word treason.',
    keyAgents: ['Henry VIII', 'Pope Leo X', 'Thomas Cromwell'],
    vocabIdx: [0, 2, 4, 5],
  },
  {
    era: 'kt3', stream: 'reformation_resistance', date: 'Spring–Nov 1534', shortDate: '1534',
    shortTitle: 'Oaths & Spoken Treason Law',
    title: 'Oath of Succession & November 1534 Treason by Words Act',
    specTag: 'KT 3.1 • Oaths & Treason Laws', lessonIndex: 8, stageNum: 4,
    catalyst: 'Statutes passed at Westminster faced quiet defiance from loyal Catholics sympathetic to Queen Catherine and papal unity.',
    turningPoint: 'Cromwell required adult males and clergy to swear the 1534 Oath of Succession aloud and passed November’s Treason Act making malicious spoken words calling Henry a ‘heretic, schismatic, or tyrant’ punishable by death.',
    impact: 'Priests scratched the Pope’s name from prayer books while local JPs and tavern informers policed 883 suspected treason cases across the 1530s.',
    bridgeToNext: 'Refusing that anti-papal oath sent England’s most famous scholar and bishop to the scaffold.',
    keyAgents: ['Thomas Cromwell', 'Justices of the Peace', 'Parish Clergy'],
    vocabIdx: [6, 7],
  },
  // L10 (idx 9)
  {
    era: 'kt3', stream: 'reformation_resistance', date: 'Apr 1534–July 1535', shortDate: '1534–35',
    shortTitle: 'Barton, Fisher & More Die',
    title: 'Executions of Elizabeth Barton, John Fisher, Thomas More & Carthusians',
    specTag: 'KT 3.2 • Catholic Martyrs', lessonIndex: 9, stageNum: 2,
    catalyst: 'Visionary ‘Nun of Kent’ Elizabeth Barton prophesied Henry’s fall over marrying Anne, while Bishop John Fisher, London Carthusians, and former Chancellor Sir Thomas More refused the 1534 Oath.',
    turningPoint: 'Cromwell hanged Barton via Attainder (April 1534), butchered six Charterhouse monks, beheaded newly named Cardinal Fisher (22 June 1535), and convicted silent More via Richard Rich’s testimony (6 July 1535).',
    impact: 'Executing world-famous humanist More horrified Europe yet cowed remaining English bishops and nobles into outward conformity.',
    bridgeToNext: 'From 1536 to 1539, Archbishop Cranmer and Vicegerent Cromwell pushed reform inside parish churches.',
    keyAgents: ['Elizabeth Barton', 'John Fisher', 'Sir Thomas More'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt3', stream: 'reformation_resistance', date: '1536–1539', shortDate: '1536–39',
    shortTitle: 'Injunctions & Great Bible',
    title: 'Ten Articles, Royal Injunctions & the 1539 English Great Bible',
    specTag: 'KT 3.2 • Impact on Church', lessonIndex: 9, stageNum: 5,
    catalyst: 'Evangelical allies Archbishop Thomas Cranmer and Vicegerent Cromwell used Royal Supremacy to attack Catholic shrines, relics, and Latin-only Scripture.',
    turningPoint: 'After 1536’s Ten Articles and 1536/1538 Royal Injunctions snuffed out statue candles, started parish registers, and smashed Becket’s shrine, every parish chained up the April 1539 English Great Bible.',
    impact: 'English Scripture transformed lay literacy permanently, even though Henry’s June 1539 Six Articles reaffirmed Catholic transubstantiation and forced Cranmer’s wife abroad.',
    bridgeToNext: 'Even more visible across England’s landscape was the rapid destruction of over 800 monasteries.',
    keyAgents: ['Thomas Cranmer', 'Thomas Cromwell', 'William Tyndale'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L11 (idx 10)
  {
    era: 'kt3', stream: 'reformation_resistance', date: '1535–March 1536', shortDate: '1535–36',
    shortTitle: '1535 Visits & Lesser Abbeys',
    title: 'Layton & Legh’s 1535 Commissions & First Dissolution Act (<£200)',
    specTag: 'KT 3.3 • 1535 Commissions & 1536 Act', lessonIndex: 10, stageNum: 2,
    catalyst: 'Although 800+ monasteries provided vital purgatory prayers, alms, infirmaries, and northern hospitality, the 1535 Valor exposed £160,000/yr in tempting monastic land income.',
    turningPoint: 'Cromwell’s fast-riding autumn 1535 visitors Layton and Legh compiled the biased Compendium Compertorum alleging immorality and fake relics, persuading MPs in March 1536 to close ~300 houses under £200.',
    impact: 'Stripping lead roofs and turning out rural priories shocked devout northern communities into open rebellion by October 1536.',
    bridgeToNext: 'Once northern rebels fell in 1537, Cromwell moved from closing small priories to ending every abbey.',
    keyAgents: ['Thomas Cromwell', 'Richard Layton', 'Thomas Legh'],
    vocabIdx: [0, 3, 4, 5],
  },
  {
    era: 'kt3', stream: 'reformation_resistance', date: '1538–March 1540', shortDate: '1538–40',
    shortTitle: 'Great Abbeys Sold & Losers',
    title: 'Second Dissolution Act (1539), Gentry Buyers & Displaced Nuns',
    specTag: 'KT 3.3 • Beneficiaries & Losers', lessonIndex: 10, stageNum: 4,
    catalyst: 'Following northern rebel abbot forfeitures in 1537, royal commissioners pressured great abbeys into ‘voluntary’ surrenders, hanging resisting abbots like Glastonbury’s Richard Whiting in November 1539.',
    turningPoint: 'Legalised by the 1539 Second Dissolution Act until Waltham surrendered last in March 1540, the Crown raised £1.3m and sold estates heavily to nobles and county gentry like Sharington at Lacock.',
    impact: 'Lay buyers gained a permanent stake against restoring Rome and abbots vanished from the Lords, while ~2,000 unmarried nuns on £2 pensions, friars, and destitute beggars lost out severely.',
    bridgeToNext: 'Nowhere was fury over these religious and economic upheavals fiercer than in autumn 1536.',
    keyAgents: ['Sir William Sharington', 'Abbess Joan Temmes', 'Displaced Nuns'],
    vocabIdx: [1, 6, 7],
  },
  // L12 (idx 11)
  {
    era: 'kt3', stream: 'reformation_resistance', date: 'Oct–Dec 1536', shortDate: 'Oct–Dec 1536',
    shortTitle: 'Pilgrimage of Grace & Aske',
    title: 'Louth Spark, Robert Aske’s 30,000 Pilgrims & Doncaster Truce',
    specTag: 'KT 3.4 • Lincs, Yorks & Doncaster', lessonIndex: 11, stageNum: 3,
    catalyst: 'Abbey closures, parish-plate rumours at Louth (1 Oct), wet harvests, enclosures, gressums, and the 1534 subsidy ignited 10,000 in Lincolnshire and 30,000+ across Yorkshire.',
    turningPoint: 'Under lawyer Robert Aske and the Five Wounds banner, disciplined Pilgrims took York and Pontefract, outnumbered Norfolk’s 8,000 men four-to-one, passed 24 Pontefract Articles, and accepted Norfolk’s 6 December Doncaster promises.',
    impact: 'Trusting Henry’s promise of a full pardon and free York Parliament, Aske tore off his badge and sent his invincible 30,000-strong host home for winter.',
    bridgeToNext: 'Within weeks, Sir Francis Bigod’s January 1537 rising handed Henry his excuse for vengeance.',
    keyAgents: ['Robert Aske', 'Lord Darcy', 'Duke of Norfolk'],
    vocabIdx: [0, 1, 2, 5, 6],
  },
  {
    era: 'kt3', stream: 'reformation_resistance', date: 'Jan–July 1537', shortDate: 'Jan–Jul 1537',
    shortTitle: 'Bigod’s Rising & 178 Hanged',
    title: 'Bigod’s Excuse, Norfolk’s Martial Law & Aske Hanged at York',
    specTag: 'KT 3.4 • Failure & Significance', lessonIndex: 11, stageNum: 4,
    catalyst: 'Suspicious that Norfolk’s December truce was a royal trap, Sir Francis Bigod raised 1,000 men at Beverley and Scarborough in January 1537 despite Aske opposing him.',
    turningPoint: 'Tearing up the Doncaster pardon, Henry sent Norfolk north under martial law to execute ~178 rebels—including Lord Darcy, northern abbots, and Robert Aske hanged alive in chains at York in July 1537.',
    impact: 'Tudor England’s largest rebellion ended by accelerating total monastery closures by 1540 and establishing a permanent royal Council of the North at York.',
    bridgeToNext: '',
    keyAgents: ['Sir Francis Bigod', 'Duke of Norfolk', 'Robert Aske'],
    vocabIdx: [6, 7],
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
    courseTitle: 'Henry VIII and his Ministers, 1509–40',
    eyebrow: 'EDEXCEL GCSE OPTION B3 (PAPER 2B) • CHRONOLOGICAL & 4-STRAND THEMATIC TIMELINE • 24 MILESTONES',
    beatLabels: {
      catalyst: '1. Trigger / Cause',
      turningPoint: '2. Key Action / Turning Point',
      impact: '3. Consequence & Significance (Q4b/Q4c)',
      bridgeBadge: '🔗 Chronological Bridge',
    },
    streamFilters: [
      { id: 'kingship_marriages', label: 'Kingship, Marriages & Succession' },
      { id: 'ministers_government', label: 'Wolsey, Cromwell & Government' },
      { id: 'foreign_diplomacy', label: 'France, Habsburgs, Rome & Cleves' },
      { id: 'reformation_resistance', label: 'Supremacy, Abbeys & 1536 Rising' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'KT 1',
        badge: 'KEY TOPIC 1',
        pillLabel: 'KT 1: Wolsey (1509–29)',
        title: 'Key Topic 1: Henry VIII and Wolsey, 1509–29',
        color: '#991b1b',
        accent: '#dc2626',
        softBg: '#fef2f2',
        softBorder: '#fecaca',
      },
      {
        id: 'kt2',
        code: 'KT 2',
        badge: 'KEY TOPIC 2',
        pillLabel: 'KT 2: Cromwell (1529–40)',
        title: 'Key Topic 2: Henry VIII and Cromwell, 1529–40',
        color: '#1e3a8a',
        accent: '#2563eb',
        softBg: '#eff6ff',
        softBorder: '#bfdbfe',
      },
      {
        id: 'kt3',
        code: 'KT 3',
        badge: 'KEY TOPIC 3',
        pillLabel: 'KT 3: Reformation (1529–40)',
        title: 'Key Topic 3: The Reformation and its Impact, 1529–40',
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
    { badge: 'KEY MECHANISM', stem: 'Through ____________ and ____________, royal or ministerial power' },
    { badge: 'DIRECT IMPACT', stem: 'Consequently, ____________ shifted authority toward' },
  ],
  [
    { badge: 'CONTRASTING FORCE', stem: 'Whereas ____________ relied on ____________, ____________ instead' },
    { badge: 'TURNING POINT', stem: 'Once ____________ occurred, ____________ rapidly' },
    { badge: 'SIGNIFICANCE', stem: 'This proved decisive for ____________ by ensuring' },
  ],
  [
    { badge: 'TRIGGER', stem: 'Triggered by ____________, ____________ confronted' },
    { badge: 'DECISIVE ACTION', stem: 'By deploying ____________ alongside ____________, ____________ secured' },
    { badge: 'LONG-TERM LEGACY', stem: 'Over time, ____________ reshaped Tudor England by' },
  ],
  [
    { badge: 'CORE FEATURE', stem: 'A defining feature of ____________ was ____________, which' },
    { badge: 'ENFORCEMENT', stem: 'Backed by ____________, royal officials enforced' },
    { badge: 'HUMAN CONSEQUENCE', stem: 'For local communities, ____________ meant that' },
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
          bullet: 'Completes the arc from Henry VIII’s 1509 accession to Royal Supremacy and dissolved abbeys by 1540',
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
        `Stay inside ${wb.date} and link ${cueTerms[0]} directly to the question without drifting past 1540`,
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
    1: { label: 'KT1: Wolsey 1509–29', dateChip: '1509–29', side: 'left', color: '#991b1b', search: 'Wolsey' },
    2: { label: 'KT2: Cromwell 1529–40', dateChip: '1529–40', side: 'right', color: '#1e3a8a', search: 'Cromwell' },
    3: { label: 'KT3: Reformation', dateChip: '1529–40', side: 'left', color: '#92400e', search: 'Supremacy' },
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
    optionCode: '1HI0/B3',
    paperType: 'Paper 2B',
    paperLabel: 'Paper 2 · Booklet B (British Depth Study)',
    courseTitle: 'Henry VIII and his Ministers, 1509–40',
    examDateBoundary: '1509–1540',
    disclaimer:
      'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0/B3). Independent educational resource — not endorsed by Pearson.',
    contextBoundaryNote:
      'Pre-1509 Henry VII rule and post-1540 events (such as Catherine Howard’s 1542 execution or the reigns of Edward VI, Mary I, and Elizabeth I) lie strictly outside Edexcel Option B3 (1509–40).',
    root: {
      id: 'root',
      tier: 0,
      label: 'Henry VIII & Ministers, 1509–40',
      subLabel: 'Edexcel Option B3',
      dateChip: '1509–40',
      gloss:
        'Thirty-one transformative years from young Renaissance Prince Henry VIII and Cardinal Wolsey’s ‘alter rex’ ministry to Thomas Cromwell’s Break with Rome, royal marriages, parliamentary bureaucracy, Dissolution of 800 monasteries, and the 1536 Pilgrimage of Grace.',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/henry_viii_ministers.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: '1509–14',
      event: 'Tudor Society, Government & Young Renaissance Prince Henry VIII',
      significance:
        'Hierarchical rural England relied on the Royal Council, Privy Chamber, Parliament, and unpaid JPs; athletic, divine-right Henry cancelled 175 bonds, wed Catherine of Aragon, and delegated routine paperwork.',
    },
    {
      year: '1515–26',
      event: 'Cardinal Wolsey’s Rise, Star Chamber, Subsidies & Amicable Grant',
      significance:
        'As Lord Chancellor and Papal Legate, Wolsey raised £322k in Tudor subsidies, expanded Star Chamber tenfold, probed 1517 enclosures, and halved the Privy Chamber in 1526—yet 4,000 Lavenham clothworkers defeated his 1525 Amicable Grant.',
    },
    {
      year: '1518–29',
      event: 'Treaty of London (1518), Cloth of Gold (1520), Pavia & Cambrai',
      significance:
        'Wolsey peaked as peacemaker in October 1518 and staged the £15k Field of the Cloth of Gold in 1520, before Charles V’s 1525 Pavia victory, 1527 Sack of Rome, and 1529 Treaty of Cambrai isolated England.',
    },
    {
      year: '1527–30',
      event: 'The King’s Great Matter, Blackfriars (1529) & Fall of Wolsey',
      significance:
        'Seeking a male heir and Anne Boleyn via Leviticus 20:21, Henry hit Catherine’s unconsummated Arthur defence and Habsburg-controlled Clement VII; July 1529’s Blackfriars collapse and Boleyn/Norfolk pressure destroyed Wolsey under Praemunire.',
    },
    {
      year: '1529–34',
      event: 'Cromwell’s Rise, Act in Restraint of Appeals & Break with Rome',
      significance:
        'Elected MP for Taunton (1529), Cromwell forced the 1532 Submission of the Clergy, passed March 1533’s Appeals Act (‘this realm of England is an empire’) so Cranmer annulled Catherine’s marriage, and sealed November 1534’s Act of Supremacy.',
    },
    {
      year: '1534–35',
      event: 'Oaths, Spoken-Word Treason & Executions of Barton, Fisher & More',
      significance:
        'Cromwell policed consciences via the 1534 Oath of Succession and November 1534 Treason Act, executing visionary Elizabeth Barton (1534), Cardinal John Fisher, London Carthusians, and former Chancellor Sir Thomas More (July 1535).',
    },
    {
      year: '1536–37',
      event: 'Fall of Anne Boleyn (May 1536), Jane Seymour & Birth of Prince Edward',
      significance:
        'After Catherine died and Anne miscarried in January 1536, Cromwell framed Anne and five courtiers for execution on 19 May; Queen Jane Seymour reconciled Lady Mary and delivered legitimate male heir Prince Edward (12 Oct 1537) before dying on 24 October.',
    },
    {
      year: '1534–40',
      event: 'Cromwell’s Financial Courts, 20-Man Privy Council & Statute Law',
      significance:
        'Compiling the 1535 Valor Ecclesiasticus, Cromwell created salaried courts like Augmentations (1536), streamlined a 20-man Privy Council, unified Wales and feudal liberties, and passed 137 statutes in the Reformation Parliament.',
    },
    {
      year: '1535–40',
      event: 'Dissolution of 800+ Monasteries, Royal Injunctions & Great Bible',
      significance:
        'Backed by Layton and Legh’s 1535 Compendium Compertorum, 1536 and 1539 Acts swept away all monasteries (£1.3m to Crown/gentry buyers; nuns and poor lost out) while Cranmer and Cromwell chained the 1539 English Great Bible in parishes despite the Six Articles.',
    },
    {
      year: '1536–40',
      event: 'Pilgrimage of Grace (1536–37), Cleves Fiasco & Fall of Cromwell (1540)',
      significance:
        'Norfolk disarmed Robert Aske’s 30,000 northern Pilgrims at Doncaster before hanging 178 after Bigod’s 1537 rising; in 1540 Henry’s Rochester revulsion from Anne of Cleves let Norfolk and Catherine Howard destroy Cromwell via Attainder on 28 July.',
    },
  ];

  const fences = {
    1: {
      fence: '1509–1529 (death 1530)',
      warn: 'Keep strictly inside Henry VIII and Wolsey (1509–29/30): Cromwell’s 1533–34 Break with Rome statutes, Anne Boleyn’s 1536 fall, and the Dissolutions belong to KT2 and KT3.',
    },
    2: {
      fence: '1529–July 1540',
      warn: 'Focus on Cromwell’s rise (1529–34), Anne Boleyn’s fall, Jane Seymour & Prince Edward, Anne of Cleves, finance/Privy Council/Parliament reforms, and Cromwell’s July 1540 fall (never drift past 1540 into Catherine Howard’s 1542 execution).',
    },
    3: {
      fence: '1529–1540 (1521 context)',
      warn: 'Focus on religious change and resistance: Break with Rome, Oaths & 1534 Treason Act, Barton/Fisher/More, Cranmer’s Injunctions & 1539 Great Bible, 1535–40 Dissolutions, and the 1536–37 Pilgrimage of Grace.',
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
                text: `Identify two clear features of ${lesson.workbook_stages[0].title.toLowerCase()} supported by specific Tudor names, statutes, and dates.`,
              },
              {
                label: 'Q4(b) Explain Why (12m)',
                text: `Connect ${lesson.workbook_stages[0].title.toLowerCase()} directly to ${lesson.workbook_stages[1].title.toLowerCase()} using independent own knowledge beyond the two stimulus bullets.`,
              },
              {
                label: 'Q4(c) Verdict (16m)',
                text: `Weigh ${lesson.workbook_stages[0].title.toLowerCase()} against wider political, religious, and dynastic factors across ${lesson.visual_story_sheet.datesBadge}.`,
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
    optionCode: '1HI0/B3',
    paperLabel: 'Paper 2 · Booklet B (British Depth Study)',
    courseTitle: 'Henry VIII and his Ministers, 1509–40',
    examDateBoundary: '1509–1540',
    disclaimer:
      'Aligned to Pearson Edexcel GCSE (9–1) History (1HI0/B3). Independent educational resource — not endorsed by Pearson.',
    nonExaminedContextNote:
      'Events before April 1509 (Henry VII’s reign) or after July 1540 (Catherine Howard’s 1542 execution, Edward VI, Mary I, Elizabeth I) provide background context only.',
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
        idx === 9 || idx === 11
          ? 'Present 1530s state executions (Carthusian monks, Barton, Fisher, More, and the 178 northern rebels of 1537) with sober historical dignity and religious impartiality across Catholic and Protestant traditions.'
          : null,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'Pearson Edexcel GCSE (9–1) History Paper 2 Booklet B Option B3: Henry VIII and his Ministers, 1509–40 (1HI0/B3).',
      disciplinary_threads:
        'Key Features (Q4a: 4 marks, 2×2m), Causal Explanation (Q4b: 12 marks + independent own knowledge), and Substantiated Evaluative Judgement (Q4c: 16 marks, choice of i or ii, zero SPaG).',
      non_specialist_summary:
        'This British Depth Study examines thirty-one pivotal years (1509–40) shaped by the interplay between Henry VIII’s Renaissance vanity, dynastic obsession, and religious conservatism and his two self-made Chief Ministers: Cardinal Thomas Wolsey (1514–29) and Thomas Cromwell (1532–40). Anchor pupils firmly inside the 1509–40 boundary (referring strictly to Princess/Lady Mary, Princess Elizabeth, and infant Prince Edward rather than later Tudor monarchs), and connect KT2 political/marital turning points directly to KT3 religious statutes, monastic dissolutions, and the 1536 Pilgrimage of Grace.',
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
 * ARENA FOUR CORNERS: Henry VIII and his Ministers, 1509–40 (henry_viii_ministers)
 * 12 Curated Evaluative Historical Debates across Key Topics 1–3 (1HI0/B3).
 */
export const HENRY_VIII_MINISTERS_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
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
 * ARENA STANDOFFS: Henry VIII and his Ministers, 1509–40 (henry_viii_ministers)
 * 12 Structured Historiographical Evaluation Duels across Key Topics 1–3 (1HI0/B3).
 */
export const HENRY_VIII_MINISTERS_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 12 Unseen Paper 2 Option B3 Questions (zero overlap with lesson.exam_practice or workbooks)
const EXTRA_BANK_ITEMS = [
  {
    lesson: 'lesson_1',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of English society in 1509.',
    stimulus: [],
    f1: 'One feature of English society in 1509 was its strict religious hierarchy known as the Great Chain of Being. Over ninety per cent of England’s 2.3 million inhabitants lived in rural villages ranked beneath roughly fifty noble peers and 5,000 gentry families down through yeomen, husbandmen, and landless labourers.',
    f2: 'A second feature was the growing commercial importance of wool and cloth towns alongside London. While most families farmed open village strips, prosperous clothiers and merchants exported woven English woollen cloth through London to Antwerp, generating vital royal customs duties.',
  },
  {
    lesson: 'lesson_2',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why there was such strong opposition to the Amicable Grant in 1525.',
    stimulus: ['Demanding taxation without Parliament', 'Economic hardship in the cloth industry'],
    l1: 'People opposed the Amicable Grant in 1525 because Wolsey demanded huge taxes without asking Parliament first, and people were already angry about unpaid 1522 loans. Also, clothiers in Suffolk could not afford to pay their weavers, so 4,000 workers protested at Lavenham.',
    l2: 'First, demanding the Amicable Grant without Parliamentary approval provoked fierce constitutional anger across the propertied classes. Demanding up to one-sixth of lay goods and one-third of clerical wealth within just ten weeks looked illegal when taxpayers were still owed £260,000 from Wolsey’s unreturned 1522 forced loans. Second, acute hardship in East Anglia’s cloth industry turned refusal into open protest when Suffolk clothiers warned they would have to lay off spinners and weavers, prompting 4,000 unarmed workers to gather at Lavenham.',
    l4: '<p>First, bypassing Parliament to demand an unprecedented ‘gift’ alienated the very gentry and noble commissioners whom the Crown relied upon to collect taxes. Under English custom, extraordinary war taxation required consent from the House of Commons; instead, in spring 1525 Wolsey demanded on a sliding scale up to one-sixth of lay movable wealth and one-third from clergy within ten weeks. Without a Parliamentary statute backing collection, taxpayers from Kent to Essex legitimately argued the demand broke ancient English liberties.</p><p>Second, financial exhaustion from recent war demands left ordinary households and merchants genuinely unable to pay cash. Between 1522 and 1523, Wolsey had already extracted £260,000 in forced loans—none of which the Crown had repaid—alongside heavy 1523 parliamentary subsidies wasted on fruitless raids into France. Coin shortages meant even wealthy farmers lacked ready silver.</p><p>Finally, severe distress in the rural woollen cloth trade turned sullen tax strikes into a 4,000-strong rising at Lavenham in Suffolk in May 1525. When taxed clothiers lacked capital to buy raw wool or pay weekly wages, thousands of weavers and spinners faced immediate starvation. As aged spokesman John Grene told the Duke of Norfolk, ‘Captain Poverty’ and ‘Necessity’ drove their protest—making violent repression politically impossible and forcing Henry to cancel the Grant.</p>',
  },
  {
    lesson: 'lesson_3',
    qCode: '4(c)', type: '16-Mark Evaluative Essay', marks: 16, targetMins: 24,
    questionText: '‘The Treaty of London (1518) was a far greater diplomatic success for Wolsey and Henry VIII than the Field of the Cloth of Gold (1520).’ How far do you agree? Explain your answer.',
    stimulus: ['The Treaty of London (October 1518)', 'The Field of the Cloth of Gold (June 1520)'],
    l1: 'I strongly agree because the Treaty of London got twenty countries to sign a big peace deal in London and made Henry look like Europe’s top peacemaker cheaply. By contrast, the Field of the Cloth of Gold cost £15,000 on gold tents and wine fountains near Calais but achieved zero lasting alliance.',
    l2: 'On one hand, October 1518’s Treaty of London delivered concrete diplomatic and financial gains at minimal cost. Hijacking Pope Leo X’s crusade truce, Wolsey brought twenty European states to sign bilateral collective-security pacts in London, returned loss-making Tournai to France for 600,000 crowns, and betrothed Princess Mary to the Dauphin. On the other hand, June 1520’s Field of the Cloth of Gold successfully projected English Renaissance magnificence to 6,000 onlookers near Calais, yet cost £15,000 and produced zero diplomatic treaty because Henry met Charles V privately before and after.',
    l4: '<p>Unquestionably, the October 1518 Treaty of London was a far weightier diplomatic triumph than the June 1520 Field of the Cloth of Gold, because 1518 delivered tangible strategic, financial, and prestige gains whereas 1520 remained expensive chivalric theatre undermined by double-dealing.</p><p>First, the Treaty of London achieved Wolsey’s core aim of placing second-rank England at the diplomatic summit of Christendom for a fraction of war’s £900,000 price tag. By insisting on serving as Papal Legate alongside Campeggio, Wolsey transformed a minor papal truce against the Ottomans into a twenty-nation pact of ‘universal and perpetual peace’. Having foreign ambassadors travel individually to St Paul’s to sign bilateral treaties with England cast Henry as Europe’s arbiter, ended England’s post-1515 isolation, and profitably offloaded garrison-draining Tournai back to France.</p><p>By contrast, while the eighteen-day Field of the Cloth of Gold in June 1520 succeeded brilliantly as Renaissance propaganda—advertising Tudor wealth through golden pavilions, claret fountains, and tournaments—it yielded zero concrete diplomatic fruit for £15,000 (nearly a year’s ordinary Crown income). Worse still, Henry’s private meetings with newly elected Emperor Charles V at Dover immediately beforehand and Gravelines straight afterwards poisoned French trust, leading to renewed war by 1521.</p><p>Nevertheless, from my own knowledge, historians note even the 1518 Treaty of London proved fragile once Charles V’s June 1519 Imperial election encircled Valois France: within three years Wolsey himself signed the secret 1521 Treaty of Bruges preparing war against France. Overall, while neither event prevented 1520s Habsburg–Valois conflict, 1518 secured genuine peace, cash, and diplomatic centrality whereas 1520 achieved spectacle alone.</p>',
  },
  {
    lesson: 'lesson_4',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of the legatine court held at Blackfriars in summer 1529.',
    stimulus: [],
    f1: 'One feature of the Blackfriars legatine court was Queen Catherine of Aragon’s dramatic public appeal on 21 June 1529. Kneeling directly before Henry VIII, Catherine swore she had come to their marriage an untouched virgin, rejected Wolsey as an impartial judge, appealed her case to Rome, and walked out.',
    f2: 'A second feature was Cardinal Campeggio’s deliberate stalling and sudden adjournment on 30 July 1529. Following secret orders from Habsburg-dominated Pope Clement VII, Campeggio suspended Blackfriars to match Rome’s summer holiday recess, enabling Clement to revoke Henry’s case permanently to Rome.',
  },
  {
    lesson: 'lesson_5',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of the Act in Restraint of Appeals (March 1533).',
    stimulus: [],
    f1: 'One feature of the Act in Restraint of Appeals was its famous constitutional preamble declaring ‘this realm of England is an empire’. Drafted by Thomas Cromwell, it asserted from ancient chronicles that Henry VIII wore an imperial crown and answered to no foreign earthly authority beneath God.',
    f2: 'A second feature was outlawing all legal appeals to the Pope in Rome over marriage, wills, and tithes. Giving English Church courts final jurisdiction allowed newly appointed Archbishop Thomas Cranmer to annul Henry’s marriage to Catherine at Dunstable in May 1533.',
  },
  {
    lesson: 'lesson_6',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why Henry VIII’s marriage to Jane Seymour (1536–37) strengthened the Tudor monarchy.',
    stimulus: ['The birth of Prince Edward (October 1537)', 'Court harmony and Lady Mary'],
    l1: 'Jane Seymour strengthened the Tudor monarchy mainly because she gave birth to a healthy baby boy, Prince Edward, in October 1537 so Henry finally had a male heir. She was also calm and obedient and helped Henry make peace with his eldest daughter Lady Mary.',
    l2: 'First, giving birth to Prince Edward at Hampton Court on 12 October 1537 fulfilled Henry’s twenty-eight-year quest for a male heir. Because both Catherine of Aragon and Anne Boleyn were already dead when Henry married Jane on 30 May 1536, nobody in England or Catholic Europe could question Prince Edward’s legitimacy. Second, Jane calmed bitter court divisions under her motto ‘Bound to obey and serve’ and gently persuaded Henry to welcome reconciled twenty-year-old Lady Mary back to court.',
    l4: '<p>First and foremost, Queen Jane Seymour strengthened the Tudor dynasty by delivering an indisputably legitimate male heir, Prince Edward, on 12 October 1537. For over a decade, fear of disputed female succession or civil war had driven the Break with Rome and fractured English politics. Crucially, because both Catherine of Aragon and Anne Boleyn had died before Henry wed Jane on 30 May 1536, even orthodox Catholic critics abroad accepted the Seymour marriage as valid—making infant Edward’s claim unchallengeable and silencing dynastic doubts after the 1536 northern rising.</p><p>Second, Jane’s calm, conservative demeanour healed deep factional wounds inside the royal family and court. Deliberately contrasting herself with fiery Anne Boleyn through English gable hoods and the submissive motto ‘Bound to obey and serve’, Jane worked alongside conservative councillors to persuade Henry to reconcile with his estranged eldest daughter Lady Mary in summer 1536 once Mary acknowledged Royal Supremacy.</p><p>Finally, beyond the prompts, the June 1536 Second Act of Succession passed alongside the Seymour marriage strengthened royal control over the crown itself—declaring both Mary and Elizabeth illegitimate to clear the line for Jane’s children while granting Henry unprecedented statutory power to determine the succession by royal will, celebrated visually in Holbein’s 1537 Whitehall mural.</p>',
  },
  {
    lesson: 'lesson_7',
    qCode: '4(c)', type: '16-Mark Evaluative Essay', marks: 16, targetMins: 24,
    questionText: '‘Cromwell’s changes to the Royal Council were more significant than his management of Parliament between 1534 and 1540.’ How far do you agree? Explain your answer.',
    stimulus: ['Creation of the streamlined Privy Council', 'Use of statute law in the Reformation Parliament'],
    l1: 'Turning the huge Royal Council into a smaller twenty-man Privy Council with proper minutes was very important because it ran England smoothly even after Cromwell died. However, I disagree overall because using Parliament to pass the Break with Rome and dissolve the monasteries made Parliament much more powerful forever.',
    l2: 'On one hand, reshaping the unwieldy 50-man Royal Council into a compact ~20-member Privy Council transformed daily central executive government. Staffed by professional lay administrators and lawyers rather than honorary prelates, and equipped by 1540 with its own clerk and formal minute book, the Privy Council proved so effective that Henry never needed another single Chief Minister after executing Cromwell. On the other hand, Cromwell’s management of seven sessions of the Reformation Parliament (1529–36) passed 137 statutes, making King-in-Parliament supreme over religion, succession, and property.',
    l4: '<p>While streamlining the Privy Council permanently modernised England’s day-to-day executive machinery, Cromwell’s management and constitutional elevation of Parliament between 1529 and 1540 proved far more significant because it redefined where supreme sovereign law lay in England.</p><p>Strong evidence highlights the lasting administrative value of the new Privy Council. Under Henry VII and Wolsey, the old Royal Council numbered over fifty honorary nobles and churchmen while real decisions centred informally on one dominant favourite. Between 1536 and 1540 a tight ~20-man executive board of experienced lay administrators emerged with a dedicated clerk and minute book—so institutionalised that after July 1540 Henry governed without ever appointing a third Chief Minister.</p><p>Equally important alongside Council reform, from my own knowledge, were Cromwell’s specialised bureaucratic revenue courts—led by the 1536 Court of Augmentations and 1540 Court of Wards—plus the 1536 Laws in Wales and Franchises Acts, which brought uniform royal administration across every borderland.</p><p>Nevertheless, Cromwell’s partnership with Parliament achieved a deeper constitutional revolution. Whereas Wolsey distrusted MPs and summoned only two Parliaments in fifteen years, Cromwell steered 137 statutes through seven sessions of the Reformation Parliament (1529–36). Enacting Royal Supremacy, royal succession, spoken-word treason, and monastic property transfers by statute established that King-in-Parliament—not royal proclamation alone or Church canon law—held unlimited legal competence, while removing ~30 mitred abbots gave lay peers a permanent majority in the House of Lords.</p><p>Overall, while the Privy Council upgraded the Crown’s daily engine room, Cromwell’s management of Parliament mattered more: without parliamentary statute law, neither the Break with Rome nor the Dissolution of the Monasteries could have claimed unbreakable national authority.</p>',
  },
  {
    lesson: 'lesson_8',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why Henry VIII agreed to marry Anne of Cleves in October 1539.',
    stimulus: ['The Truce of Nice (1538) and invasion fears', 'Cromwell’s persuasion and Hans Holbein’s portrait'],
    l1: 'Henry agreed to marry Anne of Cleves because Jane Seymour had died and he wanted another son, and also because France and Charles V made friends in 1538 so England feared a Catholic invasion. Cromwell also showed Henry a nice painting of Anne by Hans Holbein.',
    l2: 'First, acute diplomatic isolation after the June 1538 Truce of Nice made a foreign alliance urgent. When Catholic superpowers Francis I and Charles V signed a ten-year peace and Pope Paul III published Henry’s excommunication in December 1538 calling for a crusade, Duke William of Cleves offered strategic Rhineland territory bordering Charles V’s Netherlands. Second, Cromwell praised Anne’s gentle character while court artist Hans Holbein painted a flattering summer 1539 portrait at Düren that satisfied Henry.',
    l4: '<p>First, grave fears of a joint Catholic invasion following the June 1538 Truce of Nice drove England urgently to seek Continental allies. For a decade Henry’s security had relied on rivalry between Francis I and Emperor Charles V; once they signed a ten-year truce at Nice and Pope Paul III published Henry’s excommunication in December 1538, isolated England scrambled to build coastal Device Forts. Marrying into Duke William of Cleves’s Rhineland house threatened Charles V’s Netherlands border and linked England indirectly to German Protestant princes in the Schmalkaldic League without forcing orthodox Henry to turn Lutheran.</p><p>Second, Thomas Cromwell’s enthusiastic persuasion and Hans Holbein’s summer 1539 portrait overcame Henry’s hesitation after earlier bridal negotiations—such as Habsburg-backed Christina of Milan—collapsed. Dispatched to Düren Castle, trusted court painter Holbein produced a dignified front-facing likeness while Cromwell’s envoys praised twenty-four-year-old Anne’s modesty and bearing, convincing Henry to sign the October 1539 marriage treaty.</p><p>Finally, beyond the prompts, dynastic vulnerability after Queen Jane Seymour’s October 1537 death compelled forty-eight-year-old Henry to seek a ‘spare’ second son. Remembering how his own elder brother Prince Arthur had died aged fifteen, the Privy Council knew England’s entire legitimate male line rested on one toddler, Prince Edward, making a fertile royal fourth marriage essential.</p>',
  },
  {
    lesson: 'lesson_9',
    qCode: '4(a)', type: '4-Mark Two Features', marks: 4, targetMins: 5,
    questionText: 'Describe two features of the Act of Supremacy passed in November 1534.',
    stimulus: [],
    f1: 'One feature of the November 1534 Act of Supremacy was its unconditional recognition of Henry VIII as ‘the only Supreme Head in earth of the Church of England’. Dropping the 1531 clerical qualification ‘so far as the law of Christ allows’, it permanently severed papal jurisdiction.',
    f2: 'A second feature was transferring full spiritual visitation and disciplinary powers from the Pope to the English Crown. Henry and his successors gained statutory authority to inspect clergy and monasteries, reform abuses, and define and root out heresy.',
  },
  {
    lesson: 'lesson_10',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why opposition inside England to the Break with Rome was relatively limited before October 1536.',
    stimulus: ['Oaths, the Treason Act (1534), and high-profile executions', 'Continuity in everyday parish church services'],
    l1: 'Opposition was small before October 1536 because Cromwell’s 1534 Treason Law executed anyone speaking against the King, and killing famous people like Thomas More and Bishop Fisher scared everyone else. Also, normal Sunday Latin Mass in village churches had not really changed yet.',
    l2: 'First, Cromwell’s ruthless enforcement machinery deterred open resistance among elites and clergy. Requiring the 1534 Oath of Succession alongside November 1534’s spoken-word Treason Act—and executing revered figures like Elizabeth Barton (1534), London Carthusian monks, Cardinal John Fisher, and former Chancellor Sir Thomas More (1535)—cowed all twenty-five remaining English bishops into conformity. Second, ordinary villagers’ Sunday worship stayed comfortingly familiar in 1534–35, keeping Latin Mass, seven sacraments, confession, and local priests intact.',
    l4: '<p>First, Cromwell’s tight legal net of sworn oaths, spoken-word treason statutes, and exemplary executions terrified potential elite and clerical leaders into silence. Administering the 1534 Oath of Succession forced peers and priests to declare loyalty publicly, while November 1534’s Treason Act turned even malicious spoken words calling Henry a ‘schismatic’ or ‘tyrant’ into capital treason policed by county JPs. Crucially, executing visionary Elizabeth Barton (1534), six Charterhouse monks, seventy-five-year-old Cardinal John Fisher, and internationally renowned Sir Thomas More (summer 1535) proved nobody was untouchable—persuading twenty-five of twenty-six bishops to conform.</p><p>Second, before summer 1536 everyday parish religion looked almost unchanged to ordinary rural families. Replacing the distant Italian Pope—now termed merely ‘the Bishop of Rome’—with an anointed English ‘Defender of the Faith’ left Sunday Latin Mass, transubstantiation, candlelit shrines, and prayers for the dead untouched; mass fury erupted only in autumn 1536 once lesser monasteries closed and injunctions cut local saint’s days.</p><p>Finally, beyond the prompts, opponents lacked a domestic rallying leader or foreign invasion force while deep Tudor indoctrination in the Great Chain of Being equated rebellion with sin. Conscientious Queen Catherine of Aragon refused Ambassador Chapuys’s hints to back armed revolt lest it cost Princess Mary’s life, while Charles V remained tied down abroad.</p>',
  },
  {
    lesson: 'lesson_11',
    qCode: '4(c)', type: '16-Mark Evaluative Essay', marks: 16, targetMins: 24,
    questionText: '‘The gentry benefited more than any other group from the Dissolution of the Monasteries.’ How far do you agree? Explain your answer.',
    stimulus: ['Purchase of former monastic estates by the gentry', 'Financial gains of King Henry VIII and the Crown'],
    l1: 'I mostly agree because rich gentry families bought loads of monastery land from the King, turned abbeys like Lacock into country houses, and grew much richer long-term. Henry VIII got £1.3 million at first, which sounds bigger, but he wasted most of it fighting wars in the 1540s, while nuns and poor people lost everything.',
    l2: 'On one hand, Henry VIII and the Crown gained the biggest immediate financial windfall between 1536 and 1540. Through the Court of Augmentations, melted gold/silver plate, lead roofs, and rents more than doubled annual royal income above £250,000 and yielded ~£1.3 million by 1547, funding Channel coastal castles like Deal and Walmer. On the other hand, wealthy county gentry—alongside nobles and royal lawyers—secured the deepest lasting benefit by buying ex-monastic manors such as Lacock Abbey when Henry sold off Crown capital for 1540s wars.',
    l4: '<p>While King Henry VIII and top court peers captured the largest immediate cash and political windfall in 1536–40, the statement is ultimately convincing because the English gentry secured the most enduring social, economic, and political gains once the Crown sold off its newly seized estates.</p><p>Undeniably, the Crown was the supreme short-term beneficiary. Seizing over 800 religious houses transferred a quarter of England’s cultivated land to Westminster, more than doubling annual royal revenue past £250,000 and generating roughly £1.3 million through the Court of Augmentations by 1547. Politically and militarily, Henry eliminated papal monastic strongholds, removed ~30 abbots from the House of Lords, and built stone Channel artillery castles such as Deal and Walmer during the 1538–39 invasion scare.</p><p>Equally, from my own knowledge, leading aristocratic courtiers—such as the Dukes of Suffolk and Norfolk, Lord Russell, and Cromwell himself—received generous royal gifts or discounted abbey baronies, while male monks from wealthy houses at least received £5–£6 pensions or parish livings (unlike ~2,000 impoverished nuns and destitute beggars who lost out severely).</p><p>Nevertheless, Henry squandered the Crown’s long-term financial independence by selling over two-thirds of monastic estates during the 1540s to fund costly wars against France and Scotland—handing permanent ownership to county gentry, royal lawyers, and merchants. Buyers like Sir William Sharington at Lacock Abbey doubled the gentry’s share of English land, enclosed profitable pastures, dominated county JP benches and the House of Commons, and acquired an irreversible financial stake against ever restoring Catholic monasticism.</p><p>Overall, whereas the Crown burned through its £1.3 million windfall within a decade, the gentry turned monastic plunder into centuries of landed wealth and parliamentary influence, making them the greatest long-term beneficiaries.</p>',
  },
  {
    lesson: 'lesson_12',
    qCode: '4(b)', type: '12-Mark Explain Why', marks: 12, targetMins: 18,
    questionText: 'Explain why the Pilgrimage of Grace failed to achieve its aims in 1536–37.',
    stimulus: ['Robert Aske’s leadership and trust in Henry VIII', 'The role of the Duke of Norfolk and Bigod’s rising (January 1537)'],
    l1: 'The Pilgrimage of Grace failed because Robert Aske refused to march south and attack Norfolk’s tiny army, and instead believed Norfolk’s fake promises at Doncaster in December 1536 and sent his 30,000 men home. Then Sir Francis Bigod started another small rising in January 1537, giving Henry an excuse to hang Aske and 178 rebels.',
    l2: 'First, Robert Aske’s conservative ideology and naive trust in Henry VIII threw away an overwhelming four-to-one military advantage. Swearing in the Pilgrim Oath only to remove ‘evil councillors’ like Cromwell rather than fight their anointed King, Aske halted 30,000+ armed men at Doncaster and disbanded them on 6 December 1536 in return for verbal promises. Second, the Duke of Norfolk cleverly stalled for winter time, and when Sir Francis Bigod launched a 1,000-man rising in January 1537, Henry tore up the Doncaster pardon and Norfolk executed ~178 rebels under martial law.',
    l4: '<p>First, Robert Aske’s conservative royalist ideology and fatal decision to disband at Doncaster surrendered an unbeatable military advantage. In late October and November 1536, Aske’s disciplined 30,000-to-40,000 northern Pilgrims outnumbered the Duke of Norfolk’s 8,000 royal soldiers roughly four-to-one on the River Don. Because the Pilgrim Oath bound rebels to honour their divine-right King and blame only ‘villain blood’ councillors like Cromwell, Aske refused to march on undefended London—trusting Norfolk’s 6 December Doncaster pledges of a general pardon, a free York Parliament, and a pause on dissolutions BEFORE a single law was passed.</p><p>Second, ruthless duplicity by Henry VIII and the Duke of Norfolk—handed a legal pretext by Sir Francis Bigod’s January 1537 rising—destroyed the disarmed movement piecemeal. Secretly authorised by Henry to promise anything necessary to scatter the host for winter, Norfolk flattered Aske southward for Christmas while royal garrisons strengthened. When suspicious Sir Francis Bigod raised 1,000 men against Beverley and Scarborough in January 1537, Henry declared the Doncaster pardon void even though Aske helped suppress Bigod, unleashing Norfolk’s martial law to execute ~178 leaders including Darcy and Aske.</p><p>Finally, beyond the prompts, lack of coordination with Lincolnshire and solid loyalty across southern England isolated the uprising geographically. October’s 10,000-strong Lincolnshire Rising collapsed by 18 October just as Yorkshire mobilised, while powerful southern peers and gentry—bound by court patronage and monastic land hopes—refused to join northern rebels.</p>',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  for (const item of EXTRA_BANK_ITEMS) {
    if (item.marks === 4) {
      const full = `${item.f1}<br><br>${item.f2}`;
      lessonsObj[item.lesson] = [
        {
          id: `h8m_${item.lesson}_extra_q4a`,
          mockId: 'h8m_b3_practice',
          qCode: item.qCode,
          mockTitle: 'Edexcel-Style Option B3 Practice Station',
          paperCode: 'Option B3 (1HI0/B3)',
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
              verdict: '4/4 marks — Two distinct features, each developed with precise Option B3 historical detail.',
            },
          },
          pdfUrl: '/pdfs/henry_viii_ministers_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/henry_viii_ministers_mastery_pack_FULL.pdf',
        },
      ];
    } else if (item.marks === 12) {
      lessonsObj[item.lesson] = [
        {
          id: `h8m_${item.lesson}_extra_q4b`,
          mockId: 'h8m_b3_practice',
          qCode: item.qCode,
          mockTitle: 'Edexcel-Style Option B3 Practice Station',
          paperCode: 'Option B3 (1HI0/B3)',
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
              verdict: 'Level 1 (3/12) — Valid general points; add precise B3 evidence and causal ("this meant that...") links.',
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
          pdfUrl: '/pdfs/henry_viii_ministers_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/henry_viii_ministers_mastery_pack_FULL.pdf',
        },
      ];
    } else {
      lessonsObj[item.lesson] = [
        {
          id: `h8m_${item.lesson}_extra_q4c`,
          mockId: 'h8m_b3_practice',
          qCode: item.qCode,
          mockTitle: 'Edexcel-Style Option B3 Practice Station',
          paperCode: 'Option B3 (1HI0/B3)',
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
              verdict: 'Level 1 (4/16) — Recognises both sides in everyday language; add precise B3 evidence and judgement criteria.',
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
              verdict: 'Level 4 (16/16) — Sustained criteria-based thesis weighing the stated factor against two counter-factors (0 SPaG on B3).',
            },
          },
          pdfUrl: '/pdfs/henry_viii_ministers_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/henry_viii_ministers_mastery_pack_FULL.pdf',
        },
      ];
    }
  }

  return `/**
 * Paper 2 Option B3 (1HI0/B3): Henry VIII and his Ministers, 1509–40
 * Unseen Additional Practice Question Bank across Lessons 1–12.
 *
 * Strictly calibrated to:
 *  - Paper 2 Booklet B British Depth Tariffs: Q4(a) 4m, Q4(b) 12m, Q4(c) 16m (0 SPaG)
 *  - Zero question duplication with data/henry_viii_ministers.json or Printed Pupil Workbooks
 *  - Full 3-level model_tiers across extended essays
 */
export const MOCK_BANK_HENRY_VIII_MINISTERS = ${JSON.stringify({ henry_viii_ministers: lessonsObj }, null, 2)};\n`;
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
    `✅ Built all B3 sidecars & engine banks: ${tl.milestones.length} timeline milestones, 60 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
