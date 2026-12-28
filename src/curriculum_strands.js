/**
 * HistoryStep — All-Through Master Substantive Golden Threads (KS2 → KS3 → GCSE)
 *
 * Grounded in vertical curriculum coherence and rich narrative schema building.
 * Tracks 4 overarching substantive & disciplinary Golden Threads across all 30 live courses:
 *   • Key Stage 2 Primary (12 Courses • Ages 7–11)
 *   • Key Stage 3 Secondary (12 Courses • Ages 11–14)
 *   • Key Stage 4 Pearson Edexcel GCSE 9–1 (6 Courses • Ages 14–16)
 */

import { getCanonicalUnitTitle } from './data/unit_titles.js';

export const MASTER_DISCIPLINARY_STRANDS = [
  {
    id: 'sovereignty_state_power',
    name: 'Power, Democracy & The State',
    icon: 'fa-solid fa-landmark-dome',
    color: '#1e3a8a',
    bgColor: '#eff6ff',
    borderColor: '#bfdbfe',
    badge: 'Power & Governance',
    description:
      'Tracing how human societies organise authority—from Egyptian Pharaohs, Athenian direct democracy, Roman Emperors, and Anglo-Saxon burhs to Magna Carta, Parliamentary sovereignty, and modern democratic vs totalitarian states.',
  },
  {
    id: 'trade_technology_empire',
    name: 'Trade, Technology & Empire',
    icon: 'fa-solid fa-compass-drafting',
    color: '#0369a1',
    bgColor: '#f0f9ff',
    borderColor: '#bae6fd',
    badge: 'Trade, Tech & Empire',
    description:
      'Following how tools, engineering, and global trade reshape power—from Bronze/Iron smelting, Roman roads, Silk Road Baghdad, and Viking Jorvik to oceanic empires, steam industrialisation, and Cold War technology.',
  },
  {
    id: 'ideology_faith_causation',
    name: 'Belief, Science & Worldviews',
    icon: 'fa-solid fa-scale-balanced',
    color: '#b91c1c',
    bgColor: '#fef2f2',
    borderColor: '#fecaca',
    badge: 'Belief & Science',
    description:
      'Exploring how Sacred myths, organised religions, scientific breakthroughs, and political ideologies explain the world—from Stonehenge solstices, Egyptian Ma’at, the House of Wisdom, and Maya calendars to the Reformation, Germ Theory, and Cold War ideologies.',
  },
  {
    id: 'resistance_agency_rights',
    name: 'Everyday Life, Agency & Rights',
    icon: 'fa-solid fa-people-group',
    color: '#15803d',
    bgColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    badge: 'Agency & Rights',
    description:
      'Uncovering lived childhood, women’s agency, resistance, and the struggle for human rights—from Boudicca, Vindolanda families, and Kindertransport rescuers to the Peasants’ Revolt, abolitionism, Holocaust resistance, and US Civil Rights.',
  },
];

export const CANONICAL_ALL_THROUGH_UNITS = [
  // Key Stage 1 (Infant Primary — 6 Complete Units)
  { unitId: 'ks1_toys_homes_seaside', phase: 'KS1', cohort: 'Year 1 (Ages 5–6)', displayTitle: 'Toys, Homes & Seaside Holidays' },
  { unitId: 'ks1_local_history_doorstep', phase: 'KS1', cohort: 'Year 1 (Ages 5–6)', displayTitle: 'History on Our Doorstep (Local Clues & Royal Postboxes)' },
  { unitId: 'ks1_castles_and_monarchs', phase: 'KS1', cohort: 'Year 1 (Ages 5–6)', displayTitle: 'Castles, Kings & Queens (1066–Today)' },
  { unitId: 'ks1_great_fire_of_london', phase: 'KS1', cohort: 'Year 2 (Ages 6–7)', displayTitle: 'The Great Fire of London (1666)' },
  { unitId: 'ks1_nurses_who_changed_history', phase: 'KS1', cohort: 'Year 2 (Ages 6–7)', displayTitle: 'Nurses & Healers: Nightingale & Seacole (1854–1860)' },
  { unitId: 'ks1_pioneers_flight_exploration', phase: 'KS1', cohort: 'Year 2 (Ages 6–7)', displayTitle: 'Pioneers of Flight & Exploration (1903–1969)' },

  // Key Stage 2 (12 Courses)
  { unitId: 'ks2_stone_to_iron_age', phase: 'KS2', cohort: 'Lower KS2 (Y3–4)', displayTitle: 'Stone Age to Iron Age Britain (c. 800,000 BC–AD 43)' },
  { unitId: 'ks2_ancient_egypt', phase: 'KS2', cohort: 'Lower KS2 (Y3–4)', displayTitle: 'Ancient Egypt & River Cradles (c. 3100–30 BC)' },
  { unitId: 'ks2_ancient_greece', phase: 'KS2', cohort: 'Lower KS2 (Y3–4)', displayTitle: 'Ancient Greece: City-States & Democracy (c. 800–146 BC)' },
  { unitId: 'ks2_romans', phase: 'KS2', cohort: 'Lower KS2 (Y3–4)', displayTitle: 'The Romans in Britain (55 BC–AD 410)' },
  { unitId: 'ks2_anglo_saxons_vikings', phase: 'KS2', cohort: 'Upper KS2 (Y5–6)', displayTitle: 'Anglo-Saxons & Vikings to 1066 (AD 410–1066)' },
  { unitId: 'ks2_early_islamic_baghdad', phase: 'KS2', cohort: 'Upper KS2 (Y5–6)', displayTitle: 'Early Islamic Baghdad (c. AD 750–1258)' },
  { unitId: 'ks2_local_history_detective', phase: 'KS2', cohort: 'Lower KS2 (Y3–4)', displayTitle: 'History on Our Doorstep: Local Detective Study' },
  { unitId: 'ks2_victorian_britain', phase: 'KS2', cohort: 'Lower KS2 (Y3–4)', displayTitle: 'Victorian Britain (1837–1901)' },
  { unitId: 'ks2_kingdom_of_benin', phase: 'KS2', cohort: 'Upper KS2 (Y5–6)', displayTitle: 'The Kingdom of Benin (c. AD 900–1897)' },
  { unitId: 'ks2_maya_civilisation', phase: 'KS2', cohort: 'Upper KS2 (Y5–6)', displayTitle: 'The Ancient Maya (c. 2000 BC–AD 1500)' },
  { unitId: 'ks2_crime_and_punishment', phase: 'KS2', cohort: 'Upper KS2 (Y5–6)', displayTitle: 'Crime & Punishment Through Time (AD 43–Present)' },
  { unitId: 'ks2_ww2', phase: 'KS2', cohort: 'Upper KS2 (Y5–6)', displayTitle: 'World War II & The Home Front (1933–1945)' },

  // Key Stage 3 (12 Courses)
  { unitId: 'pre_1066_britain', phase: 'KS3', cohort: 'Year 7', displayTitle: 'Before 1066: Thinking Like a Historian & Early Britain (c. 400 BC – Jan 1066)' },
  { unitId: 'water_and_sanitation', phase: 'KS3', cohort: 'Year 7', displayTitle: 'Water & Sanitation Through Time (1250–Present)' },
  { unitId: 'medieval_england', phase: 'KS3', cohort: 'Year 7', displayTitle: 'Medieval England (1066–1485)' },
  { unitId: 'medieval_lives_and_wars', phase: 'KS3', cohort: 'Year 7', displayTitle: 'Medieval Lives, Faith, Women & Divided Kingdoms (1100–1485)' },
  { unitId: 'ks3_migration_britain', phase: 'KS3', cohort: 'Year 7', displayTitle: 'Migration to Britain Through Time (c. AD 43–1905)' },
  { unitId: 'medieval_world_connected', phase: 'KS3', cohort: 'Year 7/8', displayTitle: 'The Medieval World Connected (c. 900–1500)' },
  { unitId: 'monarchy_religion_power', phase: 'KS3', cohort: 'Year 7', displayTitle: 'Crown, Church & Parliament (1517–1689)' },
  { unitId: 'stuarts_civil_war', phase: 'KS3', cohort: 'Year 8', displayTitle: 'A World Turned Upside Down: Stuarts, Civil War, Witchcraft & 1689 (1603–1689)' },
  { unitId: 'early_modern_empires', phase: 'KS3', cohort: 'Year 8', displayTitle: 'Gunpowder & Oceanic Empires (c. 1450–1750)' },
  { unitId: 'ks3_local_history_detective', phase: 'KS3', cohort: 'Modular KS3 (Years 7–9)', displayTitle: 'Local History Detective Toolkit: Landscapes, Archives & Public Memory' },
  { unitId: 'first_british_empire', phase: 'KS3', cohort: 'Year 8', displayTitle: 'The First British Empire (1600–1838)' },
  { unitId: 'age_of_revolutions', phase: 'KS3', cohort: 'Year 8/9', displayTitle: 'Age of Revolutions & Votes for Women (1789–1928)' },
  { unitId: 'industrialisation_and_empire', phase: 'KS3', cohort: 'Year 8', displayTitle: 'Industrialisation, Empire & Power (1750–1900)' },
  { unitId: 'second_british_empire', phase: 'KS3', cohort: 'Year 8', displayTitle: 'The Second British Empire (1783–1914)' },
  { unitId: 'australia', phase: 'KS3', cohort: 'Year 8', displayTitle: 'Invasion & Survival in Australia (1770–1901)' },
  { unitId: 'great_war', phase: 'KS3', cohort: 'Year 9', displayTitle: 'Causes of the Great War (1870–1914)' },
  { unitId: 'great_war_part2', phase: 'KS3', cohort: 'Year 9', displayTitle: 'The Great War: Western Front & Aftermath (1914–1919)' },
  { unitId: 'interwar_ww2', phase: 'KS3', cohort: 'Year 9', displayTitle: 'Interwar Dictatorships & The Second World War (1919–1945)' },
  { unitId: 'the_shoah', phase: 'KS3', cohort: 'Year 9', displayTitle: 'The Shoah (1933–1948)' },
  { unitId: 'cold_war', phase: 'KS3', cohort: 'Year 9', displayTitle: 'The Cold War (1945–1991)' },
  { unitId: 'russia_china_revolutions', phase: 'KS3', cohort: 'Year 9', displayTitle: 'Revolutions of the East: Russia & China (1900–1976)' },
  { unitId: 'post_war_britain', phase: 'KS3', cohort: 'Year 9', displayTitle: 'Rights, Protest & Post-War Britain (1945–1990s)' },
  { unitId: 'us_civil_rights', phase: 'KS3', cohort: 'Year 9', displayTitle: 'US Civil Rights & Global Protest (1954–1968)' },

  // Key Stage 4 / GCSE (9 Edexcel Courses)
  { unitId: 'crime_punishment', phase: 'GCSE', cohort: 'Paper 1 (Y10–11)', displayTitle: 'Crime & Punishment in Britain & Whitechapel (c1000–Present)' },
  { unitId: 'edexcel_medicine', phase: 'GCSE', cohort: 'Paper 1 (Y10–11)', displayTitle: 'Medicine in Britain & Western Front (c1250–Present)' },
  { unitId: 'eee', phase: 'GCSE', cohort: 'Paper 2B (Y10–11)', displayTitle: 'Early Elizabethan England (1558–1588)' },
  { unitId: 'anglo_saxon_norman', phase: 'GCSE', cohort: 'Paper 2B (Y10–11)', displayTitle: 'Anglo-Saxon & Norman England (c1060–88)' },
  { unitId: 'richard_and_john', phase: 'GCSE', cohort: 'Paper 2B (Y10–11)', displayTitle: 'King Richard I & King John (1189–1216)' },
  { unitId: 'henry_viii_ministers', phase: 'GCSE', cohort: 'Paper 2B (Y10–11)', displayTitle: 'Henry VIII & his Ministers (1509–40)' },
  { unitId: 'migrants_britain', phase: 'GCSE', cohort: 'Paper 1 (Y10–11)', displayTitle: 'Migrants in Britain (c800–Present & Notting Hill)' },
  { unitId: 'warfare_british_society', phase: 'GCSE', cohort: 'Paper 1 (Y10–11)', displayTitle: 'Warfare and British society (c1250–Present & London WWII)' },
  { unitId: 'spain_new_world', phase: 'GCSE', cohort: 'Paper 2P (Y10–11)', displayTitle: 'Spain and the ‘New World’ (c1490–c1555)' },
  { unitId: 'british_america', phase: 'GCSE', cohort: 'Paper 2P (Y10–11)', displayTitle: 'British America (1713–83)' },
  { unitId: 'american_west', phase: 'GCSE', cohort: 'Paper 2P (Y10–11)', displayTitle: 'The American West (c1835–c1895)' },
  { unitId: 'gcse_cold_war', phase: 'GCSE', cohort: 'Paper 2P (Y10–11)', displayTitle: 'Superpower Relations & Cold War (1941–1991)' },
  { unitId: 'cme_new', phase: 'GCSE', cohort: 'Paper 2P (Y10–11)', displayTitle: 'Conflict in the Middle East (1945–1995)' },
  { unitId: 'russia_soviet_union', phase: 'GCSE', cohort: 'Paper 3 (Y10–11)', displayTitle: 'Russia & the Soviet Union (1917–1941)' },
  { unitId: 'maos_china', phase: 'GCSE', cohort: 'Paper 3 (Y10–11)', displayTitle: 'Mao’s China (1945–1976)' },
  { unitId: 'weimar_nazi_germany', phase: 'GCSE', cohort: 'Paper 3 (Y10–11)', displayTitle: 'Weimar & Nazi Germany (1918–1939)' },
  { unitId: 'usa', phase: 'GCSE', cohort: 'Paper 3 (Y10–11)', displayTitle: 'The USA: Civil Rights & Vietnam (1954–1975)' },
].map((u) => ({ ...u, displayTitle: getCanonicalUnitTitle(u.unitId, u.displayTitle) }));

