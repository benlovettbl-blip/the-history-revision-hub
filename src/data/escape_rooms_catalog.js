/**
 * Canonical Registry of Official History Escape Rooms, Crisis Simulations & KS2 Archaeology Labs
 * Pure ES module (zero DOM/browser globals) shared by:
 *  - vite.config.js (build-time static SEO pages + OpenGraph covers + sitemap.xml)
 *  - src/data/seo_routes.js (clean URL resolution)
 *  - src/escape_rooms_gallery.js (branded Front-Cover Gallery + 1-click Share Links)
 *  - src/arcade_zone.js (unit-matched mission bridge + active game Share button)
 */

export const ESCAPE_ROOMS_GALLERY_SEO = {
  slug: 'escape-rooms',
  aliases: ['escape-room', 'missions', 'history-escape-rooms', 'escape_rooms'],
  heading: 'History Escape Rooms & Archival Labs',
  seoTitle: 'Free History Escape Rooms | GCSE, KS3 & KS2 | HistoryStep',
  metaDescription:
    'Play free online History Escape Rooms and archival labs for GCSE, KS3 & KS2. Crack real historical sources, ciphers & maps with zero login required.',
  ogImage: '/images/eee/kt1/mary_escaping_lochleven_shirreff.jpg',
  priority: '0.92',
};

