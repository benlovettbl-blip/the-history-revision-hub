/**
 * build_aqa_elizabethan_england_unit.cjs
 * Master compiler assembling AQA GCSE (9–1) History Paper 2 Section B (8145/2B/C):
 * Elizabethan England, c1568–1603 (12 Permanent Lessons + Lesson 13 Historic Environment Hub)
 *
 * Outputs:
 *   - data/aqa_elizabethan_england.json
 *   - public/data/aqa_elizabethan_england.json
 *   - units/aqa_elizabethan_england/data.js
 *   - public/units/aqa_elizabethan_england/data.js
 *   - data/rights/aqa_elizabethan_england_rights.json
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const { KT1_LESSONS } = require('./aqa_elizabethan_england_data_kt1.cjs');
const { KT2_LESSONS } = require('./aqa_elizabethan_england_data_kt2.cjs');
const { KT3_LESSONS } = require('./aqa_elizabethan_england_data_kt3.cjs');
const { KT4_LESSONS } = require('./aqa_elizabethan_england_data_kt4.cjs');
const PROVENANCE_BY_ASSET = require('./aqa_elizabethan_england_provenance.json');

function stripHtmlForHash(html) {
  return String(html || '')
    .replace(/<span[^>]*class=["']para-ref["'][^>]*>.*?<\/span>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('md5').update(stripHtmlForHash(html)).digest('hex').slice(0, 12);
}

const KT_NAMES = {
  1: 'Part 1 (KT1): Elizabeth’s Court and Parliament, c1568–1603',
  2: 'Part 2 (KT2): Life in Elizabethan Times',
  3: 'Part 3 (KT3): Troubles at Home and Abroad',
  4: 'Part 4 (KT4): The Historic Environment of Elizabethan England',
};

// Custom concise Quick Story headings (strictly <= 36 chars) where full title > 36 chars
const VSS_HEADING_MAP = {
  'Elizabeth’s Background & Character': 'Background & Character',
  'Court Life, Patronage & Royal Progresses': 'Court, Patronage & Progresses',
  'Sir Francis Walsingham & Robert Dudley': 'Walsingham & Robert Dudley',
  'Ministers, Balance & Royal Caution': 'Ministerial Balance & Caution',
  'The Privy Council & Daily Government': 'Privy Council Governance',
  'How Parliament Worked & Taxation': 'Parliament & War Taxes',
  'Clashes Over Freedom of Speech': 'Freedom of Speech Clashes',
  'The Monopolies Crisis & Parliament’s Growing Voice': '1597–1601 Monopolies Crisis',
  'Local Government: Lords Lieutenant & Justices of the Peace': 'Lords Lieutenant & County JPs',
  'The Marriage Dilemma & European Princes': 'Marriage Dilemma & Suitors',
  'Why Elizabeth Refused to Marry & the Succession Crisis': 'Virgin Queen & Succession Crisis',
  'Parliament Pressures & Royal Propaganda': 'Gloriana Art & Royal Bans',
  'War Taxes, Harvests & 1590s Strains': '1590s Strains & Famine',
  'Robert Cecil vs Earl of Essex': 'Cecil vs Earl of Essex',
  'Essex’s Irish Disaster (1599)': 'Essex’s 1599 Irish Failure',
  'The 1601 Essex Rebellion': 'February 1601 Essex Rising',
  'The 1601 Golden Speech & Peaceful Succession': 'Golden Speech & 1603 Legacy',
  'The Great Chain of Being & Living Standards': 'Great Chain & Living Standards',
  'Growing Prosperity, Fashions & the Rise of the Gentry': 'Rise of Gentry & Fashions',
  'The Great Rebuilding, Robert Smythson & Hardwick Hall': 'Smythson & Hardwick Hall',
  'Education, Grammar Schools & Expanding Universities': 'Grammar Schools & Universities',
  'The ‘Golden Age’ Debate: Myth vs Reality': 'Golden Age: Myth vs Reality',
  'Everyday Pastimes, Music & Blood Sports': 'Pastimes, Music & Blood Sports',
  'Birth of Permanent Theatres & the Globe': 'The Theatre & 1599 Globe',
  'Inside the Theatre: Stagecraft & Affordable Audiences': 'Inside the Globe Playhouse',
  'William Shakespeare, Acting Companies & Noble Patrons': 'Shakespeare & Acting Patrons',
  'Attitudes to the Theatre: Court Support vs Bitter Opposition': 'Court Backing vs Puritan Critics',
  'Population Growth, Inflation & Bad Harvests': 'Population, Inflation & Harvests',
  'Enclosure, Cloth Troubles & the Dissolution Legacy': 'Enclosure & Lost Abbeys',
  'Attitudes to the Poor: Vagabondage, Pamphlets & Fear': 'Vagabondage & Harman’s Fear',
  'Local Innovation: Norwich, Ipswich & Private Charity': 'Norwich, Ipswich & Charity',
  'Government Action & the 1601 Elizabethan Poor Law': 'The 1601 Elizabethan Poor Law',
  'Motives, Printing & Improved Ship Technology': 'New Maps & Race-Built Galleons',
  'John Hawkins & England’s Entry into the Transatlantic Slave Trade': 'Hawkins & the Slave Trade',
  'Francis Drake’s Circumnavigation (1577–1580) & Privateering': 'Drake Circumnavigates 1577–80',
  'Walter Raleigh & the Failed Roanoke Colonies': 'Raleigh & Lost Roanoke',
  'Global Trading Companies & the East India Company (1600)': '1600 East India Company',
  'Elizabeth’s ‘Middle Way’ Religious Settlement': 'The 1559 Middle Way',
  'The Northern Rebellion (1569) & Durham Cathedral': '1569 Northern Rebellion',
  'Elizabeth’s Excommunication: The 1570 Papal Bull': '1570 Papal Bull Excommunication',
  'Seminary Priests & Jesuit Missionaries: Edmund Campion': 'Douai Priests & Edmund Campion',
  'Recusancy Fines, Repression & Divided Catholic Loyalties': '£20 Fines & Divided Loyalties',
  'Puritan Beliefs & Demands': 'Geneva Exiles & Puritans',
  'Early Clashes: Vestments Controversy & Matthew Parker': 'Parker & Vestments Row',
  'Prophesyings & the Suspension of Archbishop Grindal': 'Grindal & 1576 Prophesyings',
  'Archbishop John Whitgift’s Crackdown & Three Articles': 'Whitgift & 1583 Three Articles',
  'Separatists, Marprelate Tracts & Limits of the Puritan Threat': 'Separatists & Puritan Limits',
  'Mary’s Arrival in England & Elizabeth’s Terrible Dilemma': '1568 Arrival & Royal Dilemma',
  'The Ridolfi Plot (1571) & Execution of Norfolk': '1571 Ridolfi Plot & Norfolk',
  'The Throckmorton Plot (1583) & Bond of Association': '1583 Throckmorton & 1584 Bond',
  'Walsingham’s Trap & the Babington Plot (1586)': 'Beer Barrels & Babington 1586',
  'Trial, Execution at Fotheringhay (1587) & Impact': 'Fotheringhay 1587 & Impact',
  'Reasons for Conflict: Trade, Religion & the Netherlands': 'Road to War & 1585 Nonsuch',
  'Philip II’s Invasion Plan & Drake’s Cadiz Raid (1587)': 'Cadiz 1587 & Medina Sidonia',
  'Channel Crescent Formation & the Calais Fireships': 'Crescent & Calais Fireships',
  'Battle of Gravelines, Tilbury Speech & Atlantic Storms': 'Gravelines, Tilbury & Storms',
  'Why England Won & Significance of Victory': 'Why England Won 1588',
  'Mastering the Five Historic Environment Lenses': '5 Historic Environment Lenses',
  '2027 Specified Site: The Spanish Armada (English Channel & North Sea)': '2027: The Spanish Armada',
  '2028 Specified Site: Kenilworth Castle (Warwickshire)': '2028: Kenilworth Castle',
  '2029 Specified Site: Lord Burghley’s Almshouses (Stamford)': '2029: Burghley’s Almshouses',
  'Answering Paper 2B Question 4 & Launching the Interactive Studio': 'Q4 16-Mark Mastery & Studio',
};

function shortenVssHeading(title) {
  if (VSS_HEADING_MAP[title]) return VSS_HEADING_MAP[title];
  if (title.length <= 36) return title;
  const words = title.split(/\s+/);
  let acc = '';
  for (const w of words) {
    if ((acc ? acc.length + 1 : 0) + w.length <= 36) {
      acc = acc ? `${acc} ${w}` : w;
    } else break;
  }
  return acc || title.slice(0, 36);
}

// 18 Multi-Perspective Key Individuals (55%+ women, non-elite, dissenters, Indigenous/critical perspectives)
const KEY_INDIVIDUALS = [
  {
    id: 'aqa_elizabethan_england_ki_elizabeth_i',
    name: 'Queen Elizabeth I',
    role: 'Monarch of England & Ireland, "Supreme Governor" of the Church',
    lifespan: '1533–1603 (r. 1558–1603)',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/elizabeth_pelican_portrait.jpg',
    achievements: [
      'Forged the 1559 Protestant Middle Way keeping England free from religious civil war for forty-four years.',
      'Mastered royal patronage, progresses, and portraits to unite rival Privy Councillors while defending her royal prerogative.',
      'Defied King Philip II’s 1588 Armada with her Tilbury address before ending her reign smoothly with the 1601 Golden Speech.',
    ],
    significance: 'Navigated unprecedented female monarchy by balancing extreme political caution with fierce personal control over succession and religion.',
    exam_distinction: 'Use Elizabeth to disprove claims that Cecil or Parliament ruled England—she kept the final casting vote until 1603.',
  },
  {
    id: 'aqa_elizabethan_england_ki_william_cecil',
    name: 'William Cecil, Lord Burghley',
    role: 'Secretary of State (1558–72), Lord High Treasurer (1572–98) & Almshouse Founder',
    lifespan: '1520–1598',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_william_cecil.jpg',
    achievements: [
      'Guided Crown finances for forty years, steadying the Privy Council and steering bills cleanly through Parliament.',
      'Helped drive the 1585 Bond of Association and signed the Fotheringhay warrant ending Mary Stuart’s threat.',
      'Rebuilt St Martin’s Hospital (Burghley’s Almshouses) in Stamford in 1597, shaping the 1601 Poor Law distinction.',
    ],
    significance: 'Cautious administrative anchor whose forty-year partnership with Elizabeth held Tudor government stable through domestic and foreign crises.',
    exam_distinction: 'Connect Burghley BOTH to court prudence in Part 1 AND to 2029 Historic Environment welfare (Stamford Almshouses).',
  },
  {
    id: 'aqa_elizabethan_england_ki_walsingham',
    name: 'Sir Francis Walsingham',
    role: 'Puritan Principal Secretary & Master Spymaster (1573–1590)',
    lifespan: 'c1532–1590',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_walsingham.jpg',
    achievements: [
      'Built an extensive European network of double agents and cryptographers intercepting coded plots across Paris, Madrid, and Rome.',
      'Uncovered the 1583 Throckmorton Plot and set the 1586 Chartley beer-barrel trap catching Mary Stuart in the Babington Plot.',
      'Champion of militant Protestant aid abroad alongside Robert Dudley and backer of Drake’s voyages.',
    ],
    significance: 'Neutralised assassination and invasion conspiracies before plotters could strike, buying England vital breathing space before 1588.',
    exam_distinction: 'Explain how Walsingham’s cryptographer Thomas Phelippes solved the legal problem blocking Mary Stuart’s trial.',
  },
  {
    id: 'aqa_elizabethan_england_ki_robert_dudley',
    name: 'Robert Dudley, Earl of Leicester',
    role: 'Elizabeth’s Court Favourite, Patron of Kenilworth Castle & Army Commander',
    lifespan: '1532–1588',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_robert_dudley.jpg',
    achievements: [
      'Gifted Kenilworth Castle in 1563, investing huge wealth in Leicester’s Building and hosting Elizabeth’s 19-day progress in 1575.',
      'Led Elizabeth’s Privy Council interventionist faction urging military aid to Dutch Protestants under the 1585 Treaty of Nonsuch.',
      'Protected leading Puritan ministers and licensed top acting troupe Leicester’s Men.',
    ],
    significance: 'Showed how royal favour could elevate a disgraced traitor’s son to immense patronage, while proving Elizabeth checked even favourites when crossed.',
    exam_distinction: 'Link Dudley directly to 2028 Historic Environment (Kenilworth Castle) and Privy Council factional balance.',
  },
  {
    id: 'aqa_elizabethan_england_ki_robert_cecil',
    name: 'Sir Robert Cecil',
    role: 'Secretary of State (1596–1603) & Architect of Peaceful Succession',
    lifespan: '1563–1612',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_robert_cecil_salisbury.jpg',
    achievements: [
      'Mastered Whitehall paperwork and patronage after Burghley’s 1598 death, triumphing cleanly over rival the Earl of Essex.',
      'Crushed Essex’s February 1601 rebellion inside London in twelve hours by proclaiming Essex a traitor.',
      'Maintained secret diplomatic correspondence preparing James VI of Scotland for a peaceful 1603 handover.',
    ],
    significance: 'Prevented disputed civil war at Elizabeth’s death despite severe 1590s economic strain and faction.',
    exam_distinction: 'Contrast Cecil’s calm bureau discipline with Essex’s reckless aristocratic military pride.',
  },
  {
    id: 'aqa_elizabethan_england_ki_robert_devereux_essex',
    name: 'Robert Devereux, Earl of Essex',
    role: 'Dashing 1590s Court Favourite & Executed 1601 Rebel',
    lifespan: '1565–1601',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_robert_devereux_essex.jpg',
    achievements: [
      'Won noisy London popularity capturing Spanish Cadiz in 1596 before clashing bitterly with Robert Cecil.',
      'Disobeyed orders with 16,000 troops in Ireland in 1599 by making an unauthorised truce with Hugh O’Neill.',
      'Staged Shakespeare’s Richard II and led an armed march of 200 followers in February 1601, failing with zero London backing.',
    ],
    significance: 'Exposed both how dangerously 1590s court faction narrowed AND how firmly ordinary Londoners still rejected treason.',
    exam_distinction: 'Cite zero London citizen support for Essex in 1601 to prove Elizabeth retained real authority late in life.',
  },
  {
    id: 'aqa_elizabethan_england_ki_bess_of_hardwick',
    name: 'Bess of Hardwick (Countess of Shrewsbury)',
    role: 'Gentry Builder of Hardwick Hall & Elizabeth’s Custodian for Mary Stuart',
    lifespan: 'c1527–1608',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_bess_of_hardwick.jpg',
    achievements: [
      'Rose from minor Derbyshire gentry through four advantageous marriages to manage huge coal, lead, and land estates.',
      'Hired architect Robert Smythson to build glass-filled Hardwick Hall (1590–97), epitomising the Great Rebuilding.',
      'Oversaw Mary, Queen of Scots’s Midland household custody for fifteen years alongside her husband the Earl of Shrewsbury.',
    ],
    significance: 'Embodied both the meteoric rise of the Elizabethan gentry and female estate agency within a patriarchal legal world.',
    exam_distinction: 'Use Hardwick Hall ("more glass than wall") alongside Kenilworth Castle to show peaceful Tudor status architecture.',
  },
  {
    id: 'aqa_elizabethan_england_ki_margaret_hoby',
    name: 'Lady Margaret Hoby',
    role: 'Yorkshire Gentry Estate Manager & Earliest Known English Woman Diarist',
    lifespan: '1571–1633',
    entity_type: 'person',
    monogram: 'MH',
    achievements: [
      'Wrote daily Yorkshire gentry journals (1599–1605) recording estate rents, London court news, and devout Puritan reading.',
      'Practised hands-on village surgery, dressing injured tenants’ wounds and caring for local families at Hackness.',
      'Navigated Privy Council patronage links for relatives while running large northern agricultural estates smoothly.',
    ],
    significance: 'Gives historians rare authentic female gentry perspective on religion, charity, and local influence beyond London portraits.',
    exam_distinction: 'Contrast educated Puritan gentry women like Margaret Hoby with girls excluded from grammar schools.',
  },
  {
    id: 'aqa_elizabethan_england_ki_peter_wentworth',
    name: 'Peter Wentworth',
    role: 'Puritan MP & Champion of Parliamentary Freedom of Speech',
    lifespan: '1524–1597',
    entity_type: 'person',
    monogram: 'PW',
    achievements: [
      'Spoke famously in the 1576 House of Commons defending MPs’ liberty against royal whispers and intimidation.',
      'Pushed Parliament repeatedly across 1571, 1576, and 1593 to debate Church reform and name Elizabeth’s Protestant successor.',
      'Spent his final years imprisoned inside the Tower of London until 1597 for violating Elizabeth’s royal prerogative.',
    ],
    significance: 'Illuminated exact constitutional boundaries—MPs could debate local laws and grants, yet Elizabeth guarded religion and succession fiercely.',
    exam_distinction: 'Mention fellow MPs arresting Wentworth themselves in 1576 to prove Commons caution as well as royal firmness.',
  },
  {
    id: 'aqa_elizabethan_england_ki_shakespeare',
    name: 'William Shakespeare',
    role: 'Stratford Playwright, Actor & Globe Theatre Shareholder',
    lifespan: '1564–1616',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_shakespeare.jpg',
    achievements: [
      'Educated at Stratford grammar school, joined London’s booming theatre trade and starred inside the Lord Chamberlain’s Men.',
      'Became co-owner of Southwark’s 1599 Globe playhouse, blending groundling comedy with courtly political drama.',
      'Wrote plays such as Henry V, Julius Caesar, and Richard II (hired controversially by Essex plotters in 1601).',
    ],
    significance: 'Crowned Elizabethan cultural achievement, uniting rich gallery nobles and penny groundlings inside one thriving commercial theatre.',
    exam_distinction: 'Explain how noble patrons like the Lord Chamberlain shielded Shakespeare from 1572 Vagabond laws and City bans.',
  },
  {
    id: 'aqa_elizabethan_england_ki_agnes_hargrave',
    name: 'Agnes Hargrave & Norwich Spinners',
    role: 'Representing England’s Urban Labouring Poor (1570 Norwich Census)',
    lifespan: 'fl. 1570',
    entity_type: 'person',
    monogram: 'AH',
    achievements: [
      'Documented inside Norwich’s groundbreaking 1570 Census of the Poor supporting two children spinning wool for twopence weekly.',
      'Proved to local magistrates that poverty struck hardworking widows, injured artisans, and low-paid mothers—not lazy tricksters.',
      'Inspired Norwich’s compulsory weekly poor rate, paid wool-spinning work schemes, and eventually the national 1601 Poor Law.',
    ],
    significance: 'Restores genuine working-class voices contradicting sensational elite pamphlets like Thomas Harman’s 1567 vagabond tales.',
    exam_distinction: 'Contrast Norwich’s fact-based Census with Harman’s stereotypes on Q1 Interpretation or poverty essays.',
  },
  {
    id: 'aqa_elizabethan_england_ki_francis_drake',
    name: 'Sir Francis Drake (with John Hawkins)',
    role: 'Privateer, 1577–80 Circumnavigator & Armada Vice-Admiral',
    lifespan: 'c1540–1596',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_francis_drake.jpg',
    achievements: [
      'Survived Spain’s 1568 San Juan de Ulúa ambush alongside cousin slave-trader John Hawkins.',
      'Circumnavigated the globe (1577–80) aboard the Golden Hind, looting Cacafuego silver for a 4,700% investor profit and royal knighthood.',
      'Burned 30 ships and seasoned barrel wood at Cadiz (1587) before fighting at Calais and Gravelines in 1588.',
    ],
    significance: 'Embodied both brilliant English seamanship and violent privateering/slaving practices that drew England directly into Atlantic empire and Spanish war.',
    exam_distinction: 'Pair Drake’s maritime achievement honestly with Hawkins’s violent 1562–68 slave-raiding legacy.',
  },
  {
    id: 'aqa_elizabethan_england_ki_walter_raleigh',
    name: 'Sir Walter Raleigh',
    role: 'Royal Favourite, Poet & Sponsor of Roanoke Colonisation',
    lifespan: 'c1552–1618',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_walter_raleigh.jpg',
    achievements: [
      'Won a 1584 royal patent to establish "Virginia", raising private merchant investment for two Roanoke expeditions (1585 & 1587).',
      'Dispatched John White and Thomas Harriot to map eastern Carolina coastlines and Secotan towns.',
      'Watched both settlements collapse through supply failures, Algonquian clashes, and 1588 Armada shipping delays.',
    ],
    significance: 'Demonstrated early English imperial ambition alongside crucial logistical mistakes corrected only in later seventeenth-century Virginia.',
    exam_distinction: 'Remember Raleigh never sailed to Roanoke personally—he financed and organised expeditions from Whitehall.',
  },
  {
    id: 'aqa_elizabethan_england_ki_chief_wingina',
    name: 'Chief Wingina (Pemisapan)',
    role: 'Ruler of the Secotan Algonquian Nation at Roanoke',
    lifespan: 'd. 1586',
    entity_type: 'person',
    monogram: 'CW',
    achievements: [
      'Initially traded corn, venison, and weir-fishing knowledge allowing starving 1585 Roanoke settlers to survive winter.',
      'Resisted English grain seizures, disease outbreaks, and broken promises as garrison soldiers depleted Secotan harvests.',
      'Organised coastal Algonquian resistance before English governor Ralph Lane murdered him during a fake 1586 peace parley.',
    ],
    significance: 'Proves Roanoke’s failure was not a mysterious vanishing act, but the consequence of aggressive English diplomacy toward Indigenous hosts.',
    exam_distinction: 'Include Secotan agency to explain why 1585–90 Roanoke expeditions could not sustain peaceful survival.',
  },
  {
    id: 'aqa_elizabethan_england_ki_edmund_campion',
    name: 'Edmund Campion',
    role: 'Oxford Scholar, Jesuit Missionary Priest & Executed Martyr',
    lifespan: '1540–1581',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_edmund_campion.jpg',
    achievements: [
      'Gave up a brilliant Protestant Oxford career for Catholic exile in Douai and Rome.',
      'Entered England secretly in 1580 launching the Jesuit mission to preach secretly in Catholic gentry priest holes.',
      'Circulated "Campion’s Brag" declaring strictly spiritual aims before capture, torture, and Tyburn execution in December 1581.',
    ],
    significance: 'Revived English Catholic devotion just as Walsingham feared foreign invasion, triggering harsh £20 monthly recusancy fines in 1581.',
    exam_distinction: 'Contrast Campion’s non-political preaching claims with Cardinal William Allen’s open political support for Spanish invasion.',
  },
  {
    id: 'aqa_elizabethan_england_ki_margaret_clitherow',
    name: 'Margaret Clitherow',
    role: 'York Butcher’s Wife & Lay Catholic Victim of the 1585 Priests Act',
    lifespan: 'c1556–1586',
    entity_type: 'person',
    monogram: 'MC',
    achievements: [
      'Converted to Catholicism in York’s Shambles despite her conforming husband, sheltering hunted seminary priests in an attic chapel.',
      'Refused to enter a courtroom plea in March 1586 so her own children and servants could not be forced to testify against her.',
      'Pressed to death at York Ouse Bridge under the harsh 1585 Priests Act making priest-sheltering a capital crime.',
    ],
    significance: 'Shows Elizabeth’s anti-Catholic crackdown after 1585 hit ordinary urban women and families just as fiercely as famous gentry plotters.',
    exam_distinction: 'Use Clitherow to add social depth when weighing how brutally Elizabeth enforced recusancy laws.',
  },
  {
    id: 'aqa_elizabethan_england_ki_mary_queen_of_scots',
    name: 'Mary, Queen of Scots (Mary Stuart)',
    role: 'Forced Ex-Queen of Scotland & Focal Point of Catholic Plots',
    lifespan: '1542–1587',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_mary_queen_of_scots.jpg',
    achievements: [
      'Fled Scottish noble captivity at Lochleven Castle in May 1568, placing Elizabeth in an agonising nineteen-year dilemma.',
      'Became figurehead of the 1569 Northern Rebellion, 1571 Ridolfi Plot, and 1583 Throckmorton Plot despite Midlands confinement.',
      'Tried at Fotheringhay after Walsingham intercepted her 1586 Babington cipher reply and beheaded on 8 February 1587.',
    ],
    significance: 'Her execution ended domestic Catholic claimant plots by leaving England to foreign Philip II, while giving Spain crusade trigger for 1588.',
    exam_distinction: 'Always explain BOTH why Elizabeth kept Mary alive nineteen years AND why 1587 execution reshaped domestic vs Spanish threats.',
  },
  {
    id: 'aqa_elizabethan_england_ki_philip_ii',
    name: 'King Philip II of Spain (with Lord Charles Howard)',
    role: 'Ruler of Spain’s Global Empire & Mastermind of the 1588 Armada',
    lifespan: '1527–1598',
    entity_type: 'person',
    image: '/images/aqa_elizabethan_england/ki_philip_ii.jpg',
    achievements: [
      'Initially sought peaceful English Catholic marriage ties before privateering, religion, and Elizabeth’s 1585 Dutch treaty triggered war.',
      'Ordered cautious Medina Sidonia’s 130-ship Armada to link with Parma’s Dutch-blockaded Dunkirk army without a deep Channel port.',
      'Outmanoeuvred at sea by English Admiral Lord Charles Howard, race-built galleons, Calais fireships, Gravelines, and gales.',
    ],
    significance: 'Even after losing roughly half his 1588 fleet, rebuilt Spanish naval strength to prolong costly Anglo-Spanish conflict until 1604.',
    exam_distinction: 'Never claim 1588 finished Spain completely—show both 1588 victory brilliance AND ongoing 1590s wartime taxation strain.',
  },
];

const ATLAS_META = [
  ['aqa_elizabethan_england_era_1_court_parliament.svg', 'Era Atlas 1: Court, Royal Progresses & Parliament (c1568–1603)', '/images/aqa_elizabethan_england/atlas/aqa_elizabethan_england_era_1_court_parliament.svg'],
  ['aqa_elizabethan_england_era_2_society_voyages.svg', 'Era Atlas 2: Gentry Rebuilding, Poverty & Global Voyages', '/images/aqa_elizabethan_england/atlas/aqa_elizabethan_england_era_2_society_voyages.svg'],
  ['aqa_elizabethan_england_era_3_troubles_armada.svg', 'Era Atlas 3: Rebellions, Plots & the 1588 Armada Corridor', '/images/aqa_elizabethan_england/atlas/aqa_elizabethan_england_era_3_troubles_armada.svg'],
  ['armada_phase1_channel_crescent.svg', 'Armada Map Phase 1: English Channel & Crescent Approach', '/images/aqa_elizabethan_england/armada_phase1_channel_crescent.svg'],
  ['armada_phase2_calais_fireships.svg', 'Armada Map Phase 2: Midnight Fireships Off Calais (7 Aug 1588)', '/images/aqa_elizabethan_england/armada_phase2_calais_fireships.svg'],
  ['armada_phase3_gravelines_storm_route.svg', 'Armada Map Phase 3: Gravelines & Northern Atlantic Storms', '/images/aqa_elizabethan_england/armada_phase3_gravelines_storm_route.svg'],
];

const DEFAULT_SVG_PROVENANCE = {
  creator: 'The History Revision Hub Cartography Unit (Natural Earth / d3-geo)',
  repository: 'The History Revision Hub Original Digital Cartography',
  rights_status: 'Hub Original Work (Natural Earth Public Domain Base — 100% Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/',
};

function buildFallbackSvgConfig(st) {
  if (st.svgConfig) return st.svgConfig;
  const kicker = (st.tag || st.date || 'KEY MECHANISM')
    .replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '')
    .trim()
    .toUpperCase()
    .slice(0, 34);

  if (st.concept_widget && Array.isArray(st.concept_widget.steps) && st.concept_widget.steps.length >= 2) {
    return {
      type: 'flow',
      kicker,
      steps: st.concept_widget.steps.slice(0, 3).map((s) => ({
        label: String(s.tab_label || s.badge || s.title).replace(/^\d+\.\s*/, '').slice(0, 18),
        sub1: String(s.date || '').slice(0, 22),
        sub2: String(s.badge || '').slice(0, 22),
      })),
    };
  }
  const bits = String(st.desc || st.actor || '')
    .split('•')
    .map((x) => x.trim())
    .filter(Boolean);
  return {
    type: 'flow',
    kicker,
    steps: [
      { label: (bits[0] || st.date || 'Trigger').slice(0, 18), sub1: 'Context & Cause', sub2: (st.actor || '').slice(0, 22) },
      { label: (bits[1] || 'Turning Point').slice(0, 18), sub1: 'Decisive Shift', sub2: (st.date || '').slice(0, 22) },
      { label: (bits[2] || 'Outcome').slice(0, 18), sub1: 'Historical Effect', sub2: 'Tudor Impact' },
    ],
  };
}

