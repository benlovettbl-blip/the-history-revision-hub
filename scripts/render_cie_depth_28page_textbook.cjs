/**
 * Shared Parameterized 28-Page Master Classroom Textbook + 3 × 12p Booklet Compiler
 * for Cambridge IGCSE History (0470/0977) Depth Studies (`cie_germany`, `cie_russia`, `cie_usa`, `cie_ww1`).
 * Usage: node scripts/render_cie_depth_28page_textbook.cjs <unit_id>
 *
 * Bakes in the flagship white editorial TOC cards (`KT X.Y` pill, >= 8.5pt bold title,
 * right-aligned `pp. X–Y`, italic serif Enquiry Question >= 7.9pt, `COURSE CONTENTS` bar,
 * clean running header, Zero Maps p.3, 0px overflow, >= 95% fill).
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { auditPageBudget, printSpaceAuditReport } = require('./audit_page_budget.cjs');
const { TEXTBOOK_UNIT_REGISTRY } = require('./components/master_textbook_registry.cjs');

const ROOT_DIR = path.resolve(__dirname, '..');
const UNIT_ID = process.argv[2];
const SCRATCH_PREVIEWS = 'C:\\Users\\fives\\.gemini\\antigravity\\brain\\fc0eacf3-170c-4629-8dd7-1e7f0c9e55c8\\scratch\\print_previews';

const CONFIGS = {
  cie_germany: {
    specFile: 'cie_0470_germany.json',
    accent: '#991b1b',
    accentDark: '#0f172a',
    gold: '#b45309',
    coverGrad: 'linear-gradient(160deg, #0f172a 0%, #1e293b 54%, #7f1d1d 100%)',
    mastheadBadge: 'CAMBRIDGE IGCSE • 0470/0977 DEPTH STUDY B',
    coverPill: '1918 – 1945 • Cambridge IGCSE Depth Study B (2027–2029)',
    coverTitle: 'Germany, 1918–45',
    coverSub: 'Weimar Republic • Hitler’s Rise • Police State & Holocaust • Daily Life & Total War',
    heroAlt: 'Berlin crowds along Unter den Linden supporting the republican government, winter 1918–1919',
    heroCaption: 'Plate I: Crowds in Berlin along Unter den Linden supporting the Ebert–Scheidemann republic, winter 1918–1919 (Public Domain).',
    overviewBadge: 'HISTORICAL OVERVIEW • 1918–1945',
    overviewTag: 'FOUR FOCUS POINTS',
    overviewParas: [
      'Trace twenty-seven dramatic years from Germany’s 1918 defeat and the fragile Weimar Republic through Versailles, hyperinflation, Stresemann’s recovery, and the Great Depression.',
      'Investigate how Hitler consolidated total dictatorship by 1934, how terror, propaganda, and antisemitic persecution escalated to the Holocaust, and how ordinary lives ended amid Total War collapse in May 1945.',
    ],
    runningTitle: 'GERMANY, 1918–45',
    runningFooterLeft: 'Germany, 1918–45 (CIE 0470/0977 Depth Study B)',
    quizCardTitles: [
      'F1: WEIMAR BIRTH & CRISES (1918–23)',
      'F1–2: STRESEMANN & EARLY NSDAP',
      'F2: DEPRESSION & DICTATORSHIP',
      'F3: POLICE STATE & PERSECUTION',
      'F3–4: RESISTANCE & YOUTH',
      'F4: WOMEN, WORKERS & WWII',
    ],
    milestones: [
      { date: 'Nov 1918', title: 'Kiel Mutiny, Abdication & Armistice', desc: 'Sailors revolt, Kaiser Wilhelm II flees, and Ebert signs the Armistice amid the false stab-in-the-back myth.' },
      { date: 'Jun–Aug 1919', title: 'Versailles Diktat & Weimar Constitution', desc: 'Germany accepts Article 231 War Guilt and £6.6bn reparations alongside universal suffrage, proportional voting, and Article 48.' },
      { date: '1919–1920', title: 'Spartacist Uprising & Kapp Putsch', desc: 'Freikorps crush left-wing revolt in 1919; Berlin workers defeat Kapp’s right-wing coup while assassinations shake Weimar.' },
      { date: 'Jan–Nov 1923', title: 'Ruhr Occupation & Hyperinflation', desc: 'Franco-Belgian troops seize the Ruhr; passive resistance and endless money-printing send bread to 200 billion marks.' },
      { date: '1923–1926', title: 'Rentenmark, Dawes Plan & Locarno', desc: 'Stresemann stabilises currency, wins 800m gold marks in US loans, signs Locarno, and enters the League in 1926.' },
      { date: '1928–1929', title: 'Kellogg-Briand, Young Plan & Crash', desc: 'Golden Twenties culture shines, yet Stresemann warns of short-term US loans weeks before Wall Street crashes.' },
      { date: '1920–1924', title: '25-Point Programme, Putsch & Mein Kampf', desc: 'Hitler builds the NSDAP and SA; after the failed 1923 Munich Putsch, he writes Mein Kampf inside Landsberg Fortress.' },
      { date: '1925–1928', title: 'Lean Years, Bamberg & Low 1928 Vote', desc: 'SS created, regional Gaue spread, and leadership locked at Bamberg—yet prosperity holds Nazis to 2.6% in 1928.' },
      { date: '1930–1932', title: 'Depression, Propaganda & Red Fear', desc: 'Six million jobless, Goebbels’s rallies, SA brawls, and communist fear lift Nazi seats to 230 in July 1932.' },
      { date: 'Jan–Mar 1933', title: 'Chancellor, Reichstag Fire & Enabling Act', desc: 'Von Papen’s intrigue puts Hitler in office; emergency decree and 444–94 Enabling Act kill Weimar democracy.' },
      { date: 'Jun–Aug 1934', title: 'Long Knives & Führer Oath', desc: 'SS purges Ernst Röhm and SA rivals; Hindenburg dies and every soldier swears personal loyalty to Hitler.' },
      { date: '1933–1937', title: 'SS, Gestapo, Camps & Churches', desc: 'Himmler, informers, Dachau, and Freisler’s People’s Court enforce fear amid Concordat friction and Confessional protest.' },
      { date: '1933–1938', title: 'Goebbels, Nuremberg Laws & Kristallnacht', desc: 'Book burnings and radios spread hate; 1933 boycott and 1935 laws escalate to Kristallnacht synagogues burning.' },
      { date: '1941–1945', title: 'Wannsee Conference & the Holocaust', desc: 'Ghettos, Einsatzgruppen, and extermination camps like Auschwitz murder six million European Jews and millions more.' },
      { date: '1939–1944', title: 'Resistance, Youth, Women & Total War', desc: 'White Rose, Galen, and Stauffenberg defy terror while HJ, labour shortages, Speer, and forced labour power WWII.' },
      { date: 'May 1945', title: 'Hamburg, Dresden & Collapse', desc: 'Allied area bombing ruins cities; Hitler kills himself on 30 April and Germany surrenders unconditionally on 8 May.' },
    ],
    booklets: [
      { key: 'KT1', indices: [0, 1, 2, 3], period: '1918–1929', title: 'Weimar Republic & Early NSDAP', sub: 'Revolution, Versailles, Hyperinflation, Stresemann & Munich Putsch', hero: '/images/aqa_germany/l02_banner_berlin_revolution_1918.jpg', cap: 'Berlin crowds along Unter den Linden, winter 1918–1919 (Public Domain).', syn: 'Explore how war defeat, Versailles, and hyperinflation rocked Weimar before Stresemann’s recovery and Hitler’s early reorganisation.', accent: '#0f766e', dark: '#0f172a', soft: '#ccfbf1', tint: '#f0fdfa', sec: '#b45309', figIdx: [0, 1, 2, 3, 4, 16] },
      { key: 'KT2', indices: [4, 5, 6, 7], period: '1929–1945', title: 'Dictatorship, Terror & Persecution', sub: 'Depression, Enabling Act, Police State, Churches & the Holocaust', hero: '/images/aqa_germany/l08_banner_reichstag_fire_chamber_1933.jpg', cap: 'Gutted plenary chamber of the Reichstag, 28 February 1933 (Public Domain).', syn: 'Trace Hitler’s path from the 1929 Crash to total dictatorship, SS/Gestapo terror, church friction, Kristallnacht, and the Final Solution.', accent: '#991b1b', dark: '#0f172a', soft: '#fee2e2', tint: '#fef2f2', sec: '#0f766e', figIdx: [5, 6, 7, 8, 9, 10] },
      { key: 'KT3', indices: [8, 9, 10, 11], period: '1933–1945', title: 'Resistance, Daily Life & Total War', sub: 'Opposition, Hitler Youth, Women, Workers, Bombing & May 1945', hero: '/images/aqa_germany/l12_banner_august_landmesser_1936.jpg', cap: 'Hamburg dockyard workers saluting, 13 June 1936 (Public Domain).', syn: 'Investigate youth, moral, and military resistance, Hitler Youth and schools, living standards, and Total War collapse in May 1945.', accent: '#1e3a8a', dark: '#0f172a', soft: '#dbeafe', tint: '#eff6ff', sec: '#b45309', figIdx: [11, 12, 13, 14, 15, 17] },
    ],
  },
  cie_russia: {
    specFile: 'cie_0470_russia.json',
    accent: '#b91c1c',
    accentDark: '#1e1b4b',
    gold: '#b45309',
    coverGrad: 'linear-gradient(160deg, #1e1b4b 0%, #312e81 52%, #7f1d1d 100%)',
    mastheadBadge: 'CAMBRIDGE IGCSE • 0470/0977 DEPTH STUDY C',
    coverPill: '1905 – 1941 • Cambridge IGCSE Depth Study C (2027–2029)',
    coverTitle: 'Russia, 1905–41',
    coverSub: 'Tsarist Autocracy • 1917 Revolutions • Bolshevik Survival • Stalin’s Terror & Plans',
    heroAlt: 'Peace demonstration in Petrograd, December 1917',
    heroCaption: 'Plate I: Peace demonstration in Petrograd, December 1917, marking the dramatic upheaval from Romanov autocracy to Soviet rule (Public Domain).',
    overviewBadge: 'HISTORICAL OVERVIEW • 1905–1941',
    overviewTag: 'FOUR FOCUS POINTS',
    overviewParas: [
      'Trace thirty-six turbulent years from Nicholas II’s autocracy, the 1905 Revolution, and Stolypin’s reforms through the catastrophic First World War and the double revolutions of 1917.',
      'Investigate how Lenin’s Bolsheviks survived Civil War and Kronstadt via the NEP, how Stalin defeated every rival to unleash the Great Purges and Gulags, and how collectivisation and Five-Year Plans remade everyday life by 1941.',
    ],
    runningTitle: 'RUSSIA, 1905–41',
    runningFooterLeft: 'Russia, 1905–41 (CIE 0470/0977 Depth Study C)',
    quizCardTitles: [
      'F1: TSARIST RULE & 1905 (1905–14)',
      'F1–2: 1917 REVOLUTIONS',
      'F2: CIVIL WAR, KRONSTADT & NEP',
      'F3: STALIN’S RISE & PURGES',
      'F3–4: CULT & COLLECTIVISATION',
      'F4: PLANS & DAILY LIFE (1928–41)',
    ],
    milestones: [
      { date: 'Jan 1905', title: 'Bloody Sunday Massacre', desc: 'Troops shot peaceful marchers led by Father Gapon, shattering trust in Nicholas II as the “Little Father”.' },
      { date: 'Oct 1905', title: 'October Manifesto & St Petersburg Soviet', desc: 'General strike forced Nicholas II to promise civil liberties and an elected State Duma, splitting moderate Liberals.' },
      { date: 'Apr 1906', title: 'Fundamental Laws & Four Dumas', desc: 'Nicholas reclaimed supreme autocratic power while Stolypin’s 1907 voting rules tilted Dumas toward nobles.' },
      { date: '1906–1912', title: 'Stolypin’s Reforms & Lena Massacre', desc: 'Over 1,100 hanged and private kulak farms pushed until Stolypin’s 1911 murder and 1912 Siberian shootings.' },
      { date: '1914–1916', title: 'WWI Defeats & Rasputin Scandal', desc: 'Shell shortages, inflation, and Nicholas at the front let Alexandra and Rasputin discredit Romanov rule.' },
      { date: 'Mar 1917', title: 'March Revolution & Abdication', desc: 'Women’s Day strikes and the Petrograd garrison mutiny ended 300 years of Romanovs on 15 March.' },
      { date: 'Apr–Aug 1917', title: 'April Theses, July Days & Kornilov', desc: 'Dual Power weakened Kerensky; Lenin promised Peace, Bread, Land before Kornilov armed Bolshevik Red Guards.' },
      { date: 'Nov 1917', title: 'Bolshevik Seizure & Early Decrees', desc: 'Trotsky’s MRC captured Petrograd; Sovnarkom issued land and peace decrees alongside the Cheka secret police.' },
      { date: 'Jan–Mar 1918', title: 'Assembly Closed & Brest-Litovsk', desc: 'Armed sailors shut down the SR-majority Constituent Assembly; harsh peace ceded Ukraine, Poland, and Baltics.' },
      { date: '1918–1921', title: 'Civil War, War Communism & Kronstadt', desc: 'Red Army and Red Terror defeated Whites; famine killed 5m before Kronstadt forced the 1921 NEP compromise.' },
      { date: 'Dec 1922', title: 'USSR Founded & Lenin’s Testament', desc: 'Soviet republics united under Moscow; Lenin’s dying warning failed to remove General Secretary Stalin.' },
      { date: '1924–1929', title: 'Stalin Triumphs Over All Rivals', desc: 'Socialism in One Country and patronage defeated Trotsky, Zinoviev, Kamenev, and Bukharin.' },
      { date: '1929–1933', title: 'Collectivisation & Holodomor Famine', desc: 'Dekulakisation and lost livestock brought catastrophic famine killing millions across Ukraine and Kazakhstan.' },
      { date: '1928–1940', title: 'Five-Year Plans & Magnitogorsk', desc: 'Gosplan multiplied coal, steel, and oil via giant dams and Belomor forced labour—with shoddy goods.' },
      { date: '1934–1938', title: 'Kirov, Show Trials & Great Purges', desc: 'Old Bolsheviks, 35k army officers, and 700k+ citizens fell to Yezhov’s NKVD quotas and Arctic Gulags.' },
      { date: '1936–1941', title: '1936 Constitution & Totalitarian Life', desc: 'Paper rights masked dictatorship alongside Moscow Metro pride, Great Retreat, and 1937 Korean deportations.' },
    ],
    booklets: [
      { key: 'KT1', indices: [0, 1, 2, 3], period: '1905–1917', title: 'Tsarist Collapse & 1917 Upheaval', sub: 'Autocracy, 1905, Stolypin, WWI, March Revolution & Dual Power', hero: '/images/russia_soviet_union/cover_kt1_1917_revolution.jpg', cap: 'Revolutionary crowds outside the Petrograd Arsenal, 1917 (Public Domain).', syn: 'Examine why Romanov rule cracked in 1905, survived briefly under Stolypin, fell in March 1917, and gave way to Dual Power.', accent: '#1e3a8a', dark: '#0f172a', soft: '#dbeafe', tint: '#eff6ff', sec: '#b91c1c', figIdx: [0, 1, 2, 3, 4, 5] },
      { key: 'KT2', indices: [4, 5, 6, 7], period: '1917–1939', title: 'Bolsheviks, Civil War & Stalin’s Terror', sub: 'November 1917, Brest-Litovsk, NEP, Succession & Great Purges', hero: '/images/russia_soviet_union/cover_kt2_bolsheviks_1917_24.jpg', cap: 'Red Army parade in Kharkiv, 1920 (Public Domain).', syn: 'Trace the Bolshevik seizure, Civil War victory, Kronstadt and NEP retreat, Stalin’s rise, Show Trials, NKVD terror, and Gulags.', accent: '#b91c1c', dark: '#0f172a', soft: '#fee2e2', tint: '#fef2f2', sec: '#1e3a8a', figIdx: [4, 5, 6, 8, 9, 10] },
      { key: 'KT3', indices: [8, 9, 10, 11], period: '1928–1941', title: 'Cult, Economy & Life Under Stalin', sub: 'Propaganda, 1936 Constitution, Holodomor, Plans & Daily Life', hero: '/images/russia_soviet_union/cover_kt4_economy_society.jpg', cap: 'Water turbine construction at Dnieproges dam, 1932 (Public Domain).', syn: 'Assess Socialist Realism, youth control, devastating collectivisation and famine, Five-Year Plan giants, women, and minorities.', accent: '#7f1d1d', dark: '#0f172a', soft: '#fee2e2', tint: '#fef2f2', sec: '#b45309', figIdx: [7, 8, 12, 13, 14, 15] },
    ],
  },
  cie_usa: {
    specFile: 'cie_0470_usa.json',
    accent: '#1e3a8a',
    accentDark: '#0f172a',
    gold: '#b45309',
    coverGrad: 'linear-gradient(160deg, #0f172a 0%, #1e3a8a 54%, #92400e 100%)',
    mastheadBadge: 'CAMBRIDGE IGCSE • 0470/0977 DEPTH STUDY D',
    coverPill: '1919 – 1941 • Cambridge IGCSE Depth Study D (2027–2029)',
    coverTitle: 'The United States, 1919–41',
    coverSub: '1920s Boom & Inequality • Roaring Twenties & Intolerance • Crash & Depression • New Deal',
    heroAlt: 'Henry Ford moving assembly line at Highland Park, Michigan',
    heroCaption: 'Plate I: Henry Ford’s moving assembly line at Highland Park, Michigan—symbol of booming 1920s mass production before crash and reform (Public Domain).',
    overviewBadge: 'HISTORICAL OVERVIEW • 1919–1941',
    overviewTag: 'FOUR FOCUS POINTS',
    overviewParas: [
      'Explore twenty-two dramatic years from the Roaring Twenties boom, Henry Ford’s moving assembly line, jazz, and Prohibition through fierce intolerance, quotas, and the revived Ku Klux Klan.',
      'Investigate how the 1929 Wall Street Crash and Dust Bowl devastated ordinary families, why Hoover fell to FDR’s 1932 landslide, and how far Roosevelt’s First and Second New Deals succeeded before 1941 war orders.',
    ],
    runningTitle: 'THE USA, 1919–41',
    runningFooterLeft: 'The United States, 1919–41 (CIE 0470/0977 Depth Study D)',
    quizCardTitles: [
      'F1: BOOM & MASS PRODUCTION',
      'F1–2: INEQUALITY & CULTURE',
      'F2: PROHIBITION & INTOLERANCE',
      'F3: CRASH & DEPRESSION (1929–33)',
      'F3–4: HOOVER & FIRST NEW DEAL',
      'F4: 2ND NEW DEAL & LEGACY',
    ],
    milestones: [
      { date: '1919–1920', title: 'Red Scare, Palmer Raids & Women’s Vote', desc: 'Postwar strikes spark deportation sweeps while the Nineteenth Amendment grants women voting rights in 1920.' },
      { date: '1920–1922', title: 'Volstead Act & Fordney-McCumber Tariff', desc: 'Prohibition begins in January 1920; Republicans cut taxes and raise import tariffs to shield big US firms.' },
      { date: '1921–1924', title: 'Immigration Quotas & Klan Peak', desc: '1890-based quota laws curb southern and eastern Europeans; revived KKK climbs past four million members.' },
      { date: '1923–1927', title: 'Model T Boom, Credit & Monkey Trial', desc: '15 million Model Ts sold, hire purchase surges, and the 1925 Scopes Trial pits religion against Darwin.' },
      { date: '1927–1929', title: 'Talkies, Sacco-Vanzetti & Capone', desc: 'The Jazz Singer opens cinema talkies while Sacco-Vanzetti are executed and St Valentine’s Day shocks Chicago.' },
      { date: 'Oct 1929', title: 'Black Thursday & Black Tuesday', desc: 'Overproduction and margin speculation snap, dumping 16 million shares and erasing $30bn in weeks.' },
      { date: '1929–1932', title: 'Bank Collapses & 12 Million Idle', desc: 'Over 5,000 banks shut without deposit insurance, filling freezing breadlines and scrap-wood Hoovervilles.' },
      { date: '1930–1932', title: 'Smoot-Hawley Tariff & RFC Loans', desc: 'Record duties shrink world trade; Hoover’s late $2bn RFC and Hoover Dam fail to soothe angry voters.' },
      { date: 'Jul–Nov 1932', title: 'Bonus Army Crackdown & FDR Win', desc: 'MacArthur burns Anacostia veteran tents; Franklin Roosevelt sweeps 42 of 48 states promising a New Deal.' },
      { date: 'Mar–Jun 1933', title: 'Hundred Days & Emergency Banking Act', desc: 'Four-day Bank Holiday and plain-English fireside chats draw over $1bn straight back into sound banks.' },
      { date: '1933–1934', title: 'CCC, AAA, NRA, PWA & TVA Dams', desc: 'Alphabet Agencies employ young men, lift farm prices, launch Blue Eagle codes, and tame Tennessee floods.' },
      { date: '1934–1935', title: 'Indian New Deal & Populist Critics', desc: 'John Collier ends forced land allotment while Huey Long and Father Coughlin pressure FDR further left.' },
      { date: 'May–Aug 1935', title: 'Schechter, WPA, Wagner & Social Security', desc: 'Court kills the NRA; FDR counters with WPA jobs, union rights, and America’s first federal pensions.' },
      { date: '1936–1937', title: 'Flint Strike, Landslide & Court-Packing', desc: 'FDR takes 46 states; sit-down strikes win GM recognition, though court-packing stalls Congress.' },
      { date: '1937–1939', title: '1937 Recession & Slow Farm Recovery', desc: 'Premature budget cuts throw two million back out of work, leaving nine million still idle in 1939.' },
      { date: '1941', title: 'Lend-Lease & Pearl Harbor Mobilisation', desc: 'Allied war orders and December 1941 entry finally wipe out unemployment and end the Great Depression.' },
    ],
    booklets: [
      { key: 'KT1', indices: [0, 1, 2, 3], period: '1919–1929', title: 'Boom, Mass Production & Roaring Culture', sub: 'Laissez-Faire, Model T, Who Missed Out & Jazz Age Society', hero: '/images/aqa_america_opportunity/l01_banner_ford_assembly_line.jpg', cap: 'Henry Ford’s Highland Park moving assembly line (Public Domain).', syn: 'Examine how tariffs, tax cuts, credit, and Ford’s assembly line drove boom alongside struggling farms, coal towns, and changing women’s roles.', accent: '#0f766e', dark: '#0f172a', soft: '#ccfbf1', tint: '#f0fdfa', sec: '#b45309', figIdx: [0, 1, 4, 5] },
      { key: 'KT2', indices: [4, 5, 6, 7], period: '1919–1936', title: 'Prohibition, Intolerance & the Crash', sub: 'Capone, KKK, Quotas, Black Tuesday & the Dust Bowl', hero: '/images/aqa_america_opportunity/l05_banner_wall_street_crash_1929.jpg', cap: 'Crowds outside the New York Stock Exchange, October 1929 (Public Domain).', syn: 'Trace Prohibition gangsters, nativist intolerance, the October 1929 Wall Street Crash, bank collapses, Hoovervilles, and Okie migration.', accent: '#991b1b', dark: '#0f172a', soft: '#fee2e2', tint: '#fef2f2', sec: '#1e3a8a', figIdx: [2, 3, 4, 5, 9] },
      { key: 'KT3', indices: [8, 9, 10, 11], period: '1932–1941', title: 'Hoover, FDR & the New Deal Legacy', sub: 'Bonus Army, Hundred Days, Second New Deal, Court Clash & Lend-Lease', hero: '/images/aqa_america_opportunity/l06_banner_fdr_inauguration_1933.jpg', cap: 'Franklin D. Roosevelt’s inauguration, 4 March 1933 (Public Domain).', syn: 'Assess Hoover’s defeat, Alphabet Agencies, Social Security, Supreme Court clashes, social groups, and 1941 wartime recovery.', accent: '#1e3a8a', dark: '#0f172a', soft: '#dbeafe', tint: '#eff6ff', sec: '#b45309', figIdx: [5, 6, 7, 8, 9, 10] },
    ],
  },
  cie_ww1: {
    specFile: 'cie_0470_ww1.json',
    accent: '#7f1d1d',
    accentDark: '#0f172a',
    gold: '#b45309',
    coverGrad: 'linear-gradient(160deg, #0f172a 0%, #334155 54%, #7f1d1d 100%)',
    mastheadBadge: 'CAMBRIDGE IGCSE • 0470/0977 DEPTH STUDY A',
    coverPill: '1914 – 1918 • Cambridge IGCSE Depth Study A (2027–2029)',
    coverTitle: 'The First World War, 1914–18',
    coverSub: 'Western Front Stalemate • Global & Naval War • Home Fronts • 1918 Armistice',
    heroAlt: 'British infantry resting along a trench road near Ginchy during the Battle of the Somme, September 1916',
    heroCaption: 'Plate I: British infantry resting beside a trench road near Ginchy on the Somme, September 1916 (Public Domain).',
    overviewBadge: 'HISTORICAL OVERVIEW • 1914–1918',
    overviewTag: 'FOUR FOCUS POINTS',
    overviewParas: [
      'Explore how Germany’s six-week Schlieffen Plan collapsed on the Marne in 1914, locking Europe into mud, poison gas, and devastating battles of attrition at Verdun, the Somme, and Passchendaele.',
      'Follow the global war across Russia, Gallipoli, the Middle East, colonies, oceans, and strained British and German home fronts before US entry, the Hundred Days, and the 11 November 1918 Armistice.',
    ],
    runningTitle: 'FIRST WORLD WAR, 1914–18',
    runningFooterLeft: 'The First World War, 1914–18 (CIE 0470/0977 Depth Study A)',
    quizCardTitles: [
      'F1: SCHLIEFFEN & TRENCHES',
      'F1–2: ATTRITION & EAST',
      'F2: GLOBAL WAR & SEA',
      'F3: BRITISH HOME FRONT',
      'F3: GERMANY & PROPAGANDA',
      'F4: 1917–1918 ENDGAME',
    ],
    milestones: [
      { date: 'Aug 1914', title: 'Schlieffen Plan, Liège & Mons', desc: 'Belgian defiance and rapid BEF rifle fire delay Germany’s timetable across Belgium.' },
      { date: 'Aug–Sep 1914', title: 'Tannenberg & Masurian Lakes', desc: 'Fast Russian attack disrupts Berlin, yet Hindenburg and Ludendorff smash two Russian armies.' },
      { date: 'Sep–Nov 1914', title: 'Battle of the Marne & Race to the Sea', desc: 'Allies halt Germany outside Paris; trench stalemate locks from Switzerland to the North Sea.' },
      { date: 'Apr–May 1915', title: 'Gas at Ypres, Anzac Cove & Lusitania', desc: 'Poison gas shocks trenches, Gallipoli landings stall below cliffs, and U-20 kills 1,198.' },
      { date: 'Jan 1916', title: 'Conscription & Gallipoli Evacuation', desc: 'Britain passes Military Service Act; Allied troops withdraw cleanly from Gallipoli.' },
      { date: 'Feb–Dec 1916', title: 'Verdun: Bleeding France White', desc: 'Falkenhayn’s attrition trap costs over 700,000 combined casualties along the Sacred Way.' },
      { date: '31 May 1916', title: 'Battle of Jutland', desc: 'Tactical draw leaves Germany’s fleet trapped in port and Britain’s blockade unbroken.' },
      { date: 'Jul–Nov 1916', title: 'Battle of the Somme', desc: '57,470 British casualties on 1 July; tanks debut and creeping barrages evolve over 1m+ losses.' },
      { date: '1916–1917', title: 'Turnip Winter & Arab Revolt', desc: 'Potato blight and blockade starve Germany; T. E. Lawrence aids raids on Ottoman rails.' },
      { date: 'Feb–Apr 1917', title: 'U-Boats, Zimmermann & US Entry', desc: 'Unrestricted warfare and Mexico telegram push Woodrow Wilson to declare war on 6 April.' },
      { date: 'May–Nov 1917', title: 'Convoys & Passchendaele', desc: 'Escorted convoys crush U-boat losses while flooded mud stalls Third Ypres.' },
      { date: 'Mar–Nov 1917', title: 'Two Russian Revolutions', desc: 'Bread riots topple Tsar Nicholas II; Lenin’s Bolsheviks seize power promising immediate peace.' },
      { date: '3 Mar 1918', title: 'Treaty of Brest-Litovsk', desc: 'Russia exits war surrendering Ukraine and coal, freeing 1m German troops west.' },
      { date: 'Mar–Jul 1918', title: 'Spring Offensive & Second Marne', desc: 'Ludendorff drives forty miles deep before exhaustion and fresh US troops halt him.' },
      { date: 'Aug–Sep 1918', title: 'Amiens & Hindenburg Line', desc: 'Combined tanks, planes, and pinpoint guns shatter German lines amid mass surrenders.' },
      { date: 'Nov 1918', title: 'Kiel Mutiny, Abdication & Armistice', desc: 'Allies quit, sailors spark revolution, Kaiser flees, and guns fall silent 11 a.m., 11 Nov.' },
    ],
    booklets: [
      { key: 'KT1', indices: [0, 1, 2, 3], period: '1914–1918', title: 'Western Front & Eastern Collapse', sub: 'Schlieffen Plan, Trenches, Verdun, Somme, Passchendaele & Brest-Litovsk', hero: '/images/aqa_conflict_ww1/l07_banner_somme_ginchy_1916.jpg', cap: 'British troops near Ginchy during the Battle of the Somme, 1916 (Public Domain).', syn: 'Trace how quick-victory plans froze into mud, attrition, and massive losses alongside Russia’s Eastern Front collapse.', accent: '#7f1d1d', dark: '#0f172a', soft: '#fee2e2', tint: '#fef2f2', sec: '#b45309', figIdx: [0, 1, 6, 7] },
      { key: 'KT2', indices: [4, 5, 6, 7], period: '1914–1918', title: 'Global War, Sea & Home Fronts', sub: 'Gallipoli, Imperial Troops, Jutland, Convoys, DORA & Turnip Winter', hero: '/images/aqa_conflict_ww1/l08_banner_anzac_cove_1915.jpg', cap: 'ANZAC troops landing at Anzac Cove, Gallipoli, 1915 (Public Domain).', syn: 'Examine global campaigns, colonial contributions, naval blockades, British women’s war work, and Germany’s Turnip Winter.', accent: '#0f766e', dark: '#0f172a', soft: '#ccfbf1', tint: '#f0fdfa', sec: '#b45309', figIdx: [0, 2, 3, 5] },
      { key: 'KT3', indices: [8, 9, 10, 11], period: '1914–1918', title: 'Propaganda, US Entry & Armistice', sub: 'Censorship, COs, Zimmermann Telegram, Hundred Days & 11 Nov 1918', hero: '/images/aqa_conflict_ww1/l12_b5_compiegne_armistice_1918.jpg', cap: 'Marshal Foch outside the Compiègne carriage, 11 November 1918 (Public Domain).', syn: 'Assess propaganda, dissent, US arrival, combined-arms breakthrough, Kiel Mutiny, and the 11 November 1918 Armistice.', accent: '#1e3a8a', dark: '#0f172a', soft: '#dbeafe', tint: '#eff6ff', sec: '#7f1d1d', figIdx: [4, 8, 9, 10, 11] },
    ],
  },
};

if (!UNIT_ID || !CONFIGS[UNIT_ID]) {
  console.error('Usage: node scripts/render_cie_depth_28page_textbook.cjs <unit_id>');
  process.exit(1);
}
const CFG = CONFIGS[UNIT_ID];

function loadCiePatchedCompileUnit() {
  const cmtPath = path.join(__dirname, 'compile_master_textbook.cjs');
  const src = fs.readFileSync(cmtPath, 'utf8').replace(
    'HistoryStep · Independent Publication for Pearson Edexcel GCSE (Not Endorsed by Pearson)',
    'HistoryStep · Independent Publication for Cambridge IGCSE 0470/0977 (Not Endorsed by Cambridge)',
  );
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', '__dirname', '__filename', src);
  fn(require, mod, mod.exports, __dirname, cmtPath);
  return mod.exports.compileUnit;
}
const compileUnit = loadCiePatchedCompileUnit();

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function getBase64Image(relPath) {
  if (!relPath) return '';
  const cand = path.join(ROOT_DIR, 'public', relPath.replace(/^\//, ''));
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    const ext = path.extname(cand).toLowerCase();
    return `data:${ext === '.png' ? 'image/png' : 'image/jpeg'};base64,` + fs.readFileSync(cand).toString('base64');
  }
  return '';
}
function cleanProse(text) {
  return String(text || '')
    .replace(/<span\s+class=["'](?:para-ref|para-pill|archival-meta-tag)["']>[^<]*<\/span>\s*/gi, '')
    .replace(/\[\d+\.\d+[A-Z]?\]\s*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
function extractParagraphs(rawHtml) {
  return String(rawHtml || '')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n')
    .replace(/<\/?p[^>]*>/gi, '')
    .split(/\n\s*\n|\n/)
    .map(cleanProse)
    .filter(Boolean);
}

function generateInsideFrontCover(unitData) {
  const specData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'specifications', CFG.specFile), 'utf8'));
  const secCount = specData.sections.length;
  const perSec = Math.floor(unitData.lessons.length / secCount);
  let html = '';
  for (let sIdx = 0; sIdx < secCount; sIdx++) {
    const sec = specData.sections[sIdx];
    const slice = unitData.lessons.slice(sIdx * perSec, sIdx * perSec + perSec);
    const rowsHtml = slice.map((l, idx) => {
      const globalIdx = sIdx * perSec + idx;
      const startP = globalIdx * 2 + 4;
      const topObj = sec.topics[idx];
      const specPoint = topObj ? topObj.points.join(' • ') : l.specification_anchor;
      return `
        <div class="inside-spec-row">
          <div class="isr-header">
            <div class="isr-left">
              <span class="isr-code">${esc(l.prefix)}</span>
              <span class="isr-question">${esc(l.title.replace(/^KT\s*\d+\.\d+:\s*/, ''))}</span>
            </div>
            <span class="isr-pages">Spread ${globalIdx + 1} &bull; pp. ${startP}–${startP + 1}</span>
          </div>
          <p class="isr-blurb">${esc(specPoint)}</p>
        </div>`;
    }).join('');
    html += `
      <div class="inside-kt-group">
        <div class="inside-kt-header">
          <span class="ikt-badge">F${sIdx + 1}</span>
          <span class="ikt-title">${esc(sec.title.replace(/^Focus\s*\d+:\s*/i, '').toUpperCase())}</span>
        </div>
        <div class="inside-kt-rows">${rowsHtml}</div>
      </div>`;
  }
  return html;
}

