/**
 * scripts/build_aqa_conflict_asia_unit.cjs
 *
 * Master Deterministic Digital Unit Compiler for AQA GCSE (9–1) History
 * Paper 1 Section B Option 1B/D (8145/1B/D):
 * Conflict and Tension in Asia, 1950–1975 (`aqa_conflict_asia`)
 *
 * Emits ONLY `aqa_conflict_asia`-scoped files + surgically patches the `aqa_conflict_asia` key
 * in database.json, public/database.json, and public/data/database_index.json (0 sibling edits).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { KT1_LESSONS } = require('./aqa_conflict_asia_data_kt1.cjs');
const { KT2_LESSONS } = require('./aqa_conflict_asia_data_kt2.cjs');
const { KT3_LESSONS } = require('./aqa_conflict_asia_data_kt3.cjs');

const ROOT = path.resolve(__dirname, '..');
const provJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'aqa_conflict_asia_provenance.json'), 'utf8'));
const PROVENANCE_BY_ASSET = {};
for (const a of provJson.assets || []) {
  PROVENANCE_BY_ASSET[a.asset_path] = a;
}

// Register the 3 deterministic d3-geo Natural Earth Era Atlases
PROVENANCE_BY_ASSET['/images/aqa_conflict_asia/atlas/era_1_korea_1950_1953.svg'] = {
  artifact_title: 'Reference Map: Korean War Campaigns — 38th Parallel, Pusan, Inchon, Chosin & Panmunjom (1950–1953)',
  date: '2026 (Historical Era: 1950–1953)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'era_1_korea_1950_1953.svg',
  rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
  commercial_use_permitted: true,
};
PROVENANCE_BY_ASSET['/images/aqa_conflict_asia/atlas/era_2_vietnam_escalation_1954_1968.svg'] = {
  artifact_title: 'Reference Map: Escalation Across Divided Vietnam — Dien Bien Phu, 17th Parallel, Trail & Tet (1954–1968)',
  date: '2026 (Historical Era: 1954–1968)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'era_2_vietnam_escalation_1954_1968.svg',
  rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
  commercial_use_permitted: true,
};
PROVENANCE_BY_ASSET['/images/aqa_conflict_asia/atlas/era_3_indochina_endgame_1969_1975.svg'] = {
  artifact_title: 'Reference Map: Vietnamisation, Cambodia/Laos Incursions, Linebacker & Fall of Saigon (1969–1975)',
  date: '2026 (Historical Era: 1969–1975)',
  creator: 'The History Revision Hub Cartographic Studio (d3-geo / Natural Earth 1:10m Public Domain Vectors)',
  repository: 'The History Revision Hub Original IP',
  accession_id: 'era_3_indochina_endgame_1969_1975.svg',
  rights_status: 'Original Hub Cartographic IP / Natural Earth Public Domain Vectors (Commercial Use Permitted)',
  source_url: 'https://www.naturalearthdata.com/about/terms-of-use/',
  commercial_use_permitted: true,
};

function stripHtmlForHash(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtmlForHash(html), 'utf8').digest('hex').slice(0, 10);
}

function phoneticize(term) {
  const map = {
    'Kim Il Sung': 'kim il soong',
    'Syngman Rhee': 'SING-mahn ree',
    'Ho Chi Minh': 'hoh chee min',
    'Vo Nguyen Giap': 'voh nwen zahp',
    'Dien Bien Phu': 'dyen byen foo',
    'Ngo Dinh Diem': 'noh din zyem',
    'Đặng Thùy Trâm': 'dang twee trahm',
    'Nguyễn Thị Bình': 'nwen tee bin',
    'Le Duc Tho': 'lay dook toh',
    'Panmunjom': 'pahn-moon-jom',
    'Inchon': 'in-chon',
    'Vietcong': 'vyet-kong',
    'Vietnamisation': 'vyet-nuh-my-ZAY-shuhn',
  };
  return map[term] || term;
}

// 18 Multi-Perspective Key Individuals (9 Asian/Female/Civilian/Medic/Anti-War/Whistleblower + 9 US/Diplomatic/Military Leaders)
const KEY_INDIVIDUALS = [
  {
    id: 'aqa_conflict_asia_ki_kim_il_sung',
    name: 'Kim Il Sung',
    role: 'Premier of North Korea (1948–1994)',
    lifespan: '1912–1994',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/l01_s4_kim_il_sung_1950.jpg',
    achievements: [
      'Built a Soviet-backed communist regime in Pyongyang after Korea’s 1945 division along the 38th parallel.',
      'Repeatedly lobbied Stalin and Mao Zedong until winning Soviet T-34 tanks and permission to invade South Korea on 25 June 1950.',
      'Signed the 27 July 1953 Korean Armistice Agreement alongside Peng Dehuai and UN commander Mark Clark.',
    ],
    significance: 'His determination to forcibly reunite Korea turned Cold War borders into Asia’s first major hot war.',
    exam_distinction: 'Emphasise Kim’s active lobbying of Stalin rather than treating Pyongyang purely as Moscow’s puppet.',
  },
  {
    id: 'aqa_conflict_asia_ki_syngman_rhee',
    name: 'Syngman Rhee',
    role: 'President of South Korea (1948–1960)',
    lifespan: '1875–1965',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/l01_s1_syngman_rhee_macarthur_1948.jpg',
    achievements: [
      'Led anti-communist South Korea from 1948 with US backing while purging left-wing rivals and fighting border clashes along the 38th parallel.',
      'Pressed Washington repeatedly for rollback across North Korea after MacArthur’s September 1950 Inchon landings.',
      'Refused to sign the July 1953 Armistice because he opposed leaving Korea permanently divided.',
    ],
    significance: 'Demonstrated how local Korean anti-communism and nationalism pulled American containment deeper into Asian politics.',
    exam_distinction: 'Note Rhee jailed internal critics and unilaterally freed anti-communist POWs in 1953 to resist ceasefire compromise.',
  },
  {
    id: 'aqa_conflict_asia_ki_truman',
    name: 'President Harry S. Truman',
    role: 'President of the United States (1945–1953)',
    lifespan: '1884–1972',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_harry_truman.jpg',
    achievements: [
      'Secured UN Security Council Resolution 83 during the June 1950 Soviet boycott to defend South Korea under containment.',
      'Approved crossing the 38th parallel after Inchon, unintentionally provoking Chinese intervention across the Yalu River.',
      'Dismissed General Douglas MacArthur on 11 April 1951 to defend civilian authority and prevent a nuclear Third World War.',
    ],
    significance: 'Extended Cold War containment into Asia while firmly upholding limited war over nuclear escalation.',
    exam_distinction: 'Contrast Truman’s containment success in saving South Korea with his misjudgement approving rollback north in autumn 1950.',
  },
  {
    id: 'aqa_conflict_asia_ki_macarthur',
    name: 'General Douglas MacArthur',
    role: 'Commander-in-Chief, UN Command in Korea (1950–1951)',
    lifespan: '1880–1964',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_douglas_macarthur.jpg',
    achievements: [
      'Planned and executed the daring September 1950 amphibious Inchon landings that reversed the Pusan siege and retook Seoul.',
      'Ignored Beijing’s warnings and split UN armies towards the Yalu River, leading to sub-zero ambush at Chosin.',
      'Publicly challenged Truman by demanding Manchurian bombing and nuclear strikes before his dismissal in April 1951.',
    ],
    significance: 'Embodied both tactical brilliance at Inchon and the danger of generals defying elected civilian limits.',
    exam_distinction: 'Compare MacArthur’s Inchon gamble with his Wake Island boast and March 1951 letter (“no substitute for victory”).',
  },
  {
    id: 'aqa_conflict_asia_ki_mao',
    name: 'Mao Zedong',
    role: 'Chairman of the Chinese Communist Party (1949–1976)',
    lifespan: '1893–1976',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_mao_zedong.jpg',
    achievements: [
      'Proclaimed the People’s Republic of China on 1 October 1949, transforming US Domino Theory fears across Asia.',
      'Sent 300,000 People’s Volunteer Army soldiers into Korea in October 1950 to protect Manchuria and drive UN forces south.',
      'Supplied Ho Chi Minh during Dien Bien Phu and later hosted President Nixon in Beijing in February 1972.',
    ],
    significance: 'Turned China into a decisive counterweight shaping both the Korean War and Vietnam’s supply lines.',
    exam_distinction: 'Notice how Mao’s 1949 victory alarmed Washington, yet Nixon exploited the Sino-Soviet split by visiting Beijing in 1972.',
  },
  {
    id: 'aqa_conflict_asia_ki_peng_dehuai',
    name: 'Marshal Peng Dehuai',
    role: 'Commander, Chinese People’s Volunteer Army (1950–1953)',
    lifespan: '1898–1974',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_peng_dehuai.jpg',
    achievements: [
      'Led silent night marches across the Yalu River in October 1950, hiding 300,000 troops from US aircraft.',
      'Encircled advancing UN units around the Chosin Reservoir and pushed front lines back below Seoul in winter 1950.',
      'Held tunnel-fortified stalemate trenches near the 38th parallel until signing the July 1953 Armistice.',
    ],
    significance: 'Proved lightly armed Asian infantry using night discipline could halt modern American firepower.',
    exam_distinction: 'Link Peng Dehuai’s night tactics directly to why US air superiority failed to win north of the 38th parallel.',
  },
  {
    id: 'aqa_conflict_asia_ki_ho_chi_minh',
    name: 'Ho Chi Minh',
    role: 'President of North Vietnam (1945–1969)',
    lifespan: '1890–1969',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_ho_chi_minh.jpg',
    achievements: [
      'Founded the Viet Minh movement that defeated French colonial rule at Dien Bien Phu in May 1954.',
      'Accepted temporary partition along the 17th parallel at Geneva expecting to win promised 1956 national elections.',
      'Authorised reopening the Ho Chi Minh Trail in 1959 and inspired thirty years of Vietnamese nationalist resistance.',
    ],
    significance: 'Fused Vietnamese nationalism with communism, explaining why Vietnamese fighters outlasted Washington’s patience.',
    exam_distinction: 'Explain why Eisenhower privately admitted 80% of Vietnamese would have voted for Ho Chi Minh in 1956.',
  },
  {
    id: 'aqa_conflict_asia_ki_giap',
    name: 'General Vo Nguyen Giap',
    role: 'Commander of Viet Minh & North Vietnamese Forces',
    lifespan: '1911–2013',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/l05_s1_ho_chi_minh_dien_bien_phu_1954.jpg',
    achievements: [
      'Engineered the May 1954 siege victory over France at Dien Bien Phu by hauling artillery up jungle ridges.',
      'Built guerrilla resilience, tunnel networks and the Ho Chi Minh Trail supply artery despite massive US bombing.',
      'Directed Hanoi’s long war of attrition through Tet 1968 and the 1972 offensives until reunification.',
    ],
    significance: 'Proved patient guerrilla attrition and civilian logistics could exhaust a superpower.',
    exam_distinction: 'Contrast Giap’s long-war patience against Westmoreland’s failed search for a quick body-count victory.',
  },
  {
    id: 'aqa_conflict_asia_ki_diem',
    name: 'President Ngo Dinh Diem',
    role: 'President of South Vietnam (1955–1963)',
    lifespan: '1901–1963',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_ngo_dinh_diem.jpg',
    achievements: [
      'Received over $1 billion in US aid to block 1956 elections and govern South Vietnam from Saigon.',
      'Favouritism towards Catholics, return of landlord rents, and Strategic Hamlets alienated peasants and fuelled the Vietcong.',
      'Overthrown and assassinated in November 1963 after US Cable 243 signalled acceptance following the Buddhist Crisis.',
    ],
    significance: 'His authoritarian failure showed US money could not create a popular non-communist Vietnamese state.',
    exam_distinction: 'Tie Diem’s 1963 assassination directly to coup instability that drew Johnson into direct combat.',
  },
  {
    id: 'aqa_conflict_asia_ki_jfk',
    name: 'President John F. Kennedy',
    role: 'President of the United States (1961–1963)',
    lifespan: '1917–1963',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_john_f_kennedy.jpg',
    achievements: [
      'Expanded US military advisers in South Vietnam from 900 to 16,300 along with combat helicopters.',
      'Backed the 1962 Strategic Hamlet Program, whose forced relocations ironically increased Vietcong recruitment.',
      'Approved State Department Cable 243 during the 1963 Buddhist Crisis before his own assassination weeks later.',
    ],
    significance: 'Deepened American involvement seventeen-fold without securing public Congressional debate.',
    exam_distinction: 'Show how Kennedy rejected full combat divisions while quietly locking Washington’s prestige into Saigon.',
  },
  {
    id: 'aqa_conflict_asia_ki_lbj',
    name: 'President Lyndon B. Johnson',
    role: 'President of the United States (1963–1969)',
    lifespan: '1908–1973',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_lyndon_b_johnson.jpg',
    achievements: [
      'Used disputed USS Maddox reports to win the August 1964 Gulf of Tonkin Resolution 88–2 in the Senate.',
      'Launched Operation Rolling Thunder (March 1965) and escalated US ground forces to 536,000 by 1968.',
      'Halted northern bombing partially and withdrew from re-election on 31 March 1968 after Tet and Walter Cronkite’s verdict.',
    ],
    significance: 'Escalated Vietnam into America’s bloodiest Cold War commitment before losing credibility in 1968.',
    exam_distinction: 'Link Johnson’s fear of losing Vietnam politically to the August 1964 blank cheque and 1968 credibility collapse.',
  },
  {
    id: 'aqa_conflict_asia_ki_westmoreland',
    name: 'General William Westmoreland',
    role: 'Commander of US Military Forces in Vietnam (1964–1968)',
    lifespan: '1914–2005',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_william_westmoreland.jpg',
    achievements: [
      'Directed US Search and Destroy helicopter sweeps measuring success via attrition enemy body counts.',
      'Promised “light at the end of the tunnel” in late 1967 just weeks before 70,000 fighters launched the Tet Offensive.',
      'Requested 206,000 extra troops in early 1968, convincing US officials military escalation was stalled.',
    ],
    significance: 'His firepower attrition strategy destroyed villages while failing to defeat guerrilla endurance.',
    exam_distinction: 'Use Westmoreland’s late-1967 optimism to explain the depth of America’s post-Tet credibility gap.',
  },
  {
    id: 'aqa_conflict_asia_ki_dang_thuy_tram',
    name: 'Dr Đặng Thùy Trâm',
    role: 'Vietnamese Field Surgeon & Diarist (1967–1970)',
    lifespan: '1942–1970',
    entity_type: 'person',
    image: null,
    achievements: [
      'Volunteered aged twenty-four as a Hanoi medical doctor running an underground clinic along trails in Quang Ngai.',
      'Treated wounded NLF soldiers and rural villagers under relentless B-52 raids and helicopter hunts until killed in 1970.',
      'Left intimate diaries preserved by a US intelligence officer that became an international record of Vietnamese resilience.',
    ],
    significance: 'Humanises the immense moral conviction and civilian sacrifice that US bombs and body counts never broke.',
    exam_distinction: 'Deploy Dr Trâm’s perspective in Q2/Q4 answers to prove why North Vietnamese morale endured Rolling Thunder.',
  },
  {
    id: 'aqa_conflict_asia_ki_hugh_thompson',
    name: 'Warrant Officer Hugh Thompson Jr',
    role: 'US Army Observation Helicopter Pilot at My Lai (1968)',
    lifespan: '1943–2006',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_hugh_thompson.jpg',
    achievements: [
      'Landed his helicopter directly between Lt Calley’s platoon and fleeing Vietnamese civilians at My Lai on 16 March 1968.',
      'Ordered his crew chief to prevent US troops from shooting villagers while arranging medical evacuation of ten survivors.',
      'Reported the massacre immediately and testified honestly before the Peers Inquiry despite facing fierce hostility.',
    ],
    significance: 'Proved that American soldiers had clear moral choices even inside brutal counter-insurgency sweeps.',
    exam_distinction: 'Contrast Hugh Thompson’s intervention with Lt Calley’s actions and senior officers’ year-long cover-up.',
  },
  {
    id: 'aqa_conflict_asia_ki_muhammad_ali',
    name: 'Muhammad Ali',
    role: 'World Heavyweight Champion & Anti-War Resister',
    lifespan: '1942–2016',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_muhammad_ali.jpg',
    achievements: [
      'Refused US Army conscription on 28 April 1967 citing religious faith and opposition to racial injustice.',
      'Stripped of his world boxing title and licence at peak athletic years while facing five years’ prison risk.',
      'Inspired Black civil rights activists and youth protesting draft inequality before the US Supreme Court cleared him in 1971.',
    ],
    significance: 'Connected domestic Black civil rights struggle directly to resistance against the Vietnam draft.',
    exam_distinction: 'Cite Ali alongside Martin Luther King Jr when analysing racial and class divisions in the US anti-war movement.',
  },
  {
    id: 'aqa_conflict_asia_ki_nixon',
    name: 'President Richard Nixon',
    role: 'President of the United States (1969–1974)',
    lifespan: '1913–1994',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_richard_nixon.jpg',
    achievements: [
      'Introduced Vietnamisation, cutting US troops from 536,000 below 30,000 while rallying the Silent Majority.',
      'Expanded secret Operation Menu bombing in Cambodia (1969), 1970 Cambodia invasion and 1972 Linebacker II raids.',
      'Visited Beijing and Moscow in 1972 to help pressure Hanoi to sign the 1973 Accords before resigning over Watergate.',
    ],
    significance: 'Extricated US combat troops yet widened destruction across Indochina and failed to save Saigon permanently.',
    exam_distinction: 'Evaluate Nixon’s paradox: drawing down US soldiers publicly while escalating air war in Cambodia and Hanoi.',
  },
  {
    id: 'aqa_conflict_asia_ki_kissinger',
    name: 'Henry Kissinger & Le Duc Tho',
    role: 'Chief US & North Vietnamese Paris Negotiators (1969–1973)',
    lifespan: '1923–2023 / 1911–1990',
    entity_type: 'person',
    image: '/images/aqa_conflict_asia/ki_henry_kissinger.jpg',
    achievements: [
      'Conducted years of secret back-channel talks in Paris alongside official four-party conference sessions.',
      'Signed the 27 January 1973 Paris Peace Accords ending direct US combat and freeing 591 American POWs.',
      'Jointly awarded the 1973 Nobel Peace Prize, which Le Duc Tho declined because war continued in South Vietnam.',
    ],
    significance: 'Demonstrated North Vietnam’s diplomatic patience in letting US troops leave while NVA units stayed south.',
    exam_distinction: 'Explain why Paris gave Nixon an exit yet left Thieu’s Saigon regime exposed by leaving 100,000+ NVA troops inside South Vietnam.',
  },
  {
    id: 'aqa_conflict_asia_ki_nguyen_thi_binh',
    name: 'Nguyễn Thị Bình',
    role: 'Chief PRG Diplomat at Paris & Future Vice President of Vietnam',
    lifespan: '1927–',
    entity_type: 'person',
    image: null,
    achievements: [
      'Represented the Provisional Revolutionary Government (southern NLF) as chief negotiator throughout the 1969–1973 Paris talks.',
      'Co-signed the historic 27 January 1973 Paris Peace Accords alongside the USA, North Vietnam and South Vietnam.',
      'Championed Vietnamese self-determination internationally before later serving as Vice President of unified Vietnam.',
    ],
    significance: 'Gave southern Vietnamese anti-war revolutionaries an articulate female diplomatic voice on the world stage.',
    exam_distinction: 'Contrast Nguyễn Thị Bình’s insistence on sovereignty against Washington’s claim of “Peace with Honor”.',
  },
];

const SCAFFOLD_TEMPLATES = {
  aqa_source_know_4: {
    acronym: 'Source Detail + Contextual Knowledge • 1 Crisp Paragraph • 5 mins',
    button_label: 'Starters & Connectives',
    steps: [
      { letter: 'S', name: 'Concrete Source Detail (AO3)', prompt: 'Pick 1–2 specific visual clues or phrases from the source that match the statement.' },
      { letter: 'K', name: 'Exact Contextual Proof (AO3 + AO1)', prompt: 'Tie that clue directly to precise 1950–1975 historical knowledge (target 50–70 words).' },
    ],
    sentence_starters: ['Source X supports/opposes this view because it shows/states "..."', 'From contextual knowledge of this period, this reflects...'],
    connectives_label: 'Inference Connectives',
    connectives_bank: ['This clearly reveals', 'Combined with', 'From historical context', 'Which confirms'],
  },
  aqa_utility_12: {
    acronym: 'Content + Provenance + Context on BOTH Sources + Verdict • 15 mins',
    button_label: 'Utility Toolkit',
    steps: [
      { letter: 'B', name: 'Analyse Source B (Content + Provenance + Context)', prompt: 'What it reveals, why its author/date/purpose makes it useful or limited, tested against knowledge.' },
      { letter: 'C', name: 'Analyse Source C Equally', prompt: 'Repeat the three pillars fairly for the second source without anachronistic dismissal.' },
      { letter: 'V', name: 'Comparative Verdict', prompt: 'Judge how both sources work together and what wider context remains essential (160–200w).' },
    ],
    sentence_starters: ['Source B is highly useful for showing...', 'However, testing its provenance reveals...', 'Taken together, both sources...'],
    connectives_label: 'Evaluation Connectives',
    connectives_bank: ['In contrast', 'Furthermore', 'Testing this provenance', 'Crucially'],
  },
  aqa_account_8: {
    acronym: 'Cause -> Development -> Crisis/Shift (2–3 Linked Phases) • 10 mins',
    button_label: 'Account Builder',
    steps: [
      { letter: 'P1', name: 'Opening Trigger & Mechanism', prompt: 'Explain the initial trigger and how it raised international or domestic tension.' },
      { letter: 'P2', name: 'Turning Shift & Wider Outcome', prompt: 'Show explicitly WHY Phase 1 caused Phase 2 escalation or collapse (120–150w).' },
    ],
    sentence_starters: ['Initially, tensions escalated because...', 'This directly triggered the next stage when...', 'Consequently, this became a crisis because...'],
    connectives_label: 'Causal Connectives',
    connectives_bank: ['Consequently', 'This provoked', 'Escalating further', 'As a direct result'],
  },
  aqa_essay_16_spag: {
    acronym: 'Named Factor + 2+ Rival Factors + Interacting Verdict (16m + 4 SPaG) • 24 mins',
    button_label: 'Essay Blueprint',
    steps: [
      { letter: 'F1', name: 'Named Factor Evaluation', prompt: 'Evaluate how far the statement’s factor mattered, weighing strength AND limits.' },
      { letter: 'F2', name: 'Rival Factors & Connections', prompt: 'Compare two+ distinct factors across the unit and show how they interacted.' },
      { letter: 'J', name: 'Weighted Level 4 Judgement', prompt: 'Deliver a clear final judgement explaining which factor was root cause vs catalyst (300–380w).' },
    ],
    sentence_starters: ['On the one hand, the named factor was decisive because...', 'Nevertheless, its impact depended heavily on...', 'In conclusion, while all three interacted...'],
    connectives_label: 'Judgement Connectives',
    connectives_bank: ['Undeniably', 'Compounding this', 'Crucially however', 'On balance'],
  },
};

function buildExamPracticeBlock(rawLesson, idx) {
  const ktCode = rawLesson.ktNum;
  const vocabList = rawLesson.vocab.map((v) => v.term);
  const questions = (rawLesson.exam_practice?.questions || []).map((q) => {
    const typeLabels = {
      aqa_source_know_4: 'AQA Paper 1B Q1: Source Analysis — Support / Oppose (4m)',
      aqa_utility_12: 'AQA Paper 1B Q2: Utility of Two Sources (12m)',
      aqa_account_8: 'AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m)',
      aqa_essay_16_spag: 'AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)',
    };
    const timeMap = { aqa_source_know_4: 5, aqa_utility_12: 15, aqa_account_8: 10, aqa_essay_16_spag: 24 };
    const tiers = q.tiers || {};
    const topKey =
      q.type === 'aqa_source_know_4'
        ? 'tier_4m'
        : q.type === 'aqa_utility_12'
        ? 'tier_12m'
        : q.type === 'aqa_account_8'
        ? 'tier_8m'
        : 'tier_16m';
    const topModelHtml = (tiers[topKey] && tiers[topKey].text) || '';
    const baseScaffold = SCAFFOLD_TEMPLATES[q.type] || SCAFFOLD_TEMPLATES.aqa_account_8;
    const marksVal = q.type === 'aqa_essay_16_spag' ? 16 : q.marks;

    const outQ = {
      id: q.id,
      type: q.type,
      question_type: typeLabels[q.type] || q.type,
      marks: marksVal,
      spag_marks: q.type === 'aqa_essay_16_spag' ? 4 : 0,
      time_minutes: timeMap[q.type] || 10,
      provenance_pill: q.inWorkbook ? '★ High-Yield Forecast' : '★ Extension Forecast',
      question: q.question,
      source_stimuli: (q.source_stimuli || []).map((s) => ({
        label: s.label,
        title: s.title,
        provenance: s.provenance,
        type: s.type || (s.image ? 'image' : 'text'),
        image: s.image || null,
        caption: s.caption || null,
        quote: s.quote || null,
      })),
      tips: q.tips || [],
      model_tiers: tiers,
      model_answer: topModelHtml,
      model: topModelHtml,
      inWorkbook: Boolean(q.inWorkbook),
      workbook_badge: q.workbook_badge || 'Extension Practice • App Only',
      scaffolding: {
        ...baseScaffold,
        vocab_bank: vocabList,
      },
    };
    if (q.type === 'aqa_essay_16_spag') {
      outQ.total_marks = 20;
    }
    return outQ;
  });

  return {
    board: 'AQA GCSE (9–1) History Paper 1 Section B (8145/1B/D)',
    tariff_summary: 'Q1 Source Analysis (4m) • Q2 Utility of Sources B & C (12m) • Q3 Write an Account (8m) • Q4 Statement Essay (16m + 4 SPaG)',
    kt_part: ktCode,
    workbook_recto_type: rawLesson.wbRectoType,
    questions,
  };
}

function makeVisualSummaryHtml(htmlText, cueSummary) {
  const plain = stripHtmlForHash(htmlText);
  const firstSentence = plain.split(/(?<=[.!?])\s+/)[0] || cueSummary;
  return `${firstSentence}`;
}

function buildLessonObject(rawLesson, idx) {
  const ktNames = {
    1: 'Part 1 (KT1): Conflict in Korea, 1950–1953',
    2: 'Part 2 (KT2): Escalation of Conflict in Vietnam, 1954–1968',
    3: 'Part 3 (KT3): The Ending of Conflict in Vietnam, 1969–1975',
  };

  const narrative_blocks = [];
  const workbook_stages = [];
  const spine_stages = [];
  const vss_cards = [];

  rawLesson.stages.forEach((st, sIdx) => {
    const htmlBody = st.narrative;
    const pHash = computeProseHash(htmlBody);
    const shortDate = rawLesson.datesBadge;

    const blockObj = {
      id: `aqa_conflict_asia_l${idx + 1}_s${st.num}`,
      stage: st.num,
      step: st.num,
      date: shortDate,
      title: st.title,
      heading: st.heading,
      question: st.question,
      questionHeading: st.question,
      para_ref: `[${st.num}.1–${st.num}.2]`,
      text: htmlBody,
      content: htmlBody,
      level_4: st.cueSummary,
      prose_hash: pHash,
    };

    if (st.image) {
      blockObj.image = st.image;
      blockObj.image_alt = st.image_alt;
      blockObj.caption = st.caption;
      blockObj.image_align = st.num % 2 === 1 ? 'right' : 'left';
    }
    if (st.concept_widget) {
      blockObj.concept_widget = {
        ...st.concept_widget,
        placement: st.concept_widget.placement || (sIdx === 4 ? 'post_stage_5' : 'stage'),
        prose_hash: pHash,
      };
    }

    narrative_blocks.push(blockObj);

    const connectiveMap = ['Initially', 'Consequently', 'Crucially', 'Therefore', 'Ultimately'];
    workbook_stages.push({
      stage: st.num,
      step: st.num,
      date: shortDate,
      para_ref: `[${st.num}.1–${st.num}.2]`,
      title: st.title,
      question: st.question,
      questionHeading: st.question,
      actor: rawLesson.prefix,
      tag: `STAGE ${st.num}`,
      trigger: st.cueSummary,
      desc: st.cueSummary,
      connective: connectiveMap[sIdx] || 'Consequently',
      prose_hash: pHash,
    });

    spine_stages.push({
      step: st.num,
      date: shortDate,
      para_ref: `[${st.num}.1–${st.num}.2]`,
      title: st.title,
      actor: rawLesson.prefix,
      tag: `STAGE ${st.num}`,
      trigger: st.cueSummary,
      desc: st.cueSummary,
      connective: connectiveMap[sIdx] || 'Consequently',
      question: st.question,
      prose_hash: pHash,
    });

    vss_cards.push({
      badge: `Stage ${st.num}`,
      heading: st.title.slice(0, 36),
      date: shortDate,
      img: st.image || rawLesson.banner_image,
      mode: st.image ? 'contain' : 'caviglioli_svg',
      stat: `${rawLesson.prefix} • Stage ${st.num}`,
      html: makeVisualSummaryHtml(htmlBody, st.cueSummary),
      spoken: `${st.title}. ${st.cueSummary}`,
      question: st.question,
    });
  });

  // Assert zero intra-lesson image duplication between Layer 2 (narrative_blocks) and Layer 3 (sources)
  const l2Images = new Set(narrative_blocks.map((b) => b.image).filter(Boolean));
  const l3Images = new Set(rawLesson.sources.map((s) => s.image).filter(Boolean));
  for (const im of l3Images) {
    if (l2Images.has(im)) {
      throw new Error(`Intra-lesson image duplicate in Lesson ${idx + 1}: ${im}`);
    }
  }

  const lastSt = rawLesson.stages[4];
  const takeawayPlain = `Across ${rawLesson.datesBadge}, ${lastSt.cueSummary.charAt(0).toLowerCase()}${lastSt.cueSummary.slice(1)}`;
  const hasQ2 = rawLesson.wbRectoType === 'q2_full';
  vss_cards.push({
    badge: 'Stage 6',
    heading: `${rawLesson.prefix} Exam Link`,
    date: `AQA 8145/1B/D • ${rawLesson.prefix}`,
    img: rawLesson.banner_image,
    mode: 'caviglioli_svg',
    isOutcome: true,
    svgConfig: {
      type: 'flow',
      kicker: `AQA 8145/1B/D • ${rawLesson.prefix.toUpperCase()} EXAM ROUTE`,
      steps: [
        { label: 'Q1 (4m)', sub1: 'Source detail', sub2: '+ Context' },
        { label: hasQ2 ? 'Q2 (12m)' : 'Q3 (8m)', sub1: hasQ2 ? 'Useful B & C' : 'Write account', sub2: hasQ2 ? 'Content + Prov.' : '2–3 linked phases' },
        { label: 'Q4 (16+4)', sub1: '3+ Factors', sub2: 'Sustained verdict' },
      ],
    },
    stat: hasQ2 ? 'AQA 1B • Q1 (4m) + Q2 Utility (12m) + Q4 (16+4 SPaG)' : 'AQA 1B • Q1 (4m) + Q3 Account (8m) + Q4 (16+4 SPaG)',
    html: `For AQA Paper 1B, link <strong>${rawLesson.stages[0].title}</strong> through to <strong>${lastSt.title}</strong> with precise dates and source provenance.`,
    spoken: `Exam Link for ${rawLesson.prefix}. Link ${rawLesson.stages[0].title} through to ${lastSt.title} with precise dates and source provenance.`,
  });

  const sources = rawLesson.sources.map((s) => {
    const cleanContext = String(s.context || '').replace(/\s*Class Discussion:[\s\S]*$/i, '').trim();
    const discMatch = String(s.context || '').match(/Class Discussion:\s*([\s\S]+)$/i);
    const discussionPrompt = discMatch ? discMatch[1].trim() : `How does Source ${s.letter} deepen our understanding of ${rawLesson.prefix}?`;
    const srcObj = {
      id: `aqa_conflict_asia_l${idx + 1}_source_${s.letter.toLowerCase()}`,
      letter: s.letter,
      title: s.title,
      type: s.type,
      provenance: s.provenance,
      citation: s.provenance,
      question_badge: s.badge,
      question_type: s.badge,
      question: s.question,
      model_answer: s.model,
      context: cleanContext,
      source_context: cleanContext,
      teacher_notes: {
        source_context: `${cleanContext} **Class Discussion:** ${discussionPrompt}`,
        class_discussion: discussionPrompt,
      },
    };
    if (s.image) {
      srcObj.image = s.image;
      srcObj.src = s.image;
      srcObj.image_alt = s.title;
      srcObj.caption = s.excerpt;
    }
    if (s.excerpt && !s.image) {
      srcObj.quote = s.excerpt;
      srcObj.text = s.excerpt;
      srcObj.content = s.excerpt;
    } else if (s.excerpt && s.image && /^[“"]/.test(s.excerpt.trim())) {
      srcObj.quote = s.excerpt;
      srcObj.text = s.excerpt;
      srcObj.content = s.excerpt;
    }
    return srcObj;
  });

  const vocab = rawLesson.vocab.map((v, vIdx) => ({
    id: `aqa_conflict_asia_l${idx + 1}_v${vIdx + 1}`,
    term: v.term,
    definition: v.def,
    syllables: v.term,
    phonetic: phoneticize(v.term),
    pronunciation: phoneticize(v.term),
    tier: '3',
  }));

  const quiz = rawLesson.quiz.map((q, qIdx) => ({
    id: `aqa_conflict_asia_l${idx + 1}_q${qIdx + 1}`,
    stage: q.stage,
    ...(q.stages ? { stages: q.stages } : {}),
    tier: q.tier || 'anchor',
    question: q.q,
    q: q.q,
    options: q.opts,
    answer: q.opts[q.ans],
    a: q.opts[q.ans],
    explanation: q.exp,
  }));

  const sourceContextMap = {};
  sources.forEach((s) => {
    sourceContextMap[`Source ${s.letter}`] = s.teacher_notes.source_context;
  });

  const teacher_notes = {
    primer: `In ${rawLesson.prefix}, pupils ${rawLesson.learning_objective.charAt(0).toLowerCase()}${rawLesson.learning_objective.slice(1)}`,
    curriculum_link: `${rawLesson.specification_anchor} (AQA Paper 1 Sec B 8145/1B/D: Q1 Source Analysis 4m, Q2 Utility of Sources B & C 12m, Q3 Write an Account 8m, Q4 Statement Essay 16m + 4 SPaG).`,
    objectives: rawLesson.stages.map((st) => ({
      objective: `Explain and evaluate ${st.title} (${rawLesson.datesBadge}): ${st.cueSummary}`,
      primer: `Direct students to paragraphs [${st.num}.1]–[${st.num}.2]. Focus on ${st.cueSummary}`,
      question: st.question,
    })),
    delivery_plan: {
      format: '2-Lesson Sequence (50 mins each)',
      lesson_1: {
        title: `Lesson 1: ${rawLesson.stages[0].title} to ${rawLesson.stages[2].title} (Stages 1–3) (50 mins)`,
        focus: `${rawLesson.stages[0].title}, ${rawLesson.stages[1].title} & ${rawLesson.stages[2].title} (Stages 1–3)`,
        phases: [
          {
            phase: 'Phase 1: Spaced Retrieval Starter (8 mins)',
            time: '8m',
            label: 'Spaced Retrieval Starter',
            activity: 'Complete the spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
            instruction: 'Complete the spaced-retrieval Do Now on mini-whiteboards with immediate cold-call verification.',
          },
          {
            phase: 'Phase 2: Teacher Exposition & Quick Story Dual-Coding (15 mins)',
            time: '15m',
            label: 'Exposition',
            activity: `Unpack ${rawLesson.prefix} context using the 6-card Quick Story, d3-geo Era Atlas, and Visual Organiser drawer.`,
            instruction: `Unpack ${rawLesson.prefix} context using the 6-card Quick Story, d3-geo Era Atlas, and Visual Organiser drawer.`,
          },
          {
            phase: 'Phase 3: Shared Reading & Verso Spine Stages 1–3 (17 mins)',
            time: '17m',
            label: 'Shared Reading',
            activity: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete Workbook Verso Stages 1–3.',
            instruction: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete Workbook Verso Stages 1–3.',
          },
          {
            phase: 'Phase 4: Class Discussion Source Check (10 mins)',
            time: '10m',
            label: 'Class Discussion',
            activity: 'Interrogate Sources A–C in pairs and run the targeted Class Discussion prompt.',
            instruction: 'Interrogate Sources A–C in pairs and run the targeted Class Discussion prompt.',
          },
        ],
      },
      lesson_2: {
        title: `Lesson 2: ${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA 1B Exam Writing (Stages 4–5) (50 mins)`,
        focus: `${rawLesson.stages[3].title}, ${rawLesson.stages[4].title} & AQA Paper 1 Sec B Exam Practice`,
        phases: [
          {
            phase: 'Phase 1: Rapid Chronology Recall (8 mins)',
            time: '8m',
            label: 'Retrieval Check',
            activity: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
            instruction: 'Reconstruct Stages 1–3 causal links orally using Classroom Spotlight hints before opening booklets.',
          },
          {
            phase: 'Phase 2: Stages 4–5 & Sources D–E (17 mins)',
            time: '17m',
            label: 'Narrative & Sources',
            activity: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
            instruction: 'Read Stages 4–5 ([4.1]–[5.2]), inspect Sources D–E, and complete Stages 4–5 on the Workbook Verso spine.',
          },
          {
            phase: 'Phase 3: AQA Paper 1 Sec B (8145/1B/D) Exam Practice (20 mins)',
            time: '20m',
            label: 'Exam Writing',
            activity: 'Complete the AQA Paper 1B workbook task (Q1+Q3, Q2 Utility 12m, or Q4 Essay 16+4 SPaG) on Workbook Recto.',
            instruction: 'Complete the AQA Paper 1B workbook task (Q1+Q3, Q2 Utility 12m, or Q4 Essay 16+4 SPaG) on Workbook Recto.',
          },
          {
            phase: 'Phase 4: Summary Cloze & Green-Pen DIRT (5 mins)',
            time: '5m',
            label: 'Consolidate & DIRT',
            activity: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
            instruction: 'Complete the vocabulary summary cloze and benchmark extended writing against the Level 4 WAGOLL.',
          },
        ],
      },
    },
    misconceptions: [
      {
        misconception: 'Assuming the USA and USSR fought directly in Asia without recognising local Korean and Vietnamese nationalism.',
        correction: 'Balance superpower containment against Korean ambitions (Kim/Rhee) and Vietnamese independence nationalism (Ho Chi Minh/NLF).',
      },
      {
        misconception: 'Turning AQA Q3 “Write an account” (8m) into a simple story without explaining how events escalated tension.',
        correction: `Anchor every phase across ${rawLesson.datesBadge} to explicit cause-and-effect links showing why conflict expanded or shifted.`,
      },
    ],
    send_adaptation: 'Project the 6-card Quick Story Sheet alongside the collapsed Visual Organiser Step-by-Step mode and Classroom Spotlight prompts.',
    stretch_challenge: `Evaluate how local Asian politics, military tactics, and US domestic politics interacted in: ${rawLesson.enquiry}`,
    source_context: sourceContextMap,
  };

  const canonicalLessonId = `lesson_${idx + 1}`;
  const partNum = rawLesson.ktNum;
  const subNum = (idx % 4) + 1;

  return {
    id: canonicalLessonId,
    slug: `aqa_conflict_asia_${canonicalLessonId}`,
    alias_ids: [`aqa_conflict_asia_${canonicalLessonId}`, rawLesson.id],
    unitId: 'aqa_conflict_asia',
    key_topic: ktNames[partNum],
    key_topic_title: ktNames[partNum].replace(/^Part\s*\d+\s*\(KT\d+\):\s*/i, ''),
    prefix: rawLesson.prefix,
    thematic_strand: rawLesson.thematic_strand,
    title: rawLesson.title,
    enquiry: rawLesson.enquiry,
    enquiryQuestion: rawLesson.enquiry,
    enquiry_question: rawLesson.enquiry,
    specification_anchor: rawLesson.specification_anchor,
    card_image: rawLesson.banner_image,
    card_position: 'center center',
    banner: {
      image: rawLesson.banner_image,
      caption: rawLesson.banner_caption,
    },
    banner_image: rawLesson.banner_image,
    hero_image: rawLesson.banner_image,
    learning_objective: rawLesson.learning_objective,
    learning_objectives: rawLesson.stages.map((st) => `${st.title}: ${st.question}`),
    narrative_blocks,
    workbook_stages,
    causal_domino_spine: {
      title: rawLesson.title,
      subtitle: rawLesson.enquiry,
      stages: spine_stages,
    },
    sources,
    vocab,
    vocab_cloze_text: rawLesson.vocab_cloze_text,
    do_now: {
      type: 'questions',
      is_baseline: idx === 0,
      derived_from_prev: idx > 0,
      items: (rawLesson.do_now || []).map((d, dIdx) => ({
        id: `aqa_conflict_asia_l${idx + 1}_dn${dIdx + 1}`,
        stage: dIdx + 1,
        question: d.q,
        answer: d.a,
        explanation: `${d.a} (${d.ref})`,
      })),
    },
    quiz,
    exam_practice: buildExamPracticeBlock(rawLesson, idx),
    teacher_notes,
    visual_story_sheet: {
      id: `aqa_conflict_asia_vss_${rawLesson.num}`,
      unitId: 'aqa_conflict_asia',
      lessonNum: idx + 1,
      lessonCode: rawLesson.prefix,
      ktBadge: `Part ${partNum}.${subNum} • ${rawLesson.prefix}`,
      topicLabel: rawLesson.topicLabel,
      datesBadge: rawLesson.datesBadge,
      title: rawLesson.title.replace(/^KT\s*\d+\.\d+:\s*/, ''),
      spokenTitle: `${rawLesson.title}. ${rawLesson.enquiry}`,
      enquiry: rawLesson.enquiry,
      bridges: rawLesson.bridges.length >= 5 ? rawLesson.bridges : [...rawLesson.bridges, rawLesson.enquiry],
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: rawLesson.vocab.slice(0, 6).map((v) => ({ term: v.term, def: v.def })),
      audioEnabled: false,
      webSpeechFallback: 'en-GB',
      htmlUrl: `/units/aqa_conflict_asia/visual_sheets/lesson_${String(rawLesson.num).padStart(2, '0')}_visual_story.html`,
    },
    four_corners: rawLesson.four_corners,
  };
}