function buildExamPracticeBlock(rawLesson, idx) {
  const ep = rawLesson.exam_practice || {};
  const questions = [];
  const ktPart = rawLesson.ktNum;
  const lessonNum = idx + 1;
  const isKt4 = ktPart === 4;

  if (isKt4) {
    const sitesMeta = [
      { key: 'q1', year: '2027', label: 'The Spanish Armada (1588)', badge: '2027 Prescribed Site • 8p Pack Available' },
      { key: 'q2', year: '2028', label: 'Kenilworth Castle (Warwickshire)', badge: '2028 Prescribed Site • 8p Pack Available' },
      { key: 'q3', year: '2029', label: 'Lord Burghley’s Almshouses (Stamford)', badge: '2029 Prescribed Site • 8p Pack Available' },
    ];
    sitesMeta.forEach((meta, mIdx) => {
      const qObj = ep[meta.key];
      if (!qObj) return;
      questions.push({
        id: `aqa_elizabethan_england_l${lessonNum}_q${mIdx + 1}`,
        tariff: '16 marks',
        type: 'aqa_historic_env_16',
        question_type: `AQA Paper 2B Q4 (${meta.year} Historic Environment · 16m, 0 SPaG)`,
        marks: 16,
        spag_marks: 0,
        time_minutes: 20,
        paperCode: 'AQA Paper 2B (8145/2B/C)',
        inWorkbook: false,
        workbook_badge: meta.badge,
        provenance_pill: `${meta.year} Exam Year Forecast`,
        question: `Q4 (${meta.year}). ${qObj.question}`,
        prompt:
          'Test the named causal factor deeply with concrete site location, function, and physical structure details; compare two alternative factors fairly; conclude with a clear judgement.',
        examiner_tip:
          'AQA Paper 2B Q4 awards 0 SPaG marks. Never write a generic tour-guide description—link specific site details directly to wider Elizabethan politics, values, and culture.',
        model: qObj.tier_l4,
        model_tiers: {
          tier_4m: qObj.tier_l1,
          tier_10m: qObj.tier_l2,
          tier_16m: qObj.tier_l4,
        },
        mark_scheme:
          'Level 1 (1–4m): Basic general comments about the site. Level 2 (5–8m): Simple factual explanation linked to stated factor or alternatives. Level 3 (9–12m): Developed evaluation of stated factor plus one other factor using concrete physical details. Level 4 (13–16m): Complex, sustained comparative evaluation weighing how location, structure, people, and wider Elizabethan context interacted.',
      });
    });
    return {
      title: 'AQA GCSE (9–1) Paper 2B (8145/2B/C) Exam Practice',
      tariff: questions.map((q) => q.tariff || (q.marks ? `${q.marks}m` : '')).filter(Boolean).join(' + '),
      paper_code: '8145/2B/C',
      questions,
    };
  }

  const lessonInWorkbook = lessonNum; // Permanent lessons 1..12 mapped cleanly
  const rectoPage = 5 + (lessonInWorkbook - 1) * 2;

  if (ep.q1) {
    const stim = ep.q1.interpretation
      ? [
          {
            label: ep.q1.interpretation.label || 'Interpretation A',
            title: ep.q1.interpretation.author || 'Modern Historical Interpretation',
            provenance: ep.q1.interpretation.author || 'Adapted historical commentary',
            type: 'interpretation',
            quote: ep.q1.interpretation.text,
          },
        ]
      : [];
    questions.push({
      id: `aqa_elizabethan_england_l${lessonNum}_q1`,
      tariff: '8 marks',
      type: 'aqa_interpretation_8',
      question_type: 'AQA Paper 2B Q1: Convincing Interpretation (8m)',
      marks: 8,
      spag_marks: 0,
      time_minutes: 10,
      paperCode: 'AQA Paper 2B (8145/2B/C)',
      inWorkbook: true,
      workbook_badge: `In Printed Pupil Workbook • Lesson ${lessonNum} (p. ${rectoPage})`,
      provenance_pill: 'AQA 8145/2B/C Style • Zero Provenance',
      question: `Q1. ${ep.q1.question}`,
      source_stimuli: stim,
      prompt:
        'Test specific claims inside Interpretation A against precise Elizabethan contextual knowledge—explain what IS convincing AND what exaggerates or omits, ending in a crisp judgement.',
      examiner_tip:
        'STRICT AQA RULE: Never evaluate author bias, date, or provenance on Paper 2B Q1! Only test the historical accuracy of what Interpretation A says using your own knowledge.',
      model: ep.q1.tier_l4,
      model_tiers: {
        tier_2m: ep.q1.tier_l1,
        tier_5m: ep.q1.tier_l2,
        tier_8m: ep.q1.tier_l4,
      },
      mark_scheme:
        'Level 1 (1–2m): Basic agreement/disagreement using thin knowledge. Level 2 (3–4m): Simple knowledge supporting or challenging one point. Level 3 (5–6m): Developed two-sided evaluation testing Interpretation A against specific facts. Level 4 (7–8m): Complex judgement explaining both strengths and limits across the full period.',
    });
  }

  if (ep.q2) {
    questions.push({
      id: `aqa_elizabethan_england_l${lessonNum}_q2`,
      tariff: '8 marks',
      type: 'aqa_importance_8',
      question_type: 'AQA Paper 2B Q2: Explaining Importance (8m)',
      marks: 8,
      spag_marks: 0,
      time_minutes: 10,
      paperCode: 'AQA Paper 2B (8145/2B/C)',
      inWorkbook: true,
      workbook_badge: `In Printed Pupil Workbook • Lesson ${lessonNum} (p. ${rectoPage})`,
      provenance_pill: '★ High-Yield Forecast',
      question: `Q2. ${ep.q2.question}`,
      prompt:
        'Write two focused PEEL paragraphs explaining two distinct reasons WHY the event, person, or policy mattered to Elizabeth’s rule—showing immediate effects AND wider political/social consequences.',
      examiner_tip:
        'Avoid storytelling what happened: open every paragraph with "First, [X] was important because..." and trace real consequences on stability, economy, or power.',
      model: ep.q2.tier_l4,
      model_tiers: {
        tier_2m: ep.q2.tier_l1,
        tier_5m: ep.q2.tier_l2,
        tier_8m: ep.q2.tier_l4,
      },
      mark_scheme:
        'Level 1 (1–2m): Simple narrative description. Level 2 (3–4m): Explains one basic reason for importance. Level 3 (5–6m): Explains two clear reasons with named Elizabethan details. Level 4 (7–8m): Analyses immediate and broader political/social significance clearly.',
    });
  }

  if (ep.q3) {
    questions.push({
      id: `aqa_elizabethan_england_l${lessonNum}_q3`,
      tariff: '8 marks',
      type: 'aqa_account_8',
      question_type: 'AQA Paper 2B Q3: Narrative Account (8m)',
      marks: 8,
      spag_marks: 0,
      time_minutes: 10,
      paperCode: 'AQA Paper 2B (8145/2B/C)',
      inWorkbook: false,
      workbook_badge: `Digital Mastery Extension • Paper 2B Q3`,
      provenance_pill: 'Cause → Turning Point → Consequence',
      question: `Q3. ${ep.q3.question}`,
      prompt:
        'Trace chronological cause-and-effect links cleanly across two or three stages—using connectives like "This triggered...", "Escalating tensions led to...", and "Consequently...".',
      examiner_tip:
        'Q3 is NOT a story list of events: examiners reward causal analysis explaining how each stage drove the next shift or crisis.',
      model: ep.q3.tier_l4,
      model_tiers: {
        tier_2m: ep.q3.tier_l1,
        tier_5m: ep.q3.tier_l2,
        tier_8m: ep.q3.tier_l4,
      },
      mark_scheme:
        'Level 1 (1–2m): Basic chronological outline. Level 2 (3–4m): Pure chronological narrative capped at max 4/8 without causal links. Level 3 (5–6m): Developed analytical narrative showing cause and consequence. Level 4 (7–8m): Complex causal account tracing turning points and cumulative change.',
    });
  }

  return {
    title: 'AQA GCSE (9–1) Paper 2B (8145/2B/C) Exam Practice',
    tariff: questions.map((q) => q.tariff || (q.marks ? `${q.marks}m` : '')).filter(Boolean).join(' + '),
    paper_code: '8145/2B/C',
    questions,
  };
}

