/**
 * HistoryStep — KS3 → GCSE Spiral Mastery Pathway Matrix & Deterministic Solver
 *
 * Pure client-side data + solver (zero API calls, zero storage, zero server cost).
 * Maps all 23 live Key Stage 3 units against all 32 live UK GCSE courses
 * (Pearson Edexcel 1HI0, AQA 8145, Cambridge OCR J198 Ancient History) plus General KS3 NC.
 *
 * Default curriculum philosophy: Spiral Mastery & Entitlement
 *   • Keeps iconic KS3 enquiries (e.g. Elizabeth, Industrial Revolution, Cold War, The Shoah)
 *     so the ~65% of pupils who do not take GCSE History still receive a full entitlement.
 *   • Flags ONLY true full-unit depth twins (e.g. US Civil Rights vs Edexcel USA 1954–75)
 *     with a 1-click optional swap for departments preferring minimal direct overlap.
 */

export const NC_REQUIREMENTS = [
  {
    id: '1066_1509',
    label: '1066–1509',
    detail: 'Medieval Britain: Church, state & society',
    missingTip: 'Not slotted — swap in Medieval England (1066–1485) or Medieval Lives & Wars.',
    statutory: true,
  },
  {
    id: '1509_1745',
    label: '1509–1745',
    detail: 'Early modern Britain: Reformation to 1745',
    missingTip: 'Not slotted — swap in Crown, Church or Parliament or Stuarts & Civil War.',
    statutory: true,
  },
  {
    id: '1745_1901',
    label: '1745–1901',
    detail: 'Ideas, political power, industry & empire',
    missingTip: 'Not slotted — swap in Industrial Revolution or First British Empire.',
    statutory: true,
  },
  {
    id: '1901_present',
    label: '1901–Present',
    detail: 'Challenges for Britain, Europe & the wider world',
    missingTip: 'Not slotted — swap in Great War 1914–1919 or Post-War Britain.',
    statutory: true,
  },
  {
    id: 'holocaust',
    label: 'The Holocaust',
    detail: 'Statutory KS3 study (The Shoah)',
    missingTip: 'Statutory KS3 study — keep The Shoah in Year 9.',
    statutory: true,
  },
  {
    id: 'world_study',
    label: 'World Study',
    detail: 'Significant society or issue in world history',
    missingTip: 'Not slotted — swap in Medieval World Connected or Gunpowder & Oceanic Empires.',
    statutory: true,
  },
  {
    id: 'local_study',
    label: 'Local History',
    detail: 'Local study or adaptable doorstep toolkit',
    missingTip: 'Not slotted — add Local History Toolkit or teach your own local study.',
    statutory: true,
  },
];