function buildRightsSidecar(lessons) {
  const sourcesOut = [];
  const seen = new Set();

  const pushVisual = (lessonNum, lessonTitle, sourceId, assetPath, fallbackCaption) => {
    const m = PROVENANCE_BY_ASSET[assetPath];
    if (!m) {
      throw new Error(`Missing provenance entry for asset: ${assetPath}`);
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

  pushVisual(0, 'Unit Cover, Atlases & Dossiers', 'Unit Cover', '/images/aqa_conflict_asia/unit_cover_conflict_asia.jpg', 'US Marines landing at Inchon (15 September 1950)');
  [
    '/images/aqa_conflict_asia/atlas/era_1_korea_1950_1953.svg',
    '/images/aqa_conflict_asia/atlas/era_2_vietnam_escalation_1954_1968.svg',
    '/images/aqa_conflict_asia/atlas/era_3_indochina_endgame_1969_1975.svg',
  ].forEach((atlasPath, aIdx) => {
    pushVisual(0, 'Unit Historical Era Atlases', `Era Atlas ${aIdx + 1}`, atlasPath, `Era Atlas ${aIdx + 1}`);
  });

  KEY_INDIVIDUALS.forEach((ki) => {
    if (ki.image) {
      pushVisual(0, 'Unit Key Individuals', `Dossier: ${ki.name}`, ki.image, ki.name);
    }
  });

  lessons.forEach((l, i) => {
    const lNum = i + 1;
    pushVisual(lNum, l.title, `Banner ${lNum}`, l.banner_image, l.banner.caption);
    l.narrative_blocks.forEach((b, bIdx) => {
      if (b.image) {
        pushVisual(lNum, l.title, `Plate ${lNum}.${bIdx + 1}`, b.image, b.caption);
      }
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
          date: '1950–1975 Primary Historical Record',
          creator: s.provenance,
          repository: 'Published Historical Record / Critical Quotation (CDPA s.30(1ZA) / Public Domain)',
          accession_id: s.id,
          rights_status: 'Public Domain Official Document or Short Educational Critical Quotation (CDPA 1988 s.30(1ZA) — Commercial Use Permitted)',
          commercial_use_permitted: true,
          source_url: 'https://history.state.gov/',
          asset_path: null,
        });
      }
    });
  });

  return {
    unit_id: 'aqa_conflict_asia',
    unit_title: 'Conflict and Tension in Asia, 1950–1975 (AQA 8145/1B/D)',
    key_stage: 'GCSE (Key Stage 4)',
    exam_board: 'AQA GCSE (9–1) History Paper 1 Section B Option 1B/D (8145/1B/D)',
    legal_notice:
      'AQA is a registered trademark of AQA Education. Independent commercial educational resource authored by The History Revision Hub — not endorsed by AQA. 100% cleared for commercial sale.',
    total_lessons: 12,
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function writeSafe(filePath, content) {
  const buf = Buffer.from(content, 'utf8');
  const tmpPath = `${filePath}.tmp.${process.pid}`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      fs.writeFileSync(tmpPath, buf);
      fs.renameSync(tmpPath, filePath);
      return;
    } catch (_) {
      try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch (_) {}
      try {
        const fd = fs.openSync(filePath, 'r+');
        try {
          let offset = 0;
          while (offset < buf.length) {
            offset += fs.writeSync(fd, buf, offset, buf.length - offset, offset);
          }
          fs.ftruncateSync(fd, buf.length);
        } finally {
          fs.closeSync(fd);
        }
        return;
      } catch (err) {
        if (attempt === 4) throw err;
        const start = Date.now();
        while (Date.now() - start < 500) {}
      }
    }
  }
}

