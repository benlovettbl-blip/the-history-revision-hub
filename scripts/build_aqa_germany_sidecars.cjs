/**
 * Deterministic Sidecar & Engine Bank Compiler for `aqa_germany` (AQA 8145/1A/B)
 *
 * Writes ONLY `aqa_germany`-scoped files:
 *  1. data/timelines/aqa_germany.json (+ public/data/timelines/...)
 *  2. data/stage_answers/aqa_germany.json (+ public/data/stage_answers/...)
 *  3. data/mindmaps/aqa_germany.json (+ public/data/mindmaps/...)
 *  4. data/spec_trees/aqa_germany.json (+ public/data/spec_trees/...)
 *  5. data/glossary/aqa_germany.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/aqa_germany.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/aqa_germany.js
 *  8. src/engine/arena_standoffs/aqa_germany.js  (Strictly respectful historiographical debates — ZERO Nazi roleplay!)
 *  9. src/engine/mock_exam_bank_aqa_germany.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_germany';

const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'aqa_8145_germany.json'), 'utf8'),
);

function cleanSpecText(s) {
  return String(s || '')
    .replace(/^\d+\.\s*/, '')
    .replace(/\b(autarky)\b/gi, '"$1"')
    .trim();
}

function stripHtmlNormalized(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripProseRefs(html) {
  return stripHtmlNormalized(html).replace(/\[\d+\.\d+\]\s*/g, '').trim();
}

function stripParens(str) {
  return String(str || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/[()]/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function capWords(str, maxW = 19) {
  const words = stripParens(str).split(/\s+/).filter(Boolean);
  if (words.length <= maxW) return words.join(' ').replace(/[,;:\-–—]+$/, '');
  return words.slice(0, maxW).join(' ').replace(/[,;:\-–—]+$/, '');
}

function computeHash(text) {
  return crypto
    .createHash('sha1')
    .update(stripHtmlNormalized(text).toLowerCase(), 'utf8')
    .digest('hex')
    .slice(0, 10);
}

function quickFingerprint(text) {
  const s = stripHtmlNormalized(text).toLowerCase();
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function writeDualJson(relSubdir, obj) {
  const str = JSON.stringify(obj, null, 2) + '\n';
  const pData = path.join(ROOT, 'data', relSubdir, `${UNIT_ID}.json`);
  const pPub = path.join(ROOT, 'public', 'data', relSubdir, `${UNIT_ID}.json`);
  fs.mkdirSync(path.dirname(pData), { recursive: true });
  fs.mkdirSync(path.dirname(pPub), { recursive: true });
  fs.writeFileSync(pData, str, 'utf8');
  fs.writeFileSync(pPub, str, 'utf8');
}

// ============================================================================
// 1. LIVING TIMELINE (24 Curated Milestones across 3 Eras & 4 Streams)
// ============================================================================
const ERA_MAPS = {
  kt1: {
    url: '/images/aqa_germany/atlas/aqa_germany_era_1_imperial_weimar_1890_1929.svg',
    caption: 'Reference Map: Kiel Naval Base, Ruhr Industrial Belt, Berlin, Weimar, Versailles Losses & Locarno (1890–1929).',
  },
  kt2: {
    url: '/images/aqa_germany/atlas/aqa_germany_era_2_depression_dictatorship_1929_1934.svg',
    caption: 'Reference Map: Depression Heartland, Berlin Reichstag, Potsdam, Munich, Dachau & Neudeck (1929–1934).',
  },
  kt3: {
    url: '/images/aqa_germany/atlas/aqa_germany_era_3_nazi_germany_war_1933_1945.svg',
    caption: 'Reference Map: Berlin & Wannsee, Nuremberg, Cologne, Dresden, Munich, Auschwitz & Wolf’s Lair (1933–1945).',
  },
};

const RAW_MILESTONES = [
  // L1 (idx 0)
  {
    era: 'kt1', stream: 'imperial_weimar', date: '1890–1912', shortDate: '1890–1912',
    shortTitle: 'Kaiser Rule & SPD Rise',
    title: 'Kaiser Wilhelm II’s Personal Rule, Rapid Industrialisation & 1912 SPD Victory',
    specTag: 'Part 1.1 • Imperial Germany', lessonIndex: 0, stageNum: 3,
    catalyst: 'Dismissing Bismarck in 1890, Kaiser Wilhelm II used the imperial constitution to govern personally while Ruhr steelworks surged past Britain.',
    turningPoint: 'Millions of urban industrial workers joined trade unions and backed the Social Democratic Party (SPD), winning 110 Reichstag seats in 1912.',
    impact: 'Conservative Prussian elites faced a growing democratic parliament pushing for social reform and blocking indirect food taxes.',
    bridgeToNext: 'Wilhelm leaned on Prussian militarism and naval rivalry to rally patriotic backing.',
    keyAgents: ['Kaiser Wilhelm II', 'August Bebel', 'Social Democratic Party'],
    vocabIdx: [0, 3, 4],
  },
  {
    era: 'kt1', stream: 'imperial_weimar', date: '1898–1912', shortDate: '1898–1912',
    shortTitle: 'Weltpolitik & Navy Laws',
    title: 'Admiral Tirpitz’s Five Navy Laws & Anglo-German Naval Race',
    specTag: 'Part 1.1 • Navy Laws', lessonIndex: 0, stageNum: 5,
    catalyst: 'Seeking a German "place in the sun" under Weltpolitik, Wilhelm II and Admiral Tirpitz launched five Navy Laws to rival the Royal Navy.',
    turningPoint: 'Britain launched HMS Dreadnought in 1906 and outbuilt Germany, while warship spending pushed imperial debt to five billion marks by 1913.',
    impact: 'Germany entered 1914 diplomatically encircled by the Triple Entente and bitterly split at home over military taxes.',
    bridgeToNext: 'Four years of First World War soon destroyed the Kaiser’s empire completely.',
    keyAgents: ['Alfred von Tirpitz', 'Kaiser Wilhelm II', 'Navy League'],
    vocabIdx: [5, 6, 7],
  },
  // L2 (idx 1)
  {
    era: 'kt1', stream: 'imperial_weimar', date: 'Oct–Nov 1918', shortDate: 'Oct–Nov 1918',
    shortTitle: 'Kiel Mutiny & Abdication',
    title: 'British Blockade, Kiel Mutiny & Abdication of Kaiser Wilhelm II',
    specTag: 'Part 1.2 • End of Monarchy', lessonIndex: 1, stageNum: 3,
    catalyst: 'Two million dead soldiers, triple war debt, and over 400,000 blockade-linked civilian deaths left Germany exhausted by autumn 1918.',
    turningPoint: 'Sailors mutinied at Kiel rather than launch a suicidal naval attack, sparking nationwide councils and forcing Wilhelm II’s abdication on 9 November.',
    impact: 'The Hohenzollern monarchy ended overnight as SPD leaders proclaimed a German Republic and Friedrich Ebert took charge.',
    bridgeToNext: 'Two days later, civilian ministers signed the November 1918 armistice.',
    keyAgents: ['Kaiser Wilhelm II', 'Philipp Scheidemann', 'Friedrich Ebert'],
    vocabIdx: [0, 2, 3],
  },
  {
    era: 'kt1', stream: 'imperial_weimar', date: 'Nov 1918–Feb 1919', shortDate: '1918–1919',
    shortTitle: 'Armistice & Birth of Weimar',
    title: 'November 1918 Armistice, Dolchstoss Myth & Weimar National Assembly',
    specTag: 'Part 1.2 • Birth of Weimar', lessonIndex: 1, stageNum: 5,
    catalyst: 'Generals Ludendorff and Hindenburg stepped aside so civilian politician Matthias Erzberger signed the 11 November 1918 armistice.',
    turningPoint: 'Nationalists spread the false Dolchstoss ("stab in the back") myth blaming "November Criminals", even as 83% turnout elected the Weimar Assembly.',
    impact: 'Women voted nationally for the first time, yet Weimar democracy inherited bitter right-wing resentment and reliance on army officers.',
    bridgeToNext: 'New constitutional flaws and the 1919 Treaty of Versailles immediately tested the Republic.',
    keyAgents: ['Friedrich Ebert', 'Marie Juchacz', 'Matthias Erzberger'],
    vocabIdx: [4, 5, 7],
  },
  // L3 (idx 2)
  {
    era: 'kt1', stream: 'imperial_weimar', date: '1919–1920', shortDate: '1919–1920',
    shortTitle: 'Versailles & Early Revolts',
    title: 'Weimar Constitution, Treaty of Versailles, Spartacists & Kapp Putsch',
    specTag: 'Part 1.3 • Unrest 1919–20', lessonIndex: 2, stageNum: 3,
    catalyst: 'The June 1919 Treaty of Versailles stripped 13% of land, cut the army to 100,000 men, imposed war guilt, and set £6.6 billion reparations.',
    turningPoint: 'Freikorps crushed Rosa Luxemburg’s January 1919 Spartacist Uprising, then backed the March 1920 Kapp Putsch until a Berlin general strike broke it.',
    impact: 'Proportional representation produced nine unstable coalitions in four years while biased courts went easy on right-wing rebels.',
    bridgeToNext: 'Unpaid reparations sparked the 1923 Ruhr crisis and hyperinflation.',
    keyAgents: ['Rosa Luxemburg', 'Wolfgang Kapp', 'Friedrich Ebert'],
    vocabIdx: [0, 2, 4, 5],
  },
  {
    era: 'kt1', stream: 'imperial_weimar', date: 'Jan–Nov 1923', shortDate: '1923',
    shortTitle: '1923 Ruhr & Munich Putsch',
    title: 'Occupation of the Ruhr, Hyperinflation Crisis & Munich Putsch',
    specTag: 'Part 1.3 • 1923 Crisis', lessonIndex: 2, stageNum: 5,
    catalyst: 'French and Belgian troops occupied the Ruhr in January 1923; Berlin funded striking workers by printing trillions of paper marks.',
    turningPoint: 'Bread hit 200 billion marks by November 1923, wiping out middle-class savings and tempting Adolf Hitler into the failed Munich Putsch.',
    impact: 'Though Bavarian police crushed the putsch, Hitler’s 1924 treason trial gave him national fame and shifted Nazis to legal elections.',
    bridgeToNext: 'Statesman Gustav Stresemann stepped in to stabilise Germany’s currency and diplomacy.',
    keyAgents: ['Adolf Hitler', 'Erich Ludendorff', 'Middle-Class Savers'],
    vocabIdx: [6, 7],
  },
  // L4 (idx 3)
  {
    era: 'kt1', stream: 'imperial_weimar', date: 'Nov 1923–1929', shortDate: '1923–1929',
    shortTitle: 'Rentenmark, Dawes & Young',
    title: 'Stresemann’s Rentenmark, Dawes Plan (1924) & Young Plan (1929)',
    specTag: 'Part 1.4 • Economic Recovery', lessonIndex: 3, stageNum: 2,
    catalyst: 'Ending Ruhr passive resistance, Gustav Stresemann and Hjalmar Schacht launched the strictly limited Rentenmark in November 1923.',
    turningPoint: 'The 1924 Dawes Plan brought 800 million gold marks in US loans and Ruhr exit, before the 1929 Young Plan slashed reparations to £2 billion.',
    impact: 'Industrial output surpassed 1913 levels and Nazi seats fell to 12 in 1928, yet Stresemann warned Germany was "dancing on a volcano" of US credit.',
    bridgeToNext: 'Cooperative diplomacy simultaneously ended Germany’s isolation across Europe.',
    keyAgents: ['Gustav Stresemann', 'Hjalmar Schacht', 'Charles Dawes'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'imperial_weimar', date: '1925–1929', shortDate: '1925–1929',
    shortTitle: 'Locarno, League & Culture',
    title: 'Locarno Pact, League of Nations, Bauhaus & Traditionalist Backlash',
    specTag: 'Part 1.4 • Diplomacy & Arts', lessonIndex: 3, stageNum: 4,
    catalyst: 'Accepting western borders voluntarily in the 1925 Locarno Pact built European trust and won Germany a League of Nations Council seat in 1926.',
    turningPoint: 'Germany signed the 1928 Kellogg-Briand Pact as Berlin dazzled Europe with Bauhaus architecture, Fritz Lang’s Metropolis, and bold cabaret.',
    impact: 'Yet rural traditionalists hated Berlin modernism, farm prices slumped from 1927, and monarchist Hindenburg sat as President.',
    bridgeToNext: 'Weeks after Stresemann died in October 1929, Wall Street crashed.',
    keyAgents: ['Gustav Stresemann', 'Walter Gropius', 'Marlene Dietrich'],
    vocabIdx: [3, 4, 6, 7],
  },
  // L5 (idx 4)
  {
    era: 'kt2', stream: 'depression_rise', date: 'Oct 1929–1932', shortDate: '1929–1932',
    shortTitle: 'Crash & 6 Million Jobless',
    title: 'Wall Street Crash, US Loan Recalls, Bank Failures & 6 Million Unemployed',
    specTag: 'Part 2.1 • Great Depression', lessonIndex: 4, stageNum: 2,
    catalyst: 'After Wall Street crashed in October 1929, panicked American banks recalled short-term Dawes Plan loans within ninety days.',
    turningPoint: 'Industrial output plunged over 40%, major banks collapsed in July 1931, and mass unemployment hit 6 million with widespread homelessness.',
    impact: 'Respectable middle-class savers and factory hands queued at soup kitchens, turning furiously against moderate Weimar parties.',
    bridgeToNext: 'Successive Weimar cabinets failed to halt the slump and abandoned parliament.',
    keyAgents: ['Unemployed Workers', 'Middle-Class Savers', 'US Banks'],
    vocabIdx: [0, 2, 3, 4],
  },
  {
    era: 'kt2', stream: 'depression_rise', date: 'Mar 1930–1932', shortDate: '1930–1932',
    shortTitle: 'Brüning & Article 48 Rule',
    title: 'Fall of Müller, "Hunger Chancellor" Brüning & Reliance on Article 48',
    specTag: 'Part 2.1 • Weimar Failure', lessonIndex: 4, stageNum: 4,
    catalyst: 'Hermann Müller’s last majority coalition split in March 1930 over funding soaring unemployment benefits.',
    turningPoint: 'Heinrich Brüning raised taxes and slashed benefits via President Hindenburg’s Article 48 decrees, which surged from 5 in 1930 to 66 in 1932.',
    impact: 'The Reichstag met on just 13 days in 1932 as unelected cabinets under Papen and Schleicher hollowed out democracy.',
    bridgeToNext: 'Desperate voters poured into Hitler’s Nazi Party and the Communist KPD.',
    keyAgents: ['Hermann Müller', 'Heinrich Brüning', 'Paul von Hindenburg'],
    vocabIdx: [5, 6, 7],
  },
  // L6 (idx 5)
  {
    era: 'kt2', stream: 'depression_rise', date: '1929–1932', shortDate: '1929–1932',
    shortTitle: 'Hitler, Goebbels & the SA',
    title: 'Hitler’s Appeal, Goebbels’s Modern Propaganda & 400,000 SA Stormtroopers',
    specTag: 'Part 2.2 • Nazi Appeal', lessonIndex: 5, stageNum: 2,
    catalyst: 'Adapting the 25-Point Programme to promise "Work and Bread", Hitler offered decisive leadership and simple scapegoats.',
    turningPoint: 'Goebbels flew Hitler to fifty cities in the 1932 "Hitler Over Germany" tour while 400,000 brownshirt SA men paraded and beat rivals.',
    impact: 'Protestant middle classes, indebted northern farmers, wealthy industrialists, and young jobless workers built a broad cross-class coalition.',
    bridgeToNext: 'Surging Communist strength amplified conservative panic.',
    keyAgents: ['Adolf Hitler', 'Joseph Goebbels', 'Ernst Röhm'],
    vocabIdx: [0, 1, 2, 7],
  },
  {
    era: 'kt2', stream: 'depression_rise', date: '1930–Nov 1932', shortDate: '1930–1932',
    shortTitle: 'KPD Surge & Fear of Reds',
    title: 'Growth of the KPD to 100 Seats & Middle-Class Fear of Communism',
    specTag: 'Part 2.2 • Fear of KPD', lessonIndex: 5, stageNum: 5,
    catalyst: 'Jobless industrial workers pushed Ernst Thälmann’s German Communist Party (KPD) up to 89 seats in July 1932 and 100 by November.',
    turningPoint: 'Terror of a Russian-style revolution drove farmers, shopkeepers, and tycoons like Thyssen to back Hitler while the KPD refused to unite with the SPD.',
    impact: 'Anti-Communism funded Nazi campaigns and left Germany’s left-wing opposition fatally split.',
    bridgeToNext: 'Electoral breakthroughs deadlocked the Reichstag completely by summer 1932.',
    keyAgents: ['Ernst Thälmann', 'Fritz Thyssen', 'German Communist Party'],
    vocabIdx: [4, 5, 6],
  },
  // L7 (idx 6)
  {
    era: 'kt2', stream: 'depression_rise', date: 'July–Nov 1932', shortDate: 'July–Nov 1932',
    shortTitle: '230 Peak & Nov Setback',
    title: 'July 1932 Peak (230 Seats), Reichstag Deadlock & November 1932 Dip',
    specTag: 'Part 2.3 • 1932 Deadlock', lessonIndex: 6, stageNum: 2,
    catalyst: 'Winning 230 seats (37.3%) in July 1932 made the Nazis Germany’s largest party, yet Hindenburg refused to appoint Hitler.',
    turningPoint: 'Franz von Papen lost a 512–42 no-confidence vote, and November 1932 elections cut Nazi seats down to 196, leaving the party broke.',
    impact: 'Nazi electoral momentum had stalled short of a majority—only elite scheming could put Hitler in power.',
    bridgeToNext: 'General Schleicher’s 57-day Chancellorship triggered Papen’s revenge.',
    keyAgents: ['Franz von Papen', 'Kurt von Schleicher', 'Paul von Hindenburg'],
    vocabIdx: [0, 1, 6],
  },
  {
    era: 'kt2', stream: 'depression_rise', date: '4–30 January 1933', shortDate: 'Jan 1933',
    shortTitle: 'Backstairs Deal & 30 Jan',
    title: 'Cologne Backstairs Intrigue & Hitler Sworn in as Chancellor',
    specTag: 'Part 2.3 • Backstairs Intrigue', lessonIndex: 6, stageNum: 5,
    catalyst: 'Ousted by Schleicher, Franz von Papen met Hitler secretly in Cologne on 4 January 1933 to clear Nazi debts and plot a coalition.',
    turningPoint: 'Promising Hindenburg conservatives would "box Hitler in" with only 3 Nazis in a 12-man cabinet, Papen saw Hitler sworn in on 30 January 1933.',
    impact: 'Nazis immediately seized the Chancellorship and Hermann Göring’s Prussian police across two-thirds of Germany.',
    bridgeToNext: 'Four weeks later, the Reichstag went up in flames.',
    keyAgents: ['Franz von Papen', 'Paul von Hindenburg', 'Adolf Hitler'],
    vocabIdx: [2, 3, 5, 7],
  },
  // L8 (idx 7)
  {
    era: 'kt2', stream: 'depression_rise', date: 'Feb–July 1933', shortDate: 'Feb–July 1933',
    shortTitle: 'Fire, Enabling Act & Ban',
    title: 'Reichstag Fire Decree, Enabling Act & Gleichschaltung One-Party State',
    specTag: 'Part 2.4 • Ending Democracy', lessonIndex: 7, stageNum: 3,
    catalyst: 'Exploiting the 27 February 1933 Reichstag Fire, Hitler secured the Reichstag Fire Decree suspending civil freedoms and jailing 4,000 Communists.',
    turningPoint: 'With armed SA guards at the Kroll Opera House, the Enabling Act passed 444–94 (23 March); by July 1933 trade unions and all rival parties were banned.',
    impact: 'Weimar parliamentary democracy was legally dismantled within six months under Gleichschaltung.',
    bridgeToNext: 'Only Ernst Röhm’s restless SA and ageing President Hindenburg remained.',
    keyAgents: ['Adolf Hitler', 'Otto Wels', 'Robert Ley'],
    vocabIdx: [0, 1, 2, 4],
  },
  {
    era: 'kt2', stream: 'depression_rise', date: 'June–Aug 1934', shortDate: 'Summer 1934',
    shortTitle: 'Long Knives & Führer Oath',
    title: 'Night of the Long Knives (June 1934), Death of Hindenburg & Army Oath',
    specTag: 'Part 2.4 • Absolute Dictator', lessonIndex: 7, stageNum: 5,
    catalyst: 'Army generals threatened martial law over Ernst Röhm’s three-million-man SA demanding to absorb the regular German Army.',
    turningPoint: 'On 30 June 1934 Himmler’s SS executed Röhm and rivals; when Hindenburg died on 2 August, Hitler became Führer and soldiers swore him personal obedience.',
    impact: 'No constitutional or military check remained anywhere inside Germany.',
    bridgeToNext: 'Absolute power let Nazis reshape Germany’s economy, society, and racial laws.',
    keyAgents: ['Adolf Hitler', 'Heinrich Himmler', 'Ernst Röhm'],
    vocabIdx: [5, 6, 7],
  },
  // L9 (idx 8)
  {
    era: 'kt3', stream: 'economy_war', date: '1933–1939', shortDate: '1933–1939',
    shortTitle: 'RAD, Rearmament & KdF',
    title: 'Autobahns, Schacht’s New Plan, Göring’s Four-Year Plan & DAF/KdF',
    specTag: 'Part 3.1 • Nazi Economy', lessonIndex: 8, stageNum: 3,
    catalyst: 'Public works (autobahns), compulsory RAD camps, Schacht’s New Plan, and Göring’s 1936 Four-Year Plan rearmament slashed joblessness below one million.',
    turningPoint: 'Workers lost trade unions under the DAF and worked 49-hour weeks while Strength Through Joy (KdF) and Beauty of Labour offered cheap leisure perks.',
    impact: 'Full employment won broad pre-war gratitude even as "guns before butter" squeezed consumer goods and failed full self-sufficiency.',
    bridgeToNext: 'Launching the Second World War in 1939 transformed economic relief into ruin.',
    keyAgents: ['Hjalmar Schacht', 'Hermann Göring', 'Robert Ley'],
    vocabIdx: [0, 1, 2, 5],
  },
  {
    era: 'kt3', stream: 'economy_war', date: '1939–May 1945', shortDate: '1939–1945',
    shortTitle: 'Total War, Bombing & Ruin',
    title: 'Wartime Rationing, 1943 Total War, Allied Bombing & Refugees',
    specTag: 'Part 3.1 • Impact of WWII', lessonIndex: 8, stageNum: 5,
    catalyst: 'War imposed strict rationing from 1939; after Stalingrad (Feb 1943), Goebbels declared Total War and Speer relied on women and seven million forced workers.',
    turningPoint: 'Allied bombing firestorms devastated Hamburg (1943) and Dresden (1945), killing 500,000 civilians while millions of eastern refugees fled advancing Soviet armies.',
    impact: 'Cities lay in ash and the Third Reich surrendered unconditionally in May 1945.',
    bridgeToNext: 'Wartime needs also overturned Nazi policies toward women, youth, and churches.',
    keyAgents: ['Albert Speer', 'Joseph Goebbels', 'German Civilians'],
    vocabIdx: [7],
  },
  // L10 (idx 9)
  {
    era: 'kt3', stream: 'economy_war', date: '1933–1945', shortDate: '1933–1945',
    shortTitle: 'Women & Wartime Reversal',
    title: 'Kinder, Küche, Kirche, Mother’s Cross & 1943 Wartime Reversal',
    specTag: 'Part 3.2 • Women & Family', lessonIndex: 9, stageNum: 2,
    catalyst: 'Nazi leaders used 1,000-mark marriage loans and the Mother’s Cross to push women out of professions and boost "Aryan" births.',
    turningPoint: 'Rearmament forced removal of the loan work-ban in 1937, and 1943 Total War brought three million additional women into war plants and air defence.',
    impact: 'Military survival completely overturned early Nazi domestic gender ideology.',
    bridgeToNext: 'Meanwhile, the regime reshaped every child’s schoolroom and evening club.',
    keyAgents: ['German Women', 'Gertrud Scholtz-Klink', 'Nazi Planners'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt3', stream: 'economy_war', date: '1933–1945', shortDate: '1933–1945',
    shortTitle: 'Youth, Schools & Churches',
    title: 'Nazi Curriculum, Hitler Youth, BDM & Pastor Niemöller’s Confessional Church',
    specTag: 'Part 3.2 • Youth & Religion', lessonIndex: 9, stageNum: 5,
    catalyst: 'With 97% of teachers in the Nazi Teachers’ League, schools taught Race Studies while compulsory laws brought 8 million youths into HJ and BDM.',
    turningPoint: 'Hitler broke his 1933 Catholic Concordat and backed the Nazi Reich Church, sparking Pope Pius XI’s 1937 protest and Pastor Niemöller’s Confessional Church.',
    impact: 'Youth indoctrination ran deep, yet Christian churches and bored teenagers exposed real limits to Nazi control.',
    bridgeToNext: 'Far more deadly was Nazi racial persecution of minorities and Jews.',
    keyAgents: ['Baldur von Schirach', 'Martin Niemöller', 'Pope Pius XI'],
    vocabIdx: [3, 4, 5, 7],
  },
  // L11 (idx 10)
  {
    era: 'kt3', stream: 'terror_resistance', date: '1933–Nov 1938', shortDate: '1933–1938',
    shortTitle: 'Nuremberg & Kristallnacht',
    title: 'Eugenics, 1933 Boycotts, Nuremberg Laws (1935) & Kristallnacht (1938)',
    specTag: 'Part 3.3 • Pre-War Persecution', lessonIndex: 10, stageNum: 3,
    catalyst: 'Nazi eugenics sterilised 350,000 disabled people and later launched the T4 murder programme alongside persecuting Roma, Sinti, and gay men.',
    turningPoint: 'Anti-Jewish policy escalated from 1933 shop boycotts and 1935 Nuremberg citizenship bans to Kristallnacht (Nov 1938), burning 250+ synagogues and jailing 30,000 men.',
    impact: 'German Jewish life was shattered publicly as 10,000 children fled via the Kindertransport.',
    bridgeToNext: 'Wartime conquest escalated persecution into continent-wide genocide.',
    keyAgents: ['Victor Klemperer', 'Joseph Goebbels', 'Bishop von Galen'],
    vocabIdx: [1, 2, 3, 4],
  },
  {
    era: 'kt3', stream: 'terror_resistance', date: '1939–1945', shortDate: '1939–1945',
    shortTitle: 'Wannsee & Final Solution',
    title: 'Polish Ghettos, Einsatzgruppen, Wannsee Conference (1942) & Final Solution',
    specTag: 'Part 3.3 • Final Solution', lessonIndex: 10, stageNum: 5,
    catalyst: 'Conquering Poland trapped 3 million Jews in starving ghettos, and invading the USSR (1941) unleashed SS Einsatzgruppen shooting over a million victims.',
    turningPoint: 'At the January 1942 Wannsee Conference, Reinhard Heydrich coordinated ministries and railways to deport Europe’s Jews to extermination camps like Auschwitz-Birkenau.',
    impact: 'Six million European Jews and millions of Roma, Poles, Soviet prisoners, and disabled victims were murdered by 1945.',
    bridgeToNext: 'Inside Germany, police terror and propaganda enforced obedience against brave resisters.',
    keyAgents: ['Reinhard Heydrich', 'SS Authorities', 'Holocaust Victims'],
    vocabIdx: [5, 6, 7],
  },
  // L12 (idx 11)
  {
    era: 'kt3', stream: 'terror_resistance', date: '1933–1939', shortDate: '1933–1939',
    shortTitle: 'Police State & Olympics',
    title: 'Himmler’s SS & Gestapo, Goebbels’s Radio, 1936 Berlin Olympics & Culture',
    specTag: 'Part 3.4 • Control & Media', lessonIndex: 11, stageNum: 3,
    catalyst: 'Himmler’s SS camps, warrantless Gestapo arrests backed by citizen informers, and biased People’s Courts crushed open political dissent.',
    turningPoint: 'Goebbels paired press censorship and 1933 book burnings with cheap Volksempfänger radios (70% of homes), Nuremberg rallies, and the 1936 Berlin Olympics.',
    impact: 'A potent mix of awe, propaganda, and everyday fear kept most Germans outwardly compliant.',
    bridgeToNext: 'Yet courageous minorities still risked death to resist Nazi tyranny.',
    keyAgents: ['Heinrich Himmler', 'Joseph Goebbels', 'Jesse Owens'],
    vocabIdx: [0, 2, 3, 4],
  },
  {
    era: 'kt3', stream: 'terror_resistance', date: '1936–1945', shortDate: '1936–1945',
    shortTitle: 'White Rose & July Bomb Plot',
    title: 'Edelweiss Pirates, Swing Youth, Bonhoeffer, White Rose & July Bomb Plot (1944)',
    specTag: 'Part 3.4 • Opposition', lessonIndex: 11, stageNum: 5,
    catalyst: 'Growing wartime horror inspired youth gangs (Edelweiss Pirates, Swing Youth), Pastor Dietrich Bonhoeffer, students, and army officers to act.',
    turningPoint: 'Munich students Sophie and Hans Scholl printed White Rose leaflets before execution (Feb 1943); Stauffenberg’s 20 July 1944 Wolf’s Lair bomb narrowly missed Hitler.',
    impact: 'Gestapo reprisals killed 5,000 suspects—proving German resistance existed yet only Allied defeat in 1945 ended Nazi rule.',
    bridgeToNext: 'Completes the 55-year arc of Germany from 1890 to 1945.',
    keyAgents: ['Sophie and Hans Scholl', 'Dietrich Bonhoeffer', 'Claus von Stauffenberg'],
    vocabIdx: [5, 6, 7],
  },
];

function buildTimelineSidecar() {
  const milestones = RAW_MILESTONES.map((m, i) => {
    const lesson = unitData.lessons[m.lessonIndex];
    const st = lesson.workbook_stages[m.stageNum - 1];
    const blk = lesson.narrative_blocks[m.stageNum - 1];
    const eraMap = ERA_MAPS[m.era];
    if (m.shortTitle.length > 28) {
      throw new Error(`Timeline shortTitle > 28 chars: "${m.shortTitle}" (${m.shortTitle.length})`);
    }
    const resolvedImg = blk.image || lesson.banner_image;
    const keyTerms = m.vocabIdx
      .map((vi) => lesson.vocab[vi])
      .filter(Boolean)
      .map((v) => ({ term: v.term, definition: v.definition || v.def || '' }));
    if (keyTerms.length < 2) {
      lesson.vocab.slice(0, 2).forEach((v) => {
        if (!keyTerms.some((k) => k.term === v.term)) {
          keyTerms.push({ term: v.term, definition: v.definition || v.def || '' });
        }
      });
    }
    return {
      id: `aqa_germany_ms_${String(i + 1).padStart(2, '0')}`,
      num: i + 1,
      order: i + 1,
      era: m.era,
      stream: m.stream,
      date: m.date,
      shortDate: m.shortDate,
      shortTitle: m.shortTitle,
      title: m.title,
      specTag: m.specTag,
      lessonId: lesson.id,
      lessonIndex: m.lessonIndex,
      stageNum: m.stageNum,
      imageUrl: resolvedImg,
      image: resolvedImg,
      caption: blk.caption || lesson.banner.caption,
      mapUrl: eraMap.url,
      mapCaption: eraMap.caption,
      catalyst: m.catalyst,
      turningPoint: m.turningPoint,
      impact: m.impact,
      bridgeToNext: m.bridgeToNext,
      keyAgents: m.keyAgents,
      keyTerms,
      vocabTerms: keyTerms.map((k) => k.term),
      stageQuestion: st.question,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v1-curated-living-timeline',
    courseTitle: 'Germany, 1890–1945: Democracy and Dictatorship',
    eyebrow: 'AQA GCSE 8145/1A/B (PAPER 1A) • CHRONOLOGICAL & 4-STRAND THEMATIC TIMELINE • 24 MILESTONES',
    beatLabels: {
      catalyst: '1. Trigger / Cause',
      turningPoint: '2. Key Action / Turning Point',
      impact: '3. Consequence & Significance (Q5/Q6)',
      bridgeBadge: '🔗 Chronological Bridge',
    },
    streamFilters: [
      { id: 'imperial_weimar', label: 'Imperial Rule & Weimar Democracy' },
      { id: 'depression_rise', label: 'Depression & Dictatorship (1929–34)' },
      { id: 'economy_war', label: 'Economy, Society & Total War' },
      { id: 'terror_resistance', label: 'Persecution, Terror & Resistance' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'Part 1',
        badge: 'PART 1 (KT1)',
        pillLabel: 'Part 1: Democracy (1890–1929)',
        title: 'Part 1: Germany and the Growth of Democracy, 1890–1929',
        color: '#0369a1',
        accent: '#0284c7',
        softBg: '#f0f9ff',
        softBorder: '#bae6fd',
      },
      {
        id: 'kt2',
        code: 'Part 2',
        badge: 'PART 2 (KT2)',
        pillLabel: 'Part 2: Depression (1929–1934)',
        title: 'Part 2: Germany and the Depression, 1929–1934',
        color: '#b45309',
        accent: '#d97706',
        softBg: '#fffbeb',
        softBorder: '#fde68a',
      },
      {
        id: 'kt3',
        code: 'Part 3',
        badge: 'PART 3 (KT3)',
        pillLabel: 'Part 3: Nazi Rule (1933–1945)',
        title: 'Part 3: Experiences of Germans under the Nazis, 1933–1945',
        color: '#991b1b',
        accent: '#dc2626',
        softBg: '#fef2f2',
        softBorder: '#fecaca',
      },
    ],
    milestones,
  };
}

// ============================================================================
// 2. CLASSROOM SPOTLIGHT STAGE ANSWERS (60 Stages, 0 (), <= 20w Clauses)
// ============================================================================
const STEM_FAMILIES = [
  [
    { badge: 'CAUSAL DRIVER', stem: 'Driven by ____________, German leaders acted to' },
    { badge: 'KEY MECHANISM', stem: 'Through ____________ and ____________, political control' },
    { badge: 'DIRECT IMPACT', stem: 'Consequently, ____________ reshaped everyday life by' },
  ],
  [
    { badge: 'CONTRASTING FORCE', stem: 'Whereas ____________ relied on ____________, ____________ instead' },
    { badge: 'TURNING POINT', stem: 'Once ____________ occurred, ____________ rapidly' },
    { badge: 'SIGNIFICANCE', stem: 'This proved decisive for ____________ by ensuring' },
  ],
  [
    { badge: 'TRIGGER', stem: 'Triggered by ____________, ordinary Germans confronted' },
    { badge: 'DECISIVE ACTION', stem: 'By deploying ____________ alongside ____________, authorities secured' },
    { badge: 'LONG-TERM LEGACY', stem: 'Over time, ____________ transformed Germany by' },
  ],
  [
    { badge: 'CORE FEATURE', stem: 'A defining feature of ____________ was ____________, which' },
    { badge: 'ENFORCEMENT', stem: 'Backed by ____________, the state enforced' },
    { badge: 'HUMAN CONSEQUENCE', stem: 'For ordinary families, ____________ meant that' },
  ],
  [
    { badge: 'STRATEGIC DILEMMA', stem: 'Faced with ____________, ____________ chose to' },
    { badge: 'COMBINED FACTORS', stem: 'Combining ____________ with ____________ enabled' },
    { badge: 'OVERALL VERDICT', stem: 'Ultimately, ____________ mattered most when explaining' },
  ],
];

function extractBoldTermsFromHtml(html) {
  const out = [];
  const re = /<strong>([^<]+)<\/strong>/gi;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const t = stripParens(m[1]).trim();
    if (t && !out.includes(t)) out.push(t);
  }
  return out;
}

function buildStageAnswersSidecar() {
  const lessonsMap = {};
  unitData.lessons.forEach((lesson, lIdx) => {
    const stageEntries = lesson.narrative_blocks.map((block, sIdx) => {
      const stageNum = sIdx + 1;
      const wb = lesson.workbook_stages[sIdx];
      const spine = lesson.causal_domino_spine.stages[sIdx];
      const rawProse = block.text || block.content || '';
      const plainProse = stripParens(stripProseRefs(rawProse));
      const sentences = plainProse
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.replace(/[.!?]+$/, '').trim())
        .filter(Boolean);

      const boldTerms = extractBoldTermsFromHtml(rawProse);
      const descParts = String(wb.desc || '')
        .split('•')
        .map((x) => stripParens(x).trim())
        .filter(Boolean);

      const cueTerms = [];
      for (const cand of [...boldTerms, ...descParts]) {
        const cleanCand = cand.replace(/["'“”‘’]/g, '').trim();
        const words = cleanCand.split(/\s+/).filter(Boolean);
        const cleanHint = words.length > 4 ? words.slice(0, 4).join(' ') : cleanCand;
        if (cleanHint && !cueTerms.some((c) => c.toLowerCase() === cleanHint.toLowerCase())) {
          cueTerms.push(cleanHint);
        }
      }
      while (cueTerms.length < 4) cueTerms.push(`Key point ${cueTerms.length + 1}`);

      const passage = [];
      const cueSources = [
        stripParens(wb.trigger || '').replace(/\.$/, ''),
        sentences[0] || '',
        sentences[1] || sentences[0] || '',
        stripParens(wb.connective || sentences[sentences.length - 1] || '').replace(/\.$/, ''),
      ];
      for (let i = 0; i < 4; i++) {
        const hint = capWords(cueTerms[i], 5);
        const cue = capWords(stripParens(cueSources[i] || '').replace(/^\[\d+\.\d+\]\s*/, ''), 18);
        passage.push({ hint, bullet: `${hint} → ${cue}` });
      }

      const nextWb = lesson.workbook_stages[sIdx + 1];
      const prevWb = sIdx > 0 ? lesson.workbook_stages[sIdx - 1] : null;
      const context = [];
      if (nextWb) {
        context.push({
          hint: `Leads to Stage ${stageNum + 1}`,
          bullet: `${capWords(nextWb.title, 6)} → ${capWords(nextWb.question, 16)}`,
        });
      } else if (lIdx + 1 < unitData.lessons.length) {
        const nextL = unitData.lessons[lIdx + 1];
        context.push({
          hint: `Bridges to ${nextL.prefix}`,
          bullet: `${stripParens(nextL.prefix)} → ${capWords(nextL.enquiry, 16)}`,
        });
      } else {
        context.push({
          hint: 'Course Synthesis',
          bullet: 'Completes the arc from Kaiser Wilhelm II in 1890 to Weimar democracy, dictatorship, and surrender in May 1945',
        });
      }

      if (prevWb) {
        context.push({
          hint: `Builds on Stage ${stageNum - 1}`,
          bullet: `Links back to ${capWords(prevWb.title, 6)} → trace how one turning point caused the next`,
        });
      } else {
        context.push({
          hint: `AQA Paper 1A ${lesson.prefix}`,
          bullet: `Anchor specific names and dates from ${stripParens(wb.date)} for full AO1 and AO2 marks`,
        });
      }

      const stems = STEM_FAMILIES[(lIdx * 2 + sIdx) % STEM_FAMILIES.length];
      const watchOut = capWords(
        `Stay inside ${wb.date} and link ${cueTerms[0]} directly to the question with precise facts`,
        19,
      );

      return {
        stage: stageNum,
        passage,
        context,
        stems,
        watch_out: watchOut,
        prose_hash: computeHash(rawProse),
        prose_fp: quickFingerprint(rawProse),
        question_hash: computeHash(wb.question || spine.question),
      };
    });
    lessonsMap[lesson.id] = stageEntries;
  });

  return { unit_id: UNIT_ID, lessons: lessonsMap };
}

// ============================================================================
// 3. 5-RING MIND MAP (`v9-5ring-twigs`, 100% Part Spec Word-Lock)
// ============================================================================
function trunc(s, max) {
  const clean = stripParens(cleanSpecText(s)).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return (sp > 18 ? cut.slice(0, sp) : cut).replace(/[,;:\-–—]+$/, '').trim();
}

function buildMindmapSidecar() {
  const ktLabels = {
    1: { label: 'Part 1: Democracy 1890–1929', dateChip: '1890–1929', side: 'left', color: '#0369a1', search: 'Kaiser' },
    2: { label: 'Part 2: Depression 1929–1934', dateChip: '1929–1934', side: 'right', color: '#b45309', search: 'Depression' },
    3: { label: 'Part 3: Nazi Rule 1933–1945', dateChip: '1933–1945', side: 'left', color: '#991b1b', search: 'Nazis' },
  };

  const ktChildren = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const meta = ktLabels[ktNum];
    const secTitleClean = cleanSpecText(sec.title || sec.keyTopic);
    const fullKtSpecDump = sec.topics
      .map((t) => `${cleanSpecText(t.title)}: ${t.points.map(cleanSpecText).join('; ')}`)
      .join(' | ')
      .replace(/\(incl\.\s*/gi, '')
      .replace(/[()]/g, '');

    const subChildren = sec.topics.map((top, tIdx) => {
      const lessonIdx = (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const shortSubTitle = trunc(`${code} ${cleanTopTitle}`, 38);
      const q2Chain = lesson.workbook_stages
        .slice(0, 3)
        .map((s) => trunc(s.title, 24))
        .join(' → ');

      const groups = [
        { idSuffix: 's1', stages: [0, 1], label: trunc(`${lesson.workbook_stages[0].title} & ${lesson.workbook_stages[1].title}`, 40) },
        { idSuffix: 's2', stages: [2, 3, 4], label: trunc(`${lesson.workbook_stages[2].title} to ${lesson.workbook_stages[4].title}`, 40) },
      ];

      const ring3Nodes = groups.map((g) => {
        const ring4Nodes = g.stages.map((stIdx, cIdx) => {
          const st = lesson.workbook_stages[stIdx];
          const blk = lesson.narrative_blocks[stIdx];
          const bolds = extractBoldTermsFromHtml(blk.text);
          const descItems = String(st.desc || '')
            .split('•')
            .map((x) => stripParens(x).trim())
            .filter(Boolean);
          const tagPool = ['Describe', 'Impact', 'Interp', 'Compare'];
          const r4Label =
            cIdx === 0
              ? trunc(`${descItems[0] || st.title} → ${descItems[1] || 'Impact'}`, 46)
              : trunc(st.title, 46);

          const twig1 = trunc(`${descItems[0] || bolds[0] || st.date}: ${stripParens(st.trigger).split(',')[0]}`, 44);
          const twig2 = trunc(`${descItems[1] || bolds[1] || 'Outcome'}: ${stripParens(st.connective).split(',')[0]}`, 44);

          return {
            id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}`,
            tier: 4,
            tag: tagPool[(stIdx + tIdx) % tagPool.length],
            label: r4Label,
            lessonIndex: lessonIdx,
            stageIndex: stIdx,
            searchTerm: bolds[0] || descItems[0] || st.title,
            gloss: `${stripParens(st.trigger)} ${stripParens(st.connective)}`,
            children: [
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t1`,
                tier: 5,
                label: twig1,
                lessonIndex: lessonIdx,
                stageIndex: stIdx,
                searchTerm: bolds[0] || st.title,
                gloss: twig1,
              },
              {
                id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}_t2`,
                tier: 5,
                label: twig2,
                lessonIndex: lessonIdx,
                stageIndex: stIdx,
                searchTerm: bolds[1] || bolds[0] || st.title,
                gloss: twig2,
              },
            ],
          };
        });

        return {
          id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}`,
          tier: 3,
          label: g.label,
          dateChip: lesson.workbook_stages[g.stages[0]].date,
          lessonIndex: lessonIdx,
          stageIndex: g.stages[0],
          searchTerm: lesson.vocab[0].term,
          gloss: g.stages.map((si) => lesson.narrative_blocks[si].level_4).join(' '),
          children: ring4Nodes,
        };
      });

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        tier: 2,
        label: shortSubTitle,
        dateChip: lesson.visual_story_sheet.datesBadge,
        lessonIndex: lessonIdx,
        stageIndex: 0,
        searchTerm: lesson.vocab[0].term,
        q2Chain,
        gloss: `${cleanTopTitle}: ${top.points.map(cleanSpecText).join('; ').replace(/\(incl\.\s*/gi, '').replace(/[()]/g, '')}`,
        children: ring3Nodes,
      };
    });

    return {
      id: `kt${ktNum}`,
      keyTopicNumber: ktNum,
      tier: 1,
      side: meta.side,
      color: meta.color,
      label: meta.label,
      dateChip: meta.dateChip,
      lessonIndex: (ktNum - 1) * 4,
      stageIndex: 0,
      searchTerm: meta.search,
      gloss: `${secTitleClean} — ${fullKtSpecDump}`,
      children: subChildren,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v9-5ring-twigs',
    optionCode: '8145/1A/B',
    paperType: 'AQA Paper 1A',
    paperLabel: 'AQA Paper 1 · Section A (Period Study)',
    courseTitle: 'Germany, 1890–1945: Democracy and Dictatorship',
    examDateBoundary: '1890–1945',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1A/B). Independent educational resource — not endorsed by AQA.',
    contextBoundaryNote:
      'Covers Kaiser Wilhelm II (1890–1918), the Weimar Republic (1919–1933), and Nazi Germany right through the Second World War to May 1945—unlike narrower 1918–39 courses.',
    root: {
      id: 'root',
      tier: 0,
      label: 'Germany, 1890–1945 (AQA)',
      subLabel: 'AQA 8145/1A/B',
      dateChip: '1890–1945',
      gloss:
        'Fifty-five turbulent years from Kaiser Wilhelm II’s Navy Laws and rapid industrialisation to First World War collapse, Weimar recovery and Great Depression, Nazi dictatorship, Total War, the Final Solution, and German resistance.',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/aqa_germany.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: '1890–1914',
      event: 'Kaiser Wilhelm II, Rapid Industrialisation, SPD & Five Navy Laws',
      significance:
        'Wilhelm II ruled personally via the imperial constitution while steel boomed, the SPD won 110 Reichstag seats (1912), and Tirpitz’s Navy Laws (1898–1912) drove 5bn marks of debt and British rivalry.',
    },
    {
      year: '1918–1919',
      event: 'Blockade, Kiel Mutiny, Abdication & Birth of Weimar Republic',
      significance:
        'Over 400,000 blockade deaths and the Oct 1918 Kiel Mutiny forced Wilhelm’s abdication (9 Nov), the 11 Nov armistice, the false Dolchstoss myth, and Jan 1919 democratic elections including women.',
    },
    {
      year: '1919–1923',
      event: 'Weimar Constitution, Treaty of Versailles, Uprisings & Hyperinflation',
      significance:
        'Proportional representation and Article 48 weakened Weimar alongside Versailles’s Diktat, Spartacist (1919), Kapp (1920), and Munich (1923) uprisings, plus the 1923 Ruhr Occupation and 200bn-mark bread.',
    },
    {
      year: '1924–1929',
      event: 'Stresemann’s Recovery, Locarno, League & Weimar Culture',
      significance:
        'Rentenmark, Dawes US loans (1924), Young Plan (1929), Locarno (1925), League entry (1926), and Bauhaus/cinema brought calm—yet Stresemann warned Germany was "dancing on a volcano".',
    },
    {
      year: '1929–1932',
      event: 'Wall Street Crash, 6 Million Jobless & Article 48 Rule',
      significance:
        'US loan recalls caused 1931 bank failures, 6m unemployed, and homelessness; Müller’s coalition split, Brüning cut benefits, and Article 48 decrees surged to 66 in 1932.',
    },
    {
      year: '1929–1933',
      event: 'Hitler’s Appeal, Goebbels, SA, Fear of KPD & Backstairs Intrigue',
      significance:
        'Propaganda, 400,000 SA men, and KPD fear (100 seats) lifted Nazis to 230 seats (July 1932) before dipping to 196; Papen’s Jan 1933 Cologne deal persuaded Hindenburg to appoint Hitler Chancellor.',
    },
    {
      year: '1933–1934',
      event: 'Reichstag Fire, Enabling Act, Gleichschaltung, Long Knives & Führer',
      significance:
        'Fire Decree suspended rights, Enabling Act (444–94) let Hitler ban unions and parties by July 1933, June 1934 Long Knives tamed the SA, and Hindenburg’s death brought the Aug 1934 Army Oath.',
    },
    {
      year: '1933–1945',
      event: 'Nazi Economic Policies, DAF/KdF & Impact of Second World War',
      significance:
        'Autobahns, RAD, Schacht’s New Plan, and Göring’s 1936 Four-Year Plan cut joblessness while DAF stripped unions; WWII brought rationing, 1943 Total War, 7m forced workers, bombing, and refugees.',
    },
    {
      year: '1933–1945',
      event: 'Women, Youth, Education, Churches & Racial Persecution',
      significance:
        'Kinder, Küche, Kirche reversed in wartime; schools and compulsory HJ/BDM drilled 8m youths; Confessional Church resisted; eugenics/T4, Nuremberg Laws, Kristallnacht, ghettos, Einsatzgruppen, and Wannsee murdered 6m Jews.',
    },
    {
      year: '1933–1945',
      event: 'Police State, Propaganda, 1936 Olympics & German Resistance',
      significance:
        'Himmler’s SS, Gestapo informers, and Goebbels’s radio/rallies enforced control—yet Edelweiss Pirates, Swing Youth, Bonhoeffer, White Rose (1943), and Stauffenberg’s July Bomb Plot (1944) resisted bravely.',
    },
  ];

  const fences = {
    1: {
      fence: '1890–1929',
      warn: 'Part 1 covers Imperial Germany under Kaiser Wilhelm II (1890–1918) AND Weimar democracy through Stresemann’s recovery (1919–1929). Do not drift into the Wall Street Crash (Oct 1929+).',
    },
    2: {
      fence: '1929–August 1934',
      warn: 'Part 2 covers the Great Depression (1929–32), rise of Nazis & KPD, backstairs intrigue (Jan 1933), and dictatorship consolidation through August 1934.',
    },
    3: {
      fence: '1933–May 1945',
      warn: 'Part 3 spans ALL twelve years of Nazi rule including Second World War impacts (1939–45): rationing, Total War, bombing, wartime reversal for women, Final Solution, White Rose, and 1944 July Bomb Plot.',
    },
  };

  const keyTopics = specData.sections.map((sec, sIdx) => {
    const ktNum = sec.keyTopicNumber || sIdx + 1;
    const f = fences[ktNum];
    const secTitleClean = cleanSpecText(sec.title || sec.keyTopic);
    const subTopics = sec.topics.map((top, tIdx) => {
      const lessonIdx = (ktNum - 1) * 4 + tIdx;
      const lesson = unitData.lessons[lessonIdx];
      const code = `${ktNum}.${tIdx + 1}`;
      const cleanTopTitle = cleanSpecText(top.title);
      const cleanPoints = top.points.map(cleanSpecText);
      const anchors = [
        {
          id: `kt${ktNum}_${tIdx + 1}_a1`,
          title: `${lesson.workbook_stages[0].title} & ${lesson.workbook_stages[1].title}`,
          dateTag: lesson.workbook_stages[0].date,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.workbook_stages[0].question,
          facts: [
            lesson.narrative_blocks[0].level_4,
            lesson.narrative_blocks[1].level_4,
            `Specification focus: ${cleanPoints.slice(0, Math.ceil(cleanPoints.length / 2)).join('; ').replace(/[()]/g, '')}.`,
          ],
          examLens: {
            lensType: 'AQA Paper 1 Sec A (8145/1A/B)',
            points: [
              { label: 'Q1–Q3 Interpretations (4+4+8m)', text: `Compare content (Q1), author provenance (Q2), and contextual accuracy (Q3) on ${lesson.workbook_stages[0].title.toLowerCase()}.` },
              { label: 'Q4 Describe Two (4m)', text: `Give two distinct, factually precise points on ${lesson.workbook_stages[0].title.toLowerCase()}.` },
              { label: 'Q6 Two Bullets (12m)', text: `Analyse both printed bullets in depth, explain causal links, and reach a decisive verdict (0 SPaG).` },
            ],
          },
          questionSearchTerm: lesson.vocab[0].term.toLowerCase(),
        },
        {
          id: `kt${ktNum}_${tIdx + 1}_a2`,
          title: `${lesson.workbook_stages[2].title}, ${lesson.workbook_stages[3].title} & ${lesson.workbook_stages[4].title}`,
          dateTag: lesson.workbook_stages[3].date,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.workbook_stages[3].question,
          facts: [
            lesson.narrative_blocks[2].level_4,
            lesson.narrative_blocks[3].level_4,
            `${lesson.narrative_blocks[4].level_4} (${cleanPoints.slice(Math.ceil(cleanPoints.length / 2)).join('; ').replace(/[()]/g, '')}).`,
          ],
          examLens: {
            lensType: 'AQA Paper 1 Sec A (8145/1A/B)',
            points: [
              { label: 'Q4 Describe Two (4m)', text: `Name two concrete features or consequences of ${lesson.workbook_stages[3].title.toLowerCase()}.` },
              { label: 'Q5 In What Ways (8m)', text: `Compare impacts across contrasting social groups or changing years across ${lesson.visual_story_sheet.datesBadge}.` },
              { label: 'Q6 Two Bullets (12m)', text: `Weigh relative importance across both printed bullets for ${lesson.enquiry}` },
            ],
          },
          questionSearchTerm: lesson.vocab[2].term.toLowerCase(),
        },
      ];

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        title: cleanTopTitle,
        dateFence: lesson.visual_story_sheet.datesBadge,
        outsideFenceTrap: f.warn,
        linkedLessonIndices: [lessonIdx],
        anchors,
      };
    });

    return {
      id: `kt${ktNum}`,
      number: ktNum,
      title: secTitleClean,
      dateFence: f.fence,
      outsideFenceWarning: f.warn,
      subTopics,
    };
  });

  return {
    unitId: UNIT_ID,
    optionCode: '8145/1A/B',
    paperLabel: 'AQA Paper 1 · Section A (Period Study)',
    courseTitle: 'Germany, 1890–1945: Democracy and Dictatorship',
    examDateBoundary: '1890–1945',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1A/B). Independent educational resource — not endorsed by AQA.',
    nonExaminedContextNote:
      'German unification in 1871 provides brief background to 1890; postwar Cold War division (1945–90) lies outside AQA Option AB (1890–1945).',
    rescueTop10,
    keyTopics,
  };
}

// ============================================================================
// 5. COURSE GLOSSARY & TEACHER GUIDANCE SIDECARS
// ============================================================================
function buildGlossarySidecar() {
  const seen = new Set();
  const out = [];
  for (const lesson of unitData.lessons) {
    for (const v of lesson.vocab) {
      const key = v.term.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        term: v.term,
        pronunciation: v.pronunciation || v.term,
        definition: v.definition,
      });
    }
  }
  return out;
}

function buildTeacherGuidanceSidecar() {
  const lessonsObj = {};
  unitData.lessons.forEach((l, idx) => {
    lessonsObj[l.id] = {
      curriculum_link: l.teacher_notes.curriculum_link,
      hinge_question: l.enquiry,
      hinge_guidance: l.narrative_blocks[4].level_4,
      misconceptions: l.teacher_notes.misconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality:
        idx >= 10
          ? 'Present Nazi racial persecution, T4 killings, Kristallnacht, Einsatzgruppen shootings, the Wannsee Conference, and the Holocaust with solemn historical dignity—foregrounding survivor/victim humanity and strictly avoiding graphic trauma imagery or Nazi roleplay.'
          : null,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'AQA GCSE (9–1) History Paper 1 Section A Option AB: Germany, 1890–1945: Democracy and dictatorship (8145/1A/B).',
      disciplinary_threads:
        'Strict AQA Paper 1A Tariffs (40 marks, 0 SPaG, 60 mins): Q1 Interp Difference (4m content only), Q2 Why Interps Differ (4m provenance only), Q3 More Convincing Interp (8m own knowledge), Q4 Describe Two (4m), Q5 In What Ways Affected (8m), Q6 Two-Bullet Evaluation Essay (12m).',
      non_specialist_summary:
        'Unlike Edexcel’s 1918–39 course, AQA Option 1A/B spans a full fifty-five years (1890–1945): teaching Kaiser Wilhelm II, rapid industrialisation, the SPD, and five Navy Laws before 1914 (Part 1), the Depression and rise of dictatorship (Part 2), AND full Second World War experiences 1939–45 including rationing, Total War, Allied bombing, refugees, wartime reversal for women, the Final Solution, White Rose, and the 1944 July Bomb Plot (Part 3).',
    },
    lessons: lessonsObj,
  };
}

// ============================================================================
// 6. PLENARY ARENA CORNERS, STANDOFFS (ZERO NAZI ROLEPLAY!) & UNSEEN MOCK BANK
// ============================================================================
const CORNER_STYLES = [
  { corner: 'Corner 1', location: 'Front Left', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', badgeBg: '#fee2e2' },
  { corner: 'Corner 2', location: 'Front Right', color: '#2563eb', bg: '#eff6ff', border: '#93c5fd', badgeBg: '#dbeafe' },
  { corner: 'Corner 3', location: 'Back Left', color: '#d97706', bg: '#fffbeb', border: '#fcd34d', badgeBg: '#fef3c7' },
  { corner: 'Corner 4', location: 'Back Right', color: '#059669', bg: '#f0fdf4', border: '#86efac', badgeBg: '#dcfce7' },
];

function buildArenaCornersJs() {
  const out = {};
  unitData.lessons.forEach((l) => {
    const fc = l.four_corners;
    out[l.id] = {
      enquiry: fc.prompt,
      corners: fc.corners.map((c, idx) => ({
        ...CORNER_STYLES[idx],
        label: c.label.toUpperCase(),
        title: c.label,
        detail: c.summary,
        starter: `&ldquo;Our corner (${c.label}) mattered most because ${c.summary.charAt(0).toLowerCase()}${c.summary.slice(1).replace(/\.$/, '')}.&rdquo;`,
      })),
    };
  });
  return `/**
 * ARENA FOUR CORNERS: Germany, 1890–1945: Democracy and Dictatorship (aqa_germany)
 * 12 Curated Evaluative Historical Debates across Parts 1–3 (AQA 8145/1A/B).
 */
export const AQA_GERMANY_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

// Strictly respectful historiographical & analytical debates — NEVER roleplay Nazis!
const STANDOFF_DEBATES = [
  {
    prompt: 'What destabilised Imperial Germany most before 1914: Socialist Democracy or Naval Militarism?',
    left: { name: 'Historian A: Domestic Socialism', title: 'Industrial Class Divide & SPD Rise', points: ['Rapid industrialisation packed millions into tenements and swelled trade unions past 3m.', 'Winning 110 Reichstag seats in 1912 put the SPD on a direct collision course with personal rule.'] },
    right: { name: 'Historian B: Naval Militarism', title: 'Weltpolitik & Five Navy Laws', points: ['Tirpitz’s Navy Laws (1898–1912) triggered a ruinous arms race with Britain and 5bn marks of debt.', 'Aggressive diplomacy encircled Germany abroad and sparked bitter Reichstag tax battles.'] },
  },
  {
    prompt: 'What forced Kaiser Wilhelm II’s abdication in 1918: Wartime Exhaustion or the Kiel Mutiny?',
    left: { name: 'Historian A: Long-Term Attrition', title: 'Battlefield Defeat & Blockade', points: ['Two million dead soldiers and 400,000 blockade-linked civilian deaths broke home-front morale.', 'General Ludendorff admitted military defeat privately in September 1918 before mutinies began.'] },
    right: { name: 'Historian B: Revolutionary Trigger', title: 'Kiel Mutiny & Berlin Strikes', points: ['Refusing suicidal naval orders at Kiel ignited workers’ and soldiers’ councils nationwide in ten days.', 'Mass Berlin strikes on 9 November convinced generals troops would no longer defend the Kaiser.'] },
  },
  {
    prompt: 'What threatened Weimar democracy most in 1919–1923: Versailles or Constitutional Flaws?',
    left: { name: 'Historian A: Foreign Peace Terms', title: 'Treaty of Versailles & Ruhr', points: ['War guilt, 13% land loss, and £6.6bn reparations branded democrats as traitors from day one.', 'Unpaid reparations directly triggered the 1923 Ruhr Occupation and catastrophic hyperinflation.'] },
    right: { name: 'Historian B: Internal Weaknesses', title: 'Constitution & Unpunished Right', points: ['Proportional representation produced nine unstable coalitions in four years while Article 48 bypassed MPs.', 'Conservative judges and generals refused to fire on Kapp rebels and gave Hitler a trial stage.'] },
  },
  {
    prompt: 'Was the Stresemann Era (1924–1929) a Genuine Recovery or "Dancing on a Volcano"?',
    left: { name: 'Historian A: Real Recovery', title: 'Stability, Diplomacy & Arts', points: ['Rentenmark and Dawes loans pushed factory output past 1913 while Locarno and League entry won respect.', 'Moderate parties dominated elections and Nazi support shrank to 2.6% (12 seats) in 1928.'] },
    right: { name: 'Historian B: Fragile Illusion', title: 'US Loan Risk & Rural Anger', points: ['Stresemann himself warned prosperity relied on short-term American credits that could vanish overnight.', 'Farmers fell into debt from 1927, traditionalists hated Berlin culture, and Hindenburg led the state.'] },
  },
  {
    prompt: 'What broke public faith in Weimar in 1929–1932: Economic Collapse or Government Failure?',
    left: { name: 'Historian A: Economic Catastrophe', title: 'Crash & 6 Million Jobless', points: ['US loan recalls after Oct 1929 shut factories, broke banks in 1931, and left one in three jobless.', 'Before the crash hit, Weimar democracy worked steadily and extremists held tiny margins.'] },
    right: { name: 'Historian B: Political Failure', title: 'Brüning Cuts & Article 48', points: ['Müller’s coalition split and Brüning’s hated benefit cuts worsened misery as "Hunger Chancellor".', 'Sixty-six Article 48 decrees in 1932 taught citizens parliament could no longer govern.'] },
  },
  {
    prompt: 'Why did Nazi votes surge to 230 seats by 1932: Modern Propaganda or Fear of Communism?',
    left: { name: 'Historian A: Propaganda & Image', title: 'Hitler’s Oratory & Goebbels', points: ['Goebbels’s posters and "Hitler Over Germany" flights tailored "Work and Bread" to every class.', '400,000 uniformed SA men projected strength and discipline amidst chaotic street politics.'] },
    right: { name: 'Historian B: Anti-Communist Fear', title: 'KPD Rise & Class Panic', points: ['The KPD surging to 100 seats terrified farmers, Mittelstand shopkeepers, and industrialists like Thyssen.', 'KPD hostility to the SPD ("social fascists") prevented a united left-wing barrier against Hitler.'] },
  },
  {
    prompt: 'What put Hitler in the Chancellery in Jan 1933: Mass Votes or Backstairs Intrigue?',
    left: { name: 'Historian A: Mass Electoral Base', title: '1930–32 Breakthroughs', points: ['Jumping from 12 to 230 seats made Hitler the only right-wing leader with mass national backing.', 'Reichstag deadlock defeated Papen 512–42 and left conservative elites with no parliamentary exit.'] },
    right: { name: 'Historian B: Elite Miscalculation', title: 'Papen & Hindenburg’s Deal', points: ['Hitler never won a free majority and actually lost two million votes in November 1932.', 'Papen’s 4 Jan 1933 Cologne deal rescued a broke Nazi Party on the false boast elites could box him in.'] },
  },
  {
    prompt: 'How did Hitler build his dictatorship in 1933–1934: Legal Decrees or Physical Terror?',
    left: { name: 'Historian A: Legalistic Mask', title: 'Fire Decree & Enabling Act', points: ['Article 48 decrees and the 444–94 Enabling Act reassured conservative civil servants and judges.', 'Formal Gleichschaltung statutes banned unions and rival parties without sparking an army coup.'] },
    right: { name: 'Historian B: Naked Violence', title: 'SA Police, Dachau & Long Knives', points: ['50,000 SA auxiliary police jailed 4,000 Communists and menaced deputies at the Kroll Opera House.', 'Murdering Ernst Röhm without trial in June 1934 proved raw violence secured army backing and the Führer oath.'] },
  },
  {
    prompt: 'Did Nazi economic policies benefit German workers before 1939, or disguise war preparation?',
    left: { name: 'Historian A: Visible Pre-War Relief', title: 'Full Employment & KdF Perks', points: ['Autobahns, RAD, and recovery slashed joblessness from 6 million to virtually zero by 1939.', 'Beauty of Labour canteens and Strength Through Joy concerts won genuine gratitude after 1932.'] },
    right: { name: 'Historian B: War-Driven Squeeze', title: 'Lost Unions & Guns Before Butter', points: ['Banning trade unions under the DAF froze wages, stretched weeks to 49 hours, and delivered zero VW cars.', 'Göring’s 1936 Four-Year Plan geared the economy for a war that brought rationing, bombing, and 1945 ruin.'] },
  },
  {
    prompt: 'How successful were Nazi social policies across women, youth, and Christian churches?',
    left: { name: 'Historian A: Deep Indoctrination', title: 'Schools & 8 Million in HJ/BDM', points: ['97% of teachers joined the Nazi Teachers’ League, rewriting every subject around Race Studies and war.', 'Compulsory Hitler Youth and BDM shaped millions of young minds outside family walls.'] },
    right: { name: 'Historian B: Sharp Limits & Reversals', title: 'War Work, Churches & Youth Rebels', points: ['Wartime labour shortages forced a complete reversal pulling three million women back into war factories.', '6,000 Confessional Church pastors, Pope Pius XI, Edelweiss Pirates, and Swing Youth defied total control.'] },
  },
  {
    prompt: 'Which moment escalated Nazi antisemitic persecution more decisively: 1938 or 1939–42?',
    left: { name: 'Historian A: Peacetime Turning Point', title: 'Kristallnacht (Nov 1938)', points: ['Crossed permanently from legal Nuremberg decrees into burning 250+ synagogues and jailing 30,000 men.', 'Fined Jews 1bn marks, expelled children from schools, and destroyed remaining economic life.'] },
    right: { name: 'Historian B: Wartime Genocide', title: 'Conquest, Einsatzgruppen & Wannsee', points: ['War trapped 3m Polish Jews in starving ghettos and unleashed Einsatzgruppen shooting over a million.', 'Heydrich’s January 1942 Wannsee Conference coordinated continental death camps murdering six million Jews.'] },
  },
  {
    prompt: 'What kept the Nazi regime in power until May 1945: Propaganda Consent or Police-State Terror?',
    left: { name: 'Historian A: Consent & Propaganda', title: 'Goebbels, Radio & Hitler Myth', points: ['Cheap Volksempfänger radios (70% of homes), Nuremberg rallies, and the 1936 Olympics built genuine pride.', 'Voluntary citizen denunciations showed millions cooperated actively with the regime in the 1930s.'] },
    right: { name: 'Historian B: Ruthless Terror', title: 'SS, Gestapo & Wartime Executions', points: ['225,000 political prisoners filled camps before 1939 while People’s Courts abolished fair trials.', 'Once Stalingrad and bombing shattered propaganda, executing White Rose, Bonhoeffer, and 5,000 after 20 July enforced survival.'] },
  },
];

function buildArenaStandoffsJs() {
  const out = {};
  unitData.lessons.forEach((l, idx) => {
    const st = STANDOFF_DEBATES[idx];
    out[l.id] = {
      title: st.prompt,
      subtitle: l.title,
      roleA: {
        name: st.left.name,
        title: st.left.title,
        objective: st.left.points.join(' '),
        starter: `&ldquo;As ${st.left.name}, the historical evidence shows ${st.left.title.toLowerCase()} mattered most because...&rdquo;`,
        keyTerms: l.vocab.slice(0, 4).map((v) => v.term),
      },
      roleB: {
        name: st.right.name,
        title: st.right.title,
        objective: st.right.points.join(' '),
        starter: `&ldquo;As ${st.right.name}, ${st.right.title.toLowerCase()} is far more convincing because...&rdquo;`,
        keyTerms: l.vocab.slice(4, 8).map((v) => v.term),
      },
    };
  });
  return `/**
 * ARENA STANDOFFS: Germany, 1890–1945: Democracy and Dictatorship (aqa_germany)
 * 12 Respectful Historiographical Evaluation Debates across Parts 1–3 (AQA 8145/1A/B).
 * Strictly historian-vs-historian analytical framing (ZERO Nazi roleplay).
 */
export const AQA_GERMANY_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 12 Unseen AQA Paper 1A Practice Questions across Lessons 1–12 (zero duplication with lesson.exam_practice)
const EXTRA_BANK_ITEMS = [
  {
    lesson: 'lesson_1', qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two features of the imperial constitution of Germany before 1914.',
    f1: 'One feature was the Kaiser’s extensive personal authority: Kaiser Wilhelm II alone appointed and dismissed the Imperial Chancellor, directed foreign policy, and commanded the armed forces.',
    f2: 'A second feature was the imbalance between parliament and the states: although men aged twenty-five and over elected the Reichstag to vote on budgets, the Prussia-dominated Bundesrat could veto democratic laws.',
  },
  {
    lesson: 'lesson_2', qCode: 'Q5', type: 'aqa_in_what_ways_8', marks: 8, targetMins: 10,
    questionText: 'In what ways were the lives of ordinary Germans affected by the First World War between 1914 and 1918?',
    l1: 'The war killed two million soldiers and caused lots of hunger at home because of the British naval blockade. People grew tired of war and started strikes in 1918.',
    l2: 'First, military slaughter devastated German families as over two million soldiers died and four million were wounded, while factories shifted to shells leaving severe shortages of soap and coal. Second, the British naval blockade cut food imports, triggering the freezing 1916–17 Turnip Winter and over 400,000 civilian deaths from hunger and flu—turning 1914 patriotism into the 1918 Kiel Mutiny and revolution.',
    l4: '<p>The First World War transformed everyday German life from patriotic confidence in August 1914 into severe material suffering and political revolt by autumn 1918. On the battlefronts, trench warfare killed over two million German soldiers and wounded four million, leaving hundreds of thousands of widows and orphans while tripling national debt to 150 billion marks.</p><p>On the home front, the British naval blockade inflicted acute civilian deprivation. Cut off from overseas food and fertiliser, families endured the freezing 1916–17 "Turnip Winter" eating cattle turnips and sawdust-filled bread, with daily rations falling below 1,000 calories and over 400,000 civilians dying from malnutrition and 1918 influenza. This deep war weariness transformed public loyalty, culminating in the October 1918 Kiel Mutiny, mass Berlin strikes, and the collapse of the Kaiser’s monarchy.</p>',
  },
  {
    lesson: 'lesson_3', qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two consequences of the Franco-Belgian Occupation of the Ruhr in 1923.',
    f1: 'One consequence was the Weimar government’s call for "passive resistance", ordering Ruhr miners and factory workers to strike while Berlin continued paying their wages despite collapsing industrial output.',
    f2: 'A second consequence was catastrophic hyperinflation: printing trillions of paper marks drove a loaf of bread to 200 billion marks by November 1923, wiping out middle-class savings and tempting Hitler into the Munich Putsch.',
  },
  {
    lesson: 'lesson_4', qCode: 'Q5', type: 'aqa_in_what_ways_8', marks: 8, targetMins: 10,
    questionText: 'In what ways did German culture and society change during the Weimar Golden Twenties (1924–1929)?',
    l1: 'Weimar culture became very modern with Bauhaus buildings, films like Metropolis, and Berlin cabaret. Women also gained more freedom, though conservatives hated these changes.',
    l2: 'In major cities like Berlin, lifting imperial censorship unleashed modernist Bauhaus architecture under Walter Gropius, world-famous UFA cinema like Fritz Lang’s Metropolis (1927), and satirical cabaret alongside independent urban "New Women". By contrast, rural villages, churches, and nationalists mounted fierce traditionalist opposition, condemning jazz and modern design as un-German moral decay.',
    l4: '<p>Between 1924 and 1929, lifting imperial censorship sparked a remarkable cultural flowering across Germany’s cities. Walter Gropius’s Bauhaus school pioneered clean glass, steel, and concrete design; UFA cinema dazzled Europe with masterpieces like Fritz Lang’s Metropolis (1927); and Berlin’s jazz cabaret clubs hosted bold political satire and stars like Marlene Dietrich. Alongside thirty-seven women elected to parliament in 1919, many young urban "New Women" embraced office jobs, bobbed hair, and greater social independence.</p><p>Yet these cultural shifts deepened a sharp social divide between modern cities and conservative small towns. Rural Protestants, Catholic leaders, and right-wing nationalist groups such as the DNVP mounted intense traditionalist opposition, denouncing Berlin nightlife, jazz, and Bauhaus buildings as un-German decay and insisting women belonged strictly at home. Combined with falling farm prices from 1927, this cultural backlash later handed Nazi propagandists fertile ground.</p>',
  },
  {
    lesson: 'lesson_5', qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two ways in which Chancellor Heinrich Brüning tried to deal with the Great Depression between 1930 and 1932.',
    f1: 'First, terrified of repeating 1923 hyperinflation, Brüning pursued harsh spending cuts—raising taxes, reducing civil servants’ wages, and slashing unemployment benefits, earning hatred as the "Hunger Chancellor".',
    f2: 'Second, lacking a Reichstag majority after Müller’s coalition collapsed, Brüning bypassed parliament through President Hindenburg’s Article 48 emergency decrees, which surged from 5 in 1930 to 44 in 1931.',
  },
  {
    lesson: 'lesson_6', qCode: 'Q5', type: 'aqa_in_what_ways_8', marks: 8, targetMins: 10,
    questionText: 'In what ways did the Nazi Party appeal to different groups of German voters between 1929 and 1932?',
    l1: 'The Nazis promised Work and Bread to unemployed people, debt relief to farmers, and stopping Communism for rich businessmen and middle-class shopkeepers.',
    l2: 'Goebbels’s tailored propaganda attracted Protestant middle classes fearing lost savings and cultural change, while northern farmers responded to "Blood and Soil" slogans and promised food tariffs. Wealthy industrialists like Fritz Thyssen funded Hitler to crush trade unions and block the 100-seat Communist KPD, whereas non-unionised unemployed workers backed "Work and Bread" pledges and SA soup kitchens.',
    l4: '<p>The Nazi Party’s rise from 12 seats in 1928 to 230 in July 1932 rested on tailoring distinct promises to Germany’s fractured social classes. For the Protestant Mittelstand—shopkeepers, clerks, and teachers battered by both 1923 hyperinflation and 1931 bank failures—Hitler promised order, traditional values, and protection from big department stores. For indebted northern Protestant farmers hit by falling crop prices since 1927, Nazis praised rural heritage as "Blood and Soil" and pledged food tariffs and debt relief.</p><p>Simultaneously, Hitler reassured wealthy industrialists such as Fritz Thyssen by softening socialist points of the 25-Point Programme in 1928 and promising to crush trade unions and the surging Communist KPD (100 seats by November 1932). Although organised union workers largely stayed loyal to the SPD or KPD, non-unionised and young jobless men were drawn by "Work and Bread" slogans and free SA hostels—creating a uniquely broad cross-class movement.</p>',
  },
  {
    lesson: 'lesson_7', qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two reasons why General Kurt von Schleicher failed as Chancellor between December 1932 and January 1933.',
    f1: 'First, Schleicher’s attempt to split the Nazi Party by offering Gregor Strasser the Vice-Chancellorship failed when Hitler forced Strasser to resign, leaving Schleicher with zero Reichstag majority.',
    f2: 'Second, Schleicher’s talk of redistributing bankrupt eastern Prussian estates alarmed wealthy Junkers, who lobbied President Hindenburg to refuse Schleicher emergency powers and force his resignation on 28 January 1933.',
  },
  {
    lesson: 'lesson_8', qCode: 'Q6', type: 'aqa_two_bullets_12', marks: 12, targetMins: 15,
    questionText: 'Which of the following was the more important reason why Hitler consolidated absolute dictatorship by August 1934: • the Reichstag Fire and Fire Decree (February 1933) • the death of Hindenburg and the Army Oath (August 1934)? Explain your answer with reference to both bullet points.',
    stimulus: ['the Reichstag Fire and Fire Decree (February 1933)', 'the death of Hindenburg and the Army Oath (August 1934)'],
    l1: 'The Reichstag Fire Decree let Hitler arrest 4,000 Communists and suspend free speech. Hindenburg’s death let Hitler become Führer and made soldiers swear an oath to him.',
    l2: 'The Reichstag Fire (27 Feb 1933) gave Hitler the Article 48 Reichstag Fire Decree suspending civil rights indefinitely, allowing Göring’s 50,000 SA auxiliary police to arrest 4,000 Communists, rig the March election, and pass the Enabling Act. Meanwhile, Hindenburg’s death on 2 August 1934 removed the last man who could sack Hitler, allowing him to merge President and Chancellor as Führer and bind every soldier through the personal Army Oath.',
    l4: '<p>The Reichstag Fire and Fire Decree of February 1933 provided the essential breakthrough that shattered democratic opposition right at the start of Hitler’s Chancellorship. Exploiting Dutchman Marinus van der Lubbe’s arrest on 27 February to claim a Communist plot, Hitler obtained the Article 48 Reichstag Fire Decree suspending free speech, press, and assembly indefinitely. With Göring’s 50,000 SA auxiliary police arresting 4,000 Communists and barring 81 KPD deputies from parliament, Hitler cleared the path to the March 1933 Enabling Act and one-party Gleichschaltung.</p><p>The death of President Hindenburg and the Army Oath on 2 August 1934, however, supplied the final keystone that made Hitler’s rule constitutionally irreversible. Until Hindenburg died aged eighty-six, the President retained formal authority to dismiss Hitler and command the German armed forces. Merging President and Chancellor into supreme Führer immediately after Hindenburg’s death—and requiring every officer and soldier to swear unconditional personal obedience to Hitler after the June 1934 Night of the Long Knives—locked military power permanently behind the dictator.</p><p>Overall, the Reichstag Fire Decree was the more important turning point because it broke all legal and political resistance inside Germany in early 1933, creating the permanent police-state machinery that lasted until 1945. By the time Hindenburg died in August 1934, Hitler already controlled parliament, unions, parties, and the SS—Hindenburg’s death simply sealed an absolute dictatorship that February 1933 had already unlocked.</p>',
  },
  {
    lesson: 'lesson_9', qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two differences between Schacht’s New Plan (1934) and Göring’s Four-Year Plan (1936).',
    f1: 'First, Hjalmar Schacht’s 1934 New Plan focused on balancing trade by restricting imports and striking Balkan barter deals to recover steadily, whereas Hermann Göring’s 1936 Four-Year Plan put rapid war readiness ("guns before butter") ahead of financial caution.',
    f2: 'Second, Göring’s Four-Year Plan aggressively pursued full economic self-sufficiency ("autarky") by manufacturing synthetic oil and rubber from coal so Germany could fight a major war within four years despite enemy blockades.',
  },
  {
    lesson: 'lesson_10', qCode: 'Q5', type: 'aqa_in_what_ways_8', marks: 8, targetMins: 10,
    questionText: 'In what ways were the lives of German children and young people affected by Nazi policies between 1933 and 1945?',
    l1: 'Children learned Nazi ideas at school like Race Studies and lots of PE. Outside school they joined the Hitler Youth and League of German Maidens, though some teenagers rebelled.',
    l2: 'Inside schools, Jewish and anti-Nazi staff were purged so 97% of teachers belonged to the Nazi Teachers’ League, rewriting history, maths, and biology into Race Studies while tripling PE to 15%. Outside school, compulsory 1936–39 laws enrolled eight million children into the Hitler Youth (marching and rifle drill for boys) and League of German Maidens (fitness and domestic skills for girls)—though wartime drills later bred boredom and defiant Edelweiss Pirates and Swing Youth.',
    l4: '<p>Nazi policies reshaped virtually every waking hour of German childhood to forge obedient soldiers and mothers. Inside classrooms, Education Minister Bernhard Rust purged Jewish and democratic staff until 97 per cent belonged to the Nazi Teachers’ League, greeting pupils daily with "Heil Hitler". Textbooks were rewritten across every discipline: biology became compulsory Race Studies teaching false "Aryan" superiority, maths calculated bombing ranges or disabled care costs, and Physical Education tripled to fifteen per cent of the timetable while girls studied domestic science.</p><p>Outside school, banning Scouts and church clubs funneled eight million youngsters into compulsory movements after 1936–39. Boys in the Hitler Youth moved from exciting campfires to exhausting marching, map-reading, and shooting, while girls in the League of German Maidens (BDM) combined athletic camps with childcare and cooking. Yet responses shifted over time: while millions accepted indoctrination—even fighting in the 1945 Volkssturm—growing wartime compulsion drove rebellious minorities into Cologne’s Edelweiss Pirates and Hamburg’s Swing Youth.</p>',
  },
  {
    lesson: 'lesson_11', qCode: 'Q4', type: 'aqa_describe_4', marks: 4, targetMins: 5,
    questionText: 'Describe two key terms of the Nuremberg Laws passed in September 1935.',
    f1: 'First, the Reich Citizenship Law stripped German Jews of their citizenship and right to vote, turning them legally into second-class "subjects" of the state.',
    f2: 'Second, the Law for the Protection of German Blood and Honour outlawed marriage or sexual relationships between Jewish and non-Jewish Germans, defining Jewishness strictly by grandparents’ racial ancestry.',
  },
  {
    lesson: 'lesson_12', qCode: 'Q5', type: 'aqa_in_what_ways_8', marks: 8, targetMins: 10,
    questionText: 'In what ways did Joseph Goebbels use propaganda and censorship to influence German public opinion between 1933 and 1945?',
    l1: 'Goebbels shut down rival newspapers and sold cheap radios so people heard Hitler’s speeches. He also organised huge Nuremberg rallies, films, and the 1936 Olympics.',
    l2: 'Goebbels silenced critics by closing over 1,600 opposition papers, issuing daily press directives, and staging the May 1933 book burnings of 25,000 volumes. Simultaneously, he won active consent via subsidised short-range Volksempfänger radios in 70% of homes, Albert Speer’s "Cathedral of Light" Nuremberg rallies, entertaining cinema mixed with Nazi newsreels, and the gleaming 1936 Berlin Olympics.',
    l4: '<p>Joseph Goebbels combined negative censorship with positive mass persuasion so Nazi ideology saturated daily German life. To eliminate alternative viewpoints, his ministry shut over 1,600 opposition newspapers by 1935, dictated daily headlines to editors, oversaw the May 1933 Opernplatz burning of 25,000 banned books, closed the Bauhaus, and mocked modern art as "Degenerate Art" in 1937.</p><p>Simultaneously, Goebbels engineered dazzling spectacles to build voluntary admiration for the "Hitler Myth". Cheap subsidised Volksempfänger ("People’s Receiver") radios placed Hitler’s voice inside 70 per cent of homes by 1939 while deliberately blocking foreign stations like the BBC. Annual Nuremberg rallies illuminated by Albert Speer’s searchlight "Cathedral of Light", the international showcase of the 1936 Berlin Olympics (33 German golds), and light cinema comedies paired with mandatory newsreels persuaded millions—until Stalingrad and Allied bombing exposed propaganda lies after 1943.</p>',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  for (const item of EXTRA_BANK_ITEMS) {
    if (item.marks === 4) {
      const full = `<p><strong>Point 1:</strong> ${item.f1}</p><p><strong>Point 2:</strong> ${item.f2}</p>`;
      lessonsObj[item.lesson] = [
        {
          id: `aqa_germany_${item.lesson}_extra_q4`,
          mockId: 'aqa_germany_1a_practice',
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec A (8145/1A/B) Practice Station',
          paperCode: 'AQA Paper 1A (8145/1A/B)',
          type: item.type,
          marks: 4,
          targetMins: 5,
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: full,
          model_tiers: {
            tier_2m: {
              title: '2/4 Basic Points',
              score: '2 / 4 Marks',
              level: 'Level 1 (Simple Identification)',
              text: `<p>${item.f1.split('.')[0]}.</p>`,
              verdict: '2/4 marks — Identifies clear points; add specific dates, laws, or figures to each point for 4/4.',
            },
            tier_4m: {
              title: '4/4 Grade 9 Exam ★',
              score: '4 / 4 Marks',
              level: 'Level 2 Top (AQA 4/4 Benchmark)',
              badge: 'AQA 1A Benchmark',
              text: full,
              verdict: '4/4 marks — Two distinct points, each backed by precise historical knowledge.',
            },
          },
          pdfUrl: '/pdfs/aqa_germany_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/aqa_germany_mastery_pack_FULL.pdf',
        },
      ];
    } else if (item.marks === 8) {
      lessonsObj[item.lesson] = [
        {
          id: `aqa_germany_${item.lesson}_extra_q5`,
          mockId: 'aqa_germany_1a_practice',
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec A (8145/1A/B) Practice Station',
          paperCode: 'AQA Paper 1A (8145/1A/B)',
          type: item.type,
          marks: 8,
          targetMins: 10,
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_2m: {
              title: '2/8 Simple Description',
              score: '2 / 8 Marks',
              level: 'Level 1 (General Statements)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 (2/8) — Basic narrative statements; add specific dates and compare impacts across groups or phases.',
            },
            tier_5m: {
              title: '5/8 Developed Explanation',
              score: '5 / 8 Marks',
              level: 'Level 3 (Developed Analysis)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 3 (5/8) — Strong factual explanation across multiple impacts.',
            },
            tier_8m: {
              title: '8/8 Grade 9 Exam ★',
              score: '8 / 8 Marks',
              level: 'Level 4 Top (Complex Impact)',
              badge: 'AQA 1A Benchmark',
              text: item.l4,
              verdict: 'Level 4 (8/8) — Nuanced, complex analysis showing contrasting impacts across social groups and changing time periods.',
            },
          },
          pdfUrl: '/pdfs/aqa_germany_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/aqa_germany_mastery_pack_FULL.pdf',
        },
      ];
    } else {
      lessonsObj[item.lesson] = [
        {
          id: `aqa_germany_${item.lesson}_extra_q6`,
          mockId: 'aqa_germany_1a_practice',
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec A (8145/1A/B) Practice Station',
          paperCode: 'AQA Paper 1A (8145/1A/B)',
          type: item.type,
          marks: 12,
          targetMins: 15,
          questionText: item.questionText,
          stimulus: item.stimulus || [],
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_3m: {
              title: '3/12 Simple Description',
              score: '3 / 12 Marks',
              level: 'Level 1 (General Statements)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 (3/12) — Basic statements on each bullet; develop factual depth and explain links.',
            },
            tier_6m: {
              title: '6/12 Developed Bullets',
              score: '6 / 12 Marks',
              level: 'Level 2–3 (Both Bullets Explained)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 2–3 (6/12) — Accurate knowledge on both bullets; link both explicitly and justify which mattered more.',
            },
            tier_12m: {
              title: '12/12 Grade 9 Exam ★',
              score: '12 / 12 Marks',
              level: 'Level 4 Top (Linked Judgement)',
              badge: 'AQA 1A Benchmark',
              text: item.l4,
              verdict: 'Level 4 (12/12) — Deep analysis of both printed bullets, explicit causal linkage, and decisive final verdict (0 SPaG).',
            },
          },
          pdfUrl: '/pdfs/aqa_germany_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/aqa_germany_mastery_pack_FULL.pdf',
        },
      ];
    }
  }

  return `/**
 * AQA GCSE (9–1) Paper 1 Section A Option AB (8145/1A/B): Germany, 1890–1945: Democracy and dictatorship
 * Unseen Additional Practice Question Bank across Lessons 1–12.
 *
 * Strictly calibrated to AQA 8145/1A/B tariffs (Q4 4m, Q5 8m, Q6 12m, 0 SPaG) with 3-level model_tiers.
 */
export const MOCK_BANK_AQA_GERMANY = ${JSON.stringify({ aqa_germany: lessonsObj }, null, 2)};\n`;
}

function main() {
  const tl = buildTimelineSidecar();
  writeDualJson('timelines', tl);

  const sa = buildStageAnswersSidecar();
  writeDualJson('stage_answers', sa);

  const mm = buildMindmapSidecar();
  writeDualJson('mindmaps', mm);

  const st = buildSpecTreeSidecar();
  writeDualJson('spec_trees', st);

  const gl = buildGlossarySidecar();
  writeDualJson('glossary', gl);

  const tg = buildTeacherGuidanceSidecar();
  writeDualJson('teacher_guidance', tg);

  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_corners'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_corners', `${UNIT_ID}.js`), buildArenaCornersJs(), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', 'arena_standoffs', `${UNIT_ID}.js`), buildArenaStandoffsJs(), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', 'engine', `mock_exam_bank_${UNIT_ID}.js`), buildMockExamBankJs(), 'utf8');

  console.log(
    `✅ Built all aqa_germany sidecars & engine banks: ${tl.milestones.length} timeline milestones, 60 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
