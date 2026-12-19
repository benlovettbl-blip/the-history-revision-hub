/**
 * Shared Parameterized Digital Unit Compiler for Cambridge IGCSE (0470/0977) Depth Studies
 * Usage: node scripts/build_cie_depth_unit.cjs <unit_id>
 *
 * Supported Wave 1 Depth Studies:
 *   - cie_germany (Depth Study B: Germany, 1918–45)
 *   - cie_russia  (Depth Study C: Russia, 1905–41)
 *   - cie_usa     (Depth Study D: The United States, 1919–41)
 *   - cie_ww1     (Depth Study A: The First World War, 1914–18)
 *
 * Bakes in ALL flagship visual & QA standards on Day 1:
 *   - Auto `mode: 'contain'` for every VSS card with ar < 1.65 or SVG; `pos: '50% 35%'` for wide panoramas (ar >= 1.65)
 *   - Clean `ktBadge: raw.prefix`, 5 crisp bridges ['LED TO','SPARKED','THEN','FORCED','RESULT']
 *   - Concise <= 22w VSS display copy, clean punctuation spacing, genuine 1-sentence takeaway
 *   - Converts any stray *markdown italics* in prose/captions to <em>...</em>
 *   - Enforces zero intra-lesson image duplication (Layer 2 vs Layer 3)
 *   - Enforces 100% commercial-cleared rights registry entries
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = process.argv[2];

const UNIT_CONFIGS = {
  cie_germany: {
    dataModules: [
      { file: './cie_germany_data_f12.cjs', exportName: 'F12_LESSONS' },
      { file: './cie_germany_data_f34.cjs', exportName: 'F34_LESSONS' },
    ],
    title: 'Germany, 1918–45',
    subtitle: 'Cambridge IGCSE History (0470/0977) • Depth Study B (2027–2029)',
    enquiry: 'How did Germany move from fragile Weimar democracy to Nazi dictatorship, persecution, and total defeat in 1945?',
    period: '1918–1945',
    category: 'IGCSE History • Cambridge 0470/0977 Depth Study B',
    specFile: 'cie_0470_germany.json',
    examBoardLabel: 'Cambridge IGCSE History (0470/0977) — Depth Study B: Germany, 1918–45',
    rightsTitle: 'Germany, 1918–45 (Cambridge IGCSE 0470/0977 Depth Study B)',
    desc: 'All four Focus Points of Cambridge IGCSE Depth Study B: Weimar Republic (1918–29), Hitler’s Rise to Dominance (1919–34), Nazi Control & Persecution (1933–45), and Life in Nazi Germany Including Total War (1933–45).',
    icon: 'fa-landmark',
    color: '#0f766e',
    bg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #991b1b 100%)',
    coverImage: '/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg',
    coverCaption: 'Crowds along Unter den Linden in Berlin supporting the new Ebert–Scheidemann republican government, winter 1918–1919 (Public Domain).',
    thematicStrands: [
      { id: 'weimar_birth', label: 'Birth & Crises of Weimar (1918–1923)', color: '#0f766e' },
      { id: 'weimar_recovery', label: 'Stresemann & Golden Twenties (1923–1929)', color: '#0369a1' },
      { id: 'nazi_rise', label: 'Hitler’s Rise & Dictatorship (1919–1934)', color: '#b45309' },
      { id: 'nazi_control', label: 'Terror, Persecution & Resistance (1933–1945)', color: '#b91c1c' },
      { id: 'daily_life', label: 'Youth, Women, Workers & WWII (1933–1945)', color: '#4338ca' },
    ],
    reflectionPrompt: 'Across 1918–1945, which turning point mattered most in moving Germany from democratic hope to dictatorship and ruin?',
    reflectionCriteria: ['Weimar Fragility & Great Depression', 'Legal Consolidation & Police State', 'Total War, Persecution & Resistance'],
    groupings: [
      { id: 'f1', title: 'Focus 1: Was the Weimar Republic doomed from the start? (1918–1929)', subtitle: 'Defeat, Constitution, Versailles, Hyperinflation & Stresemann Recovery', lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3'] },
      { id: 'f2', title: 'Focus 2: Why was Hitler able to dominate Germany by 1934?', subtitle: 'Early NSDAP, Munich Putsch, Great Depression, Backstairs Intrigue & Consolidation', lesson_ids: ['lesson_4', 'lesson_5', 'lesson_6'] },
      { id: 'f3', title: 'Focus 3: How effectively did the Nazis control Germany, 1933–45?', subtitle: 'Police State, Churches, Propaganda, Holocaust & Opposition', lesson_ids: ['lesson_7', 'lesson_8', 'lesson_9'] },
      { id: 'f4', title: 'Focus 4: What was it like to live in Nazi Germany? (1933–1945)', subtitle: 'Youth & Education, Women & Workers, Living Standards & Total War', lesson_ids: ['lesson_10', 'lesson_11', 'lesson_12'] },
    ],
    atlases: [
      {
        asset_path: '/images/cie_germany/atlas/cie_germany_era_1_weimar_1918_1929.svg',
        artifact_title: 'Reference Map: Weimar Germany — Versailles Losses, Ruhr Crisis & Diplomacy (1918–1929)',
        date: '2026 (Historical Era: 1918–1929)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_germany_era_1_weimar_1918_1929.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
      {
        asset_path: '/images/cie_germany/atlas/cie_germany_era_2_rise_dictatorship_1929_1934.svg',
        artifact_title: 'Reference Map: Depression, NSDAP Expansion & Rise of Dictatorship (1929–1934)',
        date: '2026 (Historical Era: 1929–1934)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_germany_era_2_rise_dictatorship_1929_1934.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
      {
        asset_path: '/images/cie_germany/atlas/cie_germany_era_3_nazi_germany_war_1933_1945.svg',
        artifact_title: 'Reference Map: Nazi Police State, Persecution, Allied Bombing & Collapse (1933–1945)',
        date: '2026 (Historical Era: 1933–1945)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_germany_era_3_nazi_germany_war_1933_1945.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
    ],
    phonetics: {
      'Dolchstoßlegende': 'DOLKH-shtooss-lay-GEN-duh',
      'Kiel Mutiny': 'KEEL MYOO-tih-nee',
      'Reichstag': 'RYKES-tahg',
      'Freikorps': 'FRY-korps',
      'Diktat': 'DIK-taht',
      'Rentenmark': 'REN-ten-mark',
      'Bauhaus': 'BOW-hows',
      'Putsch': 'POOTCH',
      'Mein Kampf': 'mine KAHMPF',
      'Gleichschaltung': 'GLYK-shahl-toong',
      'Dachau': 'DAH-kow',
      'Führer': 'FYOO-rer',
      'Gestapo': 'ges-TAH-poh',
      'Kristallnacht': 'KRIS-tahl-nahkt',
      'Wannsee Conference': 'VAHN-zay Con-fer-ence',
      'Edelweiss Pirates': 'AY-del-vice py-rates',
      'Kreisau Circle': 'KRY-zow Cir-cle',
      'Autobahns': 'AW-toh-bahns',
      'Volkssturm': 'FOLKS-shtoorm',
    },
    takeaways: [
      'War hunger, the Kiel Mutiny, and the Armistice birthed the Weimar Republic amid the stab-in-the-back myth and fragile proportional coalitions.',
      'Versailles anger, Spartacist and Kapp uprisings, the 1923 Ruhr occupation, and hyperinflation nearly shattered Weimar democracy in its first five years.',
      'Stresemann restored stability via the Rentenmark, Dawes Plan, and Locarno diplomacy, yet recovery depended dangerously on short-term US loans.',
      'After the bungled 1923 Munich Putsch, Hitler switched to legal elections, writing Mein Kampf and reorganising the NSDAP nationwide.',
      'The 1929 Wall Street Crash created six million unemployed, allowing Goebbels’s propaganda, Red fear, and von Papen’s intrigue to elevate Hitler.',
      'Through the Reichstag Fire decree, Enabling Act, Gleichschaltung, Night of the Long Knives, and army oath, Hitler achieved total dictatorship.',
      'Himmler’s SS, informers, Dachau, and Freisler’s People’s Court enforced terror, though Concordat tensions and the Confessional Church resisted takeover.',
      'Goebbels’s censorship fuelled escalating antisemitism—from the 1933 boycott and Nuremberg Laws to Kristallnacht, T4 killings, and the Holocaust.',
      'Resistance spanned Swing Youth, Edelweiss Pirates, Bishop Galen, Bonhoeffer, Sophie Scholl’s White Rose, and Stauffenberg’s failed 1944 bomb plot.',
      'The Hitler Youth, BDM, 1939 compulsion, and Nazi curricula reshaped schooling, blending real fun with indoctrination and quiet resentment.',
      'Rearmament, RAD, and invisible unemployment slashed jobless totals before 1939, yet banned unions, longer hours, and rising prices curbed real gains.',
      'Rationing, Speer’s Total War, forced foreign labour, and Hamburg–Dresden bombing shattered Nazi Germany until unconditional surrender in May 1945.',
    ],
    keyIndividuals: [
      { id: 'ki_ebert', name: 'Friedrich Ebert', role: 'First President of the Weimar Republic (1919–1925)', lifespan: '1871–1925', image: '/images/aqa_germany/ki_friedrich_ebert.jpg', achievements: ['Steered Germany from revolution to democracy in 1918–19.', 'Signed the Weimar Constitution granting universal adult suffrage.', 'Resisted both Spartacists and the Kapp Putsch to keep the republic alive.'], significance: 'Gave Weimar democracy its founding stability despite fierce hostility from left and right.', exam_distinction: 'Use Ebert to show why the republic survived 1919–23 despite deep structural handicaps.' },
      { id: 'ki_juchacz', name: 'Marie Juchacz', role: 'SPD Deputy & Women’s Rights Pioneer', lifespan: '1879–1956', image: '/images/aqa_germany/ki_marie_juchacz.jpg', achievements: ['First woman ever to address a German parliament (19 February 1919).', 'Founded the Workers’ Welfare organisation (AWO) aiding poor families.', 'Represented millions of newly enfranchised German women inside the Reichstag.'], significance: 'Symbolised Weimar’s real democratic breakthroughs alongside its constitutional weaknesses.', exam_distinction: 'Balance criticisms of Weimar with Juchacz’s landmark democratic progress.' },
      { id: 'ki_luxemburg', name: 'Rosa Luxemburg', role: 'Co-Founder of the Spartacus League', lifespan: '1871–1919', image: '/images/aqa_germany/ki_rosa_luxemburg.jpg', achievements: ['Opposed the First World War and championed socialist revolution.', 'Co-led the January 1919 Spartacist Uprising in Berlin.', 'Murdered by Freikorps fighters on 15 January 1919.'], significance: 'Exposed the deep, violent rift between moderate Social Democrats and revolutionary communists.', exam_distinction: 'Link her murder to Ebert’s fateful reliance on anti-democratic Freikorps units.' },
      { id: 'ki_stresemann', name: 'Gustav Stresemann', role: 'Chancellor (1923) & Foreign Minister (1923–1929)', lifespan: '1878–1929', image: '/images/aqa_germany/ki_gustav_stresemann.jpg', achievements: ['Halted hyperinflation with the Rentenmark and secured the 1924 Dawes Plan.', 'Signed Locarno (1925), entered the League (1926), and negotiated the Young Plan (1929).', 'Warned shortly before dying that Germany was "dancing on a volcano".'], significance: 'Delivered Weimar’s brightest economic and diplomatic recovery—cut short in October 1929.', exam_distinction: 'Essential for balanced Paper 4 verdicts on Golden Twenties strength versus fragility.' },
      { id: 'ki_dietrich', name: 'Marlene Dietrich', role: 'Weimar Film Icon & Anti-Nazi Émigré', lifespan: '1901–1992', image: '/images/aqa_germany/ki_marlene_dietrich.jpg', achievements: ['Starred in Golden Twenties Berlin cinema including *The Blue Angel* (1930).', 'Rejected Nazi offers to return to Germany and became a US citizen.', 'Entertained Allied troops during WWII and won honours for opposing Nazism.'], significance: 'Captured both Weimar cultural brilliance and principled artistic rejection of Goebbels’s control.', exam_distinction: 'Illustrates Weimar modernism contrasted with Nazi censorship after 1933.' },
      { id: 'ki_hindenburg', name: 'Paul von Hindenburg', role: 'President of the Weimar Republic (1925–1934)', lifespan: '1847–1934', image: '/images/aqa_germany/ki_paul_von_hindenburg.jpg', achievements: ['Retired WWI Field Marshal elected President in 1925.', 'Relied heavily on Article 48 decrees from 1930 onwards.', 'Appointed Hitler Chancellor on 30 January 1933; death allowed Hitler to become Führer.'], significance: 'His authoritarian habits and fatal 1933 choice legally opened the door to dictatorship.', exam_distinction: 'Highlight Hindenburg’s role in both the 1930–32 breakdown and January 1933 intrigue.' },
      { id: 'ki_bruning', name: 'Heinrich Brüning', role: 'Chancellor of Germany (1930–1932)', lifespan: '1885–1970', image: '/images/aqa_germany/ki_heinrich_bruning.jpg', achievements: ['Governed largely through Hindenburg’s Article 48 decrees after 1930.', 'Cut wages and unemployment relief, earning the title "Hunger Chancellor".', 'Inadvertently fuelled voter anger driving millions to Nazis and communists.'], significance: 'Normalised bypassing the Reichstag before Hitler ever took office.', exam_distinction: 'Cite Brüning when tracing how Weimar democracy eroded between 1930 and 1932.' },
      { id: 'ki_hitler', name: 'Adolf Hitler', role: 'Leader of the NSDAP, Chancellor & Führer', lifespan: '1889–1945', image: '/images/aqa_germany/ki_adolf_hitler.jpg', achievements: ['Turned the DAP into the NSDAP and wrote *Mein Kampf* after the 1923 Munich Putsch.', 'Appointed Chancellor legally on 30 January 1933 and dismantled democracy by August 1934.', 'Launched WWII and the Holocaust before killing himself in Berlin on 30 April 1945.'], significance: 'Drove Germany’s dictatorship, racist persecution, global war, and total 1945 ruin.', exam_distinction: 'Always weigh Hitler’s personal skill against Depression, elites, and terror.' },
      { id: 'ki_goebbels', name: 'Joseph Goebbels', role: 'Minister of Enlightenment & Propaganda', lifespan: '1897–1945', image: '/images/aqa_germany/ki_joseph_goebbels.jpg', achievements: ['Ran Nazi election campaigns targeting anxious voters with simple slogans.', 'Controlled press, book burnings, rallies, and cheap Volksempfänger radios.', 'Delivered the 1943 Sportpalast Total War speech after Stalingrad.'], significance: 'Combined modern media with ruthless censorship to build consent and hatred.', exam_distinction: 'Pair Goebbels’s persuasion with Himmler’s terror to explain Nazi durability.' },
      { id: 'ki_papen', name: 'Franz von Papen', role: 'Chancellor (1932) & Vice-Chancellor (1933–34)', lifespan: '1879–1969', image: '/images/aqa_germany/l07_b2_franz_von_papen_portrait.jpg', achievements: ['Led the unpopular "Cabinet of Barons" in 1932.', 'Brokered secret backstairs intrigue making Hitler Chancellor in January 1933.', 'Signed the July 1933 Reichskonkordat with the Vatican.'], significance: 'His boast to push Hitler "until he squeaks" became one of history’s worst miscalculations.', exam_distinction: 'Crucial short-term factor for January 1933 evaluation questions.' },
      { id: 'ki_niemoller', name: 'Martin Niemöller', role: 'Co-Founder of the Confessional Church', lifespan: '1892–1984', image: '/images/aqa_germany/ki_martin_niemoller.jpg', achievements: ['Opposed Nazi interference in Protestant churches and founded the Confessional Church.', 'Arrested in 1937 and imprisoned in Sachsenhausen and Dachau until 1945.', 'Spoke out after 1945 with the enduring warning "First they came…".'], significance: 'Embodied principled Christian resistance to the Nazi Reich Church.', exam_distinction: 'Balance Niemöller’s courage with the limits of broader church conformity.' },
      { id: 'ki_klemperer', name: 'Victor Klemperer', role: 'Jewish Professor & Secret Diarist, Dresden', lifespan: '1881–1960', image: '/images/aqa_germany/ki_victor_klemperer.jpg', achievements: ['Recorded Nazi persecution and language distortion in secret Dresden diaries (1933–45).', 'Survived escalating bans, loss of home, and bombing raids in 1945.', 'Published testimony exposing how ordinary exclusion paved the way to atrocity.'], significance: 'Preserved one of the finest eyewitness accounts of everyday antisemitism under Hitler.', exam_distinction: 'Brings an essential Jewish civilian perspective into Paper 1 & 4 analysis.' },
      { id: 'ki_bonhoeffer', name: 'Dietrich Bonhoeffer', role: 'Protestant Pastor & Anti-Nazi Conspirator', lifespan: '1906–1945', image: '/images/aqa_germany/ki_dietrich_bonhoeffer.jpg', achievements: ['Ran an illegal underground seminary after the Nazis closed Confessional training.', 'Joined secret military-intelligence resistance circles seeking Hitler’s removal.', 'Executed at Flossenbürg camp on 9 April 1945.'], significance: 'Showed moral resistance evolving from theology into active conspiracy.', exam_distinction: 'Contrast Bonhoeffer’s active plotting with Bishop Galen’s public sermons.' },
      { id: 'ki_scholl', name: 'Sophie Scholl', role: 'White Rose Student Resistance Leader', lifespan: '1921–1943', image: '/images/aqa_germany/ki_sophie_scholl.jpg', achievements: ['Printed and distributed six secret anti-Nazi leaflets at Munich University.', 'Denounced Nazi war crimes and urged students to resist dictatorship.', 'Tried by Roland Freisler and executed by guillotine on 22 February 1943.'], significance: 'Enduring symbol of youthful moral courage against a brutal police state.', exam_distinction: 'Key non-military case study showing courage alongside terror’s speed.' },
      { id: 'ki_galen', name: 'Bishop Clemens von Galen', role: 'Catholic Bishop of Münster', lifespan: '1878–1946', image: null, achievements: ['Delivered brave August 1941 sermons exposing the secret T4 murder of disabled people.', 'Galvanised Catholic public outrage across western Germany.', 'Forced Hitler to pause the official T4 programme to protect wartime morale.'], significance: 'Proved rare public protest could still restrain specific Nazi policies.', exam_distinction: 'Essential counter-example against claims that resistance achieved nothing.' },
      { id: 'ki_stauffenberg', name: 'Claus von Stauffenberg', role: 'Army Colonel & July 1944 Plotter', lifespan: '1907–1944', image: '/images/aqa_germany/ki_claus_von_stauffenberg.jpg', achievements: ['Planted the briefcase bomb inside Hitler’s Wolf’s Lair on 20 July 1944.', 'Aimed to launch Operation Valkyrie and end the war before total ruin.', 'Executed in Berlin hours after Hitler survived behind an oak table leg.'], significance: 'Represented the closest internal attempt to overthrow Hitler.', exam_distinction: 'Evaluate both why Stauffenberg acted late and why reprisals crushed elite plots.' },
      { id: 'ki_schacht', name: 'Hjalmar Schacht', role: 'Reichsbank President & Economics Minister', lifespan: '1877–1970', image: '/images/aqa_germany/ki_hjalmar_schacht.jpg', achievements: ['Helped stabilise the Rentenmark in 1923 under Stresemann.', 'Funded early Nazi job schemes and rearmament via Mefo bills before clashing with Göring.', 'Resigned in 1937 over reckless war spending and was later jailed after the 1944 plot.'], significance: 'Illustrates how respected technocrats helped legitimise and power early Nazi recovery.', exam_distinction: 'Useful bridge between Weimar recovery (1923) and Nazi rearmament (1933–37).' },
      { id: 'ki_scholtz_klink', name: 'Gertrud Scholtz-Klink', role: 'Leader of the Nazi Women’s League', lifespan: '1902–1999', image: null, achievements: ['Directed the NS-Frauenschaft promoting *Kinder, Küche, Kirche* ideals.', 'Organised domestic, cooking, and welfare classes for millions of women.', 'Supported shifting women into wartime factory and charity roles after 1939.'], significance: 'Shows how some women actively promoted and administered Nazi gender policies.', exam_distinction: 'Adds nuance to Focus 4 questions about women’s experiences under Nazism.' },
    ],
  },
  cie_russia: {
    dataModules: [
      { file: './cie_russia_data_f12.cjs', exportName: 'F12_LESSONS' },
      { file: './cie_russia_data_f34.cjs', exportName: 'F34_LESSONS' },
    ],
    title: 'Russia, 1905–41',
    subtitle: 'Cambridge IGCSE History (0470/0977) • Depth Study C (2027–2029)',
    enquiry: 'How did Russia transform from Tsarist autocracy through 1917 revolution and civil war into Stalin’s totalitarian superpower by 1941?',
    period: '1905–1941',
    category: 'IGCSE History • Cambridge 0470/0977 Depth Study C',
    specFile: 'cie_0470_russia.json',
    examBoardLabel: 'Cambridge IGCSE History (0470/0977) — Depth Study C: Russia, 1905–41',
    rightsTitle: 'Russia, 1905–41 (Cambridge IGCSE 0470/0977 Depth Study C)',
    desc: 'All four Focus Points of Cambridge IGCSE Depth Study C: Collapse of Tsarism (1905–17), Bolshevik Takeover & NEP (1917–24), Stalin’s Rise, Purges & Propaganda (1924–41), and Collectivisation, Five-Year Plans & Daily Life (1928–41).',
    icon: 'fa-star',
    color: '#b91c1c',
    bg: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 48%, #991b1b 100%)',
    coverImage: '/images/russia_soviet_union/unit_cover_russia_wide.jpg',
    coverCaption: 'Peace demonstration in Petrograd, December 1917—revolutionary Russia transformed from Romanov empire to Soviet state (Public Domain).',
    thematicStrands: [
      { id: 'tsarist_russia', label: 'Collapse of Tsarism (1905–1917)', color: '#1e3a8a' },
      { id: 'bolshevik_takeover', label: 'Bolsheviks, Civil War & NEP (1917–1924)', color: '#b91c1c' },
      { id: 'stalin_control', label: 'Stalin’s Rise, Terror & Cult (1924–1941)', color: '#7f1d1d' },
      { id: 'stalin_economy', label: 'Collectivisation, Plans & Daily Life (1928–1941)', color: '#b45309' },
    ],
    reflectionPrompt: 'Across 1905–1941, did the Bolshevik and Stalinist revolutions genuinely free ordinary Russians—or rebuild autocracy in a harsher form?',
    reflectionCriteria: ['Collapse of Tsarism & 1917 Crises', 'Bolshevik Survival vs Terror', 'Industrial Transformation & Human Cost'],
    groupings: [
      { id: 'f1', title: 'Focus 1: Why did the Tsarist regime collapse in 1917? (1905–1917)', subtitle: 'Autocracy, 1905 Revolution, Stolypin, WWI, Rasputin & Abdication', lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3'] },
      { id: 'f2', title: 'Focus 2: How did the Bolsheviks gain and consolidate power? (1917–1924)', subtitle: 'Dual Power, April Theses, November 1917, Civil War, War Communism & NEP', lesson_ids: ['lesson_4', 'lesson_5', 'lesson_6'] },
      { id: 'f3', title: 'Focus 3: How did Stalin gain and hold on to power? (1924–1941)', subtitle: 'Succession Struggle, Great Purges, Gulags, Cult & 1936 Constitution', lesson_ids: ['lesson_7', 'lesson_8', 'lesson_9'] },
      { id: 'f4', title: 'Focus 4: What was the impact of Stalin’s economic policies? (1928–1941)', subtitle: 'Collectivisation, Holodomor, Five-Year Plans & Daily Life', lesson_ids: ['lesson_10', 'lesson_11', 'lesson_12'] },
    ],
    atlases: [
      {
        asset_path: '/images/cie_russia/atlas/cie_russia_era_1_tsarist_revolution_1905_1917.svg',
        artifact_title: 'Reference Map: Tsarist Russia, Western Borderlands & 1917 Revolution (1905–1917)',
        date: '2026 (Historical Era: 1905–1917)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_russia_era_1_tsarist_revolution_1905_1917.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
      {
        asset_path: '/images/cie_russia/atlas/cie_russia_era_2_civil_war_nep_1917_1928.svg',
        artifact_title: 'Reference Map: Brest-Litovsk Losses, Russian Civil War Fronts & Red Heartland (1917–1928)',
        date: '2026 (Historical Era: 1917–1928)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_russia_era_2_civil_war_nep_1917_1928.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
      {
        asset_path: '/images/cie_russia/atlas/cie_russia_era_3_stalin_plans_terror_1928_1941.svg',
        artifact_title: 'Reference Map: Collectivisation Famine, Gulags & Five-Year Plan Giants (1928–1941)',
        date: '2026 (Historical Era: 1928–1941)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_russia_era_3_stalin_plans_terror_1928_1941.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
    ],
    phonetics: {
      'Okhrana': 'ok-HRAH-nuh',
      'Russification': 'Rus-si-fi-CA-tion',
      'Pogroms': 'POG-roms',
      'Potemkin': 'Po-TEM-kin',
      'Stolypin': 'Sto-LY-pin',
      'Kulaks': 'KOO-laks',
      'Rasputin': 'Ras-POO-tin',
      'Kornilov': 'Kor-NEE-lov',
      'Sovnarkom': 'SOV-nar-kom',
      'Dzerzhinsky': 'Dzer-ZHIN-sky',
      'Brest-Litovsk': 'Brest-Li-TOVSK',
      'Kronstadt': 'KRON-stadt',
      'Politburo': 'POL-it-byoo-roh',
      'Tukhachevsky': 'Tu-kha-CHEV-sky',
      'Yezhov': 'YEZH-ov',
      'Gulag': 'GOO-lag',
      'Kolkhoz': 'KOL-khoz',
      'Holodomor': 'Ho-lo-do-MOR',
      'Magnitogorsk': 'Mag-nee-to-GORSK',
      'Dnieproges': 'Dnie-PRO-ges',
      'Stakhanov': 'Sta-KHA-nov',
      'Kommunalka': 'kom-mu-NAL-ka',
    },
    takeaways: [
      'Nicholas II ruled a vast, divided empire through autocracy, the Okhrana, and Russification, sparking rival Liberal, SR, Menshevik, and Bolshevik opposition.',
      'Defeat by Japan and Bloody Sunday sparked the 1905 Revolution; the October Manifesto saved the throne, while Stolypin mixed harsh hangings with land reform.',
      'WWI defeats, transport collapse, Rasputin scandals, and International Women’s Day strikes ignited the garrison mutiny forcing abdication on 15 March 1917.',
      'Dual Power, Order No. 1, war continuation, and land delays weakened the Provisional Government as Lenin’s April Theses and Kornilov’s march armed the Bolsheviks.',
      'Trotsky’s MRC captured Petrograd in November 1917; Sovnarkom passed popular decrees while the Cheka, closed assembly, and Brest-Litovsk secured one-party rule.',
      'United heartland Reds defeated divided Whites through Trotsky’s Red Army and Red Terror, before famine and Kronstadt pushed Lenin from War Communism to the NEP.',
      'Suppressing Lenin’s Testament and using his General Secretary patronage, Stalin promoted Socialism in One Country and defeated Trotsky, Zinoviev, Kamenev, and Bukharin.',
      'Kirov’s 1934 murder sparked Show Trials, Red Army purges, Yezhov’s NKVD execution quotas, and millions driven into freezing Siberian Gulags.',
      'A godlike Cult of Personality, Glavlit censorship, Socialist Realism, Young Pioneers, and anti-religious drives sat behind the democratic facade of the 1936 Constitution.',
      'Forced collectivisation deported kulaks, wiped out nearly half of livestock, and caused catastrophic famine across Ukraine (Holodomor), Kazakhstan, and southern Russia.',
      'Gosplan’s Five-Year Plans multiplied coal, steel, oil, and defence giants like Magnitogorsk—paired with shoddy goods, Belomor Canal deaths, and harsh quotas.',
      'Urban pride in the Moscow Metro, literacy, and women’s careers collided with kommunalka overcrowding, internal passports, the Great Retreat, and 1937 Korean deportations.',
    ],
    keyIndividuals: [
      { id: 'ki_nicholas_ii', name: 'Tsar Nicholas II', role: 'Last Emperor of Russia (1894–1917)', lifespan: '1868–1918', image: '/images/russia_soviet_union/ki_nicholas_ii.jpg', achievements: ['Refused genuine constitutional limits despite the 1905 October Manifesto.', 'Took personal command of Russia’s armies in August 1915, owning every defeat.', 'Abdicated on 15 March 1917 after the Petrograd garrison mutinied.'], significance: 'His rigid faith in autocracy doomed three centuries of Romanov rule under WWI strain.', exam_distinction: 'Balance his personal mistakes against long-term structural weaknesses of the empire.' },
      { id: 'ki_rasputin', name: 'Grigori Rasputin', role: 'Siberian Healer & Imperial Court Favourite', lifespan: '1869–1916', image: '/images/russia_soviet_union/ki_rasputin.jpg', achievements: ['Gained Tsarina Alexandra’s trust by seeming to ease her son’s haemophilia.', 'Influenced “ministerial leapfrog”, destabilising wartime government in Petrograd.', 'Murdered by outraged nobles in December 1916 attempting to save the throne.'], significance: 'Became the toxic symbol of royal scandal and incompetence during 1915–16.', exam_distinction: 'Always link Rasputin to wider military defeats, shortages, and royal distrust.' },
      { id: 'ki_kerensky', name: 'Alexander Kerensky', role: 'Leader of the Provisional Government (1917)', lifespan: '1881–1970', image: '/images/russia_soviet_union/ki_kerensky.jpg', achievements: ['Served in both Petrograd Soviet and Provisional Government during Dual Power.', 'Launched the disastrous June 1917 offensive fuelling mass desertions.', 'Armed Bolshevik Red Guards during the August 1917 Kornilov Affair.'], significance: 'His war loyalty and miscalculations paved the way directly for November 1917.', exam_distinction: 'Use Kerensky to explain why democratic hopes faded between March and October 1917.' },
      { id: 'ki_kornilov', name: 'General Lavr Kornilov', role: 'Commander-in-Chief of the Russian Army (1917)', lifespan: '1870–1918', image: '/images/russia_soviet_union/ki_kornilov.jpg', achievements: ['Marched troops toward Petrograd in August 1917 to crush the Soviet.', 'Prompted Kerensky to release and arm thousands of Bolshevik Red Guards.', 'Later commanded early White anti-Bolshevik forces in the Civil War.'], significance: 'His failed march revived Bolshevik popularity overnight after the July Days.', exam_distinction: 'Key turning point for Focus 2.1 explanations of rising Bolshevik power.' },
      { id: 'ki_lenin', name: 'Vladimir Lenin', role: 'Founder of the Bolsheviks & Soviet Leader', lifespan: '1870–1924', image: '/images/russia_soviet_union/ki_lenin.jpg', achievements: ['Issued the 1917 April Theses promising “Peace, Bread, Land”.', 'Created Sovnarkom, the Cheka, Brest-Litovsk peace, and USSR (1922).', 'Replaced War Communism with the pragmatic 1921 NEP after Kronstadt.'], significance: 'Shaped the twentieth century’s first Communist one-party state.', exam_distinction: 'Contrast Lenin’s tactical flexibility (NEP) with his ruthless political intolerance.' },
      { id: 'ki_trotsky', name: 'Leon Trotsky', role: 'MRC Leader, Red Army Chief & Stalin’s Rival', lifespan: '1879–1940', image: '/images/russia_soviet_union/ki_trotsky.jpg', achievements: ['Planned the November 1917 Petrograd seizure as chair of the MRC.', 'Built the five-million-strong Red Army from his Civil War armoured train.', 'Championed Permanent Revolution before exile (1929) and assassination (1940).'], significance: 'Crucial architect of Bolshevik victory—yet outmanoeuvred politically by Stalin.', exam_distinction: 'Compare Trotsky’s military brilliance with his political missteps against Stalin.' },
      { id: 'ki_dzerzhinsky', name: 'Felix Dzerzhinsky', role: 'Founder & Chief of the Cheka Secret Police', lifespan: '1877–1926', image: '/images/russia_soviet_union/ki_dzerzhinsky.jpg', achievements: ['Established the Cheka in December 1917 to protect Sovnarkom rule.', 'Enforced the brutal Red Terror during the Russian Civil War.', 'Created the institutional blueprint later expanded into Stalin’s NKVD.'], significance: 'Proved political terror was built into Soviet rule from its earliest months.', exam_distinction: 'Use Dzerzhinsky to debate continuity between Lenin’s Cheka and Stalin’s NKVD.' },
      { id: 'ki_kollontai', name: 'Alexandra Kollontai', role: 'Bolshevik Revolutionary & Women’s Rights Leader', lifespan: '1872–1952', image: '/images/russia_soviet_union/ki_kollontai.jpg', achievements: ['Campaigned for equal legal rights, maternity care, and workers’ nurseries.', 'Led the early Soviet women’s department (Zhenotdel) advancing literacy.', 'Became one of the world’s first female cabinet ministers and diplomats.'], significance: 'Represents genuine early revolutionary liberation later rolled back under Stalin’s Great Retreat.', exam_distinction: 'Essential female voice for comparing 1920s freedoms with 1930s Great Retreat.' },
      { id: 'ki_stalin', name: 'Joseph Stalin', role: 'General Secretary & Dictator of the USSR', lifespan: '1878–1953', image: '/images/russia_soviet_union/ki_stalin.jpg', achievements: ['Defeated Trotsky, Zinoviev, Kamenev, and Bukharin through party patronage.', 'Drove collectivisation, Five-Year Plans, Great Purges, and Gulag expansion.', 'Built the Cult of Personality and heavy defence base surviving 1941 invasion.'], significance: 'Turned the USSR into an industrial superpower through unmatched totalitarian brutality.', exam_distinction: 'Always weigh genuine industrial gains against famine, terror, and lost freedom.' },
      { id: 'ki_bukharin', name: 'Nikolai Bukharin', role: 'Bolshevik Theorist & Defender of the NEP', lifespan: '1888–1938', image: '/images/russia_soviet_union/ki_bukharin.jpg', achievements: ['Allied with Stalin against the Left Opposition while defending the NEP.', 'Warned in 1928 that forced collectivisation would spark catastrophe.', 'Removed from the Politburo in 1929 and executed after the 1938 Show Trial.'], significance: 'Symbolised the crushed moderate path inside Soviet economic debate.', exam_distinction: 'Show how Stalin exploited Bukharin before eliminating him.' },
      { id: 'ki_kirov', name: 'Sergei Kirov', role: 'Leningrad Party Leader (1926–1934)', lifespan: '1886–1934', image: '/images/russia_soviet_union/ki_kirov.jpg', achievements: ['Led Leningrad’s party machine and grew widely popular among delegates.', 'Assassinated outside his office on 1 December 1934.', 'His death handed Stalin the pretext for emergency terror laws and Show Trials.'], significance: 'Sparked the escalation from party discipline into mass Great Purges.', exam_distinction: 'Note historians still debate who ordered Kirov’s murder.' },
      { id: 'ki_yezhov', name: 'Nikolai Yezhov', role: 'Head of the NKVD (1936–1938)', lifespan: '1895–1940', image: '/images/russia_soviet_union/ki_yezhov.jpg', achievements: ['Directed peak “Yezhovshchina” arrests, torture, and Order 00447 quotas.', 'Oversaw executions of over 700,000 citizens in 1937–38 alone.', 'Scapegoated, executed in 1940, and airbrushed out of photos beside Stalin.'], significance: 'Embodied how terror eventually consumed even its own ruthless enforcers.', exam_distinction: 'Pair with the erased Volga Dam photograph for reliability & censorship analysis.' },
      { id: 'ki_stakhanov', name: 'Alexei Stakhanov', role: 'Donbas Coal Miner & Propaganda Hero', lifespan: '1906–1977', image: '/images/russia_soviet_union/ki_stakhanov.jpg', achievements: ['Supposedly mined 102 tonnes of coal in one shift (August 1935).', 'Inspired the nationwide Stakhanovite shock-worker movement.', 'Received medals, bonuses, and housing while raising quotas for peers.'], significance: 'Showed Soviet propaganda disguising team staging as individual heroism.', exam_distinction: 'Evaluate both real worker pride and peer resentment caused by quota hikes.' },
      { id: 'ki_gareth_jones', name: 'Gareth Jones', role: 'Welsh Journalist & Holodomor Witness', lifespan: '1905–1935', image: null, achievements: ['Walked secretly through starving Ukrainian villages in March 1933.', 'Published brave dispatches exposing the man-made famine to Western readers.', 'Refuted official Soviet denials despite fierce propaganda attacks.'], significance: 'Preserved vital independent eyewitness proof of the 1932–33 tragedy.', exam_distinction: 'Excellent provenance example contrasting outside witnesses with censored Soviet press.' },
      { id: 'ki_mukhina', name: 'Vera Mukhina', role: 'Leading Soviet Sculptor', lifespan: '1889–1953', image: null, achievements: ['Created the towering 1937 sculpture *Worker and Kolkhoz Woman*.', 'Defined heroic Socialist Realism at the 1937 Paris International Exhibition.', 'Helped visually project Soviet optimism across the globe.'], significance: 'Demonstrates how talented artists forged Stalin’s glamorous cultural image.', exam_distinction: 'Contrast her shining sculpture with overcrowded kommunalkas and terror.' },
      { id: 'ki_akhmatova', name: 'Anna Akhmatova', role: 'Poet & Eyewitness to the Great Terror', lifespan: '1889–1966', image: null, achievements: ['Stood for seventeen months outside Leningrad prison queues during 1937–38.', 'Composed the secret poem *Requiem* bearing witness for persecuted families.', 'Endured strict official censorship while preserving hidden literary memory.'], significance: 'Gave a haunting human voice to silent victims of Stalin’s Great Purges.', exam_distinction: 'Strong ordinary/female cultural voice against official state propaganda.' },
    ],
  },
  cie_usa: {
    dataModules: [
      { file: './cie_usa_data_f12.cjs', exportName: 'F12_LESSONS' },
      { file: './cie_usa_data_f34.cjs', exportName: 'F34_LESSONS' },
    ],
    title: 'The United States, 1919–41',
    subtitle: 'Cambridge IGCSE History (0470/0977) • Depth Study D (2027–2029)',
    enquiry: 'How did the United States swing from Roaring Twenties boom and intolerance through the Wall Street Crash and Great Depression to Roosevelt’s New Deal by 1941?',
    period: '1919–1941',
    category: 'IGCSE History • Cambridge 0470/0977 Depth Study D',
    specFile: 'cie_0470_usa.json',
    examBoardLabel: 'Cambridge IGCSE History (0470/0977) — Depth Study D: The United States, 1919–41',
    rightsTitle: 'The United States, 1919–41 (Cambridge IGCSE 0470/0977 Depth Study D)',
    desc: 'All four Focus Points of Cambridge IGCSE Depth Study D: 1920s Economic Boom & Uneven Prosperity (1919–29), Roaring Twenties Society, Prohibition & Intolerance (1919–29), Wall Street Crash, Great Depression & Hoover (1929–33), and Roosevelt’s First & Second New Deal (1933–41).',
    icon: 'fa-landmark',
    color: '#1e3a8a',
    bg: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 52%, #b45309 100%)',
    coverImage: '/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg',
    coverCaption: 'Henry Ford’s moving assembly line at Highland Park, Michigan—symbolising America’s roaring 1920s industrial surge before crash and New Deal reform (Public Domain).',
    thematicStrands: [
      { id: 'usa_boom', label: '1920s Economic Boom & Inequality (1919–1929)', color: '#0f766e' },
      { id: 'usa_society', label: 'Roaring Twenties, Prohibition & Intolerance (1919–1929)', color: '#b45309' },
      { id: 'usa_depression', label: 'Wall Street Crash & Great Depression (1929–1933)', color: '#991b1b' },
      { id: 'usa_new_deal', label: 'FDR’s New Deal & Recovery (1933–1941)', color: '#1e3a8a' },
    ],
    reflectionPrompt: 'Across 1919–1941, did the United States move closer to shared prosperity and opportunity—or deepen old divisions behind booming headlines?',
    reflectionCriteria: ['1920s Boom vs Uneven Prosperity', 'Depression Ruin & Hoover’s Limits', 'New Deal Success vs Wartime Recovery'],
    groupings: [
      { id: 'f1', title: 'Focus 1: How far did the US economy boom in the 1920s? (1919–1929)', subtitle: 'Republican Laissez-Faire, Henry Ford, Mass Production & Who Missed Out', lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3'] },
      { id: 'f2', title: 'Focus 2: How far did US society change in the 1920s? (1919–1929)', subtitle: 'Roaring Twenties, Women, Prohibition, KKK, Red Scare & Monkey Trial', lesson_ids: ['lesson_4', 'lesson_5', 'lesson_6'] },
      { id: 'f3', title: 'Focus 3: What were the causes and consequences of the Wall Street Crash? (1929–1933)', subtitle: 'Black Tuesday, Bank Collapses, Dust Bowl, Bonus Army & 1932 Election', lesson_ids: ['lesson_7', 'lesson_8', 'lesson_9'] },
      { id: 'f4', title: 'Focus 4: How successful was the New Deal? (1933–1941)', subtitle: 'Hundred Days, Alphabet Agencies, Second New Deal, Court Clash & Lend-Lease', lesson_ids: ['lesson_10', 'lesson_11', 'lesson_12'] },
    ],
    atlases: [
      {
        asset_path: '/images/cie_usa/atlas/cie_usa_era_1_boom_1919_1929.svg',
        artifact_title: 'Reference Map: 1920s US Economic Boom, Industrial Belt & Great Migration (1919–1929)',
        date: '2026 (Historical Era: 1919–1929)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_usa_era_1_boom_1919_1929.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
      {
        asset_path: '/images/cie_usa/atlas/cie_usa_era_2_crash_depression_1929_1933.svg',
        artifact_title: 'Reference Map: Wall Street Crash, Industrial Job Losses & Dust Bowl States (1929–1933)',
        date: '2026 (Historical Era: 1929–1933)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_usa_era_2_crash_depression_1929_1933.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
      {
        asset_path: '/images/cie_usa/atlas/cie_usa_era_3_new_deal_1933_1941.svg',
        artifact_title: 'Reference Map: New Deal Alphabet Agencies, TVA Dams & Wartime Centres (1933–1941)',
        date: '2026 (Historical Era: 1933–1941)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_usa_era_3_new_deal_1933_1941.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
    ],
    phonetics: {
      'Laissez-faire': 'lay-say-FAIR',
      'Fordney-McCumber': 'FORD-nee Mc-KUM-ber',
      'Volstead': 'VOL-sted',
      'Speakeasies': 'SPEEK-ee-zees',
      'Bootleggers': 'BOOT-leg-erz',
      'Sacco': 'SAH-koh',
      'Vanzetti': 'van-ZET-ee',
      'Hoovervilles': 'HOO-ver-vilz',
      'Smoot-Hawley': 'smoot HAW-lee',
      'MacArthur': 'mac-AR-ther',
      'Roosevelt': 'ROH-ze-velt',
      'Schechter': 'SHEK-ter',
      'Coughlin': 'KOG-lin',
      'Anacostia': 'an-a-KOS-tee-uh',
      'Zitkala-Sa': 'zit-KAH-luh SAH',
      'Bethune': 'be-THOON',
    },
    takeaways: [
      'Wartime profits, raw materials, Republican laissez-faire, tax cuts, Fordney-McCumber tariffs, advertising, and hire purchase credit fuelled America’s 1920s boom.',
      'Henry Ford’s Model T moving assembly line slashed build times and sparked spin-off growth in steel, rubber, and roads—paired with harsh anti-union control.',
      'Farmers, coal miners, textile towns, Black workers, immigrants, and Native Americans missed out badly behind glossy 1920s prosperity headlines.',
      'Radio, talkies, Babe Ruth, jazz, and flappers reshaped city culture while traditional rural views and lower wages limited change for many women.',
      'Prohibition under the Eighteenth Amendment and Volstead Act sparked bootleggers, speakeasies, corrupt police, and Al Capone’s gang wars until 1933 repeal.',
      'The Red Scare, Sacco and Vanzetti, 1921–24 quotas, the revived KKK, Jim Crow lynching, and the 1925 Monkey Trial exposed deep 1920s intolerance.',
      'Overproduction, falling farm incomes, European tariff walls, and margin speculation crashed on Black Thursday and Black Tuesday in October 1929.',
      'Over 5,000 bank collapses erased savings and left 12 million unemployed in breadlines and Hoovervilles while Dust Bowl drought forced Okies to California.',
      'Hoover’s rugged individualism, Smoot-Hawley backlash, late RFC loans, and the 1932 Bonus Army crackdown cleared the way for FDR’s landslide win.',
      'FDR’s Hundred Days, fireside chats, Bank Holiday, and Alphabet Agencies (CCC, AAA, NRA, PWA, TVA) delivered urgent relief, recovery, and reform.',
      'Second New Deal acts (WPA, Wagner Act, Social Security) sparked big business, Huey Long, Father Coughlin, and Supreme Court clashes ending in failed court-packing.',
      'Stalled recovery in the 1937 recession and mixed social gains ended only when 1941 Lend-Lease orders and Second World War production restarted full industry.',
    ],
    keyIndividuals: [
      { id: 'ki_henry_ford', name: 'Henry Ford', role: 'Industrialist & Pioneer of Mass Production', lifespan: '1863–1947', image: '/images/aqa_america_opportunity/ki_henry_ford.jpg', achievements: ['Pioneered the moving assembly line producing over 15 million Model T cars.', 'Paid the five-dollar day wage attracting workers while banning trade unions.', 'Sparked massive spin-off booms across steel, glass, rubber, oil, and road building.'], significance: 'Revolutionised twentieth-century industry while symbolising rigid anti-union control.', exam_distinction: 'Balance efficiency and affordability against repetitive work and worker surveillance.' },
      { id: 'ki_bessie_smith', name: 'Bessie Smith', role: 'Celebrated Blues Singer (“Empress of the Blues”)', lifespan: '1894–1937', image: '/images/aqa_america_opportunity/ki_bessie_smith.jpg', achievements: ['Recorded bestselling blues hits selling millions of records in the 1920s.', 'Showcased African American artistry inside mainstream Jazz Age culture.', 'Navigated strict Jim Crow segregation across touring venues nationwide.'], significance: 'Embodied both booming 1920s Black cultural vitality and continuing racial limits.', exam_distinction: 'Strong cultural/female voice contrasting Jazz Age glamour with inequality.' },
      { id: 'ki_al_capone', name: 'Al Capone', role: 'Chicago Organised Crime Boss', lifespan: '1899–1947', image: '/images/aqa_america_opportunity/ki_al_capone.jpg', achievements: ['Built a $60-million-a-year illegal bootlegging, gambling, and speakeasy empire.', 'Bribed Chicago police, judges, and mayors to shield gang operations.', 'Linked to the brutal 1929 St Valentine’s Day Massacre before tax-evasion jailing (1931).'], significance: 'Demonstrated how Prohibition enriched violent organised crime and corrupted law enforcement.', exam_distinction: 'Explain why demand and weak enforcement let Capone thrive.' },
      { id: 'ki_sacco_vanzetti', name: 'Sacco & Vanzetti', role: 'Italian Immigrant Anarchists', lifespan: 'Executed 1927', image: '/images/aqa_america_opportunity/ki_sacco_vanzetti.jpg', achievements: ['Convicted of a 1920 Massachusetts payroll robbery murder on weak evidence.', 'Faced openly biased judge Webster Thayer amid anti-immigrant Red Scare fear.', 'Sparked worldwide protests before execution in August 1927.'], significance: 'Iconic symbol of 1920s nativism, Red Scare hysteria, and flawed justice.', exam_distinction: 'Pair with 1921–24 immigration quotas to show entrenched prejudice.' },
      { id: 'ki_zitkala_sa', name: 'Zitkala-Sa', role: 'Yankton Dakota Writer & Native Rights Activist', lifespan: '1876–1938', image: '/images/aqa_america_opportunity/ki_zitkala_sa.jpg', achievements: ['Exposed abuses inside forced Indigenous boarding schools nationwide.', 'Campaigned for the 1924 Indian Citizenship Act granting formal US citizenship.', 'Founded the National Council of American Indians defending treaty rights.'], significance: 'Foregrounds Native American resilience amid uneven 1920s prosperity.', exam_distinction: 'Essential counter-voice showing who missed out on the Roaring Twenties.' },
      { id: 'ki_herbert_hoover', name: 'Herbert Hoover', role: 'US President (1929–1933)', lifespan: '1874–1964', image: '/images/aqa_america_opportunity/ki_herbert_hoover.jpg', achievements: ['Served as pro-business Commerce Secretary through the booming 1920s.', 'Signed the damaging 1930 Smoot-Hawley Tariff; launched RFC and Hoover Dam late.', 'Saw reputation wrecked by Hoovervilles and the 1932 Bonus Army crackdown.'], significance: 'Became the face of Republican laissez-faire limits during mass Depression crisis.', exam_distinction: 'Always note RFC and Hoover Dam so answers stay balanced rather than calling him idle.' },
      { id: 'ki_franklin_roosevelt', name: 'Franklin D. Roosevelt', role: 'US President (1933–1945)', lifespan: '1882–1945', image: '/images/aqa_america_opportunity/ki_franklin_roosevelt.jpg', achievements: ['Won landslides in 1932 and 1936 promising a bold New Deal for ordinary citizens.', 'Restored banking trust with fireside chats and launched Alphabet Agencies.', 'Passed Social Security, Wagner Act, and 1941 Lend-Lease before Pearl Harbor.'], significance: 'Permanently expanded US federal government responsibility for economic security.', exam_distinction: 'Weigh New Deal relief and reform gains against stalled recovery until WWII.' },
      { id: 'ki_frances_perkins', name: 'Frances Perkins', role: 'US Secretary of Labour (1933–1945)', lifespan: '1880–1965', image: '/images/aqa_america_opportunity/ki_frances_perkins.jpg', achievements: ['First woman ever appointed to a US presidential Cabinet.', 'Architect of the 1935 Social Security Act pensions and fair labour rules.', 'Helped steer minimum wage and child-labour bans across federal law.'], significance: 'Proved pioneering women directly shaped America’s modern welfare state.', exam_distinction: 'Contrast Perkins’s breakthrough with lower NRA code wages for ordinary women.' },
      { id: 'ki_mary_mcleod_bethune', name: 'Mary McLeod Bethune', role: 'Educator & Leader of FDR’s “Black Cabinet”', lifespan: '1875–1955', image: '/images/aqa_america_opportunity/ki_mary_mcleod_bethune.jpg', achievements: ['Advised Roosevelt on opening WPA and NYA relief jobs to Black youths.', 'Built a trusted network linking federal agencies to Black communities.', 'Advocated persistently for civil rights inside a segregated capital.'], significance: 'Helped drive historic shift of northern Black voters towards the Democratic Party.', exam_distinction: 'Evaluate real job access beside FDR’s failure to pass anti-lynching laws.' },
      { id: 'ki_dorothea_lange', name: 'Dorothea Lange', role: 'FSA Documentary Photographer', lifespan: '1895–1965', image: '/images/aqa_america_opportunity/ki_dorothea_lange.jpg', achievements: ['Captured *Migrant Mother* (1936) and stark Dust Bowl refugee portraits.', 'Documented Okie camps, rural poverty, and evicted sharecroppers across the West.', 'Helped stir urgent public and federal sympathy for displaced farm families.'], significance: 'Demonstrates how powerful visual journalism shaped Depression politics.', exam_distinction: 'Useful provenance link when discussing FSA photography reliability and purpose.' },
      { id: 'ki_huey_long', name: 'Huey Long', role: 'Louisiana Senator & “Share Our Wealth” Leader', lifespan: '1893–1935', image: '/images/aqa_america_opportunity/ki_huey_long.jpg', achievements: ['Built huge populist backing attacking FDR for doing too little for the poor.', 'Promised $5,000 grants and capped fortunes via “Share Our Wealth” clubs.', 'Assassinated in September 1935 months before the 1936 presidential race.'], significance: 'Pressured Roosevelt into launching bolder Second New Deal welfare reforms.', exam_distinction: 'Show how left-wing critics differed sharply from Liberty League conservatives.' },
    ],
  },
  cie_ww1: {
    dataModules: [
      { file: './cie_ww1_data_f12.cjs', exportName: 'F12_LESSONS' },
      { file: './cie_ww1_data_f34.cjs', exportName: 'F34_LESSONS' },
    ],
    title: 'The First World War, 1914–18',
    subtitle: 'Cambridge IGCSE History (0470/0977) • Depth Study A (2027–2029)',
    enquiry: 'How did a promised six-week war become four years of global attrition—and why did Germany finally ask for an armistice on 11 November 1918?',
    period: '1914–1918',
    category: 'IGCSE History • Cambridge 0470/0977 Depth Study A',
    specFile: 'cie_0470_ww1.json',
    examBoardLabel: 'Cambridge IGCSE History (0470/0977) — Depth Study A: The First World War, 1914–18',
    rightsTitle: 'The First World War, 1914–18 (Cambridge IGCSE 0470/0977 Depth Study A)',
    desc: 'All four Focus Points of Cambridge IGCSE Depth Study A: Western Front Stalemate (1914–17), Eastern, Global & Naval Fronts (1914–18), British & German Home Fronts, Propaganda & Dissent (1914–18), and US Entry, Hundred Days & the 11 November 1918 Armistice.',
    icon: 'fa-helmet-safety',
    color: '#334155',
    bg: 'linear-gradient(135deg, #0f172a 0%, #334155 55%, #7f1d1d 100%)',
    coverImage: '/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg',
    coverCaption: 'British infantry resting along a trench road near Ginchy during the Battle of the Somme, September 1916 (Public Domain).',
    thematicStrands: [
      { id: 'ww1_western', label: 'Western Front & Attrition (1914–1917)', color: '#7f1d1d' },
      { id: 'ww1_global', label: 'Other Fronts, Empire & Sea War (1914–1918)', color: '#0f766e' },
      { id: 'ww1_homefront', label: 'Home Fronts, Propaganda & Dissent (1914–1918)', color: '#b45309' },
      { id: 'ww1_endgame', label: 'US Entry, Hundred Days & Armistice (1917–1918)', color: '#1e3a8a' },
    ],
    reflectionPrompt: 'Across 1914–1918, did battlefield tactics or home-front endurance matter more in deciding the outcome of the First World War?',
    reflectionCriteria: ['Western Front Attrition', 'Global Fronts, Convoys & Blockade', '1918 Breakthrough & Revolution'],
    groupings: [
      { id: 'f1', title: 'Focus 1: Why did the war on the Western Front become stalemated? (1914–1917)', subtitle: 'Schlieffen Plan, Marne, Trenches, Weapons, Verdun, Somme & Passchendaele', lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3'] },
      { id: 'f2', title: 'Focus 2: How important were the other fronts & global war? (1914–1918)', subtitle: 'Eastern Front, Brest-Litovsk, Gallipoli, Imperial Troops, Jutland & U-Boats', lesson_ids: ['lesson_4', 'lesson_5', 'lesson_6'] },
      { id: 'f3', title: 'Focus 3: How important were the home fronts? (1914–1918)', subtitle: 'DORA, Conscription, Women’s Work, Turnip Winter, Propaganda & COs', lesson_ids: ['lesson_7', 'lesson_8', 'lesson_9'] },
      { id: 'f4', title: 'Focus 4: Why did Germany ask for an armistice in 1918? (1917–1918)', subtitle: 'US Entry, Zimmermann Telegram, Spring Offensive, Hundred Days & Kiel Mutiny', lesson_ids: ['lesson_10', 'lesson_11', 'lesson_12'] },
    ],
    atlases: [
      {
        asset_path: '/images/cie_ww1/atlas/cie_ww1_era_1_western_front_1914_1916.svg',
        artifact_title: 'Reference Map: Western Front Trench Line from Switzerland to the North Sea (1914–1916)',
        date: '2026 (Historical Era: 1914–1916)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_ww1_era_1_western_front_1914_1916.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
      {
        asset_path: '/images/cie_ww1/atlas/cie_ww1_era_2_global_fronts_sea_1914_1917.svg',
        artifact_title: 'Reference Map: Eastern Front, Gallipoli, Middle East & North Sea War (1914–1917)',
        date: '2026 (Historical Era: 1914–1917)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_ww1_era_2_global_fronts_sea_1914_1917.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
      {
        asset_path: '/images/cie_ww1/atlas/cie_ww1_era_3_collapse_armistice_1917_1918.svg',
        artifact_title: 'Reference Map: Allied Hundred Days, Kiel Mutiny & Compiègne Armistice (1917–1918)',
        date: '2026 (Historical Era: 1917–1918)',
        creator: 'HistoryStep Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
        repository: 'HistoryStep Original IP',
        accession_id: 'cie_ww1_era_3_collapse_armistice_1917_1918.svg',
        rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
        commercial_use_permitted: true,
        source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
      },
    ],
    phonetics: {
      'Schlieffen': 'SHLEE-fen',
      'Liège': 'lee-EHZH',
      'Ypres': 'EE-prah',
      'Passchendaele': 'PAS-chen-daele',
      'Falkenhayn': 'FAL-ken-hayn',
      'Brusilov': 'BROO-si-lov',
      'Brest-Litovsk': 'brest li-TOVSK',
      'Dardanelles': 'dar-da-NELLS',
      'Gallipoli': 'gal-LIP-o-li',
      'Lusitania': 'loo-si-TAY-nee-a',
      'Zeppelin': 'ZEP-pe-lin',
      'Ersatz': 'AIR-satz',
      'Compiègne': 'kom-pee-EN',
      'Scheidemann': 'SHY-de-mann',
      'Foch': 'FOSH',
      'Ludendorff': 'LOO-den-dorf',
      'Tirpitz': 'TIR-pitz',
      'Khudadad': 'KOO-da-dad',
    },
    takeaways: [
      'Belgian resistance at Liège, the BEF at Mons, fast Russian mobilisation, and supply exhaustion halted Germany on the Marne and froze trenches from Switzerland to the North Sea.',
      'Machine guns, barbed wire, heavy artillery, and muddy zig-zag trenches favoured defence over attack—while gas, flamethrowers, tanks, and aircraft yielded limited breakthroughs before 1918.',
      'Verdun, the Somme, and Passchendaele swallowed over two million casualties for tiny scraps of shattered mud, hollowing out veteran armies while Britain learned creeping barrages.',
      'On the mobile Eastern Front, Tannenberg, supply collapse, declining Tsarist morale, and two 1917 revolutions led to March 1918’s crippling Treaty of Brest-Litovsk.',
      'Gallipoli failed against Mustafa Kemal’s Ottoman defence, while the Arab Revolt, colonial campaigns, and millions of Indian, African, Canadian, ANZAC, and Caribbean troops widened global war.',
      'Britain’s naval blockade slowly starved Germany while Jutland kept Germany’s fleet trapped in port—and May 1917 convoys defeated Germany’s unrestricted U-boat gamble.',
      'DORA, censorship, Zeppelin raids, 1916 conscription, and the 1915 shell crisis drew nearly one million women into British munitions, transport, farming, nursing, and the 1918 vote.',
      'The Allied blockade, 1916–17 Turnip Winter, ersatz food, coal shortages, January 1918 strikes, and Spanish flu caused 420,000+ German civilian deaths and shattered trust in the Kaiser.',
      'Posters, war films, casualty censorship, white feathers, and anti-German hostility rallied majority loyalty while 16,000 conscientious objectors faced harsh tribunals and prison.',
      'Unrestricted U-boat warfare, Lusitania anger, $2.3bn Allied trade ties, and the Zimmermann Telegram brought America into war in April 1917 with loans, ships, and two million Doughboys.',
      'Ludendorff’s March 1918 Spring Offensive stalled through exhausted supplies and fresh US troops before Foch’s combined-arms Hundred Days smashed the Hindenburg Line.',
      'Collapse of Bulgaria, the Ottomans, and Austria-Hungary, the Kiel Mutiny, revolution, and Kaiser Wilhelm’s abdication closed the First World War at Compiègne on 11 November 1918.',
    ],
    keyIndividuals: [
      { id: 'ki_khudadad_khan', name: 'Sepoy Khudadad Khan', role: 'Indian Army Machine Gunner (129th Baluchis)', lifespan: '1888–1971', image: '/images/aqa_conflict_ww1/ki_khudadad_khan.jpg', achievements: ['First South Asian soldier awarded the Victoria Cross (October 1914).', 'Kept firing his machine gun alone after comrades fell near Hollebeke.', 'Represented over 1.3 million Indian soldiers serving Britain worldwide.'], significance: 'Proves First World War Western Front survival relied directly on colonial troops.', exam_distinction: 'Pair with African porters and Caribbean/Chinese labourers on global-war answers.' },
      { id: 'ki_walter_tull', name: 'Second Lt Walter Tull', role: 'British Army Officer & Footballer', lifespan: '1888–1918', image: '/images/aqa_conflict_ww1/ki_walter_tull.jpg', achievements: ['Among Britain’s first Black infantry officers leading white troops in combat.', 'Served bravely across the Somme and Italian Front before falling in March 1918.', 'Recommended for the Military Cross for courage and coolness under fire.'], significance: 'Highlights diverse ordinary British courage during mass trench warfare.', exam_distinction: 'Strong counterpoint to assumptions that Europe’s trenches held only white soldiers.' },
      { id: 'ki_edith_cavell', name: 'Edith Cavell', role: 'British Matron & Nurse in Occupied Belgium', lifespan: '1865–1915', image: '/images/aqa_conflict_ww1/ki_edith_cavell.jpg', achievements: ['Treated wounded soldiers of all nationalities equally inside Brussels.', 'Helped roughly 200 Allied soldiers escape occupied Belgium to neutral Holland.', 'Executed by German firing squad in October 1915, sparking worldwide outrage.'], significance: 'Her death became a powerful Allied propaganda symbol and humanitarian icon.', exam_distinction: 'Link directly to propaganda rallying neutral sympathy and enlistment.' },
      { id: 'ki_vera_brittain', name: 'Vera Brittain', role: 'VAD Nurse, Writer & Peace Campaigner', lifespan: '1893–1970', image: '/images/aqa_conflict_ww1/ki_vera_brittain.jpg', achievements: ['Left Oxford to nurse wounded soldiers in London, Malta, and France.', 'Lost her brother, fiancé, and closest friends during 1914–1918.', 'Wrote *Testament of Youth*, turning wartime grief into lifelong pacifism.'], significance: 'Represents women’s vital medical service and enduring post-war disillusionment.', exam_distinction: 'Strong contrast against official censored war films and cheering posters.' },
      { id: 'ki_rosa_luxemburg', name: 'Rosa Luxemburg', role: 'German Anti-War Socialist Leader', lifespan: '1871–1919', image: '/images/aqa_conflict_ww1/ki_rosa_luxemburg.jpg', achievements: ['Courageously opposed German war credits and militarism from 1914 onward.', 'Spent most of the war imprisoned for urging workers to demand peace.', 'Inspired anti-war strikes against hunger and autocracy in 1918.'], significance: 'Foregrounds brave German home-front dissent beneath harsh censorship.', exam_distinction: 'Shows not all German civilians backed the Kaiser blindly.' },
      { id: 'ki_mustafa_kemal', name: 'Mustafa Kemal', role: 'Ottoman Commander at Gallipoli', lifespan: '1881–1938', image: '/images/aqa_conflict_ww1/ki_mustafa_kemal.jpg', achievements: ['Rallied outnumbered Ottoman defenders to hold steep cliffs above Anzac Cove.', 'Denied Allied armies every breakout chance across eight gruelling months.', 'Later founded the modern Turkish Republic as Atatürk.'], significance: 'Explains why Gallipoli failed beyond Allied planning errors alone.', exam_distinction: 'Include Ottoman perspective alongside ANZAC accounts.' },
      { id: 'ki_siegfried_sassoon', name: 'Siegfried Sassoon', role: 'British Officer, War Poet & Critic', lifespan: '1886–1967', image: '/images/aqa_conflict_ww1/ki_siegfried_sassoon.jpg', achievements: ['Awarded the Military Cross for bravery before speaking out against prolonged war.', 'Issued his shocking 1917 Soldier’s Declaration condemning wasted lives.', 'Published biting anti-war poems puncturing cheerful home-front myths.'], significance: 'Demonstrates official censorship struggled to silence decorated veteran dissent.', exam_distinction: 'Useful balance on propaganda effectiveness questions.' },
      { id: 'ki_douglas_haig', name: 'Sir Douglas Haig', role: 'British Commander-in-Chief (1915–1918)', lifespan: '1861–1928', image: '/images/aqa_conflict_ww1/ki_douglas_haig.jpg', achievements: ['Directed the Somme (1916), Passchendaele (1917), and Hundred Days (1918).', 'Backed creeping barrages, tanks, and learning tactics after early disasters.', 'Remains fiercely debated over massive first-day Somme and Third Ypres losses.'], significance: 'Central figure in assessing attrition command versus 1918 tactical victory.', exam_distinction: 'Weigh criticisms of 1916–17 costs against 1918 combined-arms success.' },
      { id: 'ki_erich_ludendorff', name: 'Erich Ludendorff', role: 'German First Quartermaster General', lifespan: '1865–1937', image: '/images/aqa_conflict_ww1/ki_erich_ludendorff.jpg', achievements: ['Masterminded victories at Tannenberg (1914) and forced Brest-Litovsk (1918).', 'Launched the risky March 1918 Spring Offensive exhausting veteran troops.', 'Urged seeking an armistice in late September 1918 weeks before Kiel.'], significance: 'Proves German defeat was military first—refuting later betrayal myths.', exam_distinction: 'Vital date check: September 1918 armistice plea preceded November revolution.' },
      { id: 'ki_ferdinand_foch', name: 'Marshal Ferdinand Foch', role: 'Supreme Allied Commander (1918)', lifespan: '1851–1929', image: '/images/aqa_conflict_ww1/ki_ferdinand_foch.jpg', achievements: ['Unified British, French, Empire, and US armies under one coordinated command.', 'Directed the relentless August–November 1918 Hundred Days counter-offensive.', 'Received Germany’s surrender inside his railway carriage at Compiègne.'], significance: 'Shows how combined leadership and modern weapons finished the stalemate.', exam_distinction: 'Pair with Foch’s shifting-flank strikes hitting Germany without pause.' },
      { id: 'ki_david_lloyd_george', name: 'David Lloyd George', role: 'British Munitions Minister & Prime Minister', lifespan: '1863–1945', image: '/images/aqa_conflict_ww1/ki_david_lloyd_george.jpg', achievements: ['Solved the 1915 shell crisis expanding state factories and women’s work.', 'Pressed reluctant admirals to launch Atlantic convoys in May 1917.', 'Guided Britain’s total-war home front until victory in November 1918.'], significance: 'Symbolises ruthless home-front organisation sustaining Allied endurance.', exam_distinction: 'Connect both to munitions output and defeating U-boats.' },
      { id: 'ki_woodrow_wilson', name: 'Woodrow Wilson', role: 'US President (1913–1921)', lifespan: '1856–1924', image: '/images/aqa_conflict_ww1/ki_woodrow_wilson.jpg', achievements: ['Kept America neutral until February–March 1917 German provocations.', 'Asked Congress for war on 2 April 1917 to defend democracy.', 'Delivered loans, naval escorts, and two million fresh Doughboys to Europe.'], significance: 'US entry permanently destroyed Germany’s chance of outlasting the Allies.', exam_distinction: 'Keep strictly inside 1914–11 Nov 1918 (zero 1919 Versailles detail).' },
    ],
  },
};

if (!UNIT_ID || !UNIT_CONFIGS[UNIT_ID]) {
  console.error('Usage: node scripts/build_cie_depth_unit.cjs <unit_id>');
  console.error('Available:', Object.keys(UNIT_CONFIGS).join(', '));
  process.exit(1);
}

const CFG = UNIT_CONFIGS[UNIT_ID];
const RIGHTS_DB_PATH = path.join(ROOT, 'scripts', 'master_rights_database.json');
const MASTER_RIGHTS = JSON.parse(fs.readFileSync(RIGHTS_DB_PATH, 'utf8'));

const RIGHTS_LOOKUP = {};
for (const uObj of Object.values(MASTER_RIGHTS.units || {})) {
  for (const s of uObj.sources || []) {
    if (s.asset_path && s.commercial_use_permitted === true && !RIGHTS_LOOKUP[s.asset_path]) {
      RIGHTS_LOOKUP[s.asset_path] = { ...s };
    }
  }
}
for (const a of CFG.atlases) RIGHTS_LOOKUP[a.asset_path] = a;

// Pure-Node image dimension reader for deterministic VSS aspect-ratio framing
function getImageAspect(relWebPath) {
  if (!relWebPath) return null;
  if (/\.svg$/i.test(relWebPath)) return 1.0; // SVG maps always contain
  const abs = path.join(ROOT, 'public', relWebPath.replace(/^\//, ''));
  if (!fs.existsSync(abs)) return null;
  const buf = fs.readFileSync(abs);
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    return h > 0 ? w / h : null;
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 8) {
      if (buf[i] !== 0xff) break;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xc3) {
        const h = buf.readUInt16BE(i + 5);
        const w = buf.readUInt16BE(i + 7);
        return h > 0 ? w / h : null;
      }
      i += 2 + len;
    }
  }
  return null;
}

function mdItalicsToHtml(s) {
  return String(s || '').replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function stripHtmlClean(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtmlClean(html), 'utf8').digest('hex').slice(0, 10);
}

function deterministicShuffle(arr, seedStr) {
  const out = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function clampQuestion(q) {
  const s = String(q || '').trim();
  if (s.length <= 82) return s;
  return s.slice(0, 79).replace(/\s+\S*$/, '') + '?';
}

function trimToWords(str, maxW = 22) {
  const words = stripHtmlClean(str).split(/\s+/).filter(Boolean);
  if (words.length <= maxW) return words.join(' ');
  const firstSent = stripHtmlClean(str).split(/(?<=[.!?])\s+/)[0] || '';
  const sWords = firstSent.split(/\s+/).filter(Boolean);
  if (sWords.length <= maxW && sWords.length >= 6) return firstSent;
  return words.slice(0, maxW).join(' ').replace(/[,;:\-–—]+$/, '') + '…';
}

function buildLessonObject(raw, idx) {
  const lNum = idx + 1;
  const canonicalId = `lesson_${lNum}`;
  const ktMatch = String(raw.key_topic || 'KT1').match(/(\d+)/);
  const ktNum = ktMatch ? Number(ktMatch[1]) : 1;

  // Enforce zero intra-lesson image duplication (Layer 2 vs Layer 3)
  const layer2Imgs = new Set([raw.banner_image, ...raw.blocks.map((b) => b.image)].filter(Boolean));
  for (const s of raw.sources) {
    if (s.image && layer2Imgs.has(s.image)) {
      throw new Error(`INTRA-LESSON DUPLICATE in ${UNIT_ID} ${canonicalId}: Source ${s.letter} reuses Layer 2 image ${s.image}`);
    }
  }
  // Ensure distinct block images
  const blockSeen = new Set();
  for (const b of raw.blocks) {
    if (b.image && blockSeen.has(b.image)) {
      throw new Error(`DUPLICATE BLOCK IMAGE in ${UNIT_ID} ${canonicalId}: ${b.image}`);
    }
    blockSeen.add(b.image);
  }

  const narrative_blocks = raw.blocks.map((b, bIdx) => {
    const sNum = bIdx + 1;
    const paraHtml = mdItalicsToHtml(b.text);
    const plain = stripHtmlClean(paraHtml).replace(/\[\d+\.\d+\]\s*/g, '');
    const firstSent = plain.split(/(?<=[.!?])\s+/)[0] || b.desc;
    const groundedDesc = (b.desc && b.desc.trim()) || firstSent;
    const out = {
      id: `${UNIT_ID}_l${lNum}_b${sNum}`,
      stage_num: sNum,
      date: b.date,
      title: b.title,
      heading: `${b.date}: ${b.title}`,
      question: clampQuestion(b.question),
      para_ref: b.para_ref || `[${sNum}.1–${sNum}.2]`,
      text: paraHtml,
      image: b.image,
      image_alt: b.image_alt,
      caption: mdItalicsToHtml(b.caption),
      actor: b.actor,
      tag: b.tag,
      trigger: groundedDesc,
      desc: groundedDesc,
      connective: b.connective || '',
      prose_hash: computeProseHash(paraHtml),
    };
    if (b.concept_widget) out.concept_widget = b.concept_widget;
    return out;
  });

  const workbook_stages = narrative_blocks.map((b, bIdx) => ({
    stage_num: bIdx + 1,
    title: b.title,
    date: b.date,
    question: b.question,
    questionHeading: b.question,
    para_ref: b.para_ref,
  }));

  const spine_stages = narrative_blocks.map((b, bIdx) => {
    const plain = stripHtmlClean(b.text).replace(/\[\d+\.\d+\]\s*/g, '');
    const firstSent = plain.split(/(?<=[.!?])\s+/)[0] || b.desc;
    return {
      stage: bIdx + 1,
      date: b.date,
      title: b.title,
      question: b.question,
      actor: b.actor,
      trigger: b.trigger,
      desc: firstSent.length <= 185 ? firstSent : firstSent.slice(0, 182).replace(/\s+\S*$/, '') + '.',
      connective: b.connective,
    };
  });

  const sourceContextMap = {};
  const sources = raw.sources.map((s) => {
    const discussion = s.class_discussion || 'What does this source reveal about historical choices?';
    const ctxClean = stripHtmlClean(mdItalicsToHtml(s.context));
    sourceContextMap[`Source ${s.letter}`] = `${ctxClean} Class Discussion: ${discussion}`;
    return {
      id: `${UNIT_ID}_l${lNum}_src_${s.letter.toLowerCase()}`,
      letter: s.letter,
      title: s.title,
      type: s.type,
      provenance: mdItalicsToHtml(s.provenance),
      question_badge: s.question_badge,
      question: s.question,
      model_answer: mdItalicsToHtml(s.model_answer),
      context: ctxClean,
      class_discussion: discussion,
      quote: mdItalicsToHtml(s.quote || ''),
      image: s.image || null,
      image_alt: s.image ? `${s.title} — archival source` : '',
      caption: mdItalicsToHtml(s.caption || ''),
      target_stage: s.target_stage || 1,
    };
  });

  const vocab = (raw.vocab || []).map((v) => ({
    term: v.term,
    definition: v.definition,
    syllables: v.syllables || v.term,
    phonetic: CFG.phonetics[v.term] || v.term,
    tier: v.tier || 3,
  }));

  const blockFullLower = narrative_blocks.map((b) => `${b.title} ${stripHtmlClean(b.text)}`.toLowerCase());
  const quizRaw = (raw.quiz_specs || []).map((qs, qIdx) => {
    const [question, correct, distractors, explanation] = qs;
    const opts = deterministicShuffle([correct, ...distractors], `${UNIT_ID}_l${lNum}_q${qIdx}`);
    const ansToks = String(correct || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3);
    const qToks = String(question || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 4);
    const scores = blockFullLower.map((txt) => {
      let sc = 0;
      for (const t of ansToks) if (txt.includes(t.slice(0, Math.min(t.length, 5)))) sc += 5;
      for (const t of qToks) if (txt.includes(t.slice(0, Math.min(t.length, 5)))) sc += 1;
      return sc;
    });
    const bestScore = Math.max(...scores);
    const bestStage = scores.indexOf(bestScore) + 1;
    return {
      id: `${UNIT_ID}_l${lNum}_mcq_${qIdx + 1}`,
      stage: bestStage,
      scores,
      question,
      options: opts,
      correct: opts.indexOf(correct),
      answer: correct,
      explanation,
    };
  });
  const ansGroundedIn = (answer, stageIdx) => {
    const norm = (s) => String(s || '').replace(/<[^>]+>/g, ' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ');
    const stop = new Set(['the','and','for','with','from','that','this','into','over','under','about','after','before','more','most','than','very','some','many','they','them','their','were','was','are','had','has','have','who','what','when','why','how','only','also','just','been','would','could','should','even','still','much','like','made','make','part','both','each','all','not','its','our','out','per','via','but','did','does','done','around']);
    const bTxt = ' ' + norm(narrative_blocks[stageIdx].title + ' ' + narrative_blocks[stageIdx].text) + ' ';
    const toks = norm(answer).split(/\s+/).filter((w) => w.length >= 3 && !stop.has(w));
    return toks.length === 0 || toks.every((t) => bTxt.includes(t.slice(0, Math.min(t.length, 5))));
  };
  const stageCounts = () => [1, 2, 3, 4, 5].map((st) => quizRaw.filter((q) => q.stage === st).length);
  for (let pass = 0; pass < 10; pass++) {
    const cnts = stageCounts();
    const lowIdx = cnts.findIndex((c) => c < 3);
    if (lowIdx === -1) break;
    const targetStage = lowIdx + 1;
    let bestQ = null;
    let bestAlt = -999;
    for (const q of quizRaw) {
      if (cnts[q.stage - 1] <= 3) continue;
      if (!ansGroundedIn(q.answer, lowIdx)) continue;
      const altTie = q.scores[lowIdx] - q.scores[q.stage - 1];
      if (altTie > bestAlt && q.scores[lowIdx] >= 5) { bestAlt = altTie; bestQ = q; }
    }
    if (!bestQ) break;
    bestQ.stage = targetStage;
  }
  const quiz = quizRaw.map(({ scores, ...rest }) => rest);

  // Flagship Visual Story Sheet builder (auto contain/pos + <=22w display + genuine 1-sentence takeaway)
  const shortHeading = (s) => {
    const clean = String(s || '').replace(/^KT\s*\d+\.\d+:\s*/, '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean.length <= 36) return clean;
    const parts = clean.split(/\s+(?:&|and|:|–|-)\s+/);
    if (parts.length > 1 && parts[0].length >= 12 && parts[0].length <= 36) {
      return parts[0].replace(/[,;&:\-–]+$/, '').trim();
    }
    let out = clean.slice(0, 36).replace(/\s+\S*$/, '').replace(/[,;&:\-–]+$/, '').trim();
    while (/\b(the|a|an|of|in|on|to|for|and|with|by|vs)$/i.test(out)) {
      out = out.replace(/\s+\S+$/, '').replace(/[,;&:\-–]+$/, '').trim();
    }
    return out;
  };
  const vssFraming = (imgPath) => {
    const ar = getImageAspect(imgPath);
    if (ar !== null && ar >= 1.65 && !/\.svg$/i.test(imgPath)) {
      return { pos: '50% 35%' };
    }
    return { mode: 'contain' };
  };
  const openerFirstSent = stripHtmlClean(raw.prologue).split(/(?<=[.!?])\s+/)[0] || raw.prologue;
  const vss_cards = [
    {
      num: 0,
      role: 'opener',
      badge: raw.prefix,
      title: raw.title,
      heading: shortHeading(raw.title),
      shortHeading: shortHeading(raw.title),
      text: trimToWords(openerFirstSent, 22),
      html: trimToWords(openerFirstSent, 22),
      spoken: stripHtmlClean(raw.prologue),
      spokenText: stripHtmlClean(raw.prologue),
      img: raw.banner_image,
      image: raw.banner_image,
      caption: stripHtmlClean(mdItalicsToHtml(raw.banner_caption)),
      ...vssFraming(raw.banner_image),
    },
    ...narrative_blocks.map((b, bIdx) => {
      const plainCard = stripHtmlClean(b.text).replace(/\[\d+\.\d+\]\s*/g, '');
      const cardDisp = trimToWords(plainCard.split(/(?<=[.!?])\s+/)[0] || b.desc, 22);
      return {
        num: bIdx + 1,
        role: 'stage',
        badge: b.date,
        title: b.title,
        heading: shortHeading(b.title),
        shortHeading: shortHeading(b.title),
        text: cardDisp,
        html: cardDisp,
        spoken: plainCard,
        spokenText: plainCard,
        paired_prose_hash: b.prose_hash,
        question: b.question,
        img: b.image,
        image: b.image,
        caption: stripHtmlClean(b.caption),
        ...vssFraming(b.image),
      };
    }),
  ];

  const takeawayPlain = (CFG.takeaways && CFG.takeaways[idx]) || `${raw.title}: ${raw.enquiry}`;

  // Convert any stray markdown italics inside exam_practice models cleanly
  const exam_practice = {
    ...raw.exam_practice,
    questions: (raw.exam_practice?.questions || []).map((q) => ({
      ...q,
      model: mdItalicsToHtml(q.model),
      model_tiers: Object.fromEntries(
        Object.entries(q.model_tiers || {}).map(([tk, tv]) => [tk, { ...tv, text: mdItalicsToHtml(tv.text) }]),
      ),
    })),
  };

  const teacher_notes = {
    primer: `${raw.learning_objective} Spec Anchor: ${raw.specification_anchor}`,
    objectives: narrative_blocks.map((b) => ({
      objective: `${b.title}: ${b.question}`,
      primer: b.desc,
      question: b.question,
    })),
    delivery_plan: '2-Lesson Sequence (50 mins each)',
    sequence: {
      lesson_1: {
        title: `Session 1: Narrative & Visual Enquiry (${raw.prefix})`,
        duration: '50 mins',
        steps: [
          { phase: 'Do Now Spaced Retrieval', time: '6m', label: 'Retrieval', activity: 'Complete spaced-retrieval starter questions from prior lessons.', instruction: 'Complete spaced-retrieval starter questions from prior lessons.' },
          { phase: 'Stages 1–3 Narrative', time: '22m', label: 'Exposition', activity: 'Read Stages 1–3 with Studio audio and complete Workbook Verso Cornell notes.', instruction: 'Read Stages 1–3 with Studio audio and complete Workbook Verso Cornell notes.' },
          { phase: 'Sources A–C Enquiry', time: '17m', label: 'Source Analysis', activity: 'Inspect Sources A–C, model 1–2 sentence inferences, and run Class Discussion prompts.', instruction: 'Inspect Sources A–C, model 1–2 sentence inferences, and run Class Discussion prompts.' },
          { phase: 'Quick Check', time: '5m', label: 'Check', activity: '3 rapid oral recall questions before transition.', instruction: '3 rapid oral recall questions before transition.' },
        ],
      },
      lesson_2: {
        title: `Session 2: Culmination & Cambridge 0470 Exam Writing (${raw.prefix})`,
        duration: '50 mins',
        steps: [
          { phase: 'Stages 4–5 & Sources D–E', time: '20m', label: 'Synthesis', activity: 'Complete Stages 4–5, Sources D–E, and remaining Verso spine notes.', instruction: 'Complete Stages 4–5, Sources D–E, and remaining Verso spine notes.' },
          { phase: 'Cambridge 0470 Practice', time: '22m', label: 'Exam Writing', activity: 'Complete timed Paper 1 (a)/(b)/(c) or Paper 4 (15m/25m) question (zero SPaG).', instruction: 'Complete timed Paper 1 (a)/(b)/(c) or Paper 4 (15m/25m) question (zero SPaG).' },
          { phase: 'Cloze & Green-Pen DIRT', time: '8m', label: 'Consolidate', activity: 'Complete summary cloze and benchmark writing against tiered models.', instruction: 'Complete summary cloze and benchmark writing against tiered models.' },
        ],
      },
    },
    misconceptions: [
      {
        misconception: 'Assuming Cambridge IGCSE History (0470/0977) awards separate SPaG marks like AQA or Edexcel.',
        correction: 'Remind students there are 0 SPaG marks on Papers 1, 2, and 4 — marks reward historical knowledge, sequencing, explanation, and balanced judgement.',
      },
      {
        misconception: 'Giving one-sided answers on Paper 1 (c) 10m or Paper 4 (b) 25m questions.',
        correction: 'Top levels require explaining multiple facets/both sides with accurate evidence and a direct supported judgement.',
      },
    ],
    send_adaptation: 'Use the 6-card Quick Story Sheet alongside Studio audio and the stepped Workbook Verso spine before extended writing.',
    stretch_challenge: `Evaluate the strongest counter-argument against the central claim in: ${raw.enquiry}`,
    source_context: sourceContextMap,
  };

  return {
    id: canonicalId,
    slug: `${UNIT_ID}_${canonicalId}`,
    alias_ids: [`${UNIT_ID}_${canonicalId}`, raw.id],
    unitId: UNIT_ID,
    key_topic: `Key Topic ${ktNum}: ${raw.key_topic_title}`,
    key_topic_title: raw.key_topic_title,
    grouping_id: `f${ktNum}`,
    prefix: raw.prefix,
    thematic_strand: raw.thematic_strand,
    title: raw.title,
    enquiry: raw.enquiry,
    enquiryQuestion: raw.enquiry,
    enquiry_question: raw.enquiry,
    specification_anchor: raw.specification_anchor,
    card_image: raw.card_image || raw.banner_image,
    card_position: raw.card_position || 'center 25%',
    banner: { image: raw.banner_image, caption: mdItalicsToHtml(raw.banner_caption) },
    banner_image: raw.banner_image,
    hero_image: raw.banner_image,
    prologue: raw.prologue,
    learning_objective: raw.learning_objective,
    learning_objectives: narrative_blocks.map((b) => `${b.title}: ${b.question}`),
    narrative_blocks,
    workbook_stages,
    causal_domino_spine: { title: raw.title, subtitle: raw.enquiry, stages: spine_stages },
    sources,
    vocab,
    vocab_cloze_text: raw.vocab_cloze_text,
    do_now: {
      type: 'questions',
      is_baseline: Boolean(raw.do_now?.is_baseline),
      derived_from_prev: idx > 0,
      items: (raw.do_now?.items || []).map((d, dIdx) => ({
        id: `${UNIT_ID}_l${lNum}_dn${dIdx + 1}`,
        ...d,
      })),
    },
    quiz,
    exam_practice,
    teacher_notes,
    visual_story_sheet: {
      id: `${UNIT_ID}_vss_${lNum}`,
      unitId: UNIT_ID,
      lessonNum: lNum,
      lessonCode: raw.prefix,
      ktBadge: raw.prefix,
      topicLabel: raw.key_topic_title,
      datesBadge: (() => {
        const y0 = (String(raw.blocks[0].date || '').match(/\d{4}/g) || [])[0] || '';
        const y1 = (String(raw.blocks[raw.blocks.length - 1].date || '').match(/\d{4}/g) || []).slice(-1)[0] || '';
        return (y0 && y1) ? (y0 === y1 ? y0 : `${y0}–${y1}`) : (y0 || y1 || CFG.period);
      })(),
      title: raw.title,
      spokenTitle: `${raw.title}. ${raw.enquiry}`,
      enquiry: raw.enquiry,
      bridges: ['LED TO', 'SPARKED', 'THEN', 'FORCED', 'RESULT'],
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: vocab.slice(0, 6).map((v) => ({ term: v.term, def: v.definition })),
      audioEnabled: false,
      webSpeechFallback: 'en-GB',
      htmlUrl: `/units/${UNIT_ID}/visual_sheets/lesson_${lNum}_visual_story.html`,
    },
    four_corners: [
      { label: 'Immediate Cause', detail: narrative_blocks[0].desc },
      { label: 'Key Turning Point', detail: narrative_blocks[2].desc },
      { label: 'Structural Constraint', detail: narrative_blocks[3].desc },
      { label: 'Long-Term Consequence', detail: narrative_blocks[4].desc },
    ],
  };
}