function buildLesson(rawLesson, idx) {
  const lessonNum = idx + 1;
  const canonicalLessonId = `lesson_${lessonNum}`;
  const partNum = rawLesson.ktNum;
  const subNum = partNum === 4 ? 1 : (idx % 4) + 1;

  const narrative_blocks = rawLesson.stages.map((st, sIdx) => {
    const html = st.paragraphs.map((p) => `<p>${p}</p>`).join('\n');
    const block = {
      id: `aqa_elizabethan_england_l${lessonNum}_b${sIdx + 1}`,
      stage: st.stage,
      heading: `${st.date}: ${st.title}`,
      date: st.date,
      title: st.title,
      text: html,
      prose_hash: computeProseHash(html),
    };
    if (st.image) {
      block.image = st.image;
      block.image_alt = st.image_alt;
      block.caption = st.caption;
    }
    if (st.concept_widget) {
      block.concept_widget = st.concept_widget;
    }
    return block;
  });

  const workbook_stages = rawLesson.stages.map((st, sIdx) => {
    if (st.question.length > 82) {
      console.warn(`⚠️ Stage Q > 82 chars (${st.question.length}): L${lessonNum} S${sIdx + 1} "${st.question}"`);
    }
    return {
      step: st.stage,
      stage: st.stage,
      date: st.date,
      dates: st.date,
      title: st.title,
      question: st.question,
      questionHeading: st.question,
      paraRef: `[${st.stage}.1]–[${st.stage}.2]`,
      actor: st.actor,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      level_4: st.level_4,
      spec_focus: st.desc,
    };
  });

  const spine_stages = rawLesson.stages.map((st) => ({
    step: st.stage,
    date: st.date,
    title: st.title,
    tag: st.tag,
    question: st.question,
    trigger: st.trigger,
    desc: st.desc,
    summary: st.level_4,
    connective: st.connective,
    paraRef: `[${st.stage}.1]–[${st.stage}.2]`,
  }));

  // Guarantee balanced Quick Story Cards (5 stages + Card 6 Exam Link; headings strictly <= 36 chars)
  const vss_cards = rawLesson.stages.map((st, sIdx) => {
    const heading = shortenVssHeading(st.vss_heading || st.title);
    if (heading.length > 36) {
      throw new Error(`Quick Story card heading > 36 chars (${heading.length}): "${heading}"`);
    }
    const usePhoto = Boolean(st.vss_photo && st.image);
    const base = {
      id: `c${sIdx + 1}`,
      badge: `Stage ${st.stage}`,
      num: sIdx + 1,
      step: sIdx + 1,
      date: st.date,
      heading,
      img: st.image || st.vss_img || rawLesson.banner_image,
      mode: usePhoto ? 'contain' : 'caviglioli_svg',
      stat: st.vss_stat,
      html: st.vss_html,
      spoken: stripHtmlForHash(`${st.date}. ${heading}. ${st.vss_html}`),
      question: st.question,
    };
    if (!usePhoto) {
      base.svgConfig = buildFallbackSvgConfig(st);
    } else {
      base.image = st.image;
      base.alt = st.image_alt;
      base.caption = st.caption;
    }
    return base;
  });

  const lastSt = rawLesson.stages[rawLesson.stages.length - 1];
  const ep = rawLesson.exam_practice || {};
  const c6Heading = partNum === 4 ? 'AQA Paper 2B Q4 Site Mastery' : 'AQA Paper 2B Exam & Judgement';
  const examStemTxt =
    partNum === 4
      ? 'Evaluate 2027 Spanish Armada, 2028 Kenilworth Castle, and 2029 Burghley’s Almshouses across all 5 AQA lenses on <strong>Question 4 (16m)</strong>.'
      : `Apply Stages 1–5 evidence to <strong>Interpretation (Q1)</strong>, <strong>Importance (Q2)</strong>, and <strong>Narrative Account (Q3)</strong> answers.`;

  vss_cards.push({
    id: 'c6',
    badge: 'Exam Link',
    num: 6,
    step: 6,
    date: rawLesson.datesBadge,
    heading: c6Heading,
    img: rawLesson.banner_image,
    mode: 'caviglioli_svg',
    stat: partNum === 4 ? '2027 · 2028 · 2029 Sites' : '8m Stems · Zero SPaG',
    html: examStemTxt,
    spoken: stripHtmlForHash(`${c6Heading}. ${examStemTxt}`),
    question: ep.q2?.question || ep.q1?.question || rawLesson.enquiry,
    svgConfig: {
      type: 'flow',
      kicker: partNum === 4 ? 'AQA PAPER 2B Q4 STRATEGY' : 'AQA PAPER 2B EXAM SKILLS',
      steps:
        partNum === 4
          ? [
              { label: 'Site Structure', sub1: 'Location & design', sub2: 'Tudor values shown' },
              { label: 'Weigh 3 Factors', sub1: 'Prompt vs 2 rivals', sub2: 'Links & limits' },
              { label: 'Verdict (16m)', sub1: 'Sustained judgement', sub2: 'Zero SPaG marks' },
            ]
          : [
              { label: 'Q1 Convincing', sub1: 'Test against facts', sub2: 'ZERO provenance' },
              { label: 'Q2 Importance', sub1: 'Short & long impact', sub2: 'Two clear PEELs' },
              { label: 'Q3 Account', sub1: 'Cause → Turning point', sub2: 'Trace outcomes' },
            ],
    },
  });

  const takeawayPlain = lastSt.level_4;

  const sources = rawLesson.sources.map((s, sIdx) => ({
    id: `aqa_elizabethan_england_l${lessonNum}_src_${s.letter.toLowerCase()}`,
    letter: s.letter,
    source_label: `Source ${s.letter}`,
    title: s.title,
    type: s.type,
    quote: s.quote,
    image: s.image,
    image_alt: s.image_alt,
    caption: s.caption,
    provenance: s.provenance,
    question_badge: s.question_badge,
    question: s.question,
    model_answer: s.model_answer,
    context: s.context,
    discussion_prompt: s.discussion_prompt,
  }));

  const sourceContextMap = {};
  rawLesson.sources.forEach((s) => {
    sourceContextMap[`Source ${s.letter}`] = `${s.context} Class Discussion: ${s.discussion_prompt}`;
  });

  const vocab = rawLesson.vocab.map((v, vIdx) => ({
    id: `aqa_elizabethan_england_l${lessonNum}_v${vIdx + 1}`,
    term: v.term,
    word: v.term,
    definition: v.definition,
    def: v.definition,
  }));

  const quiz = rawLesson.quiz.map((q, qIdx) => ({
    id: `aqa_elizabethan_england_l${lessonNum}_q${qIdx + 1}`,
    stage: q.stage,
    q: q.q,
    question: q.q,
    options: q.options,
    a: q.a,
    answer: q.a,
    explanation: q.explanation,
  }));

  const teacher_notes = {
    primer: `${rawLesson.learning_objective} Spec Anchor (${rawLesson.prefix}): ${rawLesson.specification_anchor}`,
    objectives: rawLesson.stages.map((st) => ({
      objective: `${st.title} (${st.date})`,
      primer: st.level_4,
      question: st.question,
    })),
    delivery_plan: {
      structure: '2-Lesson Sequence (50 mins each)',
      lesson_1: {
        title: `Lesson 1: ${rawLesson.stages[0].title}, ${rawLesson.stages[1].title} & ${rawLesson.stages[2].title} (Stages 1–3) (50 mins)`,
        focus: `${rawLesson.stages[0].title} → ${rawLesson.stages[2].title}`,
        phases: [
          {
            phase: 'Phase 1: Spaced Do Now Retrieval (8 mins)',
            time: '8m',
            label: 'Do Now Starter',
            activity: 'Complete spaced retrieval questions testing prior lessons and core Tudor background.',
            instruction: 'Complete spaced retrieval questions testing prior lessons and core Tudor background.',
          },
          {
            phase: 'Phase 2: Guided Quick Story & Visual Plates (15 mins)',
            time: '15m',
            label: 'Story Onboarding',
            activity: `Introduce ${rawLesson.prefix} using the 6-card Quick Story, Era Atlas, and Concept Stepper.`,
            instruction: `Introduce ${rawLesson.prefix} using the 6-card Quick Story, Era Atlas, and Concept Stepper.`,
          },
          {
            phase: 'Phase 3: Shared Reading & Verso Spine Stages 1–3 (17 mins)',
            time: '17m',
            label: 'Shared Reading',
            activity: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete open ruled notes on Workbook Verso.',
            instruction: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete open ruled notes on Workbook Verso.',
          },
          {
            phase: 'Phase 4: Class Discussion Source Check (10 mins)',
            time: '10m',
            label: 'Class Discussion',
            activity: 'Interrogate Sources A–C in pairs and lead the Class Discussion enquiry question.',
            instruction: 'Interrogate Sources A–C in pairs and lead the Class Discussion enquiry question.',
          },
        ],
      },
      lesson_2: {
        title: `Lesson 2: ${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA 2B Exam Writing (Stages 4–5) (50 mins)`,
        focus: `${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA Paper 2 Sec B Exam Practice`,
        phases: [
          {
            phase: 'Phase 1: Rapid Chronology Recall (8 mins)',
            time: '8m',
            label: 'Retrieval Check',
            activity: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight cues before opening booklets.',
            instruction: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight cues before opening booklets.',
          },
          {
            phase: 'Phase 2: Stages 4–5 & Sources D–E (17 mins)',
            time: '17m',
            label: 'Narrative & Sources',
            activity: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Verso spine + vocabulary check.',
            instruction: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Verso spine + vocabulary check.',
          },
          {
            phase: 'Phase 3: AQA Paper 2 Sec B (8145/2B/C) Exam Practice (20 mins)',
            time: '20m',
            label: 'Exam Writing',
            activity:
              partNum === 4
                ? 'Launch the Interactive Historic Environment Studio and plan or draft a 16-mark Question 4 evaluation.'
                : 'Complete the AQA Paper 2B Q1 Convincing Interpretation (8m), Q2 Importance (8m), or Q3 Narrative Account (8m) on Workbook Recto.',
            instruction:
              partNum === 4
                ? 'Launch the Interactive Historic Environment Studio and plan or draft a 16-mark Question 4 evaluation.'
                : 'Complete the AQA Paper 2B Q1 Convincing Interpretation (8m), Q2 Importance (8m), or Q3 Narrative Account (8m) on Workbook Recto.',
          },
          {
            phase: 'Phase 4: Summary Cloze & Green-Pen DIRT (5 mins)',
            time: '5m',
            label: 'Consolidate & DIRT',
            activity: 'Complete the Summary Cloze and benchmark extended answers against Level 4 WAGOLLs.',
            instruction: 'Complete the Summary Cloze and benchmark extended answers against Level 4 WAGOLLs.',
          },
        ],
      },
    },
    misconceptions: [
      {
        misconception: 'Writing provenance paragraphs ("author motive / date reliability") inside AQA Paper 2B Question 1 Interpretation answers.',
        correction: 'Drill pupils that Q1 asks "How convincing is Interpretation A?" based ONLY on testing its historical claims against contextual facts—zero provenance evaluation.',
      },
      {
        misconception: 'Turning AQA Paper 2B Question 4 Historic Environment essays into descriptive site guidebooks without comparative causal debate.',
        correction: `Insist pupils weigh the stated factor first using physical site evidence alongside two competing factors to reach Level 4.`,
      },
    ],
    send_adaptation:
      'Project the 6-card Quick Story Sheet alongside the Single-Card Concept Stepper. Guide pupils through the open ruled Verso spine using Spotlight cues before extended Recto writing.',
    stretch_challenge: `Evaluate how individuals, Crown institutions, and wider economic/religious shocks interacted in: ${rawLesson.enquiry}`,
    source_context: sourceContextMap,
  };

  const dnItems = Array.isArray(rawLesson.do_now)
    ? rawLesson.do_now
    : rawLesson.do_now && Array.isArray(rawLesson.do_now.items)
      ? rawLesson.do_now.items
      : [];

  const outLesson = {
    id: canonicalLessonId,
    slug: `aqa_elizabethan_england_${canonicalLessonId}`,
    alias_ids: [`aqa_elizabethan_england_${canonicalLessonId}`, rawLesson.id],
    unitId: 'aqa_elizabethan_england',
    key_topic: KT_NAMES[partNum],
    key_topic_title: KT_NAMES[partNum].replace(/^Part\s*\d+\s*\(KT\d+\):\s*/i, ''),
    prefix: rawLesson.prefix,
    thematic_strand: rawLesson.thematic_strand,
    title: rawLesson.title,
    enquiry: rawLesson.enquiry,
    enquiryQuestion: rawLesson.enquiry,
    enquiry_question: rawLesson.enquiry,
    specification_anchor: rawLesson.specification_anchor,
    card_image: rawLesson.banner_image,
    card_position: 'center center',
    banner: {
      image: rawLesson.banner_image,
      caption: rawLesson.banner_caption,
    },
    banner_image: rawLesson.banner_image,
    hero_image: rawLesson.banner_image,
    learning_objective: rawLesson.learning_objective,
    learning_objectives: rawLesson.stages.map((st) => `${st.title}: ${st.question}`),
    narrative_blocks,
    workbook_stages,
    causal_domino_spine: {
      title: rawLesson.title,
      subtitle: rawLesson.enquiry,
      stages: spine_stages,
    },
    sources,
    vocab,
    vocab_cloze_text: rawLesson.vocab_cloze_text,
    do_now: {
      type: 'questions',
      is_baseline: idx === 0,
      derived_from_prev: idx > 0,
      items: dnItems.map((d, dIdx) => ({
        id: `aqa_elizabethan_england_l${lessonNum}_dn${dIdx + 1}`,
        ...d,
      })),
    },
    quiz,
    exam_practice: buildExamPracticeBlock(rawLesson, idx),
    teacher_notes,
    visual_story_sheet: {
      id: `aqa_elizabethan_england_vss_${rawLesson.num}`,
      unitId: 'aqa_elizabethan_england',
      lessonNum,
      lessonCode: rawLesson.prefix,
      ktBadge: `Part ${partNum}.${subNum} • ${rawLesson.prefix}`,
      topicLabel: rawLesson.topicLabel,
      datesBadge: rawLesson.datesBadge,
      title: rawLesson.title.replace(/^KT\s*\d+\.\d+:\s*/, ''),
      spokenTitle: `${rawLesson.title}. ${rawLesson.enquiry}`,
      enquiry: rawLesson.enquiry,
      bridges: rawLesson.bridges,
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: rawLesson.vocab.slice(0, 6).map((v) => ({ term: v.term, def: v.definition })),
      audioEnabled: false,
      webSpeechFallback: 'en-GB',
      htmlUrl: `/units/aqa_elizabethan_england/visual_sheets/lesson_${rawLesson.num}_visual_story.html`,
    },
    four_corners: rawLesson.four_corners,
  };

  if (rawLesson.aqa_historic_environment) {
    outLesson.aqa_historic_environment = rawLesson.aqa_historic_environment;
  }

  return outLesson;
}