export const KS3_UNITS_CATALOG = [
  // ── Year 7 Defaults ───────────────────────────────────────────────────────
  {
    unitId: 'pre_1066_britain',
    shortTitle: 'Before 1066',
    title: 'Before 1066: Thinking Like a Historian & Early Britain',
    slug: 'ks3-pre-1066-britain',
    lessons: 5,
    defaultYear: 7,
    periodLabel: 'c. 400 BC – 1066',
    samplePdf: '/pdfs/pre_1066_britain/pre_1066_britain_lesson_01_workbook.pdf',
    ncTags: ['pre_1066', 'thematic_arc'],
    entitlementSummary:
      'Bridges primary and secondary history with Roman voices, Alfred, Vikings and the road to 1066.',
    isStatutoryCore: false,
  },
  {
    unitId: 'medieval_england',
    shortTitle: 'Medieval England',
    title: 'Medieval England: 1066–1485',
    slug: 'medieval-england',
    lessons: 5,
    defaultYear: 7,
    periodLabel: '1066–1485',
    samplePdf: '/pdfs/medieval_england/medieval_england_lesson_01_workbook.pdf',
    ncTags: ['1066_1509'],
    entitlementSummary:
      'Anchors Hastings, Domesday, Becket, Magna Carta, the Black Death and the Peasants’ Revolt.',
    isStatutoryCore: false,
  },
  {
    unitId: 'medieval_lives_and_wars',
    shortTitle: 'Medieval Lives & Wars',
    title: 'Medieval Lives, Faith, Women & Divided Kingdoms',
    slug: 'ks3-medieval-lives-and-wars',
    lessons: 5,
    defaultYear: 7,
    periodLabel: '1100–1485',
    samplePdf: '/pdfs/medieval_lives_and_wars/medieval_lives_and_wars_lesson_01_workbook.pdf',
    ncTags: ['1066_1509'],
    entitlementSummary:
      'Builds parish faith, medieval women’s agency, Four Nations conflict and Bosworth 1485.',
    isStatutoryCore: false,
  },
  {
    unitId: 'medieval_world_connected',
    shortTitle: 'Medieval World Connected',
    title: 'The Medieval World Connected: Baghdad, Silk Roads, Crusades & Mali',
    slug: 'medieval-world-connected-baghdad-silk-roads-crusades-mali-900-1500',
    lessons: 6,
    defaultYear: 7,
    periodLabel: 'c. 900–1500',
    samplePdf: '/pdfs/medieval_world_connected/medieval_world_connected_lesson_01_workbook.pdf',
    ncTags: ['1066_1509', 'world_study'],
    entitlementSummary:
      'Connects Baghdad, Cairo, Córdoba, the Crusades, Outremer, Mali and Timbuktu before 1500.',
    isStatutoryCore: false,
  },
  {
    unitId: 'water_and_sanitation',
    shortTitle: 'Water & Sanitation',
    title: 'Water and Sanitation Through Time',
    slug: 'water-and-sanitation',
    lessons: 6,
    defaultYear: 7,
    periodLabel: 'Roman – 1900',
    samplePdf: '/pdfs/water_and_sanitation/water_and_sanitation_lesson_01_workbook.pdf',
    ncTags: ['1066_1509', '1745_1901', 'thematic_arc'],
    entitlementSummary:
      'Long-arc public health enquiry from Roman aqueducts and monasteries to cholera and 1875.',
    isStatutoryCore: false,
  },
  {
    unitId: 'ks3_migration_britain',
    shortTitle: 'Migration to Britain',
    title: 'Migration to Britain Through Time (c. AD 43–1905)',
    slug: 'migration-to-britain-through-time-ad-43-1905',
    lessons: 6,
    defaultYear: 7,
    periodLabel: 'c. AD 43–1905',
    samplePdf: '/pdfs/ks3_migration_britain/ks3_migration_britain_lesson_01_workbook.pdf',
    ncTags: ['pre_1066', '1066_1509', '1509_1745', '1745_1901', 'thematic_arc'],
    entitlementSummary:
      'Traces migration across two millennia: Black Tudors, Huguenots, Lascars, Irish Famine and 1905.',
    isStatutoryCore: false,
  },
  {
    unitId: 'ks3_local_history_detective',
    shortTitle: 'Local History Toolkit',
    title: 'Local History Detective Toolkit: Landscapes, Archives & Public Memory',
    slug: 'ks3-local-history-detective',
    lessons: 5,
    defaultYear: 7,
    periodLabel: 'Local Enquiry',
    samplePdf: '/pdfs/ks3_local_history_detective/ks3_local_history_detective_lesson_01_workbook.pdf',
    ncTags: ['local_study'],
    entitlementSummary:
      'Adaptable doorstep fieldwork using censuses, maps, war memorials, oral history and plinths.',
    isStatutoryCore: false,
  },

  // ── Year 8 Defaults ───────────────────────────────────────────────────────
  {
    unitId: 'monarchy_religion_power',
    shortTitle: 'Crown, Church or Parliament',
    title: 'Crown, Church, or Parliament (1517–1689)',
    slug: 'tudors-stuarts-parliament',
    lessons: 5,
    defaultYear: 8,
    periodLabel: '1517–1689',
    samplePdf: '/pdfs/monarchy_religion_power/monarchy_religion_power_lesson_01_workbook.pdf',
    ncTags: ['1509_1745'],
    entitlementSummary:
      'Reformation, Elizabeth’s Middle Way, the Spanish Armada, Civil War and the Bill of Rights.',
    isStatutoryCore: false,
  },
  {
    unitId: 'stuarts_civil_war',
    shortTitle: 'Stuarts & Civil War',
    title: 'A World Turned Upside Down: Stuarts, Civil War, Witchcraft & 1689',
    slug: 'stuarts-civil-war-witchcraft-1603-1689',
    lessons: 6,
    defaultYear: 8,
    periodLabel: '1603–1689',
    samplePdf: '/pdfs/stuarts_civil_war/stuarts_civil_war_lesson_01_workbook.pdf',
    ncTags: ['1509_1745'],
    entitlementSummary:
      'Gunpowder Plot, Three Kingdoms War, Levellers, witchcraft trials, Cromwell and 1689.',
    isStatutoryCore: false,
  },
  {
    unitId: 'early_modern_empires',
    shortTitle: 'Gunpowder & Oceanic Empires',
    title: 'Gunpowder & Oceanic Empires (c. 1450–1750)',
    slug: 'ks3-early-modern-empires',
    lessons: 6,
    defaultYear: 8,
    periodLabel: 'c. 1450–1750',
    samplePdf: '/pdfs/early_modern_empires/early_modern_empires_lesson_01_workbook.pdf',
    ncTags: ['1509_1745', 'world_study'],
    entitlementSummary:
      'Ottoman, Mughal and Ming/Qing worlds alongside the Printing Press and Spanish conquest.',
    isStatutoryCore: false,
  },
  {
    unitId: 'first_british_empire',
    shortTitle: 'First British Empire',
    title: 'The First British Empire (1600–1838)',
    slug: 'first-british-empire',
    lessons: 7,
    defaultYear: 8,
    periodLabel: '1600–1838',
    samplePdf: '/pdfs/first_british_empire/first_british_empire_lesson_01_workbook.pdf',
    ncTags: ['1509_1745', '1745_1901', 'world_study'],
    entitlementSummary:
      'East India Company, transatlantic slavery, Maroon resistance, American Revolution and abolition.',
    isStatutoryCore: false,
  },
  {
    unitId: 'industrialisation_and_empire',
    shortTitle: 'Industrial Revolution',
    title: 'The Industrial Revolution (1750–1872)',
    slug: 'industrial-revolution',
    lessons: 5,
    defaultYear: 8,
    periodLabel: '1750–1872',
    samplePdf: '/pdfs/industrialisation_and_empire/industrialisation_and_empire_lesson_01_workbook.pdf',
    ncTags: ['1745_1901'],
    entitlementSummary:
      'Steam, factories, cholera slums, Luddites, Peterloo, Chartism and democratic reform.',
    isStatutoryCore: false,
  },
  {
    unitId: 'age_of_revolutions',
    shortTitle: 'Revolutions & Votes',
    title: 'Age of Revolutions & Votes for Women (1789–1928)',
    slug: 'age-of-revolutions-votes-for-women-1789-1928',
    lessons: 7,
    defaultYear: 8,
    periodLabel: '1789–1928',
    samplePdf: '/pdfs/age_of_revolutions/age_of_revolutions_lesson_01_workbook.pdf',
    ncTags: ['1745_1901', '1901_present', 'world_study'],
    entitlementSummary:
      'French Revolution, Terror, Napoleon, British reform and the campaign for women’s suffrage.',
    isStatutoryCore: false,
  },
  {
    unitId: 'second_british_empire',
    shortTitle: 'Second Empire & Decolonisation',
    title: 'The Second British Empire & Decolonisation (1783–1965)',
    slug: 'second-british-empire',
    lessons: 6,
    defaultYear: 8,
    periodLabel: '1783–1965',
    samplePdf: '/pdfs/second_british_empire/second_british_empire_lesson_01_workbook.pdf',
    ncTags: ['1745_1901', '1901_present', 'world_study'],
    entitlementSummary:
      'India 1857, Scramble for Africa, imperial economics, Partition 1947 and African independence.',
    isStatutoryCore: false,
  },
  {
    unitId: 'australia',
    shortTitle: 'History of Australia',
    title: 'The History of Australia: First Nations, Colonisation & Resistance',
    slug: 'history-of-australia',
    lessons: 5,
    defaultYear: 8,
    periodLabel: '1770–1901',
    samplePdf: '/pdfs/australia/australia_lesson_01_workbook.pdf',
    ncTags: ['1745_1901', 'world_study'],
    entitlementSummary:
      'Cook, Tupaia, convict colonies, frontier warfare, resistance and the Gold Rush legacy.',
    isStatutoryCore: false,
  },

  // ── Year 9 Defaults ───────────────────────────────────────────────────────
  {
    unitId: 'great_war',
    shortTitle: 'Causes of the Great War',
    title: 'Causes of the Great War (1871–1914)',
    slug: 'causes-of-world-war-1',
    lessons: 6,
    defaultYear: 9,
    periodLabel: '1871–1914',
    samplePdf: '/pdfs/great_war/great_war_lesson_01_workbook.pdf',
    ncTags: ['1745_1901', '1901_present'],
    entitlementSummary:
      'Bismarck, imperial rivalry, Dreadnought arms race, alliances, Balkans and July Crisis.',
    isStatutoryCore: false,
  },
  {
    unitId: 'great_war_part2',
    shortTitle: 'Great War 1914–1919',
    title: 'The Great War: Apocalypse & Aftermath (1914–1919)',
    slug: 'first-world-war-1914-1919',
    lessons: 5,
    defaultYear: 9,
    periodLabel: '1914–1919',
    samplePdf: '/pdfs/great_war_part2/great_war_part2_lesson_01_workbook.pdf',
    ncTags: ['1901_present'],
    entitlementSummary:
      'Trenches, Somme, forgotten global fronts, Home Front and the Treaty of Versailles.',
    isStatutoryCore: false,
  },
  {
    unitId: 'interwar_ww2',
    shortTitle: 'Interwar & WWII',
    title: 'Interwar Dictatorships & The Second World War (1919–1945)',
    slug: 'interwar-dictatorships-second-world-war-1919-1945',
    lessons: 6,
    defaultYear: 9,
    periodLabel: '1919–1945',
    samplePdf: '/pdfs/interwar_ww2/interwar_ww2_lesson_01_workbook.pdf',
    ncTags: ['1901_present'],
    entitlementSummary:
      'Democracy vs dictatorship, appeasement, Blitz, Stalingrad, Commonwealth forces and 1945.',
    isStatutoryCore: false,
  },
  {
    unitId: 'the_shoah',
    shortTitle: 'The Shoah',
    title: 'The Shoah (Statutory Holocaust Study)',
    slug: 'the-holocaust-shoah',
    lessons: 7,
    defaultYear: 9,
    periodLabel: '1933–1948',
    samplePdf: '/pdfs/the_shoah/the_shoah_lesson_01_workbook.pdf',
    ncTags: ['1901_present', 'holocaust'],
    entitlementSummary:
      'Statutory 7-lesson arc from pre-war Jewish diversity and persecution to resistance and legacy.',
    isStatutoryCore: true,
  },
  {
    unitId: 'russia_china_revolutions',
    shortTitle: 'Russia & China Revolutions',
    title: 'Revolutions of the East: Russia & China (1900–1976)',
    slug: 'ks3-russia-china-revolutions',
    lessons: 6,
    defaultYear: 9,
    periodLabel: '1900–1976',
    samplePdf: '/pdfs/russia_china_revolutions/russia_china_revolutions_lesson_01_workbook.pdf',
    ncTags: ['1901_present', 'world_study'],
    entitlementSummary:
      '1917 revolutions, Stalin, Mao’s 1949 takeover, Great Leap Forward and Cultural Revolution.',
    isStatutoryCore: false,
  },
  {
    unitId: 'cold_war',
    shortTitle: 'Cold War 1945–91',
    title: 'The Cold War & Global Flashpoints (1945–1991)',
    slug: 'cold-war-1945-1991',
    lessons: 7,
    defaultYear: 9,
    periodLabel: '1945–1991',
    samplePdf: '/pdfs/cold_war/cold_war_lesson_01_workbook.pdf',
    ncTags: ['1901_present', 'world_study'],
    entitlementSummary:
      'Yalta to Berlin Blockade, Cuban Missile Crisis, Korea, Vietnam and fall of the USSR.',
    isStatutoryCore: false,
  },
  {
    unitId: 'us_civil_rights',
    shortTitle: 'US Civil Rights',
    title: 'US Civil Rights & Global Protest (1954–1968)',
    slug: 'us-civil-rights',
    lessons: 7,
    defaultYear: 9,
    periodLabel: '1954–1968',
    samplePdf: '/pdfs/us_civil_rights/us_civil_rights_lesson_01_workbook.pdf',
    ncTags: ['1901_present', 'world_study'],
    entitlementSummary:
      'Jim Crow, Brown v. Board, Montgomery, Birmingham, Selma, Black Power and Bristol 1963.',
    isStatutoryCore: false,
  },
  {
    unitId: 'post_war_britain',
    shortTitle: 'Post-War Britain',
    title: 'Rights, Protest, and Post-War Britain (1900–Present)',
    slug: 'post-war-britain',
    lessons: 6,
    defaultYear: 9,
    periodLabel: '1900–Present',
    samplePdf: '/pdfs/post_war_britain/post_war_britain_lesson_01_workbook.pdf',
    ncTags: ['1901_present'],
    entitlementSummary:
      'Suffrage, the 1945 NHS, Windrush, Bristol Bus Boycott, CND and equality legislation.',
    isStatutoryCore: false,
  },
];