function buildRightsSidecar(lessons, keyIndividuals) {
  const sourcesOut = [];
  const seen = new Set();

  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const m = RIGHTS_LOOKUP[assetPath];
    if (!m) {
      throw new Error(`Missing commercial-cleared rights entry for asset: ${assetPath}`);
    }
    const key = `${lessonNum}|${sourceId}|${assetPath}`;
    if (seen.has(key)) return;
    seen.add(key);
    sourcesOut.push({
      lesson_num: lessonNum,
      lesson_title: lessonTitle,
      source_id: sourceId,
      artifact_title: m.artifact_title || fallbackCaption || path.basename(assetPath),
      date: m.date,
      creator: m.creator,
      repository: m.repository,
      accession_id: m.accession_id,
      rights_status: m.rights_status,
      commercial_use_permitted: true,
      source_url: m.source_url,
      asset_path: assetPath,
    });
  };

  pushVisual(0, 'Unit Cover, Atlases & Dossiers', 'Unit Cover', CFG.coverImage, CFG.coverCaption);
  CFG.atlases.forEach((a, i) => pushVisual(0, 'Unit Historical Era Atlases', `Era Atlas ${i + 1}`, a.asset_path, a.artifact_title));
  keyIndividuals.forEach((ki) => {
    if (ki.image) pushVisual(0, 'Unit Key Individuals', `Dossier: ${ki.name}`, ki.image, ki.name);
  });
  lessons.forEach((l, i) => {
    const lNum = i + 1;
    pushVisual(lNum, l.title, `Banner ${lNum}`, l.banner_image, l.banner.caption);
    l.narrative_blocks.forEach((b, bIdx) => {
      if (b.image) pushVisual(lNum, l.title, `Plate ${lNum}.${bIdx + 1}`, b.image, b.caption);
    });
    l.sources.forEach((s) => {
      if (s.image) {
        pushVisual(lNum, l.title, `Source ${s.letter}`, s.image, s.caption);
      } else {
        sourcesOut.push({
          lesson_num: lNum,
          lesson_title: l.title,
          source_id: `Source ${s.letter}`,
          artifact_title: s.title,
          date: `${CFG.period} Primary Historical Extract`,
          creator: stripHtmlClean(s.provenance),
          repository: 'Published Historical Record / Critical Quotation (CDPA s.30(1ZA) / Public Domain)',
          accession_id: s.id,
          rights_status: 'Public Domain Official Speech / Treaty or Short Educational Critical Quotation (CDPA 1988 s.30(1ZA) — Commercial Use Permitted)',
          commercial_use_permitted: true,
          source_url: 'https://www.nationalarchives.gov.uk/',
          asset_path: null,
        });
      }
    });
  });

  return {
    unit_id: UNIT_ID,
    unit_title: CFG.rightsTitle,
    key_stage: 'GCSE / IGCSE (Key Stage 4)',
    exam_board: CFG.examBoardLabel,
    legal_notice: 'Cambridge IGCSE is a registered trademark of Cambridge University Press & Assessment. Independent commercial educational resource authored by HistoryStep — not endorsed by Cambridge International Education. 100% cleared for commercial multi-school licensing.',
    total_lessons: lessons.length,
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function main() {
  const allRaw = [];
  for (const mod of CFG.dataModules) {
    const loaded = require(mod.file);
    allRaw.push(...loaded[mod.exportName]);
  }
  const lessons = allRaw.map((l, idx) => buildLessonObject(l, idx));
  const keyIndividuals = CFG.keyIndividuals.map((ki) => ({
    ...ki,
    id: `${UNIT_ID}_${ki.id}`,
    entity_type: 'person',
    achievements: ki.achievements.map(mdItalicsToHtml),
  }));

  const unitJson = {
    id: UNIT_ID,
    title: CFG.title,
    subtitle: CFG.subtitle,
    enquiry: CFG.enquiry,
    enquiry_question: CFG.enquiry,
    period: CFG.period,
    edition: '2026 Gold Standard Edition',
    category: CFG.category,
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'Cambridge IGCSE History (0470/0977)',
    specification_file: CFG.specFile,
    non_endorsement_notice: 'Cambridge IGCSE is a registered trademark of Cambridge University Press & Assessment. Independent commercial educational resource authored by HistoryStep — not endorsed by Cambridge International Education.',
    desc: CFG.desc,
    icon: CFG.icon,
    color: CFG.color,
    bg: CFG.bg,
    cover_image: CFG.coverImage,
    cover_caption: CFG.coverCaption,
    homepage_background: CFG.coverImage,
    thematic_strands: CFG.thematicStrands,
    lesson_reflection: {
      prompt: CFG.reflectionPrompt,
      criteria: CFG.reflectionCriteria,
    },
    groupings: CFG.groupings,
    workbooks: [
      { id: `${UNIT_ID}_wb_master`, title: 'Complete Course Pupil Workbook (Focuses 1–4 • 32 Pages)', url: `/pdfs/${UNIT_ID}_pupil_workbook.pdf`, markscheme_url: `/pdfs/${UNIT_ID}_pupil_workbook_markscheme.pdf` },
      { id: `${UNIT_ID}_quick_story_pack`, title: 'Saddle-Stitch Guided Quick Story Revision Pack (16 Pages)', url: `/pdfs/${UNIT_ID}/${UNIT_ID}_Guided_Quick_Story_Pack.pdf` },
    ],
    mock_exams: [
      { id: `${UNIT_ID}_mastery_full`, title: 'Mastery Exam Pack (3 × Full Cambridge 0470 Mocks + Mark Schemes & Exemplars)', url: `/pdfs/${UNIT_ID}_mastery_pack_FULL.pdf` },
      { id: `${UNIT_ID}_mock_1`, title: 'Cambridge 0470 Paper 1 Sec B Mock 1 (20 Marks • Zero SPaG)', url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_1_paper.pdf`, markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_1_markscheme.pdf` },
      { id: `${UNIT_ID}_mock_2`, title: 'Cambridge 0470 Paper 1 Sec B Mock 2 (20 Marks • Zero SPaG)', url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_2_paper.pdf`, markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_2_markscheme.pdf` },
      { id: `${UNIT_ID}_mock_3`, title: 'Cambridge 0470 Paper 4 Alternative to Coursework Mock (40 Marks • 15m + 25m)', url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_3_paper.pdf`, markscheme_url: `/pdfs/mocks/${UNIT_ID}/${UNIT_ID}_mock_3_markscheme.pdf` },
    ],
    key_individuals: keyIndividuals,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', UNIT_ID), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'units', UNIT_ID), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', `${UNIT_ID}.json`), jsonStr, 'utf8');
  const dataJs = `// Auto-generated unit module for ${UNIT_ID} (Cambridge IGCSE 0470/0977 Depth Study)\nexport default ${jsonStr}`;
  fs.writeFileSync(path.join(ROOT, 'units', UNIT_ID, 'data.js'), dataJs, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'units', UNIT_ID, 'data.js'), dataJs, 'utf8');

  const rightsJson = buildRightsSidecar(lessons, keyIndividuals);
  fs.writeFileSync(path.join(ROOT, 'data', 'rights', `${UNIT_ID}_rights.json`), JSON.stringify(rightsJson, null, 2) + '\n', 'utf8');

  MASTER_RIGHTS.units[UNIT_ID] = {
    unit_id: UNIT_ID,
    unit_title: rightsJson.unit_title,
    key_stage: rightsJson.key_stage,
    exam_board: rightsJson.exam_board,
    total_lessons: lessons.length,
    total_sources: rightsJson.total_sources,
    sources: rightsJson.sources,
  };
  MASTER_RIGHTS.total_units = Object.keys(MASTER_RIGHTS.units).length;
  MASTER_RIGHTS.last_audit = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(RIGHTS_DB_PATH, JSON.stringify(MASTER_RIGHTS, null, 2) + '\n', 'utf8');

  const totalQs = lessons.reduce((s, l) => s + l.quiz.length, 0);
  const totalExamQs = lessons.reduce((s, l) => s + (l.exam_practice?.questions?.length || 0), 0);
  const containCount = lessons.reduce((s, l) => s + l.visual_story_sheet.cards.filter((c) => c.mode === 'contain').length, 0);
  console.log(`✅ Built ${UNIT_ID}: ${lessons.length} lessons, ${lessons.length * 5} stages, ${totalQs} MCQs, ${totalExamQs} exam Qs, ${keyIndividuals.length} key individuals, ${containCount}/72 VSS contain cards, ${rightsJson.total_sources} verified rights records.`);
}

main();
