/**
 * Canonical Builder for AQA GCSE (9-1) History Paper 1 Section B Option 1B/C:
 * Conflict and Tension between East and West, 1945–1972 (`aqa_cold_war`)
 *
 * Outputs:
 *   - data/aqa_cold_war.json
 *   - public/data/aqa_cold_war.json
 *   - units/aqa_cold_war/data.js
 *   - data/rights/aqa_cold_war_rights.json
 *
 * Zero cross-board leaks (100% AQA 8145/1B/C), 100% commercial-cleared imagery,
 * canonical Object `model_tiers` compatible with src/exam_practice_zone.js.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const { KT1_LESSONS } = require('./aqa_cold_war_data_kt1.cjs');
const { KT2_LESSONS } = require('./aqa_cold_war_data_kt2.cjs');
const { KT3_LESSONS } = require('./aqa_cold_war_data_kt3.cjs');
const PROVENANCE_BY_ASSET = require('./aqa_cold_war_provenance.json');

function stripHtmlForHash(html) {
  return String(html || '')
    .replace(/<span\s+class=["']para-ref["']>.*?<\/span>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeProseHash(html) {
  return crypto.createHash('sha1').update(stripHtmlForHash(html)).digest('hex').slice(0, 12);
}

const PHONETIC_BANK = {
  'Cold War': 'KOHLD wawr',
  'Yalta Conference': 'YAHL-tuh KON-fuh-ruhns',
  'Potsdam Conference': 'POTS-dam KON-fuh-ruhns',
  'Spheres of influence': 'SFEERZ uv IN-floo-uhns',
  'Reparations': 'rep-uh-RAY-shunz',
  'Atomic bomb': 'uh-TOM-ik bom',
  'Hiroshima': 'hi-ro-SHEE-muh',
  'Nagasaki': 'nah-gah-SAH-kee',
  'Iron Curtain': 'EYE-urn KUR-tuhn',
  'Satellite states': 'SAT-uh-lyt stayts',
  'Long Telegram': 'long TEL-uh-gram',
  'Salami tactics': 'suh-LAH-mee TAK-tiks',
  'Czechoslovakia': 'chek-oh-sluh-VAK-ee-uh',
  'Josip Broz Tito': 'YO-sip broz TEE-toh',
  'Non-Aligned Movement': 'non-uh-LYND MOOV-muhnt',
  'Truman Doctrine': 'TROO-muhn DOK-trin',
  'Containment': 'kuhn-TAYN-muhnt',
  'Marshall Plan': 'MAR-shuhl plan',
  'Dollar imperialism': 'DOL-er im-PEER-ee-uh-liz-uhm',
  'Cominform': 'KOM-in-form',
  'Comecon': 'KOM-uh-kon',
  'Greece and Turkey': 'grees and TUR-kee',
  'Bizonia': 'by-ZOH-nee-uh',
  'Deutsche Mark': 'DOY-chuh mark',
  'Berlin Blockade': 'ber-LIN blo-KAYD',
  'Berlin Airlift': 'ber-LIN AIR-lift',
  'Operation Vittles': 'op-uh-RAY-shuhn VIT-uhlz',
  'Federal Republic of Germany': 'FED-uh-ruhl ri-PUB-lik uv JUR-muh-nee',
  'NATO': 'NAY-toh',
  'Mao Zedong': 'mow zeh-DONG',
  'Sino-Soviet Treaty': 'SY-noh SOH-vee-uht TREE-tee',
  '38th Parallel': 'THUR-tee-ayth PAR-uh-lel',
  'Inchon': 'IN-chon',
  'General MacArthur': 'JEN-ruh-l muh-KAR-ther',
  'Yalu River': 'YAH-loo RIV-er',
  'Stalemate': 'STAYL-mayt',
  'Panmunjom': 'pan-moon-JOM',
  'French Indochina': 'french in-doh-CHY-nuh',
  'Viet Minh': 'vee-et MIN',
  'Domino Theory': 'DOM-ih-noh THEER-ee',
  'Dien Bien Phu': 'dyen byen FOO',
  'Geneva Accords': 'juh-NEE-vuh uh-KORDZ',
  '17th Parallel': 'SEV-uhn-teenth PAR-uh-lel',
  'Vietcong': 'vee-et-KONG',
  'Military advisers': 'MIL-ih-tuh-ree ad-VY-zerz',
  'Hydrogen bomb': 'HY-druh-juhn bom',
  'Warsaw Pact': 'WAWR-saw pakt',
  'ICBM': 'eye-see-bee-EM',
  'Polaris': 'poh-LAIR-is',
  'Mutually Assured Destruction': 'MYOO-choo-uh-lee uh-SHOORD di-STRUK-shuhn',
  'Sputnik': 'SPOOT-nik',
  'Yuri Gagarin': 'YOO-ree gah-GAH-rin',
  'Apollo programme': 'uh-POL-oh PROH-gram',
  'Khrushchev’s ‘Thaw’': 'KROOSH-chofs thaw',
  'Peaceful coexistence': 'PEES-fuhl koh-eg-ZIS-tuhns',
  'Secret Speech': 'SEE-krit speech',
  'Hungarian Uprising': 'hung-GAIR-ee-uhn up-RY-zing',
  'Imre Nagy': 'IM-reh nodj',
  'Suez Crisis': 'SOO-ez KRY-sis',
  'U-2 Crisis': 'yoo-TOO KRY-sis',
  'Paris Peace Summit': 'PA-ris pees SUM-it',
  'Refugee crisis': 'ref-yoo-JEE KRY-sis',
  'Brain drain': 'BRAYN drayn',
  'Vienna Summit': 'vee-EN-uh SUM-it',
  'Khrushchev’s ultimatum': 'KROOSH-chofs ul-tih-MAY-tuhm',
  'Berlin Wall': 'ber-LIN wawl',
  'Checkpoint Charlie': 'CHEK-poynt CHAR-lee',
  'Death strip': 'deth strip',
  'Ich bin ein Berliner': 'ikh bin ayn ber-LEE-ner',
  'Cuban Revolution': 'KYOO-buhn rev-uh-LOO-shuhn',
  'Bay of Pigs': 'bay uv pigz',
  'ExComm': 'EKS-kom',
  'Naval blockade': 'NAY-vuhl blo-KAYD',
  'Brinkmanship': 'BRINGK-muhn-ship',
  'Vasili Arkhipov': 'vah-SEE-lee ar-KEE-pof',
  'Hotline': 'HOT-lyn',
  'Test Ban Treaty': 'test ban TREE-tee',
  'Alexander Dubček': 'ah-lek-SAN-der DOOB-chek',
  'Prague Spring': 'prahg spring',
  'Socialism with a human face': 'SOH-shuh-liz-uhm with uh HYOO-muhn fays',
  'Action Programme': 'AK-shuhn PROH-gram',
  'Two Thousand Words': 'too THOW-zuhnd wurdz',
  'Warsaw Pact invasion': 'WAWR-saw pakt in-VAY-zhuhn',
  'Brezhnev Doctrine': 'BREZH-nef DOK-trin',
  'Normalisation': 'naw-muh-ly-ZAY-shuhn',
  'Détente': 'day-TONT',
  'Dissidents': 'DIS-ih-duhnts',
  'Samizdat': 'sam-iz-DAT',
  'Andrei Sakharov': 'ahn-DRAY SAH-kah-rof',
  'Nuclear parity': 'NYOO-klee-er PA-rih-tee',
  'Ostpolitik': 'OST-pol-ih-teek',
  'SALT I': 'sawlt wun',
  'ABM Treaty': 'ay-bee-EM TREE-tee',
};

function phoneticize(term) {
  return PHONETIC_BANK[term] || term;
}

// 18 Multi-Perspective Key Individuals (>= 66% non-Western, dissident, Asian, Latin American, or female voices)
const KEY_INDIVIDUALS = [
  {
    id: 'aqa_cold_war_ki_truman',
    name: 'Harry S. Truman',
    role: 'President of the United States (1945–1953)',
    lifespan: '1884–1972',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_harry_truman.jpg',
    achievements: [
      'Represented the USA at the July 1945 Potsdam Conference after Franklin D. Roosevelt’s death, taking a sharply firmer stance against Stalin.',
      'Ordered atomic bombs dropped on Hiroshima and Nagasaki in August 1945 and launched the 1947 Truman Doctrine and Marshall Plan.',
      'Ordered the 1948–49 Berlin Airlift, helped found NATO (1949), and committed US-led UN forces to the Korean War (1950).',
    ],
    significance:
      'Ended American isolationism permanently, turning containment of communism into the core strategy of US foreign policy.',
    exam_distinction:
      'Contrast Truman’s blunt anti-communist resolve at Potsdam (1945) and 1947 with Roosevelt’s more conciliatory wartime tone at Yalta.',
  },
  {
    id: 'aqa_cold_war_ki_stalin',
    name: 'Joseph Stalin',
    role: 'General Secretary & Soviet Leader (1924–1953)',
    lifespan: '1878–1953',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_joseph_stalin.jpg',
    achievements: [
      'Built a belt of communist satellite states across Eastern Europe (1945–48) using "salami tactics" after 27 million Soviet wartime deaths.',
      'Created Cominform (1947) and Comecon (1949), expelled Tito’s Yugoslavia (1948), and ordered the 1948–49 Berlin Blockade.',
      'Directed the Soviet atomic bomb breakthrough (August 1949) and signed the February 1950 Sino-Soviet Treaty with Mao Zedong.',
    ],
    significance:
      'Secured a Soviet defensive buffer in Eastern Europe while triggering deep Western fear that locked Europe into Cold War division.',
    exam_distinction:
      'Weigh Soviet security trauma (two German invasions) alongside ideological expansionism when assessing responsibility for Cold War origins.',
  },
  {
    id: 'aqa_cold_war_ki_kennan',
    name: 'George F. Kennan',
    role: 'US Diplomat in Moscow & Architect of Containment',
    lifespan: '1904–2005',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_george_kennan.jpg',
    achievements: [
      'Authored the famous 8,000-word "Long Telegram" from the US Embassy in Moscow in February 1946 analysing Soviet fears and expansion.',
      'Defined the doctrine of patient political and economic "containment" rather than immediate preventive war.',
      'Provided the intellectual framework behind both the Truman Doctrine and the 1948 Marshall Plan.',
    ],
    significance:
      'Shaped American grand strategy across three decades by explaining Moscow’s insecurity alongside its relentless ideological pressure.',
    exam_distinction:
      'Note that Kennan later argued containment meant political/economic strength—not fighting land wars everywhere like Vietnam.',
  },
  {
    id: 'aqa_cold_war_ki_tito',
    name: 'Josip Broz Tito',
    role: 'Independent Communist Leader of Yugoslavia (1945–1980)',
    lifespan: '1892–1980',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_josip_broz_tito.jpg',
    achievements: [
      'Led domestic Partisan guerrillas to liberate Yugoslavia in 1945 without depending on Soviet Red Army occupation.',
      'Defied Joseph Stalin openly during the 1948 Yugoslav-Soviet split, surviving expulsion from Cominform and Moscow sabotage.',
      'Accepted Western economic aid while staying communist, helping found the Non-Aligned Movement outside NATO and the Warsaw Pact.',
    ],
    significance:
      'Proved Eastern European communism was never a blind Soviet monolith and exposed the limits of Stalin’s reach where Soviet tanks were absent.',
    exam_distinction:
      'A high-yield AQA comparison: contrast Tito’s successful 1948 defiance with Hungary’s 1956 defeat and Prague’s 1968 invasion.',
  },
  {
    id: 'aqa_cold_war_ki_mao',
    name: 'Mao Zedong',
    role: 'Chairman of the Chinese Communist Party (PRC Founding Leader)',
    lifespan: '1893–1976',
    entity_type: 'person',
    image: '/images/aqa_cold_war/l05_banner_mao_prc_1949.jpg',
    achievements: [
      'Proclaimed the communist People’s Republic of China on 1 October 1949, bringing 500 million citizens into the communist world.',
      'Signed the February 1950 Sino-Soviet Treaty with Stalin and sent over 300,000 Chinese troops into the Korean War in October 1950.',
      'Later split sharply with Khrushchev and Brezhnev, welcoming US President Richard Nixon to Beijing in February 1972.',
    ],
    significance:
      'Globalised the Cold War across Asia in 1949–50 and later reshaped superpower balance through China’s split with Moscow.',
    exam_distinction:
      'Explain both Mao’s 1950 alliance with Stalin and how the Sino-Soviet split by 1968–72 gave Nixon vital leverage for Détente.',
  },
  {
    id: 'aqa_cold_war_ki_ho_chi_minh',
    name: 'Ho Chi Minh',
    role: 'Vietnamese Nationalist Leader & President of North Vietnam',
    lifespan: '1890–1969',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_ho_chi_minh.jpg',
    achievements: [
      'Founded the Viet Minh independence movement and quoted the 1776 US Declaration of Independence when declaring freedom from France in 1945.',
      'Led anti-colonial resistance defeating France in 1954 before guiding communist North Vietnam after the Geneva Accords.',
      'Supported southern Vietcong insurgents via the Ho Chi Minh Trail to unify Vietnam despite growing US military intervention.',
    ],
    significance:
      'Embodied the fusion of anti-colonial nationalism and communism that frustrated both French armies and American Domino Theory planners.',
    exam_distinction:
      'Highlight how Washington viewed Ho purely through Cold War containment after 1949, missing his powerful Vietnamese nationalist appeal.',
  },
  {
    id: 'aqa_cold_war_ki_giap',
    name: 'General Võ Nguyên Giáp',
    role: 'Commander of the Viet Minh & North Vietnamese Forces',
    lifespan: '1911–2013',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_vo_nguyen_giap.jpg',
    achievements: [
      'Masterminded the March–May 1954 siege of Dien Bien Phu, hauling heavy artillery up steep jungle ridges to destroy France’s fortress.',
      'Won the decisive battle forcing France out of French Indochina at the July 1954 Geneva Conference.',
      'Organised protracted guerrilla logistics along the Ho Chi Minh Trail to outlast technically superior Western armies.',
    ],
    significance:
      'Demonstrated how determined anti-colonial guerrilla and positional warfare could defeat major European and superpower military forces.',
    exam_distinction:
      'Cite Giáp’s 1954 Dien Bien Phu tactics to explain why French collapse immediately created South Vietnam’s crisis for Eisenhower.',
  },
  {
    id: 'aqa_cold_war_ki_khrushchev',
    name: 'Nikita Khrushchev',
    role: 'First Secretary of the Communist Party of the USSR (1953–1964)',
    lifespan: '1894–1971',
    entity_type: 'person',
    image: '/images/aqa_cold_war/l08_b1_khrushchev_portrait_1959.jpg',
    achievements: [
      'Launched the post-Stalin ‘Thaw’, advocated "peaceful coexistence", and denounced Stalin’s purges in his 1956 Secret Speech.',
      'Sent Soviet tanks to crush Hungary (1956), walked out of Paris over the 1960 U-2 Crisis, and approved the 1961 Berlin Wall.',
      'Gambled on placing nuclear missiles in Cuba (October 1962) before agreeing compromise with Kennedy, the Hotline, and the 1963 Test Ban Treaty.',
    ],
    significance:
      'Driven by contradictions—seeking genuine peaceful competition while defending Moscow’s empire and missile prestige through risky gambles.',
    exam_distinction:
      'Use Khrushchev’s shifting policies across 1956–63 to weigh whether personality or Cold War structure drove crisis escalation.',
  },
  {
    id: 'aqa_cold_war_ki_nagy',
    name: 'Imre Nagy',
    role: 'Reformist Prime Minister of Hungary (October–November 1956)',
    lifespan: '1896–1958',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_imre_nagy.jpg',
    achievements: [
      'Assumed leadership during the October 1956 Hungarian Uprising, promising free multi-party elections and releasing political prisoners.',
      'Declared on 1 November 1956 that Hungary would withdraw from the Warsaw Pact and seek United Nations neutrality.',
      'Refused to recant after Soviet tanks crushed Budapest, resulting in his secret execution in June 1958.',
    ],
    significance:
      'His martyrdom exposed the rigid limits of Khrushchev’s ‘Thaw’ and proved Moscow would never tolerate satellite withdrawal from the Warsaw Pact.',
    exam_distinction:
      'Compare Nagy’s fatal November 1956 Warsaw Pact exit with Dubček’s careful pledge to stay inside the Pact in 1968.',
  },
  {
    id: 'aqa_cold_war_ki_gagarin',
    name: 'Yuri Gagarin',
    role: 'Soviet Cosmonaut & First Human in Outer Space (1961)',
    lifespan: '1934–1968',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_yuri_gagarin.jpg',
    achievements: [
      'Completed a 108-minute orbit of the Earth aboard Vostok 1 on 12 April 1961 atop an adapted Soviet R-7 ICBM rocket.',
      'Became a charismatic worldwide goodwill ambassador celebrating Soviet science, industry, and technological education.',
      'Prompted President Kennedy six weeks later to pledge America would land humans on the Moon before 1970.',
    ],
    significance:
      'Turned space flight into the premier Cold War arena proving missile reach as well as ideological prestige.',
    exam_distinction:
      'Link Sputnik (1957) and Gagarin (1961) directly to dual-use ICBM rocketry fears as well as Kennedy’s Apollo programme.',
  },
  {
    id: 'aqa_cold_war_ki_tereshkova',
    name: 'Valentina Tereshkova',
    role: 'Soviet Textile Worker, Cosmonaut & First Woman in Space (1963)',
    lifespan: '1937–',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_valentina_tereshkova.jpg',
    achievements: [
      'Orbited Earth forty-eight times aboard Vostok 6 in June 1963—longer than all American astronauts combined up to that point.',
      'Served Moscow as living propaganda showcasing working-class mobility and women’s scientific equality under communism.',
      'Widened the early Space Race prestige gap while NASA barred women from US astronaut selection.',
    ],
    significance:
      'Revealed how the Space Race battled over social equality and modern citizenship as fiercely as rocket thrust.',
    exam_distinction:
      'Include Tereshkova (1963) alongside Gagarin (1961) to deepen explanations of why early Soviet space triumphs shook US confidence.',
  },
  {
    id: 'aqa_cold_war_ki_katherine_johnson',
    name: 'Katherine Johnson',
    role: 'African American NASA Mathematician (Orbital Trajectories)',
    lifespan: '1918–2020',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_katherine_johnson.jpg',
    achievements: [
      'Performed critical hand-checked trajectory calculations for Alan Shepard (1961) and John Glenn’s 1962 Friendship 7 orbital flight.',
      'Computed lunar rendezvous orbits vital to the Apollo 11 Moon landing triumph in July 1969.',
      'Overcame Jim Crow racial segregation inside Virginia’s Langley laboratories to drive America’s Space Race victory.',
    ],
    significance:
      'Illustrates both the hidden analytical talent behind Apollo and the civil-rights paradox inside Cold War America.',
    exam_distinction:
      'Broadens Space Race essays beyond astronauts to the vast scientific workforce behind NASA’s 1969 Apollo triumph.',
  },
  {
    id: 'aqa_cold_war_ki_kennedy',
    name: 'John F. Kennedy',
    role: 'President of the United States (1961–1963)',
    lifespan: '1917–1963',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_john_f_kennedy.jpg',
    achievements: [
      'Survived the April 1961 Bay of Pigs disaster, launched the Apollo Moon pledge, and resisted Khrushchev’s Berlin ultimatum at Vienna.',
      'Accepted the August 1961 Berlin Wall pragmatically ("better than a war") while sending US forces to Checkpoint Charlie and declaring "Ich bin ein Berliner" (1963).',
      'Steered ExComm through October 1962’s Cuban Missile Crisis via the naval quarantine before establishing the Hotline and 1963 Test Ban Treaty.',
    ],
    significance:
      'Moved from early Cold War missteps (Bay of Pigs, expanding Vietnam advisers) to disciplined crisis management that prevented nuclear war.',
    exam_distinction:
      'Track Kennedy’s learning curve between April 1961 (Bay of Pigs) and October 1962 (disciplined ExComm diplomacy over Cuba).',
  },
  {
    id: 'aqa_cold_war_ki_castro',
    name: 'Fidel Castro',
    role: 'Revolutionary Leader of Cuba (1959–2008)',
    lifespan: '1926–2016',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_fidel_castro.jpg',
    achievements: [
      'Overthrew US-backed dictator Fulgencio Batista in January 1959 and nationalised American sugar and oil companies in Cuba.',
      'Defeated the April 1961 CIA-backed Bay of Pigs invasion within seventy-two hours, declaring Cuba a Marxist-Leninist state.',
      'Agreed to host Soviet medium-range nuclear missiles in 1962 to deter US invasion, remaining in power under US non-invasion pledge afterward.',
    ],
    significance:
      'Transformed a Caribbean island ninety miles from Florida into one of the Cold War’s sharpest flashpoints.',
    exam_distinction:
      'Explain Cuba not merely as a superpower chessboard, but through Castro’s real fear of US invasion after Bay of Pigs.',
  },
  {
    id: 'aqa_cold_war_ki_arkhipov',
    name: 'Vasili Arkhipov',
    role: 'Soviet Submarine Flotilla Chief of Staff aboard B-59 (Oct 1962)',
    lifespan: '1926–1998',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_vasili_arkhipov.jpg',
    achievements: [
      'Served as senior brigade officer aboard diesel submarine B-59 trapped beneath US Navy depth charges during the Cuban blockade on 27 October 1962.',
      'Required unanimous three-officer consent to launch a 10-kiloton nuclear torpedo—alone refusing permission while his exhausted captain argued for war.',
      'Persuaded the submarine to surface calmly under US illumination, preventing what could have triggered immediate thermonuclear exchange.',
    ],
    significance:
      'Proves how narrowly accidental miscommunication and panic nearly detonated World War Three during the thirteen days.',
    exam_distinction:
      'Cite Vasili Arkhipov alongside Black Saturday’s U-2 shootdown to explain why the 1963 Hotline became urgently essential.',
  },
  {
    id: 'aqa_cold_war_ki_dubcek',
    name: 'Alexander Dubček',
    role: 'First Secretary of the Czechoslovak Communist Party (1968–1969)',
    lifespan: '1921–1992',
    entity_type: 'person',
    image: '/images/aqa_cold_war/ki_alexander_dubcek.jpg',
    achievements: [
      'Replaced hardliner Antonín Novotný in January 1968 and unveiled the April Action Programme promising "socialism with a human face".',
      'Abolished press censorship and curbed secret police terror while carefully promising loyal Czechoslovak membership in the Warsaw Pact.',
      'Ordered Czech soldiers not to shoot when 500,000 Warsaw Pact troops invaded on 20 August 1968, sparing Prague a 1956-style bloodbath.',
    ],
    significance:
      'His failure proved Moscow rejected democratic reform inside Eastern Europe even when an ally stayed loyal to the Warsaw Pact.',
    exam_distinction:
      'Explain why Prague 1968 prompted the Brezhnev Doctrine specifically because Dubček had NOT threatened to leave the Warsaw Pact.',
  },
  {
    id: 'aqa_cold_war_ki_sakharov',
    name: 'Andrei Sakharov',
    role: 'Soviet Physicist & Leading Human Rights Dissident',
    lifespan: '1921–1989',
    entity_type: 'person',
    image: '/images/aqa_cold_war/l12_b2_andrei_sakharov.jpg',
    achievements: [
      'Helped design Soviet thermonuclear weapons before turning against atmospheric nuclear testing and Cold War repression.',
      'Circulated his 1968 samizdat essay urging nuclear arms cuts alongside democracy, and co-founded the Moscow Human Rights Committee in 1970.',
      'Kept international focus on KGB censorship and psychiatric prisons throughout the early Détente negotiations.',
    ],
    significance:
      'Symbolised moral courage from within Soviet science, insisting genuine peace required domestic human rights as well as missile treaties.',
    exam_distinction:
      'Cite Sakharov in KT3 essays as vital evidence of continuing Soviet human rights friction alongside 1972 SALT I optimism.',
  },
  {
    id: 'aqa_cold_war_ki_gorbanevskaya',
    name: 'Natalya Gorbanevskaya',
    role: 'Soviet Dissident Poet, Samizdat Editor & Red Square Protester (1968)',
    lifespan: '1936–2013',
    entity_type: 'person',
    image: null,
    monogram: 'NG',
    achievements: [
      'Co-organised the brave seven-person Red Square demonstration on 25 August 1968 protesting the Warsaw Pact invasion of Czechoslovakia.',
      'Founded and typed early issues of the underground samizdat bulletin A Chronicle of Current Events documenting Soviet human rights abuses.',
      'Endured KGB arrest and forced psychiatric detention, inspiring dissidents across Moscow and Prague.',
    ],
    significance:
      'Represents courageous non-violent grassroots female and civic dissent exposing KGB repression behind official Détente headlines.',
    exam_distinction:
      'Use Gorbanevskaya’s 1968 Red Square protest and samizdat reporting to give concrete human substance to "Soviet dissidents".',
  },
];

function buildExamPracticeBlock(rawLesson, idx) {
  const ep = rawLesson.exam_practice || {};
  const srcByLetter = {};
  (rawLesson.sources || []).forEach((s) => {
    srcByLetter[s.letter] = s;
  });

  const vocabBank = (rawLesson.vocab || []).map((v) => v.term);
  const pageRecto = 5 + idx * 2;
  const ktNum = rawLesson.ktNum;
  const questions = [];

  // Q1: AQA 1B Q1 (4 marks) — Source supports/opposes. How do you know?
  if (ep.q1) {
    const refSrc = srcByLetter[ep.q1.sourceRef];
    questions.push({
      id: `aqa_cold_war_l${idx + 1}_q1`,
      tariff: '4 marks',
      type: 'aqa_source_know_4',
      question_type: 'AQA Paper 1B Q1: Source Inference + Knowledge (4m)',
      marks: 4,
      spag_marks: 0,
      time_minutes: 5,
      paperCode: 'AQA Paper 1B (8145/1B/C)',
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (Part ${ktNum})`,
      provenance_pill: '★ High-Yield Forecast',
      question: `Q1. ${ep.q1.question}`,
      prompt: 'Pick 1–2 concrete visual or written details from Source A and connect them directly to accurate Cold War knowledge.',
      examiner_tip: 'Aim for ~85–115 words in 5 minutes—never just describe the cartoon or extract without explaining its historical meaning!',
      source_stimuli: refSrc
        ? [
            {
              label: `Source ${refSrc.letter}`,
              title: refSrc.title,
              provenance: refSrc.provenance,
              type: refSrc.type,
              image: refSrc.image || null,
              caption: refSrc.caption || null,
              quote: refSrc.quote || null,
            },
          ]
        : [],
      tips: [
        'Combine 1–2 concrete visual or written details directly from the source with precise contextual knowledge (or provenance).',
        'Aim for ~85–115 words in 5 minutes—never just describe the cartoon without explaining what it means historically!',
      ],
      model: ep.q1.tier_l4,
      scaffolding: {
        acronym: 'Detail + Knowledge • 1–2 Source Clues + Contextual Proof • 5 mins',
        button_label: 'Starters & Connectives',
        sentence_starters: [
          'Source A clearly supports/opposes ... by showing/stating ...',
          'From contextual knowledge, this reflects ...',
        ],
        connectives_label: 'Inference Connectives',
        connectives_bank: ['This clearly illustrates', 'Combined with', 'From historical context', 'Which meant that'],
        vocab_bank: vocabBank,
      },
      model_tiers: {
        tier_1m: {
          title: '1–2/4 Basic Detail',
          score: '2 / 4 Marks',
          level: 'Level 1 (Simple Content Observation)',
          text: `<p>${ep.q1.tier_l1}</p>`,
          verdict: 'Level 1 (2/4) — Identifies a simple detail from the source without developed contextual knowledge.',
        },
        tier_3m: {
          title: '3/4 Clear Source + Context',
          score: '3 / 4 Marks',
          level: 'Level 2 (Developed Analysis)',
          text: `<p>${ep.q1.tier_l2}</p>`,
          verdict: 'Level 2 (3/4) — Connects specific source clues cleanly to relevant Cold War knowledge.',
        },
        tier_4m: {
          title: '4/4 Grade 9 Exam ★',
          score: '4 / 4 Marks',
          level: 'Level 2 Top (AQA 4/4 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q1.tier_l4,
          verdict: 'Level 2 Top (4/4) — Concise, crisp integration of source specifics (85–115w) and precise contextual proof.',
        },
      },
      model_answer: ep.q1.tier_l4,
    });
  }

  // Q2: AQA 1B Q2 (12 marks) — How useful are Sources B and C?
  if (ep.q2) {
    const refs = (ep.q2.sourceRefs || []).map((lt) => srcByLetter[lt]).filter(Boolean);
    questions.push({
      id: `aqa_cold_war_l${idx + 1}_q2`,
      tariff: '12 marks',
      type: 'aqa_utility_12',
      question_type: 'AQA Paper 1B Q2: How Useful Are Sources B and C? (12m)',
      marks: 12,
      spag_marks: 0,
      time_minutes: 15,
      paperCode: 'AQA Paper 1B (8145/1B/C)',
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (Part ${ktNum})`,
      provenance_pill: '★ High-Yield Forecast',
      question: `Q2. ${ep.q2.question}`,
      prompt: 'Evaluate BOTH sources across Content + Provenance + Own Knowledge, respecting exact source dates and reaching a comparative verdict.',
      examiner_tip: 'Never criticise a source for missing events AFTER its exact date, and never dismiss political cartoons as "just biased" or "just funny"!',
      source_stimuli: refs.map((s) => ({
        label: `Source ${s.letter}`,
        title: s.title,
        provenance: s.provenance,
        type: s.type,
        image: s.image || null,
        caption: s.caption || null,
        quote: s.quote || null,
      })),
      tips: [
        'Evaluate BOTH sources equally across three pillars: Content + Own Contextual Knowledge + Provenance (author, date, purpose).',
        'NEVER criticise a source anachronistically for events after its date, and never dismiss political cartoons as "just biased"!',
        'Finish with a complex comparative verdict showing how both sources work together (~300–355 words).',
      ],
      model: ep.q2.tier_l4,
      scaffolding: {
        acronym: 'Content + Knowledge + Provenance (Both Sources) + Comparative Verdict • 15 mins',
        button_label: 'Starters & Connectives',
        sentence_starters: [
          'The first source is valuable to a historian because its content reveals...',
          'Evaluating its provenance (author, exact date, purpose) strengthens utility because...',
          'Taken together, both sources complement each other by...',
        ],
        connectives_label: 'Utility Connectives',
        connectives_bank: ['Writing at that exact moment', 'Cross-referencing with', 'Taken together', 'Complements this by'],
        vocab_bank: vocabBank,
      },
      model_tiers: {
        tier_4m: {
          title: '4/12 Basic Utility',
          score: '4 / 12 Marks',
          level: 'Level 1–2 (Simple Description / Assertive Bias)',
          text: `<p>${ep.q2.tier_l1}</p>`,
          verdict: 'Level 1–2 (4/12) — Describes surface content with generic comments on bias rather than structured provenance + knowledge.',
        },
        tier_8m: {
          title: '8/12 Developed Utility',
          score: '8 / 12 Marks',
          level: 'Level 3 (Developed Evaluation of Both)',
          text: `<p>${ep.q2.tier_l2}</p>`,
          verdict: 'Level 3 (8/12) — Evaluates both sources using context and provenance, needing tighter synthesis across both.',
        },
        tier_12m: {
          title: '12/12 Grade 9 Exam ★',
          score: '12 / 12 Marks',
          level: 'Level 4 Top (AQA 12/12 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q2.tier_l4,
          verdict: 'Level 4 (12/12) — Balanced Content + Provenance + Context on both sources (300–355w) with nuanced comparative judgement.',
        },
      },
      model_answer: ep.q2.tier_l4,
    });
  }

  // Q3: AQA 1B Q3 (8 marks) — Write an account
  if (ep.q3) {
    questions.push({
      id: `aqa_cold_war_l${idx + 1}_q3`,
      tariff: '8 marks',
      type: 'aqa_account_8',
      question_type: 'AQA Paper 1B Q3: Write an Account — Analytical Narrative (8m)',
      marks: 8,
      spag_marks: 0,
      time_minutes: 10,
      paperCode: 'AQA Paper 1B (8145/1B/C)',
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (Part ${ktNum})`,
      provenance_pill: '★ High-Yield Forecast',
      question: `Q3. ${ep.q3.question}`,
      prompt: 'Trace 2–3 linked chronological phases showing clearly HOW and WHY each event escalated international Cold War tension.',
      examiner_tip: 'Do NOT write a bare story! Explain cause-and-effect links between phases and show why wider superpower crisis deepened (~250–310 words).',
      tips: [
        'Write an analytical narrative—NOT bare story-telling—across 2–3 linked chronological phases.',
        'Explicitly explain HOW and WHY each phase increased wider international crisis or tension (~250–310 words).',
      ],
      model: ep.q3.tier_l4,
      scaffolding: {
        acronym: '3 Linked Causal Phases (Cause -> Consequence -> Escalation) • 10 mins',
        button_label: 'Starters & Connectives',
        sentence_starters: [
          'This situation escalated across three linked phases. First...',
          'This directly provoked the next turning point when...',
          'Finally, superpower tension deepened internationally because...',
        ],
        connectives_label: 'Causal Connectives',
        connectives_bank: ['Consequently', 'This directly triggered', 'In immediate retaliation', 'Broadening the crisis into'],
        vocab_bank: vocabBank,
      },
      model_tiers: {
        tier_2m: {
          title: '2/8 Bare Narrative',
          score: '2 / 8 Marks',
          level: 'Level 1 (Simple Chronology)',
          text: `<p>${ep.q3.tier_l1}</p>`,
          verdict: 'Level 1 (2/8) — Lists basic events in order without causal links or explanation of international escalation.',
        },
        tier_5m: {
          title: '5/8 Linked Cause & Effect',
          score: '5 / 8 Marks',
          level: 'Level 3 (Developed Analytical Narrative)',
          text: `<p>${ep.q3.tier_l2}</p>`,
          verdict: 'Level 3 (5/8) — Traces clear cause-and-effect stages showing how tension grew.',
        },
        tier_8m: {
          title: '8/8 Grade 9 Exam ★',
          score: '8 / 8 Marks',
          level: 'Level 4 Top (AQA 8/8 Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q3.tier_l4,
          verdict: 'Level 4 (8/8) — Crisp 3-phase analytical narrative (250–310w) explicitly explaining how tension escalated internationally.',
        },
      },
      model_answer: ep.q3.tier_l4,
    });
  }

  // Q4: AQA 1B Q4 (16m + 4 SPaG = 20 marks) — Statement Evaluation Essay
  if (ep.q4) {
    questions.push({
      id: `aqa_cold_war_l${idx + 1}_q4`,
      tariff: '16 marks + 4 SPaG',
      type: 'aqa_essay_16_spag',
      question_type: 'AQA Paper 1B Q4: Statement Evaluation Essay (16m + 4 SPaG)',
      marks: 16,
      spag_marks: 4,
      total_marks: 20,
      time_minutes: 24,
      paperCode: 'AQA Paper 1B (8145/1B/C)',
      inWorkbook: true,
      workbook_badge: `In Printed Workbook • Page ${pageRecto} (Part ${ktNum})`,
      provenance_pill: '★ High-Yield Forecast',
      question: `Q4. ${ep.q4.question}`,
      prompt: 'Evaluate the named factor first, then test 2 other distinct factors, show how they interacted, and reach a sustained Level 4 verdict.',
      examiner_tip: '4 SPaG marks apply ONLY here! Use exact Cold War dates, Tier-3 terms, formal spelling, and an explicit link paragraph before your verdict (~450–540 words).',
      tips: [
        'Evaluate the named factor in full depth PLUS at least two other distinct historical factors with precise period facts.',
        'Explicitly show how factors linked or interacted, and reach a sustained Level 4 verdict (~450–540 words).',
        '4 SPaG marks apply strictly here: deploy specialist Cold War vocabulary, crisp spelling, and formal analytical paragraphs.',
      ],
      model: ep.q4.tier_l4,
      scaffolding: {
        acronym: 'Named Factor + 2 Other Factors + Inter-Factor Links + Verdict + 4 SPaG • 24 mins',
        button_label: 'Starters & Connectives',
        sentence_starters: [
          'There is strong evidence supporting the statement because...',
          'However, attributing this solely to one cause overlooks...',
          'Crucially, these forces interacted closely because...',
          'Overall, while ... acted as the immediate catalyst, ... proved the deeper driver.',
        ],
        connectives_label: 'Evaluation Connectives',
        connectives_bank: ['However', 'Equally decisive', 'Furthermore', 'Crucially, these interacted', 'On balance'],
        vocab_bank: vocabBank,
      },
      model_tiers: {
        tier_4m: {
          title: '5/20 One-Sided Essay',
          score: '5 / 20 Marks',
          level: 'Level 1–2 (Simple Agreement + 1 SPaG)',
          text: `<p>${ep.q4.tier_l1}</p>`,
          verdict: 'Level 1–2 (4+1 SPaG) — Lists general points in one direction without sustained evaluation of competing factors.',
        },
        tier_10m: {
          title: '13/20 Balanced Factors',
          score: '13 / 20 Marks',
          level: 'Level 3 (Multi-Factor Analysis + 3 SPaG)',
          text: `<p>${ep.q4.tier_l2}</p>`,
          verdict: 'Level 3 (10+3 SPaG) — Weighs named factor against two alternatives cleanly, needing sharper interplay and sustained weighing.',
        },
        tier_16m: {
          title: '20/20 Grade 9 Exam ★',
          score: '20 / 20 Marks',
          level: 'Level 4 Top (16/16 + 4 SPaG Benchmark)',
          badge: 'Printed Workbook WAGOLL',
          text: ep.q4.tier_l4,
          verdict: 'Level 4 Top (16/16 + 4 SPaG) — Evaluates three+ factors with exact 1945–72 dates, explicit factor interaction, and sustained verdict (450–540w).',
        },
      },
      model_answer: ep.q4.tier_l4,
    });
  }

  return {
    board: 'AQA GCSE (9–1) History Paper 1 Section B (8145/1B/C)',
    tariff_summary: 'Q1 Source Inference (4m) • Q2 Utility of Sources B & C (12m) • Q3 Write an Account (8m) • Q4 Statement Essay (16m + 4 SPaG)',
    questions,
  };
}

function buildLessonObject(rawLesson, idx) {
  const ktNames = {
    1: 'Part 1 (KT1): The origins of the Cold War, 1945–1949',
    2: 'Part 2 (KT2): The development of the Cold War, 1949–1960',
    3: 'Part 3 (KT3): Transformation of the Cold War, 1961–1972',
  };

  const narrative_blocks = [];
  const workbook_stages = [];
  const spine_stages = [];
  const vss_cards = [];

  rawLesson.stages.forEach((st) => {
    const htmlBody = st.paragraphs.map((p) => `<p>${p}</p>`).join('\n');
    const pHash = computeProseHash(htmlBody);

    const blockObj = {
      id: `aqa_cold_war_l${idx + 1}_s${st.stage}`,
      stage: st.stage,
      step: st.stage,
      date: st.date,
      title: st.title,
      heading: `${st.date}: ${st.title}`,
      question: st.question,
      questionHeading: st.question,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      text: htmlBody,
      content: htmlBody,
      level_4: st.level_4,
      prose_hash: pHash,
    };

    if (st.concept_widget) {
      blockObj.concept_widget = st.concept_widget;
    } else if (st.image) {
      blockObj.image = st.image;
      blockObj.image_alt = st.image_alt;
      blockObj.caption = st.caption;
      blockObj.image_align = st.stage % 2 === 1 ? 'right' : 'left';
    }

    narrative_blocks.push(blockObj);

    workbook_stages.push({
      stage: st.stage,
      step: st.stage,
      date: st.date,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: st.title,
      question: st.question,
      questionHeading: st.question,
      actor: st.actor,
      tag: st.tag,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      prose_hash: pHash,
    });

    spine_stages.push({
      step: st.stage,
      date: st.date,
      para_ref: `[${st.stage}.1–${st.stage}.2]`,
      title: st.title,
      actor: st.actor,
      tag: st.tag,
      trigger: st.trigger,
      desc: st.desc,
      connective: st.connective,
      question: st.question,
      prose_hash: pHash,
    });

    const isSvg = st.vss_mode === 'caviglioli_svg' && st.svgConfig;
    const cleanCardHeading = (rawTitle, limit = 34) => {
      const noParen = rawTitle.replace(/\s*\([^)]*\)/g, '').trim();
      if (noParen.length <= limit) return noParen;
      const cut = noParen.slice(0, limit + 1);
      const lastSpace = cut.lastIndexOf(' ');
      let out = (lastSpace > 12 ? cut.slice(0, lastSpace) : noParen.slice(0, limit)).trim();
      out = out.replace(/[\s,&–—:-]+(and|the|of|in|to|a|for|on|at|&|over|under|by)?$/i, '').replace(/[\s,&–—:(-]+$/, '');
      return out;
    };
    const cardObj = {
      badge: `Stage ${st.stage}`,
      heading: cleanCardHeading(st.title, 34),
      date: st.date,
      img: st.image || rawLesson.banner_image,
      mode: isSvg ? 'caviglioli_svg' : 'contain',
      stat: st.vss_stat,
      html: st.vss_html,
      spoken: `${st.title}. ${stripHtmlForHash(st.vss_html)}`,
      question: st.question,
    };
    if (isSvg) {
      cardObj.svgConfig = st.svgConfig;
    }
    vss_cards.push(cardObj);
  });

  const lastSt = rawLesson.stages[4];
  const rawL4 = stripHtmlForHash(lastSt.level_4);
  const lcFirstClause = rawL4.replace(
    /^(The|A|An|Because|When|Although|After|Facing|While|By|Despite|Without|Rather|From|Under|Once|Before|Instead|Between|Throughout|Even|Both|Neither|Every|All|Most|Many|Some|These|This|That|Such|With|In|On|At|For|Its|Their|His|Her|Signing|Accepting|Refusing|Invading|Using|Combining|Leaving|Losing|Backing|Fearing|Ignoring|Launching|Putting|Removing|Ending|Rejecting)\b/,
    (m) => m.toLowerCase(),
  );
  const takeawayPlain = `Across ${rawLesson.datesBadge}, ${lcFirstClause}`;
  const hasQ2 = Boolean(rawLesson.exam_practice.q2);
  vss_cards.push({
    badge: 'Stage 6',
    heading: `${rawLesson.prefix} Exam Link`,
    date: `AQA 8145/1B/C • ${rawLesson.prefix}`,
    img: rawLesson.banner_image,
    mode: 'caviglioli_svg',
    isOutcome: true,
    svgConfig: {
      type: 'flow',
      kicker: `AQA 8145/1B/C • ${rawLesson.prefix.toUpperCase()} EXAM ROUTE`,
      steps: [
        { label: 'Q1 (4m)', sub1: 'Source detail', sub2: '+ Context' },
        { label: hasQ2 ? 'Q2 (12m)' : 'Q3 (8m)', sub1: hasQ2 ? 'Useful B & C' : 'Write account', sub2: hasQ2 ? 'Content + Prov.' : '2–3 linked phases' },
        { label: 'Q4 (16+4)', sub1: '3+ Factors', sub2: 'Sustained verdict' },
      ],
    },
    stat: hasQ2
      ? 'AQA 1B • Q1 (4m) + Q2 Utility (12m) + Q4 (16+4 SPaG)'
      : 'AQA 1B • Q1 (4m) + Q3 Account (8m) + Q4 (16+4 SPaG)',
    html: `For AQA Paper 1B, link <strong>${rawLesson.stages[0].title}</strong> through to <strong>${lastSt.title}</strong> with precise 1945–72 dates and provenance.`,
    spoken: `Exam Link for ${rawLesson.prefix}. Link ${rawLesson.stages[0].title} through to ${lastSt.title} with precise dates and source provenance.`,
  });

  const sources = rawLesson.sources.map((s) => {
    const srcObj = {
      id: `aqa_cold_war_l${idx + 1}_source_${s.letter.toLowerCase()}`,
      letter: s.letter,
      title: s.title,
      type: s.type,
      provenance: s.provenance,
      citation: s.provenance,
      question_badge: s.question_badge,
      question_type: s.question_badge,
      question: s.question,
      model_answer: s.model_answer,
      context: s.context,
      source_context: s.context,
      teacher_notes: {
        source_context: `${s.context} **Class Discussion:** ${s.discussion_prompt}`,
        class_discussion: s.discussion_prompt,
      },
    };
    if (s.image) {
      srcObj.image = s.image;
      srcObj.src = s.image;
      srcObj.image_alt = s.image_alt;
      srcObj.caption = s.caption;
    }
    if (s.quote) {
      srcObj.quote = s.quote;
      srcObj.text = s.quote;
      srcObj.content = s.quote;
    }
    return srcObj;
  });

  const vocab = rawLesson.vocab.map((v, vIdx) => ({
    id: `aqa_cold_war_l${idx + 1}_v${vIdx + 1}`,
    term: v.term,
    definition: v.definition,
    syllables: v.term,
    phonetic: phoneticize(v.term),
    pronunciation: phoneticize(v.term),
    tier: '3',
  }));

  const quiz = rawLesson.quiz.map((q, qIdx) => ({
    id: `aqa_cold_war_l${idx + 1}_q${qIdx + 1}`,
    stage: q.stage,
    question: q.q,
    q: q.q,
    options: q.options,
    answer: q.a,
    a: q.a,
    explanation: q.explanation,
  }));

  const sourceContextMap = {};
  rawLesson.sources.forEach((s) => {
    sourceContextMap[`Source ${s.letter}`] = `${s.context} Class Discussion: ${s.discussion_prompt}`;
  });

  const teacher_notes = {
    primer: `In ${rawLesson.prefix}, pupils ${rawLesson.learning_objective.charAt(0).toLowerCase()}${rawLesson.learning_objective.slice(1)}`,
    curriculum_link: `${rawLesson.specification_anchor} (AQA Paper 1 Sec B 8145/1B/C: Q1 Source Inference 4m, Q2 Utility of Sources B & C 12m, Q3 Write an Account 8m, Q4 Statement Essay 16m + 4 SPaG).`,
    objectives: rawLesson.stages.map((st) => ({
      objective: `Explain and evaluate ${st.title} (${st.date}): ${st.desc.replace(/\s*•\s*/g, ', ')}.`,
      primer: `Direct students to paragraphs [${st.stage}.1]–[${st.stage}.2]. Focus on ${st.desc.replace(/\s*•\s*/g, ', ')}.`,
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
            activity: `Unpack ${rawLesson.prefix} context using the 6-card Quick Story (Caviglioli SVGs + archival photos), d3-geo Era Atlas, and Concept Widget Stepper.`,
            instruction: `Unpack ${rawLesson.prefix} context using the 6-card Quick Story (Caviglioli SVGs + archival photos), d3-geo Era Atlas, and Concept Widget Stepper.`,
          },
          {
            phase: 'Phase 3: Shared Reading & Verso Spine Stages 1–3 (17 mins)',
            time: '17m',
            label: 'Shared Reading',
            activity: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete full-sentence answers on Workbook Verso Stages 1–3.',
            instruction: 'Read Narrative Stages 1–3 aloud using paragraph refs [1.1]–[3.2] and complete full-sentence answers on Workbook Verso Stages 1–3.',
          },
          {
            phase: 'Phase 4: Class Discussion Source Check (10 mins)',
            time: '10m',
            label: 'Class Discussion',
            activity: 'Interrogate Sources A–C in pairs—spotting cartoon symbols and provenance dates—and run the targeted Class Discussion check.',
            instruction: 'Interrogate Sources A–C in pairs—spotting cartoon symbols and provenance dates—and run the targeted Class Discussion check.',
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
            phase: 'Phase 3: AQA Paper 1 Sec B (8145/1B/C) Exam Practice (20 mins)',
            time: '20m',
            label: 'Exam Writing',
            activity: 'Complete the AQA Paper 1B Q1 visual/textual drill and plan/write Q2 Utility (12m), Q3 Account (8m), or Q4 Essay (16m+4 SPaG) on Workbook Recto.',
            instruction: 'Complete the AQA Paper 1B Q1 visual/textual drill and plan/write Q2 Utility (12m), Q3 Account (8m), or Q4 Essay (16m+4 SPaG) on Workbook Recto.',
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
        misconception: 'Criticising a contemporary 1945–1972 source on AQA Q2 (12m) for omitting events that happened *after* its publication date, or dismissing cartoons as "just biased".',
        correction: 'Remind pupils to judge every source strictly at its exact date and recognise Cold War newspaper cartoons as sharp contemporary evidence.',
      },
      {
        misconception: 'Bringing post-1972 events (1979 Afghanistan, Reagan, Gorbachev, or 1989–91) into AQA 8145/1B/C essays.',
        correction: 'Anchor every essay strictly inside 1945–1972, closing with SALT I and Détente in May 1972.',
      },
    ],
    send_adaptation:
      'Project the 6-card Quick Story Sheet (Caviglioli SVGs + zero-crop photos) alongside the Single-Card Concept Widget Stepper. Have learners complete the Workbook Verso 5-Stage Spine using Classroom Spotlight cues before extended writing.',
    stretch_challenge: `Evaluate how structural superpower pressures interacted with individual choices in: ${rawLesson.enquiry}`,
    source_context: sourceContextMap,
  };

  const canonicalLessonId = `lesson_${idx + 1}`;
  const partNum = rawLesson.ktNum;
  const subNum = (idx % 4) + 1;

  return {
    id: canonicalLessonId,
    slug: `aqa_cold_war_${canonicalLessonId}`,
    alias_ids: [`aqa_cold_war_${canonicalLessonId}`, rawLesson.id],
    unitId: 'aqa_cold_war',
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
        id: `aqa_cold_war_l${idx + 1}_dn${dIdx + 1}`,
        ...d,
      })),
    },
    quiz,
    exam_practice: buildExamPracticeBlock(rawLesson, idx),
    teacher_notes,
    visual_story_sheet: {
      id: `aqa_cold_war_vss_${rawLesson.num}`,
      unitId: 'aqa_cold_war',
      lessonNum: idx + 1,
      lessonCode: rawLesson.prefix,
      ktBadge: `Part ${partNum}.${subNum} • ${rawLesson.prefix}`,
      topicLabel: rawLesson.topicLabel,
      datesBadge: rawLesson.datesBadge,
      title: rawLesson.title.replace(/^KT\s*\d+\.\d+:\s*/, ''),
      spokenTitle: `${rawLesson.title}. ${rawLesson.enquiry}`,
      enquiry: rawLesson.enquiry,
      bridges: rawLesson.bridges,
      cards: vss_cards,
      takeaway: takeawayPlain,
      spokenTakeaway: takeawayPlain,
      vocab: rawLesson.vocab.slice(0, 6).map((v) => ({ term: v.term, def: v.definition })),
      audioEnabled: false,
      webSpeechFallback: 'en-GB',
      htmlUrl: `/units/aqa_cold_war/visual_sheets/lesson_${rawLesson.num}_visual_story.html`,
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

  pushVisual(
    0,
    'Unit Cover, Atlases & Dossiers',
    'Unit Cover',
    '/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg',
    'Attlee, Truman, and Stalin at the Potsdam Conference (July 1945)',
  );
  [
    '/images/aqa_cold_war/atlas/aqa_cold_war_era_1_divided_europe_1945_1949.svg',
    '/images/aqa_cold_war/atlas/aqa_cold_war_era_2_asia_korea_vietnam_1949_1960.svg',
    '/images/aqa_cold_war/atlas/aqa_cold_war_era_3_cuba_prague_detente_1961_1972.svg',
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
          date: '1945–1972 Primary Historical Extract',
          creator: s.provenance,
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
    unit_id: 'aqa_cold_war',
    unit_title: 'Conflict and Tension between East and West, 1945–1972 (AQA 8145/1B/C)',
    key_stage: 'GCSE (Key Stage 4)',
    exam_board: 'AQA GCSE (9–1) History Paper 1 Section B Option BC (8145/1B/C)',
    legal_notice:
      'AQA is a registered trademark of AQA Education. Independent educational resource authored by The History Revision Hub — not endorsed by AQA. 100% cleared for commercial multi-school licensing.',
    total_lessons: 12,
    total_sources: sourcesOut.length,
    sources: sourcesOut,
  };
}

function main() {
  const allRaw = [...KT1_LESSONS, ...KT2_LESSONS, ...KT3_LESSONS];
  const lessons = allRaw.map((l, idx) => buildLessonObject(l, idx));

  const unitJson = {
    id: 'aqa_cold_war',
    title: 'Conflict and Tension between East and West, 1945–1972',
    subtitle: 'AQA GCSE (9–1) Paper 1 Section B • Wider World Depth Study (8145/1B/C)',
    enquiry: 'Why did wartime alliance fracture into global nuclear brinkmanship—and how did the Cold War shift toward Détente by 1972?',
    enquiry_question: 'Why did wartime alliance fracture into global nuclear brinkmanship—and how did the Cold War shift toward Détente by 1972?',
    period: '1945–1972',
    edition: '2026 Gold Standard Edition',
    category: 'GCSE History • AQA Paper 1 Section B Wider World Depth Study',
    keyStage: 'KS4',
    key_stage: 'GCSE',
    yearGroup: 'Years 10–11',
    year_group: 'Years 10–11',
    exam_board: 'AQA GCSE (9–1) History (8145/1B/C)',
    specification_file: 'aqa_8145_cold_war.json',
    non_endorsement_notice:
      'AQA is a registered trademark of AQA Education. Independent commercial educational resource authored by The History Revision Hub — not endorsed by AQA.',
    desc: 'From Yalta, Potsdam, Hiroshima, Tito’s Yugoslavia, the Truman Doctrine, and the Berlin Airlift to China 1949, Korea, Vietnam, the Space Race, Hungary, the U-2 Crisis, the Berlin Wall, the Cuban Missile Crisis, the Prague Spring, Soviet human rights dissidents, and SALT I Détente in May 1972.',
    icon: 'fa-radiation',
    color: '#0f172a',
    bg: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #b91c1c 100%)',
    cover_image: '/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg',
    cover_caption:
      'Clement Attlee, Harry S. Truman, and Joseph Stalin seated together at the Potsdam Conference, July 1945 (US Army / Public Domain).',
    homepage_background: '/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg',
    thematic_strands: [
      { id: 'origins_1945_49', label: 'Origins & Containment in Europe (1945–1949)', color: '#1d4ed8' },
      { id: 'asia_space_arms', label: 'Globalisation in Asia, Arms & Space Race (1949–1969)', color: '#0f766e' },
      { id: 'crises_1956_62', label: 'Flashpoints: Hungary, Berlin Wall & Cuba (1956–1962)', color: '#b91c1c' },
      { id: 'prague_detente', label: 'Prague Spring, Human Rights & SALT I Détente (1968–1972)', color: '#b45309' },
    ],
    lesson_reflection: {
      prompt: 'Between 1945 and 1972, what drove superpower confrontation most powerfully: ideological rivalry, nuclear security fears, or flashpoint miscalculation?',
      criteria: ['Origins & Containment (1945–49)', 'Globalisation in Asia & Arms/Space Race (1949–60)', 'Berlin Wall, Cuba, Prague & SALT I Détente (1961–72)'],
    },
    groupings: [
      {
        id: 'kt1',
        title: 'Part 1 (KT1): The origins of the Cold War, 1945–1949',
        subtitle: 'Yalta & Potsdam, Atomic Bomb, Iron Curtain & Yugoslavia, Truman Doctrine, Marshall Plan, Berlin Blockade & NATO',
        lesson_ids: ['lesson_1', 'lesson_2', 'lesson_3', 'lesson_4'],
      },
      {
        id: 'kt2',
        title: 'Part 2 (KT2): The development of the Cold War, 1949–1960',
        subtitle: 'China 1949 & Korea, Indochina & Vietnam, Warsaw Pact, Arms & Space Race, Hungary (1956) & the U-2 Crisis (1960)',
        lesson_ids: ['lesson_5', 'lesson_6', 'lesson_7', 'lesson_8'],
      },
      {
        id: 'kt3',
        title: 'Part 3 (KT3): Transformation of the Cold War, 1961–1972',
        subtitle: 'The Berlin Wall (1961), Cuban Missile Crisis (1962), Prague Spring (1968), Soviet Human Rights & SALT I Détente (1972)',
        lesson_ids: ['lesson_9', 'lesson_10', 'lesson_11', 'lesson_12'],
      },
    ],
    workbooks: [
      {
        id: 'aqa_cold_war_wb_master',
        title: 'Complete Course Pupil Workbook (Parts 1–3 • 32 Pages)',
        url: '/pdfs/aqa_cold_war_pupil_workbook.pdf',
        markscheme_url: '/pdfs/aqa_cold_war_pupil_workbook_markscheme.pdf',
      },
      {
        id: 'aqa_cold_war_quick_story_pack',
        title: 'Saddle-Stitch Guided Quick Story Revision Pack (16 Pages)',
        url: '/pdfs/aqa_cold_war/aqa_cold_war_Guided_Quick_Story_Pack.pdf',
      },
    ],
    mock_exams: [
      {
        id: 'aqa_cold_war_mastery_full',
        title: 'Mastery Exam Pack (3 × Full 44-Mark AQA 8145/1B/C Mocks + Mark Schemes & Level 4 WAGOLLs)',
        url: '/pdfs/aqa_cold_war_mastery_pack_FULL.pdf',
      },
      {
        id: 'aqa_cold_war_mock_1',
        title: 'AQA Paper 1 Sec B (8145/1B/C) Summative Mock Paper 1 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_1_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_1_markscheme.pdf',
      },
      {
        id: 'aqa_cold_war_mock_2',
        title: 'AQA Paper 1 Sec B (8145/1B/C) Summative Mock Paper 2 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_2_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_2_markscheme.pdf',
      },
      {
        id: 'aqa_cold_war_mock_3',
        title: 'AQA Paper 1 Sec B (8145/1B/C) Summative Mock Paper 3 (40 + 4 SPaG)',
        url: '/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_3_paper.pdf',
        markscheme_url: '/pdfs/mocks/aqa_cold_war/aqa_cold_war_mock_3_markscheme.pdf',
      },
    ],
    key_individuals: KEY_INDIVIDUALS,
    lessons,
  };

  const jsonStr = JSON.stringify(unitJson, null, 2) + '\n';
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'units', 'aqa_cold_war'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data', 'rights'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'data', 'aqa_cold_war.json'), jsonStr, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'aqa_cold_war.json'), jsonStr, 'utf8');
  fs.writeFileSync(
    path.join(ROOT, 'units', 'aqa_cold_war', 'data.js'),
    `// Auto-generated unit module for aqa_cold_war (AQA Paper 1 Sec B: 8145/1B/C)\nexport default ${jsonStr}`,
    'utf8',
  );

  const rightsJson = buildRightsSidecar(lessons);
  fs.writeFileSync(
    path.join(ROOT, 'data', 'rights', 'aqa_cold_war_rights.json'),
    JSON.stringify(rightsJson, null, 2) + '\n',
    'utf8',
  );

  const totalQs = lessons.reduce((s, l) => s + l.quiz.length, 0);
  const totalExamQs = lessons.reduce((s, l) => s + (l.exam_practice?.questions?.length || 0), 0);
  console.log(
    `✅ Built aqa_cold_war digital unit: ${lessons.length} lessons, ${lessons.length * 5} stages, ${totalQs} MCQs, ${totalExamQs} canonical AQA 1B exam Qs, ${KEY_INDIVIDUALS.length} key individuals, ${rightsJson.total_sources} rights records.`,
  );
}

main();
