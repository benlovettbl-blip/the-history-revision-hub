/**
 * Museum V2 — Cross-Board Shared Topic Wings (`cross_board_bridges.js`)
 * HistoryStep (historystep.co.uk)
 *
 * Maps overlapping KS4 exam-board specifications (GCSE Edexcel, GCSE AQA,
 * iGCSE Edexcel, Cambridge iGCSE) onto our verified, Eyes-First, Studio-voiced
 * 6-object Museum collections with board-specific lessonIndex links.
 *
 * Architecture guarantees:
 *  - Zero duplicate cards in Full Museum (`ALL`) view — each physical object
 *    appears once and gains multi-course "Study This in a Lesson" links.
 *  - Single-unit Museum rooms (`unitId = 'aqa_germany'`, `'gcse_cold_war'`, etc.)
 *    present a cohesive 6-object course archive in specification order.
 *  - Zero KS2 safeguarding leaks (all bridged units are strictly KS4 / GCSE / iGCSE).
 */

export const CROSS_BOARD_MUSEUM_BRIDGES = {
  gcse_cold_war: {
    unitId: 'gcse_cold_war',
    title: 'Superpower Relations & the Cold War, 1941–91',
    badge: 'GCSE',
    keyStage: 'GCSE',
    era: '1941–1991',
    exhibits: [
      { exhibitId: 'cw_01', lessonIndex: 1, lessonLink: 'KT 1.2 · Truman Doctrine & Marshall Plan (1946–48)' },
      { exhibitId: 'cw_02', lessonIndex: 2, lessonLink: 'KT 1.3 · Berlin Crisis, NATO & Arms Race (1948–55)' },
      { exhibitId: 'pwb_05', lessonIndex: 5, lessonLink: 'KT 2.2 · Cuban Missile Crisis & Nuclear Deterrence (1959–62)' },
      { exhibitId: 'cw_06', lessonIndex: 8, lessonLink: 'KT 3.1 · Détente & Superpower Competition (1970–79)' },
      { exhibitId: 'cw_04', lessonIndex: 10, lessonLink: 'KT 3.3 · Gorbachev’s ‘New Thinking’ & Eastern Bloc (1985–89)' },
      { exhibitId: 'cw_05', lessonIndex: 11, lessonLink: 'KT 3.4 · Fall of the Berlin Wall & End of the USSR (1989–91)' },
    ],
  },

  aqa_cold_war: {
    unitId: 'aqa_cold_war',
    title: 'Conflict & Tension Between East and West, 1945–72',
    badge: 'GCSE AQA',
    keyStage: 'GCSE',
    era: '1945–1972',
    exhibits: [
      { exhibitId: 'cw_01', lessonIndex: 2, lessonLink: 'KT 1.3 · Truman Doctrine & Marshall Plan (1947–49)' },
      { exhibitId: 'cw_03', lessonIndex: 5, lessonLink: 'KT 2.2 · Cold War in Asia: Vietcong & Vietnam' },
      { exhibitId: 'cw_06', lessonIndex: 6, lessonLink: 'KT 2.3 · Arms Race, Warsaw Pact & Space Race' },
      { exhibitId: 'pwb_05', lessonIndex: 7, lessonLink: 'KT 2.4 · Khrushchev’s Thaw, Hungary & U-2 Crisis' },
      { exhibitId: 'cw_05', lessonIndex: 8, lessonLink: 'KT 3.1 · Berlin Crisis & the Berlin Wall (1961)' },
      { exhibitId: 'cw_02', lessonIndex: 9, lessonLink: 'KT 3.2 · Cuban Missile Crisis (October 1962)' },
    ],
  },

  igcse_edexcel_cold_war: {
    unitId: 'igcse_edexcel_cold_war',
    title: 'A World Divided: Superpower Relations, 1943–72',
    badge: 'iGCSE',
    keyStage: 'GCSE',
    era: '1943–1972',
    exhibits: [
      { exhibitId: 'cw_01', lessonIndex: 3, lessonLink: 'KT 2.2 · Truman Doctrine & Marshall Plan (1947–48)' },
      { exhibitId: 'cw_02', lessonIndex: 5, lessonLink: 'KT 3.1 · The Nuclear Arms Race & Peaceful Coexistence' },
      { exhibitId: 'cw_05', lessonIndex: 7, lessonLink: 'KT 4.1 · Berlin Ultimatum & the Berlin Wall (1958–61)' },
      { exhibitId: 'pwb_05', lessonIndex: 8, lessonLink: 'KT 4.2 · Bay of Pigs & Cuban Missile Crisis (1959–62)' },
      { exhibitId: 'cw_06', lessonIndex: 10, lessonLink: 'KT 5.1 · The Thaw & Pressures Behind Détente (1963–71)' },
      { exhibitId: 'cw_04', lessonIndex: 11, lessonLink: 'KT 5.2 · Ostpolitik, East Germany & SALT 1 (1969–72)' },
    ],
  },

  aqa_germany: {
    unitId: 'aqa_germany',
    title: 'Germany, 1890–1945: Democracy and Dictatorship',
    badge: 'GCSE AQA',
    keyStage: 'GCSE',
    era: '1890–1945',
    exhibits: [
      { exhibitId: 'wng_01', lessonIndex: 2, lessonLink: 'KT 1.3 · Weimar Democracy, Versailles & Hyperinflation (1919–23)' },
      { exhibitId: 'wng_02', lessonIndex: 3, lessonLink: 'KT 1.4 · Stresemann’s Recovery & Weimar Culture (1924–29)' },
      { exhibitId: 'wng_03', lessonIndex: 5, lessonLink: 'KT 2.2 · Appeal of Hitler & Nazi Propaganda (1929–32)' },
      { exhibitId: 'wng_05', lessonIndex: 8, lessonLink: 'KT 3.1 · Economic Changes & Living Standards (1933–45)' },
      { exhibitId: 'wng_04', lessonIndex: 9, lessonLink: 'KT 3.2 · Social Policy, Propaganda & Youth (1933–45)' },
      { exhibitId: 'wng_06', lessonIndex: 10, lessonLink: 'KT 3.3 · Racial Policy & Persecution (1933–45)' },
    ],
  },

  cie_germany: {
    unitId: 'cie_germany',
    title: 'Germany, 1918–45 (Cambridge IGCSE)',
    badge: 'iGCSE CIE',
    keyStage: 'GCSE',
    era: '1918–1945',
    exhibits: [
      { exhibitId: 'wng_01', lessonIndex: 1, lessonLink: 'KT 1.2 · Versailles, Ruhr Crisis & Hyperinflation (1919–23)' },
      { exhibitId: 'wng_02', lessonIndex: 2, lessonLink: 'KT 1.3 · Stresemann’s Recovery & Weimar Culture (1923–29)' },
      { exhibitId: 'wng_03', lessonIndex: 4, lessonLink: 'KT 2.2 · Great Depression & Rise to Chancellor (1929–33)' },
      { exhibitId: 'wng_06', lessonIndex: 7, lessonLink: 'KT 3.2 · Propaganda, Censorship & Persecution of Jews' },
      { exhibitId: 'wng_04', lessonIndex: 9, lessonLink: 'KT 4.1 · Youth, Sport & Nazi Spectacle (1933–39)' },
      { exhibitId: 'wng_05', lessonIndex: 10, lessonLink: 'KT 4.2 · Women, Workers & Living Standards (1933–39)' },
    ],
  },

  igcse_edexcel_germany: {
    unitId: 'igcse_edexcel_germany',
    title: 'Germany: Development of Dictatorship, 1918–45',
    badge: 'iGCSE',
    keyStage: 'GCSE',
    era: '1918–1945',
    exhibits: [
      { exhibitId: 'wng_01', lessonIndex: 1, lessonLink: 'KT 1.2 · Versailles, Ruhr Crisis & Hyperinflation (1919–23)' },
      { exhibitId: 'wng_02', lessonIndex: 2, lessonLink: 'KT 2.1 · Stresemann’s Recovery & Weimar Culture (1923–29)' },
      { exhibitId: 'wng_03', lessonIndex: 4, lessonLink: 'KT 3.2 · Great Depression & Rise to Chancellor (1929–33)' },
      { exhibitId: 'wng_06', lessonIndex: 7, lessonLink: 'KT 4.3 · Propaganda, Censorship & Persecution of Jews' },
      { exhibitId: 'wng_04', lessonIndex: 8, lessonLink: 'KT 4.4 · Youth, Sport & Nazi Education (1933–39)' },
      { exhibitId: 'wng_05', lessonIndex: 9, lessonLink: 'KT 4.5 · Women, Workers & Living Standards (1933–39)' },
    ],
  },

  aqa_health_people: {
    unitId: 'aqa_health_people',
    title: 'Britain: Health and the People, c1000–Present',
    badge: 'GCSE AQA',
    keyStage: 'GCSE',
    era: 'c1000–Present',
    exhibits: [
      { exhibitId: 'edmed_01', lessonIndex: 0, lessonLink: 'KT 1.1 · Medieval Doctors, Four Humours & Apothecaries' },
      { exhibitId: 'edmed_02', lessonIndex: 5, lessonLink: 'KT 2.2 · Great Plague of 1665, Quackery & Remedies' },
      { exhibitId: 'edmed_03', lessonIndex: 8, lessonLink: 'KT 3.1 · Fighting Pain & Infection in 19th-Century Medicine' },
      { exhibitId: 'was_06', lessonIndex: 11, lessonLink: 'KT 3.4 · Clean Water & the 1875 Public Health Act' },
      { exhibitId: 'edmed_05', lessonIndex: 12, lessonLink: 'KT 4.1 · Fleming, Florey, Chain & Mass Penicillin' },
      { exhibitId: 'edmed_06', lessonIndex: 15, lessonLink: 'KT 4.4 · Creation of the NHS (1948) & Modern Public Health' },
    ],
  },

  igcse_edexcel_medicine: {
    unitId: 'igcse_edexcel_medicine',
    title: 'Changes in Medicine, c1848–c1948',
    badge: 'iGCSE',
    keyStage: 'GCSE',
    era: 'c1848–c1948',
    exhibits: [
      { exhibitId: 'edmed_03', lessonIndex: 0, lessonLink: 'KT 1.1 · Barriers to Progress & Mid-19th-Century Diagnosis' },
      { exhibitId: 'was_05', lessonIndex: 2, lessonLink: 'KT 1.3 · Cholera, the 1848 Act & John Snow (1848–54)' },
      { exhibitId: 'was_06', lessonIndex: 6, lessonLink: 'KT 3.2 · Great Stink, Clean Water & 1875 Public Health Act' },
      { exhibitId: 'edmed_04', lessonIndex: 8, lessonLink: 'KT 4.2 · WWI Battlefield Surgery & Field Evacuation (1914–18)' },
      { exhibitId: 'edmed_05', lessonIndex: 10, lessonLink: 'KT 5.1 · Penicillin: Discovery & WWII Mass Production (1928–45)' },
      { exhibitId: 'edmed_06', lessonIndex: 11, lessonLink: 'KT 5.2 · WWII Surgery & the Launch of the NHS (1948)' },
    ],
  },

  aqa_elizabethan_england: {
    unitId: 'aqa_elizabethan_england',
    title: 'Elizabethan England, c1568–1603',
    badge: 'GCSE AQA',
    keyStage: 'GCSE',
    era: 'c1568–1603',
    exhibits: [
      { exhibitId: 'eee_05', lessonIndex: 4, lessonLink: 'KT 2.1 · A ‘Golden Age’ — Living Standards & Gentry' },
      { exhibitId: 'eee_06', lessonIndex: 7, lessonLink: 'KT 2.4 · English Sailors: Drake, Raleigh & Global Trade' },
      { exhibitId: 'eee_01', lessonIndex: 8, lessonLink: 'KT 3.1 · Religious Matters: The Middle Way' },
      { exhibitId: 'eee_02', lessonIndex: 10, lessonLink: 'KT 3.3 · Mary, Queen of Scots: Arrival, Plots & Execution' },
      { exhibitId: 'eee_03', lessonIndex: 11, lessonLink: 'KT 3.4 · Conflict with Spain & Philip II (1585–88)' },
      { exhibitId: 'eee_04', lessonIndex: 12, lessonLink: 'KT 4.1 · The Spanish Armada & Historic Environment' },
    ],
  },

  aqa_conflict_ww1: {
    unitId: 'aqa_conflict_ww1',
    title: 'Conflict & Tension: The First World War, 1894–1918',
    badge: 'GCSE AQA',
    keyStage: 'GCSE',
    era: '1894–1918',
    exhibits: [
      { exhibitId: 'gw1_03', lessonIndex: 1, lessonLink: 'KT 1.2 · Anglo-German Rivalry & the Naval Race (1897–1912)' },
      { exhibitId: 'gw1_04', lessonIndex: 2, lessonLink: 'KT 1.3 · International Crises: Morocco & the Balkans (1905–13)' },
      { exhibitId: 'gw1_05', lessonIndex: 3, lessonLink: 'KT 1.4 · Sarajevo Assassination & the July Crisis (1914)' },
      { exhibitId: 'gw2_02', lessonIndex: 5, lessonLink: 'KT 2.2 · The Western Front: Trench Warfare & Attrition' },
      { exhibitId: 'gw2_03', lessonIndex: 7, lessonLink: 'KT 2.4 · Gallipoli (1915), Empire Forces & the Wider War' },
      { exhibitId: 'gw2_06', lessonIndex: 11, lessonLink: 'KT 3.4 · Germany Surrenders & the Armistice (1918)' },
    ],
  },

  cie_ww1: {
    unitId: 'cie_ww1',
    title: 'The First World War, 1914–18 (Cambridge IGCSE)',
    badge: 'iGCSE CIE',
    keyStage: 'GCSE',
    era: '1914–1918',
    exhibits: [
      { exhibitId: 'gw1_06', lessonIndex: 0, lessonLink: 'KT 1.1 · Schlieffen Plan, Marne & Mobilisation (1914)' },
      { exhibitId: 'gw2_01', lessonIndex: 1, lessonLink: 'KT 1.2 · Trench Warfare & Daily Life (1914–17)' },
      { exhibitId: 'gw2_02', lessonIndex: 2, lessonLink: 'KT 1.3 · Battles of Attrition: Verdun, Somme & Passchendaele' },
      { exhibitId: 'gw2_03', lessonIndex: 4, lessonLink: 'KT 2.2 · Gallipoli, Colonies & Imperial Troops (1915–18)' },
      { exhibitId: 'gw2_04', lessonIndex: 6, lessonLink: 'KT 3.1 · British Home Front: DORA & Women’s War Work' },
      { exhibitId: 'gw2_05', lessonIndex: 11, lessonLink: 'KT 4.3 · German Collapse & November Armistice (1918)' },
    ],
  },

  igcse_edexcel_ww1: {
    unitId: 'igcse_edexcel_ww1',
    title: 'The Origins & Course of the First World War, 1905–18',
    badge: 'iGCSE',
    keyStage: 'GCSE',
    era: '1905–1918',
    exhibits: [
      { exhibitId: 'gw1_03', lessonIndex: 1, lessonLink: 'KT 1.2 · Imperial Rivalry & Anglo-German Naval Race (1905–14)' },
      { exhibitId: 'gw1_04', lessonIndex: 2, lessonLink: 'KT 2.1 · Moroccan Crises, Bosnian Crisis & Balkan Wars' },
      { exhibitId: 'gw1_05', lessonIndex: 3, lessonLink: 'KT 2.2 · Sarajevo Assassination & the July Crisis (1914)' },
      { exhibitId: 'gw2_02', lessonIndex: 5, lessonLink: 'KT 4.1 · Trench Life, Conditions & Industrial Weapons' },
      { exhibitId: 'gw2_03', lessonIndex: 7, lessonLink: 'KT 4.3 · War at Sea & the Gallipoli Campaign (1914–18)' },
      { exhibitId: 'gw2_06', lessonIndex: 11, lessonLink: 'KT 5.4 · Kiel Mutiny, Abdication & Armistice (1918)' },
    ],
  },

  cie_20c_core: {
    unitId: 'cie_20c_core',
    title: 'The Twentieth Century: International Relations since 1919',
    badge: 'iGCSE CIE',
    keyStage: 'GCSE',
    era: '1919–1989',
    exhibits: [
      { exhibitId: 'gw2_05', lessonIndex: 1, lessonLink: 'KT 1.2 · Impact of Versailles on Germany (1919–23)' },
      { exhibitId: 'iww2_02', lessonIndex: 5, lessonLink: 'KT 3.2 · Appeasement, Munich & Outbreak of War (1938–39)' },
      { exhibitId: 'cw_01', lessonIndex: 7, lessonLink: 'KT 4.2 · US Containment & the Berlin Blockade (1947–49)' },
      { exhibitId: 'cw_02', lessonIndex: 8, lessonLink: 'KT 5.1 · US Containment in Korea & Cuba (1950–62)' },
      { exhibitId: 'cw_03', lessonIndex: 9, lessonLink: 'KT 5.2 · American Involvement in Vietnam (1955–75)' },
      { exhibitId: 'cw_05', lessonIndex: 11, lessonLink: 'KT 6.2 · Collapse of Soviet Control & Berlin Wall (1980–89)' },
    ],
  },

  aqa_migration_empires: {
    unitId: 'aqa_migration_empires',
    title: 'Britain: Migration, Empires and the People, c790–Present',
    badge: 'GCSE AQA',
    keyStage: 'GCSE',
    era: 'c790–Present',
    exhibits: [
      { exhibitId: 'med_eng_01', lessonIndex: 1, lessonLink: 'L2 · North Sea Empire & Norman Kingdom (1002–1087)' },
      { exhibitId: 'fbe_02', lessonIndex: 4, lessonLink: 'L5 · Sugar, the Caribbean & the Transatlantic Slave Trade' },
      { exhibitId: 'fbe_05', lessonIndex: 6, lessonLink: 'L7 · War of Independence & Loss of American Colonies' },
      { exhibitId: 'sbe_03', lessonIndex: 9, lessonLink: 'L10 · The 1857 Indian Rebellion & the British Raj' },
      { exhibitId: 'sbe_04', lessonIndex: 10, lessonLink: 'L11 · Expansion in Africa & Tropical Medicine' },
      { exhibitId: 'pwb_03', lessonIndex: 13, lessonLink: 'L14 · Legacy of Empire: Windrush & Post-War Migration' },
    ],
  },

  aqa_power_people: {
    unitId: 'aqa_power_people',
    title: 'Britain: Power and the People, c1170–Present',
    badge: 'GCSE AQA',
    keyStage: 'GCSE',
    era: 'c1170–Present',
    exhibits: [
      { exhibitId: 'mrp_05', lessonIndex: 6, lessonLink: 'L7 · Political Radicalism & Cromwell’s Commonwealth (1646–60)' },
      { exhibitId: 'fbe_04', lessonIndex: 7, lessonLink: 'L8 · The American Revolution & Representation (1763–83)' },
      { exhibitId: 'ind_05', lessonIndex: 8, lessonLink: 'L9 · Radical Protest & the Great Reform Act of 1832' },
      { exhibitId: 'sbe_05', lessonIndex: 11, lessonLink: 'L12 · Workers’ Movements & the 1888 Matchgirls Strike' },
      { exhibitId: 'aor_06', lessonIndex: 12, lessonLink: 'L13 · Women’s Rights: Suffragists, Suffragettes & the Vote' },
      { exhibitId: 'pwb_06', lessonIndex: 14, lessonLink: 'L15 · Workers’ Rights & 20th-Century Trade Unionism' },
    ],
  },

  usa: {
    unitId: 'usa',
    title: 'Conflict at Home and Abroad: The USA, 1954–75',
    badge: 'GCSE',
    keyStage: 'GCSE',
    era: '1954–1975',
    exhibits: [
      { exhibitId: 'uscr_01', lessonIndex: 0, lessonLink: 'KT 1.1 · Segregation & Early Civil Rights (c1950–54)' },
      { exhibitId: 'uscr_02', lessonIndex: 2, lessonLink: 'KT 1.3 · The Montgomery Bus Boycott (1955–56)' },
      { exhibitId: 'uscr_03', lessonIndex: 4, lessonLink: 'KT 2.1 · Sit-Ins & Freedom Rides (1960–62)' },
      { exhibitId: 'uscr_04', lessonIndex: 5, lessonLink: 'KT 2.2 · Birmingham, March on Washington & Civil Rights Laws' },
      { exhibitId: 'uscr_05', lessonIndex: 7, lessonLink: 'KT 2.4 · Voting Rights & Civil Rights Progress to 1975' },
      { exhibitId: 'cw_03', lessonIndex: 10, lessonLink: 'KT 3.3 · Vietcong Guerrilla Tactics vs US Warfare (1965–68)' },
    ],
  },

  aqa_norman_england: {
    unitId: 'aqa_norman_england',
    title: 'Norman England, c1066–c1100 (AQA GCSE)',
    badge: 'GCSE AQA',
    keyStage: 'GCSE',
    era: 'c1066–c1100',
    exhibits: [
      { exhibitId: 'asn_02', lessonIndex: 1, lessonLink: 'KT 1.2 · Military Aspects: Stamford Bridge & Hastings' },
      { exhibitId: 'asn_03', lessonIndex: 3, lessonLink: 'KT 1.4 · William’s Government & Succession' },
      { exhibitId: 'asn_01', lessonIndex: 4, lessonLink: 'KT 2.1 · Feudalism, Landholding & Patronage' },
      { exhibitId: 'asn_05', lessonIndex: 5, lessonLink: 'KT 2.2 · Law, Justice, Forest Laws & Domesday' },
      { exhibitId: 'asn_04', lessonIndex: 6, lessonLink: 'KT 2.3 · Rural Villages: Continuity & Change' },
      { exhibitId: 'asn_06', lessonIndex: 7, lessonLink: 'KT 2.4 · Norman Towns, Trade & North Atlantic Links' },
    ],
  },

  cie_russia: {
    unitId: 'cie_russia',
    title: 'Russia, 1905–41 (Cambridge IGCSE)',
    badge: 'iGCSE CIE',
    keyStage: 'GCSE',
    era: '1905–1941',
    exhibits: [
      { exhibitId: 'rsu_01', lessonIndex: 3, lessonLink: 'KT 2.1 · Dual Power, Provisional Govt & Lenin’s Return' },
      { exhibitId: 'rsu_02', lessonIndex: 4, lessonLink: 'KT 2.2 · November 1917 Revolution & Sovnarkom' },
      { exhibitId: 'rsu_03', lessonIndex: 6, lessonLink: 'KT 3.1 · Lenin’s Legacy & Stalin’s Rise' },
      { exhibitId: 'rsu_05', lessonIndex: 7, lessonLink: 'KT 3.2 · Purges, Show Trials & Cultural Control' },
      { exhibitId: 'rsu_06', lessonIndex: 10, lessonLink: 'KT 4.2 · Five-Year Plans & Collectivisation Context' },
      { exhibitId: 'rsu_04', lessonIndex: 11, lessonLink: 'KT 4.3 · Daily Life, Literacy & Women Under Stalin' },
    ],
  },

  igcse_edexcel_ussr: {
    unitId: 'igcse_edexcel_ussr',
    title: 'Dictatorship & Conflict in the USSR, 1924–53',
    badge: 'iGCSE',
    keyStage: 'GCSE',
    era: '1924–1953',
    exhibits: [
      { exhibitId: 'rsu_01', lessonIndex: 0, lessonLink: 'KT 1.1 · Lenin’s Legacy & the 1917 Promise' },
      { exhibitId: 'rsu_02', lessonIndex: 1, lessonLink: 'KT 1.2 · Party Press & Stalin’s Defeat of Rivals' },
      { exhibitId: 'rsu_06', lessonIndex: 3, lessonLink: 'KT 2.2 · Gosplan, Five-Year Plans & Rural Control' },
      { exhibitId: 'rsu_05', lessonIndex: 4, lessonLink: 'KT 3.1 · Purges, Terror & Crushing Rival Faith' },
      { exhibitId: 'rsu_03', lessonIndex: 6, lessonLink: 'KT 4.1 · Mobilising Citizens: Town vs Countryside' },
      { exhibitId: 'rsu_04', lessonIndex: 8, lessonLink: 'KT 4.3 · Women, Literacy & Social Change (1924–41)' },
    ],
  },

  cie_usa: {
    unitId: 'cie_usa',
    title: 'The USA, 1919–41 (Cambridge IGCSE)',
    badge: 'iGCSE CIE',
    keyStage: 'GCSE',
    era: '1919–1941',
    exhibits: [
      { exhibitId: 'usa19_01', lessonIndex: 0, lessonLink: 'KT 1.1 · Causes of the 1920s Economic Boom' },
      { exhibitId: 'usa19_03', lessonIndex: 2, lessonLink: 'KT 1.3 · Farmers & Uneven Prosperity' },
      { exhibitId: 'usa19_02', lessonIndex: 5, lessonLink: 'KT 2.3 · Prohibition, Intolerance & Divided America' },
      { exhibitId: 'usa19_04', lessonIndex: 7, lessonLink: 'KT 3.2 · Human Impact of the Great Depression' },
      { exhibitId: 'usa19_06', lessonIndex: 9, lessonLink: 'KT 4.1 · FDR, Hundred Days & First New Deal' },
      { exhibitId: 'usa19_05', lessonIndex: 10, lessonLink: 'KT 4.2 · Second New Deal & Opposition' },
    ],
  },

  aqa_america_opportunity: {
    unitId: 'aqa_america_opportunity',
    title: 'America, 1920–73: Opportunity and Inequality',
    badge: 'GCSE AQA',
    keyStage: 'GCSE',
    era: '1920–1973',
    exhibits: [
      { exhibitId: 'usa19_01', lessonIndex: 0, lessonLink: 'KT 1.1 · 1920s Economic Boom & Mass Production' },
      { exhibitId: 'usa19_02', lessonIndex: 2, lessonLink: 'KT 1.3 · Prohibition, Speakeasies & Organised Crime' },
      { exhibitId: 'usa19_04', lessonIndex: 5, lessonLink: 'KT 2.2 · Franklin D. Roosevelt, the Hundred Days & New Deal' },
      { exhibitId: 'usa19_06', lessonIndex: 6, lessonLink: 'KT 2.3 · New Deal Effectiveness & Opposition' },
      { exhibitId: 'uscr_02', lessonIndex: 9, lessonLink: 'KT 3.2 · Civil Rights Movement & Boycotts' },
      { exhibitId: 'uscr_04', lessonIndex: 10, lessonLink: 'KT 3.3 · Direct Action, March on Washington & Urban Unrest' },
    ],
  },
};

export const CROSS_BOARD_MUSEUM_UNIT_IDS = Object.keys(CROSS_BOARD_MUSEUM_BRIDGES);

export function getCrossBoardMuseumBridge(unitId) {
  const clean = String(unitId || '').trim();
  return CROSS_BOARD_MUSEUM_BRIDGES[clean] || null;
}

export function getBridgedLessonsForExhibit(exhibitId) {
  const clean = String(exhibitId || '').trim();
  if (!clean) return [];
  const out = [];
  for (const bridge of Object.values(CROSS_BOARD_MUSEUM_BRIDGES)) {
    const slot = bridge.exhibits.find((e) => e.exhibitId === clean);
    if (!slot) continue;
    out.push({
      badge: bridge.badge,
      isGcse: true,
      unitId: bridge.unitId,
      lessonIndex: slot.lessonIndex,
      title: `${bridge.title.split(':')[0].split(',')[0].trim()} · ${slot.lessonLink}`,
    });
  }
  return out;
}
