/**
 * Deterministic Sidecar & Engine Bank Compiler for `aqa_cold_war` (AQA 8145/1B/C)
 * Conflict and Tension between East and West, 1945–1972
 *
 * Writes ONLY `aqa_cold_war`-scoped files:
 *  1. data/timelines/aqa_cold_war.json (+ public/data/timelines/...)
 *  2. data/stage_answers/aqa_cold_war.json (+ public/data/stage_answers/...)
 *  3. data/mindmaps/aqa_cold_war.json (+ public/data/mindmaps/...)
 *  4. data/spec_trees/aqa_cold_war.json (+ public/data/spec_trees/...)
 *  5. data/glossary/aqa_cold_war.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/aqa_cold_war.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/aqa_cold_war.js
 *  8. src/engine/arena_standoffs/aqa_cold_war.js (Historian-vs-historian analytical framing)
 *  9. src/engine/mock_exam_bank_aqa_cold_war.js (Unseen Q3 & Q4 practice station bank)
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_cold_war';

const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'aqa_8145_cold_war.json'), 'utf8'),
);

function cleanSpecText(s) {
  return String(s || '')
    .replace(/^\d+\.\s*/, '')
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
    url: '/images/aqa_cold_war/atlas/aqa_cold_war_era_1_divided_europe_1945_1949.svg',
    caption: 'Reference Map: Divided Europe, Germany & Berlin Airlift, Iron Curtain, Tito’s Yugoslavia & NATO (1945–1949).',
  },
  kt2: {
    url: '/images/aqa_cold_war/atlas/aqa_cold_war_era_2_asia_korea_vietnam_1949_1960.svg',
    caption: 'Reference Map: Cold War in Asia—China 1949, Korea’s 38th Parallel & Inchon, French Indochina & Dien Bien Phu (1949–1960).',
  },
  kt3: {
    url: '/images/aqa_cold_war/atlas/aqa_cold_war_era_3_cuba_prague_detente_1961_1972.svg',
    caption: 'Reference Map: Berlin Wall (1961), Cuba (1962), Prague Spring (1968), Beijing & Moscow SALT I Détente (1961–1972).',
  },
};

