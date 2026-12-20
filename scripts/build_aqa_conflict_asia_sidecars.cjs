/**
 * Deterministic Sidecar & Engine Bank Compiler for `aqa_conflict_asia` (AQA 8145/1B/D)
 *
 * Writes ONLY `aqa_conflict_asia`-scoped files:
 *  1. data/timelines/aqa_conflict_asia.json (+ public/data/timelines/...)
 *  2. data/stage_answers/aqa_conflict_asia.json (+ public/data/stage_answers/...)
 *  3. data/mindmaps/aqa_conflict_asia.json (+ public/data/mindmaps/...)
 *  4. data/spec_trees/aqa_conflict_asia.json (+ public/data/spec_trees/...)
 *  5. data/glossary/aqa_conflict_asia.json (+ public/data/glossary/...)
 *  6. data/teacher_guidance/aqa_conflict_asia.json (+ public/data/teacher_guidance/...)
 *  7. src/engine/arena_corners/aqa_conflict_asia.js
 *  8. src/engine/arena_standoffs/aqa_conflict_asia.js (Strictly respectful historiographical debates)
 *  9. src/engine/mock_exam_bank_aqa_conflict_asia.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const UNIT_ID = 'aqa_conflict_asia';

const unitData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `${UNIT_ID}.json`), 'utf8'));
const specData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'public', 'data', 'specifications', 'aqa_8145_conflict_asia.json'), 'utf8'),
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
    url: '/images/aqa_conflict_asia/atlas/era_1_korea_1950_1953.svg',
    caption: 'Reference Map: 38th Parallel, Pyongyang, Seoul, Pusan Perimeter, Inchon, Chosin Reservoir & Yalu River (1950–1953).',
  },
  kt2: {
    url: '/images/aqa_conflict_asia/atlas/era_2_vietnam_escalation_1954_1968.svg',
    caption: 'Reference Map: Dien Bien Phu, 17th Parallel, Strategic Hamlets, Gulf of Tonkin, Ho Chi Minh Trail, Da Nang, Hue & Tet (1954–1968).',
  },
  kt3: {
    url: '/images/aqa_conflict_asia/atlas/era_3_indochina_endgame_1969_1975.svg',
    caption: 'Reference Map: Cambodia Raids, Laos 1971, Linebacker II Bombing, Paris Peace Accords & Fall of Saigon (1969–1975).',
  },
};

const RAW_MILESTONES = [
  // L1
  {
    era: 'kt1', stream: 'korea_war', date: '1945–1949', shortDate: '1945–1949',
    shortTitle: '38th Parallel & Cold War Shifts',
    title: 'Division of Korea at the 38th Parallel (1945) and Mao’s 1949 Revolution',
    specTag: 'Part 1.1 • Partition & Containment', lessonIndex: 0, stageNum: 1,
    catalyst: 'Japan’s defeat in August 1945 split Korea along the 38th parallel into northern Soviet and southern US zones, hardening into rival regimes under Kim Il Sung and Syngman Rhee by 1948.',
    turningPoint: 'Mao Zedong’s 1949 Communist victory in China and Moscow’s atomic bomb convinced US planners behind Domino Theory and NSC-68 to halt Asian communism.',
    impact: 'Dean Acheson’s January 1950 speech omitting Korea reassured Stalin and Kim Il Sung that Washington might stay out.',
    bridgeToNext: 'Armed with Soviet T-34 tanks, Kim prepared to reunify Korea by force.',
    keyAgents: ['Kim Il Sung', 'Syngman Rhee', 'Mao Zedong'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'korea_war', date: '25 Jun 1950', shortDate: 'Jun 1950',
    shortTitle: 'North Korea Invades South',
    title: '90,000 North Korean Troops Smash Across the 38th Parallel (25 June 1950)',
    specTag: 'Part 1.1 • Outbreak of War', lessonIndex: 0, stageNum: 5,
    catalyst: 'Having signed the 1950 Sino-Soviet pact and urged Kim to win Mao’s approval, Stalin sent T-34 tanks and heavy guns to Pyongyang.',
    turningPoint: 'At dawn on 25 June 1950, 90,000 North Korean soldiers rolled over the 38th parallel and took Seoul within three days.',
    impact: 'President Truman treated the invasion as an immediate test of US containment and appealed to the United Nations.',
    bridgeToNext: 'Moscow’s UN Security Council boycott handed Truman a rare diplomatic opening.',
    keyAgents: ['Joseph Stalin', 'Kim Il Sung', 'Harry S. Truman'],
    vocabIdx: [6, 7],
  },
  // L2
  {
    era: 'kt1', stream: 'korea_war', date: 'Jun–Aug 1950', shortDate: 'Summer 1950',
    shortTitle: 'UN Resolution 83 & Pusan Holdout',
    title: 'Soviet UN Boycott Enables Resolution 83 & Defence of the Pusan Perimeter',
    specTag: 'Part 1.2 • UN & Pusan', lessonIndex: 1, stageNum: 2,
    catalyst: 'Boycotting the Security Council because Beijing was unseated, Moscow could not veto US-backed Resolution 83 on 27 June 1950.',
    turningPoint: 'Though the USA provided 90% of foreign arms and money, a 16-nation UN coalition pinned back northern tanks inside the southeastern Pusan Perimeter.',
    impact: 'Control of Pusan’s sea docks and Allied skies preserved South Korea long enough for a bold counter-stroke.',
    bridgeToNext: 'General MacArthur targeted enemy rear lines far to the north at Inchon.',
    keyAgents: ['Harry S. Truman', 'Warren Austin', '16 UN Allies'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'korea_war', date: 'Sep–Oct 1950', shortDate: 'Autumn 1950',
    shortTitle: 'Inchon Surprise & Rollback North',
    title: 'MacArthur’s Inchon Landings Free Seoul & Push North to the Yalu River',
    specTag: 'Part 1.2 • Inchon & Rollback', lessonIndex: 1, stageNum: 3,
    catalyst: 'On 15 September 1950, 260 UN ships defied Inchon’s thirty-foot tides to land Marines behind North Korean supply lines.',
    turningPoint: 'Allied pincers freed Seoul in two weeks, tempting Truman from containment to rollback across the 38th parallel toward Pyongyang and China’s Yalu River.',
    impact: 'Shifting front lines uprooted millions of civilians amidst bombings and executions, while MacArthur ignored Zhou Enlai’s clear warnings.',
    bridgeToNext: '300,000 Chinese soldiers crossed quietly into northern Korean ridges.',
    keyAgents: ['General Douglas MacArthur', 'Zhou Enlai', 'Korean Civilians'],
    vocabIdx: [3, 4, 5],
  },
  // L3
  {
    era: 'kt1', stream: 'korea_war', date: 'Oct–Dec 1950', shortDate: 'Winter 1950',
    shortTitle: 'China Enters & Chosin Retreat',
    title: 'Peng Dehuai’s People’s Volunteer Army Surrounds UN Forces at Chosin Reservoir',
    specTag: 'Part 1.3 • Chinese Intervention', lessonIndex: 2, stageNum: 2,
    catalyst: 'Fearing US bases near Manchuria’s industrial belt and the US Seventh Fleet near Taiwan, Mao Zedong sent Peng Dehuai’s PVA south across the Yalu.',
    turningPoint: 'Marching at night and hiding under snow sheets by day, 300,000 Chinese troops ambushed split UN columns at Chosin Reservoir in November 1950 and retook Seoul by January 1951.',
    impact: 'The retreat shattered MacArthur’s “home by Christmas” boast and proved China could fight superpower armies.',
    bridgeToNext: 'Command conflict erupted between Washington and Tokyo.',
    keyAgents: ['Mao Zedong', 'Peng Dehuai', 'US Marines'],
    vocabIdx: [0, 1, 2],
  },
  {
    era: 'kt1', stream: 'korea_war', date: '11 Apr 1951', shortDate: 'Apr 1951',
    shortTitle: 'Truman Sacks General MacArthur',
    title: 'Limited War Clash Forces Truman to Dismiss MacArthur (11 April 1951)',
    specTag: 'Part 1.3 • Limited War', lessonIndex: 2, stageNum: 5,
    catalyst: 'After General Ridgway stabilised lines near the 38th parallel, MacArthur publicly urged bombing China and preparing thirty atomic bombs.',
    turningPoint: 'Defying gag rules to wreck Truman’s peace feelers with “No substitute for victory”, MacArthur forced Truman to fire him on 11 April 1951.',
    impact: 'Though briefly unpopular, Truman protected elected civilian supremacy over generals and avoided World War Three with the USSR.',
    bridgeToNext: 'Two years of bloody hilltop trench warfare settled along the 38th parallel.',
    keyAgents: ['Harry S. Truman', 'General Douglas MacArthur', 'Matthew Ridgway'],
    vocabIdx: [3, 6, 7],
  },
  // L4
  {
    era: 'kt1', stream: 'korea_war', date: '1951–Mar 1953', shortDate: '1951–1953',
    shortTitle: 'Panmunjom & Stalin’s Death',
    title: 'Stalemate, Bombing of the North, Eisenhower & Stalin’s Death (1953)',
    specTag: 'Part 1.4 • Deadlock & Diplomacy', lessonIndex: 3, stageNum: 3,
    catalyst: 'Heavy US aerial bombing flattened Pyongyang as hilltop trenches stalled near the 38th parallel, while Panmunjom truce talks froze over voluntary repatriation of POWs.',
    turningPoint: 'Eisenhower’s November 1952 election brought atomic pressure, yet Joseph Stalin’s death on 5 March 1953 made Moscow urge compromise in Beijing and Pyongyang.',
    impact: 'Neutral POW screening via Operation Big Switch cleared the way for a final truce.',
    bridgeToNext: 'Commanders signed an armistice separating Korea without a formal peace treaty.',
    keyAgents: ['Dwight D. Eisenhower', 'Joseph Stalin', 'Panmunjom Envoys'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt1', stream: 'korea_war', date: '27 Jul 1953', shortDate: 'Jul 1953',
    shortTitle: 'Korean Armistice & DMZ',
    title: 'July 1953 Armistice Sets the DMZ After 3 Million Korean Deaths',
    specTag: 'Part 1.4 • Impact of Korea', lessonIndex: 3, stageNum: 4,
    catalyst: 'Though Syngman Rhee boycotted signing because Korea stayed split, UN, North Korean and Chinese chiefs signed the 27 July 1953 Armistice.',
    turningPoint: 'Fighting ceased along a four-kilometre Demilitarised Zone near the 38th parallel, after roughly three million Korean deaths and 36,000 US dead.',
    impact: 'Containment held South Korea and boosted UN prestige, yet quadrupled US defence budgets and spurred Washington to back SEATO and French forces in Vietnam.',
    bridgeToNext: 'Attention shifted south to French colonial collapse at Dien Bien Phu.',
    keyAgents: ['Korean Civilians', 'SEATO Allies', 'UN Command'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L5
  {
    era: 'kt2', stream: 'vietnam_escalation', date: 'May–Jul 1954', shortDate: '1954',
    shortTitle: 'Dien Bien Phu & Geneva Accords',
    title: 'Vo Nguyen Giap’s Dien Bien Phu Triumph & the 1954 Geneva Accords',
    specTag: 'Part 2.1 • Dien Bien Phu & Geneva', lessonIndex: 4, stageNum: 2,
    catalyst: 'After France ruled Indochina and Ho Chi Minh’s Viet Minh fought independence, General Vo Nguyen Giap hauled heavy guns across hills around Dien Bien Phu.',
    turningPoint: 'French troops surrendered on 7 May 1954; the July 1954 Geneva Accords split Vietnam temporarily at the 17th parallel with national elections pledged for July 1956.',
    impact: 'Neither Washington nor Saigon signed Geneva’s declaration, fearing Domino Theory defeat if Ho Chi Minh won democratic polls.',
    bridgeToNext: 'Eisenhower funded Ngo Dinh Diem to build an anti-communist southern state.',
    keyAgents: ['Ho Chi Minh', 'General Vo Nguyen Giap', 'French Garrison'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt2', stream: 'vietnam_escalation', date: '1955–1960', shortDate: '1955–1960',
    shortTitle: 'Diem Cancels Vote & NLF Forms',
    title: 'Diem Blocks 1956 Elections as Rural Grievances Spark the Vietcong (1960)',
    specTag: 'Part 2.1 • Diem & Vietcong', lessonIndex: 4, stageNum: 5,
    catalyst: 'Backed by US aid and military advisers, Catholic dictator Ngo Dinh Diem rigged votes, returned land to landlords, and curbed 70% Buddhist traditions.',
    turningPoint: 'Cancelling 1956 national unity polls pushed southern dissidents and women organisers like Nguyen Thi Dinh into forming the National Liberation Front (Vietcong) in December 1960.',
    impact: 'Reopening mountain trails from Hanoi in 1959 supplied guns to guerrilla units across southern villages.',
    bridgeToNext: 'President Kennedy stepped in with thousands of advisers and fenced hamlets.',
    keyAgents: ['Ngo Dinh Diem', 'Nguyen Thi Dinh', 'Vietcong (NLF)'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L6
  {
    era: 'kt2', stream: 'vietnam_escalation', date: '1961–1963', shortDate: '1961–1963',
    shortTitle: 'Advisers & Buddhist Crisis',
    title: 'JFK’s 16,000 Advisers, Strategic Hamlets & Diem’s 1963 Overthrow',
    specTag: 'Part 2.2 • Kennedy & Buddhist Crisis', lessonIndex: 5, stageNum: 2,
    catalyst: 'Fearing Cold War setbacks after Cuba and Berlin, President Kennedy raised US advisers to 16,000 and backed forced Strategic Hamlets that angered villagers.',
    turningPoint: 'After temple crackdowns and monk Thich Quang Duc’s protest during the 1963 Buddhist Crisis, Washington sent Cable 243 and Saigon generals killed Diem on 2 November 1963.',
    impact: 'Unstable rotating coups left Saigon weaker than ever when Lyndon B. Johnson entered the White House.',
    bridgeToNext: 'Tensions at sea in August 1964 gave Johnson sweeping war authority.',
    keyAgents: ['John F. Kennedy', 'Thich Quang Duc', 'Saigon Generals'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt2', stream: 'vietnam_escalation', date: 'Aug 1964–Mar 1965', shortDate: '1964–1965',
    shortTitle: 'Tonkin & Da Nang Marines',
    title: 'Gulf of Tonkin Resolution (1964), Rolling Thunder & Marines at Da Nang (1965)',
    specTag: 'Part 2.2 • Tonkin & Combat Troops', lessonIndex: 5, stageNum: 4,
    catalyst: 'Clashes involving USS Maddox on 2 August 1964 and unverified 4 August radar tracks let Johnson ask Congress for war powers while campaigning against Barry Goldwater.',
    turningPoint: 'Passing 88 to 2 in the Senate, the Gulf of Tonkin Resolution became a blank cheque; by March 1965 Rolling Thunder jets bombed North Vietnam and combat Marines waded ashore at Da Nang.',
    impact: 'US forces climbed from 16,000 advisers to 184,000 combat troops in 1965 and 536,000 by 1968.',
    bridgeToNext: 'High-tech firepower soon collided with adaptable guerrilla tactics.',
    keyAgents: ['Lyndon B. Johnson', 'Barry Goldwater', 'US Marines'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L7
  {
    era: 'kt2', stream: 'vietnam_escalation', date: '1965–1968', shortDate: '1965–1968',
    shortTitle: 'Cu Chi Tunnels & Trail',
    title: 'Vietcong Guerrillas, Booby Traps, Cu Chi Tunnels & the Ho Chi Minh Trail',
    specTag: 'Part 2.3 • Guerrilla Tactics', lessonIndex: 6, stageNum: 1,
    catalyst: 'Outgunned in open battles, Vietcong units wore civilian peasant black, lived under strict village codes, and struck patrols with bamboo punji booby traps.',
    turningPoint: 'Hidden bunker complexes like the Cu Chi tunnels sheltered clinics and workshops, while porters pushed heavy Soviet weapons and rice on bicycles down the bombed Ho Chi Minh Trail.',
    impact: 'Unbreakable guerrilla resilience turned General Westmoreland’s Search and Destroy body counts into a costly stalemate.',
    bridgeToNext: 'Frustrated US commanders turned toward burning huts and chemical defoliants.',
    keyAgents: ['Vietcong Fighters', 'Ho Chi Minh Trail Crews', 'General William Westmoreland'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt2', stream: 'vietnam_escalation', date: '1965–1970', shortDate: '1965–1970',
    shortTitle: 'Napalm, Agent Orange & Diary',
    title: 'Zippo Raids, Chemical Weapons & Dr Đặng Thùy Trâm’s Trail Clinic Diary',
    specTag: 'Part 2.3 • US Firepower vs Resolve', lessonIndex: 6, stageNum: 4,
    catalyst: 'Chasing body counts across villages, anxious US troops burned thatched homes in Zippo raids as Rolling Thunder dropped more explosives than Allies dropped in WWII.',
    turningPoint: 'US planes deployed chemical weapons—napalm and 20 million gallons of toxic Agent Orange—ruining forests and harming civilians without breaking clinics like Dr Đặng Thùy Trâm’s.',
    impact: 'Burning villages and civilian deaths (25,000 yearly) alienated farmers and strengthened Vietcong support.',
    bridgeToNext: 'Communist planners prepared a shocking nationwide offensive across lunar New Year.',
    keyAgents: ['Dr Đặng Thùy Trâm', 'South Vietnamese Villagers', 'USAF Crews'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L8
  {
    era: 'kt2', stream: 'vietnam_escalation', date: 'Jan–Mar 1968', shortDate: 'Early 1968',
    shortTitle: 'Tet Offensive & LBJ Steps Aside',
    title: 'Tet Offensive (1968), Walter Cronkite’s Stalemate Call & Johnson’s Exit',
    specTag: 'Part 2.4 • Tet & Credibility Gap', lessonIndex: 7, stageNum: 2,
    catalyst: 'On 31 January 1968, 70,000 communist fighters struck over 100 targets including Saigon’s US Embassy courtyard on live television and held ancient Hue for 25 days.',
    turningPoint: 'Though ~40,000 NLF fighters died, TV scenes blew open a massive credibility gap; CBS anchor Walter Cronkite declared stalemate, and on 31 March Johnson announced talks and dropped re-election.',
    impact: 'Military setbacks for the NLF still scored a decisive psychological victory inside American living rooms.',
    bridgeToNext: 'Weeks before Johnson’s speech, US soldiers committed an atrocity hidden until 1969.',
    keyAgents: ['Walter Cronkite', 'Lyndon B. Johnson', 'NLF & NVA Troops'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt2', stream: 'vietnam_escalation', date: '16 Mar 1968–1969', shortDate: '1968–1969',
    shortTitle: 'My Lai & 1969 Exposure',
    title: 'My Lai Massacre (1968), Hugh Thompson’s Rescue & Seymour Hersh’s Exposure (1969)',
    specTag: 'Part 2.4 • My Lai', lessonIndex: 7, stageNum: 4,
    catalyst: 'Frustrated by hidden mines and false briefing orders, US Charlie Company under Lt William Calley murdered ~500 unarmed villagers at My Lai on 16 March 1968.',
    turningPoint: 'Chopper pilot Warrant Officer Hugh Thompson landed between troops and villagers to rescue ten lives before Ronald Ridenhour and reporter Seymour Hersh broke senior officers’ cover-up in 1969.',
    impact: 'Graphic photographs left official US moral justifications shattered across the globe.',
    bridgeToNext: 'Incoming president Richard Nixon promised “Peace with Honour” via phased troop cuts.',
    keyAgents: ['Hugh Thompson Jr', 'Ronald Ridenhour', 'Seymour Hersh'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L9
  {
    era: 'kt3', stream: 'ending_vietnam', date: '1969–1971', shortDate: '1969–1971',
    shortTitle: 'Vietnamisation, Cambodia & Laos',
    title: 'Nixon’s Vietnamisation, Secret Cambodia Raids (1969) & Laos Collapse (1971)',
    specTag: 'Part 3.1 • Vietnamisation & Borders', lessonIndex: 8, stageNum: 3,
    catalyst: 'While cutting US ground troops from 536,000 toward under 30,000 and arming ARVN under Vietnamisation, Nixon hid 3,600 Operation Menu B-52 raids over neutral Cambodia.',
    turningPoint: 'Sending troops into Cambodia in April 1970 ignited US college strikes, while ARVN’s panicked flight during the 1971 Laos incursions proved Saigon remained fragile without US infantry.',
    impact: 'Bombing destabilised Cambodian rural society and fuelled Pol Pot’s Khmer Rouge rise.',
    bridgeToNext: 'Nixon combined Beijing and Moscow summits with heavy air attacks in 1972.',
    keyAgents: ['Richard Nixon', 'Henry Kissinger', 'ARVN Forces'],
    vocabIdx: [0, 1, 3, 5],
  },
  {
    era: 'kt3', stream: 'ending_vietnam', date: '1972', shortDate: '1972',
    shortTitle: '1972 Summits & Linebacker',
    title: '1972 Beijing & Moscow Diplomacy Plus Operation Linebacker II Force Paris Talks',
    specTag: 'Part 3.1 • Détente & Linebacker', lessonIndex: 8, stageNum: 5,
    catalyst: 'To break stalemate after stopping Hanoi’s 1972 Easter Offensive with Linebacker I, Nixon visited Mao in Beijing and Brezhnev in Moscow to leverage the Sino-Soviet split.',
    turningPoint: 'When Paris talks broke down again, eleven days of fierce December 1972 Linebacker II Christmas Bombing struck Hanoi until delegates returned to sign.',
    impact: 'Superpower summits and fierce air pressure delivered terms, though not true stability for Saigon.',
    bridgeToNext: 'Meanwhile, uncensored media and campus anger constrained Washington at home.',
    keyAgents: ['Richard Nixon', 'Mao Zedong', 'North Vietnamese Envoys'],
    vocabIdx: [2, 6, 7],
  },
  // L10
  {
    era: 'kt3', stream: 'ending_vietnam', date: '1965–1971', shortDate: '1965–1971',
    shortTitle: 'TV War, Draft & Kent State',
    title: 'Living-Room War Television, Draft Protest & Kent State Shootings (May 1970)',
    specTag: 'Part 3.2 • Media & Anti-War Protests', lessonIndex: 9, stageNum: 3,
    catalyst: 'Nightly TV clips, Senator Fulbright’s hearings, draft inequality rallies led by Muhammad Ali and Martin Luther King Jr, and protesting veterans steadily eroded support.',
    turningPoint: 'Following April 1970 Cambodia raids, 400 colleges went on strike and Ohio National Guardsmen shot dead four unarmed students at Kent State University on 4 May 1970.',
    impact: 'Live bloodshed on a US campus deeply polarised towns, campuses, and blue-collar families.',
    bridgeToNext: 'Secret government files leaked in 1971 stripped away executive credibility.',
    keyAgents: ['Muhammad Ali', 'Martin Luther King Jr', 'Kent State Students'],
    vocabIdx: [0, 1, 2, 3, 4],
  },
  {
    era: 'kt3', stream: 'ending_vietnam', date: '1971–1972', shortDate: '1971–1972',
    shortTitle: 'Pentagon Papers & 1972 Vote',
    title: 'Ellsberg’s 1971 Pentagon Papers vs Nixon’s 1972 Silent Majority Landslide',
    specTag: 'Part 3.2 • Trust vs Silent Majority', lessonIndex: 9, stageNum: 5,
    catalyst: 'In June 1971, analyst Daniel Ellsberg leaked the 47-volume Pentagon Papers proving four presidents had hidden war expansion plans from voters, prompting Congress to repeal Tonkin.',
    turningPoint: 'Yet blue-collar Hard Hat workers angered by militant flags helped Nixon’s Silent Majority win 49 states in November 1972.',
    impact: 'Even after Nixon’s landslide, domestic divisions barred Congress from funding another long Asian combat war.',
    bridgeToNext: 'Envoys finalised peace terms in Paris in January 1973.',
    keyAgents: ['Daniel Ellsberg', 'Richard Nixon', 'Hard Hat Voters'],
    vocabIdx: [5, 6, 7],
  },
  // L11
  {
    era: 'kt3', stream: 'ending_vietnam', date: 'Jan–Nov 1973', shortDate: '1973',
    shortTitle: 'Paris Accords & War Powers',
    title: '1973 Paris Peace Accords, Operation Homecoming, Watergate & War Powers Act',
    specTag: 'Part 3.3 • Paris Accords & Watergate', lessonIndex: 10, stageNum: 2,
    catalyst: 'Kissinger, Le Duc Tho and PRG Foreign Minister Nguyễn Thị Bình signed the 27 January 1973 Paris Peace Accords, bringing US troops out by 29 March and freeing 591 POWs in Operation Homecoming.',
    turningPoint: 'Over 100,000 NVA soldiers remained inside South Vietnam while Watergate forced Nixon to quit in 1974 and the 1973 War Powers Act plus funding cuts starved ARVN.',
    impact: 'President Gerald Ford lacked both legal power and voter support to send bombers back.',
    bridgeToNext: 'Hanoi tested US resolve at Phuoc Long before launching its 1975 offensive.',
    keyAgents: ['Henry Kissinger', 'Nguyễn Thị Bình', 'Gerald Ford'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt3', stream: 'ending_vietnam', date: 'Mar–30 Apr 1975', shortDate: 'Apr 1975',
    shortTitle: 'Spring Offensive & Saigon',
    title: '1975 Spring Offensive, Frequent Wind & Fall of Saigon (30 April 1975)',
    specTag: 'Part 3.3 • Fall of Saigon', lessonIndex: 10, stageNum: 5,
    catalyst: 'After Phuoc Long fell in January 1975 with zero US strikes, General Van Tien Dung’s March 1975 Spring Offensive shattered fuel-starved ARVN armies in fifty-five days.',
    turningPoint: 'Operation Frequent Wind choppers evacuated 7,000 people to fleet ships before NVA tank 843 crashed through Saigon’s Palace gates on 30 April 1975.',
    impact: 'Vietnam united under Hanoi as Ho Chi Minh City after thirty years of conflict.',
    bridgeToNext: 'Historians weighed why the superpower failed—and measured the devastating regional human toll.',
    keyAgents: ['General Van Tien Dung', 'President Nguyen Van Thieu', 'Saigon Evacuees'],
    vocabIdx: [4, 5, 6, 7],
  },
  // L12
  {
    era: 'kt3', stream: 'ending_vietnam', date: '1954–1975', shortDate: '1954–1975',
    shortTitle: 'Weighing Failure in Vietnam',
    title: 'Nationalist Resolve, Saigon Corruption, Tactical Flaws & $168bn Strain Explain Defeat',
    specTag: 'Part 3.4 • Reasons for US Failure', lessonIndex: 11, stageNum: 4,
    catalyst: 'While 12-month US tours fought an unpopular limited war costing $168 billion, Ho Chi Minh’s troops waged a thirty-year nationalist fight backed by Chinese and Soviet weapons.',
    turningPoint: 'Search and Destroy Zippo raids, napalm, Agent Orange and My Lai pushed villages toward the NLF, while backing corrupt regimes from Diem to Thieu left Saigon hollow without US air cover.',
    impact: 'McNamara himself later admitted Washington fatally misread Vietnamese nationalism purely through Domino Cold War eyes.',
    bridgeToNext: 'Indochina and the United States carried lasting scars into subsequent decades.',
    keyAgents: ['Robert McNamara', 'Le Ly Hayslip', 'Ho Chi Minh'],
    vocabIdx: [0, 1, 2, 3],
  },
  {
    era: 'kt3', stream: 'ending_vietnam', date: '1975 Onwards', shortDate: '1975 Legacy',
    shortTitle: 'Human Toll & Vietnam Syndrome',
    title: '2–3 Million Indochinese Dead, 58,000 US Dead, Boat People & the Vietnam Syndrome',
    specTag: 'Part 3.4 • Legacy of Conflict', lessonIndex: 11, stageNum: 5,
    catalyst: 'Twenty-five years of Asian wars left roughly three million Koreans and 2–3 million Indochinese dead across bombed landscapes.',
    turningPoint: 'Millions fled Indochina as boat people refugees while Agent Orange devastation scarred soil and children; 58,000 US dead filled Washington’s Memorial Wall.',
    impact: 'Defeat created the lasting “Vietnam Syndrome”, making future US governments cautious about large foreign ground wars.',
    bridgeToNext: 'Review how containment held along Korea’s 38th parallel yet unravelled across Vietnam by 1975.',
    keyAgents: ['Indochinese Civilians', 'Boat People Refugees', 'US Veterans'],
    vocabIdx: [4, 5, 6, 7],
  },
];

function buildTimelineSidecar() {
  const milestones = RAW_MILESTONES.map((m, i) => {
    const lesson = unitData.lessons[m.lessonIndex];
    const blk = lesson.narrative_blocks[m.stageNum - 1];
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
      id: `aqa_conflict_asia_ms_${String(i + 1).padStart(2, '0')}`,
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
      examTip: `AQA Paper 1B: link "${m.shortTitle}" (${m.shortDate}) straight into Q3 (8m Account) causal chains or Q4 (16+4 SPaG) factor weighing.`,
    };
  });

  return {
    unitId: UNIT_ID,
    schemaVersion: 'v1-curated-living-timeline',
    courseTitle: 'Conflict and Tension in Asia, 1950–1975',
    eyebrow: 'AQA GCSE 8145/1B/D (PAPER 1B) • CHRONOLOGICAL & THEMATIC TIMELINE • 24 MILESTONES',
    beatLabels: {
      catalyst: '1. Trigger / Cause',
      turningPoint: '2. Key Crisis / Turning Point',
      impact: '3. Military & Diplomatic Consequence (Q3/Q4)',
      bridgeBadge: '🔗 Chronological Bridge',
    },
    streamFilters: [
      { id: 'korea_war', label: 'Part 1: Conflict in Korea (1945–1953)' },
      { id: 'vietnam_escalation', label: 'Part 2: Escalation in Vietnam (1954–1968)' },
      { id: 'ending_vietnam', label: 'Part 3: Ending of Conflict (1969–1975)' },
    ],
    eras: [
      {
        id: 'kt1',
        code: 'Part 1',
        badge: 'PART 1 (KT1)',
        pillLabel: 'Part 1: Korea (1950–53)',
        title: 'Part 1: Conflict in Korea, 1950–1953',
        color: '#1d4ed8',
        accent: '#2563eb',
        softBg: '#eff6ff',
        softBorder: '#bfdbfe',
      },
      {
        id: 'kt2',
        code: 'Part 2',
        badge: 'PART 2 (KT2)',
        pillLabel: 'Part 2: Vietnam (1954–68)',
        title: 'Part 2: Escalation of Conflict in Vietnam, 1954–1968',
        color: '#b91c1c',
        accent: '#dc2626',
        softBg: '#fef2f2',
        softBorder: '#fecaca',
      },
      {
        id: 'kt3',
        code: 'Part 3',
        badge: 'PART 3 (KT3)',
        pillLabel: 'Part 3: Endgame (1969–75)',
        title: 'Part 3: The Ending of Conflict in Vietnam, 1969–1975',
        color: '#047857',
        accent: '#059669',
        softBg: '#ecfdf5',
        softBorder: '#a7f3d0',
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
    { badge: 'CAUSAL DRIVER', stem: 'Driven by ____________, Washington and regional leaders moved to' },
    { badge: 'KEY MECHANISM', stem: 'Through ____________ and ____________, armed conflict' },
    { badge: 'DIRECT IMPACT', stem: 'Consequently, ____________ shifted the balance of war by' },
  ],
  [
    { badge: 'CONTRASTING VIEW', stem: 'Whereas ____________ sought ____________, ____________ instead' },
    { badge: 'TURNING POINT', stem: 'Once ____________ occurred, containment strategy' },
    { badge: 'SIGNIFICANCE', stem: 'This proved decisive for ____________ by revealing' },
  ],
  [
    { badge: 'CRISIS TRIGGER', stem: 'Triggered by ____________, policymakers in Washington' },
    { badge: 'TACTICAL SHIFT', stem: 'By pairing ____________ with ____________, local forces' },
    { badge: 'LONG-TERM LEGACY', stem: 'Over time, ____________ undermined public trust by' },
  ],
  [
    { badge: 'CORE FEATURE', stem: 'A central flaw of ____________ was ____________, which' },
    { badge: 'BATTLEFIELD TEST', stem: 'Faced with ____________, commanders responded by' },
    { badge: 'CONSEQUENCE', stem: 'For ordinary villagers and soldiers, ____________ meant' },
  ],
  [
    { badge: 'STRATEGIC DILEMMA', stem: 'Confronted with ____________, US presidents gambled on' },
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
      const cueTerms = [];
      for (const cand of [...boldTerms, ...lesson.vocab.map((v) => v.term)]) {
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
        stripParens(wb.trigger || wb.desc || '').replace(/\.$/, ''),
        sentences[0] || '',
        sentences[1] || sentences[0] || '',
        sentences[sentences.length - 1] || stripParens(wb.desc || '').replace(/\.$/, ''),
      ];
      for (let i = 0; i < 4; i++) {
        const hint = capWords(cueTerms[i], 4);
        const cue = capWords(stripParens(cueSources[i] || '').replace(/^\[\d+\.\d+\]\s*/, ''), 14);
        passage.push({ hint, bullet: `${hint} -> ${cue}` });
      }

      const nextWb = lesson.workbook_stages[sIdx + 1];
      const prevWb = sIdx > 0 ? lesson.workbook_stages[sIdx - 1] : null;
      const context = [];
      if (nextWb) {
        context.push({
          hint: `Leads to Stage ${stageNum + 1}`,
          bullet: `${capWords(nextWb.title, 5)} -> ${capWords(nextWb.question, 14)}`,
        });
      } else if (lIdx + 1 < unitData.lessons.length) {
        const nextL = unitData.lessons[lIdx + 1];
        context.push({
          hint: `Next ${nextL.prefix}`,
          bullet: `${stripParens(nextL.prefix)} -> ${capWords(nextL.enquiry, 13)}`,
        });
      } else {
        context.push({
          hint: 'Course Synthesis',
          bullet: 'Completes the arc from 1950 Korea through US escalation in Vietnam to April 1975',
        });
      }

      if (prevWb) {
        context.push({
          hint: `Builds on Stage ${stageNum - 1}`,
          bullet: `Links from ${capWords(prevWb.title, 5)} to show clear causal escalation`,
        });
      } else {
        context.push({
          hint: `AQA Paper 1B`,
          bullet: `Anchor exact names and dates from ${stripParens(wb.date)} for top exam marks`,
        });
      }

      const stems = STEM_FAMILIES[(lIdx * 2 + sIdx) % STEM_FAMILIES.length];
      const watchOut = capWords(
        `Keep within ${wb.date} and link ${cueTerms[0]} clearly to wider Cold War tension`,
        18,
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
    1: { label: 'Part 1: Conflict in Korea 1950–53', dateChip: '1950–1953', side: 'left', color: '#1d4ed8', search: 'Inchon' },
    2: { label: 'Part 2: Escalation in Vietnam 1954–68', dateChip: '1954–1968', side: 'right', color: '#b91c1c', search: 'Tonkin' },
    3: { label: 'Part 3: Ending of Conflict 1969–75', dateChip: '1969–1975', side: 'left', color: '#047857', search: 'Saigon' },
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
          const tagPool = ['Source', 'Utility', 'Account', 'Essay'];
          const r4Label =
            cIdx === 0 && bolds[0]
              ? trunc(`${bolds[0]} → ${st.title}`, 46)
              : trunc(st.title, 46);

          const twig1 = trunc(`${bolds[0] || st.date}: ${stripParens(st.desc).split('.')[0]}`, 44);
          const twig2 = trunc(`${bolds[1] || 'Outcome'}: ${stripParens(st.question)}`, 44);

          return {
            id: `kt${ktNum}_${tIdx + 1}_${g.idSuffix}_c${cIdx + 1}`,
            tier: 4,
            tag: tagPool[(stIdx + tIdx) % tagPool.length],
            label: r4Label,
            lessonIndex: lessonIdx,
            stageIndex: stIdx,
            searchTerm: bolds[0] || st.title,
            gloss: `${stripParens(st.desc)} ${stripParens(blk.text.replace(/<[^>]+>/g, ' ').slice(0, 180))}`,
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
          gloss: g.stages.map((si) => stripProseRefs(lesson.narrative_blocks[si].text)).join(' ').slice(0, 260),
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
    optionCode: '8145/1B/D',
    paperType: 'AQA Paper 1B',
    paperLabel: 'AQA Paper 1 · Section B (Wider World Depth Study)',
    courseTitle: 'Conflict and Tension in Asia, 1950–1975',
    examDateBoundary: '1950–1975',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1B/D). Independent educational resource — not endorsed by AQA.',
    contextBoundaryNote:
      'Covers the Cold War in East Asia from Korea’s 1945 partition and 1950–53 Korean War through French defeat at Dien Bien Phu, US escalation in Vietnam, domestic US protest, and the 30 April 1975 Fall of Saigon.',
    root: {
      id: 'root',
      tier: 0,
      label: 'Conflict & Tension in Asia 1950–75',
      subLabel: 'AQA 8145/1B/D',
      dateChip: '1950–1975',
      gloss:
        'Twenty-five years from the Korean War (38th parallel, UN Resolution 83, Inchon, China, MacArthur, Panmunjom) through Vietnam escalation (Dien Bien Phu, Geneva, Diem, Tonkin, guerrillas, Tet, My Lai) to Vietnamisation, Kent State, Paris Accords, and Saigon’s 1975 fall.',
      children: ktChildren,
    },
  };
}