export const KS3_UNITS_BY_ID = Object.fromEntries(
  KS3_UNITS_CATALOG.map((u) => [u.unitId, u]),
);

export const GCSE_BOARDS_CATALOG = [
  {
    id: 'edexcel',
    label: 'Edexcel (1HI0)',
    fullName: 'Pearson Edexcel GCSE History (1HI0)',
    slots: [
      {
        id: 'p1',
        label: 'Paper 1 · Thematic & Historic Environment',
        papers: [
          { id: 'edexcel_medicine', label: '11 · Medicine in Britain & Western Front (1250–Present)' },
          { id: 'crime_punishment', label: '10 · Crime & Punishment & Whitechapel (1000–Present)' },
          { id: 'warfare_british_society', label: '12 · Warfare & London in WWII (1250–Present)' },
          { id: 'migrants_britain', label: '13 · Migrants in Britain & Notting Hill (800–Present)' },
        ],
      },
      {
        id: 'p2b',
        label: 'Paper 2 · British Depth Study',
        papers: [
          { id: 'eee', label: 'B4 · Early Elizabethan England (1558–88)' },
          { id: 'anglo_saxon_norman', label: 'B1 · Anglo-Saxon & Norman England (1060–88)' },
          { id: 'richard_and_john', label: 'B2 · King Richard I & King John (1189–1216)' },
          { id: 'henry_viii_ministers', label: 'B3 · Henry VIII & his Ministers (1509–40)' },
        ],
      },
      {
        id: 'p2p',
        label: 'Paper 2 · Period Study',
        papers: [
          { id: 'gcse_cold_war', label: 'P4 · Superpower Relations & Cold War (1941–91)' },
          { id: 'cme_new', label: 'P5 · Conflict in the Middle East (1945–95)' },
          { id: 'american_west', label: 'P3 · The American West (1835–95)' },
          { id: 'spain_new_world', label: 'P1 · Spain & the “New World” (1490–1555)' },
          { id: 'british_america', label: 'P2 · British America: Empire & Revolution (1713–83)' },
        ],
      },
      {
        id: 'p3',
        label: 'Paper 3 · Modern Depth Study',
        papers: [
          { id: 'weimar_nazi_germany', label: '31 · Weimar & Nazi Germany (1918–39)' },
          { id: 'usa', label: '33 · The USA: Conflict at Home & Abroad (1954–75)' },
          { id: 'russia_soviet_union', label: '30 · Russia & the Soviet Union (1917–41)' },
          { id: 'maos_china', label: '32 · Mao’s China (1945–76)' },
        ],
      },
    ],
  },
  {
    id: 'aqa',
    label: 'AQA (8145)',
    fullName: 'AQA GCSE History (8145)',
    slots: [
      {
        id: 'p1a',
        label: 'Paper 1A · Period Study',
        papers: [
          { id: 'aqa_germany', label: '1A/B · Germany: Democracy & Dictatorship (1890–1945)' },
          { id: 'aqa_america_opportunity', label: '1A/D · America: Opportunity & Inequality (1920–73)' },
        ],
      },
      {
        id: 'p1b',
        label: 'Paper 1B · Wider World Depth',
        papers: [
          { id: 'aqa_conflict_ww1', label: '1B/A · First World War (1894–1918)' },
          { id: 'aqa_conflict_interwar', label: '1B/B · The Inter-War Years (1918–39)' },
          { id: 'aqa_cold_war', label: '1B/C · East & West Cold War (1945–72)' },
          { id: 'aqa_conflict_asia', label: '1B/D · Conflict in Asia: Korea & Vietnam (1950–75)' },
        ],
      },
      {
        id: 'p2a',
        label: 'Paper 2A · Thematic Study',
        papers: [
          { id: 'aqa_health_people', label: '2A/A · Health & the People (c1000–Present)' },
          { id: 'aqa_power_people', label: '2A/B · Power & the People (c1170–Present)' },
          { id: 'aqa_migration_empires', label: '2A/C · Migration, Empires & People (c790–Present)' },
        ],
      },
      {
        id: 'p2b',
        label: 'Paper 2B · British Depth',
        papers: [
          { id: 'aqa_elizabethan_england', label: '2B/C · Elizabethan England (c1568–1603)' },
          { id: 'aqa_norman_england', label: '2B/A · Norman England (c1066–1100)' },
        ],
      },
    ],
  },
  {
    id: 'ocr',
    label: 'OCR Ancient (J198)',
    fullName: 'OCR GCSE Ancient History (J198)',
    slots: [
      {
        id: 'j198_p1',
        label: 'Paper 1 · Greece & Persia',
        papers: [
          { id: 'ocr_persian_empire', label: '01 Sec A · The Persian Empire (559–465 BC)' },
          { id: 'ocr_alexander', label: '01 Sec D · Alexander the Great (356–323 BC)' },
        ],
      },
      {
        id: 'j198_p2',
        label: 'Paper 2 · Rome & Neighbours',
        papers: [
          { id: 'ocr_foundations_of_rome', label: '02 Sec A · Foundations of Rome (753–440 BC)' },
          { id: 'ocr_cleopatra', label: '02 Sec C · Cleopatra: Rome & Egypt (69–30 BC)' },
        ],
      },
    ],
  },
  {
    id: 'general',
    label: 'General KS3 (NC)',
    fullName: 'Balanced UK National Curriculum KS3 (No GCSE Tie-In)',
    slots: [],
  },
];