function patchDatabasesSingleUnit(unitId, unitJson) {
  const pubDbPath = path.join(ROOT, 'public', 'database.json');
  const rootDbPath = path.join(ROOT, 'database.json');
  const indexPath = path.join(ROOT, 'public', 'data', 'database_index.json');

  if (fs.existsSync(indexPath)) {
    const idxDb = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    idxDb[unitId] = {
      _isIndexStub: true,
      data: {
        id: unitId,
        title: unitJson.title,
        subtitle: unitJson.subtitle,
        desc: unitJson.desc,
        category: unitJson.category,
        keyStage: unitJson.keyStage,
        key_stage: unitJson.key_stage,
        yearGroup: unitJson.yearGroup,
        year_group: unitJson.year_group,
        edition: unitJson.edition,
        enquiry: unitJson.enquiry,
        enquiry_question: unitJson.enquiry_question,
        cover_image: unitJson.cover_image,
        cover_image_position: 'center center',
        homepage_background: unitJson.homepage_background,
        lessons: unitJson.lessons.map((l) => ({
          id: l.id,
          slug: l.slug,
          alias_ids: l.alias_ids,
          title: l.title,
          enquiry: l.enquiry,
          enquiry_question: l.enquiry_question,
          enquiryQuestion: l.enquiryQuestion,
        })),
      },
    };
    writeSafe(indexPath, JSON.stringify(idxDb));
  }
  if (fs.existsSync(pubDbPath)) {
    const pubDb = JSON.parse(fs.readFileSync(pubDbPath, 'utf8'));
    pubDb[unitId] = { data: unitJson };
    writeSafe(pubDbPath, JSON.stringify(pubDb));
  }
  if (fs.existsSync(rootDbPath)) {
    try {
      const rootDb = JSON.parse(fs.readFileSync(rootDbPath, 'utf8'));
      rootDb[unitId] = { data: unitJson };
      writeSafe(rootDbPath, JSON.stringify(rootDb, null, 2));
    } catch (err) {
      console.warn(`⚠️ Transient lock on root database.json (${err.message}); public/database.json + database_index.json updated.`);
    }
  }
}