export const UNIT_THEMATIC_STRANDS = {
  // =============================================================
  // KEY STAGE 2 PRIMARY UNITS (12 COURSES)
  // =============================================================
  ks2_stone_to_iron_age: [
    {
      id: 'sovereignty_state_power',
      title: 'Bands, Chieftains & Hillforts',
      color: '#1e3a8a',
      trajectory: 'Nomadic hunter bands → Communal Stonehenge labour → Iron Age tribal hillforts like Maiden Castle (L1, L3, L6)',
      lessonsCovered: [1, 3, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Flint, Bronze & Iron Revolutions',
      color: '#0369a1',
      trajectory: 'Chipped flint handaxes → European copper-tin bronze smelting → Iron Age furnaces & gold torcs (L1, L4, L6)',
      lessonsCovered: [1, 4, 6],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Solstice Skies & Ancestor Monuments',
      color: '#b91c1c',
      trajectory: 'Star Carr antler masks → Stonehenge winter/summer solstice alignment → Flag Fen water offerings (L1, L3, L5)',
      lessonsCovered: [1, 3, 5],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Everyday Survival & Community Care',
      color: '#15803d',
      trajectory: 'Skara Brae stone homes → Caring for the injured Amesbury Archer → Must Farm family roundhouses (L2, L4, L5)',
      lessonsCovered: [2, 4, 5],
    },
  ],

  ks2_ancient_egypt: [
    {
      id: 'sovereignty_state_power',
      title: 'Divine Pharaohs & Unification',
      color: '#1e3a8a',
      trajectory: 'Narmer uniting Upper & Lower Egypt → Hatshepsut’s female kingship → Ramesses II’s Kadesh peace treaty (L1, L5, L6)',
      lessonsCovered: [1, 5, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Nile Irrigation, Pyramids & Punt Trade',
      color: '#0369a1',
      trajectory: 'Shaduf canals & papyrus boats → Giza limestone engineering → Red Sea expeditions to Punt (L1, L2, L5)',
      lessonsCovered: [1, 2, 5],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Ma’at, Mummification & The Afterlife',
      color: '#b91c1c',
      trajectory: 'Hieroglyphic sacred script → Natron embalming & Book of the Dead → Weighing the Heart against Ma’at (L3, L4, L6)',
      lessonsCovered: [3, 4, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Tomb Builders, Scribes & Royal Women',
      color: '#15803d',
      trajectory: 'Paid Giza artisan villages (not enslaved labour) → Peasant flood-season service → Hatshepsut & Cleopatra VII (L2, L3, L5, L6)',
      lessonsCovered: [2, 3, 5, 6],
    },
  ],

  ks2_ancient_greece: [
    {
      id: 'sovereignty_state_power',
      title: 'Direct Democracy vs Oligarchy',
      color: '#1e3a8a',
      trajectory: 'Independent mountain poleis → Athenian Pnyx voting & ostraka vs Spartan dual kings & council (L1, L2, L4)',
      lessonsCovered: [1, 2, 4],
    },
    {
      id: 'trade_technology_empire',
      title: 'Triremes, Architecture & Hellenistic Reach',
      color: '#0369a1',
      trajectory: 'Aegean maritime colonies → Salamis trireme ramming fleets → Alexander’s cities & Library of Alexandria (L1, L4, L6)',
      lessonsCovered: [1, 4, 6],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Olympian Myth to Rational Philosophy',
      color: '#b91c1c',
      trajectory: 'Twelve Olympians & Olympic Sacred Truce → Socrates, Plato & Aristotle → Hippocratic clinical observation (L3, L5, L6)',
      lessonsCovered: [3, 5, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Citizenship Limits, Women & Civic Voice',
      color: '#15803d',
      trajectory: 'Exclusion of women, metics & enslaved people in Athens vs Spartan women’s property rights & education (L2, L5)',
      lessonsCovered: [2, 5],
    },
  ],

  ks2_romans: [
    {
      id: 'sovereignty_state_power',
      title: 'Imperial Conquest & Provincial Rule',
      color: '#1e3a8a',
      trajectory: 'Claudius’s AD 43 invasion → Client kingdoms & Roman governors → AD 410 imperial withdrawal (L2, L3, L6)',
      lessonsCovered: [2, 3, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Roads, Aqueducts, Baths & Walls',
      color: '#0369a1',
      trajectory: 'Legionary armour & Watling Street → 73-mile Hadrian’s Wall → Hypocaust villas, aqueducts & coinage (L2, L4, L5)',
      lessonsCovered: [2, 4, 5],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Druids, Roman Gods & Early Christianity',
      color: '#b91c1c',
      trajectory: 'Celtic Druids → Sulis Minerva temple fusion at Bath → Late Roman Christian hoards & Latin literacy (L1, L5, L6)',
      lessonsCovered: [1, 5, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Boudicca’s Revolt & Diverse Frontier Lives',
      color: '#15803d',
      trajectory: 'Boudicca’s AD 60–61 Iceni uprising → Syrian, North African & European soldiers/families along Hadrian’s Wall (L3, L4)',
      lessonsCovered: [3, 4],
    },
  ],

  ks2_anglo_saxons_vikings: [
    {
      id: 'sovereignty_state_power',
      title: 'Heptarchy, Danelaw & Uniting England',
      color: '#1e3a8a',
      trajectory: 'Seven Saxon kingdoms → Alfred’s burhs & Danelaw treaty → Athelstan’s united England, Witan & 1066 (L1, L4, L6)',
      lessonsCovered: [1, 4, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Clinker Longships, Burhs & Global Jorvik',
      color: '#0369a1',
      trajectory: 'Shallow-draught Viking longships → Fortified burh market towns → Jorvik workshops trading to Baghdad (L3, L4, L5)',
      lessonsCovered: [3, 4, 5],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Pagan Burials to Christian Monasteries',
      color: '#b91c1c',
      trajectory: 'Sutton Hoo ship burial → Canterbury, Iona & Lindisfarne Gospels → Gosforth Cross Norse-Christian fusion (L2, L3, L5)',
      lessonsCovered: [2, 3, 5],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Thing Law-Assemblies & Female Leadership',
      color: '#15803d',
      trajectory: 'Outdoor Viking Thing law-courts & women’s property rights → Aethelflaed, Lady of the Mercians (L5, L6)',
      lessonsCovered: [5, 6],
    },
  ],

  ks2_early_islamic_baghdad: [
    {
      id: 'sovereignty_state_power',
      title: 'Abbasid Caliphate & Planned Round City',
      color: '#1e3a8a',
      trajectory: 'Caliph al-Mansur’s AD 762 Round City → Abbasid civic administration → 1258 Mongol siege & survival of scholarship (L1, L6)',
      lessonsCovered: [1, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Paper Mills, Silk Roads & Viking Dirhams',
      color: '#0369a1',
      trajectory: 'Samarkand paper-making → Silk Road caravanserais & Indian Ocean dhows → Silver dirhams buried in Viking York (L2, L4, L5)',
      lessonsCovered: [2, 4, 5],
    },
    {
      id: 'ideology_faith_causation',
      title: 'House of Wisdom, Algebra, Optics & Medicine',
      color: '#b91c1c',
      trajectory: 'Multi-faith Translation Movement → Al-Khwarizmi’s algebra & 0–9 numerals → Astrolabes, optics & bimaristan hospitals (L2, L3, L6)',
      lessonsCovered: [2, 3, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Free Hospital Care & Female Scholars',
      color: '#15803d',
      trajectory: 'Free treatment for rich and poor in bimaristan wards → Mariam al-Asturlabi’s precision brass astrolabes (L2, L3)',
      lessonsCovered: [2, 3],
    },
  ],

  ks2_maya_civilisation: [
    {
      id: 'sovereignty_state_power',
      title: 'Rainforest City-States & Divine Rulers',
      color: '#1e3a8a',
      trajectory: 'Rival city-states (Tikal, Calakmul, Palenque) → King Pakal & Lady Six Sky → Post-AD 900 northern Yucatán centres (L2, L6)',
      lessonsCovered: [2, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Cenote Reservoirs, Terraces & Cacao Trade',
      color: '#0369a1',
      trajectory: 'Limestone cenote storage & Three Sisters farming → Obsidian blades, jade & cacao bean currency (L1, L4)',
      lessonsCovered: [1, 4],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Glyphs, Base-20 Zero & Equinox Astronomy',
      color: '#b91c1c',
      trajectory: '800+ Maya glyphs & bark codices → Independent invention of zero & interlocking calendars → Popol Vuh & Chichén Itzá (L3, L5)',
      lessonsCovered: [3, 5],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Cultural Resilience & 7 Million Maya Today',
      color: '#15803d',
      trajectory: 'Adapting after c. AD 900 southern drought → Preserving 30+ Mayan languages, weaving & traditions today (L4, L6)',
      lessonsCovered: [4, 6],
    },
  ],

  ks2_kingdom_of_benin: [
    {
      id: 'sovereignty_state_power',
      title: 'Ogiso Rulers, Sacred Obas & Palace Guilds',
      color: '#1e3a8a',
      trajectory: 'Early Ogiso rainforest rulers → Oba Eweka I & Oba Ewuare’s nine-gated capital → Oba Esigie & Queen Mother Idia’s counsel (L1, L2, L4)',
      lessonsCovered: [1, 2, 4],
    },
    {
      id: 'trade_technology_empire',
      title: '16,000 km Earthworks, Lost-Wax Bronzes & Manillas',
      color: '#0369a1',
      trajectory: 'Hand-dug red-clay Iya ramparts → Igun Street lost-wax brass plaques → 1485 Gwato trade with Portugal & 1897 British invasion (L1, L3, L5, L6)',
      lessonsCovered: [1, 3, 5, 6],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Sacred Kingship, Leopards & Igue Ceremonies',
      color: '#b91c1c',
      trajectory: 'Sacred Ife origins → Royal leopard & mudfish symbolism on ivory/brass → Annual Igue coral-bead renewal festival (L2, L3, L4)',
      lessonsCovered: [2, 3, 4],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Queen Mother Idia, 1897 Resistance & Restitution',
      color: '#15803d',
      trajectory: 'Iyoba Idia’s leadership → Oba Ovonramwen defending Benin sovereignty in 1897 → Nigerian scholars leading modern museum restitution (L4, L6)',
      lessonsCovered: [4, 6],
    },
  ],

  ks2_victorian_britain: [
    {
      id: 'sovereignty_state_power',
      title: 'Constitutional Monarchy & Social Reform Laws',
      color: '#1e3a8a',
      trajectory: 'Queen Victoria’s 1837–1901 reign → 1834 Poor Law Workhouses → Parliament’s 1842 Mines Act, 1847 Ten Hours Act & 1870–1891 Education Acts (L1, L3, L4)',
      lessonsCovered: [1, 3, 4],
    },
    {
      id: 'trade_technology_empire',
      title: 'Steam Railways, Cottonopolis & 1851 Inventions',
      color: '#0369a1',
      trajectory: 'Brunel’s Great Western Railway & 1840 Penny Black → Steam-powered mills & pits → 1851 Crystal Palace, telegraph, Swan’s bulb & Babbage/Lovelace (L1, L2, L5)',
      lessonsCovered: [1, 2, 5],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Self-Help vs Philanthropy & Universal Schooling',
      color: '#b91c1c',
      trajectory: 'Harsh Workhouse deterrence vs Shaftesbury & Barnardo’s Christian philanthropy → Compulsory secular & board schooling in the Three Rs (L3, L4)',
      lessonsCovered: [3, 4],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Working Children’s Voices & Pioneering Women',
      color: '#15803d',
      trajectory: 'Eight-year-old Sarah Gooder’s 1842 pit testimony → Barnardo’s East End rescues → Mary Seacole & Ada Lovelace breaking barriers (L2, L3, L5, L6)',
      lessonsCovered: [2, 3, 5, 6],
    },
  ],

  ks2_local_history_detective: [
    {
      id: 'sovereignty_state_power',
      title: 'Domesday Survey, Royal Cyphers & Civic Halls',
      color: '#1e3a8a',
      trajectory: 'Roman castra & 1086 Domesday Book entries → Victorian town halls & royal postbox cyphers (V.R. to CIIIR) → 1947 Listed Building protection (L1, L2, L6)',
      lessonsCovered: [1, 2, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Turnpikes, Canals, Steam Stations & OS Maps',
      color: '#0369a1',
      trajectory: 'Market crosses, watermills & 1805 canal locks → 1840s railway stations & 1880s Ordnance Survey maps → 1960s Beeching closures (L1, L4)',
      lessonsCovered: [1, 4],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Parish Registers, Civic Pride & Remembrance',
      color: '#b91c1c',
      trajectory: '1538 parish church registers → Victorian Mechanics’ Institutes → 1919+ town War Memorials & Sir Fabian Ware’s equal CWGC headstones (L2, L3, L5)',
      lessonsCovered: [2, 3, 5],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Everyday Households, Heritage & Living Memory',
      color: '#15803d',
      trajectory: '1881 Census families & 1862 School Logbook children → Octavia Hill’s 1895 National Trust → Diverse post-war oral history memories (L3, L5, L6)',
      lessonsCovered: [3, 5, 6],
    },
  ],

  ks2_crime_and_punishment: [
    {
      id: 'sovereignty_state_power',
      title: 'Rule of Law, Royal Courts & Twelve-Person Juries',
      color: '#1e3a8a',
      trajectory: 'Roman Twelve Tables & Saxon wergild → Henry II’s Common Law juries & 1215 Magna Carta → 1605 High Treason deterrence (L1–L4)',
      lessonsCovered: [1, 2, 3, 4],
    },
    {
      id: 'trade_technology_empire',
      title: 'From Superstitious Ordeals to DNA Forensics',
      color: '#0369a1',
      trajectory: 'Bath curse tablets & hot-iron ordeals → 1660 Royal Society, 1901 Scotland Yard fingerprints & 1984 Leicester DNA (L1, L2, L4, L6)',
      lessonsCovered: [1, 2, 4, 6],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Church Sanctuary, Witch Panics & Quaker Reform',
      color: '#b91c1c',
      trajectory: 'Durham sanctuary knockers & 1215 ordeal ban → 1645–1647 witch panics → Elizabeth Fry’s Quaker prison schooling (L2–L5)',
      lessonsCovered: [2, 3, 4, 5],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Social Crime, Merciful Juries & Policing by Consent',
      color: '#15803d',
      trajectory: 'Norman poaching & Cornish smuggling → Reluctant Bloody Code juries → Peel’s 1829 unarmed Bobbies & 1965 abolition (L3, L5, L6)',
      lessonsCovered: [3, 5, 6],
    },
  ],

  ks2_ww2: [
    {
      id: 'sovereignty_state_power',
      title: 'Democracy Under Threat & Wartime State',
      color: '#1e3a8a',
      trajectory: '1939 outbreak & ARP blackout → Operation Pied Piper evacuation & rationing → 1945 VE Day & post-war welfare rebuilding (L1, L2, L7, L10)',
      lessonsCovered: [1, 2, 7, 10],
    },
    {
      id: 'trade_technology_empire',
      title: 'Air Defence, Atlantic Convoys & Enigma',
      color: '#0369a1',
      trajectory: 'Anderson/Morrison shelter engineering → Dig for Victory food security → Bletchley Park Bombe & Colossus codebreaking (L6, L7, L9)',
      lessonsCovered: [6, 7, 9],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Nazi Persecution vs Civic Solidarity',
      color: '#b91c1c',
      trajectory: '1933–38 loss of Jewish civil rights → Fair-shares Home Front solidarity → Post-war remembrance & human rights (L3, L7, L10)',
      lessonsCovered: [3, 7, 10],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Kindertransport Upstanders, Women & Healing',
      color: '#15803d',
      trajectory: 'Kindertransport rescuers (Winton, Warriner, Chadwick) → Women’s Land Army & WRNS → Windermere Children recovery (L4, L5, L8, L11)',
      lessonsCovered: [4, 5, 8, 11],
    },
  ],

  // =============================================================
  // KEY STAGE 3 SECONDARY UNITS (12 COURSES)
  // =============================================================
  water_and_sanitation: [
    {
      id: 'sovereignty_state_power',
      title: 'Public Health & State Power',
      color: '#1e3a8a',
      trajectory: 'Roman civic governance → Medieval municipal neglect → 1848 & 1875 Public Health Acts (L1, L2, L4, L6)',
      lessonsCovered: [1, 2, 4, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Sanitary Engineering & Infrastructure',
      color: '#0369a1',
      trajectory: 'Roman aqueducts → Monastic Laver conduits → Joseph Bazalgette’s London interceptor sewers (L1, L2, L6)',
      lessonsCovered: [1, 2, 6],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Miasma to Epidemiological Proof',
      color: '#b91c1c',
      trajectory: 'Humoural & miasma theories → John Snow’s 1854 Broad Street cholera map → Pasteur’s Germ Theory (L3, L5, L6)',
      lessonsCovered: [3, 5, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Urban Reformers & Clean-Water Rights',
      color: '#15803d',
      trajectory: 'Industrial slum crisis → Chadwick’s sanitary reports → Universal municipal clean water supply (L4, L5, L6)',
      lessonsCovered: [4, 5, 6],
    },
  ],

  medieval_england: [
    {
      id: 'sovereignty_state_power',
      title: 'Crown, Barons & Magna Carta',
      color: '#1e3a8a',
      trajectory: '1066 Norman Conquest & Domesday → Henry II vs Becket → 1215 Magna Carta constitutional limits (L1, L2, L3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'trade_technology_empire',
      title: 'Castles, Land Audits & Post-Plague Wages',
      color: '#0369a1',
      trajectory: 'Motte-and-bailey castles → 1086 Domesday valuation → Post-1348 labour shortage & wage pressure (L1, L2, L4, L5)',
      lessonsCovered: [1, 2, 4, 5],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Medieval Church Authority & Plague Beliefs',
      color: '#b91c1c',
      trajectory: 'Papal authority & Becket’s martyrdom → Doom paintings → Supernatural vs miasmic Black Death explanations (L3, L4)',
      lessonsCovered: [3, 4],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Baronial Revolt & The 1381 Peasants’ Revolt',
      color: '#15803d',
      trajectory: 'Saxon resistance → Runnymede baronial charter → Wat Tyler, John Ball & the 1381 Rising against serfdom (L2, L3, L5)',
      lessonsCovered: [2, 3, 5],
    },
  ],

  monarchy_religion_power: [
    {
      id: 'sovereignty_state_power',
      title: 'Divine Right to Constitutional Monarchy',
      color: '#1e3a8a',
      trajectory: 'Henry VIII’s Royal Supremacy → 1649 Regicide of Charles I → 1689 Glorious Revolution & Bill of Rights (L1, L4, L5)',
      lessonsCovered: [1, 4, 5],
    },
    {
      id: 'trade_technology_empire',
      title: 'Printing Press, Naval Defence & Taxation',
      color: '#0369a1',
      trajectory: 'Protestant print networks → 1588 defeat of the Spanish Armada → Ship Money & parliamentary finance (L1, L2, L3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Reformation Rollercoaster & Puritan Zeal',
      color: '#b91c1c',
      trajectory: 'Luther & Break with Rome → Elizabeth’s 1559 Religious Settlement → Puritanism & Gunpowder Plot tensions (L1, L2, L3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Parliamentary Resistance & Radical Voices',
      color: '#15803d',
      trajectory: 'Parliamentary challenge to Stuart rule → New Model Army debates & Leveller demands (L3, L4, L5)',
      lessonsCovered: [3, 4, 5],
    },
  ],

  first_british_empire: [
    {
      id: 'sovereignty_state_power',
      title: 'Charters, Independence & Westminster Law',
      color: '#1e3a8a',
      trajectory: 'Royal charters & Bengal Diwani → 1776 American independence → 1807 & 1833 parliamentary abolition acts (L1, L4, L5, L6, L7)',
      lessonsCovered: [1, 4, 5, 6, 7],
    },
    {
      id: 'trade_technology_empire',
      title: 'Mercantilism, Sugar & The £20m Payout',
      color: '#0369a1',
      trajectory: 'Joint-stock monopolies → Plassey & Atlantic slave economy → £20m slaveholder compensation in 1833 (L1, L2, L3, L7)',
      lessonsCovered: [1, 2, 3, 7],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Enlightenment Liberty vs Racial Chattel Law',
      color: '#b91c1c',
      trajectory: 'Zong insurance law & plantation codes vs 1776 natural rights, Equiano’s memoir & 1.3m abolitionist petitions (L2, L3, L5, L6, L7)',
      lessonsCovered: [2, 3, 5, 6, 7],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Maroon, Haitian & Enslaved Resistance',
      color: '#15803d',
      trajectory: 'Queen Nanny’s Maroons & Black Loyalists → Louverture’s Haiti & Sam Sharpe’s Baptist War forcing 1838 freedom (L3, L4, L5, L6, L7)',
      lessonsCovered: [3, 4, 5, 6, 7],
    },
  ],

  industrialisation_and_empire: [
    {
      id: 'sovereignty_state_power',
      title: 'Parliamentary Reform & Factory Regulation',
      color: '#1e3a8a',
      trajectory: 'Laissez-faire mill governance → 1833 Factory Act & Sadler Inquiry → Victorian parliamentary reform (L2, L3, L5)',
      lessonsCovered: [2, 3, 5],
    },
    {
      id: 'trade_technology_empire',
      title: 'Steam, Iron, Cotton Mills & Railways',
      color: '#0369a1',
      trajectory: 'Cort’s iron puddling & Watt steam → Arkwright’s Cromford factory system → Stephenson & Brunel railways (L1, L2, L4)',
      lessonsCovered: [1, 2, 4],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Free Trade, Progress & Abolitionist Conscience',
      color: '#b91c1c',
      trajectory: 'Industrial capitalism & time-discipline → Humanitarian Factory & Abolition campaigns (L2, L3, L5)',
      lessonsCovered: [2, 3, 5],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Child Workers, Trade Unions & Chartists',
      color: '#15803d',
      trajectory: 'Apprentice mill & mine testimonies → Luddites, Chartist petitions & working-class suffrage struggle (L3, L5)',
      lessonsCovered: [3, 5],
    },
  ],

  second_british_empire: [
    {
      id: 'sovereignty_state_power',
      title: 'Company Rule to Crown Raj & Partition',
      color: '#1e3a8a',
      trajectory: '1858 Government of India Act & British Raj → 1884–85 Berlin Conference & Scramble for Africa (L1, L3, L4)',
      lessonsCovered: [1, 3, 4],
    },
    {
      id: 'trade_technology_empire',
      title: 'Steamships, Suez, Telegraph & Extraction',
      color: '#0369a1',
      trajectory: 'Free-trade imperialism → Suez Canal, quinine, Maxim guns & colonial railway extraction (L1, L2, L4)',
      lessonsCovered: [1, 2, 4],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Imperial "Civilising Mission" & Historiography',
      color: '#b91c1c',
      trajectory: 'Social Darwinism & Victorian imperial propaganda → Post-colonial critique of imperial legacies (L3, L4, L5)',
      lessonsCovered: [3, 4, 5],
    },
    {
      id: 'resistance_agency_rights',
      title: '1857 Indian Rebellion & Anti-Colonial Resistance',
      color: '#15803d',
      trajectory: 'Rani Lakshmibai & the 1857 Uprising → Ashanti, Zulu & anti-colonial nationalist movements (L2, L3, L5)',
      lessonsCovered: [2, 3, 5],
    },
  ],

  australia: [
    {
      id: 'sovereignty_state_power',
      title: 'Terra Nullius, Penal Colonies & 1901 Federation',
      color: '#1e3a8a',
      trajectory: '65,000+ years of First Nations custodial law → 1788 First Fleet penal colony → 1901 Federation (L1, L2, L5)',
      lessonsCovered: [1, 2, 5],
    },
    {
      id: 'trade_technology_empire',
      title: 'Pastoral Expansion, Wool & Gold Rushes',
      color: '#0369a1',
      trajectory: 'First Nations fire-stick farming → Settler sheep stations → 1850s Victorian Gold Rush boom (L1, L3, L4)',
      lessonsCovered: [1, 3, 4],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Dreaming Country vs Settler Colonialism',
      color: '#b91c1c',
      trajectory: 'Connection to Country & Songlines → Legal fiction of Terra Nullius → White Australia policy & reconciliation (L1, L2, L5)',
      lessonsCovered: [1, 2, 5],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Pemulwuy, Frontier Wars & Eureka Stockade',
      color: '#15803d',
      trajectory: 'Pemulwuy & First Nations frontier resistance → Convict survival → 1854 Eureka Stockade & land rights (L2, L3, L4, L5)',
      lessonsCovered: [2, 3, 4, 5],
    },
  ],

  great_war: [
    {
      id: 'sovereignty_state_power',
      title: 'Great Power Alliances & The July Crisis',
      color: '#1e3a8a',
      trajectory: '1871 German unification → Triple Alliance vs Triple Entente → July 1914 diplomatic breakdown (L1, L2, L6)',
      lessonsCovered: [1, 2, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Anglo-German Dreadnought & Colonial Rivalry',
      color: '#0369a1',
      trajectory: '1906 HMS Dreadnought naval race → Moroccan crises & imperial competition → Mobilisation railway timetables (L2, L3, L6)',
      lessonsCovered: [2, 3, 6],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Militarism, Nationalism & Balkan Powder Keg',
      color: '#b91c1c',
      trajectory: 'Popular militarism → Pan-Slavism & Austro-Hungarian tension → Sarajevo assassination trigger (L1, L4, L5)',
      lessonsCovered: [1, 4, 5],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Balkan Self-Determination & Anti-War Voices',
      color: '#15803d',
      trajectory: 'Bosnian/Serbian nationalist movements → European socialist peace appeals overwhelmed in August 1914 (L4, L5, L6)',
      lessonsCovered: [4, 5, 6],
    },
  ],

  great_war_part2: [
    {
      id: 'sovereignty_state_power',
      title: 'Total War State, Conscription & Versailles',
      color: '#1e3a8a',
      trajectory: '1914 recruitment → 1916 Conscription & DORA → 1918 Armistice & 1919 Treaty of Versailles (L1, L3, L5)',
      lessonsCovered: [1, 3, 5],
    },
    {
      id: 'trade_technology_empire',
      title: 'Trench Attrition, Artillery, Poison Gas & Tanks',
      color: '#0369a1',
      trajectory: 'Western Front trench systems → Somme artillery & creeping barrage → Imperial troops, tanks & 1918 Hundred Days (L1, L2, L4)',
      lessonsCovered: [1, 2, 4],
    },
    {
      id: 'ideology_faith_causation',
      title: 'War Poetry, Morale & The Haig Debate',
      color: '#b91c1c',
      trajectory: 'Patriotic enlistment → Trench disillusionment → Historiographical debate over British generalship (L1, L2, L5)',
      lessonsCovered: [1, 2, 5],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Empire Soldiers, Munitionettes & Objectors',
      color: '#15803d',
      trajectory: 'Indian, Caribbean & Dominion soldiers → Female munitions workers & 1918 suffrage → Conscientious objectors (L3, L4)',
      lessonsCovered: [3, 4],
    },
  ],

  interwar_ww2: [
    {
      id: 'sovereignty_state_power',
      title: 'Dictatorships, Appeasement & Total War State',
      color: '#1e3a8a',
      trajectory: '1922–33 collapse of democracy → 1938 Munich & 1940 Emergency Powers → 1945 UN & Nuremberg settlement (L1, L2, L3, L6)',
      lessonsCovered: [1, 2, 3, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Blitzkrieg, Logistics & Commonwealth Sinews',
      color: '#0369a1',
      trajectory: 'Radar & Spitfires → 1943 Atlantic convoys, Stalingrad & D-Day → 2.5M Indian Army & Bengal Famine crisis (L3, L4, L5)',
      lessonsCovered: [3, 4, 5],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Fascism, Appeasement Myths & Atomic Dawn',
      color: '#b91c1c',
      trajectory: 'Interwar fascism vs Stalinism → “Guilty Men” vs archive defence → “Blitz Spirit” myth & atomic dilemma (L1, L2, L3, L6)',
      lessonsCovered: [1, 2, 3, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Home Front Resilience, Colonial Agency & Hibakusha',
      color: '#15803d',
      trajectory: 'Shelterers & Mass Observation → Ulric Cross, East African & Indian voices demanding freedom → Hibakusha memory (L3, L5, L6)',
      lessonsCovered: [3, 5, 6],
    },
  ],

  ks3_migration_britain: [
    {
      id: 'sovereignty_state_power',
      title: 'Royal Charters, Expulsions & Border Laws',
      color: '#1e3a8a',
      trajectory: 'Roman Wall garrisons → Norman Conquest & 1290 expulsion → Elizabeth’s 1565 invite & 1905 Aliens Act (L1, L2, L3, L5, L6)',
      lessonsCovered: [1, 2, 3, 5, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Wool, Silk, Ocean Ships & Industrial Labour',
      color: '#0369a1',
      trajectory: 'Jorvik & Steelyard trade → Norwich cloth & Spitalfields silk → EIC Cape route, Lascars & railway navvies (L1, L2, L3, L4, L5)',
      lessonsCovered: [1, 2, 3, 4, 5],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Refuge, Prejudice & Debates Over Belonging',
      color: '#b91c1c',
      trajectory: '1190 York violence & religious wars → Defoe 1701 & Punch stereotyping → Winder vs Panayi debate (L2, L3, L5, L6)',
      lessonsCovered: [2, 3, 5, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Newcomer Voices, Voting & Mutual Aid',
      color: '#15803d',
      trajectory: 'Regina & John Blanke’s petition → Equiano, Sancho’s 1774 vote & Somerset 1772 → Brune St & Zangwill (L1, L3, L4, L5, L6)',
      lessonsCovered: [1, 3, 4, 5, 6],
    },
  ],

  stuarts_civil_war: [
    {
      id: 'sovereignty_state_power',
      title: 'Divine Right, Regicide & Constitutional Limits',
      color: '#1e3a8a',
      trajectory: '1603 Union of the Crowns → Ship Money & 1642 war → 1649 Regicide & Protectorate → 1689 Bill & Claim of Right (L1, L2, L3, L5, L6)',
      lessonsCovered: [1, 2, 3, 5, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Cheap Print, Pamphlets & Rebuilding London',
      color: '#0369a1',
      trajectory: '1641 Ulster pamphlets → Leveller/Digger print & Hopkins woodcuts → 1665 Bills of Mortality & 1667 brick Act (L2, L3, L4, L6)',
      lessonsCovered: [2, 3, 4, 6],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Rival Churches, Witch Panic & Toleration',
      color: '#b91c1c',
      trajectory: '1605 Gunpowder backlash → Prayer Book & Ulster rising → 1645 witch trials & 1656 Jewish return → Seven Bishops (L1, L2, L4, L5, L6)',
      lessonsCovered: [1, 2, 4, 5, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Four-Nations Dissent & Ordinary Voices',
      color: '#15803d',
      trajectory: 'St Giles’ stool & National Covenant → Putney Debates, Diggers & Women’s Petition → John Gaule’s 1646 protest (L2, L3, L4, L5)',
      lessonsCovered: [2, 3, 4, 5],
    },
  ],

  medieval_world_connected: [
    {
      id: 'sovereignty_state_power',
      title: 'Rival Caliphates, Outremer & African Kingdoms',
      color: '#1e3a8a',
      trajectory: 'Divided caliphs (929–969) → Queen Melisende & Sultan Shajar al-Durr → Sundiata, Askia Muhammad & Benin’s Lisbon embassy (L1, L4, L5, L6)',
      lessonsCovered: [1, 4, 5, 6],
    },
    {
      id: 'trade_technology_empire',
      title: 'Paper, Monsoon Dhows, Gold & Porcelain Webs',
      color: '#0369a1',
      trajectory: 'Rag paper & astrolabes → Song sea lanes & Mongol paiza → Saharan salt–gold & Kilwa coins for Chinese celadon (L1, L2, L5, L6)',
      lessonsCovered: [1, 2, 5, 6],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Faith, Cosmology & Cross-Faith Trust',
      color: '#b91c1c',
      trajectory: 'Genizah inter-faith letters → Urban II, Mainz & 1099 siege → Psalter Map vs Al-Idrisi & Ibn Battuta scrutiny (L1, L2, L3, L4, L5, L6)',
      lessonsCovered: [1, 2, 3, 4, 5, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Scholars, Women Rulers & African Diplomacy',
      color: '#15803d',
      trajectory: 'Lubna of Córdoba & Kalonymos at Mainz → Usama & Shajar al-Durr → Griots, Timbuktu families & Oba Ozolua’s “trade of equals” (L1, L3, L4, L5, L6)',
      lessonsCovered: [1, 3, 4, 5, 6],
    },
  ],

  age_of_revolutions: [
    {
      id: 'sovereignty_state_power',
      title: 'Absolute Crown to Republic, Empire & Commons',
      color: '#1e3a8a',
      trajectory: 'Tennis Court Oath & 1793 Republic → Napoleon’s self-coronation → 1832 “Male Person” barrier & 1918–1928 Acts (L1, L2, L3, L4, L7)',
      lessonsCovered: [1, 2, 3, 4, 7],
    },
    {
      id: 'trade_technology_empire',
      title: 'Debt, Sugar Abolition & Wartime Industry',
      color: '#0369a1',
      trajectory: '1788 famine debt & assignat inflation → Haiti’s 1794 decree vs 1802 slavery rollback → 900k WWI munitions “Canary Girls” (L1, L2, L3, L7)',
      lessonsCovered: [1, 2, 3, 7],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Rights Charters, Code Civil & Political Backlash',
      color: '#b91c1c',
      trajectory: '1789 Rights vs Olympe de Gouges → Code Civil paradox → 1830/1848 barricades & Anti-Suffrage reaction (L1, L2, L3, L4, L6)',
      lessonsCovered: [1, 2, 3, 4, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Market Women, Barricades, Suffragists & Suffragettes',
      color: '#15803d',
      trajectory: 'Oct 1789 Versailles & Toussaint Louverture → Peterloo & Female Chartists → Fawcett, Kenney, Duleep Singh & Sylvia Pankhurst (L1, L2, L4, L5, L6, L7)',
      lessonsCovered: [1, 2, 4, 5, 6, 7],
    },
  ],

  the_shoah: [
    {
      id: 'sovereignty_state_power',
      title: 'Legal Dictatorship to Continental Genocide',
      color: '#1e3a8a',
      trajectory: '1935 Nuremberg Laws → Wartime ghetto administration → 1942 Wannsee coordination & Nuremberg Trials (L2, L3, L5, L7)',
      lessonsCovered: [2, 3, 5, 7],
    },
    {
      id: 'trade_technology_empire',
      title: 'Bureaucracy, Railways & Industrial Murder',
      color: '#0369a1',
      trajectory: 'Census cards & confiscated property → Reichsbahn deportation timetables → Operation Reinhard & Auschwitz-Birkenau (L2, L5, L6)',
      lessonsCovered: [2, 5, 6],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Racial Antisemitism, Complicity & Bystanders',
      color: '#b91c1c',
      trajectory: 'Pre-war Jewish cultural richness vs racial ideology → Einsatzgruppen & local collaboration across Europe (L1, L4, L6)',
      lessonsCovered: [1, 4, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Spiritual & Armed Jewish Resistance & Rescue',
      color: '#15803d',
      trajectory: 'Oneg Shabbat secret archive → Warsaw Ghetto Uprising & Roza Robota → Danish rescue & survivor rebuilding (L3, L5, L6, L7)',
      lessonsCovered: [3, 5, 6, 7],
    },
  ],

  cold_war: [
    {
      id: 'sovereignty_state_power',
      title: 'Superpower Spheres, Alliances & Collapse',
      color: '#1e3a8a',
      trajectory: 'Yalta/Potsdam & Iron Curtain → NATO vs Warsaw Pact & Berlin Wall → 1989 Revolutions & 1991 USSR dissolution (L1, L3, L7)',
      lessonsCovered: [1, 3, 7],
    },
    {
      id: 'trade_technology_empire',
      title: 'Nuclear Arms Race, Berlin Airlift & Space Race',
      color: '#0369a1',
      trajectory: '1945 Atom Bomb & Marshall Aid → Sputnik, ICBMs & Cuban quarantine → Economic stagnation vs SDI pressure (L1, L2, L4, L7)',
      lessonsCovered: [1, 2, 4, 7],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Capitalist Democracy vs Soviet Communism',
      color: '#b91c1c',
      trajectory: 'Truman Doctrine & Containment → Domino Theory in Asia → Gorbachev’s Glasnost & Perestroika (L1, L5, L7)',
      lessonsCovered: [1, 5, 7],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Eastern Bloc Dissent & Global Proxy Struggles',
      color: '#15803d',
      trajectory: '1956 Hungarian & 1968 Prague uprisings → Peace/CND movements → Solidarity & 1989 fall of the Berlin Wall (L3, L6, L7)',
      lessonsCovered: [3, 6, 7],
    },
  ],

  post_war_britain: [
    {
      id: 'sovereignty_state_power',
      title: 'Welfare State, Decolonisation & Modern Britain',
      color: '#1e3a8a',
      trajectory: '1945 Labour landslide & Beveridge Report → 1948 NHS & nationalisation → Post-imperial constitutional change (L1, L2, L5)',
      lessonsCovered: [1, 2, 5],
    },
    {
      id: 'trade_technology_empire',
      title: 'Post-War Reconstruction, Housing & Deindustrialisation',
      color: '#0369a1',
      trajectory: 'Austerity rebuilding & New Towns → Commonwealth labour recruitment → 1970s–80s industrial transformation (L1, L2, L5)',
      lessonsCovered: [1, 2, 5],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Social Consensus, Youth Culture & Equalities Law',
      color: '#b91c1c',
      trajectory: 'Cradle-to-grave welfare ideal → 1960s social liberalisation → Race Relations, Equal Pay & Equality Acts (L1, L3, L4)',
      lessonsCovered: [1, 3, 4],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Windrush Generation, Bristol Bus Boycott & Equal Rights',
      color: '#15803d',
      trajectory: '1948 HMT Empire Windrush → 1963 Bristol Bus Boycott → Dagenham women’s strike, LGBTQ+ & disability rights (L2, L3, L4, L5)',
      lessonsCovered: [2, 3, 4, 5],
    },
  ],

  us_civil_rights: [
    {
      id: 'sovereignty_state_power',
      title: 'Federal Courts, Presidents & Landmark Civil Rights Acts',
      color: '#1e3a8a',
      trajectory: 'Brown v. Board (1954) & Little Rock 101st Airborne → Civil Rights Act (1964) & Voting Rights Act (1965) → Fair Housing & UK Race Acts (L1, L2, L4, L5, L7)',
      lessonsCovered: [1, 2, 4, 5, 7],
    },
    {
      id: 'trade_technology_empire',
      title: 'Economic Boycotts, Television Cameras & Urban Poverty',
      color: '#0369a1',
      trajectory: '381-day Montgomery carpools & consumer sit-ins → Televised Birmingham hoses & Selma → De facto northern housing & job gaps (L2, L3, L4, L5, L6)',
      lessonsCovered: [2, 3, 4, 5, 6],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Non-Violent Direct Action vs Self-Defence & Black Power',
      color: '#b91c1c',
      trajectory: 'MLK’s Letter from Birmingham Jail & Christian non-violence → Malcolm X’s Ballot or the Bullet → Stokely Carmichael & Black Panther Ten-Point Program (L3, L4, L6)',
      lessonsCovered: [3, 4, 6],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Grassroots Students, Black Women & Transatlantic Protest',
      color: '#15803d',
      trajectory: 'Mamie Till, Rosa Parks & Jo Ann Robinson → Diane Nash, Fannie Lou Hamer & Ella Baker’s SNCC → Claudia Jones, Bristol 1963 & Mexico City 1968 (L1, L2, L3, L5, L7)',
      lessonsCovered: [1, 2, 3, 5, 7],
    },
  ],

  // =============================================================
  // KEY STAGE 4 / GCSE SPECIFICATION UNITS (6 COURSES)
  // =============================================================
  edexcel_medicine: [
    {
      id: 'sovereignty_state_power',
      title: 'Laissez-Faire to 1875 Public Health & 1948 NHS',
      color: '#1e3a8a',
      trajectory: 'Medieval royal non-intervention → 1875 Public Health Act → 1948 NHS, mass vaccination & anti-smoking laws (KT1, KT3, KT4)',
      lessonsCovered: [1, 3, 4],
    },
    {
      id: 'trade_technology_empire',
      title: 'Printing, Microscopes, Antiseptics & Western Front Surgery',
      color: '#0369a1',
      trajectory: 'Renaissance printing press → Jenner, Simpson & Lister → 1914–18 X-rays, Thomas splint, blood bank & mass penicillin (KT2–KT5)',
      lessonsCovered: [2, 3, 4, 5],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Four Humours & Church to Germ Theory & DNA',
      color: '#b91c1c',
      trajectory: 'Galenic Four Humours & miasma → Vesalius & Harvey → Pasteur’s 1861 Germ Theory, Koch & Crick/Watson/Franklin DNA (KT1–KT4)',
      lessonsCovered: [1, 2, 3, 4],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Nursing Reform, RAMC/FANY & Universal Healthcare',
      color: '#15803d',
      trajectory: 'Nightingale’s hospital reforms → FANY & RAMC stretcher-bearers on the Western Front → Free NHS access for all (KT3, KT4, KT5)',
      lessonsCovered: [3, 4, 5],
    },
  ],

  eee: [
    {
      id: 'sovereignty_state_power',
      title: 'Female Monarchy, Privy Council & Catholic Plots',
      color: '#1e3a8a',
      trajectory: '1558 legitimacy & Privy Council → 1569 Revolt of Northern Earls, Ridolfi, Throckmorton & Babington Plots (KT1, KT2)',
      lessonsCovered: [1, 2],
    },
    {
      id: 'trade_technology_empire',
      title: 'Galleon Design, Drake’s Circumnavigation & Virginia',
      color: '#0369a1',
      trajectory: 'Astrolabes & race-built galleons → Drake’s 1577–80 voyage & Cadiz raid → Raleigh’s Roanoke colonies & 1588 Armada defeat (KT2, KT3)',
      lessonsCovered: [2, 3],
    },
    {
      id: 'ideology_faith_causation',
      title: '1559 Religious Settlement vs Puritan & Papal Challenges',
      color: '#b91c1c',
      trajectory: 'Acts of Supremacy & Uniformity → Puritan crucifix/vestment controversies → 1570 Papal Bull & Jesuit missions (KT1, KT2)',
      lessonsCovered: [1, 2],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Education, Pastimes, Vagabondage & Poor Relief Laws',
      color: '#15803d',
      trajectory: 'Enclosure & rising vagabondage → 1563 Statute of Artificers, 1572 Vagabonds Act & 1576 Poor Relief Act (KT3)',
      lessonsCovered: [3],
    },
  ],

  gcse_cold_war: [
    {
      id: 'sovereignty_state_power',
      title: 'Grand Alliance Breakdown to Soviet Collapse (1941–91)',
      color: '#1e3a8a',
      trajectory: 'Tehran/Yalta/Potsdam & satellite states → Berlin Ultimatum/Wall & Brezhnev Doctrine → 1989–91 Warsaw Pact & USSR collapse (KT1–KT3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'trade_technology_empire',
      title: 'Marshall Plan, Comecon, Missiles, Détente & SDI',
      color: '#0369a1',
      trajectory: 'Marshall Aid vs Comecon → Berlin Airlift, Cuban missiles & Test Ban Treaty → SALT 1, Helsinki & Reagan’s SDI (KT1–KT3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Truman Doctrine, Brezhnev Doctrine & Gorbachev’s New Thinking',
      color: '#b91c1c',
      trajectory: 'Long/Novikov telegrams & Cominform → Brezhnev Doctrine → Carter Doctrine, Evil Empire & Gorbachev’s New Thinking (KT1–KT3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'resistance_agency_rights',
      title: '1956 Hungary, 1968 Prague Spring & 1989 Berlin Wall',
      color: '#15803d',
      trajectory: 'Nagy’s 1956 Hungarian Uprising → Dubček’s 1968 Socialism with a Human Face → Helsinki Basket 3 & November 1989 Berlin Wall fall (KT1–KT3)',
      lessonsCovered: [1, 2, 3],
    },
  ],

  cme_new: [
    {
      id: 'sovereignty_state_power',
      title: 'British Mandate, Partition, Wars & Peace Accords',
      color: '#1e3a8a',
      trajectory: '1947 UN Partition & 1948–49 War → 1967 Six-Day War territorial shifts → 1978 Camp David & 1993–95 Oslo I/II Accords (KT1–KT3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'trade_technology_empire',
      title: 'Suez Canal, Cold War Arms & 1973 Oil Weapon',
      color: '#0369a1',
      trajectory: '1956 Suez nationalisation → US/Soviet superpower arms transfers → 1973 Yom Kippur War & OPEC oil embargo (KT1–KT3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Zionism, Pan-Arab Nationalism & Competing Claims',
      color: '#b91c1c',
      trajectory: 'Post-Holocaust Jewish statehood & Arab nationalism → Nasserism, PLO Charter, Hamas & Israeli settler politics (KT1–KT3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Refugees, Fedayeen, First Intifada & Peace Diplomacy',
      color: '#15803d',
      trajectory: 'Palestinian & Jewish refugee crises → Arafat & PLO → 1987 First Intifada grassroots resistance & Rabin-Arafat talks (KT1–KT3)',
      lessonsCovered: [1, 2, 3],
    },
  ],

  russia_soviet_union: [
    {
      id: 'sovereignty_state_power',
      title: 'Autocracy & Dual Control to Stalin’s One-Party Police State',
      color: '#1e3a8a',
      trajectory: 'Feb & Oct 1917 Revolutions → Closing Constituent Assembly & Politburo Centralisation → NKVD Great Terror & 1936 Constitution (KT1–KT3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'trade_technology_empire',
      title: 'War Communism & NEP to Five-Year Plans & Collectivisation',
      color: '#0369a1',
      trajectory: '1918–21 Grain Requisitioning → 1921 NEP Recovery → 1929 Collectivisation, Mechanisation & Gosplan Industrialisation (KT2, KT4)',
      lessonsCovered: [2, 4],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Bolshevik Agitprop to Socialist Realism, Religion & Cult of Stalin',
      color: '#b91c1c',
      trajectory: 'Lenin’s April Theses & Likbez → Glavlit Censorship, Anti-Religious Drives, Pioneers & 1938 Short Course (KT1–KT3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Peasant Opposition, Women’s Roles & Minority Persecution',
      color: '#15803d',
      trajectory: '1921 Kronstadt & Zhenotdel → Dekulakisation & 1932–33 Ukrainian Famine → 1936 Family Code & 1937–41 Border Deportations (KT2, KT4)',
      lessonsCovered: [2, 4],
    },
  ],

  maos_china: [
    {
      id: 'sovereignty_state_power',
      title: 'Civil War Victory & Party Consolidation to Cultural Revolution',
      color: '#1e3a8a',
      trajectory: '1945–49 Civil War & PRC State → Hundred Flowers & Anti-Rightist Purge → 1966 Cultural Revolution, Gang of Four & 1976 Transition (KT1, KT3)',
      lessonsCovered: [1, 3],
    },
    {
      id: 'trade_technology_empire',
      title: 'Land Reform & Five-Year Plans to Great Leap & Liu–Deng Recovery',
      color: '#0369a1',
      trajectory: '1950 Land Reform & 1953 Five-Year Plan → 1958 People’s Communes, Backyard Steel & Famine → 1961–65 Liu Shaoqi & Deng Xiaoping Pragmatic Recovery (KT2)',
      lessonsCovered: [2],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Thought Reform & Little Red Book to Cultural Control & Religion',
      color: '#b91c1c',
      trajectory: 'Yan’an & Thought Reform → Cult of Mao, Jiang Qing Model Operas & Propaganda → Smashing the Four Olds & Suppression of Faith (KT1, KT3, KT4)',
      lessonsCovered: [1, 3, 4],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Marriage Reform & Barefoot Doctors to Peasant & Youth Experience',
      color: '#15803d',
      trajectory: '1950 Marriage Law & Female Labour → Barefoot Doctors & Literacy Expansion → Up to the Mountains Youth Exile & Dissident Voices (KT2–KT4)',
      lessonsCovered: [2, 3, 4],
    },
  ],

  weimar_nazi_germany: [
    {
      id: 'sovereignty_state_power',
      title: 'Weimar Democracy to Hitler’s Totalitarian Dictatorship',
      color: '#1e3a8a',
      trajectory: '1919 Weimar Constitution & Article 48 → 1933 Reichstag Fire, Enabling Act & 1934 Night of the Long Knives (KT1–KT3)',
      lessonsCovered: [1, 2, 3],
    },
    {
      id: 'trade_technology_empire',
      title: 'Hyperinflation, Stresemann Recovery, Depression & Rearmament',
      color: '#0369a1',
      trajectory: '1923 Ruhr & hyperinflation → Rentenmark, Dawes/Young Plans → 1929 Wall Street Crash & Nazi Autobahn/rearmament economy (KT1, KT2, KT4)',
      lessonsCovered: [1, 2, 4],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Propaganda, Church Control, Youth & Racial Persecution',
      color: '#b91c1c',
      trajectory: 'Stab-in-the-Back myth → Goebbels censorship, Hitler Youth & League of German Maidens → 1935 Nuremberg Laws & Kristallnacht (KT1, KT3, KT4)',
      lessonsCovered: [1, 3, 4],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Weimar Women’s Freedoms vs Opposition to Nazi Control',
      color: '#15803d',
      trajectory: '1920s female voting & cultural freedom → Niemöller’s Confessional Church, Edelweiss Pirates & Swing Youth opposition (KT1, KT3, KT4)',
      lessonsCovered: [1, 3, 4],
    },
  ],

  usa: [
    {
      id: 'sovereignty_state_power',
      title: 'Federal Law vs Jim Crow States & Presidential War Powers',
      color: '#1e3a8a',
      trajectory: '1954 Brown v. Topeka & Little Rock federal intervention → 1964 Civil Rights & 1965 Voting Rights Acts → Tonkin Resolution & Watergate (KT1–KT4)',
      lessonsCovered: [1, 2, 3, 4],
    },
    {
      id: 'trade_technology_empire',
      title: 'Economic Boycotts & Asymmetric Vietnam Warfare',
      color: '#0369a1',
      trajectory: '1955–56 Montgomery Bus Boycott → US helicopters, Operation Rolling Thunder & napalm vs Ho Chi Minh Trail & Vietcong tunnels (KT1, KT3)',
      lessonsCovered: [1, 3],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Non-Violent Direct Action, Black Power & Domino Theory',
      color: '#b91c1c',
      trajectory: 'King’s Christian non-violence vs Malcolm X & Black Panthers → Cold War Domino Theory vs televised Tet Offensive shock (KT1–KT4)',
      lessonsCovered: [1, 2, 3, 4],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Grassroots Civil Rights Activists & Anti-Vietnam Protest',
      color: '#15803d',
      trajectory: 'Rosa Parks, Greensboro sit-ins, Freedom Riders & Selma → Student, draft-resistance, Kent State & veteran peace movements (KT1, KT2, KT4)',
      lessonsCovered: [1, 2, 4],
    },
  ],

  migrants_britain: [
    {
      id: 'sovereignty_state_power',
      title: 'Royal Charters, Alien Status, Nationality Laws & Equal Rights',
      color: '#1e3a8a',
      trajectory: 'Medieval royal protections & ‘alien’ status → Tudor/Stuart letters of denization → 1905 Aliens Act, 1948/1962/1971 Nationality & Immigration Acts, and 1965 Race Relations Act (L2, L3, L6, L13, L14)',
      lessonsCovered: [2, 3, 6, 13, 14],
    },
    {
      id: 'trade_technology_empire',
      title: 'Trade, Guild Crafts, Industrial Ports & Post-War Public Services',
      color: '#0369a1',
      trajectory: 'Jorvik North Sea crafts & Flemish/Huguenot silk weaving → Liverpool Atlantic trade & East End tailoring → NHS, transport reconstruction & Leicester commerce (L1, L4, L5, L7, L8, L9, L11, L12, L16)',
      lessonsCovered: [1, 4, 5, 7, 8, 9, 11, 12, 16],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Refuge, Persecution, Media Narratives & Cultural Transformation',
      color: '#b91c1c',
      trajectory: 'Protestant Huguenot & Russian Jewish refugees → 19th/20th-century press & anti-immigration campaigns → Caribbean music, food, Portobello Road & Notting Hill Carnival (L5, L8, L10, L12, L14, L18)',
      lessonsCovered: [5, 8, 10, 12, 14, 18],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Mutual Self-Help, Civil Rights & Black Activism in Britain',
      color: '#15803d',
      trajectory: 'John Blanke, Equiano & Mary Seacole → 1963 Bristol Bus Boycott → Notting Hill ‘pardner’ schemes, Claudia Jones, West Indian Gazette, British Black Panthers & the 1970 Mangrove Nine (L5, L9, L15, L17, L18, L19, L20)',
      lessonsCovered: [5, 9, 15, 17, 18, 19, 20],
    },
  ],

  warfare_british_society: [
    {
      id: 'weaponry_tactics_command',
      title: 'Weaponry, Tactics & Command Evolution',
      color: '#b91c1c',
      trajectory: 'Longbow & steel plate (Falkirk 1298, Agincourt 1415) → Pike-and-shot & Naseby cavalry (1645) → Smoothbore squares at Waterloo (1815) & Minié rifles → Tanks, precision GPS & asymmetric IEDs (L1, L3, L4, L5, L8, L9, L11, L13, L15, L16)',
      lessonsCovered: [1, 3, 4, 5, 8, 9, 11, 13, 15, 16],
    },
    {
      id: 'recruitment_training_logistics',
      title: 'Recruitment, Training & Professional Standing Forces',
      color: '#1e3a8a',
      trajectory: 'Feudal knight service & Statute of Winchester → New Model Army (1645) & 1689 Bill of Rights → Cardwell’s purchase abolition (1868–81) → Total War conscription (1916/1941) & all-volunteer specialist corps (L2, L6, L10, L13, L14)',
      lessonsCovered: [2, 6, 10, 13, 14],
    },
    {
      id: 'civilian_tax_homefront',
      title: 'Civilian Impact, War Taxation & Home Front Survival',
      color: '#0369a1',
      trajectory: 'Purveyance & French coastal raids → Civil War assessments, free quarter & Clubmen → DORA, rationing & Conscientious Objectors → Blitz London evacuation, Anderson/Tube shelters, South Hallsville & Bethnal Green (L2, L7, L14, L17, L18, L19, L20, L21)',
      lessonsCovered: [2, 7, 14, 17, 18, 19, 20, 21],
    },
    {
      id: 'reporting_propaganda_sources',
      title: 'Media Reporting, Censorship & Public Attitudes',
      color: '#15803d',
      trajectory: 'Civil War newsbooks → W.H. Russell’s Crimean telegraph & Fenton’s photos → Falklands & embedded Iraq correspondents → MOI censorship, Mass Observation & London Can Take It (L7, L10, L12, L16, L22)',
      lessonsCovered: [7, 10, 12, 16, 22],
    },
  ],

  richard_and_john: [
    {
      id: 'feudal_kingship',
      title: 'Feudal Order, Royal Authority & Constitutional Law',
      color: '#1e3a8a',
      trajectory: 'Feudal homage & knight service → Absentee Richard I vs King John’s presence → 1215 Magna Carta at Runnymede & 1216 Bristol Reissue under William Marshal (L1, L2, L3, L11, L12)',
      lessonsCovered: [1, 2, 3, 11, 12],
    },
    {
      id: 'exchequer_society',
      title: 'Exchequer Taxation, Towns, Villages & Minority Vulnerability',
      color: '#0369a1',
      trajectory: 'Demesne, sheriffs, eleven scutages & 1207 Thirteenth → Open-field farms vs chartered wool towns → 1189–90 anti-Jewish pogroms & 1210 Bristol Tallage (L3, L4, L10)',
      lessonsCovered: [3, 4, 10],
    },
    {
      id: 'overseas_warfare',
      title: 'Third Crusade, German Ransom & Loss of Normandy',
      color: '#b91c1c',
      trajectory: '1188 Saladin Tithe & Third Crusade at Acre/Arsuf → Austrian capture & 150,000-mark ransom → Chateau Gaillard (£12k) & Rouen’s 1204 surrender (L5, L6, L7, L8)',
      lessonsCovered: [5, 6, 7, 8],
    },
    {
      id: 'papacy_magna_carta',
      title: 'Papal Interdict, Civil War & Boy-King Survival',
      color: '#15803d',
      trajectory: 'Canterbury clash & 1208–13 Interdict → Bouvines defeat (1214) & First Barons’ War at Rochester → John’s Newark death & Gloucester coronation (L9, L10, L11, L12)',
      lessonsCovered: [9, 10, 11, 12],
    },
  ],

  henry_viii_ministers: [
    {
      id: 'sovereignty_state_power',
      title: 'Tudor Sovereignty, Privy Council, Finance & Parliamentary Statute',
      color: '#1e3a8a',
      trajectory: 'Henry VIII’s 1509 accession & Wolsey’s Star Chamber/Eltham Ordinances → Cromwell’s Privy Council, Court of Augmentations & statute management → 1540 Act of Attainder (L1, L2, L5, L7, L8)',
      lessonsCovered: [1, 2, 5, 7, 8],
    },
    {
      id: 'trade_technology_empire',
      title: 'European Diplomacy, Royal Finance & Monastic Wealth',
      color: '#0369a1',
      trajectory: 'Treaty of London (1518) & Field of the Cloth of Gold (1520) → 1525 Amicable Grant & Pavia setback → Valor Ecclesiasticus (1535) & Dissolution windfall (L2, L3, L7, L11)',
      lessonsCovered: [2, 3, 7, 11],
    },
    {
      id: 'ideology_faith_causation',
      title: 'The Great Matter, Break with Rome & English Reformation',
      color: '#b91c1c',
      trajectory: 'Defender of the Faith & Catherine’s annulment battle → Act of Succession & Act of Supremacy (1534) → Cranmer’s English Bible, Injunctions & Dissolution of the Monasteries (L4, L6, L9, L10, L11)',
      lessonsCovered: [4, 6, 9, 10, 11],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Dissent, Conscience & Popular Resistance (1525–40)',
      color: '#15803d',
      trajectory: 'Suffolk resistance to the 1525 Amicable Grant → Catherine of Aragon, Elizabeth Barton, John Fisher & Thomas More → Robert Aske & the 1536 Pilgrimage of Grace (L2, L4, L10, L12)',
      lessonsCovered: [2, 4, 10, 12],
    },
  ],

  anglo_saxon_norman: [
    {
      id: 'sovereignty_state_power',
      title: 'Royal Authority, Earldoms, Feudal Tenure & Domesday Governance',
      color: '#1e3a8a',
      trajectory: 'Edward’s Witan, shire reeves & geld → William’s land forfeiture, Marcher earldoms & feudal hierarchy → Forest Laws, royal writs & 1086 Domesday Book (L1, L5, L7, L9, L11, L12)',
      lessonsCovered: [1, 5, 7, 9, 11, 12],
    },
    {
      id: 'trade_technology_empire',
      title: 'Anglo-Saxon Burhs, Castles & Military Transformation',
      color: '#0369a1',
      trajectory: 'Fortified burh trade & silver pennies → 1066 shield walls vs Norman cavalry & archers at Hastings → 500 motte-and-bailey castles & stone keeps controlling England (L1, L3, L4, L5, L9)',
      lessonsCovered: [1, 3, 4, 5, 9],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Papal Banner, Church Reform & Norman Cultural Dominance',
      color: '#b91c1c',
      trajectory: 'Harold’s sacred oath & papal backing for William → Archbishop Lanfranc’s synods, celibacy, church courts & Romanesque cathedrals → Norman-French aristocratic culture (L1, L2, L9, L10)',
      lessonsCovered: [1, 2, 9, 10],
    },
    {
      id: 'resistance_agency_rights',
      title: 'English Rebellions, Harrying of the North & Baronial Revolt',
      color: '#15803d',
      trajectory: 'Exeter (1068), Edwin & Morcar, York & Hereward at Ely (1070–71) → Harrying of the North devastation → Revolt of the Earls (1075) & Bishop Odo’s 1088 rebellion (L6, L7, L8, L12)',
      lessonsCovered: [6, 7, 8, 12],
    },
  ],

  spain_new_world: [
    {
      id: 'exploration_voyages_geopolitics',
      title: 'Exploration, Voyages & Atlantic Geopolitics',
      color: '#0369a1',
      trajectory: 'Reconquista & Isabella’s 1492 sponsorship → Columbus’s Atlantic loop & La Navidad → Cuba, Balboa’s Pacific claim & Magellan’s circumnavigation (L1, L2, L5, L6)',
      lessonsCovered: [1, 2, 5, 6],
    },
    {
      id: 'indigenous_conquest_resistance',
      title: 'Indigenous Peoples, Conquest & Resistance',
      color: '#9a3412',
      trajectory: 'Tainos, Caribs & Caonabó → Cortés, Malintzin & Tlaxcalan alliance in Tenochtitlan → Inca civil war, Cajamarca & Manco Inca’s Siege of Cuzco (L3, L7, L8, L10, L11)',
      lessonsCovered: [3, 7, 8, 10, 11],
    },
    {
      id: 'colonial_law_governance',
      title: 'Colonial Law, Missionaries & Imperial Governance',
      color: '#065f46',
      trajectory: 'Santo Domingo, smallpox & Montesinos’s 1511 sermon → New Spain rebuilding & Panama → Viceroys, encomiendas, Las Casas & 1542 New Laws revolt (L4, L9, L12)',
      lessonsCovered: [4, 9, 12],
    },
    {
      id: 'silver_trade_impact_spain',
      title: 'Silver, Trade, Slavery & Economic Impact on Spain',
      color: '#1e3a8a',
      trajectory: 'Potosí & Zacatecas silver discoveries (1545–46) & La Paz (1548) → asiento slave trade, House of Trade, Council of the Indies & Castilian inflation by c1555 (L13, L14)',
      lessonsCovered: [13, 14],
    },
  ],
  british_america: [
    {
      id: 'society_economy',
      title: 'Settlement, Trade & Maritime Order',
      color: '#0369a1',
      trajectory: '1713 Utrecht & immigration → Atlantic trade, piracy & Spotswood → Molasses Act, smuggling & fur diplomacy (L1, L2, L5)',
      lessonsCovered: [1, 2, 5],
    },
    {
      id: 'slavery_resistance',
      title: 'Slavery, Resistance & Uneven Aftermath',
      color: '#9a3412',
      trajectory: 'Middle Passage, rice plantations & Georgia 1735 ban → Fort Mose, Stono (1739) & NY Conspiracy (1741) → Book of Negroes, Birchtown & Loyalists (L3, L4, L16)',
      lessonsCovered: [3, 4, 16],
    },
    {
      id: 'culture_ideas',
      title: 'Faith, Enlightenment & Print Culture',
      color: '#6b21a8',
      trajectory: 'Great Awakening, Whitefield & Old/New Lights → Literacy, newspapers, Franklin & 1754 Albany Plan (L6, L7)',
      lessonsCovered: [6, 7],
    },
    {
      id: 'war_revolution',
      title: 'Imperial Wars & American Revolution',
      color: '#065f46',
      trajectory: 'King George’s War & French-Indian War → Pontiac, Proclamation Act, Paxton Boys & Sugar Act → Stamp Act to Saratoga, Yorktown & 1783 Peace of Paris (L8–L15)',
      lessonsCovered: [8, 9, 10, 11, 12, 13, 14, 15],
    },
  ],

  american_west: [
    {
      id: 'sovereignty_state_power',
      title: 'Federal Expansion, Broken Treaties, Lawmen & Range Wars',
      color: '#1e3a8a',
      trajectory: '1834 Permanent Indian Frontier & 1851/1868 Fort Laramie Treaties → frontier marshals & vigilance committees → OK Corral, Johnson County War & 1887 Dawes Act (L3, L4, L7, L8, L10, L12)',
      lessonsCovered: [3, 4, 7, 8, 10, 12],
    },
    {
      id: 'trade_technology_empire',
      title: 'Oregon Trail, Transcontinental Railroads, Ranching & Dry Farming',
      color: '#0369a1',
      trajectory: '1836 Oregon Trail & 1849 Gold Rush → 1862 Homestead/Railroad Acts, Goodnight/McCoy/Iliff cattle boom → wind pumps, barbed wire & 1886–87 end of open range (L2, L5, L6, L9)',
      lessonsCovered: [2, 5, 6, 9],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Sacred Land Worldviews vs Manifest Destiny & Assimilation',
      color: '#b91c1c',
      trajectory: 'Plains reverence for Wakan Tanka & Pahá Sápa (Black Hills) vs white Manifest Destiny & Mormon Zion → Wovoka’s 1889 Ghost Dance vs Carlisle boarding schools (L1, L2, L11, L12)',
      lessonsCovered: [1, 2, 11, 12],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Indigenous Resistance, Exodusters & Diverse Frontier Lives',
      color: '#15803d',
      trajectory: 'Red Cloud’s War (1866–68) & Little Bighorn / Greasy Grass (1876) → Black cowboys, Chinese railway crews & 1879 Kansas Exodusters → Wounded Knee (1890) & Zitkála-Šá (L1, L5, L6, L8, L9, L11, L12)',
      lessonsCovered: [1, 5, 6, 8, 9, 11, 12],
    },
  ],

  crime_punishment: [
    {
      id: 'sovereignty_state_power',
      title: 'Monarchs, Parliament, Royal Courts & State Authority',
      color: '#1e3a8a',
      trajectory: 'Anglo-Saxon King’s Peace & Norman Forest Laws/Murdrum → Tudor Heresy/Treason, 1605 Gunpowder Plot & Bloody Code → Peel’s 1820s–29 reforms, Conscientious Objectors & 1965 Death Penalty Abolition (L1–L3, L5, L7, L10–L12, L15–L16)',
      lessonsCovered: [1, 2, 3, 5, 7, 10, 11, 12, 15, 16],
    },
    {
      id: 'trade_technology_empire',
      title: 'Policing, Science, Technology & Urban Environments',
      color: '#0369a1',
      trajectory: 'Tithings, hue and cry & town watchmen → 1749 Bow Street Runners, 1829 Metropolitan Police & 1878 CID → Whitechapel H Division beats (c1870–1900) → 1901 fingerprints, 1984 DNA & cyber units (L1–L3, L6, L9, L11, L13–L14, L17–L20)',
      lessonsCovered: [1, 2, 3, 6, 9, 11, 13, 14, 17, 18, 19, 20],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Church, Print Media, Social Attitudes & Definitions of Crime',
      color: '#b91c1c',
      trajectory: 'Church Sanctuary, Benefit of Clergy & 1215 end of Ordeal → Tudor Reformation, vagabondage pamphlets & 1645–47 Hopkins witch-hunts → 1736 Witchcraft repeal, 1888 Whitechapel press & modern hate/drug laws (L4–L8, L10, L13, L18, L20)',
      lessonsCovered: [4, 5, 6, 7, 8, 10, 13, 18, 20],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Retribution, Deterrence, Reformers & Rehabilitation',
      color: '#15803d',
      trajectory: 'Saxon Wergild to Norman deterrence → North America & Australia transportation → Tolpuddle Martyrs, Howard, Fry & 1842 Pentonville Separate System → Borstals, open prisons & Derek Bentley (L1–L2, L6–L7, L10, L12, L15–L16)',
      lessonsCovered: [1, 2, 6, 7, 10, 12, 15, 16],
    },
  ],
};

// Backward-compatible legacy aliases (non-enumerable so vertical progression never double-counts)
Object.defineProperties(UNIT_THEMATIC_STRANDS, {
  medicine_through_time: { value: UNIT_THEMATIC_STRANDS.edexcel_medicine, enumerable: false },
  conflict_middle_east: { value: UNIT_THEMATIC_STRANDS.cme_new, enumerable: false },
});

/**
 * Returns the 4 Thematic Strands for any unit, falling back cleanly if unlisted.
 */
export function getThematicStrandsForUnit(unitId) {
  if (UNIT_THEMATIC_STRANDS[unitId]) {
    return UNIT_THEMATIC_STRANDS[unitId];
  }
  return [
    {
      id: 'sovereignty_state_power',
      title: 'Power, Democracy & State',
      color: '#1e3a8a',
      trajectory: 'State institutions, governance, authority and constitutional development',
      lessonsCovered: [],
    },
    {
      id: 'trade_technology_empire',
      title: 'Trade, Technology & Empire',
      color: '#0369a1',
      trajectory: 'Economic engines, technical innovations and global connections',
      lessonsCovered: [],
    },
    {
      id: 'ideology_faith_causation',
      title: 'Belief, Science & Worldviews',
      color: '#b91c1c',
      trajectory: 'Religious beliefs, scientific breakthroughs and drivers of historical change',
      lessonsCovered: [],
    },
    {
      id: 'resistance_agency_rights',
      title: 'Everyday Life, Agency & Rights',
      color: '#15803d',
      trajectory: 'Lived experience, social struggle, rights development and human agency',
      lessonsCovered: [],
    },
  ];
}

/**
 * Returns ordered All-Through vertical progression (KS2 → KS3 → GCSE) for a specific strand.
 */
export function getVerticalProgression(strandId) {
  const result = [];
  for (const meta of CANONICAL_ALL_THROUGH_UNITS) {
    const strands = UNIT_THEMATIC_STRANDS[meta.unitId];
    if (!strands) continue;
    const match = strands.find((s) => s.id === strandId);
    if (match) {
      result.push({
        unitId: meta.unitId,
        phase: meta.phase,
        cohort: meta.cohort,
        displayTitle: meta.displayTitle,
        ...match,
      });
    }
  }
  return result;
}

if (typeof window !== 'undefined') {
  window.CurriculumStrands = {
    MASTER_DISCIPLINARY_STRANDS,
    CANONICAL_ALL_THROUGH_UNITS,
    UNIT_THEMATIC_STRANDS,
    getThematicStrandsForUnit,
    getVerticalProgression,
  };
}