export const GCSE_PAPERS_BY_ID = {};
for (const board of GCSE_BOARDS_CATALOG) {
  for (const slot of board.slots) {
    for (const p of slot.papers) {
      GCSE_PAPERS_BY_ID[p.id] = {
        ...p,
        boardId: board.id,
        boardLabel: board.label,
        slotLabel: slot.label,
      };
    }
  }
}

export const PLANNER_PRESETS = [
  {
    id: 'edexcel_classic',
    label: 'Edexcel 1HI0 · Classic',
    subtitle: '11 Medicine · B4 Elizabeth · P4 Cold War · 31 Weimar',
    board: 'edexcel',
    papers: ['edexcel_medicine', 'eee', 'gcse_cold_war', 'weimar_nazi_germany'],
  },
  {
    id: 'edexcel_global',
    label: 'Edexcel 1HI0 · Global',
    subtitle: '11 Medicine · B4 Elizabeth · P5 Middle East · 33 USA',
    board: 'edexcel',
    papers: ['edexcel_medicine', 'eee', 'cme_new', 'usa'],
  },
  {
    id: 'edexcel_crime_norman',
    label: 'Edexcel 1HI0 · Crime & Norman',
    subtitle: '10 Crime · B1 Normans · P3 American West · 31 Weimar',
    board: 'edexcel',
    papers: ['crime_punishment', 'anglo_saxon_norman', 'american_west', 'weimar_nazi_germany'],
  },
  {
    id: 'aqa_classic',
    label: 'AQA 8145 · Classic',
    subtitle: '1A/B Germany · 1B/B Inter-War · 2A/A Health · 2B/C Elizabeth',
    board: 'aqa',
    papers: ['aqa_germany', 'aqa_conflict_interwar', 'aqa_health_people', 'aqa_elizabethan_england'],
  },
  {
    id: 'aqa_power_america',
    label: 'AQA 8145 · Power & America',
    subtitle: '1A/D America · 1B/C Cold War · 2A/B Power · 2B/A Normans',
    board: 'aqa',
    papers: ['aqa_america_opportunity', 'aqa_cold_war', 'aqa_power_people', 'aqa_norman_england'],
  },
  {
    id: 'general_nc',
    label: 'General KS3 · NC',
    subtitle: 'Broad 3-Year National Curriculum',
    board: 'general',
    papers: [],
  },
];