function buildRightsSidecar(lessons) {
  const sourcesOut = [];
  const seen = new Set();

  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const m = PROVENANCE_BY_ASSET[assetPath];
    const isSvg = assetPath.endsWith('.svg');
    if (!m && !isSvg) {
      throw new Error(`Missing provenance entry for raster asset: ${assetPath}`);
    }
    const meta = m || {
      artifact_title: fallbackCaption || sourceId,
      date: '2026 Hub Cartography (Historical Periods c1568–1603)',
      ...DEFAULT_SVG_PROVENANCE,
    };
    const key = `${lessonNum}|${sourceId}|${assetPath}`;
    if (seen.has(key)) return;
    seen.add(key);
    sourcesOut.push({
      unit_id: 'aqa_elizabethan_england',
      lesson_num: lessonNum,
      lesson_title: lessonTitle,
      source_id: sourceId,
      image_path: assetPath,
      asset_path: assetPath,
      artifact_title: meta.artifact_title || fallbackCaption || sourceId,
      date: meta.date || 'Historical Era',
      creator: meta.creator || 'Archival Creator',
      repository: meta.repository || 'Wikimedia Commons / National Portrait Gallery',
      accession_id: meta.accession_id || path.basename(assetPath),
      rights_status: meta.rights_status || 'Public Domain / CC BY-SA 4.0 (Commercial Use Permitted)',
      commercial_use_permitted: true,
      source_url: meta.source_url || 'https://commons.wikimedia.org/',
    });
  };

  pushVisual(0, 'Unit Cover: Elizabethan England, c1568–1603', 'Unit Cover Plate', '/images/aqa_elizabethan_england/cover_unit_elizabethan.jpg', 'The Armada Portrait of Queen Elizabeth I');
  pushVisual(0, 'Historic Environment Studio Plate (2028): Kenilworth Castle Aerial', 'HE Studio Plate', '/images/aqa_elizabethan_england/he_2028_kenilworth_castle_aerial.jpg', 'Aerial view of Kenilworth Castle');
  pushVisual(0, 'Historic Environment Studio Plate (2029): Burghley’s Almshouses Historic View', 'HE Studio Plate', '/images/aqa_elizabethan_england/he_2029_burghleys_almshouses_historic.jpg', 'Lord Burghley’s Almshouses Stamford');

  for (const [, title, assetPath] of ATLAS_META) {
    pushVisual(0, title, 'd3-geo Era / Armada Cartography', assetPath, title);
  }

  KEY_INDIVIDUALS.forEach((ki) => {
    if (ki.image) pushVisual(0, `Key Individual Dossier: ${ki.name}`, `Dossier Portrait (${ki.name})`, ki.image, ki.name);
  });

  lessons.forEach((l, idx) => {
    const lNum = idx + 1;
    if (l.banner_image) pushVisual(lNum, l.title, 'Lesson Banner', l.banner_image, l.banner?.caption);
    l.narrative_blocks.forEach((b, bIdx) => {
      if (b.image) pushVisual(lNum, l.title, `Layer 2 Plate ${lNum}.${bIdx + 1}`, b.image, b.caption);
    });
    l.sources.forEach((s) => {
      if (s.image) pushVisual(lNum, l.title, `Layer 3 Source ${s.letter}`, s.image, s.caption);
    });
  });

  return {
    unit_id: 'aqa_elizabethan_england',
    unit_title: 'Elizabethan England, c1568–1603 (AQA GCSE 8145/2B/C)',
    compiled_date: '2026-12-02',
    commercial_clearance:
      '100% Commercial Use Permitted (Public Domain / CC0 / CC BY / CC BY-SA / OGL / Hub Original d3-geo Cartography — Zero AI Imagery)',
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function main() {
  const rawLessons = [...KT1_LESSONS, ...KT2_LESSONS, ...KT3_LESSONS, ...KT4_LESSONS];
  if (rawLessons.length !== 13) {
    throw new Error(`Expected 13 lessons (12 permanent + L13 Historic Environment Hub), got ${rawLessons.length}`);
  }

  const lessons = rawLessons.map((raw, idx) => buildLesson(raw, idx));

  // Verify zero intra-lesson image duplication (Layer 2 vs Layer 3)
  lessons.forEach((l, idx) => {
    const l2 = new Set(l.narrative_blocks.map((b) => b.image).filter(Boolean));
    l.sources.forEach((s) => {
      if (s.image && l2.has(s.image)) {
        throw new Error(`Intra-lesson duplicate image in L${idx + 1} Source ${s.letter}: ${s.image}`);
      }
    });
  });

  const unitObj = {
    id: 'aqa_elizabethan_england',
    title: 'Elizabethan England, c1568–1603',
    subtitle: 'AQA GCSE (9–1) Paper 2 Section B • British Depth Study (8145/2B/C)',
    enquiry: 'How successfully did Elizabeth I govern England, religion, society, and Spanish threats, 1568–1603?',
    enquiry_question: 'How successfully did Elizabeth I govern England, religion, society, and Spanish threats, 1568–1603?',
    period: 'c1568–1603',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • AQA Paper 2 Section B British Depth Study',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'AQA GCSE (9–1) History (8145/2B/C)',
    specification_file: 'aqa_8145_elizabethan_england.json',
    non_endorsement_notice:
      'AQA is a registered trademark of AQA Education. Independent commercial educational resource authored by The History Revision Hub — not endorsed by AQA.',
    desc: 'Explore Elizabeth I’s court, Burghley and Walsingham, Parliament, Essex’s 1601 rebellion, Hardwick Hall, Shakespeare’s Globe, the 1601 Poor Law, Drake and Raleigh, Catholics, Puritans, Mary Queen of Scots, the 1588 Armada, and 2027–2029 Historic Environment sites.',
    icon: 'fa-crown',
    color: '#6b1d2f',
    bg: 'linear-gradient(135deg, #2d0c18 0%, #6b1d2f 55%, #b45309 100%)',
    cover_image: '/images/aqa_elizabethan_england/cover_unit_elizabethan.jpg',
    cover_caption:
      'The Armada Portrait of Queen Elizabeth I (c. 1588, Woburn Abbey / Royal Museums Greenwich), projecting imperial crown authority after the defeat of Spain’s Armada (Public Domain).',
    homepage_background: '/images/aqa_elizabethan_england/cover_unit_elizabethan.jpg',
    thematic_strands: [
      { id: 'court_governance', label: 'Court, Patronage & Governance (1568–1603)', color: '#b45309' },
      { id: 'society_culture', label: 'Golden Age, Poverty & Expansion (1568–1603)', color: '#0369a1' },
      { id: 'religion_threats', label: 'Religion, Mary Stuart & Spain (1568–1588)', color: '#991b1b' },
      { id: 'historic_env', label: 'Historic Environment Q4 (2027 · 2028 · 2029)', color: '#047857' },
    ],
    lesson_reflection: {
      prompt: 'Across 1568–1603, was Elizabeth I’s survival achieved mainly through her own political skill, or through rivals’ mistakes and sheer good fortune?',
      criteria: [
        'Court Patronage, Progresses & Ministerial Balance (Burghley, Walsingham, Robert Cecil)',
        'Social Resilience & Reform (Great Rebuilding, Theatre, 1601 Poor Law)',
        'Foreign & Religious Containment (Recusancy, Whitgift, 1587 Execution & 1588 Armada)',
      ],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Part 1 (KT1): Elizabeth’s Court and Parliament, c1568–1603',
        subtitle: 'Court, Patronage, Ministers, Parliament, Marriage Dilemma & Essex’s 1601 Rebellion',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt2',
        title: 'Part 2 (KT2): Life in Elizabethan Times',
        subtitle: '‘Golden Age’, Gentry, Hardwick Hall, Shakespeare’s Globe, Poverty, 1601 Poor Law, Drake & Raleigh',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt3',
        title: 'Part 3 (KT3): Troubles at Home and Abroad',
        subtitle: 'Catholics, Jesuits, Grindal vs Whitgift Puritans, Mary Queen of Scots & the 1588 Spanish Armada',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
      {
        id: 'kt4',
        title: 'Part 4 (KT4): Historic Environment of Elizabethan England',
        subtitle: 'Interactive Site Studio & Q4 Essays (2027 Spanish Armada · 2028 Kenilworth Castle · 2029 Burghley’s Almshouses)',
        lesson_ids: ['lesson_13'],
      },
    ],
    textbooks: [
      { id: 'aqa_eliz_textbook', title: 'Master Classroom Textbook: Elizabethan England (28 Pages)', url: '/pdfs/aqa_elizabethan_england_textbook.pdf' },
    ],
    workbooks: [
      {
        id: 'aqa_eliz_wb',
        title: 'Complete Pupil Workbook: Elizabethan England, c1568–1603 (32 Pages)',
        url: '/pdfs/aqa_elizabethan_england_pupil_workbook.pdf',
        markscheme_url: '/pdfs/aqa_elizabethan_england_pupil_workbook_markscheme.pdf',
      },
      {
        id: 'aqa_eliz_he_2027',
        title: '2027 Historic Environment Site Pack: The Spanish Armada (8 Pages)',
        url: '/pdfs/aqa_elizabethan_england/aqa_elizabethan_england_he_2027_spanish_armada.pdf',
      },
      {
        id: 'aqa_eliz_he_2028',
        title: '2028 Historic Environment Site Pack: Kenilworth Castle (8 Pages)',
        url: '/pdfs/aqa_elizabethan_england/aqa_elizabethan_england_he_2028_kenilworth_castle.pdf',
      },
      {
        id: 'aqa_eliz_he_2029',
        title: '2029 Historic Environment Site Pack: Burghley’s Almshouses (8 Pages)',
        url: '/pdfs/aqa_elizabethan_england/aqa_elizabethan_england_he_2029_burghleys_almshouses.pdf',
      },
      {
        id: 'aqa_eliz_quick_story_pack',
        title: 'Saddle-Stitch Guided Quick Story Revision Pack',
        url: '/pdfs/aqa_elizabethan_england/aqa_elizabethan_england_Guided_Quick_Story_Pack.pdf',
      },
    ],
    mock_exams: [
      {
        id: 'aqa_eliz_mastery_full',
        title: 'Mastery Exam Pack (3 × Full 40-Mark AQA 8145/2B/C Mocks + Mark Schemes & Level 4 WAGOLLs)',
        url: '/pdfs/aqa_elizabethan_england_mastery_pack_FULL.pdf',
      },
      {
        id: 'aqa_eliz_mock_1',
        title: 'AQA Paper 2 Sec B (8145/2B/C) Mock Paper 1 — 2027 Spanish Armada Q4 (40 Marks)',
        url: '/pdfs/mocks/aqa_elizabethan_england/aqa_elizabethan_england_mock_1_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_elizabethan_england/aqa_elizabethan_england_mock_1_markscheme.pdf',
      },
      {
        id: 'aqa_eliz_mock_2',
        title: 'AQA Paper 2 Sec B (8145/2B/C) Mock Paper 2 — 2028 Kenilworth Castle Q4 (40 Marks)',
        url: '/pdfs/mocks/aqa_elizabethan_england/aqa_elizabethan_england_mock_2_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_elizabethan_england/aqa_elizabethan_england_mock_2_markscheme.pdf',
      },
      {
        id: 'aqa_eliz_mock_3',
        title: 'AQA Paper 2 Sec B (8145/2B/C) Mock Paper 3 — 2029 Burghley’s Almshouses Q4 (40 Marks)',
        url: '/pdfs/mocks/aqa_elizabethan_england/aqa_elizabethan_england_mock_3_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_elizabethan_england/aqa_elizabethan_england_mock_3_markscheme.pdf',
      },
    ],
    retrieval_companion_pdf: '/pdfs/aqa_elizabethan_england_retrieval_companion.pdf',
    teacher_guide_pdf: '/pdfs/aqa_elizabethan_england_scheme_of_work.pdf',
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonText = JSON.stringify(unitObj, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'aqa_elizabethan_england'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'units', 'aqa_elizabethan_england'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', 'aqa_elizabethan_england.json'), jsonText, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'aqa_elizabethan_england.json'), jsonText, 'utf8');

  const dataJs = `// Auto-generated from data/aqa_elizabethan_england.json — DO NOT EDIT MANUALLY\nconst unitData = ${jsonText};\nif (typeof window !== 'undefined') {\n  window.UNIT_DATA = unitData;\n}\nexport default unitData;\n`;
  fs.writeFileSync(path.join(ROOT, 'units', 'aqa_elizabethan_england', 'data.js'), dataJs, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'aqa_elizabethan_england', 'data.js'), dataJs, 'utf8');

  const rightsObj = buildRightsSidecar(lessons);
  fs.writeFileSync(
    path.join(ROOT, 'data', 'rights', 'aqa_elizabethan_england_rights.json'),
    JSON.stringify(rightsObj, null, 2) + '\n',
    'utf8',
  );

  const totalMcqs = lessons.reduce((acc, l) => acc + l.quiz.length, 0);
  const totalSources = lessons.reduce((acc, l) => acc + l.sources.length, 0);
  const totalExamQs = lessons.reduce(
    (acc, l) => acc + (Array.isArray(l.exam_practice) ? l.exam_practice.length : (l.exam_practice?.questions?.length || 0)),
    0,
  );
  console.log(`✅ Built aqa_elizabethan_england unit successfully!`);
  console.log(`   Lessons: ${lessons.length} | Stages: ${lessons.length * 5} | MCQs: ${totalMcqs} | Sources: ${totalSources} | Exam Qs: ${totalExamQs}`);
  console.log(`   Key Individuals: ${KEY_INDIVIDUALS.length} | Rights Sidecar Records: ${rightsObj.total_sources}`);
}

main();