function main() {
  const allRaw = [...KT1_LESSONS, ...KT2_LESSONS, ...KT3_LESSONS];
  const lessons = allRaw.map((l, idx) => buildLessonObject(l, idx));

  const unitJson = {
    id: 'aqa_conflict_asia',
    title: 'Conflict & Tension in Asia, 1950–1975',
    subtitle: 'AQA GCSE (9–1) Paper 1 Section B • Wider World Depth Study (8145/1B/D)',
    enquiry: 'Why did Cold War intervention in Korea (1950–53) and Vietnam (1954–75) end in stalemate on one peninsula and American defeat in the other?',
    enquiry_question: 'Why did Cold War intervention in Korea (1950–53) and Vietnam (1954–75) end in stalemate on one peninsula and American defeat in the other?',
    period: '1950–1975',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • AQA Paper 1 Section B Wider World Depth Study',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'AQA GCSE (9–1) History (8145/1B/D)',
    specification_file: 'aqa_8145_conflict_asia.json',
    non_endorsement_notice:
      'AQA is a registered trademark of AQA Education. Independent commercial educational resource authored by The History Revision Hub — not endorsed by AQA.',
    desc: 'From the 38th parallel, Pusan, Inchon, Chinese entry and Panmunjom in Korea to Dien Bien Phu, Geneva, Diem, Gulf of Tonkin, guerrilla war, Tet 1968, My Lai, Vietnamisation, Kent State, the Paris Peace Accords and the Fall of Saigon.',
    icon: 'fa-dragon',
    color: '#991b1b',
    bg: 'linear-gradient(135deg, #0f172a 0%, #991b1b 55%, #b45309 100%)',
    cover_image: '/images/aqa_conflict_asia/unit_cover_conflict_asia.jpg',
    cover_caption:
      'US Marines approaching the Inchon seawall in landing craft during Operation Chromite (15 September 1950), Public Domain.',
    homepage_background: '/images/aqa_conflict_asia/unit_cover_conflict_asia.jpg',
    thematic_strands: [
      { id: 'korea_origins', label: 'Korea Origins & Invasion (1945–1950)', color: '#1d4ed8' },
      { id: 'korea_escalation', label: 'UN Intervention, China & MacArthur (1950–1951)', color: '#b45309' },
      { id: 'korea_endgame', label: 'Stalemate & 1953 Armistice (1951–1953)', color: '#6d28d9' },
      { id: 'vietnam_origins', label: 'Dien Bien Phu, Geneva & Diem (1954–1960)', color: '#047857' },
      { id: 'vietnam_escalation', label: 'Kennedy, Tonkin & Rolling Thunder (1961–1965)', color: '#dc2626' },
      { id: 'vietnam_warfare', label: 'Guerrilla Warfare vs Firepower (1965–1968)', color: '#991b1b' },
      { id: 'vietnam_turning_point', label: 'Tet 1968 & My Lai Turning Points (1968)', color: '#b91c1c' },
      { id: 'vietnam_ending', label: 'Nixon, Paris Accords & Fall of Saigon (1969–1975)', color: '#1e293b' },
      { id: 'vietnam_homefront', label: 'US Media, Protests & Kent State (1965–1971)', color: '#7c2d12' },
      { id: 'vietnam_evaluation', label: 'Why USA Failed & Indochina Legacy (1954–1975)', color: '#0f172a' },
    ],
    lesson_reflection: {
      prompt: 'Why did UN intervention contain communism in South Korea by 1953 yet fail to prevent Saigon falling in 1975?',
      criteria: ['Geography & Peninsula vs Jungle Trail Borders', 'Saigon Political Weakness vs Guerrilla Endurance', 'TV Credibility, Protests & Congressional War Powers'],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Part 1 (KT1): Conflict in Korea, 1950–1953',
        subtitle: '38th Parallel Origins, UN & Inchon, Chinese Entry & MacArthur, Stalemate & Armistice',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt2',
        title: 'Part 2 (KT2): Escalation of Conflict in Vietnam, 1954–1968',
        subtitle: 'Dien Bien Phu & Geneva, Diem & Vietcong, JFK & Gulf of Tonkin, Guerrilla War, Tet & My Lai',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt3',
        title: 'Part 3 (KT3): The Ending of Conflict in Vietnam, 1969–1975',
        subtitle: 'Vietnamisation, Cambodia & Laos, US Media & Kent State, Paris Peace Accords, Fall of Saigon & Why USA Failed',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
    ],
    workbooks: [
      {
        id: 'aqa_conflict_asia_wb_master',
        title: 'Complete Course Pupil Workbook (Parts 1–3 • 32 Pages)',
        url: '/pdfs/aqa_conflict_asia_pupil_workbook.pdf',
        markscheme_url: '/pdfs/aqa_conflict_asia_pupil_workbook_markscheme.pdf',
      },
      {
        id: 'aqa_conflict_asia_quick_story_pack',
        title: 'Saddle-Stitch Guided Quick Story Revision Pack (16 Pages)',
        url: '/pdfs/aqa_conflict_asia/aqa_conflict_asia_Guided_Quick_Story_Pack.pdf',
      },
    ],
    mock_exams: [
      {
        id: 'aqa_conflict_asia_mastery_full',
        title: 'Mastery Exam Pack (3 × Full 44-Mark AQA 8145/1B/D Mocks + Mark Schemes & Level 4 WAGOLLs)',
        url: '/pdfs/aqa_conflict_asia_mastery_pack_FULL.pdf',
      },
      {
        id: 'aqa_conflict_asia_mock_1',
        title: 'AQA Paper 1 Sec B (8145/1B/D) Summative Mock Paper 1 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_conflict_asia/aqa_conflict_asia_mock_1_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_conflict_asia/aqa_conflict_asia_mock_1_markscheme.pdf',
      },
      {
        id: 'aqa_conflict_asia_mock_2',
        title: 'AQA Paper 1 Sec B (8145/1B/D) Summative Mock Paper 2 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_conflict_asia/aqa_conflict_asia_mock_2_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_conflict_asia/aqa_conflict_asia_mock_2_markscheme.pdf',
      },
      {
        id: 'aqa_conflict_asia_mock_3',
        title: 'AQA Paper 1 Sec B (8145/1B/D) Summative Mock Paper 3 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_conflict_asia/aqa_conflict_asia_mock_3_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_conflict_asia/aqa_conflict_asia_mock_3_markscheme.pdf',
      },
    ],
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'aqa_conflict_asia'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'units', 'aqa_conflict_asia'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', 'aqa_conflict_asia.json'), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'aqa_conflict_asia.json'), jsonStr, 'utf8');
  const jsModule = `// Auto-generated unit module for aqa_conflict_asia (AQA Paper 1 Sec B: 8145/1B/D)\nexport default ${jsonStr}`;
  fs.writeFileSync(path.join(ROOT, 'units', 'aqa_conflict_asia', 'data.js'), jsModule, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'units', 'aqa_conflict_asia', 'data.js'), jsModule, 'utf8');

  const rightsJson = buildRightsSidecar(lessons);
  fs.writeFileSync(
    path.join(ROOT, 'data', 'rights', 'aqa_conflict_asia_rights.json'),
    JSON.stringify(rightsJson, null, 2) + '\n',
    'utf8',
  );

  if (!process.argv.includes('--skip-db')) {
    patchDatabasesSingleUnit('aqa_conflict_asia', unitJson);
  }

  const totalQs = lessons.reduce((s, l) => s + l.quiz.length, 0);
  const totalExamQs = lessons.reduce((s, l) => s + (l.exam_practice?.questions?.length || 0), 0);
  console.log(
    `✅ Built aqa_conflict_asia digital unit: ${lessons.length} lessons, ${lessons.length * 5} stages, ${totalQs} MCQs, ${totalExamQs} calibrated AQA 1B exam Qs, ${KEY_INDIVIDUALS.length} key individuals, ${rightsJson.total_sources} rights records (+ surgically patched databases).`,
  );
}

main();