// Teacher-verified Spiral Mastery & Hinterland connections for all 32 UK GCSE courses.
export const GCSE_TO_KS3_LINKS = {
  // ── Edexcel Paper 1 ───────────────────────────────────────────────────────
  edexcel_medicine: {
    spiral: [
      { ks3Id: 'water_and_sanitation', reason: 'Roman sewers, plague, cholera & 1875 Public Health spiral.' },
      { ks3Id: 'great_war_part2', reason: 'Trenches & Somme anchor the Western Front Historic Environment.' },
      { ks3Id: 'industrialisation_and_empire', reason: 'Industrial cities explain 19th-century disease & reform.' },
      { ks3Id: 'post_war_britain', reason: 'Creation of the 1945 NHS completes the modern arc.' },
    ],
    hinterland: [
      { ks3Id: 'medieval_england', reason: 'Black Death & Church power ground medieval medicine.' },
      { ks3Id: 'medieval_world_connected', reason: 'Islamic scholarship preserved Galen & Hippocrates.' },
      { ks3Id: 'early_modern_empires', reason: 'Printing press & Scientific Revolution drive change.' },
    ],
  },
  crime_punishment: {
    spiral: [
      { ks3Id: 'medieval_england', reason: 'Norman control, Church courts & outlawry foundations.' },
      { ks3Id: 'stuarts_civil_war', reason: 'Witchcraft trials & Gunpowder Plot directly prime 1500–1700.' },
      { ks3Id: 'industrialisation_and_empire', reason: 'Factories, protest, policing & prison reform.' },
      { ks3Id: 'ks3_migration_britain', reason: 'East End migration context for Whitechapel c1870–1900.' },
    ],
    hinterland: [
      { ks3Id: 'pre_1066_britain', reason: 'Anglo-Saxon law, wergild & communal order before 1066.' },
      { ks3Id: 'australia', reason: 'Convict transportation & penal colonies made tangible.' },
      { ks3Id: 'post_war_britain', reason: 'Post-1945 social change, rights & modern policing.' },
    ],
  },
  warfare_british_society: {
    spiral: [
      { ks3Id: 'medieval_lives_and_wars', reason: 'Agincourt, longbows & medieval campaigning.' },
      { ks3Id: 'great_war_part2', reason: 'Industrialised trenches, Somme & Home Front total war.' },
      { ks3Id: 'interwar_ww2', reason: 'Blitz survival & WWII home front prepare London 1939–45.' },
      { ks3Id: 'stuarts_civil_war', reason: 'New Model Army & Parliamentary warfare.' },
    ],
    hinterland: [
      { ks3Id: 'great_war', reason: 'Arms races, alliances & Dreadnought naval tech.' },
      { ks3Id: 'industrialisation_and_empire', reason: 'Iron, steam & mass production transform weaponry.' },
    ],
  },
  migrants_britain: {
    spiral: [
      { ks3Id: 'ks3_migration_britain', reason: 'Full AD 43–1905 migration spine: Huguenots, Lascars & Jews.' },
      { ks3Id: 'post_war_britain', reason: 'Windrush & Bristol Bus Boycott prime Notting Hill 1948–70.' },
      { ks3Id: 'first_british_empire', reason: 'Imperial trade & Black Georgians/Loyalists.' },
      { ks3Id: 'second_british_empire', reason: 'Decolonisation explains post-1947 Commonwealth migration.' },
    ],
    hinterland: [
      { ks3Id: 'pre_1066_britain', reason: 'Roman, Anglo-Saxon & Viking settlers before 1066.' },
      { ks3Id: 'medieval_world_connected', reason: 'Global medieval trade networks & connected worlds.' },
    ],
  },

  // ── Edexcel Paper 2B ──────────────────────────────────────────────────────
  eee: {
    spiral: [
      { ks3Id: 'monarchy_religion_power', reason: 'Break with Rome, Middle Way & Spanish Armada spiral.' },
      { ks3Id: 'early_modern_empires', reason: 'Spanish wealth, Reformation printing & European rivalries.' },
      { ks3Id: 'medieval_lives_and_wars', reason: 'Bosworth 1485 & attitudes to women shape 1558 legitimacy.' },
    ],
    hinterland: [
      { ks3Id: 'medieval_england', reason: 'Crown vs Church rivalry explains religious conflict.' },
      { ks3Id: 'ks3_migration_britain', reason: 'Black Tudors & Protestant Strangers enrich Tudor England.' },
      { ks3Id: 'first_british_empire', reason: 'Follows early Elizabethan maritime ventures forward.' },
    ],
  },
  anglo_saxon_norman: {
    spiral: [
      { ks3Id: 'pre_1066_britain', reason: 'Alfred, Emma, Godwin & the late Anglo-Saxon prize.' },
      { ks3Id: 'medieval_england', reason: 'Hastings, castles, Domesday & Norman feudal control.' },
    ],
    hinterland: [
      { ks3Id: 'medieval_lives_and_wars', reason: 'Parish faith & governance after the Conquest.' },
      { ks3Id: 'ks3_migration_britain', reason: 'Viking & Norman arrivals in Britain.' },
    ],
  },
  richard_and_john: {
    spiral: [
      { ks3Id: 'medieval_england', reason: 'King John, Magna Carta & Crown vs Church conflict.' },
      { ks3Id: 'medieval_world_connected', reason: 'Crusades & Outremer ground Richard I’s campaigns.' },
    ],
    hinterland: [
      { ks3Id: 'medieval_lives_and_wars', reason: 'Angevin realms, Wales, Scotland & baronial politics.' },
      { ks3Id: 'pre_1066_britain', reason: 'Earlier traditions of English kingship & law.' },
    ],
  },
  henry_viii_ministers: {
    spiral: [
      { ks3Id: 'monarchy_religion_power', reason: 'Reformation & Break with Rome set up 1509–40.' },
      { ks3Id: 'medieval_lives_and_wars', reason: 'Tudor insecurity after the Wars of the Roses.' },
    ],
    hinterland: [
      { ks3Id: 'medieval_england', reason: 'Becket & medieval Church wealth explain Tudor tensions.' },
      { ks3Id: 'early_modern_empires', reason: 'Printing press & Renaissance humanist ideas.' },
    ],
  },

  // ── Edexcel Paper 2P ──────────────────────────────────────────────────────
  cme_new: {
    spiral: [
      { ks3Id: 'the_shoah', reason: 'Statutory Holocaust study builds essential post-1945 context.' },
      { ks3Id: 'great_war_part2', reason: 'Ottoman collapse, forgotten fronts & Versailles mandates.' },
      { ks3Id: 'cold_war', reason: 'Superpower rivalry drives Middle East alliances & crises.' },
      { ks3Id: 'early_modern_empires', reason: '400 years of Ottoman rule before WWI.' },
    ],
    hinterland: [
      { ks3Id: 'medieval_world_connected', reason: 'Baghdad, First Crusade & Outremer prevent “ancient hatreds” myths.' },
      { ks3Id: 'second_british_empire', reason: 'Post-war British withdrawal & Partition parallels.' },
    ],
  },
  gcse_cold_war: {
    spiral: [
      { ks3Id: 'cold_war', reason: 'Capitalism vs communism, Berlin, Cuba & 1989 spiral.' },
      { ks3Id: 'interwar_ww2', reason: 'Grand Alliance, WWII turning points & 1945 division.' },
      { ks3Id: 'post_war_britain', reason: 'Nuclear fear, CND & lived Cold War culture.' },
    ],
    hinterland: [
      { ks3Id: 'russia_china_revolutions', reason: 'Origins of Soviet communism under Lenin & Stalin.' },
      { ks3Id: 'second_british_empire', reason: 'Decolonisation as the global Cold War backdrop.' },
    ],
    depthTwins: {
      cold_war: {
        swapTo: 'russia_china_revolutions',
        note: 'Direct breadth overlap with Edexcel Cold War (1941–91): keep in Year 9 for spiral mastery, or swap to Revolutions of the East (Russia & China) to keep Cold War crises fresh for GCSE.',
      },
    },
  },
  american_west: {
    spiral: [
      { ks3Id: 'first_british_empire', reason: '13 Colonies, Proclamation of 1763 & US expansion roots.' },
      { ks3Id: 'industrialisation_and_empire', reason: 'Railways, steel & industrial migration forces.' },
    ],
    hinterland: [
      { ks3Id: 'australia', reason: 'Parallel frontier colonisation, terra nullius & resistance.' },
      { ks3Id: 'second_british_empire', reason: '19th-century global imperial expansion compared.' },
    ],
  },
  spain_new_world: {
    spiral: [
      { ks3Id: 'early_modern_empires', reason: 'Aztec & Inca worlds and Spanish conquest directly primed.' },
      { ks3Id: 'first_british_empire', reason: 'Atlantic piracy, silver & early colonial empires.' },
    ],
    hinterland: [
      { ks3Id: 'medieval_world_connected', reason: 'Iberian Córdoba & Silk Road trade before 1492.' },
      { ks3Id: 'monarchy_religion_power', reason: 'Catholic Spain vs Reformation Europe.' },
    ],
  },
  british_america: {
    spiral: [
      { ks3Id: 'first_british_empire', reason: 'Slavery, 13 Colonies, 1776 Declaration & Black Loyalists.' },
      { ks3Id: 'age_of_revolutions', reason: 'Enlightenment liberty & Atlantic revolution links.' },
    ],
    hinterland: [
      { ks3Id: 'stuarts_civil_war', reason: '17th-century migration & constitutional ideas.' },
      { ks3Id: 'second_british_empire', reason: 'How losing America reshaped Britain’s second empire.' },
    ],
  },

  // ── Edexcel Paper 3 ───────────────────────────────────────────────────────
  weimar_nazi_germany: {
    spiral: [
      { ks3Id: 'interwar_ww2', reason: 'Democracy vs dictatorship & Nazi expansion in Europe.' },
      { ks3Id: 'the_shoah', reason: 'Statutory study deepening Nazi persecution (1933–45).' },
      { ks3Id: 'great_war_part2', reason: 'Armistice & Treaty of Versailles explain 1919 Weimar crisis.' },
    ],
    hinterland: [
      { ks3Id: 'great_war', reason: 'Bismarck & Wilhelmine Germany before 1918.' },
      { ks3Id: 'russia_china_revolutions', reason: 'Contrasts Communist & Fascist dictatorships.' },
    ],
  },
  usa: {
    spiral: [
      { ks3Id: 'us_civil_rights', reason: 'Full 1954–68 Civil Rights arc for confident Year 11 recall.' },
      { ks3Id: 'cold_war', reason: 'Korea, Vietnam & superpower containment mindset.' },
      { ks3Id: 'first_british_empire', reason: 'Slavery & 1776 Declaration (“all men are created equal”).' },
    ],
    hinterland: [
      { ks3Id: 'post_war_britain', reason: 'Parallel Bristol Bus Boycott & transatlantic protest.' },
      { ks3Id: 'russia_china_revolutions', reason: 'Communist China explains US fears of Asia dominoes.' },
    ],
    depthTwins: {
      us_civil_rights: {
        swapTo: 'post_war_britain',
        note: 'Direct depth overlap with Edexcel USA (1954–75): keep in Year 9 for full spiral pre-teaching, or swap to Post-War Britain (Windrush & 1963 Bristol Bus Boycott) to keep 1954–68 fresh for GCSE.',
      },
    },
  },
  russia_soviet_union: {
    spiral: [
      { ks3Id: 'russia_china_revolutions', reason: '1917 revolutions, Civil War, collectivisation & Stalin’s Terror.' },
      { ks3Id: 'great_war_part2', reason: 'WWI strain triggers Tsarist collapse.' },
    ],
    hinterland: [
      { ks3Id: 'interwar_ww2', reason: 'Stalin’s 1930s USSR & road to WWII.' },
      { ks3Id: 'age_of_revolutions', reason: 'Comparative causes of revolution (France 1789 vs Russia 1917).' },
    ],
  },
  maos_china: {
    spiral: [
      { ks3Id: 'russia_china_revolutions', reason: 'Fall of Qing, 1949 takeover, Great Leap & Cultural Revolution.' },
      { ks3Id: 'cold_war', reason: 'Asian Cold War tensions around Korea & Vietnam.' },
    ],
    hinterland: [
      { ks3Id: 'early_modern_empires', reason: 'Ming & Qing foundations before 20th-century upheaval.' },
      { ks3Id: 'second_british_empire', reason: 'Imperial pressure on 19th-century Asia.' },
    ],
  },

  // ── AQA GCSE (8145) ───────────────────────────────────────────────────────
  aqa_germany: {
    spiral: [
      { ks3Id: 'great_war', reason: 'Imperial Germany, Bismarck & pre-1914 nationalism.' },
      { ks3Id: 'great_war_part2', reason: 'Defeat & Versailles shape Weimar instability.' },
      { ks3Id: 'interwar_ww2', reason: 'Interwar dictatorships & appeasement.' },
      { ks3Id: 'the_shoah', reason: 'Statutory depth on Nazi racial policy & resistance.' },
    ],
    hinterland: [
      { ks3Id: 'russia_china_revolutions', reason: 'Contrasts authoritarian regimes of the 1930s.' },
    ],
  },
  aqa_america_opportunity: {
    spiral: [
      { ks3Id: 'us_civil_rights', reason: '1954–68 Civil Rights arc for confident GCSE recall.' },
      { ks3Id: 'first_british_empire', reason: 'Slavery, abolition & American founding ideals.' },
      { ks3Id: 'interwar_ww2', reason: '1930s Depression & global WWII turnaround.' },
    ],
    hinterland: [
      { ks3Id: 'post_war_britain', reason: 'Transatlantic equality & rights movements compared.' },
      { ks3Id: 'industrialisation_and_empire', reason: 'Mass production & industrial society parallels.' },
    ],
    depthTwins: {
      us_civil_rights: {
        swapTo: 'post_war_britain',
        note: 'Direct depth overlap with AQA America (1920–73): keep for Year 9 spiral pre-teaching, or swap to Post-War Britain to keep 1954–68 fresh for GCSE.',
      },
    },
  },
  aqa_conflict_ww1: {
    spiral: [
      { ks3Id: 'great_war', reason: 'Alliances, arms race, Balkans & July Crisis.' },
      { ks3Id: 'great_war_part2', reason: 'Trenches, Somme, empire fronts & Armistice.' },
    ],
    hinterland: [
      { ks3Id: 'second_british_empire', reason: 'Imperial competition behind 1914 tensions.' },
      { ks3Id: 'industrialisation_and_empire', reason: 'Steel & steam powering industrial warfare.' },
    ],
    depthTwins: {
      great_war: {
        swapTo: 'industrialisation_and_empire',
        note: 'Direct overlap with AQA First World War causes (1894–1914): keep for spiral mastery, or swap to The Industrial Revolution.',
      },
    },
  },
  aqa_conflict_interwar: {
    spiral: [
      { ks3Id: 'interwar_ww2', reason: 'Dictatorships, appeasement & road to 1939.' },
      { ks3Id: 'great_war_part2', reason: 'Treaty of Versailles sets up every 1920s grievance.' },
    ],
    hinterland: [
      { ks3Id: 'russia_china_revolutions', reason: 'Soviet foreign policy context in the 1930s.' },
      { ks3Id: 'the_shoah', reason: 'Statutory context on escalating Nazi persecution.' },
    ],
    depthTwins: {
      interwar_ww2: {
        swapTo: 'great_war_part2',
        note: 'Direct overlap with AQA Inter-War Years (1918–39): keep for Year 9 spiral mastery, or swap to Great War Part 2.',
      },
    },
  },
  aqa_cold_war: {
    spiral: [
      { ks3Id: 'cold_war', reason: 'Berlin Blockade, Cuba & ideological clash.' },
      { ks3Id: 'interwar_ww2', reason: 'End of WWII sets the 1945 bipolar map.' },
      { ks3Id: 'post_war_britain', reason: 'CND & nuclear culture in Britain.' },
    ],
    hinterland: [
      { ks3Id: 'russia_china_revolutions', reason: 'Soviet & Chinese communism origins.' },
    ],
    depthTwins: {
      cold_war: {
        swapTo: 'russia_china_revolutions',
        note: 'Direct overlap with AQA East & West (1945–72): keep for spiral mastery, or swap to Revolutions of the East (Russia & China).',
      },
    },
  },
  aqa_conflict_asia: {
    spiral: [
      { ks3Id: 'cold_war', reason: 'Korea & Vietnam proxy wars directly primed.' },
      { ks3Id: 'russia_china_revolutions', reason: 'Mao’s 1949 China explains US containment in Asia.' },
    ],
    hinterland: [
      { ks3Id: 'second_british_empire', reason: 'Decolonisation parallels across Asia.' },
    ],
  },
  aqa_health_people: {
    spiral: [
      { ks3Id: 'water_and_sanitation', reason: 'Aqueducts to cholera & 1875 Public Health Act.' },
      { ks3Id: 'industrialisation_and_empire', reason: 'Urban squalor, factories & state reform.' },
      { ks3Id: 'post_war_britain', reason: '1945 Welfare State & NHS foundations.' },
    ],
    hinterland: [
      { ks3Id: 'medieval_world_connected', reason: 'Baghdad’s Islamic medicine & hospitals.' },
      { ks3Id: 'early_modern_empires', reason: 'Printing press & Scientific Revolution.' },
    ],
  },
  aqa_power_people: {
    spiral: [
      { ks3Id: 'medieval_england', reason: 'Magna Carta & Peasants’ Revolt anchor Part 1.' },
      { ks3Id: 'stuarts_civil_war', reason: 'Civil War, Levellers & 1689 Settlement.' },
      { ks3Id: 'industrialisation_and_empire', reason: 'Peterloo, Tolpuddle, Chartism & protest.' },
      { ks3Id: 'age_of_revolutions', reason: 'Reform Acts & votes for women.' },
    ],
    hinterland: [
      { ks3Id: 'post_war_britain', reason: 'Bristol Bus Boycott, unions & post-war rights.' },
    ],
  },
  aqa_migration_empires: {
    spiral: [
      { ks3Id: 'ks3_migration_britain', reason: 'Huguenots, Lascars, Irish Famine & 1905 Aliens Act.' },
      { ks3Id: 'first_british_empire', reason: 'EIC, slavery, American Revolution & abolition.' },
      { ks3Id: 'second_british_empire', reason: '1857 India, Scramble for Africa & Decolonisation.' },
      { ks3Id: 'post_war_britain', reason: 'Windrush & post-war multicultural Britain.' },
    ],
    hinterland: [
      { ks3Id: 'australia', reason: 'Settler colonies, convicts & First Nations impact.' },
      { ks3Id: 'medieval_world_connected', reason: 'Global medieval trade networks.' },
    ],
  },
  aqa_elizabethan_england: {
    spiral: [
      { ks3Id: 'monarchy_religion_power', reason: 'Reformation, Middle Way & 1588 Armada.' },
      { ks3Id: 'early_modern_empires', reason: 'Spanish wealth & European oceanic rivalry.' },
    ],
    hinterland: [
      { ks3Id: 'medieval_lives_and_wars', reason: 'Tudor dynasty & attitudes to women.' },
      { ks3Id: 'ks3_migration_britain', reason: 'Black Tudors & Huguenot/Stranger communities.' },
    ],
  },
  aqa_norman_england: {
    spiral: [
      { ks3Id: 'medieval_england', reason: 'Hastings, castles, Domesday & Church control.' },
      { ks3Id: 'pre_1066_britain', reason: 'England before 1066 & the succession crisis.' },
    ],
    hinterland: [
      { ks3Id: 'medieval_lives_and_wars', reason: 'Monastic life & medieval power structures.' },
    ],
  },

  // ── OCR Ancient History (J198) ────────────────────────────────────────────
  ocr_persian_empire: {
    spiral: [
      { ks3Id: 'medieval_world_connected', reason: 'Long-term geography of Mesopotamia & Iran.' },
      { ks3Id: 'early_modern_empires', reason: 'Comparing vast multicultural empire governance.' },
    ],
    hinterland: [
      { ks3Id: 'pre_1066_britain', reason: 'Source-critical thinking with contested ancient accounts.' },
      { ks3Id: 'ks3_local_history_detective', reason: 'Material archaeology & landscape reading skills.' },
    ],
  },
  ocr_alexander: {
    spiral: [
      { ks3Id: 'medieval_world_connected', reason: 'Silk Road geography linking Greece, Persia & India.' },
      { ks3Id: 'early_modern_empires', reason: 'Conquest vs governing diverse empires.' },
    ],
    hinterland: [
      { ks3Id: 'pre_1066_britain', reason: 'Weighing biased written sources against archaeology.' },
    ],
  },
  ocr_foundations_of_rome: {
    spiral: [
      { ks3Id: 'water_and_sanitation', reason: 'Roman civic engineering, baths & public works.' },
      { ks3Id: 'pre_1066_britain', reason: 'Iron Age–Roman perspectives & mythic origins.' },
    ],
    hinterland: [
      { ks3Id: 'monarchy_religion_power', reason: 'Kingship vs republic/parliament power shifts.' },
    ],
  },
  ocr_cleopatra: {
    spiral: [
      { ks3Id: 'medieval_lives_and_wars', reason: 'Interrogating hostile accounts of powerful women.' },
      { ks3Id: 'early_modern_empires', reason: 'Rival empires & propaganda in diplomacy.' },
    ],
    hinterland: [
      { ks3Id: 'pre_1066_britain', reason: 'Roman expansion & critical reading of Roman authors.' },
    ],
  },
};