export const ALL_ESCAPE_ROOMS_CATALOG = [
  // ── 4 OFFICIAL HISTORY ESCAPE ROOMS ──────────────────────────────────────────
  {
    id: 'elizabeth_mary_escape',
    published: true,
    slug: 'cipher-of-fotheringhay-elizabethan-england',
    aliases: ['fotheringhay', 'mary-queen-of-scots', 'babington-cipher', 'elizabethan-escape-room'],
    emoji: '👑',
    title: 'The Cipher of Fotheringhay: Investigating Mary, Queen of Scots',
    shortTitle: 'The Cipher of Fotheringhay',
    subtitle: 'Elizabeth I, Walsingham & The 1586 Babington Cipher',
    era: '1568–1587',
    playtime: '15–20 mins',
    category: 'escape',
    categoryLabel: 'History Escape Room',
    badge: 'OFFICIAL ESCAPE ROOM',
    accent: '#dc2626',
    keyStages: ['GCSE', 'KS3'],
    isKs2Safe: false,
    defaultUnitId: 'eee',
    featuredUnits: ['eee', 'aqa_elizabethan_england', 'monarchy_religion_power'],
    boardTags: ['Edexcel GCSE Elizabeth', 'AQA GCSE Elizabeth', 'KS3 Tudors'],
    curriculumFocus:
      'Lochleven Castle, Northern Earls, Ridolfi, Throckmorton & Babington Plot beer-barrel cipher',
    desc: 'Investigate authentic Tudor archives as a Privy Council Archival Investigator across 4 evidence files—from Lochleven Castle and Saxton’s 1579 map to the real 1586 Babington cipher—before auditing Walsingham’s trap at Fotheringhay.',
    coverImage: '/images/eee/kt1/mary_escaping_lochleven_shirreff.jpg',
    coverPosition: 'center 22%',
    coverAlt: 'Oil painting of Mary, Queen of Scots escaping Lochleven Castle by torchlight',
    seoTitle: 'Elizabethan England Escape Room (GCSE & KS3) | HistoryStep',
    metaDescription:
      'Free Elizabethan England History Escape Room for Edexcel & AQA GCSE and KS3 Tudors. Crack the 1586 Babington Plot cipher & Walsingham spy traps.',
    keywords: [
      'elizabethan england escape room',
      'mary queen of scots classroom game',
      'babington plot cipher game',
      'edexcel gcse early elizabethan england game',
      'aqa gcse elizabethan england revision game',
      'ks3 tudors escape room',
      'francis walsingham game',
    ],
  },
  {
    id: 'domesday_stubitone',
    published: true,
    slug: 'domesday-audit-1086-norman-conquest',
    aliases: ['domesday', 'domesday-book', '1086-escape-room', 'norman-conquest-escape'],
    emoji: '🔐',
    title: 'Escape the 1086 Domesday Audit',
    shortTitle: '1086 Domesday Audit',
    subtitle: 'Norman Conquest, Royal Charter Desk & Reeve Odo’s Tax Vault',
    era: '1066–1086',
    playtime: '15 mins',
    category: 'escape',
    categoryLabel: 'History Escape Room',
    badge: 'OFFICIAL ESCAPE ROOM',
    accent: '#f59e0b',
    keyStages: ['KS3', 'GCSE'],
    isKs2Safe: false,
    defaultUnitId: 'medieval_england',
    featuredUnits: ['medieval_england', 'anglo_saxon_norman'],
    boardTags: ['KS3 Medieval England', 'Edexcel GCSE Anglo-Saxon & Norman'],
    curriculumFocus:
      'Norman Feudal System, 1086 Royal Charter authentication, 1066 land dispossession & Great Domesday Book Folio 46v',
    desc: 'Investigate Norman Hampshire as a Winchester Exchequer Archivist: authenticate a 1086 Royal Writ, crack Reeve Odo’s 3-dial tax vault, map the 1066 land dispossession across the Solent, and decode authentic Folio 46v Latin.',
    coverImage: '/images/medieval_england/portchester_castle_keep.jpg',
    coverPosition: 'center 28%',
    coverAlt: 'Norman stone keep and fortified curtain wall in southern England',
    seoTitle: '1086 Domesday Book Escape Room (KS3 & GCSE) | HistoryStep',
    metaDescription:
      'Free 1086 Domesday Book & Norman Conquest History Escape Room for KS3 & GCSE. Authenticate the 1086 Royal Writ, crack the tax vault & decode Latin.',
    keywords: [
      'domesday book escape room',
      'norman conquest classroom game',
      '1066 history escape room',
      'ks3 medieval england game',
      'edexcel gcse anglo saxon norman england game',
      'feudal system revision game',
    ],
  },
  {
    id: 'american_west_gold_rush',
    published: true,
    slug: 'frontier-chronicle-american-west-1849-1890',
    aliases: ['american-west-escape', 'frontier-chronicle', 'gold-rush-game'],
    emoji: '⛏️',
    title: 'The Frontier Chronicle: Gold, Sod & the Plains',
    shortTitle: 'The Frontier Chronicle',
    subtitle: 'Overland Trail, Homestead Act & Plains Archival Desk',
    era: '1849–1890',
    playtime: '15–20 mins',
    category: 'escape',
    categoryLabel: 'History Escape Room',
    badge: 'OFFICIAL ESCAPE ROOM',
    accent: '#d97706',
    keyStages: ['GCSE'],
    isKs2Safe: false,
    isSensitive: true,
    defaultUnitId: 'american_west',
    featuredUnits: ['american_west'],
    boardTags: ['Edexcel GCSE American West'],
    curriculumFocus:
      'Oregon Trail wagon logistics, 1862 Homestead Act, Black Hills (Pahá Sápa) dominoes & 1890 Frontier Closure',
    desc: 'Travel across the American West as a frontier newspaper reporter: guide a covered wagon across three trail legs, build a 160-acre Plains homestead, trace the Black Hills crisis, and stamp the 1890 front page.',
    coverImage: '/images/american_west/unit_cover_promontory_1869.jpg',
    coverPosition: 'center 35%',
    coverAlt: '1869 Promontory Summit photograph celebrating the completion of the Transcontinental Railroad',
    seoTitle: 'American West Escape Room (Edexcel GCSE) | HistoryStep',
    metaDescription:
      'Free American West History Escape Room for Edexcel GCSE (1835–1895): Oregon Trail, Homestead Act, railroads, Plains Wars & Black Hills crisis.',
    keywords: [
      'american west escape room',
      'edexcel gcse american west game',
      'oregon trail gcse history game',
      'homestead act classroom game',
      'plains indians gcse revision game',
      'frontier chronicle history game',
    ],
  },
  {
    id: 'ww2_homefront',
    published: true,
    slug: 'home-front-escape-ww2-1939-1945',
    aliases: ['home-front', 'ww2-escape-room', 'bletchley-park-game', 'blitz-escape'],
    emoji: '🔐',
    title: 'The Home Front Escape: Platform Four to Bletchley Park',
    shortTitle: 'The Home Front Escape',
    subtitle: '4 Wartime Locks Using Imperial War Museums Archives',
    era: '1939–1945',
    playtime: '15 mins',
    category: 'escape',
    categoryLabel: 'History Escape Room',
    badge: 'OFFICIAL ESCAPE ROOM',
    accent: '#d97706',
    keyStages: ['KS2', 'KS3'],
    isKs2Safe: true,
    isSensitive: true,
    defaultUnitId: 'ks2_ww2',
    featuredUnits: ['ks2_ww2'],
    boardTags: ['KS2 World War II', 'The Blitz, Rationing & Bletchley Park'],
    curriculumFocus:
      '1939 Evacuation suitcase, Anderson Blitz shelter inspection, 1941 Ration Vault & Bletchley Park Enigma rotors',
    desc: 'Crack 4 authentic wartime locks using real Imperial War Museums archives: pack a 1939 evacuee suitcase, pass the Blitz shelter check, unlock the 1941 Ration Vault, and crack Bletchley Park Enigma rotors.',
    coverImage: '/images/upgraded/ks2-ww2/l06_banner_london_blitz_thames_7sep1940.jpg',
    coverPosition: 'center 42%',
    coverAlt: 'Smoke rising over Tower Bridge and the River Thames during the London Blitz, 7 September 1940',
    seoTitle: 'WW2 Home Front Escape Room (KS2 & KS3) | HistoryStep',
    metaDescription:
      'Free World War II Home Front Escape Room for KS2 & KS3 History. Pack a 1939 evacuee suitcase, pass the Blitz check & crack Bletchley Park Enigma.',
    keywords: [
      'ww2 home front escape room',
      'ks2 world war 2 game',
      'blitz evacuation classroom game',
      'bletchley park enigma kids game',
      'rationing history escape room',
      'primary history ww2 interactive game',
    ],
  },

  // ── 3 ARCHIVAL CRISIS & FIELDWORK SIMULATIONS ────────────────────────────────
  {
    id: 'quacks',
    published: true,
    slug: 'quacks-and-cures-medicine-through-time',
    aliases: ['quacks-and-cures', 'medicine-through-time-game', 'health-and-the-people-game', 'medicine-escape'],
    emoji: '🩺',
    title: 'Quacks & Cures: 800 Years on Call',
    shortTitle: 'Quacks & Cures',
    subtitle: '6 Non-Mathematical Investigations • c.1250 to 1948',
    era: 'c.1250–Present',
    playtime: '12–18 mins',
    category: 'escape',
    categoryLabel: 'GCSE Escape Room',
    badge: 'GCSE ESCAPE ROOM',
    accent: '#10b981',
    keyStages: ['GCSE', 'KS3'],
    isKs2Safe: false,
    defaultUnitId: 'edexcel_medicine',
    featuredUnits: ['edexcel_medicine', 'aqa_health_people', 'water_and_sanitation', 'great_war_part2'],
    boardTags: ['Edexcel GCSE Medicine', 'AQA Health & the People', 'KS3 Public Health'],
    curriculumFocus:
      '1348 forgery redactor, Vesalius vs Galen audit, John Snow 1854 map, Victorian audio witnesses, 1917 RAMC chain & 1928–48 Golden Idol board',
    desc: 'Six completely different non-mathematical investigations across 800 years of medicine — strike out 1348 forgeries, audit Renaissance anatomy, solve Soho’s 1854 outbreak map, match three Victorian voices, order the 1917 RAMC chain, and seal the 1948 NHS archive.',
    coverImage: '/images/med_banner_kt2_2_apothecary_hall.jpg',
    coverPosition: 'center 34%',
    coverAlt: 'Historic painting of a candlelit apothecary preparing herbal remedies beside glass jars',
    seoTitle:
      'Quacks & Cures: Medicine Through Time Game (Edexcel GCSE & AQA Health and the People) | HistoryStep',
    metaDescription:
      'Free online Medicine Through Time & Health and the People classroom game for Edexcel GCSE (c1250–Present & Western Front) and AQA GCSE (8145/2A). Play 5 clinical eras from 1348 Black Death to Lister, 1917 RAMC triage & the NHS.',
    keywords: [
      'medicine through time game',
      'medicine through time escape room',
      'edexcel gcse medicine revision game',
      'aqa health and the people classroom game',
      'western front ramc chain of evacuation game',
      'quacks and cures history game',
      'gcse history medicine interactive',
    ],
  },
  {
    id: 'weimar_desk',
    published: true,
    slug: 'chancellor-on-the-brink-weimar-germany',
    aliases: ['weimar-crisis-desk', 'weimar-germany-game', 'weimar-escape-room'],
    emoji: '💼',
    title: 'Chancellor on the Brink: Weimar Crisis Desk',
    shortTitle: 'Chancellor on the Brink',
    subtitle: 'Weimar Chancellery Archival Crisis Simulation',
    era: '1919–1933',
    playtime: '15 mins',
    category: 'simulation',
    categoryLabel: 'GCSE Crisis Simulation',
    badge: 'OFFICIAL SIMULATION',
    accent: '#ef4444',
    keyStages: ['GCSE'],
    isKs2Safe: false,
    defaultUnitId: 'weimar_nazi_germany',
    featuredUnits: ['weimar_nazi_germany', 'aqa_germany'],
    boardTags: ['Edexcel GCSE Weimar & Nazi Germany', 'AQA GCSE Germany 1890–1945'],
    curriculumFocus:
      '1923 Ruhr & Hyperinflation, Kapp & Munich Putsches, Stresemann recovery & Article 48 constitutional crisis',
    desc: 'Sit at the Weimar Chancellor’s desk: track 1923 hyperinflation to 200 billion Marks, survive the Kapp and Munich Putsches, manage Locarno diplomacy, and weigh Reichstag coalitions against Article 48.',
    coverImage: '/images/upgraded/gcse-p3/weimar_l01_banner_berlin_revolution_1918.jpg',
    coverPosition: 'center 30%',
    coverAlt: 'November 1918 Berlin crowd demonstrating in support of the Ebert-Scheidemann Weimar Republic',
    seoTitle:
      'Chancellor on the Brink: Weimar Germany Game (Edexcel & AQA GCSE Germany) | HistoryStep',
    metaDescription:
      'Free online Weimar & Nazi Germany classroom simulation for Edexcel GCSE (1918–39) and AQA GCSE Germany (1890–1945). Navigate 1923 hyperinflation, Kapp & Munich Putsches, Stresemann, and Article 48 decrees.',
    keywords: [
      'weimar germany game',
      'weimar and nazi germany escape room',
      'edexcel gcse weimar germany classroom game',
      'aqa gcse germany 1890 1945 revision game',
      '1923 hyperinflation simulation',
      'article 48 weimar republic game',
    ],
  },

  // ── 3 KS2 INTERACTIVE ARCHAEOLOGY LABS ───────────────────────────────────────
  {
    id: 'ks2_must_farm_lab',
    published: true,
    slug: 'embers-over-the-fen-must-farm-bronze-age',
    aliases: ['must-farm', 'bronze-age-game', 'stone-age-to-iron-age-game'],
    emoji: '🔥',
    title: 'Embers Over the Fen: The Must Farm Bronze Age Lab',
    shortTitle: 'Embers Over the Fen: Must Farm',
    subtitle: 'Bronze Age Lab • Stilts, River Silt & Britain’s Oldest Wheel',
    era: 'c. 900–850 BC',
    playtime: '12–15 mins',
    category: 'lab',
    categoryLabel: 'KS2 Archaeology Lab',
    badge: 'KS2 ARCHAEOLOGY LAB',
    accent: '#b45309',
    keyStages: ['KS2'],
    isKs2Safe: true,
    defaultUnitId: 'ks2_stone_to_iron_age',
    featuredUnits: ['ks2_stone_to_iron_age'],
    boardTags: ['KS2 Stone Age to Iron Age', 'Bronze Age Britain'],
    curriculumFocus:
      'Must Farm stilt roundhouses, anaerobic river-silt preservation, Bronze Age wheel & European trade clues',
    desc: 'Step inside a Bronze Age roundhouse on oak stilts, test why waterlogged Fenland mud froze wooden bowls and porridge in time, excavate six real trench finds, and sort overseas trade clues.',
    coverImage: '/units/ks2_stone_to_iron_age/assets/must_farm_stilt_village_dig.jpg',
    coverPosition: 'center 45%',
    coverAlt: 'Archaeological excavation of the waterlogged Bronze Age timber stilt village at Must Farm, Cambridgeshire',
    seoTitle:
      'Embers Over the Fen: Must Farm Bronze Age Game (KS2 Stone Age to Iron Age) | HistoryStep',
    metaDescription:
      'Free KS2 Stone Age to Iron Age Bronze Age archaeology game exploring Must Farm in Cambridgeshire: stilted roundhouses, waterlogged preservation, Britain’s oldest complete wheel, and prehistoric trade.',
    keywords: [
      'must farm ks2 game',
      'bronze age classroom game',
      'stone age to iron age interactive game',
      'ks2 prehistory escape room',
      'must farm roundhouse archaeology kids',
    ],
  },
  {
    id: 'ks2_vindolanda_lab',
    published: true,
    slug: 'ink-on-the-frontier-vindolanda-roman-britain',
    aliases: ['vindolanda', 'romans-in-britain-game', 'hadrians-wall-game'],
    emoji: '🪶',
    title: 'Ink on the Frontier: The Vindolanda Roman Postbag Lab',
    shortTitle: 'Ink on the Frontier: Vindolanda',
    subtitle: 'Roman Postbag Lab • Claudia Severa’s Tablet & Hadrian’s Wall',
    era: 'c. AD 100',
    playtime: '12–15 mins',
    category: 'lab',
    categoryLabel: 'KS2 Archaeology Lab',
    badge: 'KS2 ARCHAEOLOGY LAB',
    accent: '#b91c1c',
    keyStages: ['KS2'],
    isKs2Safe: true,
    defaultUnitId: 'ks2_romans',
    featuredUnits: ['ks2_romans'],
    boardTags: ['KS2 Romans in Britain', 'Hadrian’s Wall & Vindolanda'],
    curriculumFocus:
      'Vindolanda wooden ink tablets, Claudia Severa’s birthday invitation, Roman garrison kit & diverse frontier families',
    desc: 'Inspect a northern Roman frontier fort, decode Claudia Severa’s real birch-wood birthday invitation, pack a chilly soldier’s parcel of woollen socks and sandals, and meet diverse Roman frontier families.',
    coverImage: '/images/upgraded/ks2-ancient/romans_l4_blk1_vindolanda_ruins.jpg',
    coverPosition: 'center 48%',
    coverAlt: 'Panoramic view of the Vindolanda Roman frontier fort excavations and reconstructed timber watchtower near Hadrian’s Wall',
    seoTitle:
      'Ink on the Frontier: Vindolanda Roman Britain Game (KS2 Romans & Hadrian’s Wall) | HistoryStep',
    metaDescription:
      'Free KS2 Romans in Britain interactive archaeology lab at Vindolanda Fort near Hadrian’s Wall. Decode Claudia Severa’s wooden birthday tablet, pack Roman soldier kit, and explore frontier diversity.',
    keywords: [
      'vindolanda ks2 game',
      'romans in britain classroom game',
      'hadrians wall interactive ks2',
      'claudia severa birthday tablet kids',
      'roman britain escape room ks2',
    ],
  },
  {
    id: 'ks2_tutankhamun_lab',
    published: true,
    slug: 'candlelight-in-the-valley-tutankhamun-kv62',
    aliases: ['tutankhamun', 'ancient-egypt-game', 'tomb-kv62'],
    emoji: '🕯️',
    title: 'Candlelight in the Valley: Opening Tomb KV62',
    shortTitle: 'Candlelight in the Valley: KV62',
    subtitle: 'Opening Tutankhamun’s Tomb • 6 Tactile 1922 Puzzles',
    era: '1323 BC & 1922',
    playtime: '12–15 mins',
    category: 'lab',
    categoryLabel: 'KS2 Escape Room',
    badge: 'KS2 ESCAPE ROOM',
    accent: '#ca8a04',
    keyStages: ['KS2'],
    isKs2Safe: true,
    defaultUnitId: 'ks2_ancient_egypt',
    featuredUnits: ['ks2_ancient_egypt'],
    boardTags: ['KS2 Ancient Egypt', 'Tutankhamun & Tomb KV62'],
    curriculumFocus:
      '6 real tactile puzzles: sliding rubble trench, shattered Anubis seal, sunlight mirrors, 4×4 conservation crate, coupled shrine dials & Rosetta-style cartouche cryptex',
    desc: 'Crack six real tactile puzzles inside Tomb KV62 — zero multiple-choice quizzes. Clear the buried staircase, rebuild the broken Anubis seal, bounce sunlight with brass mirrors, pack the Cairo crate, align nested shrine rings, and decode Tutankhamun’s royal cartouche.',
    coverImage: '/units/ks2_ancient_egypt/assets/howard_carter_opening_shrine_1923.jpg',
    coverPosition: 'center 28%',
    coverAlt: '1923 archival photograph of Howard Carter and Egyptian archaeologists carefully dismantling Tutankhamun’s gilded shrine inside Tomb KV62',
    seoTitle:
      'Candlelight in the Valley: Tutankhamun Tomb KV62 Game (KS2 Ancient Egypt) | HistoryStep',
    metaDescription:
      'Free KS2 Ancient Egypt interactive archaeology lab exploring the 1922 opening of Tutankhamun’s Tomb KV62 with Hussein Abdel Rassoul and Howard Carter. Conserve treasures and open the four golden shrines.',
    keywords: [
      'tutankhamun ks2 game',
      'ancient egypt classroom game',
      'howard carter kv62 interactive',
      'ks2 ancient egypt escape room',
      'valley of the kings kids archaeology game',
    ],
  },
];

