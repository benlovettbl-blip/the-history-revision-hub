/**
 * scripts/render_migrants_britain_textbooks.cjs
 *
 * Compiles the FIVE 12-Page Pure Narrative Classroom Textbooks for
 * Pearson Edexcel GCSE (9–1) History Paper 1 Option 13 (1HI0/13):
 * Migrants in Britain, c800–present and Notting Hill, c1948–c1970:
 *
 *  1. `public/pdfs/migrants_britain_textbook_medieval.pdf`      (12p — Lessons 1–4)
 *  2. `public/pdfs/migrants_britain_textbook_early_modern.pdf`  (12p — Lessons 5–8)
 *  3. `public/pdfs/migrants_britain_textbook_18th_19th.pdf`     (12p — Lessons 9–12)
 *  4. `public/pdfs/migrants_britain_textbook_modern.pdf`        (12p — Lessons 13–16)
 *  5. `public/pdfs/migrants_britain_textbook_notting_hill.pdf`  (12p — Lessons 17–20)
 *
 * Enforces:
 *  - 100% Verbatim Word-for-Word Sync with `data/migrants_britain.json` (20/20 blocks per Era booklet)
 *  - Zero source boxes, zero exam rubrics, zero `[1.1]` pills, zero maps on Page 3
 *  - Exact 12-page physical PDF gate via `pdf-parse` + `0px` vertical/horizontal overflow
 *  - Zero edits to shared Hub files (`TEXTBOOK_UNIT_REGISTRY` populated in memory)
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const { compileUnit } = require('./compile_master_textbook.cjs');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');

const ROOT = path.resolve(__dirname, '..');

function stripTags(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const ERA_CONFIGS = [
  {
    key: 'migrants_britain_medieval',
    editionId: 'medieval',
    lessonIndices: [0, 1, 2, 3],
    period: 'c800–c1500',
    seriesKicker: 'PEARSON EDEXCEL GCSE (9–1) · PAPER 1 OPTION 13 · KEY TOPIC 1',
    unitKicker: 'MIGRANTS IN BRITAIN · MEDIEVAL ENGLAND (c800–c1500)',
    coverTitle: 'Migration in Medieval England',
    coverSubtitle: 'Vikings, Normans, Jewish Financiers, Flemish Weavers, Lombards, Hanseatic Merchants & Jorvik',
    accent: '#92400e',
    accentDark: '#451a03',
    accentSoft: '#fef3c7',
    accentTint: '#fffbeb',
    secondary: '#b45309',
    heroImage: '/images/migrants_britain/l04_b1_york_coppergate_helmet.jpg',
    heroCaption:
      'Eighth-century Anglian Coppergate Helmet excavated amid waterlogged Viking-age craft tenements in York (Jorvik), York Castle Museum (CC BY-SA).',
    synopsis:
      'Explore why Viking armies, Norman conquerors, Jewish royal lenders, Low Countries weavers, Lombard bankers, and Hanseatic merchants came to medieval England—and how Jorvik, Danelaw, cloth-making, and the 1290 Expulsion reshaped the realm.',
    figures: [
      {
        name: 'Licoricia of Winchester',
        role: 'Anglo-Jewish Financier',
        detail: 'Built a major thirteenth-century lending business funding Henry III and Westminster Abbey (£2,591), illustrating Jewish economic importance and vulnerability as royal chattels.',
      },
      {
        name: 'Coppergate Artisans of Jorvik',
        role: 'Viking York Craftworkers',
        detail: 'Tenth-century Scandinavian and English metalworkers, comb-makers, and moneyers who turned Viking York into a thriving international trading hub of 10,000–15,000 people.',
      },
      {
        name: 'John Kempe & Flemish Weavers',
        role: 'Invited Cloth Masters',
        detail: 'Granted personal royal safe-conduct by Edward III in 1331 (followed by the 1337 statute), Low Countries weavers transformed England from a raw-wool exporter into Europe’s leading finished broadcloth producer.',
      },
      {
        name: 'Hanseatic Steelyard Merchants',
        role: 'German Trading Guild',
        detail: 'Self-governing Baltic and North Sea merchants at London’s walled Steelyard whose privileges were confirmed by Edward IV in the 1474 Treaty of Utrecht.',
      },
    ],
    milestones: [
      { date: '865–878', title: 'Viking Great Army & Treaty of Wedmore', desc: 'Danish armies shift from seasonal raids to farming across eastern England, fixing the Danelaw boundary with King Alfred.' },
      { date: '866–954', title: 'Scandinavian Jorvik (Viking York)', desc: 'York thrives as a walled North Sea craft and trading metropolis linking Ireland, Scandinavia, and Byzantium.' },
      { date: '1066–1070', title: 'Norman Conquest & Invite to Jewish Lenders', desc: 'William I replaces the Anglo-Saxon elite with French barons and invites Rouen Jewish financiers to supply royal silver.' },
      { date: '1190', title: 'Clifford’s Tower Massacre at York', desc: 'Anti-Jewish riots fueled by Crusade preaching and baronial debts destroy York’s Jewish community inside the royal castle.' },
      { date: '1275 & 1290', title: 'Statute of Jewry & Edict of Expulsion', desc: 'Exhausted by royal tallages and replaced by Italian Lombard bankers, England’s Jews are expelled by Edward I in 1290.' },
      { date: '1337', title: 'Edward III’s Invitation to Flemish Weavers', desc: 'John Kempe and Low Countries weavers receive royal protection to turn English raw wool into finished broadcloth.' },
      { date: '1381 & 1440', title: 'Peasants’ Revolt Killings & Alien Subsidies', desc: 'Guild rivalry sparks attacks on Flemings in London (1381) while Parliament taxes resident ‘aliens’ alongside denization letters.' },
      { date: '1474', title: 'Treaty of Utrecht & London Steelyard', desc: 'German Hanseatic merchants secure walled self-governing trading privileges at Thames-side Steelyard.' },
    ],
  },
  {
    key: 'migrants_britain_early_modern',
    editionId: 'early_modern',
    lessonIndices: [4, 5, 6, 7],
    period: 'c1500–c1700',
    seriesKicker: 'PEARSON EDEXCEL GCSE (9–1) · PAPER 1 OPTION 13 · KEY TOPIC 2',
    unitKicker: 'MIGRANTS IN BRITAIN · EARLY MODERN ENGLAND (c1500–c1700)',
    coverTitle: 'Migration in Early Modern England',
    coverSubtitle: 'Protestant Refugees, Free Black Tudors, Gypsies, 1656 Readmission, Sandwich, Canterbury & Huguenots',
    accent: '#6d28d9',
    accentDark: '#3b0764',
    accentSoft: '#ede9fe',
    accentTint: '#f5f3ff',
    secondary: '#7c3aed',
    heroImage: '/images/migrants_britain/ki_john_blanke_tournament_roll.jpg',
    heroCaption:
      'Salaried royal court trumpeter John Blanke on horseback in the 1511 Westminster Tournament Roll, College of Arms, London (Public Domain).',
    synopsis:
      'Trace how England’s Reformation turned southern ports into havens for Flemish, Walloon, and French Huguenot craftsfolk—alongside free Black Tudors, persecuted Gypsies, Cromwell’s 1656 Jewish readmission, and global trading companies.',
    figures: [
      {
        name: 'John Blanke',
        role: 'Royal Court Trumpeter',
        detail: 'Salaried court musician depicted on the 1511 Westminster Tournament Roll who petitioned Henry VIII in 1509–10 to double his wages to 16d daily—proving free Tudor status.',
      },
      {
        name: 'Sandwich & Canterbury ‘Strangers’',
        role: 'Flemish & Walloon Weavers',
        detail: 'Invited by Elizabeth I’s 1561 Letters Patent, Protestant refugees revived Sandwich and Canterbury through lightweight ‘new draperies’, silk looms, and market gardening.',
      },
      {
        name: 'Sir Cornelius Vermuyden',
        role: 'Dutch Fenland Engineer',
        detail: 'Commissioned by Charles I from 1626 with Dutch and Walloon workers to drain Hatfield Chase and the Great Fen into arable land despite local ‘Fen Tiger’ resistance.',
      },
      {
        name: 'Huguenot Silk Weavers & Financiers',
        role: 'French Calvinist Refugees',
        detail: 'Around 40,000–50,000 refugees after 1685 who transformed Spitalfields silk, banknote paper (Portal), and early Bank of England leadership (Sir James Houblon).',
      },
    ],
    milestones: [
      { date: '1507–1512', title: 'John Blanke & Free Black Tudors', desc: 'Royal trumpeter John Blanke, diver Jacques Francis, and silk-weaver Reasonable Blackman live and work as free Tudor subjects.' },
      { date: '1517 & 1550', title: 'Evil May Day vs First Stranger Churches', desc: 'After 1517 apprentice riots against foreign artisans, Edward VI’s 1550 charter grants Dutch and French Protestant Stranger churches.' },
      { date: '1530–1562', title: 'Tudor Egyptians Acts Target Gypsies', desc: 'Harsh anti-vagrancy statutes criminalise nomadic Romani (‘Egyptians’) travelling across rural English parishes.' },
      { date: '1561 & 1575', title: 'Flemish & Walloon Boom in Sandwich & Canterbury', desc: 'Invited by Letters Patent, Stranger weavers revive Sandwich’s silted port with ‘new draperies’ and Canterbury’s silk looms.' },
      { date: '1600 & 1660', title: 'East India & Royal African Companies', desc: 'Chartered trading monopolies bring early South Asian servants/sailors while entangling Stuart ports in Atlantic slavery.' },
      { date: '1626–1650s', title: 'Cornelius Vermuyden Drains the Fens', desc: 'Dutch hydraulic engineers and Protestant drainage workers reclaim tens of thousands of marshland acres despite Fenlander protests.' },
      { date: '1655–1656', title: 'Menasseh ben Israel & Jewish Readmission', desc: 'Rabbi Menasseh ben Israel petitions Oliver Cromwell, securing informal readmission, Creechurch Lane synagogue, and burial rights.' },
      { date: '1685–1700', title: 'Fontainebleau & 40,000–50,000 Huguenots', desc: 'Louis XIV’s revocation brings French Calvinist silk weavers to Spitalfields, papermaker Portal, and Bank of England governor Houblon.' },
    ],
  },
  {
    key: 'migrants_britain_18th_19th',
    editionId: '18th_19th',
    lessonIndices: [8, 9, 10, 11],
    period: 'c1700–c1900',
    seriesKicker: 'PEARSON EDEXCEL GCSE (9–1) · PAPER 1 OPTION 13 · KEY TOPIC 3',
    unitKicker: 'MIGRANTS IN BRITAIN · INDUSTRIAL & IMPERIAL BRITAIN (c1700–c1900)',
    coverTitle: 'Migration in 18th- & 19th-Century Britain',
    coverSubtitle: 'Industrialisation, Abolitionists, Lascars & Ayahs, Victorian Liverpool & the Jewish East End',
    accent: '#0369a1',
    accentDark: '#0c4a6e',
    accentSoft: '#e0f2fe',
    accentTint: '#f0f9ff',
    secondary: '#0284c7',
    heroImage: '/images/migrants_britain/q09_irish_emigrants_liverpool_iln.jpg',
    heroCaption:
      'Victorian Illustrated London News engraving of Irish emigrants crowding quayside steamships during the era of famine and global imperial migration (Public Domain).',
    synopsis:
      'Investigate how factories, railways, Irish famine, Tsarist pogroms, and British Empire shipping brought unprecedented migration to Victorian cities—spotlighting Black abolitionists, lascars and ayahs, Liverpool, and London’s Jewish East End.',
    figures: [
      {
        name: 'Olaudah Equiano & Ignatius Sancho',
        role: 'Black Abolitionist Writers',
        detail: 'Pioneering Black British writers whose published Westminster letters (Sancho, d. 1780) and 1789 Narrative & Sons of Africa campaigning (Equiano) dismantled pro-slavery myths ahead of the 1807 Abolition Act.',
      },
      {
        name: 'Mary Seacole',
        role: 'Crimean Nurse & Author',
        detail: 'Jamaican-Scottish ‘doctress’ who self-funded the British Hotel near Balaclava in 1855 to nurse wounded soldiers and published her bestselling autobiography in 1857.',
      },
      {
        name: 'South Asian Ayahs & Lascars',
        role: 'Imperial Maritime Workers',
        detail: 'Thousands of Indian nannies and merchant steamship seamen who crewed Empire trade routes and built communities around Limehouse and the Hackney Ayahs’ Home.',
      },
      {
        name: 'Israel Zangwill & East End Tailors',
        role: 'Anglo-Jewish Community',
        detail: 'Chronicled Whitechapel and Spitalfields where 120,000+ Eastern European Jewish refugees built ready-made tailoring workshops, the Jewish Free School, and mutual aid.',
      },
    ],
    milestones: [
      { date: '1772–1807', title: 'Somerset Case, Sancho & Equiano', desc: 'Black writers Ignatius Sancho and Olaudah Equiano campaign alongside abolitionists to outlaw the British slave trade in 1807.' },
      { date: '1826–1905', title: 'Open Victorian Borders & Political Exiles', desc: 'After Napoleonic Aliens Acts lapse, Britain enforces zero peacetime border controls, sheltering Karl Marx and Giuseppe Mazzini.' },
      { date: '1845–1852', title: 'Irish Great Famine & Liverpool Docks', desc: 'Potato blight drives over a million Irish migrants across the Irish Sea; navvies and dockers build Britain’s canals, railways, and ports.' },
      { date: '1850s–1890s', title: 'Lascars, Ayahs & Chinese Sailors', desc: 'Suez steam routes bring South Asian lascar crews (Strangers’ Home, Limehouse), Indian ayahs (Hackney Home), and Liverpool’s Pitt Street Chinatown.' },
      { date: '1854–1858', title: 'Mary Seacole & Jewish Parliamentary Relief', desc: 'Jamaican-Scottish nurse Mary Seacole runs the British Hotel in Crimea (1855) while Lionel de Rothschild enters Parliament in 1858.' },
      { date: '1860s–1890s', title: 'German & Italian Urban Communities', desc: 'German scientists, bakers, and clerks enrich northern cities while Italian street musicians, Mosaic craftsmen, and ice-cream sellers build Clerkenwell.' },
      { date: '1881–1905', title: 'Tsarist Pogroms & the Jewish East End', desc: 'Over 120,000 Russian and Polish Jews settle in Spitalfields and Whitechapel, transforming ready-made tailoring alongside Rothschild Buildings and the Jewish Free School.' },
      { date: '1901–1902', title: 'BBL Anti-Alien Agitation in Stepney', desc: 'Housing pressure and sweatshop myths fuel the British Brothers’ League, pressuring Parliament toward the 1905 Aliens Act.' },
    ],
  },
  {
    key: 'migrants_britain_modern',
    editionId: 'modern',
    lessonIndices: [12, 13, 14, 15],
    period: 'c1900–present',
    seriesKicker: 'PEARSON EDEXCEL GCSE (9–1) · PAPER 1 OPTION 13 · KEY TOPIC 4',
    unitKicker: 'MIGRANTS IN BRITAIN · MODERN BRITAIN (c1900–present)',
    coverTitle: 'Migration in Modern Britain',
    coverSubtitle: '1905 Aliens Act, World Wars, Windrush & NHS, Race Relations Acts, 1963 Bristol & Leicester',
    accent: '#0f766e',
    accentDark: '#134e4a',
    accentSoft: '#ccfbf1',
    accentTint: '#f0fdfa',
    secondary: '#0d9488',
    heroImage: '/images/migrants_britain/unit_cover_hmt_empire_windrush.jpg',
    heroCaption:
      'HMT Empire Windrush bringing Caribbean Citizens of the UK and Colonies to Tilbury Docks in June 1948 (Royal Navy official photograph, Public Domain).',
    synopsis:
      'Examine how two World Wars, decolonisation, statutory border laws, equal-rights legislation, and European free movement transformed modern Britain—through Windrush, the NHS, the 1963 Bristol Bus Boycott, and Asian Leicester.',
    figures: [
      {
        name: 'Windrush & Overseas NHS Staff',
        role: 'Post-1948 Rebuilders',
        detail: 'Caribbean and South Asian citizens recruited after the 1948 British Nationality Act who staffed NHS hospitals, municipal buses, and post-war British industry.',
      },
      {
        name: 'Paul Stephenson & Roy Hackett',
        role: '1963 Bristol Bus Boycott',
        detail: 'Organised four months of peaceful consumer boycotts with Owen Henry and Guy Bailey, forcing Bristol Omnibus Company to scrap its colour bar on 28 August 1963.',
      },
      {
        name: 'Jayaben Desai',
        role: 'Grunwick Strike Leader',
        detail: 'East African Asian worker who led the 1976–78 Grunwick film-processing strike in Willesden, uniting trade unions behind migrant women’s workplace dignity.',
      },
      {
        name: 'Ugandan Asian Families in Leicester',
        role: 'Golden Mile Entrepreneurs',
        detail: 'Expelled by Idi Amin in 1972, East African Asian families revived derelict hosiery mills and turned Leicester’s Belgrave Road into the thriving ‘Golden Mile’.',
      },
    ],
    milestones: [
      { date: '1905 & 1914', title: 'Aliens Act & Wartime Internment/Refugees', desc: 'Britain ends Victorian open borders in 1905; WWI brings 250,000 Belgian refugees alongside internment of German civilians and 1919 port riots.' },
      { date: '1936–1947', title: 'Cable Street, Kindertransport & Polish Resettlement', desc: 'East Enders block Mosley’s BUF (1936); Britain rescues ~10,000 Jewish children (1938–39) and settles ~150,000 Polish troops under the 1947 Act.' },
      { date: '1948', title: 'British Nationality Act, Windrush & the NHS', desc: 'Equal CUKC citizenship coincides with HMT Empire Windrush (22 June 1948) and active Caribbean/South Asian recruitment for the new NHS and transport.' },
      { date: '1962–1971', title: 'Commonwealth Immigrants Acts Tighten Entry', desc: 'Voucher caps (1962), ancestral ‘patrial’ rules against Kenyan Asians (1968), and the 1971 Immigration Act end automatic Commonwealth settlement.' },
      { date: 'APR–AUG 1963', title: 'The Bristol Bus Boycott Defeats Colour Bar', desc: 'Roy Hackett, Owen Henry, Audley Evans, Guy Bailey, and Paul Stephenson lead a four-month boycott forcing Bristol Omnibus Company to hire Black crews.' },
      { date: '1965–1976', title: 'Race Relations Acts Outlaw Discrimination', desc: 'Parliament bans racial discrimination in public places (1965), housing and employment (1968), and indirect discrimination via the CRE (1976).' },
      { date: 'AUG–NOV 1972', title: 'Ugandan Asian Expulsion & Leicester’s Golden Mile', desc: 'Despite Leicester Council’s press warning advert, East African Asian families revive derelict hosiery mills and Belgrave Road commerce.' },
      { date: '1973–2020', title: 'EEC/EU Free Movement, 2004 A8 Wave & Brexit', desc: 'Accession of eight Eastern European states in 2004 brings Polish and Baltic workers across towns and farms before the 2016 Brexit vote ends free movement.' },
    ],
  },
  {
    key: 'migrants_britain_notting_hill',
    editionId: 'notting_hill',
    lessonIndices: [16, 17, 18, 19],
    period: 'c1948–c1970',
    seriesKicker: 'PEARSON EDEXCEL GCSE (9–1) · PAPER 1 OPTION 13 · HISTORIC ENVIRONMENT',
    unitKicker: 'HISTORIC ENVIRONMENT · NOTTING HILL (c1948–c1970)',
    coverTitle: 'Notting Hill, c1948–c1970',
    coverSubtitle: 'HMOs & Rachman, Portobello & All Saints Rd, 1958 Riots, Kelso Cochrane, Carnival & Mangrove Nine',
    accent: '#b91c1c',
    accentDark: '#450a0a',
    accentSoft: '#fee2e2',
    accentTint: '#fef2f2',
    secondary: '#dc2626',
    heroImage: '/images/migrants_britain/l17_banner_portobello_road_market_notting_hill.jpg',
    heroCaption:
      'Portobello Road street market in North Kensington—everyday crossroads of post-war Caribbean, Irish, and European working-class life in Notting Hill.',
    synopsis:
      'Step inside West London’s Notting Hill between 1948 and 1970: overcrowded HMOs and Peter Rachman, Caribbean self-help and All Saints Road culture, the 1958 riots and Kelso Cochrane’s murder, Claudia Jones’s Carnival, and the Mangrove Nine.',
    figures: [
      {
        name: 'Reverend Bruce Kenrick',
        role: 'NHHT Founder (1963)',
        detail: 'Minister who founded the Notting Hill Housing Trust in 1963 to buy decaying Rachman-style HMOs and convert them into clean, fair-rent flats for ~1,000 people.',
      },
      {
        name: 'Claudia Jones',
        role: 'Gazette & 1959 Carnival',
        detail: 'Trinidad-born activist who founded the West Indian Gazette (1958) and staged the televised 1959 St Pancras Caribbean Carnival in defiance of the 1958 riots.',
      },
      {
        name: 'Kelso Cochrane (1926–1959)',
        role: 'Community Turning Point',
        detail: 'Antiguan carpenter whose unsolved May 1959 racist murder brought 1,200 Black and white mourners onto Ladbroke Grove and united anti-racist campaigning.',
      },
      {
        name: 'Frank Crichlow & Mangrove Nine',
        role: 'All Saints Rd & 1971 Trial',
        detail: 'Defended No. 8 All Saints Road against 12 empty police raids; Howe and Jones-LeCointe won Old Bailey riot acquittals in Dec 1971 and exposed police racial hatred.',
      },
    ],
    milestones: [
      { date: '1948–1957', title: 'Caribbean Arrival & Subdivided W11 HMOs', desc: 'Shut out by ‘No Coloureds’ signs and 5-year council rules, Caribbean workers rent single furnished rooms in decaying Colville and Golborne houses.' },
      { date: '1957–1963', title: 'Rent Act Loophole, Rachman & NHHT', desc: 'Peter Rachman exploits 1957 decontrol to intimidate sitting tenants and overcharge Black families until Bruce Kenrick founds NHHT in 1963.' },
      { date: '1950s–1960s', title: 'Portobello Road, ‘Pardner’ Pools & Shebeens', desc: 'Rotating Caribbean ‘pardner’ (sou-sou) savings fund deposits while calypso/ska sound systems, barber shops, and shebeens flourish.' },
      { date: 'AUG–SEPT 1958', title: 'Notting Hill Racial Riots & Justice Salmon', desc: 'White ‘Teddy Boy’ mobs attack Black homes around Bramley Road and Blenheim Crescent; Black residents organise defence and Salmon jails 9 white youths.' },
      { date: 'MAY 1959', title: 'Murder of Kelso Cochrane & Mosley’s Defeat', desc: 'Antiguan carpenter Kelso Cochrane’s unsolved murder unites 1,200 mourners along Ladbroke Grove, while voters reject Oswald Mosley’s 1959 campaign.' },
      { date: 'JAN 1959 & 1966', title: 'Claudia Jones’s Carnival & Notting Hill Fayre', desc: 'Claudia Jones stages the televised St Pancras Caribbean Carnival (1959); Rhaune Laslett and Russell Henderson take street carnival onto W11 roads (1966).' },
      { date: '1968–AUG 1970', title: 'Frank Crichlow’s Mangrove & Protest March', desc: 'Repeated police raids on No. 8 All Saints Road spark the 9 August 1970 Action Committee march of 150 demonstrators to Notting Hill police stations.' },
      { date: 'OCT–DEC 1971', title: 'The Mangrove Nine Old Bailey Trial', desc: 'Darcus Howe and Altheia Jones-LeCointe represent themselves across 55 days, winning acquittal on riot charges and judicial recognition of police racial hatred.' },
    ],
  },
];

function registerBookletsInMemory(unitData) {
  const glossaryPath = path.join(ROOT, 'data', 'glossary', 'migrants_britain.json');
  const glossaryList = fs.existsSync(glossaryPath)
    ? JSON.parse(fs.readFileSync(glossaryPath, 'utf8')).terms || []
    : [];

  for (const ec of ERA_CONFIGS) {
    const terms = [];
    const seen = new Set();
    for (const li of ec.lessonIndices) {
      const l = unitData.lessons[li];
      for (const v of l.vocab || []) {
        const w = v.word || v.term;
        if (w && !seen.has(w.toLowerCase()) && terms.length < 10) {
          seen.add(w.toLowerCase());
          terms.push({ term: w, def: stripTags(v.definition || v.def || '') });
        }
      }
    }
    for (const g of glossaryList) {
      const w = g.term || g.word;
      if (w && !seen.has(w.toLowerCase()) && terms.length < 10) {
        seen.add(w.toLowerCase());
        terms.push({ term: w, def: stripTags(g.definition || g.def || '') });
      }
    }

    const figures = ec.figures;

    TEXTBOOK_UNIT_REGISTRY[ec.key] = {
      key: ec.key,
      unitId: 'migrants_britain',
      editionId: ec.editionId,
      template: '12p_4spreads',
      lessonIndices: ec.lessonIndices,
      htmlNames: [`textbook_${ec.editionId}_PUBLISHER.html`, `textbook_${ec.editionId}.html`],
      pdfName: `migrants_britain_textbook_${ec.editionId}.pdf`,
      seriesKicker: ec.seriesKicker,
      unitKicker: ec.unitKicker,
      coverTitle: ec.coverTitle,
      coverSubtitle: ec.coverSubtitle,
      period: ec.period,
      accent: ec.accent,
      accentDark: ec.accentDark,
      accentSoft: ec.accentSoft,
      accentTint: ec.accentTint,
      secondary: ec.secondary,
      heroImage: ec.heroImage,
      heroLayout: 'wide',
      heroFit: 'contain',
      heroBg: '#0f172a',
      heroCaption: ec.heroCaption,
      synopsis: ec.synopsis,
      driveTargets: [],
      desktopSandboxName: null,
      milestonesHeading: `Eight Defining Turning Points (${ec.period})`,
      milestonesSub: ec.coverSubtitle,
      milestones: ec.milestones,
      referencePage: {
        kicker: `SPECIFICATION DOSSIER · KEY INDIVIDUALS & CORE TERMINOLOGY (${ec.period})`,
        heading: `Key Figures, Communities & Core Concepts (${ec.period})`,
        figures,
        terms,
      },
    };
  }
}

async function main() {
  console.log('======================================================================');
  console.log('📘 COMPILING 5 x 12-PAGE CLASSROOM TEXTBOOKS: MIGRANTS IN BRITAIN (1HI0/13)');
  console.log('======================================================================');

  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'migrants_britain.json'), 'utf8'));
  registerBookletsInMemory(unitData);

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files'],
  });

  try {
    for (const ec of ERA_CONFIGS) {
      await compileUnit(ec.key, browser);
      const qaDir = path.join(__dirname, 'qa_screenshots', `${ec.key}_textbook`);
      if (fs.existsSync(qaDir)) {
        fs.rmSync(qaDir, { recursive: true, force: true });
      }
    }

    // Mirror medieval textbook HTML as default textbook.html for the Digital Textbook Reader
    const pubMedieval = path.join(ROOT, 'public', 'units', 'migrants_britain', 'textbook_medieval.html');
    const srcMedieval = path.join(ROOT, 'units', 'migrants_britain', 'textbook_medieval.html');
    if (fs.existsSync(pubMedieval)) {
      fs.copyFileSync(pubMedieval, path.join(ROOT, 'public', 'units', 'migrants_britain', 'textbook.html'));
    }
    if (fs.existsSync(srcMedieval)) {
      fs.copyFileSync(srcMedieval, path.join(ROOT, 'units', 'migrants_britain', 'textbook.html'));
    }
  } finally {
    await browser.close();
  }

  console.log('\n🎉 ALL 5 x 12-PAGE MIGRANTS IN BRITAIN CLASSROOM TEXTBOOKS COMPILED & VERIFIED!');
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Textbook compile failed:', err);
    process.exit(1);
  });
}

module.exports = { ERA_CONFIGS, registerBookletsInMemory };