const GENERAL_CORE_PICKS = {
  full: [
    'pre_1066_britain',
    'medieval_england',
    'medieval_world_connected',
    'ks3_local_history_detective',
    'monarchy_religion_power',
    'early_modern_empires',
    'first_british_empire',
    'industrialisation_and_empire',
    'great_war_part2',
    'interwar_ww2',
    'the_shoah',
    'post_war_britain',
  ],
  compact: [
    'medieval_england',
    'medieval_world_connected',
    'ks3_local_history_detective',
    'monarchy_religion_power',
    'first_british_empire',
    'industrialisation_and_empire',
    'great_war_part2',
    'the_shoah',
    'post_war_britain',
  ],
  core: [
    'medieval_england',
    'medieval_world_connected',
    'monarchy_religion_power',
    'industrialisation_and_empire',
    'great_war_part2',
    'the_shoah',
  ],
};

function getYearLimit(size) {
  if (size === 'core') return 2;
  if (size === 'compact') return 3;
  return 4;
}

/**
 * Computes a balanced, statutory-aware Year 7 / 8 / 9 KS3 pathway.
 */
export function computeKs3Pathway({
  board = 'edexcel',
  paperIds = [],
  size = 'full',
  mode = 'spiral',
  swaps = {},
} = {}) {
  const validSize = ['full', 'compact', 'core'].includes(size) ? size : 'full';
  const validMode = mode === 'hinterland' ? 'hinterland' : 'spiral';
  const perYear = getYearLimit(validSize);
  const validPaperIds =
    board === 'general'
      ? []
      : Array.from(new Set(paperIds.filter((id) => Boolean(GCSE_PAPERS_BY_ID[id]))));

  // Build reason maps and depth twin notices across chosen papers
  const spiralReasons = new Map();
  const hinterlandReasons = new Map();
  const depthTwinNotices = new Map();

  for (const pid of validPaperIds) {
    const paperMeta = GCSE_PAPERS_BY_ID[pid];
    const links = GCSE_TO_KS3_LINKS[pid];
    if (!links || !paperMeta) continue;
    const shortPaper = paperMeta.label.replace(/^[^·]+·\s*/, '').split('(')[0].split(':')[0].trim();

    for (const item of links.spiral || []) {
      if (!spiralReasons.has(item.ks3Id)) spiralReasons.set(item.ks3Id, []);
      spiralReasons.get(item.ks3Id).push({
        paperId: pid,
        paperShort: shortPaper,
        type: 'spiral',
        reason: item.reason,
      });
    }
    for (const item of links.hinterland || []) {
      if (!hinterlandReasons.has(item.ks3Id)) hinterlandReasons.set(item.ks3Id, []);
      hinterlandReasons.get(item.ks3Id).push({
        paperId: pid,
        paperShort: shortPaper,
        type: 'hinterland',
        reason: item.reason,
      });
    }
    for (const [ks3Id, info] of Object.entries(links.depthTwins || {})) {
      if (!depthTwinNotices.has(ks3Id)) {
        depthTwinNotices.set(ks3Id, {
          ...info,
          paperId: pid,
          paperShort: shortPaper,
        });
      }
    }
  }

  // Score every KS3 unit for selection priority
  const baseGeneralSet = new Set(GENERAL_CORE_PICKS[validSize] || GENERAL_CORE_PICKS.full);
  const scores = new Map();

  for (const unit of KS3_UNITS_CATALOG) {
    let score = 0;
    if (unit.isStatutoryCore) score += 1000;
    if (baseGeneralSet.has(unit.unitId)) {
      score += validPaperIds.length > 0 ? 3 : 20;
    }

    const spHits = (spiralReasons.get(unit.unitId) || []).length;
    const hlHits = (hinterlandReasons.get(unit.unitId) || []).length;
    const isTwin = depthTwinNotices.has(unit.unitId);

    if (validMode === 'spiral') {
      score += spHits * 30 + hlHits * 8;
      // Slightly prefer direct depth twin in spiral mode when a chosen paper maps to it directly
      if (isTwin) score += 10;
    } else {
      score += hlHits * 26 + spHits * 6;
      if (isTwin) score -= 45;
    }

    // Gentle entitlement anchors so iconic eras never vanish completely
    if (unit.unitId === 'medieval_england') score += 8;
    if (unit.unitId === 'monarchy_religion_power') score += 7;
    if (unit.unitId === 'industrialisation_and_empire') score += 6;
    if (unit.unitId === 'ks3_local_history_detective' && validSize === 'full') score += 22;
    if (unit.ncTags.includes('world_study')) score += 4;

    scores.set(unit.unitId, score);
  }

  // Initial bucket fill by default year
  const pickedIds = new Set();
  const years = { 7: [], 8: [], 9: [] };

  const addUnitToYear = (yr, uid) => {
    if (pickedIds.has(uid) || !KS3_UNITS_BY_ID[uid] || years[yr].length >= perYear) return false;
    pickedIds.add(uid);
    years[yr].push(uid);
    return true;
  };

  // Always lock The Shoah in Year 9 first (statutory KS3)
  addUnitToYear(9, 'the_shoah');

  // Ensure each year fills from best-scoring units belonging to that year first
  for (const yr of [7, 8, 9]) {
    const candidates = KS3_UNITS_CATALOG.filter((u) => u.defaultYear === yr && !pickedIds.has(u.unitId))
      .sort((a, b) => (scores.get(b.unitId) || 0) - (scores.get(a.unitId) || 0));
    for (const c of candidates) {
      if (years[yr].length >= perYear) break;
      addUnitToYear(yr, c.unitId);
    }
  }

  // Guarantee World Study coverage if somehow missed (especially in compact/core mode)
  const hasWorldStudy = () =>
    Array.from(pickedIds).some((id) => KS3_UNITS_BY_ID[id]?.ncTags.includes('world_study'));
  if (!hasWorldStudy()) {
    const bestWorld = KS3_UNITS_CATALOG.filter((u) => u.ncTags.includes('world_study')).sort(
      (a, b) => (scores.get(b.unitId) || 0) - (scores.get(a.unitId) || 0),
    )[0];
    if (bestWorld) {
      const targetYr = bestWorld.defaultYear;
      const replaceable = years[targetYr]
        .filter((id) => !KS3_UNITS_BY_ID[id]?.isStatutoryCore)
        .sort((a, b) => (scores.get(a) || 0) - (scores.get(b) || 0))[0];
      if (replaceable) {
        const idx = years[targetYr].indexOf(replaceable);
        pickedIds.delete(replaceable);
        years[targetYr][idx] = bestWorld.unitId;
        pickedIds.add(bestWorld.unitId);
      }
    }
  }

  // In hinterland mode, automatically swap any remaining direct depth twins where their swap target is unused
  if (validMode === 'hinterland') {
    for (const [twinId, info] of depthTwinNotices.entries()) {
      if (!pickedIds.has(twinId) || !info.swapTo || pickedIds.has(info.swapTo)) continue;
      for (const yr of [7, 8, 9]) {
        const idx = years[yr].indexOf(twinId);
        if (idx !== -1) {
          pickedIds.delete(twinId);
          years[yr][idx] = info.swapTo;
          pickedIds.add(info.swapTo);
          break;
        }
      }
    }
  }

  // Apply explicit user swaps (override auto placement cleanly)
  const appliedSwaps = {};
  for (const [fromId, toId] of Object.entries(swaps || {})) {
    if (!fromId || !toId || fromId === toId) continue;
    if (!KS3_UNITS_BY_ID[toId] || pickedIds.has(toId)) continue;
    if (KS3_UNITS_BY_ID[fromId]?.isStatutoryCore) continue;
    for (const yr of [7, 8, 9]) {
      const idx = years[yr].indexOf(fromId);
      if (idx !== -1) {
        pickedIds.delete(fromId);
        years[yr][idx] = toId;
        pickedIds.add(toId);
        appliedSwaps[fromId] = toId;
        break;
      }
    }
  }

  // Keep units within each year in comfortable historical order
  const catalogOrder = new Map(KS3_UNITS_CATALOG.map((u, idx) => [u.unitId, idx]));
  const enrichYear = (yr) =>
    years[yr]
      .sort((a, b) => (catalogOrder.get(a) ?? 99) - (catalogOrder.get(b) ?? 99))
      .map((uid) => {
        const unit = KS3_UNITS_BY_ID[uid];
        const sReasons = spiralReasons.get(uid) || [];
        const hReasons = hinterlandReasons.get(uid) || [];
        const combined = [...sReasons, ...hReasons];
        const twin = depthTwinNotices.get(uid) || null;
        return {
          ...unit,
          assignedYear: yr,
          links: combined,
          spiralLinks: sReasons,
          hinterlandLinks: hReasons,
          depthTwin: twin && !pickedIds.has(twin.swapTo) ? twin : twin ? { ...twin, swapUnavailable: true } : null,
        };
      });

  const enrichedYears = {
    7: enrichYear(7),
    8: enrichYear(8),
    9: enrichYear(9),
  };

  const allPickedEnriched = [...enrichedYears[7], ...enrichedYears[8], ...enrichedYears[9]];
  const totalLessons = allPickedEnriched.reduce((sum, u) => sum + u.lessons, 0);
  const spiralLinksCount = allPickedEnriched.reduce((sum, u) => sum + u.spiralLinks.length, 0);

  const ncChecklist = NC_REQUIREMENTS.map((req) => {
    const matches = allPickedEnriched.filter((u) => u.ncTags.includes(req.id));
    return {
      ...req,
      covered: matches.length > 0,
      units: matches.map((m) => m.shortTitle),
    };
  });

  const remainingUnits = KS3_UNITS_CATALOG.filter((u) => !pickedIds.has(u.unitId));

  return {
    board,
    paperIds: validPaperIds,
    selectedPapers: validPaperIds.map((id) => GCSE_PAPERS_BY_ID[id]),
    size: validSize,
    mode: validMode,
    swaps: appliedSwaps,
    years: enrichedYears,
    ncChecklist,
    totalUnits: allPickedEnriched.length,
    totalLessons,
    spiralLinksCount,
    remainingUnits,
  };
}

