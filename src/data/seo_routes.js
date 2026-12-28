/**
 * Canonical SEO Route Registry for HistoryStep
 * Shared between Vite build-time static HTML/sitemap generation (vite.config.js)
 * and client-side SPA path resolution (src/main.js, src/navigation.js).
 */

export const SITE_ORIGIN = 'https://historystep.co.uk';

export const SEO_UNIT_ROUTES = [
  // Key Stage 4: Pearson Edexcel GCSE (9–1) History
  {
    unitId: 'crime_punishment',
    slug: 'gcse-crime-punishment-c1000-present',
    aliases: [
      'edexcel-crime-and-punishment',
      'crime-and-punishment-c1000-present',
      'whitechapel-c1870-c1900',
    ],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 1 • Option 10 • 1HI0/10)',
    heading: 'Crime and Punishment in Britain, c1000–present & Whitechapel, c1870–c1900',
    seoTitle: 'Edexcel GCSE Crime & Punishment (c1000–Present) | Notes & PDFs',
    metaDescription:
      'Free Edexcel GCSE 1HI0/10 revision notes, studio audio, quizzes & printable PDFs for Crime and Punishment c1000–present & Whitechapel c1870–1900.',
  },
  {
    unitId: 'edexcel_medicine',
    slug: 'edexcel-medicine',
    aliases: ['medicine-through-time', 'gcse-medicine'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 1)',
    heading: 'Medicine in Britain, c1250–present & The British Sector of the Western Front, 1914–18',
    seoTitle: 'Edexcel GCSE Medicine Through Time | Notes, Audio & PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, quizzes & printable PDFs for Medicine in Britain c1250–present & the Western Front 1914–18.',
    priority: '0.9',
  },
  {
    unitId: 'eee',
    slug: 'early-elizabethan-england',
    aliases: ['elizabethan-england'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 2)',
    heading: 'Early Elizabethan England, 1558–88',
    seoTitle: 'Edexcel GCSE Early Elizabethan England (1558–88) | Notes & PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, quizzes & printable PDFs for Early Elizabethan England 1558–88: religion, plots, Armada & society.',
    priority: '0.9',
  },
  {
    unitId: 'aqa_germany',
    slug: 'aqa-gcse-germany-1890-1945',
    aliases: ['aqa-germany-democracy-dictatorship', 'aqa-8145-germany'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'AQA GCSE History (Paper 1 Sec A • 8145/1A/B)',
    heading: 'Germany, 1890–1945: Democracy and Dictatorship',
    seoTitle: 'AQA GCSE Germany (1890–1945) | Free Revision, Audio & PDFs',
    metaDescription:
      'Free AQA GCSE 8145/1A/B revision notes, studio audio, quizzes & printable PDFs for Germany 1890–1945: Kaiser, Weimar Republic, Hitler & Nazi rule.',
    priority: '0.9',
  },
  {
    unitId: 'aqa_america_opportunity',
    slug: 'aqa-gcse-america-1920-1973',
    aliases: ['aqa-america-opportunity-inequality', 'aqa-8145-america-opportunity'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'AQA GCSE History (Paper 1 Sec A • 8145/1A/D)',
    heading: 'America, 1920–1973: Opportunity and inequality',
    seoTitle: 'AQA GCSE America (1920–1973) | Free Revision, Audio & PDFs',
    metaDescription:
      'Free AQA GCSE 8145/1A/D revision notes, studio audio, quizzes & printable PDFs for America 1920–1973: 1920s boom, New Deal, Civil Rights & feminism.',
    priority: '0.9',
  },
  {
    unitId: 'aqa_conflict_ww1',
    slug: 'aqa-gcse-conflict-first-world-war-1894-1918',
    aliases: ['aqa-conflict-and-tension-1894-1918', 'aqa-8145-conflict-ww1'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'AQA GCSE History (Paper 1 Sec B • 8145/1B/A)',
    heading: 'Conflict and Tension: The First World War, 1894–1918',
    seoTitle: 'AQA GCSE Conflict & Tension (1894–1918) | Notes, Audio & PDFs',
    metaDescription:
      'Free AQA GCSE 8145/1B/A revision notes, studio audio, quizzes & printable PDFs for First World War 1894–1918: alliances, crises, trenches & Armistice.',
    priority: '0.9',
  },
  {
    unitId: 'aqa_conflict_interwar',
    slug: 'aqa-gcse-conflict-interwar-1918-1939',
    aliases: ['aqa-conflict-and-tension-1918-1939', 'aqa-8145-conflict-interwar'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'AQA GCSE History (Paper 1 Sec B • 8145/1B/B)',
    heading: 'Conflict and Tension: The Inter-War Years, 1918–1939',
    seoTitle: 'AQA GCSE Inter-War Years (1918–1939) | Free Revision & PDFs',
    metaDescription:
      'Free AQA GCSE 8145/1B/B revision notes, studio audio, quizzes & printable PDFs for 1918–1939: Versailles, League of Nations, Appeasement & WWII.',
    priority: '0.9',
  },
  {
    unitId: 'cie_20c_core',
    slug: 'cambridge-igcse-20th-century-core-1919-1989',
    aliases: ['cie-0470-20c-core', 'cie-0977-20c-core', 'igcse-international-relations-1919-1989'],
    keyStage: 'IGCSE / GCSE (9–1)',
    examBoard: 'Cambridge IGCSE History (0470/0977 • Option B Core)',
    heading: 'The Twentieth Century: International Relations since 1919',
    seoTitle:
      'Cambridge IGCSE History (0470/0977): 20th Century Core 1919–1989 | HistoryStep',
    metaDescription:
      'Complete Cambridge IGCSE History (0470/0977) Option B Core revision and classroom lessons covering 1919–c.1989: Treaty of Versailles, League of Nations, Hitler’s foreign policy, Cold War origins, Korea, Cuba, Vietnam, and Soviet control of Eastern Europe (1948–1989). Zero SPaG marks.',
    priority: '0.9',
  },
  {
    unitId: 'igcse_edexcel_germany',
    slug: 'edexcel-igcse-germany-1918-1945',
    aliases: ['4hi1-germany', 'edexcel-4hi1-germany-1918-45', 'igcse-germany-dictatorship-1918-45'],
    keyStage: 'IGCSE / GCSE (9–1)',
    examBoard: 'Pearson Edexcel International GCSE History (4HI1/01 • Option 3)',
    heading: 'Germany: development of dictatorship, 1918–45',
    seoTitle:
      'Pearson Edexcel International GCSE (4HI1) History: Germany 1918–45 | HistoryStep',
    metaDescription:
      'Complete Pearson Edexcel International GCSE History (4HI1/01 Option 3) revision and classroom lessons covering Germany 1918–45: Weimar Republic, Stresemann recovery, rise of Hitler, Nazi dictatorship, persecution, opposition, occupied territories, and WWII collapse. Zero SPaG marks.',
    priority: '0.9',
  },
  {
    unitId: 'igcse_edexcel_cold_war',
    slug: 'edexcel-igcse-cold-war-1943-1972',
    aliases: ['4hi1-cold-war', 'edexcel-4hi1-cold-war-1943-72', 'igcse-superpower-relations-1943-72'],
    keyStage: 'IGCSE / GCSE (9–1)',
    examBoard: 'Pearson Edexcel International GCSE History (4HI1/01 • Option 6)',
    heading: 'A world divided: superpower relations, 1943–72',
    seoTitle:
      'Pearson Edexcel International GCSE (4HI1) History: Superpower Relations 1943–72 | HistoryStep',
    metaDescription:
      'Complete Pearson Edexcel International GCSE History (4HI1/01 Option 6) revision and classroom lessons covering 1943–72: Tehran, Yalta, Potsdam, Truman Doctrine, Marshall Plan, Berlin Blockade, Hungary 1956, Berlin Wall, Cuba 1962, Prague Spring, Hotline, Test Ban, Nixon in China, and SALT 1. Zero SPaG marks.',
    priority: '0.9',
  },
  {
    unitId: 'igcse_edexcel_ussr',
    slug: 'edexcel-igcse-ussr-1924-1953',
    aliases: ['4hi1-ussr', 'edexcel-4hi1-ussr-1924-53', 'igcse-dictatorship-conflict-ussr-1924-53'],
    keyStage: 'IGCSE / GCSE (9–1)',
    examBoard: 'Pearson Edexcel International GCSE History (4HI1/01 • Option 5)',
    heading: 'Dictatorship and conflict in the USSR, 1924–53',
    seoTitle:
      'Pearson Edexcel International GCSE (4HI1) History: USSR 1924–53 | HistoryStep',
    metaDescription:
      'Complete Pearson Edexcel International GCSE History (4HI1/01 Option 5) revision and classroom lessons covering 1924–53: leadership struggle, Five-Year Plans, collectivisation, Great Purges, Cult of Stalin, Soviet life, Operation Barbarossa, Stalingrad, post-war rebuilding, and Stalin’s death. Zero SPaG marks.',
    priority: '0.9',
  },
  {
    unitId: 'igcse_edexcel_usa',
    slug: 'edexcel-igcse-usa-1918-1941',
    aliases: ['4hi1-usa', 'edexcel-4hi1-usa-1918-41', 'igcse-usa-1918-41'],
    keyStage: 'IGCSE / GCSE (9–1)',
    examBoard: 'Pearson Edexcel International GCSE History (4HI1/02 • Option A3)',
    heading: 'The USA, 1918–41',
    seoTitle:
      'Pearson Edexcel International GCSE (4HI1) History: The USA 1918–41 | HistoryStep',
    metaDescription:
      'Complete Pearson Edexcel International GCSE History (4HI1/02 Option A3) revision and classroom lessons covering 1918–41: Roaring Twenties boom, flappers, Prohibition, KKK, Wall Street Crash, Dust Bowl, First and Second New Deals, and New Deal opposition. Zero SPaG marks.',
    priority: '0.9',
  },
  {
    unitId: 'igcse_edexcel_medicine',
    slug: 'edexcel-igcse-medicine-1848-1948',
    aliases: ['4hi1-medicine', 'edexcel-4hi1-medicine-1848-1948', 'igcse-medicine-1848-1948'],
    keyStage: 'IGCSE / GCSE (9–1)',
    examBoard: 'Pearson Edexcel International GCSE History (4HI1/02 • Option B2)',
    heading: 'Changes in medicine, c1848–c1948',
    seoTitle:
      'Pearson Edexcel International GCSE (4HI1) History: Changes in medicine, c1848–c1948 | HistoryStep',
    metaDescription:
      'Complete Pearson Edexcel International GCSE History (4HI1/02 Option B2) revision and classroom lessons covering c1848–c1948: Simpson, Nightingale, Chadwick, John Snow, Pasteur, Koch, Lister, Ehrlich, 1875 Act, Liberal reforms, WWI surgery, penicillin, immunisation, and the 1948 NHS. Zero SPaG marks.',
    priority: '0.9',
  },
  {
    unitId: 'igcse_edexcel_ww1',
    slug: 'edexcel-igcse-first-world-war-1905-1918',
    aliases: ['4hi1-ww1', 'edexcel-4hi1-ww1-1905-18', 'igcse-ww1-1905-18'],
    keyStage: 'IGCSE / GCSE (9–1)',
    examBoard: 'Pearson Edexcel International GCSE History (4HI1/02 • Option A1)',
    heading: 'The origins and course of the First World War, 1905–18',
    seoTitle:
      'Pearson Edexcel International GCSE (4HI1) History: First World War 1905–18 | HistoryStep',
    metaDescription:
      'Complete Pearson Edexcel International GCSE History (4HI1/02 Option A1) revision and classroom lessons covering 1905–18: alliances, naval race, Morocco, Balkans, Sarajevo, Schlieffen Plan, trench stalemate, Verdun, Somme, Passchendaele, Jutland, U-boats, convoys, blockade, US entry, Hundred Days, and Armistice. Zero SPaG marks.',
    priority: '0.9',
  },
  {
    unitId: 'cie_germany',
    slug: 'cambridge-igcse-germany-1918-1945',
    aliases: ['cie-0470-germany', 'cie-0977-germany', 'igcse-depth-study-b-germany-1918-45'],
    keyStage: 'IGCSE / GCSE (9–1)',
    examBoard: 'Cambridge IGCSE History (0470/0977 • Depth Study B)',
    heading: 'Germany, 1918–45',
    seoTitle:
      'Cambridge IGCSE History (0470/0977): Germany 1918–45 | HistoryStep',
    metaDescription:
      'Complete Cambridge IGCSE History (0470/0977) Depth Study B revision and classroom lessons covering Germany 1918–45: Weimar Republic, Stresemann, Great Depression, Hitler’s rise and dictatorship, police state, Holocaust, resistance, daily life, and Total War collapse. Zero SPaG marks.',
    priority: '0.9',
  },
  {
    unitId: 'cie_russia',
    slug: 'cambridge-igcse-russia-1905-1941',
    aliases: ['cie-0470-russia', 'cie-0977-russia', 'igcse-depth-study-c-russia-1905-41'],
    keyStage: 'IGCSE / GCSE (9–1)',
    examBoard: 'Cambridge IGCSE History (0470/0977 • Depth Study C)',
    heading: 'Russia, 1905–41',
    seoTitle:
      'Cambridge IGCSE History (0470/0977): Russia 1905–41 | HistoryStep',
    metaDescription:
      'Complete Cambridge IGCSE History (0470/0977) Depth Study C revision and classroom lessons covering Russia 1905–41: Tsarist autocracy, 1905 Revolution, 1917 revolutions, Civil War, NEP, Stalin’s rise, Great Purges, Gulags, collectivisation, Holodomor, Five-Year Plans, and daily life. Zero SPaG marks.',
    priority: '0.9',
  },
  {
    unitId: 'cie_usa',
    slug: 'cambridge-igcse-usa-1919-1941',
    aliases: ['cie-0470-usa', 'cie-0977-usa', 'igcse-depth-study-d-usa-1919-41'],
    keyStage: 'IGCSE / GCSE (9–1)',
    examBoard: 'Cambridge IGCSE History (0470/0977 • Depth Study D)',
    heading: 'The United States, 1919–41',
    seoTitle:
      'Cambridge IGCSE History (0470/0977): The USA 1919–41 | HistoryStep',
    metaDescription:
      'Complete Cambridge IGCSE History (0470/0977) Depth Study D revision and classroom lessons covering The USA 1919–41: 1920s boom, Henry Ford, Roaring Twenties, Prohibition, intolerance, Wall Street Crash, Great Depression, Dust Bowl, Hoover, and FDR’s New Deal. Zero SPaG marks.',
    priority: '0.9',
  },
  {
    unitId: 'cie_ww1',
    slug: 'cambridge-igcse-first-world-war-1914-1918',
    aliases: ['cie-0470-ww1', 'cie-0977-ww1', 'igcse-depth-study-a-ww1-1914-18'],
    keyStage: 'IGCSE / GCSE (9–1)',
    examBoard: 'Cambridge IGCSE History (0470/0977 • Depth Study A)',
    heading: 'The First World War, 1914–18',
    seoTitle:
      'Cambridge IGCSE History (0470/0977): First World War 1914–18 | HistoryStep',
    metaDescription:
      'Complete Cambridge IGCSE History (0470/0977) Depth Study A revision and classroom lessons covering The First World War 1914–18: Schlieffen Plan, trenches, Verdun, Somme, Passchendaele, Eastern Front, Gallipoli, Jutland, convoys, British & German home fronts, US entry, Hundred Days, and the 11 November 1918 Armistice. Zero SPaG marks.',
    priority: '0.9',
  },
  {
    unitId: 'aqa_cold_war',
    slug: 'aqa-gcse-cold-war-1945-1972',
    aliases: ['aqa-conflict-and-tension-east-west-1945-1972', 'aqa-8145-cold-war'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'AQA GCSE History (Paper 1 Sec B • 8145/1B/C)',
    heading: 'Conflict and Tension between East and West, 1945–1972',
    seoTitle: 'AQA GCSE Cold War (1945–1972) | Free Revision, Audio & PDFs',
    metaDescription:
      'Free AQA GCSE 8145/1B/C revision notes, studio audio, quizzes & printable PDFs for East & West 1945–1972: Berlin, Korea, Cuba, Prague & SALT I.',
    priority: '0.9',
  },
  {
    unitId: 'aqa_conflict_asia',
    slug: 'aqa-gcse-conflict-in-asia-1950-1975',
    aliases: ['aqa-conflict-and-tension-in-asia-1950-1975', 'aqa-8145-conflict-asia'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'AQA GCSE History (Paper 1 Sec B • 8145/1B/D)',
    heading: 'Conflict and Tension in Asia, 1950–1975',
    seoTitle: 'AQA GCSE Conflict in Asia (1950–1975) | Notes, Audio & PDFs',
    metaDescription:
      'Free AQA GCSE 8145/1B/D revision notes, studio audio, quizzes & printable PDFs for Korea & Vietnam 1950–1975: Inchon, Tet Offensive & Saigon.',
    priority: '0.9',
  },
  {
    unitId: 'aqa_health_people',
    slug: 'aqa-gcse-health-and-the-people-c1000-present',
    aliases: ['aqa-health-and-the-people', 'aqa-8145-health-people', 'britain-health-and-the-people'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'AQA GCSE History (Paper 2 Sec A • 8145/2A/A)',
    heading: 'Britain: Health and the People, c1000 to the Present Day',
    seoTitle: 'AQA GCSE Health & the People (c1000–Present) | Notes & PDFs',
    metaDescription:
      'Free AQA GCSE 8145/2A/A revision notes, studio audio, quizzes & printable PDFs for Health & the People: Black Death, Pasteur, Lister, Snow & NHS.',
    priority: '0.9',
  },
  {
    unitId: 'aqa_power_people',
    slug: 'aqa-gcse-power-and-the-people-c1170-present',
    aliases: ['aqa-power-and-the-people', 'aqa-8145-power-people', 'britain-power-and-the-people'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'AQA GCSE History (Paper 2 Sec A • 8145/2A/B)',
    heading: 'Britain: Power and the people: c1170 to the present day',
    seoTitle: 'AQA GCSE Power & the People (c1170–Present) | Notes & PDFs',
    metaDescription:
      'Free AQA GCSE 8145/2A/B revision notes, studio audio, quizzes & printable PDFs for Power & the People: Magna Carta, Civil War, Chartism & rights.',
    priority: '0.9',
  },
  {
    unitId: 'aqa_migration_empires',
    slug: 'aqa-gcse-migration-empires-and-the-people-c790-present',
    aliases: ['aqa-migration-and-empires', 'aqa-8145-migration-empires', 'britain-migration-empires-and-the-people'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'AQA GCSE History (Paper 2 Sec A • 8145/2A/C)',
    heading: 'Britain: Migration, empires and the people: c790 to the present day',
    seoTitle: 'AQA GCSE Migration, Empires & People | Notes, Audio & PDFs',
    metaDescription:
      'Free AQA GCSE 8145/2A/C revision notes, studio audio, quizzes & printable PDFs for Migration, Empires & the People c790–present: Empire & Windrush.',
    priority: '0.9',
  },
  {
    unitId: 'aqa_elizabethan_england',
    slug: 'aqa-gcse-elizabethan-england-c1568-1603',
    aliases: ['aqa-elizabethan-england', 'aqa-8145-elizabethan-england', 'elizabethan-england-c1568-1603'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'AQA GCSE History (Paper 2 Sec B • 8145/2B/C)',
    heading: 'Elizabethan England, c1568–1603',
    seoTitle: 'AQA GCSE Elizabethan England | Free Revision & Site Packs',
    metaDescription:
      'Free AQA GCSE 8145/2B/C revision notes, studio audio, quizzes & Historic Environment PDFs: Spanish Armada (2027), Kenilworth & Burghley.',
    priority: '0.9',
  },
  {
    unitId: 'aqa_norman_england',
    slug: 'aqa-gcse-norman-england-1066-1100',
    aliases: ['aqa-gcse-norman-england-c1066-c1100', 'aqa-norman-england', 'aqa-8145-norman-england', 'norman-england-c1066-c1100'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'AQA GCSE History (Paper 2 Sec B • 8145/2B/A)',
    heading: 'Norman England, c1066–c1100',
    seoTitle: 'AQA GCSE Norman England (1066–1100) | Notes & Site Packs',
    metaDescription:
      'Free AQA GCSE 8145/2B/A revision notes, studio audio, quizzes & Historic Environment PDFs: Hastings (2027), White Tower & Castle Acre.',
    priority: '0.9',
  },
  {
    unitId: 'migrants_britain',
    slug: 'gcse-migrants-in-britain-notting-hill',
    aliases: ['edexcel-migrants-in-britain', 'migrants-in-britain-c800-present'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 1 • Option 13)',
    heading: 'Migrants in Britain, c800–present & Notting Hill, c1948–c1970',
    seoTitle:
      'Migrants in Britain (c800–Present) & Notting Hill | Edexcel GCSE History Paper 1 | HistoryStep',
    metaDescription:
      'Complete Pearson Edexcel GCSE (9–1) History Paper 1 Option 13 revision and classroom lessons for Migrants in Britain, c800–present and Notting Hill, c1948–c1970: Viking York, Flemish & Walloon weavers, Huguenots, Irish Liverpool, Jewish East End, Bristol Bus Boycott, Leicester, Windrush, Claudia Jones, and the Mangrove Nine.',
    priority: '0.9',
  },
  {
    unitId: 'warfare_british_society',
    slug: 'gcse-warfare-and-british-society-london-ww2',
    aliases: ['edexcel-warfare-and-british-society', 'warfare-and-british-society-c1250-present', 'london-second-world-war-1939-45'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 1 • Option 12)',
    heading: 'Warfare and British society, c1250–present & London and the Second World War, 1939–45',
    seoTitle:
      'Warfare and British Society (c1250–Present) & London WWII | Edexcel GCSE History Paper 1 | HistoryStep',
    metaDescription:
      'Complete Pearson Edexcel GCSE (9–1) History Paper 1 Option 12 revision and classroom lessons for Warfare and British society, c1250–present and London and the Second World War, 1939–45: Falkirk, Agincourt, New Model Army, Naseby, Waterloo, Balaclava, Cardwell, the Somme, Iraq 2003, and the London Blitz.',
    priority: '0.9',
  },
  {
    unitId: 'henry_viii_ministers',
    slug: 'gcse-henry-viii-and-his-ministers-1509-1540',
    aliases: ['edexcel-henry-viii-ministers', 'henry-viii-and-his-ministers-1509-40'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 2 • Option B3)',
    heading: 'Henry VIII and his Ministers, 1509–40',
    seoTitle:
      'Henry VIII & his Ministers (1509–40) | Edexcel GCSE History Paper 2 | HistoryStep',
    metaDescription:
      'Complete Pearson Edexcel GCSE (9–1) History Paper 2 Option B3 revision and classroom lessons for Henry VIII and his Ministers, 1509–40: Cardinal Wolsey, Amicable Grant, Treaty of London, Catherine of Aragon, Break with Rome, Thomas Cromwell, Dissolution of the Monasteries, and Pilgrimage of Grace.',
    priority: '0.9',
  },
  {
    unitId: 'richard_and_john',
    slug: 'gcse-richard-i-and-king-john-1189-1216',
    aliases: ['edexcel-richard-and-john', 'king-richard-i-and-king-john-1189-1216'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 2 • Option B2)',
    heading: 'The reigns of King Richard I and King John, 1189–1216',
    seoTitle:
      'King Richard I & King John (1189–1216) | Edexcel GCSE History Paper 2 | HistoryStep',
    metaDescription:
      'Complete Pearson Edexcel GCSE (9–1) History Paper 2 Option B2 revision and classroom lessons for King Richard I and King John, 1189–1216: feudal society, medieval towns, antisemitism, Third Crusade, Richard’s ransom, loss of Normandy, Papal Interdict, Battle of Bouvines, Magna Carta, and the First Barons’ War.',
    priority: '0.9',
  },
  {
    unitId: 'anglo_saxon_norman',
    slug: 'gcse-anglo-saxon-norman-england-1060-1088',
    aliases: ['edexcel-anglo-saxon-norman', 'anglo-saxon-and-norman-england-c1060-88'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 2 • Option B1)',
    heading: 'Anglo-Saxon and Norman England, c1060–88',
    seoTitle: 'Edexcel GCSE Anglo-Saxon & Norman England | Notes & PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, quizzes & printable PDFs for Anglo-Saxon & Norman England c1060–88: Hastings, feudalism & Domesday.',
    priority: '0.9',
  },
  {
    unitId: 'spain_new_world',
    slug: 'gcse-spain-new-world-1490-1555',
    aliases: ['edexcel-spain-new-world', 'spain-and-the-new-world-c1490-c1555'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 2 • Option P1)',
    heading: 'Spain and the ‘New World’, c1490–c1555',
    seoTitle: 'Edexcel GCSE Spain & the New World (1490–1555) | Notes & PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, maps & printable PDFs for Spain and the New World c1490–1555: Columbus, Cortés, Pizarro & Potosí.',
    priority: '0.9',
  },
  {
    unitId: 'british_america',
    slug: 'gcse-british-america-1713-1783',
    aliases: ['edexcel-british-america', 'british-america-1713-83'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 2 • Option P2)',
    heading: 'British America, 1713–83: empire and revolution',
    seoTitle: 'Edexcel GCSE British America (1713–83) | Notes, Audio & PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, d3-geo maps & printable PDFs for British America 1713–83: piracy, Stono, Pontiac, Revolution & Loyalists.',
    priority: '0.9',
  },
  {
    unitId: 'american_west',
    slug: 'gcse-american-west-1835-1895',
    aliases: ['edexcel-american-west', 'the-american-west-c1835-c1895'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 2 • Option P3)',
    heading: 'The American West, c. 1835–1895',
    seoTitle: 'Edexcel GCSE American West (1835–1895) | Notes, Audio & PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, quizzes & printable PDFs for The American West c1835–95: Plains peoples, trails, ranching & Dawes Act.',
    priority: '0.9',
  },
  {
    unitId: 'gcse_cold_war',
    slug: 'gcse-cold-war-1941-1991',
    aliases: ['edexcel-cold-war', 'superpower-relations-1941-1991'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 2 • Option P4)',
    heading: 'Superpower Relations and the Cold War, 1941–91',
    seoTitle: 'Edexcel GCSE Cold War (1941–1991) | Free Revision & PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, quizzes & printable PDFs for Cold War 1941–91: Berlin, Cuba, Prague Spring, Détente & USSR collapse.',
    priority: '0.9',
  },
  {
    unitId: 'cme_new',
    slug: 'conflict-in-the-middle-east',
    aliases: ['middle-east-1945-1995'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 2)',
    heading: 'Conflict in the Middle East, 1945–95',
    seoTitle: 'Edexcel GCSE Conflict in the Middle East | Notes & PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, quizzes & printable PDFs for Middle East 1945–95: Israel, Suez, Six-Day War, Camp David & Oslo.',
    priority: '0.9',
  },
  {
    unitId: 'russia_soviet_union',
    slug: 'russia-and-the-soviet-union',
    aliases: ['russia-soviet-union-1917-1941'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 3)',
    heading: 'Russia and the Soviet Union, 1917–41',
    seoTitle: 'Edexcel GCSE Russia & Soviet Union (1917–41) | Notes & PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, quizzes & printable PDFs for Russia 1917–41: revolutions, Civil War, NEP, purges & Five-Year Plans.',
    priority: '0.9',
  },
  {
    unitId: 'maos_china',
    slug: 'maos-china-1945-1976',
    aliases: ['maos-china', 'china-1945-1976'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 3)',
    heading: 'Mao’s China, 1945–76',
    seoTitle: 'Edexcel GCSE Mao’s China (1945–76) | Notes, Audio & PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, quizzes & printable PDFs for Mao’s China 1945–76: Civil War, Great Leap Forward & Cultural Revolution.',
    priority: '0.9',
  },
  {
    unitId: 'weimar_nazi_germany',
    slug: 'weimar-nazi-germany',
    aliases: ['weimar-and-nazi-germany'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 3)',
    heading: 'Weimar and Nazi Germany, 1918–39',
    seoTitle: 'Edexcel GCSE Weimar & Nazi Germany (1918–39) | Notes & PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, quizzes & printable PDFs for Weimar & Nazi Germany 1918–39: Hitler’s rise, dictatorship & sources.',
    priority: '0.9',
  },
  {
    unitId: 'usa',
    slug: 'usa-1954-1975',
    aliases: ['usa-conflict-home-and-abroad'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Pearson Edexcel GCSE History (Paper 3)',
    heading: 'Conflict at Home and Abroad: The USA, 1954–75',
    seoTitle: 'Edexcel GCSE USA (1954–75): Civil Rights & Vietnam | PDFs',
    metaDescription:
      'Free Edexcel GCSE revision notes, studio audio, quizzes & printable PDFs for USA 1954–75: Civil Rights, MLK, Black Power & the Vietnam War.',
    priority: '0.9',
  },

  // Key Stage 4: Cambridge OCR GCSE (9–1) Ancient History (J198)
  {
    unitId: 'ocr_persian_empire',
    slug: 'ocr-persian-empire',
    aliases: ['persian-empire-559-465-bc', 'j198-persian-empire'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Cambridge OCR GCSE Ancient History (J198/01 • Section A)',
    heading: 'The Persian Empire, 559–465 BC',
    seoTitle:
      'The Persian Empire (559–465 BC) | OCR GCSE Ancient History J198/01 Revision | HistoryStep',
    metaDescription:
      'Accessible Cambridge OCR GCSE (9–1) Ancient History J198/01 revision and lessons for The Persian Empire, 559–465 BC: Cyrus the Great, Cambyses II, Darius I, Xerxes I, unseen passage drills, and green-quoted full-mark model answers.',
    priority: '0.9',
  },
  {
    unitId: 'ocr_alexander',
    slug: 'ocr-alexander-the-great',
    aliases: ['alexander-the-great-356-323-bc', 'j198-alexander'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Cambridge OCR GCSE Ancient History (J198/01 • Section D)',
    heading: 'Alexander the Great, 356–323 BC',
    seoTitle:
      'Alexander the Great (356–323 BC) | OCR GCSE Ancient History J198 Prescribed Sources & Revision | HistoryStep',
    metaDescription:
      'Interactive Cambridge OCR GCSE (9–1) Ancient History J198/01 Depth Study for Alexander the Great, 356–323 BC—modern-English prescribed set sources (Plutarch, Arrian, Diodorus), 3D coin hotspots, and green-quoted WAGOLLs.',
    priority: '0.9',
  },
  {
    unitId: 'ocr_foundations_of_rome',
    slug: 'ocr-foundations-of-rome',
    aliases: ['foundations-of-rome-753-440-bc', 'j198-foundations-of-rome'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Cambridge OCR GCSE Ancient History (J198/02 • Section A)',
    heading: 'The Foundations of Rome: From Kingship to Republic, 753–440 BC',
    seoTitle:
      'The Foundations of Rome (753–440 BC) | OCR GCSE Ancient History J198/02 Revision | HistoryStep',
    metaDescription:
      'Complete Cambridge OCR GCSE (9–1) Ancient History J198/02 Longer Period Study for The Foundations of Rome, 753–440 BC: Legendary Kings, Etruscan Tarquins, Early Republic, Conflict of the Orders, and Myth vs Archaeology.',
    priority: '0.9',
  },
  {
    unitId: 'ocr_cleopatra',
    slug: 'ocr-cleopatra',
    aliases: ['cleopatra-rome-and-egypt-69-30-bc', 'j198-cleopatra'],
    keyStage: 'GCSE (9–1)',
    examBoard: 'Cambridge OCR GCSE Ancient History (J198/02 • Section C)',
    heading: 'Cleopatra: Rome and Egypt, 69–30 BC',
    seoTitle:
      'Cleopatra: Rome & Egypt (69–30 BC) | OCR GCSE Ancient History J198 Prescribed Sources & Revision | HistoryStep',
    metaDescription:
      'Interactive Cambridge OCR GCSE (9–1) Ancient History J198/02 Depth Study for Cleopatra: Rome and Egypt, 69–30 BC—modern-English prescribed set sources, Ptolemaic & Roman coinage hotspots, and green-quoted WAGOLLs.',
    priority: '0.9',
  },

  // Key Stage 3: UK National Curriculum History
  {
    unitId: 'medieval_england',
    slug: 'medieval-england',
    aliases: ['medieval-england-1066-1485'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Medieval England: Power, Plague & Rebellion (1066–1485)',
    seoTitle: 'KS3 Medieval England (1066–1485) | Free Notes, Audio & PDFs',
    metaDescription:
      'Free KS3 History revision notes, studio audio, quizzes & printable PDFs for Medieval England 1066–1485: Hastings, Becket, Magna Carta & Black Death.',
    priority: '0.85',
  },
  {
    unitId: 'monarchy_religion_power',
    slug: 'tudors-stuarts-parliament',
    aliases: ['monarchy-religion-power', 'crown-church-parliament'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Crown, Church, or Parliament? Tudors & Stuarts (1517–1689)',
    seoTitle: 'KS3 Tudors & Stuarts (1517–1689) | Free Notes, Audio & PDFs',
    metaDescription:
      'Free KS3 History revision notes, studio audio, quizzes & printable PDFs for Tudors & Stuarts: Henry VIII, Elizabeth I, Civil War & 1688.',
    priority: '0.85',
  },
  {
    unitId: 'water_and_sanitation',
    slug: 'water-and-sanitation',
    aliases: ['public-health-through-time'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 Thematic Study',
    heading: 'Water, Public Health & Sanitation Through Time',
    seoTitle:
      'Water and Sanitation Through Time | KS3 Thematic History Lessons & Revision | HistoryStep',
    metaDescription:
      'Interactive UK Key Stage 3 thematic History unit tracing water and public health from Roman aqueducts and medieval monasteries to John Snow’s 1854 cholera map, the Great Stink, and Joseph Bazalgette’s London sewers.',
    priority: '0.85',
  },
  {
    unitId: 'first_british_empire',
    slug: 'first-british-empire',
    aliases: [
      'british-empire-1600-1783',
      'british-empire-1600-1838',
      'ks3-transatlantic-slave-trade-abolition',
      'slavery-and-abolition-ks3',
    ],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'The First British Empire: Slavery, Resistance & Abolition (1600–1838)',
    seoTitle:
      'First British Empire: Slavery, Resistance & Abolition (1600–1838) | KS3 History | HistoryStep',
    metaDescription:
      'Interactive UK Key Stage 3 History lessons, archival sources, audio read-alouds, and retrieval quizzes on the First British Empire (1600–1838): Mughal Bengal, the Transatlantic Slave Trade & Zong Trial, Queen Nanny’s Maroons, the American Revolution, the Haitian Revolution, 1807 Abolition, and 1833–1838 Emancipation.',
    priority: '0.85',
  },
  {
    unitId: 'industrialisation_and_empire',
    slug: 'industrial-revolution',
    aliases: ['industrialisation-and-empire'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'The Industrial Revolution: Steam, Labour & Protest (1750–1872)',
    seoTitle:
      'The Industrial Revolution (1750–1872) | KS3 History Lessons & Revision | HistoryStep',
    metaDescription:
      'Interactive UK Key Stage 3 History lessons, primary sources, studio audio read-alouds, and retrieval quizzes on Britain’s Industrial Revolution (1750–1872): steam power, factory conditions, Peterloo, Chartism, and democratic reform.',
    priority: '0.85',
  },
  {
    unitId: 'second_british_empire',
    slug: 'second-british-empire',
    aliases: ['british-empire-1783-1914', 'british-empire-1783-1965', 'decolonisation-india-africa-ks3'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'The Second British Empire & Decolonisation (1783–1965)',
    seoTitle:
      'The Second British Empire & Decolonisation (1783–1965) | KS3 History | HistoryStep',
    metaDescription:
      'Interactive UK Key Stage 3 History lessons, primary sources, and retrieval quizzes on the Second British Empire and Decolonisation (1783–1965): Portsmouth naval supremacy, Indian de-industrialisation, the 1857 Rebellion, the Scramble for Africa, Naoroji’s Drain of Wealth, India 1947 Partition, the 1956 Suez Crisis, and Africa’s Wind of Change.',
    priority: '0.85',
  },
  {
    unitId: 'australia',
    slug: 'history-of-australia',
    aliases: ['australia-1770-1901'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 World History',
    heading: 'The History of Australia: First Nations, Colonisation & Resistance (1770–1901)',
    seoTitle: 'KS3 History of Australia (1770–1901) | Notes, Audio & PDFs',
    metaDescription:
      'Free KS3 History revision notes, studio audio, quizzes & printable PDFs for Australia 1770–1901: First Nations, Frontier Wars, Gold Rush & Federation.',
    priority: '0.85',
  },
  {
    unitId: 'great_war',
    slug: 'causes-of-world-war-1',
    aliases: ['causes-of-the-great-war'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Causes of the First World War (1871–1914)',
    seoTitle: 'KS3 Causes of World War One (1871–1914) | Notes & PDFs',
    metaDescription:
      'Free KS3 History revision notes, studio audio, quizzes & printable PDFs for Causes of WW1: alliances, naval race, Sarajevo & the July Crisis 1914.',
    priority: '0.85',
  },
  {
    unitId: 'great_war_part2',
    slug: 'first-world-war-1914-1919',
    aliases: ['course-of-the-great-war'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'The First World War: Trenches, Empire & Aftermath (1914–1919)',
    seoTitle: 'KS3 First World War (1914–1919) | Free Notes, Audio & PDFs',
    metaDescription:
      'Free KS3 History revision notes, studio audio, quizzes & printable PDFs for WW1 1914–19: trenches, Western Front, Empire troops & Versailles.',
    priority: '0.85',
  },
  {
    unitId: 'interwar_ww2',
    slug: 'interwar-dictatorships-second-world-war-1919-1945',
    aliases: ['ks3-ww2', 'interwar-and-ww2'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Interwar Dictatorships & The Second World War (1919–1945)',
    seoTitle:
      'Interwar Dictatorships & WWII (1919–1945) | KS3 History Lessons, Sources & Revision | HistoryStep',
    metaDescription:
      'Interactive UK Key Stage 3 History lessons, primary sources, audio read-alouds, and retrieval quizzes on Interwar Dictatorships and the Second World War (1919–1945): collapse of democracy, appeasement, 1940 survival, Stalingrad, El Alamein, D-Day, Commonwealth forces, and Pacific 1945.',
    priority: '0.85',
  },
  {
    unitId: 'ks3_migration_britain',
    slug: 'migration-to-britain-through-time-ad-43-1905',
    aliases: ['ks3-migration-britain', 'migration-britain-year-7'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Migration to Britain Through Time (c. AD 43–1905)',
    seoTitle:
      'Migration to Britain (c. AD 43–1905) | KS3 History Lessons & Sources | HistoryStep',
    metaDescription:
      'Interactive Year 7 UK Key Stage 3 History lessons, primary sources, Natural Earth GIS maps, and Core KS3 workbooks covering Roman frontier diversity, medieval arrivals, Black Tudors, Huguenots, Equiano, Sancho, Ayahs, Lascars, Irish Famine, East End Jewish refugees, and the 1905 Aliens Act.',
    priority: '0.85',
  },
  {
    unitId: 'stuarts_civil_war',
    slug: 'stuarts-civil-war-witchcraft-1603-1689',
    aliases: ['stuarts-civil-war', 'world-turned-upside-down-1603-1689'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'A World Turned Upside Down: Stuarts, Civil War, Witchcraft & 1689 (1603–1689)',
    seoTitle:
      'Stuarts, Civil War, Witchcraft & 1689 | KS3 History Lessons & Sources | HistoryStep',
    metaDescription:
      'Interactive Year 8 UK Key Stage 3 History lessons, primary sources, and Natural Earth GIS maps across the Three Kingdoms (Scotland, Ireland, and England): James VI & I, Gunpowder Plot, Civil War, Levellers, Witchcraft Trials, Cromwell in Ireland, Plague, Fire, and the 1689 Bill of Rights.',
    priority: '0.85',
  },
  {
    unitId: 'ks3_local_history_detective',
    slug: 'ks3-local-history-detective',
    aliases: ['local-history-detective-ks3', 'ks3-local-history-toolkit'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Local History Detective Toolkit: Landscapes, Archives & Public Memory',
    seoTitle:
      'KS3 Local History Detective Toolkit | Maps, Census, Oral History & Monuments | HistoryStep',
    metaDescription:
      'Modular Years 7–9 KS3 local history toolkit using five real UK regional exemplars — Milton Keynes, Dundee, Belfast, Cardiff’s Butetown, and Bristol alongside Edinburgh — paired with zero-server ?town=/?school= customisation and free five-minute UK archive tools.',
    priority: '0.85',
  },
  {
    unitId: 'pre_1066_britain',
    slug: 'ks3-pre-1066-britain',
    aliases: ['before-1066-ks3', 'pre-1066-britain'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Before 1066: Thinking Like a Historian & Early Britain',
    seoTitle:
      'Before 1066 | KS3 Year 7 History Induction, Iron Age, Romans, Anglo-Saxons & Vikings | HistoryStep',
    metaDescription:
      'Year 7 Autumn 1 KS3 History induction teaching chronology, provenance, inference, interpretations, and significance through the Battersea Shield, Bath curse tablets, Sutton Hoo, Offa’s gold dinar, Alfred and Æthelflæd, Cnut’s North Sea Empire, and Emma of Normandy’s England on 5 January 1066.',
    priority: '0.85',
  },
  {
    unitId: 'medieval_lives_and_wars',
    slug: 'ks3-medieval-lives-and-wars',
    aliases: ['medieval-lives-and-wars', 'wars-of-the-roses-ks3'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Medieval Lives, Faith, Women & Divided Kingdoms (1100–1485)',
    seoTitle:
      'Medieval Lives & Wars (1100–1485) | KS3 Year 7 Faith, Women, Four Nations & Bosworth | HistoryStep',
    metaDescription:
      'Year 7 KS3 History closing Ofsted’s missing 15th century: parish calendars and church-ales, Eleanor of Aquitaine, Margery Kempe and Margaret Paston, Wales and Scotland (Cyfraith Hywel, Bannockburn, Arbroath, Glyndŵr), Agincourt and Joan of Arc, and Bosworth 1485 archaeology.',
    priority: '0.85',
  },
  {
    unitId: 'early_modern_empires',
    slug: 'ks3-early-modern-empires',
    aliases: ['early-modern-empires', 'gunpowder-oceanic-empires-ks3'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Gunpowder & Oceanic Empires (c. 1450–1750)',
    seoTitle:
      'Gunpowder & Oceanic Empires (c. 1450–1750) | KS3 Year 8 Ottomans, Mughals, Ming–Qing & Americas | HistoryStep',
    metaDescription:
      'Year 8 KS3 History global depth unit: Ottoman Istanbul & Hurrem Sultan, Mughal India under Akbar & Nur Jahan before British rule, Ming–Qing China & silver flows, Gutenberg’s press & Islamic-to-European science, Aztec & Inca worlds, and why Asia led world output in 1700.',
    priority: '0.85',
  },
  {
    unitId: 'russia_china_revolutions',
    slug: 'ks3-russia-china-revolutions',
    aliases: ['russia-china-revolutions', 'revolutions-of-the-east-ks3'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Revolutions of the East: Russia & China (1900–1976)',
    seoTitle:
      'Revolutions of the East: Russia & China (1900–1976) | KS3 Year 9 Russian & Chinese Revolutions | HistoryStep',
    metaDescription:
      'Year 9 KS3 History comparative depth unit: 1917 Russian Revolutions, Stalin’s Five-Year Plans, collectivisation & the Holodomor, fall of the Qing & Mao’s 1949 victory, China’s 1950 Marriage Law & Great Leap Forward, Cultural Revolution youth, and comparing revolution from above and below.',
    priority: '0.85',
  },
  {
    unitId: 'medieval_world_connected',
    slug: 'medieval-world-connected-baghdad-silk-roads-crusades-mali-900-1500',
    aliases: ['ks3-medieval-world', 'mansa-musa-mali-silk-roads'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'The Medieval World Connected: Baghdad, Silk Roads, Crusades & Mali (c. 900–1500)',
    seoTitle:
      'The Medieval World Connected (c. 900–1500) | KS3 History Lessons & Sources | HistoryStep',
    metaDescription:
      'Interactive UK Key Stage 3 History enquiries, primary sources, audio read-alouds, and Core KS3 workbooks on Baghdad, Cairo & Córdoba, Silk Roads & Monsoon Seas, the Crusades & Outremer, Mansa Musa’s Mali, Songhai, Benin, and Great Zimbabwe.',
    priority: '0.85',
  },
  {
    unitId: 'age_of_revolutions',
    slug: 'age-of-revolutions-votes-for-women-1789-1928',
    aliases: ['french-revolution-napoleon', 'votes-for-women-suffragettes'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Age of Revolutions & Votes for Women (1789–1928)',
    seoTitle:
      'Age of Revolutions & Votes for Women (1789–1928) | KS3 History Lessons & Sources | HistoryStep',
    metaDescription:
      'Interactive UK Key Stage 3 History enquiries, primary sources, audio tours, and Core KS3 workbooks on the French Revolution, 1794 Abolition, Napoleon, 1830–1848 barricades, Chartism, Suffragists, Suffragettes, and Equal Franchise 1928.',
    priority: '0.85',
  },
  {
    unitId: 'the_shoah',
    slug: 'the-holocaust-shoah',
    aliases: ['the-shoah'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 Mandatory Study',
    heading: 'The Shoah (The Holocaust, 1933–1945)',
    seoTitle:
      'The Shoah (The Holocaust, 1933–1945) | KS3 History Lessons & Primary Sources | HistoryStep',
    metaDescription:
      'Historical enquiry for UK Key Stage 3 History on the Shoah (Holocaust): pre-war Jewish life across Europe, Nazi persecution, ghettoisation, the Final Solution, Jewish resistance, liberation, and survivor testimony.',
    priority: '0.85',
  },
  {
    unitId: 'cold_war',
    slug: 'cold-war-1945-1991',
    aliases: ['ks3-cold-war', 'superpower-relations-cold-war'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'The Cold War: Ideologies, Flashpoints & Collapse (1945–1991)',
    seoTitle: 'KS3 Cold War (1945–1991) | Free Notes, Audio & PDFs',
    metaDescription:
      'Free KS3 History revision notes, studio audio, quizzes & printable PDFs for Cold War 1945–91: Berlin Wall, Cuba, Vietnam, Détente & USSR collapse.',
    priority: '0.85',
  },
  {
    unitId: 'post_war_britain',
    slug: 'post-war-britain',
    aliases: ['modern-britain-1900-present'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History',
    heading: 'Rights, Protest & Post-War Britain (1900–Present)',
    seoTitle:
      'Rights, Protest & Post-War Britain (1900–Present) | KS3 History Revision | HistoryStep',
    metaDescription:
      'Interactive UK Key Stage 3 History lessons, primary sources, audio read-alouds, and retrieval quizzes on Modern & Post-War Britain: Suffragettes, creation of the Welfare State and NHS, the Windrush generation, and civil rights.',
    priority: '0.85',
  },
  {
    unitId: 'us_civil_rights',
    slug: 'us-civil-rights',
    aliases: ['us-civil-rights-global-protest-1954-1968'],
    keyStage: 'Key Stage 3',
    examBoard: 'UK National Curriculum Key Stage 3 History (Year 9)',
    heading: 'US Civil Rights & Global Protest (1954–1968)',
    seoTitle:
      'US Civil Rights & Global Protest (1954–1968) | KS3 History Revision | HistoryStep',
    metaDescription:
      'Interactive Year 9 KS3 History lessons, primary sources, Edge Neural audio, and retrieval quizzes on US Civil Rights (1954–1968): Jim Crow, Brown v. Board, Montgomery Bus Boycott, Sit-Ins, Birmingham, Selma, Black Power, and Britain’s 1963 Bristol Bus Boycott.',
    priority: '0.85',
  },

  // Key Stage 1: Infant Primary History (Ages 5–7)
  {
    unitId: 'ks1_toys_homes_seaside',
    slug: 'ks1-toys-homes-seaside',
    aliases: ['toys-past-and-present-ks1', 'changes-within-living-memory-ks1'],
    keyStage: 'Key Stage 1',
    examBoard: 'UK National Curriculum Key Stage 1 Primary History',
    heading: 'Toys, Homes & Seaside Holidays — Year 1 History',
    seoTitle:
      'KS1 Toys, Homes & Seaside | Free Lessons, Audio & Print Packs',
    metaDescription:
      'Free Year 1 KS1 History unit on living memory: old toys, homes & seaside holidays with British Carpet Story audio, slides & printable packs.',
    priority: '0.85',
  },
  {
    unitId: 'ks1_local_history_doorstep',
    slug: 'ks1-local-history-doorstep',
    aliases: ['local-history-ks1', 'royal-postboxes-ks1'],
    keyStage: 'Key Stage 1',
    examBoard: 'UK National Curriculum Key Stage 1 Primary History',
    heading: 'History on Our Doorstep (Local Clues & Royal Postboxes) — Year 1',
    seoTitle:
      'KS1 Local History & Postboxes | Free Lessons & Print Packs',
    metaDescription:
      'Free Year 1 KS1 local history unit exploring VR–CIIIR royal postboxes, Victorian schools, old maps & steam trains, with audio & print packs.',
    priority: '0.85',
  },
  {
    unitId: 'ks1_castles_and_monarchs',
    slug: 'ks1-castles-and-monarchs',
    aliases: ['castles-kings-and-queens-ks1', 'monarchs-ks1'],
    keyStage: 'Key Stage 1',
    examBoard: 'UK National Curriculum Key Stage 1 Primary History',
    heading: 'Castles, Kings & Queens (1066–Today) — Year 1 History',
    seoTitle:
      'KS1 Castles, Kings & Queens | Free Lessons, Audio & PDFs',
    metaDescription:
      'Free Year 1 KS1 History unit on castle life, moats, Great Halls, Elizabeth I, Victoria, Elizabeth II & Charles III, with audio & print packs.',
    priority: '0.85',
  },
  {
    unitId: 'ks1_great_fire_of_london',
    slug: 'ks1-great-fire-of-london',
    aliases: ['great-fire-of-london-ks1', 'year-2-great-fire-of-london'],
    keyStage: 'Key Stage 1',
    examBoard: 'UK National Curriculum Key Stage 1 Primary History',
    heading: 'The Great Fire of London (1666) — Year 2 History',
    seoTitle:
      'KS1 Great Fire of London (1666) | Free Audio & Print Packs',
    metaDescription:
      'Free Year 2 KS1 History unit on the 1666 Great Fire of London: British Carpet Story audio, editable slides, Floorbook sheets & museum archives.',
    priority: '0.85',
  },
  {
    unitId: 'ks1_nurses_who_changed_history',
    slug: 'ks1-nurses-nightingale-seacole',
    aliases: ['florence-nightingale-mary-seacole-ks1', 'ks1-nurses-who-changed-history'],
    keyStage: 'Key Stage 1',
    examBoard: 'UK National Curriculum Key Stage 1 Primary History',
    heading: 'Nurses & Healers: Florence Nightingale & Mary Seacole (1854–1860) — Year 2',
    seoTitle:
      'KS1 Nightingale & Mary Seacole | Free Audio & Print Packs',
    metaDescription:
      'Free Year 2 KS1 History unit comparing Florence Nightingale and Mary Seacole with British Carpet Story audio, Floorbook packs & museum sources.',
    priority: '0.85',
  },
  {
    unitId: 'ks1_pioneers_flight_exploration',
    slug: 'ks1-pioneers-of-flight',
    aliases: ['wright-brothers-moon-landing-ks1', 'ks1-pioneers-flight-exploration'],
    keyStage: 'Key Stage 1',
    examBoard: 'UK National Curriculum Key Stage 1 Primary History',
    heading: 'Up, Up & Away! Pioneers of Flight & Exploration (1903–1969) — Year 2',
    seoTitle:
      'KS1 Pioneers of Flight & Space | Free Audio & Print Packs',
    metaDescription:
      'Free Year 2 KS1 History unit on the Wright Brothers, Bessie Coleman, Amelia Earhart, Katherine Johnson & Apollo 11, with audio & print packs.',
    priority: '0.85',
  },

  // Key Stage 2: Primary History
  {
    unitId: 'ks2_stone_to_iron_age',
    slug: 'ks2-stone-age-to-iron-age',
    aliases: ['stone-age-to-iron-age-ks2', 'primary-stone-age-bronze-age-iron-age'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary History',
    heading: 'Stone Age to Iron Age Britain — Hunter-Gatherers to Hillforts (c. 800,000 BC–AD 43)',
    seoTitle:
      'KS2 Stone Age to Iron Age Britain | Skara Brae, Stonehenge, Must Farm & Hillforts | HistoryStep',
    metaDescription:
      'Age-calibrated UK Key Stage 2 Primary History lessons, classroom textbook, pupil workbook, and retrieval quizzes for Stone Age to Iron Age Britain: Doggerland, Star Carr, Skara Brae, Stonehenge, the Amesbury Archer, Must Farm, and Maiden Castle.',
    priority: '0.85',
  },
  {
    unitId: 'ks2_romans',
    slug: 'ks2-romans-in-britain',
    aliases: ['primary-romans-in-britain', 'romans-ks2'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary History',
    heading: 'The Romans in Britain: Invasion, Resistance & Legacy (55 BC–AD 410)',
    seoTitle:
      'KS2 Romans in Britain | Primary History Lessons, Artefacts & Quizzes | HistoryStep',
    metaDescription:
      'Age-calibrated UK Key Stage 2 Primary History lessons, commercial-safe museum artefacts, dual-scaffolded worksheets, and retrieval quizzes for Roman Britain: Iron Age Celts, Claudius AD 43, Boudicca, Hadrian\'s Wall, Vindolanda, Roman Baths, and Roman Legacy.',
    priority: '0.85',
  },
  {
    unitId: 'ks2_anglo_saxons_vikings',
    slug: 'ks2-anglo-saxons-and-vikings',
    aliases: ['anglo-saxons-vikings-ks2', 'primary-anglo-saxons-and-vikings'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary History',
    heading: 'Anglo-Saxons & Vikings — Struggle for the Kingdom of England (AD 410–1066)',
    seoTitle:
      'KS2 Anglo-Saxons & Vikings (AD 410–1066) | Sutton Hoo, Lindisfarne, Alfred the Great & 1066 | HistoryStep',
    metaDescription:
      'Complete UK Key Stage 2 Primary History lessons, classroom textbook, pupil workbook, and retrieval quizzes for Anglo-Saxons and Vikings (AD 410–1066): West Stow, Sutton Hoo, Lindisfarne AD 793, Alfred the Great, Jorvik, Athelstan, Cnut, and 1066.',
    priority: '0.85',
  },
  {
    unitId: 'ks2_ww2',
    slug: 'ks2-world-war-2',
    aliases: ['primary-ww2-home-front'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary History',
    heading: 'World War II & The Home Front (1939–1945)',
    seoTitle:
      'KS2 World War II & The Home Front | Primary History Lessons, Audio & Quizzes | HistoryStep',
    metaDescription:
      'Age-calibrated UK Key Stage 2 Primary History lessons, studio audio read-aloud stories, authentic visual sources, and retrieval quizzes for World War II: Evacuation, the Blitz, Rationing, Battle of Britain, Kindertransport, and VE Day.',
    priority: '0.85',
  },
  {
    unitId: 'ks2_ancient_egypt',
    slug: 'ks2-ancient-egypt',
    aliases: ['ancient-egypt-ks2', 'primary-ancient-egypt'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary History',
    heading: 'Ancient Egypt — The River Nile, Pyramids, Pharaohs & The Afterlife (c. 3100–30 BC)',
    seoTitle:
      'KS2 Ancient Egypt | River Nile, Giza Pyramids, Hieroglyphs & Tutankhamun | HistoryStep',
    metaDescription:
      'Complete UK Key Stage 2 Primary History lessons, classroom textbook, pupil workbook, and retrieval quizzes for Ancient Egypt (c. 3100–30 BC): River Nile, Giza Pyramids, Rosetta Stone, Mummies, Hatshepsut, Ramesses II, Tutankhamun, and Cleopatra.',
    priority: '0.85',
  },
  {
    unitId: 'ks2_ancient_greece',
    slug: 'ks2-ancient-greece',
    aliases: ['ancient-greece-ks2', 'primary-ancient-greece'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary History',
    heading: 'Ancient Greece — City-States, Democracy, Myths & Lasting Legacy (c. 800–146 BC)',
    seoTitle:
      'KS2 Ancient Greece | Athens vs Sparta, Olympic Games, Myths & Legacy | HistoryStep',
    metaDescription:
      'Complete UK Key Stage 2 Primary History lessons, classroom textbook, pupil workbook, and retrieval quizzes for Ancient Greece (c. 800–146 BC): Poleis, Athens vs Sparta, 776 BC Olympics, Marathon, Salamis, Socrates, Hippocrates, and Alexander the Great.',
    priority: '0.85',
  },
  {
    unitId: 'ks2_early_islamic_baghdad',
    slug: 'ks2-early-islamic-civilisation-baghdad',
    aliases: ['early-islamic-baghdad-ks2', 'baghdad-ad-900-ks2'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary History',
    heading: 'Early Islamic Civilisation — Round City of Baghdad, Silk Roads & House of Wisdom (c. AD 750–1258)',
    seoTitle:
      'KS2 Early Islamic Civilisation (Baghdad c. AD 900) | House of Wisdom & Silk Roads | HistoryStep',
    metaDescription:
      'Complete UK Key Stage 2 Primary History lessons, classroom textbook, pupil workbook, and retrieval quizzes for Early Islamic Civilisation c. AD 900: Round City of Baghdad, House of Wisdom, al-Khwarizmi, Astrolabes, Silk Roads, and Viking Dirhams.',
    priority: '0.85',
  },
  {
    unitId: 'ks2_maya_civilisation',
    slug: 'ks2-ancient-maya-civilisation',
    aliases: ['maya-civilisation-ks2', 'ancient-maya-ks2'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary History',
    heading: 'The Ancient Maya — Rainforest Cities, Calendar Maths, Cacao & Pok-ta-Pok (c. 2000 BC–AD 1500)',
    seoTitle:
      'KS2 Ancient Maya Civilisation | Tikal, Palenque, Glyphs, Cacao & Chichén Itzá | HistoryStep',
    metaDescription:
      'Complete UK Key Stage 2 Primary History lessons, classroom textbook, pupil workbook, and retrieval quizzes for the Ancient Maya: Rainforest Cenotes, King Pakal, Maya Glyphs & Zero, Cacao, Pok-ta-Pok, Chichén Itzá, and Living Maya Today.',
    priority: '0.85',
  },
  {
    unitId: 'ks2_crime_and_punishment',
    slug: 'ks2-crime-and-punishment',
    aliases: ['crime-and-punishment-ks2', 'crime-punishment-through-time-ks2'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary History',
    heading: 'Crime and Punishment Through Time — Roman Courts to Modern Forensics (AD 43–Present)',
    seoTitle:
      'KS2 Crime & Punishment Through Time | Roman Law, Saxon Wergild, 1829 Peelers & DNA | HistoryStep',
    metaDescription:
      'Complete UK Key Stage 2 Primary History lessons, classroom textbook, pupil workbook, and retrieval quizzes for Crime and Punishment Through Time (AD 43–Present): Roman Bath curse tablets, Anglo-Saxon wergild, 1215 Magna Carta, Guy Fawkes, the Bloody Code, Elizabeth Fry, 1829 Peelers, and 1984 DNA.',
    priority: '0.85',
  },
  {
    unitId: 'ks2_kingdom_of_benin',
    slug: 'ks2-kingdom-of-benin',
    aliases: ['kingdom-of-benin-ks2', 'benin-ad-900-ks2'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary History',
    heading: 'The Kingdom of Benin — Rainforest Earthworks, Royal Oba Court & Master Bronzes (c. AD 900–1897)',
    seoTitle:
      'KS2 Kingdom of Benin (c. AD 900–1897) | Oba Ewuare, Benin Bronzes & Queen Idia | HistoryStep',
    metaDescription:
      'Complete UK Key Stage 2 Primary History lessons, classroom textbook, pupil workbook, and retrieval quizzes for the Kingdom of Benin (southern Nigeria): Ogiso earthworks, Oba Ewuare, Igun lost-wax brass plaques, Queen Mother Idia, Portuguese trade, 1897 invasion, and modern restitution.',
    priority: '0.85',
  },
  {
    unitId: 'ks2_victorian_britain',
    slug: 'ks2-victorian-britain',
    aliases: ['victorian-britain-ks2', 'victorians-ks2'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary History',
    heading: 'Victorian Britain — Steam Railways, Factories, Workhouses & Classrooms (1837–1901)',
    seoTitle:
      'KS2 Victorian Britain (1837–1901) | Railways, Child Labour, Workhouses & Schools | HistoryStep',
    metaDescription:
      'Complete UK Key Stage 2 Primary History lessons, classroom textbook, pupil workbook, and retrieval quizzes for Victorian Britain (1837–1901): Queen Victoria, Brunel’s railways, Penny Black, cotton mills, coal mines, Workhouses, Lord Shaftesbury, Dr Barnardo, Board Schools, and the 1851 Great Exhibition.',
    priority: '0.85',
  },
  {
    unitId: 'ks2_local_history_detective',
    slug: 'ks2-local-history-detective',
    aliases: ['local-history-study-ks2', 'history-on-our-doorstep-ks2', 'ks3-local-history-study'],
    keyStage: 'Key Stage 2',
    examBoard: 'UK National Curriculum Key Stage 2 Primary & KS2–KS3 Bridge Local History',
    heading: 'History on Our Doorstep — Local History Detective Toolkit (Roman Towns to Living Memory)',
    seoTitle:
      'KS2 & KS3-Bridge Local History Study | Place-Names, OS Maps, High Streets, Census & War Memorials | HistoryStep',
    metaDescription:
      'Complete UK Key Stage 2 & KS3-Bridge Local History Toolkit, classroom textbook, pupil workbook (incl. B&W Structured Spine KS3-Bridge edition), and retrieval quizzes: Roman, Saxon & Viking place-names, 1880s Ordnance Survey maps, Tudor to Victorian High Streets, 1881 Census & School Logbooks, canals & stations, CWGC War Memorials, and oral history.',
    priority: '0.85',
  },
];

export function getCourseDirectoryCounts() {
  let ks1 = 0;
  let ks2 = 0;
  let ks3 = 0;
  let gcse = 0;
  let igcse = 0;
  let cie = 0;
  let edexcelIgcse = 0;
  for (const r of SEO_UNIT_ROUTES) {
    const id = r.unitId || '';
    const ks = r.keyStage || '';
    if (id.startsWith('ks1_') || /KS1|Key Stage 1/i.test(ks)) ks1++;
    else if (id.startsWith('ks2_') || /KS2|Key Stage 2/i.test(ks)) ks2++;
    else if (id.startsWith('cie_')) {
      igcse++;
      cie++;
    } else if (id.startsWith('igcse_edexcel_')) {
      igcse++;
      edexcelIgcse++;
    } else if (/KS3|Key Stage 3/i.test(ks)) ks3++;
    else gcse++;
  }
  return { total: SEO_UNIT_ROUTES.length, ks1, ks2, ks3, gcse, igcse, cie, edexcelIgcse };
}

const _dirCounts = getCourseDirectoryCounts();

export const SCHOOLS_SEO_PAGE = {
  slug: 'schools',
  aliases: ['for-schools', 'departments', 'for-departments'],
  heading: 'For UK Primary (KS1–KS2), KS3, GCSE & IGCSE History Teachers',
  seoTitle:
    `For UK Primary, KS3, GCSE & IGCSE History Teachers | ${_dirCounts.total} Courses | HistoryStep`,
  metaDescription:
    `Built by a practising UK History teacher across ${_dirCounts.total} courses (802 lessons) for KS1 (${_dirCounts.ks1} units), KS2 (${_dirCounts.ks2} units), KS3, GCSE (Edexcel 1HI0, AQA 8145 & OCR J198) & IGCSE: 17/17 Edexcel 1-Min Revision Trios, studio audio, printable booklets, and zero student logins.`,
  priority: '0.9',
};

export const INTERNATIONAL_SEO_PAGE = {
  slug: 'international',
  aliases: ['international-schools', 'igcse-schools'],
  heading: 'For International Schools: Cambridge IGCSE (0470/0977) & Edexcel International GCSE (4HI1) History',
  seoTitle:
    'International Schools History | Cambridge IGCSE 0470 & Edexcel 4HI1 | HistoryStep',
  metaDescription:
    `${_dirCounts.igcse} complete International GCSE History courses (${_dirCounts.cie} Cambridge 0470/0977 & ${_dirCounts.edexcelIgcse} Edexcel 4HI1) with British studio audio for EAL learners, print-anywhere booklets, zero overseas shipping, and zero student logins.`,
  priority: '0.88',
};

const SCHOOLS_SLUGS = new Set([SCHOOLS_SEO_PAGE.slug, ...SCHOOLS_SEO_PAGE.aliases]);
const INTERNATIONAL_SLUGS = new Set([
  INTERNATIONAL_SEO_PAGE.slug,
  ...INTERNATIONAL_SEO_PAGE.aliases,
]);

export function isInternationalPathname(pathname) {
  if (!pathname || typeof pathname !== 'string') return false;
  const cleaned = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  return INTERNATIONAL_SLUGS.has(cleaned);
}

export function isSchoolsPathname(pathname) {
  if (!pathname || typeof pathname !== 'string') return false;
  const cleaned = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  return SCHOOLS_SLUGS.has(cleaned) || INTERNATIONAL_SLUGS.has(cleaned);
}

const SLUG_TO_ROUTE = new Map();
const UNIT_TO_ROUTE = new Map();

for (const route of SEO_UNIT_ROUTES) {
  UNIT_TO_ROUTE.set(route.unitId, route);
  SLUG_TO_ROUTE.set(route.slug.toLowerCase(), route);
  if (Array.isArray(route.aliases)) {
    for (const alias of route.aliases) {
      SLUG_TO_ROUTE.set(alias.toLowerCase(), route);
    }
  }
}

const UNLISTED_PATH_MAP = new Map([
  ['competitions', 'competitions'],
  ['awards', 'competitions'],
  ['young-historians', 'competitions'],
  ['rankings', 'rankings'],
  ['school-rankings', 'rankings'],
  ['house-cup', 'rankings'],
  ['leaderboard', 'rankings'],
]);

/**
 * Resolves unlisted direct bookmark / QR pathnames (e.g. "/competitions")
 * to their SPA view name, keeping them off public navigation & search indexes.
 */
export function resolveUnlistedPathname(pathname) {
  if (!pathname || typeof pathname !== 'string') return null;
  const cleaned = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  return UNLISTED_PATH_MAP.get(cleaned) || null;
}

/**
 * Converts a raw lesson title/slug into a deterministic, dot-free kebab-case SEO slug.
 */
export function buildRawLessonSeoSlug(lesson, lessonIndex = 0) {
  const rawSource = String(lesson?.slug || lesson?.title || lesson?.id || `lesson-${lessonIndex + 1}`)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/gi, ' and ')
    .replace(/&/g, ' and ')
    .replace(/&ndash;|&mdash;|[–—]/gi, '-')
    .replace(/['’‘"“”]/g, '');

  let slug = rawSource
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!slug) slug = `lesson-${lessonIndex + 1}`;
  if (slug.length > 74) {
    const trimmed = slug.slice(0, 74);
    const lastDash = trimmed.lastIndexOf('-');
    slug = lastDash > 28 ? trimmed.slice(0, lastDash) : trimmed.replace(/-+$/g, '');
  }
  return slug;
}

/**
 * Computes deterministic, collision-free SEO slugs for every lesson in a unit.
 */
export function getLessonSeoSlugList(lessons = []) {
  if (!Array.isArray(lessons)) return [];
  const used = new Set();
  return lessons.map((lesson, idx) => {
    const base = buildRawLessonSeoSlug(lesson, idx);
    let candidate = base;
    if (used.has(candidate)) {
      candidate = `${base}-${idx + 1}`;
    }
    used.add(candidate);
    return candidate;
  });
}

/**
 * Returns the canonical SEO slug for a single lesson within its unit lessons list.
 */
export function getLessonSeoSlug(lesson, lessonIndex = 0, allLessons = null) {
  if (Array.isArray(allLessons) && allLessons.length > lessonIndex && lessonIndex >= 0) {
    return getLessonSeoSlugList(allLessons)[lessonIndex];
  }
  return buildRawLessonSeoSlug(lesson, lessonIndex);
}

/**
 * Resolves a URL pathname (e.g. "/weimar-nazi-germany/" or "/weimar-nazi-germany/kt-1-1-.../")
 * into `{ unitId, lessonSlug }` or null if not an SEO course/lesson path.
 */
export function resolveRouteFromPathname(pathname) {
  if (!pathname || typeof pathname !== 'string') return null;
  const cleaned = pathname.replace(/^\/+|\/+$/g, '');
  if (!cleaned || cleaned.toLowerCase() === 'index.html') return null;
  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length === 0 || parts.length > 2) return null;
  const route = SLUG_TO_ROUTE.get(parts[0].toLowerCase());
  if (!route) return null;
  return {
    unitId: route.unitId,
    courseSlug: route.slug,
    lessonSlug: parts[1] ? parts[1].toLowerCase() : null,
  };
}

/**
 * Resolves a URL pathname (e.g. "/weimar-nazi-germany" or "/weimar-nazi-germany/lesson-slug/")
 * to a canonical unitId, or null if not an SEO unit path.
 */
export function resolveUnitIdFromPathname(pathname) {
  const match = resolveRouteFromPathname(pathname);
  return match ? match.unitId : null;
}

/**
 * Returns the canonical clean path (e.g. "/weimar-nazi-germany/") for a unitId, or null.
 */
export function getCleanPathForUnit(unitId) {
  if (!unitId) return null;
  const route = UNIT_TO_ROUTE.get(unitId);
  return route ? `/${route.slug}/` : null;
}

/**
 * Returns the canonical clean path (e.g. "/weimar-nazi-germany/hyperinflation-1923/") for a lesson, or null.
 */
export function getCleanPathForLesson(unitId, lesson, lessonIndex = 0, allLessons = null) {
  if (!unitId || !lesson) return null;
  const route = UNIT_TO_ROUTE.get(unitId);
  if (!route) return null;
  const lessonSlug = getLessonSeoSlug(lesson, lessonIndex, allLessons);
  return `/${route.slug}/${lessonSlug}/`;
}

/**
 * Returns full SEO metadata object for a unitId, or null.
 */
export function getSeoRouteForUnit(unitId) {
  if (!unitId) return null;
  return UNIT_TO_ROUTE.get(unitId) || null;
}

const TRAILING_SLUG_STOPWORDS = new Set([
  'of',
  'at',
  'the',
  'to',
  'in',
  'on',
  'for',
  'and',
  'with',
  'from',
  'by',
  'into',
  'a',
  'an',
]);

export function slugifyReadingSegment(rawStr, maxLen = 52) {
  let s = String(rawStr || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;|&/gi, ' and ')
    .replace(/&ndash;|&mdash;|[–—]/gi, '-')
    .replace(/['’‘"“”]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (s.length > maxLen) {
    const trimmed = s.slice(0, maxLen);
    const lastDash = trimmed.lastIndexOf('-');
    s = lastDash > 16 ? trimmed.slice(0, lastDash) : trimmed.replace(/-+$/g, '');
  }
  const parts = s.split('-').filter(Boolean);
  while (parts.length > 3 && TRAILING_SLUG_STOPWORDS.has(parts[parts.length - 1])) {
    parts.pop();
  }
  return parts.join('-');
}

/**
 * Builds a clean, short literary permalink slug for a Guided Reading / Literary Companion item
 * (e.g. '"Dulce et Decorum Est": Answering the Recruitment Lie (1917)' -> 'dulce-et-decorum-est').
 */
export function buildShortReadingSeoSlug(reading, readingIndex = 0) {
  if (reading && reading.slug) {
    return slugifyReadingSegment(reading.slug, 60) || `reading-${readingIndex + 1}`;
  }
  const rawTitle = String(reading?.book_title || reading?.title || `reading-${readingIndex + 1}`).trim();
  const noTrailingParens = rawTitle.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const primaryPart = noTrailingParens
    .split(/\s*(?::|—|–)\s*/)[0]
    .replace(/\s*\([^)]*\)\s*$/, '')
    .trim();
  const primarySlug = slugifyReadingSegment(primaryPart, 48);
  if (
    primarySlug.length >= 8 &&
    /[a-z]{3}/.test(primarySlug) &&
    !/^\d+-\d+-a-m/.test(primarySlug)
  ) {
    return primarySlug;
  }
  return slugifyReadingSegment(noTrailingParens, 52) || `reading-${readingIndex + 1}`;
}

/**
 * Computes deterministic, globally collision-free slugs for Guided Reading items.
 * Pass `globalUsedSet` when generating across all units so every `/reading/<slug>/` is 100% unique.
 */
export function getReadingSeoSlugList(readings = [], unitId = '', globalUsedSet = null) {
  if (!Array.isArray(readings)) return [];
  const localUsed = globalUsedSet || new Set();
  const unitSuffix = unitId ? slugifyReadingSegment(unitId.replace(/^ks2_/, ''), 20) : '';
  return readings.map((reading, idx) => {
    const base = buildShortReadingSeoSlug(reading, idx);
    let candidate = base;
    if (localUsed.has(candidate) && unitSuffix) {
      candidate = `${base}-${unitSuffix}`;
    }
    if (localUsed.has(candidate)) {
      candidate = `${candidate}-${idx + 1}`;
    }
    localUsed.add(candidate);
    return candidate;
  });
}

export function getReadingSeoSlug(reading, readingIndex = 0, allReadings = null, unitId = '') {
  if (
    unitId &&
    typeof window !== 'undefined' &&
    window.state &&
    window.state.db &&
    typeof window.state.db === 'object'
  ) {
    const dbMap = window.state.db;
    const globalUsed = new Set();
    const orderedUnits = [
      ...SEO_UNIT_ROUTES.map((r) => r.unitId),
      ...Object.keys(dbMap).filter((k) => !UNIT_TO_ROUTE.has(k)),
    ];
    for (const uid of orderedUnits) {
      const wrapper = dbMap[uid];
      const uData = (wrapper && (wrapper.data || wrapper)) || null;
      const gr =
        uid === unitId && Array.isArray(allReadings) && allReadings.length
          ? allReadings
          : uData && Array.isArray(uData.guided_reading)
            ? uData.guided_reading
            : null;
      if (!gr || gr.length === 0) continue;
      const slugs = getReadingSeoSlugList(gr, uid, globalUsed);
      if (uid === unitId && slugs[readingIndex]) {
        return slugs[readingIndex];
      }
    }
  }
  if (Array.isArray(allReadings) && allReadings.length > readingIndex && readingIndex >= 0) {
    return getReadingSeoSlugList(allReadings, unitId)[readingIndex];
  }
  return buildShortReadingSeoSlug(reading, readingIndex);
}

/**
 * Builds the clean smart-paste display title for a Literary Companion
 * (e.g. 'Dulce et Decorum Est (Wilfred Owen) — Read-Aloud Companion').
 */
export function buildCleanReadingPageTitle(reading) {
  const rawTitle = String(reading?.book_title || reading?.title || 'Literary Companion')
    .replace(/<[^>]+>/g, '')
    .replace(/^["“']+|["”']+$/g, '')
    .replace(/["“”]/g, '')
    .trim();
  const shortMain = rawTitle.split(/\s*:\s*/)[0].trim() || rawTitle;
  const rawAuthor = String(reading?.author || '')
    .replace(/<[^>]+>/g, '')
    .split(/\s*[•·(]\s*/)[0]
    .trim();
  const hasAuthor =
    rawAuthor &&
    rawAuthor.length <= 36 &&
    !/historystep|history revision hub|narrative archive|traditional/i.test(rawAuthor) &&
    !shortMain.toLowerCase().includes(rawAuthor.toLowerCase().split(' ').pop());
  return hasAuthor
    ? `${shortMain} (${rawAuthor}) — Read-Aloud Companion`
    : `${shortMain} — Read-Aloud Companion`;
}

/**
 * Returns the canonical clean path (e.g. "/reading/dulce-et-decorum-est/") for a reading item.
 */
export function getCleanPathForReading(unitId, reading = null, readingIndex = 0, allReadings = null) {
  if (reading || (Array.isArray(allReadings) && allReadings[readingIndex])) {
    const target = reading || allReadings[readingIndex];
    const slug = getReadingSeoSlug(target, readingIndex, allReadings, unitId);
    if (slug) return `/reading/${slug}/`;
  }
  const route = unitId ? UNIT_TO_ROUTE.get(unitId) : null;
  return route ? `/${route.slug}/reading/` : null;
}

/**
 * Resolves "/reading/<slug>/" or "/<course-slug>/reading/" into `{ unitId, readingIndex, readingSlug }`.
 */
export function resolveReadingPathname(pathname, dbMap = null) {
  if (!pathname || typeof pathname !== 'string') return null;
  const cleaned = pathname.replace(/^\/+|\/+$/g, '');
  if (!cleaned) return null;
  const parts = cleaned.split('/').filter(Boolean);

  // Case 1: /<course-slug>/reading/
  if (parts.length === 2 && parts[1].toLowerCase() === 'reading') {
    const route = SLUG_TO_ROUTE.get(parts[0].toLowerCase());
    if (route) {
      return { unitId: route.unitId, readingIndex: 0, readingSlug: null };
    }
  }

  // Case 2: /reading/<reading-slug>/
  if (parts.length === 2 && parts[0].toLowerCase() === 'reading') {
    const targetSlug = parts[1].toLowerCase();
    // Check pre-rendered boot global first if available
    if (
      typeof window !== 'undefined' &&
      window.__initialReadingRoute &&
      window.__initialReadingRoute.slug === targetSlug
    ) {
      return {
        unitId: window.__initialReadingRoute.unitId,
        readingIndex: window.__initialReadingRoute.readingIndex || 0,
        readingSlug: targetSlug,
      };
    }
    // Otherwise scan dbMap (database_index.json or full database.json) in deterministic SEO_UNIT_ROUTES order
    if (dbMap && typeof dbMap === 'object') {
      const globalUsed = new Set();
      const orderedUnits = [
        ...SEO_UNIT_ROUTES.map((r) => r.unitId),
        ...Object.keys(dbMap).filter((k) => !UNIT_TO_ROUTE.has(k)),
      ];
      for (const uid of orderedUnits) {
        const wrapper = dbMap[uid];
        const uData = (wrapper && (wrapper.data || wrapper)) || null;
        const gr = uData && Array.isArray(uData.guided_reading) ? uData.guided_reading : null;
        if (!gr || gr.length === 0) continue;
        const slugs = getReadingSeoSlugList(gr, uid, globalUsed);
        const matchIdx = slugs.findIndex((s) => s === targetSlug);
        if (matchIdx !== -1) {
          return { unitId: uid, readingIndex: matchIdx, readingSlug: targetSlug };
        }
      }
    }
  }
  return null;
}

export const LIBRARY_HUB_SEO = {
  slug: 'library',
  priority: '0.90',
  seoTitle: 'The Library — KS2 & KS3 History Read-Aloud Stories & Audio Companions | HistoryStep',
  heading: 'The Library — Stories & Voices Through Time',
  metaDescription:
    'Browse 173 British-voiced KS2 & KS3 history read-aloud stories and 28 printable Anthology PDFs from Prehistory to the 20th Century — zero login required.',
};

export function isLibraryPathname(pathname) {
  if (!pathname || typeof pathname !== 'string') return false;
  const cleaned = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  return cleaned === 'library' || cleaned === 'reading';
}

export {
  ESCAPE_ROOMS_GALLERY_SEO,
  ESCAPE_ROOMS_CATALOG,
  getEscapeRoomById,
  getEscapeRoomForUnit,
  getEscapeRoomCleanPath,
  resolveEscapeRoomPathname,
} from './escape_rooms_catalog.js';

export {
  RESEARCH_LABS_HUB_SEO,
  RESEARCH_LABS_REGISTRY,
  RESEARCH_LABS_SEO_PAGES,
  getResearchLabByTabId,
  getResearchLabBySlug,
  getResearchLabCleanPath,
  resolveResearchLabPathname,
} from './research_labs_registry.js';