function extractTemplateParts() {
  const awSrc = fs.readFileSync(path.join(__dirname, 'render_american_west_28page_master_textbook.cjs'), 'utf8');
  const styleMatch = awSrc.match(/<style>[\s\S]*?<\/style>/);
  const scriptMatch = awSrc.match(/<script>[\s\S]*?<\/script>/);
  if (!styleMatch || !scriptMatch) throw new Error('Could not extract CSS/JS from 28p master textbook template');
  const themedStyle = styleMatch[0].replace('</style>', `
    :root { --accent-primary: ${CFG.accent}; --accent-dark: ${CFG.accentDark}; --accent-gold: ${CFG.gold}; }
    .front-cover { background: ${CFG.coverGrad} !important; }
    .cover-spec-pill { background: ${CFG.gold} !important; color: #fff !important; }
    .inside-kt-header, .spine-header-strip, .quiz-top-masthead { border-color: ${CFG.accent} !important; }
    .ikt-badge, .qtm-badge, .shs-badge, .isr-code, .block-ref, .eq-badge, .anchor-badge { background: ${CFG.accent} !important; color: #fff !important; border-radius: 3px; }
    .spine-dot { background: ${CFG.gold} !important; border-color: ${CFG.accent} !important; }
    .spine-date { background: #0f172a !important; color: #fbbf24 !important; }
    .isr-code { padding: 1.5px 6px !important; font-weight: 800 !important; flex-shrink: 0; }
    .ikt-badge { padding: 2px 7px !important; font-weight: 800 !important; flex-shrink: 0; }
    .isr-header { gap: 8px !important; }
    .isr-left { min-width: 0 !important; flex: 1 !important; }
    .isr-pages, .cover-synopsis-badge, .cover-synopsis-tag, .quiz-card-title, .quiz-card-range, .page-running-header span { white-space: nowrap !important; }
    .block-header, .block-header *, .sec-head, .sec-head *, .block-title { text-align: left !important; }
    .masthead-title, .masthead-badge, .cover-spec-pill, .cover-hero-caption, .cover-synopsis-badge, .cover-synopsis-tag { font-size: 7.6pt !important; }
    .cover-footer { display: flex !important; justify-content: space-between !important; align-items: center !important; gap: 18px !important; font-size: 7.5pt !important; white-space: nowrap !important; width: 100% !important; box-sizing: border-box !important; }
    .cover-hero-caption { padding: 2.5px 7px !important; line-height: 1.2 !important; }
    .cover-synopsis-body p { font-size: 9.0pt !important; line-height: 1.32 !important; }
    .qtm-title-group p, .qtm-badge, .quiz-instructions-banner, .quiz-card-title, .quiz-card-range, .quiz-q-item { font-size: 7.5pt !important; }
    .quiz-instructions-banner { padding: 1.5mm 3mm !important; line-height: 1.24 !important; margin-bottom: 1.6mm !important; }
    .quiz-grid { gap: 2.2mm 10px !important; }
    .quiz-card { padding: 1.8mm 2.8mm !important; }
    .quiz-card-head { margin-bottom: 1mm !important; padding-bottom: 0.6mm !important; }
    .quiz-q-item { line-height: 1.14 !important; }
    .quiz-page .page-running-header span, .quiz-page .page-running-footer span { font-size: 7.5pt !important; }
    .inside-directory-container { flex: 1 !important; min-height: 0 !important; display: flex !important; flex-direction: column !important; justify-content: space-between !important; gap: 3px !important; }
    .inside-spec-row { padding: 3px 7px !important; }
    .inside-kt-group { margin-bottom: 3px !important; flex: 1 !important; display: flex !important; flex-direction: column !important; justify-content: space-between !important; }
    .isr-blurb { font-size: 7.7pt !important; line-height: 1.25 !important; }
    .spine-timeline-list { position: relative !important; flex: 1 !important; display: flex !important; flex-direction: column !important; gap: 4.5px !important; justify-content: space-between !important; padding-left: 14px !important; }
    .spine-timeline-list::before { content: ''; position: absolute; left: 4.5px; top: 8px; bottom: 8px; width: 2px; background: ${CFG.accent}; border-radius: 2px; }
    .spine-item { position: relative !important; flex: 1 !important; display: flex !important; align-items: stretch !important; }
    .spine-dot { position: absolute !important; left: -13.5px !important; top: 50% !important; transform: translateY(-50%) !important; width: 8px !important; height: 8px !important; border-radius: 50% !important; border: 2px solid ${CFG.accent} !important; background: ${CFG.gold} !important; z-index: 2 !important; }
    .spine-card { flex: 1 !important; display: flex !important; flex-direction: column !important; justify-content: center !important; padding: 3.5px 10px !important; }
    .spine-card-head { display: flex !important; align-items: baseline !important; gap: 7px !important; flex-wrap: nowrap !important; }
    .spine-date { margin-right: 0 !important; flex-shrink: 0 !important; padding: 1px 6px !important; border-radius: 3px !important; }
    .spine-title { font-size: 8.6pt !important; }
    .spine-desc { font-size: 7.8pt !important; line-height: 1.28 !important; }
    .spread-stage-q { break-inside: avoid; break-before: avoid; background: #f8fafc; border-left: 2.5px solid ${CFG.accent}; padding: 3px 6.5px; margin: 4px 0 0 0; border-radius: 0 3px 3px 0; display: flex; align-items: baseline; gap: 5px; line-height: 1.24; }
    .spread-stage-q .sq-kicker { font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; letter-spacing: 0.05em; text-transform: uppercase; color: ${CFG.accent}; background: #e2e8f0; padding: 1px 4px; border-radius: 2px; flex-shrink: 0; }
    .spread-stage-q .sq-text { font-family: 'Inter', sans-serif; font-size: 7.7pt; font-weight: 700; color: #0f172a; line-height: 1.24; text-align: left; }
    </style>`);
  const tunedScript = scriptMatch[0]
    .replace('let fs = 6.5;\n      let pad = 3.5;\n      let gap = 4.0;', 'let fs = 7.7;\n      let pad = 2.6;\n      let gap = 3.5;')
    .replace("qs.forEach(q => { q.style.fontSize = (f - 0.65).toFixed(2) + 'pt'; });", "qs.forEach(q => { q.style.fontSize = Math.max(7.5, f - 0.2).toFixed(2) + 'pt'; });")
    .replace('&& fs > 5.0)', '&& fs > 7.5)')
    .replace('let fs = 8.8;\n      while (page.scrollHeight > page.clientHeight && fs > 6.0)', 'let fs = 9.0;\n      while (page.scrollHeight > page.clientHeight && fs > 8.95)')
    .replace("'p, h2, h3, h4, .block-header, .sec-head, .block-hdr, li'", "'p, h2, h3, h4, .block-header, .sec-head, .block-hdr, .spread-stage-q, li'");
  return { styleBlock: themedStyle, scriptBlock: tunedScript };
}