export function serializePlannerParams({ board, paperIds, size, mode, swaps }) {
  const params = new URLSearchParams();
  if (board) params.set('board', board);
  if (board !== 'general' && Array.isArray(paperIds) && paperIds.length) {
    params.set('papers', paperIds.join(','));
  }
  if (size && size !== 'full') params.set('size', size);
  if (mode && mode !== 'spiral') params.set('mode', mode);
  const swapEntries = Object.entries(swaps || {}).filter(([k, v]) => k && v && k !== v);
  if (swapEntries.length) {
    params.set(
      'swaps',
      swapEntries.map(([k, v]) => `${k}:${v}`).join(','),
    );
  }
  return params;
}

export function parsePlannerParams(search = '') {
  const params = new URLSearchParams(search || '');
  const rawBoard = (params.get('board') || '').trim().toLowerCase();
  const validBoards = new Set(GCSE_BOARDS_CATALOG.map((b) => b.id));
  const board = validBoards.has(rawBoard) ? rawBoard : 'edexcel';

  let paperIds = [];
  if (board !== 'general') {
    const rawPapers = (params.get('papers') || '').trim();
    if (rawPapers) {
      paperIds = rawPapers
        .split(',')
        .map((s) => s.trim())
        .filter((id) => Boolean(GCSE_PAPERS_BY_ID[id] && GCSE_PAPERS_BY_ID[id].boardId === board));
    }
    if (!paperIds.length && !params.has('papers')) {
      const fallbackPreset = PLANNER_PRESETS.find((p) => p.board === board) || PLANNER_PRESETS[0];
      paperIds = [...fallbackPreset.papers];
    }
  }

  const rawSize = (params.get('size') || 'full').trim().toLowerCase();
  const size = ['full', 'compact', 'core'].includes(rawSize) ? rawSize : 'full';

  const rawMode = (params.get('mode') || 'spiral').trim().toLowerCase();
  const mode = rawMode === 'hinterland' ? 'hinterland' : 'spiral';

  const swaps = {};
  const rawSwaps = (params.get('swaps') || '').trim();
  if (rawSwaps) {
    for (const pair of rawSwaps.split(',')) {
      const [fromId, toId] = pair.split(':').map((s) => s.trim());
      if (fromId && toId && KS3_UNITS_BY_ID[fromId] && KS3_UNITS_BY_ID[toId]) {
        swaps[fromId] = toId;
      }
    }
  }

  return { board, paperIds, size, mode, swaps };
}
