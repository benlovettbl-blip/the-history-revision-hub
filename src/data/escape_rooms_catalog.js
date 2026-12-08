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
  heading: 'History Escape Rooms & Archival Missions',
  seoTitle:
    'History Escape Rooms & Interactive Missions | GCSE, KS3 & KS2 | The History Revision Hub',
  metaDescription:
    'Play free, zero-login UK History Escape Rooms & Archival Missions covering Edexcel & AQA GCSE Elizabethan England, American West, Conflict in the Middle East, 1086 Norman Domesday Audit, and WW2 Home Front.',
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
    categoryLabel: 'Official Escape Room',
    badge: 'CINEMATIC HISTORY ESCAPE ROOM',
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
    seoTitle:
      'The Cipher of Fotheringhay: Elizabethan England Escape Room (Edexcel & AQA GCSE) | The History Revision Hub',
    metaDescription:
      'Free online Elizabethan England History Escape Room for Edexcel GCSE (1558–88), AQA GCSE Elizabethan England (c1568–1603) and KS3 Tudors. Crack the 1586 Babington Plot cipher, Ridolfi, Throckmorton & Walsingham spy traps.',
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
    subtitle: 'Norman Conquest, Charter Puzzle & Reeve Odo’s Tax Vault',
    era: '1066–1086',
    playtime: '15 mins',
    category: 'escape',
    categoryLabel: 'Official Escape Room',
    badge: 'OFFICIAL HISTORY ESCAPE ROOM',
    accent: '#f59e0b',
    keyStages: ['KS3', 'GCSE'],
    isKs2Safe: false,
    defaultUnitId: 'medieval_england',
    featuredUnits: ['medieval_england', 'anglo_saxon_norman'],
    boardTags: ['KS3 Medieval England', 'Edexcel GCSE Anglo-Saxon & Norman'],
    curriculumFocus:
      'Norman Feudal System, Bayeux charter puzzle, 1066 land redistribution & Great Domesday Book Folio 46v',
    desc: 'Travel back 940 years into Norman Hampshire! Reassemble a torn 3×3 Bayeux charter, crack Reeve Odo’s 3-dial tax vault, solve the 1066 land-wipeout map, and decode authentic 1086 Domesday Latin.',
    coverImage: '/images/medieval_england/portchester_castle_keep.jpg',
    coverPosition: 'center 28%',
    coverAlt: 'Norman stone keep and fortified curtain wall in southern England',
    seoTitle:
      'Escape the 1086 Domesday Audit | Norman Conquest & Medieval England Escape Room | The History Revision Hub',
    metaDescription:
      'Free online 1086 Domesday Book & Norman Conquest History Escape Room for KS3 Medieval England and Edexcel GCSE Anglo-Saxon & Norman England (c1060–88). Solve Bayeux charter, tax vault, and Domesday Latin puzzles.',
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
    subtitle: '6-Scene Period Soundtrack & American West Cast',
    era: '1849–1890',
    playtime: '15–20 mins',
    category: 'escape',
    categoryLabel: 'Official Escape Room',
    badge: 'CINEMATIC HISTORY ESCAPE ROOM',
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
    seoTitle:
      'The Frontier Chronicle: American West Escape Room (Edexcel GCSE 1835–1895) | The History Revision Hub',
    metaDescription:
      'Free online American West History Escape Room for Edexcel GCSE (c1835–c1895). Navigate the Oregon Trail, 1862 Homestead Act, Transcontinental Railroad, Plains Wars & Black Hills (Pahá Sápa) crisis.',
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
    categoryLabel: 'Official Escape Room',
    badge: 'OFFICIAL HISTORY ESCAPE ROOM',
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
    seoTitle:
      'The Home Front Escape (1939–1945) | World War II Classroom Escape Room (KS2 & KS3) | The History Revision Hub',
    metaDescription:
      'Free online World War II Home Front Escape Room for KS2 & KS3 History. Pack a 1939 evacuee suitcase, pass the Blitz shelter check, solve the Ration Vault & crack Bletchley Park Enigma rotors.',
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
    published: false,
    slug: 'quacks-and-cures-medicine-through-time',
    aliases: ['quacks-and-cures', 'medicine-through-time-game', 'health-and-the-people-game', 'medicine-escape'],
    emoji: '🩺',
    title: 'Quacks & Cures: 800 Years on Call',
    shortTitle: 'Quacks & Cures',
    subtitle: '5-Era Archival Clinical & 1917 RAMC Triage Simulation',
    era: 'c.1250–Present',
    playtime: '15–20 mins',
    category: 'simulation',
    categoryLabel: 'Crisis Simulation',
    badge: '5-ERA ARCHIVAL SIMULATION',
    accent: '#10b981',
    keyStages: ['GCSE', 'KS3'],
    isKs2Safe: false,
    defaultUnitId: 'edexcel_medicine',
    featuredUnits: ['edexcel_medicine', 'aqa_health_people', 'water_and_sanitation', 'great_war_part2'],
    boardTags: ['Edexcel GCSE Medicine', 'AQA Health & the People', 'KS3 Public Health'],
    curriculumFocus:
      '1348 Apothecary, 1665 Great Plague, Lister’s Carbolic Surgery, 1917 Western Front RAMC Chain & 1948 NHS',
    desc: 'Consult inside a 1348 apothecary, investigate 1665 plague broadsides and Victorian carbolic surgery, route wounded soldiers along the 1917 RAMC Chain of Evacuation, and tackle NHS antibiotic resistance.',
    coverImage: '/images/theriac_compounding_apothecary.jpg',
    coverPosition: 'center 32%',
    coverAlt: 'Medieval illuminated manuscript illustrating a physician and apothecary compounding herbal remedies',
    seoTitle:
      'Quacks & Cures: Medicine Through Time Game (Edexcel GCSE & AQA Health and the People) | The History Revision Hub',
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
    published: false,
    slug: 'chancellor-on-the-brink-weimar-germany',
    aliases: ['weimar-crisis-desk', 'weimar-germany-game', 'weimar-escape-room'],
    emoji: '💼',
    title: 'Chancellor on the Brink: Weimar Crisis Desk',
    shortTitle: 'Chancellor on the Brink',
    subtitle: 'Weimar Chancellery Archival Crisis Simulation',
    era: '1919–1933',
    playtime: '15 mins',
    category: 'simulation',
    categoryLabel: 'Crisis Simulation',
    badge: 'MINISTERIAL CRISIS SIMULATION',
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
      'Chancellor on the Brink: Weimar Germany Game (Edexcel & AQA GCSE Germany) | The History Revision Hub',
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
  {
    id: 'cme_courtyard',
    published: true,
    slug: 'courtyard-of-two-keys-conflict-middle-east',
    aliases: ['courtyard-of-two-keys', 'middle-east-gcse-game', 'cme-archival-atlas'],
    emoji: '🗝️',
    title: 'Courtyard of Two Keys: Two Families, One Land',
    shortTitle: 'Courtyard of Two Keys',
    subtitle: '12-Chapter Voiced Dual-Perspective Archival Atlas',
    era: '1914–1995',
    playtime: '20 mins',
    category: 'simulation',
    categoryLabel: 'Story Prototype',
    badge: 'RESEARCH LAB PROTOTYPE · UNDER REVIEW',
    accent: '#d9a05b',
    keyStages: ['GCSE'],
    isKs2Safe: false,
    isSensitive: true,
    defaultUnitId: 'cme_new',
    featuredUnits: ['cme_new'],
    boardTags: ['Edexcel GCSE Conflict in the Middle East'],
    curriculumFocus:
      'Balfour & Mandate Palestine, 1948, 1967 Six-Day War, 1973 Yom Kippur, Camp David & 1993 Oslo Accords',
    desc: 'Explore 22 authentic archival plates across Palestinian and Israeli perspectives (1914–1995): inspect primary documents, compare shifting borders, tune three-capital shortwave broadcasts, and hear full testimonies.',
    coverImage: '/images/cme_new/kt1/cme_l0_banner_damascus_gate_jerusalem.jpg',
    coverPosition: 'center 35%',
    coverAlt: 'Historic photograph of Damascus Gate in Jerusalem during the British Mandate period',
    seoTitle:
      'Courtyard of Two Keys: Conflict in the Middle East (1945–1995) Interactive Atlas | Edexcel GCSE | The History Revision Hub',
    metaDescription:
      'Free online Edexcel GCSE Conflict in the Middle East (1945–1995) dual-perspective archival atlas & voiced primary-source exploration covering 1947 UN Partition, 1948, Suez 1956, 1967, 1973, Camp David & Oslo.',
    keywords: [
      'conflict in the middle east gcse game',
      'edexcel gcse middle east revision',
      'courtyard of two keys history',
      'israel palestine gcse primary sources',
      'edexcel option p5 middle east interactive',
    ],
  },

  // ── 3 KS2 INTERACTIVE ARCHAEOLOGY LABS ───────────────────────────────────────
  {
    id: 'ks2_must_farm_lab',
    published: false,
    slug: 'embers-over-the-fen-must-farm-bronze-age',
    aliases: ['must-farm', 'bronze-age-game', 'stone-age-to-iron-age-game'],
    emoji: '🔥',
    title: 'Embers Over the Fen: The Must Farm Bronze Age Lab',
    shortTitle: 'Must Farm Bronze Age Lab',
    subtitle: 'Stilted Roundhouses, River Silt & Britain’s Oldest Wheel',
    era: 'c. 850 BC',
    playtime: '12–15 mins',
    category: 'lab',
    categoryLabel: 'Archaeology Lab',
    badge: 'KS2 60 FPS ARCHAEOLOGY LAB',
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
      'Embers Over the Fen: Must Farm Bronze Age Game (KS2 Stone Age to Iron Age) | The History Revision Hub',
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
    published: false,
    slug: 'ink-on-the-frontier-vindolanda-roman-britain',
    aliases: ['vindolanda', 'romans-in-britain-game', 'hadrians-wall-game'],
    emoji: '🪶',
    title: 'Ink on the Frontier: The Vindolanda Roman Postbag Lab',
    shortTitle: 'Vindolanda Roman Postbag',
    subtitle: 'Claudia Severa’s Tablet & Hadrian’s Wall Lives',
    era: 'c. AD 100',
    playtime: '12–15 mins',
    category: 'lab',
    categoryLabel: 'Archaeology Lab',
    badge: 'KS2 60 FPS FRONTIER LAB',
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
      'Ink on the Frontier: Vindolanda Roman Britain Game (KS2 Romans & Hadrian’s Wall) | The History Revision Hub',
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
    published: false,
    slug: 'candlelight-in-the-valley-tutankhamun-kv62',
    aliases: ['tutankhamun', 'ancient-egypt-game', 'tomb-kv62'],
    emoji: '🕯️',
    title: 'Candlelight in the Valley: Opening Tomb KV62',
    shortTitle: 'Opening Tomb KV62',
    subtitle: 'Howard Carter, Hussein Abdel Rassoul & Conservation',
    era: 'November 1922',
    playtime: '12–15 mins',
    category: 'lab',
    categoryLabel: 'Archaeology Lab',
    badge: 'KS2 60 FPS EGYPTOLOGY LAB',
    accent: '#ca8a04',
    keyStages: ['KS2'],
    isKs2Safe: true,
    defaultUnitId: 'ks2_ancient_egypt',
    featuredUnits: ['ks2_ancient_egypt'],
    boardTags: ['KS2 Ancient Egypt', 'Tutankhamun & Tomb KV62'],
    curriculumFocus:
      'Discovery of KV62 steps, Antechamber candle peephole, ten-year artefact conservation & four golden shrines',
    desc: 'Uncover sixteen buried limestone steps with Hussein Abdel Rassoul and Howard Carter, pan a flickering candle across the dark Antechamber, conserve 3,300-year-old treasures, and open four golden shrines.',
    coverImage: '/units/ks2_ancient_egypt/assets/howard_carter_opening_shrine_1923.jpg',
    coverPosition: 'center 28%',
    coverAlt: '1923 archival photograph of Howard Carter and Egyptian archaeologists carefully dismantling Tutankhamun’s gilded shrine inside Tomb KV62',
    seoTitle:
      'Candlelight in the Valley: Tutankhamun Tomb KV62 Game (KS2 Ancient Egypt) | The History Revision Hub',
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