const RAW_MILESTONES = [
  // L1 (idx 0)
  {
    era: 'kt1', stream: 'origins_1945_49', date: 'Feb 1945', shortDate: 'Feb 1945',
    shortTitle: 'Yalta Conference Agreements',
    title: 'Grand Alliance Summits: Yalta Conference & Wartime Compromises',
    specTag: 'Part 1.1 • Yalta', lessonIndex: 0, stageNum: 2,
    catalyst: 'With Nazi Germany near collapse, Churchill, Roosevelt, and Stalin met at Yalta in Crimea to plan post-war Europe.',
    turningPoint: 'Leaders agreed to divide Germany into four occupation zones, form the United Nations, and hold free elections in liberated Europe.',
    impact: 'Disputes over Poland’s eastern borders and democratic elections left deep tension masked only by shared hatred of Hitler.',
    bridgeToNext: 'Five months later, two new Western leaders met Stalin at Potsdam.',
    keyAgents: ['Roosevelt, Churchill & Stalin', 'Polish Government', 'United Nations'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'origins_1945_49', date: 'Jul–Aug 1945', shortDate: 'Jul–Aug 1945',
    shortTitle: 'Potsdam & Atomic Bomb',
    title: 'Potsdam Conference Deadlock & Hiroshima and Nagasaki Atom Bombs',
    specTag: 'Part 1.1 • Potsdam & Atom Bomb', lessonIndex: 0, stageNum: 5,
    catalyst: 'Roosevelt’s death brought anti-communist President Harry Truman alongside Britain’s Clement Attlee to Potsdam just after America’s secret A-bomb test.',
    turningPoint: 'Superpowers clashed bitterly over German reparations and Poland before Truman used atomic bombs on Hiroshima and Nagasaki in August 1945.',
    impact: 'America’s nuclear monopoly terrified Stalin, accelerating a Soviet crash atomic project and shattering wartime trust.',
    bridgeToNext: 'Red Army garrisons soon tightened Soviet control over Eastern Europe.',
    keyAgents: ['Harry S. Truman', 'Clement Attlee', 'Joseph Stalin'],
    vocabIdx: [3, 5, 6, 7],
  },
  // L2 (idx 1)
  {
    era: 'kt1', stream: 'origins_1945_49', date: '1945–Mar 1946', shortDate: '1945–1946',
    shortTitle: 'Telegrams & Iron Curtain',
    title: 'Soviet Expansion, Kennan’s Long Telegram & Churchill’s Iron Curtain Speech',
    specTag: 'Part 1.2 • Iron Curtain', lessonIndex: 1, stageNum: 3,
    catalyst: 'Haunted by 27 million war dead, Stalin installed loyal Moscow-backed regimes via "salami tactics" across Poland, Romania, and Bulgaria.',
    turningPoint: 'George Kennan’s Long Telegram urged patient containment, and in March 1946 Winston Churchill warned an "Iron Curtain" divided Europe.',
    impact: 'Stalin denounced Churchill as a warmonger, locking East and West into competing ideological camps.',
    bridgeToNext: 'Hungary and Czechoslovakia fell next—while Yugoslavia defied Moscow.',
    keyAgents: ['George Kennan', 'Winston Churchill', 'Joseph Stalin'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt1', stream: 'origins_1945_49', date: 'Feb–Jun 1948', shortDate: '1948',
    shortTitle: 'Prague Coup vs Tito Split',
    title: '1948 Czechoslovakian Coup & Marshal Tito’s Defiance in Yugoslavia',
    specTag: 'Part 1.2 • Satellite Takeover & Tito', lessonIndex: 1, stageNum: 5,
    catalyst: 'Communists seized power in Prague in February 1948 while Jan Masaryk fell to his death, horrifying Western democracies.',
    turningPoint: 'Months later, self-liberated Yugoslav leader Josip Broz Tito refused Stalin’s economic orders and survived expulsion from Cominform.',
    impact: 'Proved Moscow dominated states where the Red Army stood, yet cracked monolithic communist unity outside Soviet military reach.',
    bridgeToNext: 'America responded across Europe with Containment dollars and arms.',
    keyAgents: ['Josip Broz Tito', 'Klement Gottwald', 'Joseph Stalin'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L3 (idx 2)
  {
    era: 'kt1', stream: 'origins_1945_49', date: 'Mar–Jun 1947', shortDate: '1947',
    shortTitle: 'Truman Doctrine & Marshall Aid',
    title: 'US Containment Policy: Truman Doctrine (1947) & Marshall Plan Billions',
    specTag: 'Part 1.3 • Containment', lessonIndex: 2, stageNum: 2,
    catalyst: 'Exhausted Britain could no longer fund Greece and Turkey against communist rebels in early 1947.',
    turningPoint: 'Truman pledged $400m to defend "free peoples" and George Marshall rolled out $13bn in European economic recovery aid.',
    impact: 'Ended US isolationism forever, revitalised Western European industry, and convinced Stalin Washington was buying an anti-Soviet sphere.',
    bridgeToNext: 'Moscow banned satellite states from accepting Marshall dollars.',
    keyAgents: ['Harry S. Truman', 'George Marshall', 'Ernest Bevin'],
    vocabIdx: [0, 1, 2, 6],
  },
  {
    era: 'kt1', stream: 'origins_1945_49', date: 'Sep 1947–Jan 1949', shortDate: '1947–1949',
    shortTitle: 'Cominform & Comecon Formed',
    title: 'Soviet Retaliation: Cominform (1947) & Comecon Trade Bloc (1949)',
    specTag: 'Part 1.3 • Soviet Blocs', lessonIndex: 2, stageNum: 5,
    catalyst: 'Condemning the Marshall Plan as "dollar imperialism", Moscow banned Poland and Czechoslovakia from attending Paris aid talks.',
    turningPoint: 'Stalin founded Cominform (1947) to discipline foreign communist parties and Comecon (1949) to bind satellite economies to Moscow.',
    impact: 'Split Europe visibly into two sealed political and economic systems across the Elbe.',
    bridgeToNext: 'Divided Germany soon erupted into the first open superpower standoff.',
    keyAgents: ['Andrei Zhdanov', 'Joseph Stalin', 'Eastern Satellite Leaders'],
    vocabIdx: [3, 4, 5],
  },
  // L4 (idx 3)
  {
    era: 'kt1', stream: 'origins_1945_49', date: 'Jun 1948–May 1949', shortDate: '1948–1949',
    shortTitle: 'Berlin Blockade & Airlift',
    title: 'Berlin Blockade & Western Airlift Defeat Stalin’s Squeeze Without War',
    specTag: 'Part 1.3 • Berlin Airlift', lessonIndex: 3, stageNum: 3,
    catalyst: 'Merging Western zones into Bizonia and launching the stable Deutsche Mark triggered Stalin to seal Berlin’s roads, rails, and canals.',
    turningPoint: 'Over eleven months, American and British pilots flew 277,000 sorties carrying 2.3 million tons of coal and food into West Berlin.',
    impact: 'Outmanoeuvred without shooting unarmed planes, Stalin lifted the blockade on 12 May 1949 in humiliating retreat.',
    bridgeToNext: 'Germany split permanently as Western democracies built NATO.',
    keyAgents: ['Gail Halvorsen', 'Lucius Clay', 'Joseph Stalin'],
    vocabIdx: [0, 1, 2, 3, 4],
  },
  {
    era: 'kt1', stream: 'origins_1945_49', date: 'Apr–Oct 1949', shortDate: '1949',
    shortTitle: 'Two Germanies & NATO Born',
    title: 'Division of Germany (FRG & GDR) & Signing of NATO Treaty (April 1949)',
    specTag: 'Part 1.3 • Germany & NATO', lessonIndex: 3, stageNum: 5,
    catalyst: 'Berlin’s blockade convinced Western Europe and North America that permanent military deterrence was essential.',
    turningPoint: 'Twelve nations founded NATO in April 1949 under Article 5 collective defence, followed by West Germany (FRG) and East Germany (GDR).',
    impact: 'Committed US soldiers permanently to European defence just months before Stalin exploded the USSR’s first atomic bomb.',
    bridgeToNext: 'Weeks later, communist victory in China carried the Cold War deep into Asia.',
    keyAgents: ['12 NATO States', 'Konrad Adenauer', 'Walter Ulbricht'],
    vocabIdx: [6, 7],
  },
  // L5 (idx 4)
  {
    era: 'kt2', stream: 'asia_space_arms', date: 'Oct 1949–Feb 1950', shortDate: '1949–1950',
    shortTitle: 'Mao’s China & Moscow Pact',
    title: 'Mao’s 1949 Communist Revolution in China & 1950 Sino-Soviet Treaty',
    specTag: 'Part 2.1 • China', lessonIndex: 4, stageNum: 1,
    catalyst: 'Mao Zedong’s communist armies drove US-backed Nationalists onto Taiwan, proclaiming the People’s Republic of China on 1 October 1949.',
    turningPoint: 'In February 1950 Mao and Stalin signed the Sino-Soviet Treaty uniting 500 million Chinese people with Soviet industrial and defence aid.',
    impact: 'Critics accused Truman of "losing China", pushing Washington toward global military rearmament under NSC-68.',
    bridgeToNext: 'Within four months, Soviet-backed North Korean troops crossed the 38th Parallel.',
    keyAgents: ['Mao Zedong', 'Joseph Stalin', 'Chiang Kai-shek'],
    vocabIdx: [0, 1],
  },
  {
    era: 'kt2', stream: 'asia_space_arms', date: 'Jun 1950–Jul 1953', shortDate: '1950–1953',
    shortTitle: 'Korean War & Stalemate',
    title: 'Korean War: North Korean Invasion, UN Inchon Counter-Attack, China Entry & Armistice',
    specTag: 'Part 2.1 • Korea', lessonIndex: 4, stageNum: 5,
    catalyst: 'While the USSR boycotted the UN Security Council, North Korea invaded South Korea in June 1950, nearly capturing the whole peninsula.',
    turningPoint: 'General MacArthur’s daring September 1950 Inchon landings pushed northward to China’s Yalu River—provoking 300,000 Chinese troops to intervene.',
    impact: 'Two years of brutal stalemate killed three million people before the July 1953 Panmunjom armistice restored the 38th Parallel border.',
    bridgeToNext: 'Meanwhile, French rule collapsed in Vietnam under Domino Theory eyes.',
    keyAgents: ['Kim Il-sung', 'General MacArthur', 'Chinese Volunteers'],
    vocabIdx: [2, 3, 5, 6, 7],
  },
  // L6 (idx 5)
  {
    era: 'kt2', stream: 'asia_space_arms', date: 'May–Jul 1954', shortDate: '1954',
    shortTitle: 'Dien Bien Phu & Geneva',
    title: 'French Defeat at Dien Bien Phu (May 1954) & Geneva Accords Splitting Vietnam',
    specTag: 'Part 2.2 • Indochina', lessonIndex: 5, stageNum: 2,
    catalyst: 'Despite America funding eighty per cent of France’s war and Eisenhower warning of his "Domino Theory", Ho Chi Minh’s Viet Minh fought on.',
    turningPoint: 'General Võ Nguyên Giáp crushed French forces at Dien Bien Phu in May 1954, producing the July 1954 Geneva Accords.',
    impact: 'Vietnam divided provisionally at the 17th Parallel pending 1956 polls while Laos and Cambodia gained independence.',
    bridgeToNext: 'South Vietnamese dictator Ngo Dinh Diem cancelled those elections, sparking revolt.',
    keyAgents: ['Ho Chi Minh', 'General Võ Nguyên Giáp', 'Dwight D. Eisenhower'],
    vocabIdx: [0, 1, 2, 3, 4, 5],
  },
  {
    era: 'kt2', stream: 'asia_space_arms', date: '1956–1963', shortDate: '1956–1963',
    shortTitle: 'Vietcong & US Advisers',
    title: 'Rise of the Vietcong Guerrillas & Escalating US Military Involvement',
    specTag: 'Part 2.2 • Early Vietnam', lessonIndex: 5, stageNum: 4,
    catalyst: 'Cancelling 1956 reunification votes and oppressing Buddhist peasants pushed South Vietnamese rebels to form the Vietcong in 1960.',
    turningPoint: 'Supplied down the Ho Chi Minh Trail, Vietcong guerrillas survived in tunnels as US military advisers climbed from 900 under Eisenhower to 16,300 under Kennedy.',
    impact: 'Locked American Cold War prestige into defending Saigon just before wider escalation.',
    bridgeToNext: 'Simultaneously, terrifying missiles and satellites reshaped Europe and space.',
    keyAgents: ['Ngo Dinh Diem', 'Vietcong Insurgents', 'John F. Kennedy'],
    vocabIdx: [6, 7],
  },
  // L7 (idx 6)
  {
    era: 'kt2', stream: 'asia_space_arms', date: '1953–1960', shortDate: '1953–1960',
    shortTitle: 'Warsaw Pact, ICBMs & MAD',
    title: 'Warsaw Pact (1955), Thermonuclear H-Bombs, ICBMs & Polaris Submarines',
    specTag: 'Part 2.3 • Arms Race', lessonIndex: 6, stageNum: 3,
    catalyst: 'Soviet H-bomb tests (1953) and West Germany joining NATO (May 1955) led Moscow to bind eight states into the Warsaw Pact.',
    turningPoint: 'Soviet R-7 ICBMs (1957) shrank attack warning to thirty minutes while US submerged Polaris submarines (1960) guaranteed unstoppable second strike.',
    impact: 'Created Mutually Assured Destruction (MAD), making direct nuclear war suicidal yet haunting every summit.',
    bridgeToNext: 'The exact rockets built for ICBMs also fired mankind into orbit.',
    keyAgents: ['Warsaw Pact States', 'US Polaris Crews', 'Missile Engineers'],
    vocabIdx: [0, 1, 2, 3, 4],
  },
  {
    era: 'kt2', stream: 'asia_space_arms', date: '1957–1969', shortDate: '1957–1969',
    shortTitle: 'Sputnik, Gagarin & Apollo',
    title: 'Space Race Shockwaves: Sputnik (1957), Yuri Gagarin (1961) & Apollo Moon Landing',
    specTag: 'Part 2.3 • Space Race', lessonIndex: 6, stageNum: 5,
    catalyst: 'In October 1957 Sputnik 1 stunned Americans with overhead Soviet beeps, followed in April 1961 by Yuri Gagarin’s Vostok 1 orbit.',
    turningPoint: 'President Kennedy pledged the Apollo programme to land Americans on the Moon—triumphing on 20 July 1969 after Valentina Tereshkova and NASA mathematician Katherine Johnson reshaped spaceflight.',
    impact: 'Turned science, schooling, and lunar prestige into decisive battlefields of superpower legitimacy.',
    bridgeToNext: 'Meanwhile, Stalin’s death in 1953 briefly promised calmer diplomacy—or did it?',
    keyAgents: ['Yuri Gagarin', 'Valentina Tereshkova', 'Katherine Johnson'],
    vocabIdx: [5, 6, 7],
  },
  // L8 (idx 7)
  {
    era: 'kt2', stream: 'crises_1956_62', date: 'Feb–Nov 1956', shortDate: '1956',
    shortTitle: '‘Thaw’ & Hungarian Uprising',
    title: 'Khrushchev’s ‘Thaw’, Secret Speech & Soviet Crushing of Hungary (Nov 1956)',
    specTag: 'Part 2.4 • Hungary 1956', lessonIndex: 7, stageNum: 3,
    catalyst: 'Khrushchev preached "peaceful coexistence" and exposed Stalin’s crimes in his February 1956 Secret Speech, inspiring Budapest protests.',
    turningPoint: 'When reformist PM Imre Nagy announced free elections and quit the Warsaw Pact—while Suez distracted Britain and France—Soviet tanks stormed Budapest on 4 November.',
    impact: 'Killed over 2,500 Hungarians, executed Nagy, and proved the West would not risk nuclear war behind the Iron Curtain.',
    bridgeToNext: 'Brief 1959 Camp David warmth collapsed over Siberia in May 1960.',
    keyAgents: ['Nikita Khrushchev', 'Imre Nagy', 'Hungarian Fighters'],
    vocabIdx: [0, 1, 2, 3, 4, 5],
  },
  {
    era: 'kt2', stream: 'crises_1956_62', date: 'May 1960', shortDate: 'May 1960',
    shortTitle: 'U-2 Crisis & Paris Collapse',
    title: 'Downing of Gary Powers’ U-2 Spy Plane & Collapse of Paris Peace Summit (1960)',
    specTag: 'Part 2.4 • U-2 Crisis', lessonIndex: 7, stageNum: 5,
    catalyst: 'Fourteen days before the May 1960 Paris Peace Summit, a Soviet missile downed CIA pilot Gary Powers over Sverdlovsk.',
    turningPoint: 'Washington lied about a lost NASA weather plane until Khrushchev unveiled Powers alive and walked out of Paris when Eisenhower refused an apology.',
    impact: 'Killed the 1950s Thaw overnight, leaving Berlin and nuclear disputes unresolved for young President Kennedy.',
    bridgeToNext: 'Within a year, East Germans streamed west through Berlin at record speed.',
    keyAgents: ['Francis Gary Powers', 'Dwight D. Eisenhower', 'Nikita Khrushchev'],
    vocabIdx: [6, 7],
  },
  // L9 (idx 8)
  {
    era: 'kt3', stream: 'crises_1956_62', date: '13 Aug 1961', shortDate: 'Aug 1961',
    shortTitle: 'Building of the Berlin Wall',
    title: 'Refugee Brain Drain, Vienna Ultimatum & Construction of the Berlin Wall',
    specTag: 'Part 3.1 • Berlin Wall', lessonIndex: 8, stageNum: 3,
    catalyst: 'With 2.7 million skilled East Germans escaping through West Berlin and Khrushchev’s Vienna ultimatum failing to scare Kennedy, Ulbricht feared collapse.',
    turningPoint: 'Just after midnight on 13 August 1961, East German soldiers sealed West Berlin with barbed wire, soon replaced by a 96-mile concrete death strip.',
    impact: 'Severed families overnight while stopping West Berlin from triggering immediate war.',
    bridgeToNext: 'Superpower armour soon met barrel-to-barrel at Checkpoint Charlie.',
    keyAgents: ['Walter Ulbricht', 'Nikita Khrushchev', 'Berlin Families'],
    vocabIdx: [0, 1, 2, 3, 4, 6],
  },
  {
    era: 'kt3', stream: 'crises_1956_62', date: 'Oct 1961–Jun 1963', shortDate: '1961–1963',
    shortTitle: 'Checkpoint Charlie & JFK Speech',
    title: 'Kennedy’s Response, Checkpoint Charlie Tanks & "Ich bin ein Berliner" Impact',
    specTag: 'Part 3.1 • Wall Impact', lessonIndex: 8, stageNum: 5,
    catalyst: 'Privately noting "a wall is a hell of a lot better than a war", Kennedy left East Berlin intact yet reinforced West Berlin’s garrison.',
    turningPoint: 'US and Soviet tanks faced off for sixteen hours at Checkpoint Charlie (Oct 1961) before back-channel talks cooled Berlin; in June 1963 JFK spoke to cheering crowds.',
    impact: 'Stabilised Europe’s border yet inflicted an unforgettable global propaganda defeat on Soviet communism.',
    bridgeToNext: 'Shut out in Berlin, Khrushchev soon risked a bold nuclear move in Cuba.',
    keyAgents: ['John F. Kennedy', 'US & Soviet Tank Crews', 'West Berliners'],
    vocabIdx: [5, 7],
  },
  // L10 (idx 9)
  {
    era: 'kt3', stream: 'crises_1956_62', date: '1959–Oct 1962', shortDate: '1959–1962',
    shortTitle: 'Castro, Bay of Pigs & U-2 Alert',
    title: 'Castro’s 1959 Revolution, Bay of Pigs Fiasco (1961) & Secret Cuban Missiles',
    specTag: 'Part 3.2 • Cuba Origins', lessonIndex: 9, stageNum: 3,
    catalyst: 'Castro’s 1959 seizure of US sugar/oil assets and April 1961’s failed CIA Bay of Pigs invasion drove Havana openly toward Moscow.',
    turningPoint: 'On 14 October 1962, US U-2 spy planes exposed secret Soviet nuclear pads in Cuba placed to defend Castro and balance US Jupiter missiles in Turkey.',
    impact: 'Cut East Coast US warning time to minutes, triggering secret White House ExComm deliberations.',
    bridgeToNext: 'Thirteen agonising days brought humanity to the nuclear brink.',
    keyAgents: ['Fidel Castro', 'ExComm Advisers', 'U-2 Pilots'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt3', stream: 'crises_1956_62', date: '16 Oct 1962–Aug 1963', shortDate: '1962–1963',
    shortTitle: '13 Days, Blockade, Hotline & Ban',
    title: 'Thirteen Days, Naval Blockade, Vasili Arkhipov, Hotline & 1963 Test Ban Treaty',
    specTag: 'Part 3.2 • Cuban Missile Crisis', lessonIndex: 9, stageNum: 5,
    catalyst: 'Kennedy imposed a naval quarantine on 22 October while Soviet submarine officer Vasili Arkhipov vetoed launching a nuclear torpedo on Black Saturday.',
    turningPoint: 'Robert Kennedy traded a public US pledge not to invade Cuba and secret removal of Turkey missiles for Khrushchev’s Cuban missile withdrawal.',
    impact: 'Frightened superpowers quickly built the 1963 Moscow–Washington Hotline and signed the August 1963 Limited Test Ban Treaty.',
    bridgeToNext: 'Yet inside Eastern Europe, calls for human freedom erupted again in 1968.',
    keyAgents: ['Vasili Arkhipov', 'Kennedy & Khrushchev', 'Robert Kennedy'],
    vocabIdx: [3, 4, 5, 6, 7],
  },
  // L11 (idx 10)
  {
    era: 'kt3', stream: 'prague_detente', date: 'Jan–Aug 1968', shortDate: 'Spring–Aug 1968',
    shortTitle: 'Prague Spring & Tank Invasion',
    title: 'Dubček’s ‘Socialism with a Human Face’ Crushed by Warsaw Pact Invasion (Aug 1968)',
    specTag: 'Part 3.3 • Prague Spring', lessonIndex: 10, stageNum: 3,
    catalyst: 'Replacing Novotný in January 1968, Alexander Dubček ended press censorship under his April Action Programme while keeping Czechoslovakia in the Warsaw Pact.',
    turningPoint: 'Alarmed by uncensored manifestos like Two Thousand Words, Brezhnev sent 500,000 Warsaw Pact troops (Romania refusing) into Prague on 20 August 1968.',
    impact: 'Dubček ordered soldiers not to shoot, sparing massive slaughter yet ending Czechoslovak reform in humiliating Moscow surrender.',
    bridgeToNext: 'Moscow then enshrined permanent invasion powers in a new doctrine.',
    keyAgents: ['Alexander Dubček', 'Czech Citizens', 'Warsaw Pact Troops'],
    vocabIdx: [0, 1, 2, 3, 4, 5],
  },
  {
    era: 'kt3', stream: 'prague_detente', date: 'Nov 1968–1971', shortDate: '1968–1971',
    shortTitle: 'Brezhnev Doctrine & Bloc Split',
    title: 'Brezhnev Doctrine, Husák’s Normalisation & Worldwide Communist Split',
    specTag: 'Part 3.3 • Brezhnev Doctrine', lessonIndex: 10, stageNum: 4,
    catalyst: 'Moscow needed an ideological rule justifying why it crushed an ally that had never left the Warsaw Pact.',
    turningPoint: 'The November 1968 Brezhnev Doctrine claimed Moscow could invade any socialist state abandoning one-party rule, backed by Gustáv Husák’s harsh normalisation purge.',
    impact: 'Western nations stayed out, yet Romania, Yugoslavia, Western communists, and Mao’s China furiously split from Soviet control.',
    bridgeToNext: 'Chinese fear of Moscow’s doctrine soon helped open surprising 1972 diplomacy.',
    keyAgents: ['Leonid Brezhnev', 'Gustáv Husák', 'Nicolae Ceaușescu'],
    vocabIdx: [6, 7],
  },
  // L12 (idx 11)
  {
    era: 'kt3', stream: 'prague_detente', date: '1968–1972', shortDate: '1968–1972',
    shortTitle: 'Tension, Dissidents & Ostpolitik',
    title: 'Proxy Tension, KGB Human Rights Abuses, Dissidents & Brandt’s Ostpolitik',
    specTag: 'Part 3.4 • Tension & Human Rights', lessonIndex: 11, stageNum: 2,
    catalyst: 'Despite nuclear parity, superpower arms backed rivals in Vietnam and the Middle East while the KGB locked Soviet critics in camps and psychiatric wards.',
    turningPoint: 'Brave dissidents Andrei Sakharov, Aleksandr Solzhenitsyn, and Natalya Gorbanevskaya spread samizdat truths even as Willy Brandt’s Ostpolitik secured the 1971 Berlin Agreement.',
    impact: 'Kept sharp moral mistrust alive in public debate while diplomatic hurdles in Germany eased ahead of 1972 talks.',
    bridgeToNext: 'Shared economic fatigue and Nixon’s China visit now unlocked SALT I.',
    keyAgents: ['Andrei Sakharov', 'Natalya Gorbanevskaya', 'Willy Brandt'],
    vocabIdx: [1, 2, 3, 4, 5],
  },
  {
    era: 'kt3', stream: 'prague_detente', date: 'Feb–May 1972', shortDate: '1972',
    shortTitle: 'China Visit & SALT I Détente',
    title: 'Reasons for Détente: Nixon’s China Trip & May 1972 SALT I Moscow Summit',
    specTag: 'Part 3.4 • Détente & SALT I', lessonIndex: 11, stageNum: 5,
    catalyst: 'Drained by Vietnam costs, Soviet economic stagnation, grain shortages, and Nixon’s February 1972 trip to Mao’s Beijing, both sides sought arms control.',
    turningPoint: 'In May 1972, Nixon and Brezhnev met in Moscow to sign SALT I—freezing ICBMs and submarine launchers alongside the defensive ABM Treaty.',
    impact: 'Marked the historic high point of 1945–1972 Détente—lowering nuclear clash risks without banning multi-warhead MIRVs or ending human rights friction.',
    bridgeToNext: 'Synthesise causes, turning points, and restraint across 1945–1972.',
    keyAgents: ['Richard Nixon', 'Leonid Brezhnev', 'Henry Kissinger'],
    vocabIdx: [0, 6, 7],
  },
];

function buildTimelineSidecar() {
  const milestones = RAW_MILESTONES.map((m, i) => {
    const lesson = unitData.lessons[m.lessonIndex];
    const blk = lesson.narrative_blocks[m.stageNum - 1];
    const st = lesson.workbook_stages[m.stageNum - 1];
    const eraMap = ERA_MAPS[m.era];
    const resolvedImg = blk.image || lesson.banner_image;
    const keyTerms = (m.vocabIdx || [])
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
      id: `aqa_cold_war_ms_${String(i + 1).padStart(2, '0')}`,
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
    courseTitle: 'Conflict and Tension between East and West, 1945–1972',
    eyebrow: 'AQA GCSE 8145/1B/C (PAPER 1B) • CHRONOLOGICAL & 4-STRAND THEMATIC TIMELINE • 24 MILESTONES',
    beatLabels: {
      catalyst: '1. Trigger / Cause',
      turningPoint: '2. Key Crisis / Turning Point',
      impact: '3. International Consequence (Q3/Q4)',
      bridgeBadge: '🔗 Chronological Bridge',
    },
    streamFilters: [
      { id: 'origins_1945_49', label: 'Origins & Containment (1945–49)' },
      { id: 'asia_space_arms', label: 'Asia, Arms & Space Race (1949–69)' },
      { id: 'crises_1956_62', label: 'Hungary, Berlin Wall & Cuba (1956–62)' },
      { id: 'prague_detente', label: 'Prague, Human Rights & SALT I (1968–72)' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'Part 1',
        badge: 'PART 1 (KT1)',
        pillLabel: 'Part 1: Origins (1945–1949)',
        title: 'Part 1: The origins of the Cold War, 1945–1949',
        color: '#1d4ed8',
        accent: '#2563eb',
        softBg: '#eff6ff',
        softBorder: '#bfdbfe',
      },
      {
        id: 'kt2',
        code: 'Part 2',
        badge: 'PART 2 (KT2)',
        pillLabel: 'Part 2: Development (1949–1960)',
        title: 'Part 2: The development of the Cold War, 1949–1960',
        color: '#047857',
        accent: '#059669',
        softBg: '#ecfdf5',
        softBorder: '#a7f3d0',
      },
      {
        id: 'kt3',
        code: 'Part 3',
        badge: 'PART 3 (KT3)',
        pillLabel: 'Part 3: Transformation (1961–1972)',
        title: 'Part 3: Transformation of the Cold War, 1961–1972',
        color: '#b91c1c',
        accent: '#dc2626',
        softBg: '#fef2f2',
        softBorder: '#fecaca',
      },
    ],
    milestones,
  };
}

// ============================================================================
// 2. CLASSROOM SPOTLIGHT STAGE ANSWERS (60 Stages, ZERO (), <= 20w Clauses)
// ============================================================================
const STEM_FAMILIES = [
  [
    { badge: 'CAUSAL DRIVER', stem: 'Driven by ____________, superpower leaders chose to' },
    { badge: 'KEY MECHANISM', stem: 'Through ____________ and ____________, East-West tension' },
    { badge: 'DIRECT IMPACT', stem: 'Consequently, ____________ reshaped superpower relations by' },
  ],
  [
    { badge: 'CONTRASTING VIEW', stem: 'Whereas ____________ pushed for ____________, ____________ instead' },
    { badge: 'TURNING POINT', stem: 'Once ____________ occurred, Cold War rivalry rapidly' },
    { badge: 'SIGNIFICANCE', stem: 'This proved decisive for ____________ by demonstrating' },
  ],
  [
    { badge: 'CRISIS TRIGGER', stem: 'Triggered by ____________, policymakers in Moscow and Washington' },
    { badge: 'DIPLOMATIC SHIFT', stem: 'By combining ____________ with ____________, rival blocs' },
    { badge: 'LONG-TERM LEGACY', stem: 'Over time, ____________ hardened division by' },
  ],
  [
    { badge: 'CORE FEATURE', stem: 'A central motive behind ____________ was ____________, which' },
    { badge: 'FLASHPOINT TEST', stem: 'Confronted with ____________, rival powers responded by' },
    { badge: 'CONSEQUENCE', stem: 'For ordinary citizens in ____________, this meant' },
  ],
  [
    { badge: 'STRATEGIC DILEMMA', stem: 'Faced with ____________, ____________ gambled on' },
    { badge: 'LINKED FACTORS', stem: 'Connecting ____________ directly to ____________ explains why' },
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
          bullet: 'Completes the Cold War arc from 1945 Potsdam and Hiroshima to SALT I Détente in May 1972',
        });
      }

      if (prevWb) {
        context.push({
          hint: `Builds on Stage ${stageNum - 1}`,
          bullet: `Links back to ${capWords(prevWb.title, 6)} → trace how tension escalated across phases`,
        });
      } else {
        context.push({
          hint: `AQA Paper 1B ${lesson.prefix}`,
          bullet: `Anchor specific names and dates from ${stripParens(wb.date)} for top AO1 and AO2 marks`,
        });
      }

      const stems = STEM_FAMILIES[(lIdx * 2 + sIdx) % STEM_FAMILIES.length];
      const watchOut = capWords(
        `Stay strictly inside ${wb.date} and link ${cueTerms[0]} directly to superpower tension`,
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
    1: { label: 'Part 1: Origins 1945–49', dateChip: '1945–1949', side: 'left', color: '#1d4ed8', search: 'Yalta' },
    2: { label: 'Part 2: Development 1949–60', dateChip: '1949–1960', side: 'right', color: '#047857', search: 'Korea' },
    3: { label: 'Part 3: Transformation 1961–72', dateChip: '1961–1972', side: 'left', color: '#b91c1c', search: 'Cuba' },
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
          const tagPool = ['Source', 'Utility', 'Account', 'Essay'];
          const r4Label =
            cIdx === 0
              ? trunc(`${descItems[0] || st.title} → ${descItems[1] || 'Tension'}`, 46)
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
          gloss: g.stages.map((si) => lesson.narrative_blocks[si].level_4 || '').join(' '),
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
    optionCode: '8145/1B/C',
    paperType: 'AQA Paper 1B',
    paperLabel: 'AQA Paper 1 · Section B (Wider World Depth Study)',
    courseTitle: 'Conflict and Tension between East and West, 1945–1972',
    examDateBoundary: '1945–1972',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1B/C). Independent educational resource — not endorsed by AQA.',
    contextBoundaryNote:
      'Covers East–West relations from Yalta, Potsdam, and the 1945 atomic bomb through Asia, Hungary, Berlin, Cuba, and Prague strictly to Détente and SALT I in May 1972.',
    root: {
      id: 'root',
      tier: 0,
      label: 'East & West 1945–72',
      subLabel: 'AQA 8145/1B/C',
      dateChip: '1945–1972',
      gloss:
        'Twenty-seven Cold War years from 1945 summits and Hiroshima through European containment, Asia (China, Korea, Vietnam), Arms and Space Races, Hungary, Berlin Wall, Cuban Missile Crisis, Prague Spring, Soviet dissidents, and May 1972 SALT I.',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/aqa_cold_war.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: 'Feb–Aug 1945',
      event: 'Yalta, Potsdam & the Hiroshima/Nagasaki Atomic Bombs',
      significance:
        'Roosevelt, Churchill, and Stalin compromised on German zones and Poland at Yalta; Truman’s Potsdam firmness and atomic bombs ended wartime trust.',
    },
    {
      year: '1945–1948',
      event: 'Iron Curtain, Satellite Takeover & Tito’s Split in Yugoslavia',
      significance:
        'Stalin enforced loyal Eastern bloc satellites via salami tactics culminating in Prague 1948, yet self-liberated Yugoslavia under Tito defied Moscow.',
    },
    {
      year: '1947–1949',
      event: 'Truman Doctrine, Marshall Plan, Cominform & Comecon',
      significance:
        'US containment poured $400m military aid and $13bn economic aid into Europe; Stalin banned satellites and formed Cominform (1947) and Comecon (1949).',
    },
    {
      year: 'Jun 1948–May 1949',
      event: 'Berlin Blockade, Airlift, Two Germanies & NATO',
      significance:
        'Western airlifts flew 2.3m tons to defeat Stalin’s blockade without war, cementing NATO (April 1949), West Germany (FRG), and East Germany (GDR).',
    },
    {
      year: '1949–1953',
      event: 'Mao’s 1949 China Revolution, Sino-Soviet Pact & Korean War',
      significance:
        'Mao’s victory and February 1950 Soviet treaty alarmed Washington before North Korea invaded South Korea, drawing UN/Inchon forces, China, and a 1953 armistice.',
    },
    {
      year: '1954–1963',
      event: 'Dien Bien Phu (1954), Geneva Accords, Vietcong & US Involvement',
      significance:
        'France’s defeat split Vietnam at the 17th Parallel; Diem cancelling 1956 polls triggered Vietcong guerrilla war and US advisers rising from 900 to 16,300.',
    },
    {
      year: '1955–1969',
      event: 'Warsaw Pact (1955), ICBMs, Polaris & Space Race (Sputnik to Apollo)',
      significance:
        'West Germany in NATO triggered the Warsaw Pact; ICBMs and Polaris built MAD terror while Sputnik (1957) and Yuri Gagarin (1961) pushed Apollo to the Moon (1969).',
    },
    {
      year: '1956–1960',
      event: 'Khrushchev’s ‘Thaw’, Hungary (1956) & the U-2 Crisis (1960)',
      significance:
        'Khrushchev crushed Imre Nagy’s Hungary with 4,000 tanks when it left the Warsaw Pact, and walked out of Paris in 1960 over Gary Powers’ CIA U-2 spy plane.',
    },
    {
      year: '1961–1963',
      event: 'Berlin Wall (Aug 1961) & Cuban Missile Crisis (Oct 1962)',
      significance:
        'Berlin’s 2.7m refugee bleed closed behind concrete; Cuba’s thirteen days nearly sparked nuclear war until a blockade, secret Turkey swap, Hotline, and Test Ban followed.',
    },
    {
      year: '1968–May 1972',
      event: 'Prague Spring, Brezhnev Doctrine, Human Rights & SALT I Détente',
      significance:
        '500,000 Warsaw Pact troops crushed Dubček’s reforms under the Brezhnev Doctrine; despite Sakharov/dissident abuses, China, Vietnam, and parity led to May 1972 SALT I.',
    },
  ];

  const fences = {
    1: {
      fence: '1945–1949',
      warn: 'Part 1 covers 1945–49 strictly: Yalta, Potsdam, atom bombs, Iron Curtain, Tito’s Yugoslavia, Truman Doctrine, Marshall Plan, Cominform/Comecon, Berlin Airlift, and NATO.',
    },
    2: {
      fence: '1949–1960',
      warn: 'Part 2 tracks 1949–60 Cold War globalisation: China 1949, Korea (1950–53), Dien Bien Phu & early Vietnam, Warsaw Pact, Arms/Space Race, Hungary (1956), and U-2/Paris (1960).',
    },
    3: {
      fence: '1961–May 1972',
      warn: 'Part 3 ends cleanly with Détente and SALT I in May 1972—NEVER stray into post-1972 events (no 1979 Afghanistan, Reagan, Gorbachev, or 1989–91)!',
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
            lensType: 'AQA Paper 1 Sec B (8145/1B/C)',
            points: [
              { label: 'Q1 Source Inference (4m)', text: `Combine 1–2 concrete details from Source A with contextual knowledge on ${lesson.workbook_stages[0].title.toLowerCase()}.` },
              { label: 'Q2 Utility of Sources B & C (12m)', text: `Evaluate content, provenance (at exact date), and own knowledge on BOTH sources plus a verdict.` },
              { label: 'Q3 Write an Account (8m)', text: `Trace 2–3 linked causal phases showing how events increased international Cold War tension.` },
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
            lensType: 'AQA Paper 1 Sec B (8145/1B/C)',
            points: [
              { label: 'Q2 Utility (12m)', text: `Never criticise a source anachronistically for events after its date; explain cartoon message seriously.` },
              { label: 'Q3 Account (8m)', text: `Connect turning points across ${lesson.visual_story_sheet.datesBadge} to wider superpower crisis.` },
              { label: 'Q4 Statement Essay (16m + 4 SPaG)', text: `Weigh the named factor against 2+ other factors with causal links and a sustained verdict.` },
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
    optionCode: '8145/1B/C',
    paperLabel: 'AQA Paper 1 · Section B (Wider World Depth Study)',
    courseTitle: 'Conflict and Tension between East and West, 1945–1972',
    examDateBoundary: '1945–1972',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1B/C). Independent educational resource — not endorsed by AQA.',
    nonExaminedContextNote:
      'Post-1972 Cold War events (Helsinki 1975, Afghanistan 1979, Reagan, Gorbachev, and 1989–91) sit strictly outside AQA Option 8145/1B/C.',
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
    let safeguard = null;
    if (idx === 0) {
      safeguard = 'Present Hiroshima and Nagasaki atomic devastation with solemn dignity, weighing military arguments alongside profound civilian human suffering.';
    } else if (idx === 4 || idx === 5) {
      safeguard = 'Present civilian devastation in Korea and Vietnam alongside anti-colonial Vietnamese and Asian perspectives without dehumanising any population.';
    } else if (idx === 7 || idx === 10 || idx === 11) {
      safeguard = 'Teach Hungarian (1956) and Czechoslovak (1968) crackdowns plus Soviet dissidents’ persecution with solemn respect for human dignity and freedom of conscience.';
    }
    lessonsObj[l.id] = {
      curriculum_link: l.teacher_notes.curriculum_link,
      discussion_question: l.enquiry,
      discussion_guidance: l.narrative_blocks[4].level_4,
      misconceptions: l.teacher_notes.misconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality: safeguard,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'AQA GCSE (9–1) History Paper 1 Section B Option BC: Conflict and Tension between East and West, 1945–1972 (8145/1B/C).',
      disciplinary_threads:
        'Strict AQA Paper 1B Tariffs (40 marks + 4 SPaG = 44 marks, 60 mins): Q1 Source A supports/opposes — How do you know? (4m), Q2 How useful are Sources B and C? (12m), Q3 Write an account of how X became an international crisis (8m), Q4 Statement evaluation essay (16m + 4 SPaG).',
      non_specialist_summary:
        'AQA Option 1B/C traces East–West conflict from 1945 to May 1972: Part 1 Origins (Yalta, Potsdam, Atom Bomb, Iron Curtain & Yugoslavia, Truman Doctrine, Marshall Plan, Cominform/Comecon, Berlin Airlift & NATO), Part 2 Development (China 1949, Korea, French Indochina & Vietnam, Arms & Space Race, Hungary 1956, U-2 Crisis 1960), and Part 3 Transformation (Berlin Wall 1961, Cuba 1962, Prague Spring 1968 & Brezhnev Doctrine, Soviet human rights dissidents & SALT I Détente 1972).',
    },
    lessons: lessonsObj,
  };
}

// ============================================================================
// 6. PLENARY ARENA CORNERS, STANDOFFS & UNSEEN MOCK BANK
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
 * ARENA FOUR CORNERS: Conflict and Tension between East and West, 1945–1972 (aqa_cold_war)
 * 12 Curated Evaluative Historical Debates across Parts 1–3 (AQA 8145/1B/C).
 */
export const AQA_COLD_WAR_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

const STANDOFF_DEBATES = [
  {
    prompt: 'Who bore more responsibility for fracturing the Grand Alliance in 1945: Truman’s Atomic Firmness or Stalin’s Post-War Demands?',
    left: { name: 'Historian A: Revisionist Lens', title: 'Truman & Atomic Diplomacy', points: ['Replacing Roosevelt, Truman used atomic intimidation at Potsdam and later Hiroshima/Nagasaki.', 'Abruptly halting US Lend-Lease deepened Moscow’s suspicion of Western encirclement.'] },
    right: { name: 'Historian B: Traditionalist Lens', title: 'Stalin’s Polish & Security Grip', points: ['Broken Yalta promises for free Polish elections convinced Britain and America Stalin wanted domination.', '27m Soviet war dead spurred Stalin to seize buffer control regardless of US diplomacy.'] },
  },
  {
    prompt: 'What drove Soviet expansion across Eastern Europe (1945–48): Security Fear or Communist Ideology?',
    left: { name: 'Historian A: Defensive Buffer', title: 'Fear of Future Western Invasion', points: ['Invaded twice through Poland since 1914, Stalin insisted neighbours remain strictly Moscow-loyal.', 'Allowed Tito to break away in 1948 only where Red Army boots did not stand.'] },
    right: { name: 'Historian B: Ideological Conquest', title: 'One-Party Salami Tactics', points: ['Banned democratic elections, rigged ballots, and crushed Prague’s elected government in Feb 1948.', 'Rigidity went far beyond neutral friendship, seeking absolute Cominform obedience.'] },
  },
  {
    prompt: 'Was the Marshall Plan Generous Reconstruction Aid or Calculated Containment Imperialism?',
    left: { name: 'Historian A: Western Recovery', title: '$13bn Shield Against Poverty', points: ['Rebuilt ruined European factories, revived living standards, and prevented famine in Germany and France.', 'Offered dollars to Moscow too, though conditions required open account books.'] },
    right: { name: 'Historian B: Dollar Imperialism', title: 'Containing Moscow Economically', points: ['Explicitly aimed to stop communist electoral gains while locking open markets for US exporters.', 'Stalin saw US aid directly threatening Soviet buffer loyalty, forcing Cominform and Comecon.'] },
  },
  {
    prompt: 'What mattered more in turning Germany’s 1948–49 crisis into NATO: Stalin’s Blockade or Bizonia & the Deutsche Mark?',
    left: { name: 'Historian A: Soviet Coercion', title: 'Stalin’s Starvation Blockade', points: ['Cutting West Berlin’s rails and power exposed brutal pressure that united Western democracies.', 'The Airlift victory handed moral triumph to the West and speeded NATO’s April 1949 signing.'] },
    right: { name: 'Historian B: Western Division', title: 'Bizonia & Currency Reform', points: ['Western zones violated Potsdam’s unified-Germany aim by creating Bizonia and the Deutsche Mark unannounced.', 'Trapped Moscow into reacting against a flourishing capitalist enclave inside its zone.'] },
  },
  {
    prompt: 'What changed Asian Cold War balance most between 1949 and 1953: Mao’s Revolution or the Korean War?',
    left: { name: 'Historian A: Structural Shift', title: 'Mao’s 1949 Victory & Moscow Pact', points: ['Brought 500 million Chinese citizens into Moscow’s alliance via the February 1950 Sino-Soviet Treaty.', 'Panicked Washington into global containment under NSC-68 even before shots fired in Korea.'] },
    right: { name: 'Historian B: Hot-War Proof', title: 'Korean War Militarisation', points: ['Turned containment into actual US/UN and Chinese combat, quadrupling US defence budgets.', 'Created permanent US security commitments across Taiwan, Japan, and Southeast Asia.'] },
  },
  {
    prompt: 'Why did the USA step deeper into Vietnam (1954–63): Domino Theory Belief or Ngo Dinh Diem’s Weak Rule?',
    left: { name: 'Historian A: Ideological Fear', title: 'Eisenhower & Kennedy’s Domino Fear', points: ['After China and Korea, US presidents believed losing Indochina doomed all Southeast Asia.', 'Fear of looking weak after Berlin and Cuba locked Kennedy into rising to 16,300 advisers.'] },
    right: { name: 'Historian B: Local Saigon Collapse', title: 'Diem’s Repression & Vietcong Rise', points: ['Refusing 1956 Geneva elections and abusing Buddhists sparked the Vietcong insurgency.', 'No amount of US cash could save an unpopular regime without expanding military advisers.'] },
  },
  {
    prompt: 'Did Nuclear ICBMs and the Space Race Make the Cold War More Dangerous or More Stable?',
    left: { name: 'Historian A: Hair-Trigger Fear', title: '30-Minute Warning & Sputnik Panic', points: ['ICBMs ended ocean safety while Sputnik convinced Americans a missile gap threatened survival.', 'Pushed both powers into terrifying nuclear alerts and massive spending races.'] },
    right: { name: 'Historian B: Restraint via MAD', title: 'Hidden Polaris Subs & Mutual Deterrence', points: ['Submerged Polaris guaranteed neither superpower could survive launching a surprise nuclear strike.', 'MAD ultimately forced caution at Berlin in 1961 and Cuba in 1962.'] },
  },
  {
    prompt: 'What shattered Khrushchev’s ‘Thaw’ more decisively: Hungary (1956) or the U-2 Crisis (1960)?',
    left: { name: 'Historian A: Limits Exposed Early', title: '4,000 Soviet Tanks in Budapest', points: ['Proved peaceful coexistence never meant freeing Eastern Europe from Warsaw Pact control.', 'Executing Imre Nagy wrecked communist credibility among Western citizens permanently.'] },
    right: { name: 'Historian B: Summit Killer', title: 'Gary Powers & Paris Walkout (1960)', points: ['Wait—Camp David talks in 1959 showed 1956 did not stop diplomacy completely.', 'Caught lying 14 days before Paris, Eisenhower’s refusal to apologise directly aborted summit talks.'] },
  },
  {
    prompt: 'Did the Berlin Wall (August 1961) Primarily Increase Superpower Tension or Stabilise Europe?',
    left: { name: 'Historian A: Heightened Hostility', title: 'Checkpoint Charlie & Global Outrage', points: ['Split families overnight, killed escapees, and brought tanks nose-to-nose in October 1961.', 'Provided Kennedy’s 1963 "Ich bin ein Berliner" triumph indicting Soviet tyranny.'] },
    right: { name: 'Historian B: Strategic Stability', title: 'Ended Berlin Ultimatums', points: ['Plugged East Germany’s 2.7m brain drain so Khrushchev abandoned deadlines to seize West Berlin.', 'Kennedy himself noted a wall was "a hell of a lot better than a war".'] },
  },
  {
    prompt: 'Why Did Peace Survive the Cuban Missile Crisis (Oct 1962): Kennedy’s Quarantine Strategy or Mutual Restraint?',
    left: { name: 'Historian A: Disciplined US Choice', title: 'Blockade & Secret Turkey Swap', points: ['Rejecting ExComm bombing hawks bought precious thinking time via the naval quarantine.', 'Secretly promising Turkey missile removal gave Khrushchev an honourable exit.'] },
    right: { name: 'Historian B: Shared Nuclear Terror', title: 'Khrushchev’s Rope Letter & Arkhipov', points: ['Staring at nuclear suicide forced Khrushchev’s 26 October plea and Vasili Arkhipov’s lone B-59 veto.', 'Mutual dread birthed the 1963 Hotline and Limited Test Ban Treaty.'] },
  },
  {
    prompt: 'Why Did Moscow Crush Prague in 1968 When Dubček Stayed Loyal to the Warsaw Pact?',
    left: { name: 'Historian A: Free Press Contagion', title: 'Uncensored Ideas & Allied Panic', points: ['Ending censorship let Two Thousand Words question party rule—terrifying Ulbricht and Gomułka.', 'Free speech along West Germany’s frontier threatened Moscow’s whole defensive shield.'] },
    right: { name: 'Historian B: Rigid Brezhnev Doctrine', title: 'Zero Tolerance for Pluralism', points: ['Brezhnev believed one-party Leninism was non-negotiable across Eastern Europe.', 'Crushing Prague split world communism, driving Mao’s China closer to Washington by 1972.'] },
  },
  {
    prompt: 'Was May 1972 SALT I Driven More by Superpower Economic Strain or Nixon’s China Diplomacy?',
    left: { name: 'Historian A: Economic Survival', title: 'Vietnam Costs & Soviet Stagnation', points: ['Vietnam deficits rocked the US while stagnant Soviet farms badly needed American grain and tech.', 'Nuclear parity proved endless ICBM building drained budgets without buying safety.'] },
    right: { name: 'Historian B: Triangular Leverage', title: 'Beijing Summit & Brandt’s Ostpolitik', points: ['Nixon shaking Mao’s hand in Feb 1972 panicked Moscow into wooing Washington immediately.', 'Combined with Ostpolitik’s 1971 Berlin Agreement, diplomacy unlocked Moscow’s May 1972 deal.'] },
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
 * ARENA STANDOFFS: Conflict and Tension between East and West, 1945–1972 (aqa_cold_war)
 * 12 Respectful Historiographical Evaluation Debates across Parts 1–3 (AQA 8145/1B/C).
 * Strictly historian-vs-historian analytical framing.
 */
export const AQA_COLD_WAR_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 12 Unseen AQA Paper 1B Additional Practice Questions across Lessons 1–12
const EXTRA_BANK_ITEMS = [
  {
    lesson: 'lesson_1', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how ideological differences and events in 1945 turned wartime allies into Cold War rivals.',
    l1: 'In 1945 America and Russia had different systems. They disagreed at Yalta and Potsdam over Poland and Germany, and Truman dropped the atomic bomb.',
    l2: 'Although the USA and USSR united briefly against Hitler, capitalist democracy clashed sharply with Stalin’s one-party dictatorship over Poland and post-war reparations. At Yalta (Feb 1945) Roosevelt, Churchill, and Stalin compromised temporarily, yet after FDR died and the US tested the atom bomb before Potsdam (July), Truman took a tougher line before bombing Hiroshima and Nagasaki—convincing Stalin America sought nuclear intimidation.',
    l4: '<p>Between February and August 1945, deep ideological suspicion merged with summit deadlocks and atomic rivalry to shatter the Grand Alliance across three clear stages. First, fundamental disagreements divided capitalist, democratic Britain and America from Joseph Stalin’s one-party Soviet dictatorship. While the wartime allies patched together temporary compromises at the February 1945 Yalta Conference—agreeing to split Germany into four zones and form the United Nations—sharp disputes immediately emerged over whether freed Poland would hold genuinely democratic elections or become a pro-Soviet buffer.</p><p>Second, sweeping leadership changes and Germany’s May 1945 surrender removed shared fear of Hitler while hardening distrust. At the July 1945 Potsdam Conference, hardline President Harry Truman replaced conciliatory Franklin Roosevelt, clashing fiercely with Stalin over heavy German industrial reparations and Red Army-backed Polish borders.</p><p>Finally, America’s secret Trinity atomic test and the August 1945 bombings of Hiroshima and Nagasaki transformed diplomatic rivalry into lasting strategic fear. Witnessing US atomic power—kept secret from him until Potsdam—convinced Stalin Washington aimed to dictate the post-war order, prompting Moscow to accelerate its own nuclear bomb programme and lock down Eastern Europe.</p>',
  },
  {
    lesson: 'lesson_2', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how Soviet expansion in Eastern Europe between 1945 and 1948 increased tension between East and West.',
    l1: 'Stalin took over Poland, Hungary, and Czechoslovakia by 1948. Churchill talked about an Iron Curtain and Yugoslavia broke away from Moscow.',
    l2: 'Seeking a protective buffer after 27 million war deaths, Stalin used "salami tactics" to rig elections and arrest opponents across Romania, Bulgaria, Poland, and Hungary. Winston Churchill’s March 1946 "Iron Curtain" speech and George Kennan’s Long Telegram alarmed Western voters, while the February 1948 communist coup in democratic Czechoslovakia destroyed lingering Western hopes—though Tito’s June 1948 split in Yugoslavia proved Moscow could not control independent communist states without the Red Army.',
    l4: '<p>Between 1945 and 1948, Soviet absorption of Eastern Europe hardened Western suspicion into open Cold War confrontation across three linked phases. First, haunted by 27 million Soviet wartime deaths, Stalin broke Yalta pledges for free elections by deploying "salami tactics"—slicing away rival democratic parties one by one across Poland, Romania, and Bulgaria while Red Army garrisons kept local communists shielded.</p><p>Second, Moscow’s tightening grip shattered Western public illusions in early 1946. In February, US diplomat George Kennan sent his 8,000-word Long Telegram urging patient political containment; weeks later, Winston Churchill warned in Fulton, Missouri that an "Iron Curtain" had descended across Europe, prompting Stalin to brand Churchill a warmonger.</p><p>Finally, the February 1948 communist coup in Czechoslovakia—Central Europe’s lone surviving democracy, sealed by Foreign Minister Jan Masaryk’s mysterious death—terrified Washington and drove Congress to pass Marshall Aid. Ironically, even as Prague fell, Josip Broz Tito’s June 1948 split proved that self-liberated Yugoslavia could defy Stalin outside Red Army reach, exposing Moscow’s reliance on military occupation.</p>',
  },
  {
    lesson: 'lesson_3', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '"The Truman Doctrine (1947) did more to worsen Cold War relations than the Marshall Plan." How far do you agree with this statement? Explain your answer.',
    l1: 'I agree because the Truman Doctrine promised money and weapons to stop communism in Greece and Turkey. However, Stalin hated the Marshall Plan as dollar imperialism and started Cominform and Comecon.',
    l2: 'The Truman Doctrine in March 1947 was hugely significant because President Truman publicly divided the world into "free" and totalitarian systems, pledging $400m to Greece and Turkey and ending US isolationism via containment. However, the 1948 Marshall Plan’s $13bn economic aid frightened Stalin even more directly by rebuilding West Germany and tempting Eastern satellites like Czechoslovakia—forcing Moscow to condemn "dollar imperialism" and build Cominform (1947) and Comecon (1949). Overall, the Truman Doctrine declared ideological confrontation, while Marshall Aid forced Moscow to seal its bloc economically.',
    l4: '<p>There is strong evidence that President Truman’s March 1947 Doctrine struck the decisive ideological blow dividing East and West. Responding after exhausted Britain warned it could no longer defend Greece and Turkey against communist pressure, Truman stood before Congress and framed world politics as an irreconcilable struggle between two ways of life—freedom versus coercion. By pledging $400 million in direct military and economic aid to contain communism anywhere under threat, Truman formally ended American isolationism and handed Moscow an explicit ideological challenge.</p><p>However, in practical political and economic terms, the Marshall Plan announced in June 1947 threatened Joseph Stalin’s Eastern European empire far more dangerously. By pouring thirteen billion dollars into Western Europe—and deliberately reviving industrial West Germany—America raised living standards visibly on communism’s doorstep. Worse for the Kremlin, democratic leaders in Poland and Czechoslovakia initially hoped to accept US aid. Denouncing Marshall dollars as "dollar imperialism", Stalin banned Eastern attendance at Paris and retaliated by tightening political grip through Cominform (September 1947) and economic integration via Comecon (1949).</p><p>Moreover, wider background tensions shaped both moves: Stalin’s prior takeover of Poland and Hungary convinced Washington containment was urgent, while Britain’s retreat from Greece accelerated America’s step forward.</p><p>Crucially, the two American policies acted as "two halves of the same walnut": the Truman Doctrine supplied the open anti-communist declaration, whereas the Marshall Plan supplied the overwhelming economic muscle capable of pulling satellite states westward.</p><p>Overall, while the Truman Doctrine announced permanent US containment, it was the Marshall Plan’s immense $13 billion magnetic pull that forced Stalin to lock Eastern Europe into rival Cominform and Comecon blocs.</p>',
  },
  {
    lesson: 'lesson_4', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the 1948–1949 Berlin Crisis led to the permanent division of Germany and formation of NATO.',
    l1: 'Western Allies merged their zones and made a new currency, so Stalin blockaded Berlin. The Allies flew supplies in for eleven months, then Germany split into two and NATO began in April 1949.',
    l2: 'When Britain, the USA, and France merged zones into Bizonia/Trizonia and launched the Deutsche Mark in June 1948, Stalin cut road, rail, and canal links into West Berlin to force Western withdrawal. Rather than risk war with tanks, Western pilots launched Operation Vittles, delivering 2.3 million tons over 277,000 flights until Stalin lifted the blockade in May 1949. Terrified of future Soviet pressure, twelve nations founded NATO in April 1949 while Germany split permanently into the FRG and GDR.',
    l4: '<p>The 1948–1949 Berlin Crisis converted temporary post-war occupation zones into Europe’s permanent Cold War frontier across three dramatic phases. First, frustrated by Soviet refusal to let Germany recover peacefully, Britain, France, and the USA united their zones economically and introduced the stable Deutsche Mark in June 1948. Outraged by this step toward a prosperous capitalist West Germany—and viewing West Berlin as a spying showcase inside his zone—Stalin severed all road, rail, and canal access on 24 June 1948.</p><p>Second, President Truman rejected pulling out or shooting through Soviet lines, launching Operation Vittles: the eleven-month Berlin Airlift. American and British crews flew 277,000 dangerous flights carrying 2.3 million tons of coal, flour, and medicine into besieged West Berlin until a humiliated Stalin lifted the blockade without winning a concession in May 1949.</p><p>Finally, Berlin’s near-starvation convinced Western democracies that collective military deterrence was non-negotiable. Even before the blockade ended, twelve Western nations signed the April 1949 North Atlantic Treaty (NATO), pledging mutual Article 5 defence, while Germany divided permanently into democratic West Germany (FRG) and communist East Germany (GDR).</p>',
  },
  {
    lesson: 'lesson_5', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the Korean War (1950–1953) escalated from a local invasion into a major Cold War conflict.',
    l1: 'North Korea invaded South Korea in June 1950. America got the UN to help, General MacArthur landed at Inchon, and then China joined in before an armistice was signed in 1953.',
    l2: 'On 25 June 1950, Soviet-equipped North Korean forces crossed the 38th Parallel, pushing South Korea to Pusan. Because the USSR was boycotting the UN Security Council over China’s seat, Truman secured UN military intervention and General MacArthur’s daring September 1950 Inchon landings swept north toward China’s Yalu River—provoking over 300,000 Chinese troops to drive UN forces back before three million deaths ended in the July 1953 Panmunjom armistice.',
    l4: '<p>From June 1950 to July 1953, Korea escalated from a peninsula civil war into the Cold War’s deadliest hot conflict across three turning points. First, buoyed by Mao Zedong’s October 1949 Chinese Communist Revolution and the February 1950 Sino-Soviet Treaty, North Korean leader Kim Il-sung won Stalin’s cautious weapon backing and invaded South Korea on 25 June 1950, swiftly pinning southern defenders inside Pusan.</p><p>Second, international intervention transformed the war immediately. Taking advantage of Moscow’s temporary boycott of the UN Security Council over China’s seat, President Truman won UN backing for a US-led coalition. After General MacArthur’s brilliant September 1950 amphibious landings at Inchon shattered North Korean lines, Truman switched goals from containment to rollback—sending UN armies northward toward China’s Yalu River border.</p><p>Finally, approaching the Yalu triggered massive Chinese entry in October 1950: over 300,000 Chinese troops pushed UN forces south before digging into bloody trench stalemate near the 38th Parallel. Only after Stalin died and Eisenhower threatened wider force did talks at Panmunjom seal the July 1953 armistice, leaving Korea divided after three million deaths.</p>',
  },
  {
    lesson: 'lesson_6', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '"Ngo Dinh Diem’s unpopular rule in South Vietnam was the main reason why the USA became deeply involved there between 1954 and 1963." How far do you agree with this statement? Explain your answer.',
    l1: 'I agree partly because Diem cancelled the 1956 elections and hurt Buddhist peasants, causing the Vietcong. However, France lost at Dien Bien Phu in 1954 and Eisenhower and Kennedy believed in the Domino Theory.',
    l2: 'Ngo Dinh Diem’s corrupt, oppressive rule in Saigon certainly deepened American military involvement because cancelling 1956 Geneva elections, failed Strategic Hamlets, and persecuting Buddhists fuelled the Vietcong insurgency—forcing Kennedy to send 16,300 advisers. However, America’s underlying commitment stemmed first from France’s May 1954 collapse at Dien Bien Phu and Eisenhower’s April 1954 Domino Theory fear that losing Vietnam would topple all Southeast Asia after China 1949 and Korea. Furthermore, Kennedy feared another humiliation after Bay of Pigs and Berlin. Overall, Domino Theory drew Washington in, while Diem’s collapse forced military escalation.',
    l4: '<p>There is substantial evidence that Ngo Dinh Diem’s misrule inside South Vietnam pulled American troops deeper into conflict between 1954 and 1963. Despite signing no Geneva text, Washington initially counted on Diem to build a stable non-communist state south of the 17th Parallel. Instead, Catholic autocrat Diem rigged ballots, cancelled the July 1956 reunification elections out of fear Ho Chi Minh would win, jailed critics, and violently repressed majority Buddhist peasants. Forced Strategic Hamlets bred fury that birthed the Vietcong guerrilla movement in 1960, supplied via the Ho Chi Minh Trail—leaving Diem’s army crumbling unless President Kennedy sent helicopters, Green Berets, and 16,300 US advisers by 1963.</p><p>However, blaming Diem alone overlooks the overarching Cold War ideology that persuaded America to back him in the first place. Long before Diem took office, Washington was paying nearly eighty per cent of France’s colonial war against Ho Chi Minh because of President Eisenhower’s April 1954 Domino Theory: after Mao’s 1949 Chinese Revolution and Korea, US planners feared losing Vietnam would cause Laos, Cambodia, Thailand, and Japan to fall next.</p><p>Moreover, France’s crushing May 1954 defeat by General Võ Nguyên Giáp at Dien Bien Phu left an immediate Western power vacuum, while Kennedy’s personal determination after humiliating setbacks at the Bay of Pigs (1961) and Vienna forced him to treat Saigon as a test of American credibility.</p><p>Crucially, US Cold War anxiety and Diem’s local failure locked together: Domino Theory explained why America refused to walk away, while Diem’s corruption dictated why US dollars had to escalate into advisers and covert coups.</p><p>Overall, while Diem’s catastrophic weakness triggered rapid guerrilla crisis inside the South, Washington’s overriding Domino Theory fear remained the deeper cause binding America to Vietnam by 1963.</p>',
  },
  {
    lesson: 'lesson_7', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how technological advances in weapons and spaceflight intensified Cold War rivalry between 1949 and 1969.',
    l1: 'Russia got the atom bomb in 1949 and H-bombs came in 1952–53. Later came ICBMs, Polaris, Sputnik in 1957, Yuri Gagarin in 1961, and America’s Apollo 11 Moon landing in 1969.',
    l2: 'After the USSR ended America’s nuclear monopoly in 1949, both sides tested thousand-times-stronger H-bombs by 1953–54 and created rival NATO and 1955 Warsaw Pact blocs. In 1957 Soviet R-7 ICBMs shrunk missile warning to thirty minutes while launching Sputnik 1—shocking Americans into fearing Soviet nuclear supremacy, heightened when Yuri Gagarin orbited Earth in 1961. Responding with hidden Polaris nuclear submarines and Kennedy’s Apollo programme, superpowers built Mutually Assured Destruction before Apollo 11 landed on the Moon in July 1969.',
    l4: '<p>Between 1949 and 1969, breakthroughs in nuclear rocketry and space exploration reshaped Cold War rivalry across three accelerating stages. First, Russia’s August 1949 atomic bomb destroyed America’s short nuclear monopoly, triggering both superpowers to build thermonuclear hydrogen bombs by 1952–54—followed by the 1955 Warsaw Pact cementing rival armed blocs after West Germany entered NATO.</p><p>Second, missile and space breakthroughs shattered the safety of geography in 1957. Using its new R-7 Intercontinental Ballistic Missile (ICBM)—capable of hitting US cities in thirty minutes—Moscow launched Sputnik 1 in October 1957. Panicked Americans feared a fatal "missile gap", pushing Washington to deploy submerged Polaris submarines able to hide second-strike nuclear weapons beneath polar oceans and cementing Mutually Assured Destruction (MAD).</p><p>Finally, space prestige became an open battleground for ideological supremacy. After Soviet cosmonaut Yuri Gagarin orbited Earth in April 1961 and Valentina Tereshkova flew in 1963, President Kennedy committed vast budgets to the Apollo programme. Driven by NASA teams including mathematician Katherine Johnson, Apollo 11 landed astronauts on the Moon in July 1969—crowning two decades of military-scientific competition.</p>',
  },
  {
    lesson: 'lesson_8', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how Khrushchev’s ‘Thaw’ gave way to crisis in Hungary (1956) and at the Paris Peace Summit (1960).',
    l1: 'Khrushchev denounced Stalin in 1956, so Hungarians rebelled under Imre Nagy until Soviet tanks crushed them. Then in May 1960 a U-2 spy plane was shot down and Khrushchev walked out of Paris.',
    l2: 'Khrushchev’s 1956 Secret Speech and "peaceful coexistence" initially raised hopes across Eastern Europe, yet when Hungarian PM Imre Nagy pledged free elections and announced Hungary would leave the Warsaw Pact while Britain and France were distracted by Suez, 4,000 Soviet tanks crushed Budapest in November 1956. Although summit warmth briefly returned at Camp David in 1959, Soviet missiles shot down Gary Powers’ CIA U-2 spy plane fourteen days before the May 1960 Paris Peace Summit—exposing US lies and prompting Khrushchev to walk out.',
    l4: '<p>Between 1956 and 1960, Nikita Khrushchev’s attempt to relax Cold War hostility through his ‘Thaw’ collided repeatedly with bloc security fears and superpower distrust. First, after denouncing Stalin’s terror in his February 1956 Secret Speech and calling for "peaceful coexistence", Khrushchev unleashed unintended hopes in Budapest. When student protests toppled Stalin’s bronze statue and reformist Prime Minister Imre Nagy promised multi-party elections and Warsaw Pact withdrawal on 1 November, Soviet fears of an unravelling empire proved decisive. Exploiting Western distraction during the Suez Crisis, Khrushchev sent 4,000 Soviet tanks into Budapest on 4 November 1956, crushing resistance and later executing Nagy.</p><p>Second, diplomatic hopes revived briefly as Khrushchev met Eisenhower warmly at Camp David in September 1959 to arrange a crucial May 1960 Paris Peace Summit on Berlin and arms control.</p><p>Finally, secret US surveillance destroyed that summit fourteen days before it began. On 1 May 1960, a Soviet missile shot down Gary Powers’ CIA U-2 spy plane 70,000 feet above Sverdlovsk. When Moscow produced Powers alive alongside spy film—exposing Washington’s weather-plane lie—and Eisenhower refused to apologise in Paris, Khrushchev stormed out, freezing East–West relations before President Kennedy took office.</p>',
  },
  {
    lesson: 'lesson_9', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '"East Germany’s refugee crisis was the sole reason why the Berlin Wall was built in August 1961." How far do you agree with this statement? Explain your answer.',
    l1: 'I agree mostly because 2.7 million East Germans left through Berlin by 1961, including doctors and engineers. However, Khrushchev also wanted to look tough at Vienna against Kennedy and keep West Berlin from embarrassing communism.',
    l2: 'East Germany’s catastrophic refugee crisis was clearly the central underlying reason for the Berlin Wall because 2.7 million mostly young doctors, engineers, and workers had escaped via Berlin’s open subway border by 1961, leaving Walter Ulbricht’s economy near collapse. However, wider Cold War prestige and diplomacy also drove August 1961: West Berlin’s Marshall-Aided wealth was an ongoing propaganda humiliation inside Moscow’s sphere, while Khrushchev’s failed June 1961 Vienna ultimatum forced him to pick a safe border seal rather than risking nuclear war over Western access routes. Overall, the refugee bleed created the emergency, while superpower nuclear caution dictated building a wall.',
    l4: '<p>East Germany’s severe refugee crisis was unquestionably the primary structural cause driving the construction of the Berlin Wall in August 1961. While East Germany had sealed its countryside frontier in 1952, Berlin’s streets and underground railways remained open between sectors. Drawn by Marshall-Aided wages, full shops, and freedom in West Berlin—and alienated by Stasi surveillance and collectivisation—roughly 2.7 million East Germans escaped west between 1949 and 1961. Worse still, nearly half were skilled doctors, teachers, and engineers under twenty-five, threatening Walter Ulbricht’s state with total economic breakdown if the Berlin loophole stayed open.</p><p>However, blaming refugees alone misses crucial diplomatic and propaganda motives inside Moscow. First, glowing West Berlin acted as a permanent capitalist showcase humiliating Soviet communism daily. Second, Soviet leader Nikita Khrushchev had issued six-month ultimatums since November 1958 trying to force NATO out of West Berlin cleanly through intimidation. At the June 1961 Vienna Summit, Khrushchev tested young President John F. Kennedy—yet Kennedy stood firm and called up 150,000 US reserves. That defiant US response panicked 30,000 East Germans into fleeing in July alone, making immediate action unavoidable.</p><p>Moreover, Khrushchev chose a wall inside East Berlin specifically to avoid triggering nuclear war by closing Western air or road links, rightly judging Kennedy would accept containment inside the eastern sector.</p><p>Crucially, refugee flight and failed ultimatum diplomacy converged in July 1961: long-term brain drain supplied the core emergency, while the Vienna deadlock closed off any diplomatic alternative.</p><p>Overall, while Khrushchev’s failed Vienna ultimatum and fear of nuclear war over NATO routes shaped the timing and method, halting East Germany’s existential refugee crisis remained the fundamental cause of the August 1961 Berlin Wall.</p>',
  },
  {
    lesson: 'lesson_10', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how events in Cuba between 1959 and 1961 led directly to the Cuban Missile Crisis of October 1962.',
    l1: 'Fidel Castro took power in Cuba in 1959 and seized US property, so America backed the Bay of Pigs in April 1961. It failed badly, so Castro got nuclear missiles from Khrushchev in 1962.',
    l2: 'When Fidel Castro’s January 1959 Cuban Revolution toppled Batista and nationalised US sugar and oil farms, Washington banned Cuban sugar and severed ties—driving Castro to sign Soviet oil and arms deals. President Kennedy then authorised April 1961’s disastrous Bay of Pigs landing of 1,400 CIA-trained exiles, which Castro’s army crushed within three days. Humiliated Kennedy looked weak to Khrushchev while terrified Castro openly declared communism and accepted secret Soviet nuclear missiles spotted by US U-2 planes on 14 October 1962.',
    l4: '<p>Between January 1959 and October 1962, confrontation over Cuba escalated into the world’s closest brush with nuclear war across three causal steps. First, Fidel Castro’s 1959 Cuban Revolution toppled US-backed dictator Batista just ninety miles off Florida. When Castro seized American-owned sugar plantations and oil refineries, Washington banned Cuban sugar imports and cut diplomatic ties, pushing desperate Havana straight into Soviet Premier Nikita Khrushchev’s economic and military embrace.</p><p>Second, America’s covert retaliation backfired disastrously in April 1961. Approving an Eisenhower-era CIA plan while cancelling US air cover to hide involvement, Kennedy watched 1,400 CIA-trained Cuban exiles fail miserably at the Bay of Pigs within seventy-two hours. Convinced Washington would invade properly next time, Castro proclaimed Cuba Marxist-Leninist and pleaded for stronger Soviet defence.</p><p>Finally, Khrushchev saw a decisive opportunity in 1962. Judging Kennedy inexperienced after the Bay of Pigs—and eager to protect Castro while offsetting US Jupiter missiles parked in Turkey—Khrushchev secretly shipped medium-range nuclear missiles into Cuban forests. Their exposure by US U-2 reconnaissance on 14 October 1962 plunged both superpowers straight into the thirteen days of the Cuban Missile Crisis.</p>',
  },
  {
    lesson: 'lesson_11', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '"The 1968 Warsaw Pact invasion of Czechoslovakia damaged the Soviet Union far more than it helped it." How far do you agree with this statement? Explain your answer.',
    l1: 'It damaged the USSR because Romania and China condemned Brezhnev and Western communists split from Moscow. However, it stopped democracy spreading in Eastern Europe and kept Czechoslovakia in the Warsaw Pact.',
    l2: 'In important ways, invading Czechoslovakia in August 1968 severely damaged the USSR because Brezhnev shattered communist unity worldwide—Romania refused to join, Yugoslavia and Italian/French communists condemned Moscow, and Mao’s China feared Soviet attack so strongly it drew closer to America by 1972. On the other hand, militarily the Brezhnev Doctrine succeeded in Moscow’s top short-term goal: replacing Dubček with Husák halted reform contagion, secured Central Europe’s German frontier, and kept NATO from intervening. Overall, Brezhnev preserved short-term Eastern bloc control at a heavy long-term political price.',
    l4: '<p>There is compelling evidence that sending 500,000 Warsaw Pact troops into Czechoslovakia in August 1968 inflicted serious long-term damage on the Soviet Union. By crushing Alexander Dubček’s "socialism with a human face" despite his explicit pledge to remain loyal to the Warsaw Pact, Leonid Brezhnev destroyed any lingering illusion that Soviet communism allowed peaceful national reform. Images of unarmed Prague civilians facing tanks beside burning vehicles shocked global opinion, prompting Western European communist parties in France and Italy to break publicly with Kremlin obedience. Inside the socialist bloc too, Romania’s Nicolae Ceaușescu refused troops and denounced the invasion in Bucharest, while Albania quit the Pact entirely. Above all, Brezhnev’s November 1968 doctrine terrified Mao Zedong into believing China might face Soviet attack next—accelerating Beijing’s shock rapprochement with US President Nixon by February 1972.</p><p>However, judged by Kremlin leaders’ narrow military priorities in 1968, the invasion did deliver vital short-term security gains. First, halting Dubček’s uncensored press immediately calmed panicked hardline rulers Ulbricht in East Germany and Gomułka in Poland, preventing democratic protests cascading across Warsaw Pact allies. Second, installing Gustáv Husák’s "normalisation" regime permanently sealed Central Europe’s strategic border facing democratic West Germany. Third, Washington’s muted verbal reaction—distracted by Vietnam and nuclear caution—proved the West accepted Moscow’s sphere.</p><p>Crucially, short-term security bred long-term brittleness: Eastern obedience now rested overtly on Red Army tanks rather than popular consent, while global communist fragmentation weakened Moscow diplomatically.</p><p>Overall, while the invasion achieved Moscow’s immediate aim of locking down Czechoslovakia and Eastern borders under the Brezhnev Doctrine, the lasting moral discredit and Sino-Soviet alienation damaged the Soviet Union far more severely than Brezhnev gained.</p>',
  },
  {
    lesson: 'lesson_12', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how Cold War tensions between East and West were still evident alongside Détente between 1968 and 1972.',
    l1: 'Even while Nixon and Brezhnev signed SALT I in 1972, America and Russia fought through Vietnam and the Middle East, and Soviet dissidents like Sakharov faced KGB repression.',
    l2: 'Although Détente produced the 1971 Berlin Agreement and May 1972 SALT I limits under Nixon and Brezhnev, intense Cold War rivalries persisted throughout 1968–72. In Asia and the Middle East, Soviet missiles backed North Vietnam against US bombers while rival superpower arms armed Arab states and Israel. Meanwhile inside the USSR, Brezhnev’s KGB jailed dissidents like Natalya Gorbanevskaya and harassed Andrei Sakharov and Aleksandr Solzhenitsyn, while SALT I itself left multiple-warhead MIRVs and bombers completely uncapped.',
    l4: '<p>Between 1968 and May 1972, formal summit breakthroughs disguised deep, unbroken Cold War hostilities across three fronts. First, global proxy conflicts raged throughout Détente talks. Even as President Nixon visited Moscow in May 1972, American B-52 bombers pounded North Vietnam while Soviet factories shipped surface-to-air missiles to Hanoi; simultaneously, Washington armed Israel while Moscow re-equipped Egypt and Syria after the 1967 Six-Day War.</p><p>Second, brutal human rights repression inside the Soviet Union continuously fuelled moral mistrust in the West. Following the 1968 Prague Spring invasion, KGB agents dragged Red Square protester Natalya Gorbanevskaya into psychiatric confinement, harassed 1970 Nobel author Aleksandr Solzhenitsyn, and targeted physicist Andrei Sakharov’s Moscow Human Rights Committee—while refusing free speech and blocking Jewish emigration.</p><p>Finally, arms control itself left fierce military competition intact. Although SALT I froze land-based ICBM launchers and capped ABM defences in May 1972, it excluded heavy bombers, cruise missiles, and devastating multiple-warhead MIRV rockets—ensuring superpower rivalry shifted swiftly toward technological upgrades beneath polite summit handshakes.</p>',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  for (const item of EXTRA_BANK_ITEMS) {
    if (item.marks === 8) {
      lessonsObj[item.lesson] = [
        {
          id: `aqa_cold_war_${item.lesson}_extra_q3`,
          mockId: 'aqa_cold_war_1b_practice',
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec B (8145/1B/C) Practice Station',
          paperCode: 'AQA Paper 1B (8145/1B/C)',
          type: item.type,
          marks: 8,
          targetMins: 10,
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_2m: {
              title: '2/8 Simple Narrative',
              score: '2 / 8 Marks',
              level: 'Level 1 (Basic Description)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 (2/8) — Basic chronological story; add explicit causal links explaining HOW superpower tension escalated.',
            },
            tier_5m: {
              title: '5/8 Developed Account',
              score: '5 / 8 Marks',
              level: 'Level 3 (Developed Analysis)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 3 (5/8) — Clear chronological phases linked to international consequences.',
            },
            tier_8m: {
              title: '8/8 Grade 9 Exam ★',
              score: '8 / 8 Marks',
              level: 'Level 4 Top (Complex Analytical Account)',
              badge: 'AQA 1B Benchmark',
              text: item.l4,
              verdict: 'Level 4 (8/8) — Analytical narrative tracing 3 linked causal phases and wider Cold War tension (~250–310w).',
            },
          },
          pdfUrl: '/pdfs/aqa_cold_war_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/aqa_cold_war_mastery_pack_FULL.pdf',
        },
      ];
    } else {
      lessonsObj[item.lesson] = [
        {
          id: `aqa_cold_war_${item.lesson}_extra_q4`,
          mockId: 'aqa_cold_war_1b_practice',
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec B (8145/1B/C) Practice Station',
          paperCode: 'AQA Paper 1B (8145/1B/C)',
          type: item.type,
          marks: 16,
          spag_marks: 4,
          total_marks: 20,
          targetMins: 24,
          questionText: item.questionText,
          stimulus: [],
          sourceExtract: '',
          modelAnswer: item.l4,
          model_tiers: {
            tier_4m: {
              title: '5/20 Simple Agreement',
              score: '5 / 20 Marks',
              level: 'Level 1 (General Statements + 1 SPaG)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 — Simple points; develop the named factor and 2+ other factors with precise 1945–72 dates and links.',
            },
            tier_12m: {
              title: '13/20 Balanced Multi-Factor',
              score: '13 / 20 Marks',
              level: 'Level 3 (Developed Factors + 3 SPaG)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 3 — Strong coverage of multiple factors; show how factors interacted for Level 4.',
            },
            tier_20m: {
              title: '20/20 Grade 9 Exam ★',
              score: '16 + 4 SPaG',
              level: 'Level 4 Top (Complex Sustained Verdict)',
              badge: 'AQA 1B Benchmark',
              text: item.l4,
              verdict: 'Level 4 (16+4 SPaG) — Named factor + 2+ other factors, causal links, sustained verdict (~450–540w).',
            },
          },
          pdfUrl: '/pdfs/aqa_cold_war_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/aqa_cold_war_mastery_pack_FULL.pdf',
        },
      ];
    }
  }

  return `/**
 * AQA GCSE (9–1) Paper 1 Section B Option BC (8145/1B/C):
 * Conflict and Tension between East and West, 1945–1972
 * Unseen Additional Practice Question Bank across Lessons 1–12.
 *
 * Independent Practice Paper • Not endorsed by AQA.
 * Strictly calibrated to AQA 8145/1B/C tariffs (Q3 8m Account & Q4 16m+4 SPaG) with canonical Object model_tiers.
 */
export const MOCK_BANK_AQA_COLD_WAR = ${JSON.stringify({ aqa_cold_war: lessonsObj }, null, 2)};\n`;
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
    `✅ Built all aqa_cold_war sidecars & engine banks: ${tl.milestones.length} timeline milestones, 60 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