// ============================================================================
// 4. SPECIFICATION TREE (`spec_trees/aqa_conflict_asia.json`)
// ============================================================================
function buildSpecTreeSidecar() {
  const rescueTop10 = [
    {
      year: '1945–Jun 1950',
      event: 'Partition at the 38th Parallel, Containment & June 1950 Invasion',
      significance:
        'Cold War division forged rival states under Kim Il Sung and Syngman Rhee; Mao’s 1949 win, Soviet T-34 tanks and Acheson’s omission sparked Kim’s 25 June 1950 attack.',
    },
    {
      year: 'Jun–Oct 1950',
      event: 'Soviet UN Boycott, Pusan Defence, Inchon Landings & Push to the Yalu',
      significance:
        'Resolution 83 raised 16 UN nations (90% US); MacArthur’s September Inchon landings freed Seoul before rollback crossed the 38th parallel toward China’s Yalu River.',
    },
    {
      year: 'Oct 1950–Apr 1951',
      event: 'Chinese Intervention, Chosin Reservoir & Dismissal of MacArthur',
      significance:
        '300,000 People’s Volunteer Army soldiers encircled UN troops at Chosin and retook Seoul; Truman sacked MacArthur on 11 April 1951 to guard limited war and civilian control.',
    },
    {
      year: '1951–Jul 1953',
      event: 'Panmunjom POW Deadlock, Stalin’s Death & July 1953 Armistice',
      significance:
        'Voluntary repatriation stalled talks for two years until Eisenhower’s election and Stalin’s March 1953 death unlocked the DMZ truce after three million deaths.',
    },
    {
      year: '1954–1960',
      event: 'Dien Bien Phu, 1954 Geneva Accords, Diem & Birth of the Vietcong',
      significance:
        'Vo Nguyen Giap defeated France in May 1954; cancelling promised 1956 votes and Diem’s landlord/anti-Buddhist rule sparked the December 1960 NLF (Vietcong).',
    },
    {
      year: '1961–Mar 1965',
      event: '16,000 JFK Advisers, Buddhist Crisis, Tonkin Resolution & Da Nang Marines',
      significance:
        'Strategic Hamlets and Diem’s November 1963 overthrow left coups; USS Maddox reports won Johnson the 88–2 Tonkin blank cheque before 1965 bombing and Da Nang Marines.',
    },
    {
      year: '1965–1968',
      event: 'Guerrilla Warfare, Ho Chi Minh Trail vs Zippo Raids & Chemical Weapons',
      significance:
        'Cu Chi tunnels, punji traps and Trail bicycles defied Rolling Thunder, napalm and Agent Orange, while Search and Destroy pushed villagers toward the NLF.',
    },
    {
      year: 'Jan–Mar 1968 & 1969',
      event: 'Tet Offensive, Walter Cronkite, LBJ Exit & My Lai Exposure',
      significance:
        'TV images inside Saigon’s US Embassy exposed a credibility gap forcing LBJ to bow out; Hugh Thompson’s rescue and Hersh’s 1969 My Lai report wrecked US moral claims.',
    },
    {
      year: '1969–1972',
      event: 'Vietnamisation, Cambodia/Laos Raids, Kent State, Pentagon Papers & Linebacker',
      significance:
        'As US troops cut below 30,000, secret Cambodia raids triggered Kent State shootings (May 1970) and the 1971 Pentagon Papers before 1972 summits and Linebacker II.',
    },
    {
      year: '1973–30 Apr 1975',
      event: 'Paris Peace Accords, Watergate, War Powers Act & Fall of Saigon',
      significance:
        'Homecoming freed 591 POWs yet left 100,000+ NVA inside the South; Watergate and aid cuts prevented return during Hanoi’s 55-day 1975 Spring Offensive and Frequent Wind.',
    },
  ];

  const fences = {
    1: {
      fence: '1945–Jul 1953',
      warn: 'Part 1 ends cleanly at the 27 July 1953 Korean Armistice—do not mix Korean DMZ events into Vietnam essays.',
    },
    2: {
      fence: '1954–1968',
      warn: 'Part 2 examines escalation from Dien Bien Phu (1954) through Tet and My Lai (1968); keep Nixon’s Vietnamisation and Paris Accords in Part 3.',
    },
    3: {
      fence: '1969–30 Apr 1975',
      warn: 'Part 3 runs from Nixon’s 1969 Vietnamisation through the 30 April 1975 Fall of Saigon—stay strictly inside 1975 boundaries.',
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
      const b0Plain = stripProseRefs(lesson.narrative_blocks[0].text);
      const b1Plain = stripProseRefs(lesson.narrative_blocks[1].text);
      const b2Plain = stripProseRefs(lesson.narrative_blocks[2].text);
      const b3Plain = stripProseRefs(lesson.narrative_blocks[3].text);
      const b4Plain = stripProseRefs(lesson.narrative_blocks[4].text);

      const anchors = [
        {
          id: `kt${ktNum}_${tIdx + 1}_a1`,
          title: `${lesson.workbook_stages[0].title} & ${lesson.workbook_stages[1].title}`,
          dateTag: lesson.workbook_stages[0].date,
          lessonIndex: lessonIdx,
          recallPrompt: lesson.workbook_stages[0].question,
          facts: [
            b0Plain,
            b1Plain,
            `Specification focus: ${cleanPoints.slice(0, Math.ceil(cleanPoints.length / 2)).join('; ').replace(/[()]/g, '')}.`,
          ],
          examLens: {
            lensType: 'AQA Paper 1 Sec B (8145/1B/D)',
            points: [
              { label: 'Q1 Source Analysis (4m)', text: `Combine 1–2 concrete details from Source A with contextual knowledge on ${lesson.workbook_stages[0].title.toLowerCase()}.` },
              { label: 'Q2 Utility of Sources B & C (12m)', text: `Evaluate content, provenance at exact date, and own knowledge on BOTH sources plus a balanced verdict.` },
              { label: 'Q3 Write an Account (8m)', text: `Trace 2–3 linked causal phases showing how events increased tension or shifted war.` },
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
            b2Plain,
            b3Plain,
            `${b4Plain} — ${cleanPoints.slice(Math.ceil(cleanPoints.length / 2)).join('; ').replace(/[()]/g, '')}.`,
          ],
          examLens: {
            lensType: 'AQA Paper 1 Sec B (8145/1B/D)',
            points: [
              { label: 'Q2 Utility (12m)', text: `Weigh wartime official spin against civilian, soldier, or confidential archives without simplistic dismissal.` },
              { label: 'Q3 Account (8m)', text: `Connect turning points across ${lesson.visual_story_sheet.datesBadge} to wider international crisis.` },
              { label: 'Q4 Statement Essay (16m + 4 SPaG)', text: `Weigh the named factor against 2+ other factors with causal links and a sustained verdict.` },
            ],
          },
          questionSearchTerm: lesson.vocab[2].term.toLowerCase(),
        },
      ];

      return {
        id: `kt${ktNum}_${tIdx + 1}`,
        code,
        tier: 2,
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
    optionCode: '8145/1B/D',
    paperLabel: 'AQA Paper 1 · Section B (Wider World Depth Study)',
    courseTitle: 'Conflict and Tension in Asia, 1950–1975',
    examDateBoundary: '1950–1975',
    disclaimer: 'Aligned to AQA GCSE (9–1) History (8145/1B/D). Independent educational resource — not endorsed by AQA.',
    nonExaminedContextNote:
      'Korea’s 1945 liberation from Japan and the 1949 Chinese Revolution explain the Cold War context of the June 1950 Korean invasion; post-1975 events lie outside Option 1B/D.',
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
    const b4Plain = stripProseRefs(l.narrative_blocks[4].text);
    lessonsObj[l.id] = {
      curriculum_link: l.teacher_notes.curriculum_link,
      discussion_question: l.enquiry,
      discussion_guidance: b4Plain,
      misconceptions: l.teacher_notes.misconceptions,
      send_adaptation: l.teacher_notes.send_adaptation,
      stretch_challenge: l.teacher_notes.stretch_challenge,
      safeguarding_impartiality:
        idx === 1 || idx === 3
          ? 'Handle Korean civilian displacement, bombing, and three million war deaths sensitively alongside Cold War containment analysis.'
          : idx === 5
            ? 'Present Thich Quang Duc’s June 1963 self-immolation respectfully through historical causes rather than graphic images.'
            : idx === 7
              ? 'Teach the March 1968 My Lai Massacre with solemn historical dignity, contrasting Lt Calley’s orders with Warrant Officer Hugh Thompson’s rescue.'
              : idx === 9
                ? 'Handle the May 1970 Kent State shootings calmly using official inquiry mapping rather than graphic photography.'
                : null,
      source_context: l.teacher_notes.source_context,
    };
  });

  return {
    unit_id: UNIT_ID,
    unit_overview: {
      curriculum_focus:
        'AQA GCSE (9–1) History Paper 1 Section B Option BD: Conflict and Tension in Asia, 1950–1975 (8145/1B/D).',
      disciplinary_threads:
        'Strict AQA Paper 1B Tariffs (40 marks + 4 SPaG = 44 marks, 60 mins): Q1 Source A supports/opposes — How do you know? (4m), Q2 How useful are Sources B and C? (12m), Q3 Write an account of how X caused crisis/escalation/failure (8m), Q4 Statement evaluation essay (16m + 4 SPaG).',
      non_specialist_summary:
        'AQA Option 1B/D traces Asia’s major Cold War conflicts: Part 1 Conflict in Korea (38th parallel partition, UN Resolution 83, Inchon, Chinese entry, MacArthur dismissal, Panmunjom Armistice), Part 2 Escalation in Vietnam (Dien Bien Phu, Geneva, Diem & NLF, JFK advisers, Tonkin, guerrilla vs high-tech tactics, Tet & My Lai), and Part 3 Ending Conflict in Vietnam (Vietnamisation, Cambodia & Laos, US TV/protests & Kent State, Paris Peace Accords, Watergate & Fall of Saigon, failure assessment).',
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
    const fc = l.four_corners || {};
    out[l.id] = {
      enquiry: fc.question || fc.prompt || l.enquiry,
      corners: (fc.corners || []).map((c, idx) => {
        const body = c.note || c.summary || '';
        return {
          ...CORNER_STYLES[idx],
          label: c.label.toUpperCase(),
          title: c.label,
          detail: body,
          starter: `&ldquo;Our corner (${c.label}) mattered most because ${body.charAt(0).toLowerCase()}${body.slice(1).replace(/\.$/, '')}.&rdquo;`,
        };
      }),
    };
  });
  return `/**
 * ARENA FOUR CORNERS: Conflict and Tension in Asia, 1950–1975 (aqa_conflict_asia)
 * 12 Curated Evaluative Historical Debates across Parts 1–3 (AQA 8145/1B/D).
 */
export const AQA_CONFLICT_ASIA_CORNERS = ${JSON.stringify(out, null, 2)};\n`;
}

const STANDOFF_DEBATES = [
  {
    prompt: 'Was the Korean War Primarily a Local Korean Civil Conflict or a Superpower Cold War Clash?',
    left: { name: 'Historian A: Korean Nationalism', title: 'Rival Regimes Since 1945', points: ['Kim Il Sung and Syngman Rhee both fought deadly border raids to reunify Korea long before 25 June 1950.', 'North Korean pressure pushed cautious Stalin into approving Soviet T-34 tank deliveries.'] },
    right: { name: 'Historian B: Superpower Dominoes', title: 'Stalin, Mao & Containment', points: ['Partition along the 38th parallel resulted purely from US–Soviet Cold War occupation.', 'Kim could not strike without Moscow’s tanks, Beijing’s backing, or Washington’s NSC-68 Domino response.'] },
  },
  {
    prompt: 'Did Crossing the 38th Parallel After Inchon Turn a UN Defence Into an Avoidable Wider War?',
    left: { name: 'Historian A: Rollback Overreach', title: 'Stretching UN Resolution 83', points: ['Inchon freed Seoul inside two weeks, achieving the original UN goal to repel aggression.', 'Marching toward China’s Yalu River defied Zhou Enlai’s clear warnings and provoked 300,000 Chinese troops.'] },
    right: { name: 'Historian B: Cold War Momentum', title: 'Uniting Korea Under Deterrence', points: ['Stopping at the 38th parallel left Kim Il Sung’s army alive to invade South Korea again.', 'UN Resolution 83 left room to secure lasting peace once North Korean columns collapsed.'] },
  },
  {
    prompt: 'Was President Truman Right to Dismiss General MacArthur in April 1951?',
    left: { name: 'Historian A: Protecting Limited War', title: 'Civilian Rule & Avoiding WW3', points: ['MacArthur violated gag orders publicly and wanted atomic strikes plus bombing Manchuria.', 'Firing him upheld democratic civilian supremacy over generals and prevented Soviet nuclear war.'] },
    right: { name: 'Historian B: Stalemate Cost', title: 'Frustrating Trench Deadlock', points: ['Voters cheered MacArthur as the hero of Inchon returning home after stopping Kim.', 'Ending mobile war trapped UN soldiers in two years of deadly Panmunjom hillside trenches.'] },
  },
  {
    prompt: 'Did Stalin’s Death or Battlefield Stalemate Do More to End the Korean War in July 1953?',
    left: { name: 'Historian A: Moscow’s 1953 Shift', title: '5 March 1953 Breakthrough', points: ['Stalin had encouraged Beijing and Pyongyang to stall truce talks over POW repatriation.', 'Days after Stalin died, new Soviet leaders ordered Asian allies to compromise at Panmunjom.'] },
    right: { name: 'Historian B: Attrition & Eisenhower', title: 'Exhaustion & Atomic Warnings', points: ['Two years of stalemate near 38°N, three million dead and flattened Pyongyang exhausted all armies.', 'Eisenhower’s November 1952 election and nuclear hints raised urgency on Beijing to settle.'] },
  },
  {
    prompt: 'Was Cancelling the 1956 Elections the Root Cause of the Vietnam War?',
    left: { name: 'Historian A: Broken Geneva Promise', title: 'Blocking 1956 National Polls', points: ['Geneva explicitly declared the 17th parallel temporary pending July 1956 unity elections.', 'Blocking polls alongside Diem’s landlord and anti-Buddhist abuses created the 1960 Vietcong revolt.'] },
    right: { name: 'Historian B: Containment & Hanoi', title: 'Domino Fears & 1959 Trail', points: ['Eisenhower feared a Ho Chi Minh election sweep would pull Laos and Cambodia into communism.', 'Hanoi’s 1959 decision to reopen Laos trails turned local unrest into organised guerrilla war.'] },
  },
  {
    prompt: 'Did President Kennedy or President Johnson Bear Greater Responsibility for Escalating Vietnam?',
    left: { name: 'Historian A: JFK’s Quiet Trap', title: '16,000 Advisers & Cable 243', points: ['Kennedy jumped US advisers seventeen-fold from 900 to 16,000 and backed Strategic Hamlets.', 'Cable 243 cleared Diem’s 1963 overthrow, tying Washington’s honour to weak Saigon generals.'] },
    right: { name: 'Historian B: LBJ’s Open War', title: 'Tonkin & 536,000 Troops', points: ['Johnson used unverified 4 August sonar ghosts to rush the Gulf of Tonkin Resolution 88–2.', 'Launching Rolling Thunder and Da Nang Marines in March 1965 crossed into full American ground war.'] },
  },
  {
    prompt: 'Did the USA Struggle Because of Vietcong Skill or Flawed American Military Tactics?',
    left: { name: 'Historian A: Asymmetric Endurance', title: 'Tunnels, Traps & Ho Chi Minh Trail', points: ['Cu Chi tunnels, black peasant cover and bicycle crews along the Trail defied record bomb loads.', 'Medics like Dr Đặng Thùy Trâm proved bombing hardened rather than broke morale.'] },
    right: { name: 'Historian B: Counterproductive Force', title: 'Body Counts, Zippo Raids & Chemicals', points: ['Westmoreland’s Search and Destroy neglected village security and bred 25,000 civilian deaths yearly.', 'Napalm and Agent Orange devastation pushed neutral farmers directly into Vietcong arms.'] },
  },
  {
    prompt: 'Did Television Lose the Vietnam War for Washington in 1968, or Expose Existing Failure?',
    left: { name: 'Historian A: TV Credibility Collapse', title: 'Embassy Raid & Walter Cronkite', points: ['Uncensored live footage of Saigon’s US Embassy tore open official boasts after Tet.', 'Trusted CBS anchor Cronkite calling stalemate moved Middle America and pushed LBJ aside.'] },
    right: { name: 'Historian B: Truth Before Cameras', title: '206k Troop Request & My Lai', points: ['Westmoreland asking for 206,000 extra troops proved military stalemate before Cronkite spoke.', 'Atrocities like Calley’s My Lai Massacre damaged US standing once hidden facts reached press.'] },
  },
  {
    prompt: 'Did Nixon’s Vietnamisation Move Toward Peace or Deliberately Prolong Asian Suffering?',
    left: { name: 'Historian A: Phased Drawdown', title: 'Cutting Troops & Summit Pressure', points: ['Nixon lowered US forces from 536,000 to below 30,000 and freed 591 POWs in 1973.', 'Beijing and Moscow summits isolated Hanoi diplomatically and forced talks back to Paris.'] },
    right: { name: 'Historian B: Widened Ruin', title: 'Cambodia, Laos & 20k More US Dead', points: ['Four extra war years cost over 20,000 US lives plus massive Cambodian and Vietnamese deaths.', 'Secret Operation Menu raids tore Cambodia apart while 1971 Laos proved ARVN could not stand alone.'] },
  },
  {
    prompt: 'What Shook Congress and Voters Most Inside the USA (1967–1971): Student Protests or Official Leaks?',
    left: { name: 'Historian A: Draft & Kent State Shock', title: 'Street Dissent & May 1970 Tragedy', points: ['Muhammad Ali, MLK and 50,000 draft resisters exposed deep racial and class anger.', 'Four unarmed students shot dead at Kent State shut 400 colleges and horrified millions.'] },
    right: { name: 'Historian B: Pentagon Papers Proof', title: 'Ellsberg Exposes Four Presidents', points: ['Conservative Hard Hats and Nixon’s Silent Majority disliked campus flags and swept 1972 votes.', 'Leaked Pentagon Papers proving official deceit finally drove Congress to repeal the Tonkin vote.'] },
  },
  {
    prompt: 'Was Saigon Doomed Mainly by Flawed 1973 Paris Terms or Watergate & Congressional Aid Cuts?',
    left: { name: 'Historian A: 1973 Treaty Loophole', title: 'Over 100,000 NVA Stayed South', points: ['Kissinger let Hanoi leave regular armies inside South Vietnam while all US forces exited.', 'Once US air cover left by March 1973, corrupt ARVN divisions faced impossible odds.'] },
    right: { name: 'Historian B: Washington Walked Away', title: 'Watergate & 1973 War Powers Act', points: ['Watergate forced Nixon out, while the War Powers Act and aid cuts starved ARVN of fuel and shells.', 'Seeing zero US strikes after Phuoc Long fell emboldened Hanoi’s 55-day 1975 Spring Offensive.'] },
  },
  {
    prompt: 'What Best Explains Why the USA Failed in Vietnam by 1975: Nationalism, Saigon Weakness, or Home Front?',
    left: { name: 'Historian A: Roots Inside Vietnam', title: '30-Year Resolve vs Hollow Allies', points: ['As McNamara owned up, Washington mistook thirty-year nationalist commitment for Domino puppetry.', 'South Vietnam never built honest rural support from Diem to Thieu without US armies.'] },
    right: { name: 'Historian B: Democratic Limits', title: '$168bn Strain & Uncensored TV', points: ['Spending $168 billion fueled US inflation while uncensored TV exposed Zippo raids and My Lai.', 'Without public willingness to fund open-ended war, Congress stopped paying after 1973.'] },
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
        starter: `&ldquo;As ${st.left.name}, historical evidence shows ${st.left.title.toLowerCase()} mattered most because...&rdquo;`,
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
 * ARENA STANDOFFS: Conflict and Tension in Asia, 1950–1975 (aqa_conflict_asia)
 * 12 Respectful Historiographical Evaluation Debates across Parts 1–3 (AQA 8145/1B/D).
 */
export const AQA_CONFLICT_ASIA_STANDOFFS = ${JSON.stringify(out, null, 2)};\n`;
}

// 12 Unseen AQA Paper 1B Additional Practice Questions across Lessons 1–12
// NOTE: Strictly spec-locked stems ("USA" not "United States", "Asia" not "Asian", no exact calendar-day trivia in stems).
const EXTRA_BANK_ITEMS = [
  {
    lesson: 'lesson_1', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the division of Korea in 1945 led to the outbreak of the Korean War in June 1950.',
    l1: 'Korea was split at the 38th parallel in 1945 between Kim Il Sung and Syngman Rhee. Then Mao won in China, Stalin sent T-34 tanks, and North Korea invaded in June 1950.',
    l2: 'Dividing Korea along the 38th parallel in 1945 hardened into two hostile states in Pyongyang and Seoul by 1948, with Kim Il Sung and Syngman Rhee fighting border raids. After Mao Zedong’s 1949 Chinese Communist victory and Dean Acheson leaving Korea outside US lines, Stalin sent Soviet T-34 tanks, allowing 90,000 North Korean troops to cross the border in June 1950.',
    l4: '<p>Between 1945 and June 1950, a temporary occupation border escalated into Cold War combat across three linked stages. First, Japan’s surrender in August 1945 left Soviet troops in the north and US forces in the south along the 38th parallel. When Cold War mistrust blocked joint UN polls, two rival dictatorships emerged in 1948—Kim Il Sung in Pyongyang and US-backed Syngman Rhee in Seoul—both claiming all Korea and clashing in bloody border raids.</p><p>Second, global events transformed Korea from a local quarrel into a superpower flashpoint during 1949–1950. Mao Zedong’s Communist Revolution in China and the Soviet atomic test pushed US planners via Domino Theory and NSC-68 toward global containment, while convincing Stalin that Asian communism was advancing.</p><p>Finally, seeing US Secretary of State Dean Acheson omit Korea from America’s named defence perimeter in January 1950 lowered Stalin’s fear of US war. Supplying T-34 tanks alongside Mao’s political backing, Moscow unleashed 90,000 North Korean soldiers across the 38th parallel on 25 June 1950—turning local ambition into international war.</p>',
  },
  {
    lesson: 'lesson_2', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how UN intervention in Korea during 1950 shifted from holding Pusan to threatening war with China.',
    l1: 'The UN passed Resolution 83 and defended Pusan in summer 1950. Then MacArthur landed at Inchon in September, freed Seoul, and pushed north toward the Yalu River in China.',
    l2: 'Because Moscow was boycotting the UN Security Council in June 1950, Truman won Resolution 83 to build a 16-nation coalition that held the Pusan Perimeter. General MacArthur’s amphibious September Inchon landings cut enemy lines and freed Seoul, tempting Truman into rollback across the 38th parallel toward China’s Yalu River—ignoring Zhou Enlai’s warnings.',
    l4: '<p>Between June and October 1950, United Nations involvement transformed from defensive survival into dangerous strategic overreach through three stages. First, exploiting the Soviet Security Council boycott over Beijing’s UN seat, President Truman secured Resolution 83 in June 1950. Backed by sixteen nations—though the USA supplied 90 per cent of arms and cash—defenders held southeastern ports along the Pusan Perimeter under US air cover.</p><p>Second, General Douglas MacArthur reversed the war on 15 September 1950 through an amphibious gamble at Inchon despite thirty-foot tides. Cutting North Korean supply routes while Pusan armies broke out freed Seoul within two weeks.</p><p>Third, dramatic success altered Washington’s political goal from containment at the 38th parallel to rollback across North Korea. Seizing Pyongyang in October, MacArthur divided UN columns across snowy hills up to China’s Yalu River—brushing aside Premier Zhou Enlai’s clear warnings via India and provoking 300,000 Chinese soldiers to cross secretly into Korea.</p>',
  },
  {
    lesson: 'lesson_3', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how Chinese entry into the Korean War led to disagreements between President Truman and General MacArthur.',
    l1: 'China sent the People’s Volunteer Army in October 1950 and beat UN troops at Chosin Reservoir. MacArthur wanted to bomb China and use atomic bombs, so Truman fired him in April 1951.',
    l2: 'When Mao Zedong sent Peng Dehuai’s People’s Volunteer Army across the Yalu River in October 1950 to shield Manchuria, Chinese night attacks surrounded US Marines at Chosin Reservoir and retook Seoul by January 1951. This setback exposed deep disagreement: Truman defended limited war inside Korea, whereas MacArthur demanded bombing China and atomic weapons, causing his April 1951 dismissal.',
    l4: '<p>China’s October 1950 intervention sparked a deep civil-military crisis in Washington across three linked developments. First, alarmed by UN columns nearing China’s Manchuria industrial belt and US warships near Taiwan, Mao Zedong dispatched 300,000 soldiers of the People’s Volunteer Army under Marshal Peng Dehuai. Hiding under white sheets by day and attacking at night, Chinese troops encircled US Marines at the Chosin Reservoir and recaptured Seoul in January 1951.</p><p>Second, while General Ridgway rallied UN armies near the 38th parallel by March, battlefield frustration broke open a strategic clash. General MacArthur demanded naval blockades, bombing Manchurian bases and using thirty atomic weapons for total victory; President Truman insisted on limited war inside Korea to avoid dragging the nuclear Soviet Union into World War Three.</p><p>Third, breaking White House orders, MacArthur sabotaged Truman’s truce plans and published critical letters claiming “There is no substitute for victory.” Backed by the Joint Chiefs, Truman dismissed MacArthur in April 1951 to preserve elected civilian supremacy.</p>',
  },
  {
    lesson: 'lesson_4', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the Korean War moved from stalemate in 1951 to an armistice in 1953.',
    l1: 'From 1951 armies dug trenches near the 38th parallel and peace talks stalled at Panmunjom over prisoners of war. After Eisenhower won in 1952 and Stalin died in March 1953, they signed an armistice in July 1953.',
    l2: 'From July 1951 fighting froze into costly hilltop trenches near the 38th parallel under heavy US bombing of North Korea, while Panmunjom peace talks deadlocked for two years over voluntary repatriation of prisoners of war. However, Dwight Eisenhower’s 1952 election and Joseph Stalin’s death in March 1953 pushed Moscow and Beijing to settle POW terms, producing the July 1953 Armistice along the DMZ.',
    l4: '<p>Between July 1951 and July 1953, the Korean conflict shifted slowly from trench attrition to a negotiated ceasefire through three stages. First, heavily mined hill bunkers near the 38th parallel prevented breakthroughs, while over 600,000 tons of US aerial bombs flattened Pyongyang without breaking northern resistance. Simultaneously, Panmunjom peace talks stalled for two years over disputes over prisoners of war: Truman insisted on voluntary repatriation whereas Beijing demanded forced return.</p><p>Second, political leadership changes unlocked diplomacy. In November 1952 war-weary US voters elected Dwight D. Eisenhower, who hinted at wider air or atomic strikes unless talks moved. Far more decisively, Joseph Stalin died in March 1953; Moscow’s new collective leaders eased Cold War tension and pressed Mao and Kim Il Sung to accept neutral POW screening.</p><p>Finally, despite Syngman Rhee’s boycott, UN, North Korean and Chinese commanders signed the July 1953 Armistice along the DMZ—stopping fighting after three million deaths while leaving Korea split.</p>',
  },
  {
    lesson: 'lesson_5', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '“Failure to hold the 1956 national elections was the main reason conflict resumed in Vietnam by 1960.” How far do you agree with this statement? Explain your answer.',
    l1: 'Diem and the USA stopped the 1956 elections because Ho Chi Minh would win, which made people angry. Also Diem hated Buddhists and helped rich landlords, so the Vietcong started in 1960.',
    l2: 'Cancelling the promised July 1956 elections at Geneva broke the 1954 settlement because President Eisenhower feared Ho Chi Minh would win ~80% of votes under Domino Theory. However, Ngo Dinh Diem’s deeply unpopular regime—backing rich landlords against peasants and curbing 70% Buddhist rites—alongside Hanoi reopening Laos trails in 1959 directly drove southern fighters into forming the National Liberation Front (Vietcong) in December 1960.',
    l4: '<p>There is a strong argument that blocking the July 1956 unity elections was the decisive legal and political trigger reviving conflict in Vietnam. Under the 1954 Geneva Accords ending French defeat at Dien Bien Phu, the 17th parallel was explicitly temporary until nationwide elections in 1956. However, neither Washington nor Saigon’s Ngo Dinh Diem signed Geneva’s Final Declaration; fearing Ho Chi Minh would win around eighty per cent of votes and topple neighbouring Asian states under Domino Theory, Eisenhower backed Diem in cancelling the 1956 poll. Stripped of a peaceful ballot path to unity, Vietnamese nationalists concluded only armed struggle remained.</p><p>Even so, cancelling elections alone would not have sparked mass rural rebellion without Diem’s disastrous rule inside South Vietnam. Funded by one billion dollars in US aid and nine hundred US military advisers, Diem rigged referendums, unleashed his brother Nhu’s secret police, returned Viet Minh-reformed village plots back to wealthy landlords, and discriminated harshly against the seventy per cent Buddhist majority in favour of Catholic elites. Village organisers such as Nguyen Thi Dinh documented how rent extortion and arrests drove peaceful farmers into underground resistance.</p><p>Furthermore, northern strategic support helped convert rural anger into an organised war. By 1959 Hanoi reopened rugged mountain trails through Laos to funnel veteran fighters and weapons south, enabling rebels to launch the National Liberation Front (Vietcong) in December 1960.</p><p>In conclusion, Hanoi’s 1959 supply aid and Diem’s brutal repression fuelled insurgency on the ground, yet cancelling the promised 1956 elections was the root betrayal that made renewed civil war virtually unavoidable by 1960.</p>',
  },
  {
    lesson: 'lesson_6', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how the 1963 Buddhist Crisis and the 1964 Gulf of Tonkin incident escalated US involvement in Vietnam.',
    l1: 'In 1963 Diem attacked Buddhists and generals overthrew him with US support. Then in August 1964 ships clashed in the Gulf of Tonkin and Congress passed a law letting Johnson send US troops.',
    l2: 'During the 1963 Buddhist Crisis, Ngo Dinh Diem’s pagoda raids shocked Americans and led Washington via Cable 243 to back generals who killed Diem in November 1963, leaving unstable coups. Consequently, when USS Maddox clashed in the Gulf of Tonkin in August 1964, President Johnson secured the Tonkin Resolution 88–2, handing him blank-cheque powers to bomb North Vietnam and land US Marines in 1965.',
    l4: '<p>Between 1963 and 1965, political breakdown in Saigon and maritime tension drew the USA from advisory aid into full combat through three steps. First, although Kennedy expanded US military advisers to 16,000 and backed Strategic Hamlets, Diem’s May 1963 Buddhist Crisis wrecked American public support. After monk Thich Quang Duc’s fiery protest and temple raids, US Cable 243 signalled support for Saigon plotters, leading to Diem’s November 1963 overthrow and endless military coups.</p><p>Second, sworn not to “lose Vietnam” after Kennedy’s death, President Johnson seized on August 1964 clashes around USS Maddox in the Gulf of Tonkin. Reporting an unverified second strike while campaigning against hawk Barry Goldwater, Johnson won the Gulf of Tonkin Resolution 88–2 in the Senate—gaining power to take “all necessary measures” without declaring war.</p><p>Finally, when ARVN neared collapse after Vietcong strikes at Pleiku in early 1965, Johnson used those blank-cheque powers to launch Operation Rolling Thunder bombing and land 3,500 US combat Marines at Da Nang in March 1965.</p>',
  },
  {
    lesson: 'lesson_7', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '“American Search and Destroy tactics and chemical weapons helped the Vietcong more than they hurt them.” How far do you agree with this statement? Explain your answer.',
    l1: 'I partly agree because Zippo raids burned houses and Agent Orange ruined crops, making farmers support the Vietcong. However, the Vietcong also used Cu Chi tunnels and the Ho Chi Minh Trail to survive.',
    l2: 'US Search and Destroy sweeps under General Westmoreland measured body counts rather than holding villages, leading anxious troops to burn thatched huts in Zippo raids alongside 25,000 civilian deaths yearly, while napalm and 20 million gallons of Agent Orange ruined farmland and alienated rural families. Yet Vietcong resilience inside Cu Chi tunnels, bamboo punji booby traps, and Ho Chi Minh Trail bicycles also proved decisive.',
    l4: '<p>There is compelling evidence that American high-tech firepower between 1965 and 1968 proved politically self-defeating across South Vietnam. Under General William Westmoreland’s attrition strategy, Search and Destroy sweeps dropped infantry by helicopter to chase high “body counts” without securing rural hamlets afterwards. Unable to tell guerrillas wearing black peasant clothing apart from civilians, nervous young soldiers burned entire thatched villages in cruel Zippo raids while roughly 25,000 civilians died each year. Simultaneously, US aircraft used chemical weapons—dropping sticky napalm and twenty million gallons of toxic Agent Orange to strip jungle leaves—which poisoned crops, damaged unborn babies and turned grieving peasants directly into NLF recruits, while Operation Rolling Thunder failed to wreck agrarian North Vietnam.</p><p>However, blaming defeat solely on US blunders understates authentic Vietcong tactical brilliance. Even without American errors, guerrilla fighters forced asymmetric combat on their own terms: laying hidden bamboo punji booby traps that shattered US infantry nerves, vanishing into multi-layered Cu Chi tunnels equipped with hospitals and kitchens, and obeying strict village respect codes that won scouts and food. Above all, North Vietnamese supply teams moved Soviet arms and Chinese rice along Laos and Cambodia trails on bicycles repaired nightly under relentless bombing, supported by committed medics such as Dr Đặng Thùy Trâm.</p><p>Crucially, both sides’ methods interacted cleanly: NLF village integration made US heavy bombing and sweeps inevitably strike innocent families, accelerating peasant defection away from corrupt Saigon elites.</p><p>In conclusion, Vietcong tunnels and Trail logistics created a resilient enemy, yet US Search and Destroy brutality and chemical weapons handed Hanoi its greatest asset—alienated rural South Vietnamese hearts and minds.</p>',
  },
  {
    lesson: 'lesson_8', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how events in 1968 and 1969 damaged American public support for the Vietnam War.',
    l1: 'In January 1968 the Tet Offensive attacked Saigon’s US Embassy on TV and Walter Cronkite said stalemate. Later, Seymour Hersh exposed the My Lai Massacre cover-up in 1969, hurting trust.',
    l2: 'Although US and ARVN troops killed ~40,000 fighters during January 1968’s Tet Offensive, live TV coverage of guerrillas inside Saigon’s US Embassy tore open a wide credibility gap, prompting CBS anchor Walter Cronkite to call stalemate and LBJ to bow out in March 1968. Worse followed when journalist Seymour Hersh exposed the March 1968 My Lai Massacre cover-up in late 1969, shattering US moral claims.',
    l4: '<p>Between January 1968 and November 1969, media exposure of military deadlock and moral atrocities broke Middle American backing for war through three blows. First, when 70,000 communist fighters launched the January 1968 Tet Offensive across 100 targets, US and ARVN troops inflicted ~40,000 NLF losses and retook ruined Hue. Yet television pictures of guerrillas storming Saigon’s US Embassy exposed a stark credibility gap against Westmoreland’s victory boasts.</p><p>Second, visiting Hue, trusted CBS anchor Walter Cronkite declared on live TV in February 1968 that Vietnam was “mired in stalemate”. Facing 206,000 extra troop requests and anti-war challenger Eugene McCarthy, President Johnson halted northern bombing partially and stepped aside in March 1968.</p><p>Finally, public trust suffered a moral shock in November 1969 when soldier Ronald Ridenhour’s letters and journalist Seymour Hersh exposed senior officers hiding Lt Calley’s March 1968 My Lai Massacre of ~500 unarmed civilians—halted only by pilot Hugh Thompson’s brave rescue.</p>',
  },
  {
    lesson: 'lesson_9', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how President Nixon’s Vietnamisation policy widened conflict into Cambodia and Laos between 1969 and 1972.',
    l1: 'Nixon pulled US troops home under Vietnamisation while arming ARVN. Meanwhile he bombed Cambodia secretly in 1969, invaded Cambodia in 1970, backed Laos raids in 1971, and bombed Hanoi in 1972.',
    l2: 'While pulling US troops below 30,000 and training ARVN under Vietnamisation to win “Peace with Honour”, Nixon tried to offset fewer American infantry by widening strikes against Trail bases. He launched secret 1969 Operation Menu Cambodia raids, invaded Cambodia in April 1970 sparking college protests, backed ARVN’s failed 1971 Laos incursion, and unleashed 1972 Linebacker bombing.',
    l4: '<p>Between 1969 and 1972, President Nixon’s pledge of “Peace with Honour” created a clear paradox as troop withdrawals drove wider regional bombing across three stages. First, launching his policy of Vietnamisation, Nixon cut US numbers from 536,000 to under 30,000 while equipping ARVN. Yet to deter Hanoi during pullout under his “Madman Theory”, he ordered 3,600 secret Operation Menu B-52 raids across neutral Cambodia in 1969 using faked flight logs—shattering villages and feeding Khmer Rouge growth.</p><p>Second, unable to seal Trail camps, Nixon ordered US and ARVN troops into Cambodia in April 1970—igniting furious US campus strikes—followed by South Vietnam’s solo 1971 Laos incursion (Lam Son 719), where frightened ARVN divisions fled under heavy NVA fire.</p><p>Finally, exploiting the China–USSR split via 1972 Beijing and Moscow summits while unleashing Linebacker I and Christmas Linebacker II air raids onto Hanoi, Nixon pressured North Vietnam back to Paris tables despite devastated Indochinese neighbours.</p>',
  },
  {
    lesson: 'lesson_10', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '“The Kent State shootings and the Pentagon Papers destroyed American support for the Vietnam War.” How far do you agree with this statement? Explain your answer.',
    l1: 'Four students were shot at Kent State in May 1970 and Daniel Ellsberg leaked the Pentagon Papers in 1971, making voters angry. However, Nixon still won 1972 with his Silent Majority, and earlier TV and Tet had already weakened support.',
    l2: 'The May 1970 Kent State shootings of four unarmed students by National Guardsmen closed 400 colleges, while Daniel Ellsberg’s 1971 Pentagon Papers proved four presidents lied to voters—pushing Congress to repeal the Tonkin Resolution. Yet uncensored Tet television, Walter Cronkite, draft protests led by Muhammad Ali and MLK had broken support earlier, while Nixon’s Silent Majority still swept 49 states in November 1972.',
    l4: '<p>The May 1970 Kent State shootings and June 1971 Pentagon Papers delivered decisive institutional and moral blows to Washington’s war authority. When Nixon’s Cambodia incursion provoked campus strikes, Ohio National Guardsmen fired sixty-seven rounds into unarmed demonstrators on 4 May 1970, killing four students and closing over four hundred colleges nationwide. One year later, analyst Daniel Ellsberg’s leak of the forty-seven-volume Pentagon Papers from the Department of Defense exposed secret escalation plans hidden by four presidents. Paired together, campus bloodshed and documented presidential deceit shattered congressional trust and led Congress to cancel the 1964 Gulf of Tonkin Resolution.</p><p>Nevertheless, those shocks did not destroy American support single-handedly or immediately. Public backing had already cracked badly years earlier: nightly uncensored living-room television, Senator Fulbright’s hearings, draft inequality anger voiced by Muhammad Ali and Martin Luther King Jr, Tet’s Saigon Embassy shock, Walter Cronkite’s stalemate verdict and the 1969 My Lai exposure had driven Middle America away well before 1970.</p><p>Furthermore, anti-war outrage always faced strong conservative limits. Alienated by militant groups waving Vietcong flags, blue-collar Hard Hat workers and Nixon’s “Silent Majority” backed gradual withdrawal rather than instant walkout—handing Nixon a 49-state landslide in November 1972 even after Kent State and the Pentagon Papers.</p><p>In conclusion, Tet television broke majority war faith first and Nixon’s Silent Majority delayed rapid exit, yet Kent State and especially the Pentagon Papers broke congressional deference permanently—ensuring lawmakers soon cut funds and passed the 1973 War Powers Act.</p>',
  },
  {
    lesson: 'lesson_11', qCode: 'Q3', type: 'aqa_account_8', marks: 8, targetMins: 10,
    questionText: 'Write an account of how South Vietnam collapsed between the 1973 Paris Peace Accords and the Fall of Saigon in April 1975.',
    l1: 'The 1973 Paris Peace Accords sent US troops home while NVA soldiers stayed in South Vietnam. Then Watergate forced Nixon to resign and Congress cut aid, so Hanoi won Saigon in April 1975.',
    l2: 'Signed by Kissinger, Le Duc Tho and Nguyễn Thị Bình in January 1973, the Paris Peace Accords freed 591 US POWs in Operation Homecoming yet left over 100,000 NVA troops inside South Vietnam. Once Watergate drove Nixon from office and the 1973 War Powers Act plus funding cuts starved ARVN of fuel and shells, Hanoi’s 1975 Spring Offensive overran Saigon during Operation Frequent Wind.',
    l4: '<p>South Vietnam fell within twenty-seven months of the January 1973 Paris Peace Accords because treaty flaws collided directly with Washington’s political retreat. First, negotiations between Henry Kissinger, Le Duc Tho and PRG Foreign Minister Nguyễn Thị Bình secured the complete withdrawal of US forces by March 1973 and brought 591 prisoners home in Operation Homecoming—yet fatally allowed over 100,000 North Vietnamese soldiers to remain inside southern territory, leaving President Thieu reliant on Nixon’s secret pledge to resume bombing.</p><p>Second, Nixon’s promise collapsed in Washington. Disgraced by the Watergate scandal, Nixon resigned in August 1974 as Congress passed the 1973 War Powers Act over his veto and slashed South Vietnamese aid—starving ARVN of fuel, artillery shells and helicopter parts.</p><p>Finally, when Phuoc Long fell without US air strikes in January 1975, Hanoi launched its March 1975 Spring Offensive. Panicked ARVN units abandoned Hue and Da Nang in fifty-five days, forcing frantic Operation Frequent Wind helicopter airlifts before northern tanks entered Saigon on 30 April 1975.</p>',
  },
  {
    lesson: 'lesson_12', qCode: 'Q4', type: 'aqa_essay_16_spag', marks: 20, targetMins: 24,
    questionText: '“Vietnamese nationalist commitment was the main reason why the USA failed to win the Vietnam War.” How far do you agree with this statement? Explain your answer.',
    l1: 'Vietnamese people fought for thirty years because they wanted independence and kept using Cu Chi tunnels and the Ho Chi Minh Trail. However, US mistakes like Zippo raids, weak Saigon rulers, and US TV protests also caused failure.',
    l2: 'Ho Chi Minh’s fighters demonstrated deep thirty-year nationalist commitment supported by Chinese and Soviet supplies and Vietcong guerrilla tactics through Cu Chi tunnels and the Ho Chi Minh Trail, easily outlasting 12-month US troop tours. Yet corrupt South Vietnamese regimes from Diem to Thieu, destructive US Search and Destroy and Agent Orange mistakes, and $168bn spending alongside US TV opposition equally caused American failure by 1975.',
    l4: '<p>There is powerful historical support—later confirmed by former US Secretary of Defense Robert McNamara himself—for concluding that Vietnamese nationalist commitment was the fundamental force defeating American policy. Whereas US draftees served twelve-month combat tours in an unpopular limited Cold War test, Ho Chi Minh, General Giap and Ho Chi Minh Trail porters fought a thirty-year struggle for national unity and freedom from foreign rule. Enabled by Vietcong guerrilla tactics, deep underground Cu Chi tunnels, hidden bamboo traps and steady Chinese and Soviet weapons supplies, northern and NLF fighters absorbed colossal Tet losses and B-52 bomb loads that would have broken less determined movements.</p><p>Nevertheless, Vietnamese willpower operated within two crucial American and Saigon weaknesses. Inside South Vietnam, chronic corruption of successive regimes from Ngo Dinh Diem to Nguyen Van Thieu denied Saigon genuine rural legitimacy; nepotism, reversed land reforms and high ARVN desertion caused panicked collapse in the 1971 Laos raids and 1975 Spring Offensive once US air cover ended. Meanwhile, flawed US tactical weaknesses—body-count Search and Destroy Zippo raids, napalm, toxic Agent Orange devastation and the My Lai Massacre—pushed rural villagers directly into Vietcong hands.</p><p>At home, democratic pressure capped Washington’s endurance: draining $168 billion alongside 58,000 US dead, uncensored Tet TV, Kent State shootings and the 1971 Pentagon Papers convinced Congress to repeal Tonkin, pass the 1973 War Powers Act and cut funds.</p><p>In conclusion, while Saigon corruption and US home-front backlash determined how fast withdrawal arrived after 1973, misreading Vietnamese nationalist commitment as mere Domino puppetry was Washington’s deepest root error from 1954 to 1975.</p>',
  },
];

function buildMockExamBankJs() {
  const lessonsObj = {};
  for (const item of EXTRA_BANK_ITEMS) {
    if (item.marks === 8) {
      lessonsObj[item.lesson] = [
        {
          id: `aqa_conflict_asia_${item.lesson}_extra_q3`,
          mockId: 'aqa_conflict_asia_1b_practice',
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec B (8145/1B/D) Practice Station (Not endorsed by AQA)',
          paperCode: 'AQA Paper 1B (8145/1B/D)',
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
              verdict: 'Level 1 (2/8) — Basic chronological list; add causal links explaining HOW tension or war escalated.',
            },
            tier_5m: {
              title: '5/8 Developed Account',
              score: '5 / 8 Marks',
              level: 'Level 3 (Developed Analysis)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 3 (5/8) — Clear chronological phases linked to wider international or political shifts.',
            },
            tier_8m: {
              title: '8/8 Grade 9 Exam ★',
              score: '8 / 8 Marks',
              level: 'Level 4 Top (Complex Analytical Account)',
              badge: 'AQA 1B Benchmark',
              text: item.l4,
              verdict: 'Level 4 (8/8) — Analytical account connecting 3 causal phases across East Asia.',
            },
          },
          pdfUrl: '/pdfs/aqa_conflict_asia_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/aqa_conflict_asia_mastery_pack_FULL.pdf',
        },
      ];
    } else {
      lessonsObj[item.lesson] = [
        {
          id: `aqa_conflict_asia_${item.lesson}_extra_q4`,
          mockId: 'aqa_conflict_asia_1b_practice',
          qCode: item.qCode,
          mockTitle: 'AQA Paper 1 Sec B (8145/1B/D) Practice Station (Not endorsed by AQA)',
          paperCode: 'AQA Paper 1B (8145/1B/D)',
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
              title: '4/20 Simple Agreement',
              score: '4 / 20 Marks',
              level: 'Level 1 (General Statements)',
              text: `<p>${item.l1}</p>`,
              verdict: 'Level 1 — Simple points; develop the named factor and 2+ other factors with precise dates and links.',
            },
            tier_12m: {
              title: '12/20 Balanced Multi-Factor',
              score: '12 / 20 Marks',
              level: 'Level 3 (Developed Factors)',
              text: `<p>${item.l2}</p>`,
              verdict: 'Level 3 — Strong coverage of multiple factors; show how factors interacted for Level 4.',
            },
            tier_20m: {
              title: '20/20 Grade 9 Exam ★',
              score: '16 + 4 SPaG',
              level: 'Level 4 Top (Complex Sustained Verdict)',
              badge: 'AQA 1B Benchmark',
              text: item.l4,
              verdict: 'Level 4 (16+4 SPaG) — Named factor + 2+ other factors, causal links, sustained judgement.',
            },
          },
          pdfUrl: '/pdfs/aqa_conflict_asia_mastery_pack_FULL.pdf',
          mockUrl: '/pdfs/aqa_conflict_asia_mastery_pack_FULL.pdf',
        },
      ];
    }
  }

  return `/**
 * AQA GCSE (9–1) Paper 1 Section B Option BD (8145/1B/D):
 * Conflict and Tension in Asia, 1950–1975
 * Unseen Additional Practice Question Bank across Lessons 1–12.
 * Independent educational resource — not endorsed by AQA.
 */
export const MOCK_BANK_AQA_CONFLICT_ASIA = ${JSON.stringify({ aqa_conflict_asia: lessonsObj }, null, 2)};\n`;
}

function main() {
  const tl = buildTimelineSidecar();
  writeDualJson('timelines', tl);

  const saPath = path.join(ROOT, 'public', 'data', 'stage_answers', 'aqa_conflict_asia.json');
  const preserveSa = !process.argv.includes('--force-stage-answers') && fs.existsSync(saPath) && (() => {
    try {
      const existing = JSON.parse(fs.readFileSync(saPath, 'utf8'));
      const all = Object.values(existing.lessons || {}).flat();
      return existing.plain_english_verified === true && all.length > 0 && !all.some((s) => (s.passage || []).some((x) => /^(?:Key outcome|Key point \d+)$/i.test(String(x.hint || '').trim())));
    } catch { return false; }
  })();
  if (preserveSa) {
    console.log('⏭️  Preserving verified authored stage_answers for aqa_conflict_asia (pass --force-stage-answers to overwrite).');
  } else {
    const sa = buildStageAnswersSidecar();
    writeDualJson('stage_answers', sa);
  }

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
    `✅ Built all aqa_conflict_asia sidecars & engine banks: ${tl.milestones.length} timeline milestones, 60 Spotlight stages, 5-ring mindmap, spec tree, ${gl.length} glossary terms, teacher guidance, arena corners/standoffs & unseen mock bank.`,
  );
}

main();