export const ESCAPE_ROOMS_CATALOG = ALL_ESCAPE_ROOMS_CATALOG.filter(
  (item) => item.published !== false,
);

export const ESCAPE_ROOM_BY_ID = new Map(ESCAPE_ROOMS_CATALOG.map((item) => [item.id, item]));
export const ESCAPE_ROOM_BY_SLUG = new Map();
ESCAPE_ROOMS_CATALOG.forEach((item) => {
  ESCAPE_ROOM_BY_SLUG.set(item.slug.toLowerCase(), item);
  (item.aliases || []).forEach((alias) => {
    ESCAPE_ROOM_BY_SLUG.set(alias.toLowerCase(), item);
  });
});

const GALLERY_SLUGS = new Set([
  ESCAPE_ROOMS_GALLERY_SEO.slug,
  ...ESCAPE_ROOMS_GALLERY_SEO.aliases,
]);

export function getEscapeRoomById(id) {
  return id ? ESCAPE_ROOM_BY_ID.get(String(id)) || null : null;
}

export function getEscapeRoomForUnit(unitId) {
  if (!unitId) return null;
  const uid = String(unitId);
  return ESCAPE_ROOMS_CATALOG.find((item) => item.featuredUnits.includes(uid)) || null;
}

export function getEscapeRoomCleanPath(itemOrId) {
  const item = typeof itemOrId === 'string' ? getEscapeRoomById(itemOrId) : itemOrId;
  if (!item || !item.slug) return '/escape-rooms/';
  return `/escape-rooms/${item.slug}/`;
}

export function resolveEscapeRoomPathname(pathname) {
  if (!pathname || typeof pathname !== 'string') return null;
  const cleaned = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!cleaned) return null;
  if (GALLERY_SLUGS.has(cleaned)) {
    return { isGallery: true, item: null };
  }
  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length === 2 && GALLERY_SLUGS.has(parts[0])) {
    const matched = ESCAPE_ROOM_BY_SLUG.get(parts[1]) || ESCAPE_ROOM_BY_ID.get(parts[1]) || null;
    if (matched) return { isGallery: false, item: matched };
    return { isGallery: true, item: null };
  }
  return null;
}