function buildHtml(unitData) {
  const { styleBlock, scriptBlock } = extractTemplateParts();
  const coverImgData = getBase64Image(unitData.cover_image);

  const coverTocHtml = unitData.lessons.map((l, idx) => {
    const startP = idx * 2 + 4;
    const cleanT = l.title.replace(/^KT\s*\d+\.\d+:\s*/, '').replace(/\s*\(\d{4}(?:[–-]\d{2,4})?\)\s*$/, '');
    const eq = String(l.enquiry || '').trim();
    return `
      <div class="aw-cov-enq-card" style="background: rgba(255,255,255,0.97); color: #0f172a; border-radius: 5px; border-left: 4px solid #f59e0b; padding: 6px 9px; box-shadow: 0 2px 6px rgba(0,0,0,0.22); display: flex; flex-direction: column; justify-content: center;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
          <div style="display:flex; align-items:flex-start; gap:5px; min-width:0; flex:1;">
            <span style="background:${CFG.accent}; color:#ffffff; font-family:var(--font-sans); font-size:7.6pt; font-weight:800; padding:1.5px 5px; border-radius:3px; letter-spacing:0.3px; white-space:nowrap; flex-shrink:0; margin-top:1px;">${esc(l.prefix)}</span>
            <span class="aw-cov-enq-title" style="font-family:var(--font-sans); font-size:9.1pt; font-weight:800; color:#0f172a; line-height:1.18;">${esc(cleanT)}</span>
          </div>
          <span style="font-family:var(--font-sans); font-size:8.0pt; font-weight:800; color:${CFG.accent}; white-space:nowrap; flex-shrink:0; margin-top:1px;">pp. ${startP}&ndash;${startP + 1}</span>
        </div>
        <div class="aw-cov-enq-q" style="font-family:var(--font-body); font-style:italic; font-size:8.2pt; color:#334155; line-height:1.22; margin-top:3px;">${esc(eq)}</div>
      </div>`;
  }).join('');

  const milestoneItemsHtml = CFG.milestones.map((m) => `
    <div class="spine-item">
      <div class="spine-dot"></div>
      <div class="spine-card">
        <div class="spine-card-head"><span class="spine-date">${esc(m.date)}</span><span class="spine-title">${esc(m.title)}</span></div>
        <p class="spine-desc">${esc(m.desc)}</p>
      </div>
    </div>`).join('');

  const spreadsHtml = unitData.lessons.map((l, idx) => {
    const versoP = idx * 2 + 4;
    const rectoP = versoP + 1;
    const versoBlocks = l.narrative_blocks.slice(0, 2);
    const rectoBlocks = l.narrative_blocks.slice(2, 5);
    const cleanT = l.title.replace(/^KT\s*\d+\.\d+:\s*/, '');
    const wbStages = Array.isArray(l.workbook_stages) ? l.workbook_stages : [];
    const cdStages = Array.isArray(l.causal_domino_spine?.stages) ? l.causal_domino_spine.stages : [];
    const renderBlock = (b, bIdx) => {
      const rawQ = (wbStages[bIdx] && wbStages[bIdx].question) || (cdStages[bIdx] && cdStages[bIdx].question) || b.question || '';
      const q = String(rawQ).replace(/<[^>]+>/g, ' ').replace(/^["'“\s]+|["'”\s]+$/g, '').trim();
      const qHtml = q ? `<div class="spread-stage-q spread-stage-q-bottom"><span class="sq-kicker">Check</span><span class="sq-text">${esc(q)}</span></div>` : '';
      return `
      <section class="narrative-block">
        <div class="block-header"><span class="block-ref">Stage ${b.stage_num || bIdx + 1}</span><span class="block-date">${esc(b.date)}</span><h2 class="block-title">${esc(b.title)}</h2></div>
        ${extractParagraphs(b.text).map((p) => `<p class="prose-p">${p}</p>`).join('\n')}
        ${qHtml}
      </section>`;
    };
    const rhFocus = l.key_topic.replace(/^Key\s*Topic\s*\d+:\s*/i, '').trim().toUpperCase();
    return `
      <div class="a4-page verso textbook-page spread-density-medium" data-page="${versoP}" id="page-${versoP}">
        <header class="page-running-header"><span class="rh-left">CIE 0470/0977 &bull; ${esc(rhFocus)}</span><span class="rh-right">${esc(l.prefix)} &bull; PART I</span></header>
        <div class="enquiry-title-banner">
          <div class="enquiry-meta-row"><span class="enquiry-badge">${esc(l.prefix)} &bull; ENQUIRY ${String(idx + 1).padStart(2, '0')} &bull; CIE 0470/0977</span><span class="enquiry-subtitle-tag">${esc(versoBlocks.map((b) => b.title).join(' • '))}</span></div>
          <h1 class="enquiry-main-title">${esc(cleanT)}</h1>
          <div class="enquiry-question-box"><span class="eq-badge">KEY ENQUIRY QUESTION</span><span class="eq-text">${esc(l.enquiry)}</span></div>
        </div>
        <div class="prose-body"><div class="prose-columns">${versoBlocks.map((b, i) => renderBlock(b, i)).join('\n')}</div></div>
        <footer class="page-running-footer"><span>HistoryStep &bull; ${esc(CFG.runningFooterLeft)} &bull; Enquiry ${String(idx + 1).padStart(2, '0')} Part I</span><span class="page-num">Page ${versoP} / 28</span></footer>
      </div>
      <div class="a4-page recto textbook-page spread-density-medium" data-page="${rectoP}" id="page-${rectoP}">
        <header class="page-running-header"><span class="rh-left">${esc(CFG.runningTitle)}</span><span class="rh-right">${esc(l.prefix)} &bull; PART II</span></header>
        <div class="recto-header-banner">
          <div class="recto-meta-row"><span class="recto-part-tag">${esc(l.prefix)} PART II: CONTINUED (STAGES 3&ndash;5)</span><span class="recto-subhead">${esc(rectoBlocks.map((b) => b.title).join(' • '))}</span></div>
          <div class="recto-anchor-box"><span class="anchor-badge">KEY IDEA</span><span class="anchor-text">${esc(l.narrative_blocks[4]?.desc || l.enquiry)}</span></div>
        </div>
        <div class="prose-body"><div class="prose-columns">${rectoBlocks.map((b, i) => renderBlock(b, i + 2)).join('\n')}</div></div>
        <footer class="page-running-footer"><span>HistoryStep &bull; ${esc(CFG.runningFooterLeft)} &bull; Enquiry ${String(idx + 1).padStart(2, '0')} Part II</span><span class="page-num">Page ${rectoP} / 28</span></footer>
      </div>`;
  }).join('\n');

  const quizCardsHtml = [0, 1, 2, 3, 4, 5].map((c) => {
    const lA = unitData.lessons[c * 2];
    const lB = unitData.lessons[c * 2 + 1];
    const pick5 = (l) => (l.quiz || []).slice(0, 5).map((q) => String(q.question || '').trim());
    const qs = [...pick5(lA), ...pick5(lB)].map((q, qi) => `<li class="quiz-q-item"><span class="q-num">${c * 10 + qi + 1}.</span><span class="q-text">${esc(q)}</span></li>`).join('');
    return `<div class="quiz-card"><div class="quiz-card-head"><span class="quiz-card-title">${esc(CFG.quizCardTitles[c])}</span><span class="quiz-card-range">pp. ${c * 4 + 4}–${c * 4 + 7}</span></div><ol class="quiz-card-list">${qs}</ol></div>`;
  }).join('');

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(CFG.coverTitle)} &bull; 28-Page Master Classroom Textbook (CIE 0470/0977)</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">${styleBlock}</head><body>
  <div class="a4-page front-cover" id="page-1" data-page="1">
    <header class="cover-top-masthead" data-department-name="The History Department"><span class="masthead-title"><span class="school-brand-target">The History Department</span> &bull; HISTORYSTEP</span><span class="masthead-badge">${esc(CFG.mastheadBadge)}</span></header>
    <div class="cover-title-group"><span class="cover-spec-pill">${esc(CFG.coverPill)}</span><h1>${esc(CFG.coverTitle)}</h1><p>${esc(CFG.coverSub)}</p></div>
    <div style="display:grid; grid-template-columns:82mm 1fr; gap:10px; align-items:stretch; margin-bottom:3.5mm;">
      <div class="cover-hero-artwork-frame" style="margin-bottom:0; display:flex; flex-direction:column;">
        <div class="cover-hero-img-box" style="height:58mm; background:#0f172a; overflow:hidden;"><img src="${coverImgData}" alt="${esc(CFG.heroAlt)}" style="object-fit:cover; object-position:center 35%; width:100%; height:100%;"></div>
        <div class="cover-hero-caption" style="flex:1; display:flex; align-items:center;">${esc(CFG.heroCaption)}</div>
      </div>
      <div class="cover-synopsis-card" style="margin-bottom:0; justify-content:center;">
        <div class="cover-synopsis-header"><span class="cover-synopsis-badge">${esc(CFG.overviewBadge)}</span><span class="cover-synopsis-tag">${esc(CFG.overviewTag)}</span></div>
        <div class="cover-synopsis-body">${CFG.overviewParas.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      </div>
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.12); border-radius:4px; padding:3px 9px; margin-bottom:2.5mm; font-family:var(--font-sans); font-size:7.6pt; font-weight:800; color:#fde68a; letter-spacing:0.6px; text-transform:uppercase;">
      <span>Course Contents &bull; 12 Pure Narrative Enquiries</span><span>Pages 4&ndash;27</span>
    </div>
    <div class="cover-enquiries-grid" style="display:grid; grid-template-columns:1fr 1fr; gap:5.5px 7px; flex:1; min-height:0;">${coverTocHtml}</div>
    <footer class="cover-footer"><span>HistoryStep &bull; Cambridge IGCSE (0470/0977)</span><span>Not Endorsed by Cambridge International Education</span></footer>
  </div>
  <div class="a4-page verso inside-cover" id="page-2" data-page="2">
    <header class="page-running-header"><span class="rh-left">SPECIFICATION DIRECTORY &bull; CIE 0470/0977</span><span class="rh-right">INSIDE FRONT COVER</span></header>
    <div class="inside-directory-container">${generateInsideFrontCover(unitData)}</div>
    <footer class="page-running-footer"><span>Independent resource aligned to Cambridge IGCSE History (0470/0977) &bull; Zero SPaG Marks</span><span class="page-num">Page 2 / 28</span></footer>
  </div>
  <div class="a4-page recto milestone-page" id="page-3" data-page="3">
    <header class="page-running-header"><span class="rh-left">CHRONOLOGICAL MILESTONE SPINE &bull; ${esc(unitData.period)}</span><span class="rh-right">SIXTEEN TURNING POINTS</span></header>
    <div class="spine-header-strip"><span class="shs-badge">MASTER TIMELINE</span><span class="shs-title">${esc(CFG.coverTitle)}: Sixteen Defining Turning Points</span></div>
    <div class="spine-timeline-list">${milestoneItemsHtml}</div>
    <footer class="page-running-footer"><span>HistoryStep &bull; ${esc(CFG.runningFooterLeft)} &bull; Chronological Overview</span><span class="page-num">Page 3 / 28</span></footer>
  </div>
  ${spreadsHtml}
  <div class="a4-page recto quiz-page" id="page-28" data-page="28">
    <header class="page-running-header"><span class="rh-left">MASTER RETRIEVAL QUIZ &bull; 60 ESSENTIAL QUESTIONS</span><span class="rh-right">ZERO ANSWERS PRINTED</span></header>
    <div class="quiz-top-masthead"><div class="qtm-title-group"><h1>60-Question Knowledge Retrieval Check</h1><p>${esc(CFG.coverTitle)} &bull; Partner Quiz or Solo Closed-Book Recall</p></div><span class="qtm-badge">60 QUESTIONS</span></div>
    <div class="quiz-instructions-banner"><strong>How to Use:</strong> Cover the narrative pages and answer ten questions from each focus card. Check answers inside your HistoryStep Retrieval Companion or online at <strong>historystep.co.uk</strong>. Zero SPaG marks apply on Cambridge IGCSE History (0470/0977).</div>
    <div class="quiz-grid">${quizCardsHtml}</div>
    <footer class="page-running-footer"><span>HistoryStep &bull; ${esc(CFG.runningFooterLeft)} &bull; Retrieval Check</span><span class="page-num">Page 28 / 28</span></footer>
  </div>
  ${scriptBlock}
</body></html>`;
}

function registerKtBookletsInMemory(unitData) {
  for (const b of CFG.booklets) {
    const terms = b.indices.flatMap((li) => unitData.lessons[li].vocab.slice(0, 2)).map((v) => ({ term: v.term, def: v.definition }));
    const figures = b.figIdx.map((fi) => {
      const f = unitData.key_individuals[fi];
      return { name: f.name, role: String(f.role || '').slice(0, 28).trim(), detail: f.significance };
    });
    const ms = b.indices.flatMap((li, idx) => {
      const l = unitData.lessons[li];
      return [
        { date: l.narrative_blocks[0].date, stage: `Enquiry ${idx + 1}`, title: l.narrative_blocks[0].title, desc: l.narrative_blocks[0].desc },
        { date: l.narrative_blocks[4].date, stage: `Enquiry ${idx + 1}`, title: l.narrative_blocks[4].title, desc: l.narrative_blocks[4].desc },
      ];
    });
    TEXTBOOK_UNIT_REGISTRY[`${UNIT_ID}_${b.key}`] = {
      key: `${UNIT_ID}_${b.key}`, unitId: UNIT_ID, editionId: b.key, template: '12p_4spreads', lessonIndices: b.indices,
      htmlNames: [`textbook_${b.key}_PUBLISHER.html`, `textbook_${b.key}.html`],
      pdfName: `${UNIT_ID}_textbook_${b.key}.pdf`,
      seriesKicker: `CAMBRIDGE IGCSE (0470/0977) · DEPTH STUDY · ${b.key}`,
      unitKicker: `${CFG.runningTitle} · ${b.key} (${b.period})`,
      coverTitle: b.title, coverSubtitle: b.sub, period: b.period,
      accent: b.accent, accentDark: b.dark, accentSoft: b.soft, accentTint: b.tint, secondary: b.sec,
      heroImage: b.hero, heroLayout: 'wide', heroFit: 'contain', heroBg: '#0f172a',
      heroCaption: b.cap, synopsis: b.syn, driveTargets: [], desktopSandboxName: null,
      milestonesHeading: `Eight Defining Turning Points (${b.period})`, milestonesSub: b.sub, milestones: ms,
      referencePage: { kicker: `SPECIFICATION DOSSIER · KEY INDIVIDUALS & TERMINOLOGY (${b.key})`, heading: `Key Figures & Core Concepts (${b.period})`, figures, terms },
    };
  }
}

async function main() {
  const unitData = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', `${UNIT_ID}.json`), 'utf8'));
  const html = buildHtml(unitData);
  const pubDir = path.join(ROOT_DIR, 'public', 'units', UNIT_ID);
  const srcDir = path.join(ROOT_DIR, 'units', UNIT_ID);
  const pdfDir = path.join(ROOT_DIR, 'public', 'pdfs');
  fs.mkdirSync(pubDir, { recursive: true }); fs.mkdirSync(srcDir, { recursive: true });
  fs.mkdirSync(pdfDir, { recursive: true }); fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });
  const htmlPath = path.join(pubDir, 'textbook_UNIFIED.html');
  fs.writeFileSync(htmlPath, html, 'utf8');
  fs.writeFileSync(path.join(srcDir, 'textbook_UNIFIED.html'), html, 'utf8');
  fs.writeFileSync(path.join(pubDir, 'textbook.html'), html, 'utf8');
  fs.writeFileSync(path.join(srcDir, 'textbook.html'), html, 'utf8');

  const chromePath = process.env.PUPPETEER_EXECUTABLE_PATH || (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe') ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
  const browser = await puppeteer.launch({ headless: true, executablePath: chromePath, args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1697, deviceScaleFactor: 2 });
    await page.goto('file://' + htmlPath.replace(/\\/g, '/'), { waitUntil: ['load', 'networkidle0'] });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof autoFitCoverBlurb === 'function') autoFitCoverBlurb();
      if (typeof autoFitCoverEnquiries === 'function') autoFitCoverEnquiries();
      document.querySelectorAll('.aw-cov-enq-title').forEach((el) => { if (parseFloat(getComputedStyle(el).fontSize) < 11.2) el.style.fontSize = '8.5pt'; });
      document.querySelectorAll('.aw-cov-enq-q').forEach((el) => { if (parseFloat(getComputedStyle(el).fontSize) < 10.4) el.style.fontSize = '7.9pt'; });
      if (typeof autoFitInsideCoverDirectory === 'function') autoFitInsideCoverDirectory();
      if (typeof autoFitPage3Milestones === 'function') autoFitPage3Milestones();
      if (typeof autoFitSpreadTypography === 'function') autoFitSpreadTypography();
    });
    await new Promise((r) => setTimeout(r, 700));
    const cal = await page.content();
    for (const d of [pubDir, srcDir]) {
      fs.writeFileSync(path.join(d, 'textbook_UNIFIED.html'), cal, 'utf8');
      fs.writeFileSync(path.join(d, 'textbook.html'), cal, 'utf8');
    }
    const auditResults = await auditPageBudget(page, { maxPages: 28, exactPageCount: 28, footerVoidWarningThresholdPx: 45, pageSelector: '.a4-page' });
    printSpaceAuditReport(auditResults, `${UNIT_ID}/textbook_UNIFIED.html`);
    if (auditResults.hasErrors) throw new Error(`${UNIT_ID} 28p textbook reprographic audit failed`);

    for (const pNum of [1, 2, 3, 4, 5, 28]) {
      const el = await page.$('#page-' + pNum);
      if (el) await el.screenshot({ path: path.join(SCRATCH_PREVIEWS, `${UNIT_ID}_tb_p${String(pNum).padStart(2, '0')}.png`) });
    }
    const pdfPath = path.join(pdfDir, `${UNIT_ID}_textbook.pdf`);
    await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    await page.close();
    const parsed = await pdfParse(fs.readFileSync(pdfPath));
    if (parsed.numpages !== 28) throw new Error(`Skia mismatch: expected 28p, got ${parsed.numpages}p`);
    console.log(`✅ Compiled 28p Master Textbook (${parsed.numpages}/28p, ${(fs.statSync(pdfPath).size / 1048576).toFixed(2)} MB) -> ${pdfPath}`);

    if (!process.argv.includes('--master-only')) {
      registerKtBookletsInMemory(unitData);
      for (const b of CFG.booklets) {
        const key = `${UNIT_ID}_${b.key}`;
        await compileUnit(key, browser);
        const qaDir = path.join(__dirname, 'qa_screenshots', key);
        if (fs.existsSync(qaDir)) fs.rmSync(qaDir, { recursive: true, force: true });
      }
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { main };
