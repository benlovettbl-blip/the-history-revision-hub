/**
 * scripts/render_aqa_cold_war_workbooks.cjs
 *
 * Compiles the 32-Page (8 folded A3 sheets) Golden-Template Pupil Workbook for
 * AQA GCSE (9–1) History Paper 1 Section B Option BC (8145/1B/C):
 * Conflict and tension between East and West, 1945–1972.
 *
 * Exact 32-Page Saddle-Stitch Architecture:
 *  - Page 1:       Full-Colour Balanced Front Cover (Potsdam 1945 Big Three, 12-Row AQA 8145/1B/C Spec PLC, 4-Cell Q1–Q4 Guide Strip)
 *  - Pages 2–25:   12 Double-Page Enquiry Spreads:
 *                  - Verso: 5-Stage Chronological Spine (Stage 1 worked Cornell shorthand on P2 ONLY) + 10-Term Vocab Checklist + Lesson QR
 *                  - Recto (Paper 1B Specialist Layouts):
 *                    * 5 × Q1 (4m, with real monochrome sources/cartoons where visual) + Q3 Write an Account (8m) [L1, L3, L8, L9, L11]
 *                    * 4 × Dedicated Full-Page Q2 Utility of Sources B & C (12m) [L2, L4, L7, L10]
 *                    * 3 × Dedicated Full-Page Q4 Statement Evaluation Essay (16m + 4 SPaG = 20m, generous writing lines) [L5, L6, L12]
 *  - Pages 26–27:  Open Center-Spine Master Revision Mind-Map Canvas (12 Turning Points, 1945–1972)
 *  - Pages 28–29:  Master Chronology, Causation & AQA Q1 Visual Cartoon / Q3 Account Consolidation Workout
 *  - Pages 30–31:  Closed-Book Unscaffolded AQA Paper 1B Mini-Mock (28 + 4 SPaG = 32 Marks: Q1 4m + Q3 8m on p.30, full-page Q4 16+4 SPaG on p.31) + DIRT
 *  - Page 32:      Standard Back Cover (14-Row Progress & Mark Tracker, Hub QR, Paper 1B Golden Rules, AQA Non-Endorsement Notice)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer');
const pdfParse = require('pdf-parse');
const { renderVersoLessonQr, generateQrSvg } = require('./components/render_standard_cover.cjs');

const ROOT = path.resolve(__dirname, '..');
const HUB_BASE = 'https://historyrevisionhub.co.uk';
const TOTAL_PAGES = 32;
const SCRATCH_PREVIEWS =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\f038aac3-9ced-4d2d-95b4-11da47873889\\scratch\\print_previews';

const UNIT_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'aqa_cold_war.json'), 'utf8'));

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBase64Image(relativePath) {
  if (!relativePath) return '';
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  const cand = path.join(ROOT, 'public', cleanPath);
  if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
    const ext = path.extname(cand).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    return 'data:' + mime + ';base64,' + fs.readFileSync(cand).toString('base64');
  }
  return '';
}

function cleanQuestionStem(q) {
  return String(q || '')
    .replace(/^Q\d+\.\s*/i, '')
    .replace(/\s*\[\d+\s*marks?(?:\s*\+\s*\d+\s*SPaG)?\]\s*$/i, '')
    .trim();
}

function formatMarksNowrap(text) {
  return String(text || '').replace(/\[(\d+\s*marks?(?:\s*\+\s*\d+\s*SPaG)?)\]/gi, '<span style="white-space: nowrap;">[$1]</span>');
}

const cmeGoldenSrc = fs.readFileSync(path.join(ROOT, 'scripts', 'components', 'render_cme_golden_booklet.cjs'), 'utf8');
const styleBlockMatch = cmeGoldenSrc.match(/<style>[\s\S]*?<\/style>/);
if (!styleBlockMatch) throw new Error('Could not extract GOLDEN_STYLE from render_cme_golden_booklet.cjs');
const GOLDEN_STYLE = styleBlockMatch[0];

const RAW_LESSON_VOCAB_10 = {
  0: ['Grand Alliance', 'Capitalism', 'Communism', 'Yalta (Feb 1945)', 'Four Zones', 'Potsdam (Jul 45)', 'Harry Truman', 'Reparations', 'Hiroshima', 'Atomic Mistrust'],
  1: ['Iron Curtain', 'Fulton Speech', 'Salami Tactics', 'Interior Ministry', 'Prague Coup (48)', 'Jan Masaryk', 'Buffer Zone', 'Satellite States', 'Marshal Tito', 'Independent Path'],
  2: ['Long Telegram', 'George Kennan', 'Truman Doctrine', '$400m Aid', 'Containment', 'Marshall Plan', '$13.3bn Recovery', 'Dollar Imperialism', 'Cominform (1947)', 'Comecon (1949)'],
  3: ['Bizonia', 'Deutschmark', 'Berlin Blockade', '24 June 1948', 'Berlin Airlift', '277,000 Flights', 'Tempelhof', 'FRG (West)', 'GDR (East)', 'NATO (Apr 1949)'],
  4: ['Mao Zedong', 'PRC (1 Oct 49)', 'Sino-Soviet Pact', '38th Parallel', 'Kim Il-sung', 'UN Boycott', 'Inchon Landings', 'Yalu River', 'MacArthur Fired', 'Panmunjom 1953'],
  5: ['French Indochina', 'Ho Chi Minh', 'Viet Minh', 'Domino Theory', 'Dien Bien Phu', 'Geneva Accords', '17th Parallel', 'Ngo Dinh Diem', 'Vietcong (NLF)', '16,300 Advisers'],
  6: ['Soviet A-Bomb 49', 'Hydrogen Bomb', 'Castle Bravo', 'Warsaw Pact (55)', 'ICBMs (30 Min)', 'Polaris Subs', 'MAD Deterrence', 'Sputnik (1957)', 'Yuri Gagarin', 'Apollo 11 (1969)'],
  7: ['Khrushchev Thaw', 'Secret Speech', 'Peaceful Coexist.', 'Hungarian Revolt', 'Imre Nagy', '4 Nov Tanks', 'Suez Crisis', 'U-2 Spy Plane', 'Gary Powers', 'Paris Collapse'],
  8: ['Refugee Crisis', '2.7m Escapees', 'Brain Drain', 'Vienna Summit', '6-Month Ultimatum', '13 August 1961', 'Berlin Wall', 'Death Strip', 'Checkpoint Charlie', 'Ich bin Berliner'],
  9: ['Fidel Castro', 'Cuban Rev. (59)', 'Bay of Pigs (61)', '14 Oct U-2 Photos', 'ExComm', 'Naval Quarantine', 'Thirteen Days', 'Vasili Arkhipov', 'Hotline (1963)', 'Test Ban Treaty'],
  10: ['Antonín Novotný', 'Alexander Dubček', 'Prague Spring', 'Human Face', 'Action Programme', '2000 Words', '20 Aug Invasion', 'Passive Defiance', 'Brezhnev Doctrine', 'Normalisation'],
  11: ['Nuclear Parity', 'Vietnam Strain', 'Soviet Dissidents', 'Andrei Sakharov', 'Samizdat', 'Solzhenitsyn', 'Détente', 'Ostpolitik', 'Nixon in China', 'SALT I (May 1972)'],
};

const SHUFFLE_ORDER = [5, 1, 8, 3, 0, 9, 4, 2, 7, 6];
function getShuffledVocab10(idx) {
  const raw = RAW_LESSON_VOCAB_10[idx] || [];
  return SHUFFLE_ORDER.map((i) => raw[i]).filter(Boolean);
}

const CENTREFOLD_DATA = {
  leftNodes: [
    { num: 1, date: 'FEB–AUG 1945', title: 'Yalta, Potsdam & Atom Bomb', part: 'Part 1.1', leftCue: 'Capitalism vs Communism', rightCue: 'Four Zones & Hiroshima Shock', teacherLeft: 'Ideological mismatch surfaced after Germany fell; Yalta (Feb 1945) sketched 4 zones before Truman replaced Roosevelt at Potsdam.', teacherRight: 'Disputes over Poland and German reparations deepened; Hiroshima and Nagasaki ended WWII yet triggered Soviet atomic paranoia.' },
    { num: 2, date: '1945–1948', title: 'Iron Curtain & Tito’s Split', part: 'Part 1.2', leftCue: 'Fulton Speech & Salami Tactics', rightCue: 'Prague Coup & Yugoslavia (48)', teacherLeft: 'Churchill’s Fulton warning (Mar 1946) matched Stalin’s police-ministry takeovers across Poland, Hungary, Romania, and Bulgaria.', teacherRight: 'The Feb 1948 Prague coup killed Eastern democracy, though Tito’s independent partisans split from Moscow in June 1948.' },
    { num: 3, date: '1947–1949', title: 'Containment & Retaliation', part: 'Part 1.3', leftCue: 'Truman Doctrine & Marshall Aid', rightCue: 'Cominform (47) & Comecon (49)', teacherLeft: 'Kennan’s Long Telegram shaped Truman’s $400m Greek-Turkish pledge and $13.3bn Marshall Plan for European recovery.', teacherRight: 'Denouncing dollar imperialism, Stalin banned satellites from US aid and built Cominform (1947) and Comecon (1949).' },
    { num: 4, date: '1948–1949', title: 'Berlin Airlift & NATO', part: 'Part 1.4', leftCue: 'Deutschmark & 24 Jun Blockade', rightCue: '277k Flights, FRG/GDR & NATO', teacherLeft: 'Bizonia’s new Deutschmark triggered Stalin’s land siege cutting West Berlin off from Western supplies.', teacherRight: 'Allied pilots flew 2.3m tons along legal air corridors; Germany split into FRG and GDR alongside April 1949 NATO.' },
    { num: 5, date: '1949–1953', title: 'China 1949 & Korean War', part: 'Part 2.1', leftCue: 'Mao’s PRC & 1950 Moscow Pact', rightCue: 'Inchon, Yalu & 1953 Armistice', teacherLeft: 'Mao’s Oct 1949 revolution and Feb 1950 Sino-Soviet Treaty stunned America before Kim Il-sung invaded South Korea.', teacherRight: 'Bypassing Moscow’s UN boycott, MacArthur landed at Inchon before 300k Chinese troops forced a 1953 truce at the 38th Parallel.' },
    { num: 6, date: '1954–1963', title: 'Indochina & Early Vietnam', part: 'Part 2.2', leftCue: 'Dominoes & Dien Bien Phu (54)', rightCue: 'Diem, Vietcong & 16k Advisers', teacherLeft: 'Fear of falling Asian dominoes made the US fund France until Giáp crushed the French garrison at Dien Bien Phu.', teacherRight: 'Geneva split Vietnam at the 17th Parallel; Diem’s cancelled 1956 poll ignited the Vietcong and 16,300 US advisers by 1963.' },
  ],
  rightNodes: [
    { num: 7, date: '1955–1969', title: 'Arms & Space Rivalry', part: 'Part 2.3', leftCue: 'Warsaw Pact, ICBMs & Polaris', rightCue: 'Sputnik, Gagarin & Apollo 11', teacherLeft: 'West German NATO entry triggered the 1955 Warsaw Pact; ICBMs and submerged Polaris subs forged MAD deterrence.', teacherRight: 'Sputnik (1957) and Yuri Gagarin (1961) sparked US missile panic until Apollo 11 won the Moon landing in July 1969.' },
    { num: 8, date: '1956–1960', title: 'Thaw, Hungary & U-2 Crisis', part: 'Part 2.4', leftCue: 'Secret Speech & Budapest Revolt', rightCue: '4 Nov Tanks & Paris Walkout', teacherLeft: 'Khrushchev’s 1956 Secret Speech raised reform hopes in Hungary until Nagy announced exit from the Warsaw Pact.', teacherRight: '4,000 Soviet tanks crushed Budapest while Suez distracted the West; Gary Powers’ May 1960 U-2 crash wrecked Paris.' },
    { num: 9, date: 'AUG–OCT 1961', title: 'The Berlin Wall (1961)', part: 'Part 3.1', leftCue: '2.7m Brain Drain & Vienna', rightCue: '13 Aug Wall & Checkpoint Charlie', teacherLeft: 'Skilled East Germans fled through open Berlin sectors; Khrushchev’s Vienna ultimatum drove 30,000 more west in July.', teacherRight: 'Overnight concrete sealed East Berlin; Checkpoint Charlie tanks stood down quietly, stabilising borders at huge propaganda cost.' },
    { num: 10, date: 'OCT 1962–63', title: 'Cuba & Nuclear Brink', part: 'Part 3.2', leftCue: 'Castro, Bay of Pigs & U-2s', rightCue: 'Blockade, Hotline & Test Ban', teacherLeft: 'Castro’s 1959 revolution and JFK’s failed Bay of Pigs led Khrushchev to hide missiles in Cuba by October 1962.', teacherRight: 'Kennedy’s naval quarantine and Arkhipov’s veto ended the 13 days peacefully, yielding the Hotline and 1963 Test Ban.' },
    { num: 11, date: 'JAN–NOV 1968', title: 'Prague Spring & Brezhnev', part: 'Part 3.3', leftCue: 'Dubček Reforms & Censorship End', rightCue: '500k Troops & Brezhnev Doctrine', teacherLeft: 'Dubček launched "socialism with a human face" while staying in the Warsaw Pact, yet ending censorship alarmed Moscow.', teacherRight: '500,000 Warsaw Pact troops crushed Prague; November’s Brezhnev Doctrine claimed Moscow’s right to police satellite socialism.' },
    { num: 12, date: '1968–1972', title: 'Dissidents, Détente & SALT I', part: 'Part 3.4', leftCue: 'Sakharov, Vietnam & Parity', rightCue: 'China Trip, Ostpolitik & SALT I', teacherLeft: 'Soviet dissidents exposed KGB repression via samizdat while Vietnam costs, grain shortages, and parity squeezed budgets.', teacherRight: 'Brandt’s Ostpolitik and Nixon’s Beijing summit paved the way for May 1972 SALT I ICBM caps and ABM limits.' },
  ],
};

const WORKOUT_DATA = {
  chronologyItems: [
    { letter: 'A', event: 'Nixon and Brezhnev sign the SALT I agreements in Moscow capping ICBMs and ABM shields', year: '26 May 1972', order: 10 },
    { letter: 'B', event: 'Stalin cuts road, rail, and canal access to West Berlin following the Deutschmark reform', year: '24 Jun 1948', order: 2 },
    { letter: 'C', event: 'Soviet missiles shoot down Francis Gary Powers’ U-2 spy plane over Sverdlovsk', year: '1 May 1960', order: 6 },
    { letter: 'D', event: 'Mao Zedong proclaims the communist People’s Republic of China at Tiananmen Gate', year: '1 Oct 1949', order: 3 },
    { letter: 'E', event: 'East German border forces begin sealing West Berlin behind barbed wire and concrete', year: '13 Aug 1961', order: 7 },
    { letter: 'F', event: 'President Truman unveils the Truman Doctrine pledging $400m to Greece and Turkey', year: '12 Mar 1947', order: 1 },
    { letter: 'G', event: '500,000 Warsaw Pact troops invade Czechoslovakia to crush Alexander Dubček’s Prague Spring', year: '20 Aug 1968', order: 9 },
    { letter: 'H', event: 'Viet Minh forces defeat France at Dien Bien Phu ahead of the Geneva Accords', year: '7 May 1954', order: 4 },
    { letter: 'I', event: 'U-2 reconnaissance photos expose Soviet nuclear missile launch sites in Cuba', year: '14 Oct 1962', order: 8 },
    { letter: 'J', event: 'Moscow forms the Warsaw Pact days after West Germany joins NATO', year: '14 May 1955', order: 5 },
  ],
  causeRows: [
    { cause: '1. USA drops atomic bombs on Hiroshima and Nagasaki (August 1945)', prompt: 'Explain the immediate impact on Stalin’s trust and Soviet post-war policy:', answer: 'Keeping nuclear weapons secret until Hiroshima convinced Stalin America sought atomic blackmail, driving Moscow to launch a crash Soviet bomb programme and tighten its Eastern European buffer.' },
    { cause: '2. Stalin launches the Berlin Blockade (June 1948) and cuts power/rail links', prompt: 'Explain how the Allied response reshaped Germany and Western defence by 1949:', answer: 'Instead of firing first, US and RAF planes flew 2.3 million tons of supplies over 324 days, humiliating Stalin and accelerating both Germany’s split (FRG/GDR) and NATO’s creation in April 1949.' },
    { cause: '3. USSR launches Sputnik 1 (October 1957) and Yuri Gagarin orbits Earth (April 1961)', prompt: 'Explain why Soviet space firsts rattled Washington and altered military strategy:', answer: 'Sputnik proved the R-7 rocket could strike US cities with nuclear ICBMs in 30 minutes, prompting US Polaris submarines, school drills, and Kennedy’s $25bn Apollo Moon programme.' },
    { cause: '4. Nixon visits Mao Zedong in Beijing (February 1972) amid Sino-Soviet clashes', prompt: 'Explain how triangular diplomacy helped clinch SALT I in Moscow (May 1972):', answer: 'Fearing a US–Chinese alignment after 1969 Ussuri River border fighting—and needing US grain alongside nuclear parity—Brezhnev urgently welcomed Nixon to sign SALT I.' },
  ],
  q1Drill1: {
    sourceLabel: 'Source A (Workout)',
    sourceTitle: 'Divided Village on the Inner-German Border, Mödlareuth (July 1949)',
    provenance: 'Documentary photograph by Otto Donath in Mödlareuth on the Soviet–US zonal border, July 1949 (Bundesarchiv Bild 183-N0415-363, CC BY-SA 3.0 DE).',
    image: '/images/aqa_cold_war/l02_s1_moedlareuth_border_1949.jpg',
    question: 'Source A supports Winston Churchill’s warning that an “Iron Curtain” was dividing Europe. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source A backs Churchill’s warning by showing a stark wooden signpost reading “BORDER US ZONE / GRENZE AMERIKANISCHE ZONE” beside a narrow village stream in Mödlareuth, separating barefoot children and a uniformed border policeman from a lone neighbour metres away on the opposite bank. From contextual knowledge, Churchill delivered his Fulton Iron Curtain speech on 5 March 1946 alongside Truman after Soviet forces backed rigged coalitions and police control across Poland, Romania, and Bulgaria, splitting Europe into rival blocs.</p>',
  },
  q1Drill2: {
    sourceLabel: 'Source B (Workout)',
    sourceTitle: 'Clifford Berryman Cartoon on US Containment Aid (24 April 1947)',
    provenance: 'Political cartoon by Clifford Berryman in the Washington Evening Star, April 1947, following Senate approval of $400m aid (NARA / Public Domain).',
    image: '/images/aqa_cold_war/l03_s1_berryman_greek_aid_cartoon_1947.jpg',
    question: 'Source B opposes critics who wanted America to keep funding the Soviet Union in 1947. How do you know? Explain your answer using Source B and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source B mocks critics by showing President Truman and Republican Senator Vandenberg firmly holding a bag marked “$400 MILLION FOR GREECE AND TURKEY / O.K. U.S. SENATE” while ridiculing former Vice-President Henry Wallace begging for “$17,000,000,000 FOR MY RUSSIAN FRIENDS”. From contextual knowledge, following Britain’s February 1947 withdrawal and George Kennan’s Long Telegram, Truman launched containment to block communist advance in the Mediterranean.</p>',
  },
  q3Drill: {
    question: 'Write an account of how events in Korea between 1950 and 1953 became a major international Cold War crisis. [8 marks]',
    wagoll: '<p>The crisis began after Mao’s 1949 Communist Revolution in China and the February 1950 Sino-Soviet Treaty encouraged Stalin to arm Kim Il-sung’s North Korea, which invaded US-backed South Korea across the 38th Parallel on 25 June 1950. Because the USSR was boycotting the UN Security Council over China’s seat, President Truman won UN military intervention and General MacArthur shattered North Korean lines at Inchon in September 1950.</p><p>Tension escalated into direct great-power warfare when UN troops ignored Chinese warnings and marched north toward China’s Yalu River frontier in October 1950. Fearing an American-backed invasion of Manchuria, Mao ordered over 300,000 Chinese soldiers into Korea, driving UN armies south in brutal winter fighting while MacArthur publicly demanded bombing China before Truman sacked him in April 1951.</p><p>Only after Stalin died in 1953 and Eisenhower hinted at nuclear escalation did commanders sign the July 1953 Panmunjom armistice. Korea stayed divided at the 38th Parallel after over three million deaths, while Washington tripled global defence budgets under NSC-68.</p>',
  },
};

const MINI_MOCK_DATA = {
  title: 'End-of-Course Closed-Book Mini-Mock • AQA Paper 1B (8145/1B/C)',
  sourceA: {
    label: 'Source A',
    title: 'US Navy Verification Photo: USS Barry & Soviet Freighter Metallurg Anosov (10 November 1962)',
    provenance: 'Official U.S. Navy aerial photograph (Patrol Squadron VP-44), showing USS Barry inspecting the Soviet cargo ship Metallurg Anosov leaving Cuba, 10 November 1962 (Public Domain).',
    image: '/images/aqa_cold_war/l10_s4_cuba_uss_barry_anosov_1962.jpg',
  },
  q1: {
    stem: 'Source A suggests the Cuban Missile Crisis ended through closely monitored superpower restraint rather than war. How do you know? Explain your answer using Source A and your contextual knowledge. [4 marks]',
    wagoll: '<p>Source A clearly proves cautious restraint at sea: an American P-3A Orion patrol plane and destroyer USS <em>Barry</em> track directly alongside the departing Soviet freighter <em>Metallurg Anosov</em>—whose canvas-covered missiles are lashed across its open decks—without firing a single shot. From contextual knowledge, during the thirteen days of October 1962 US bombers reached DEFCON 2, a U-2 was downed on Black Saturday, and Vasili Arkhipov narrowly vetoed a nuclear torpedo—pushing Kennedy and Khrushchev to strike a peaceful deal (public Soviet withdrawal plus secret US Jupiter removal from Turkey).</p>',
  },
  q3: {
    stem: 'Write an account of how east German refugee losses led to an international crisis and the construction of the Berlin Wall in 1961. [8 marks]',
    wagoll: '<p>Between 1949 and 1961, East Germany suffered a catastrophic refugee brain drain as around 2.7 million citizens—especially skilled young engineers, doctors, and teachers—walked across Berlin’s open sector border into Marshall-Aided West Berlin. Unable to compete with Western wages and freedom, East German leader Walter Ulbricht warned Moscow his communist state faced economic collapse.</p><p>Tension escalated into a superpower crisis at the June 1961 Vienna Summit, where Khrushchev renewed a six-month ultimatum demanding Western armies quit West Berlin. President Kennedy refused to retreat, increasing US defence funds and calling up 150,000 reservists—spooking over 30,000 more East Germans into fleeing west in July 1961 before the loophole closed.</p><p>Rather than risk war by cutting Western air routes again, Khrushchev authorised East German troops to string barbed wire overnight on 13 August 1961 and build the ninety-six-mile concrete Berlin Wall. Although Checkpoint Charlie saw US and Soviet tanks face off in October 1961, secret diplomacy defused gunfire while handing Moscow a permanent global propaganda defeat.</p>',
  },
  q4: {
    stem: '“Economic problems in the USA and USSR were the main reason for Détente and SALT I in May 1972.” How far do you agree with this statement? Explain your answer. [16 marks + 4 SPaG]',
    wagoll: '<p>Economic strain inside both superpowers was a powerful underlying driver behind Détente and the May 1972 SALT I agreements. By 1969, America’s costly Vietnam War had sparked inflation, budget deficits, and furious campus protests, persuading President Richard Nixon and Henry Kissinger that slowing missile spending was essential. Simultaneously, Soviet industry stagnated under heavy military budgets, leaving farms short of food and Brezhnev eager to buy American grain and import Western technology.</p><p>However, economic trouble alone could not produce agreement without crucial nuclear and geopolitical shifts. After accelerating ICBM construction post-Cuba, the USSR reached rough nuclear parity around 1969–70, allowing Moscow to bargain as an equal while both capitals feared ruinous new Anti-Ballistic Missile (ABM) races. Furthermore, traumatic near-misses during the 1962 Cuban Missile Crisis—producing the 1963 Hotline and Test Ban Treaty—had already proved uncontrolled brinkmanship threatened survival.</p><p>Decisive diplomacy unlocked the breakthrough in 1971–72. West German Chancellor Willy Brandt’s Ostpolitik settled eastern borders and produced the September 1971 Four-Power Berlin Agreement, cooling Europe’s oldest flashpoint. Above all, following violent 1969 Ussuri River border clashes between Soviet and Chinese troops, Nixon’s sensational February 1972 Beijing summit with Mao Zedong terrified Brezhnev with the nightmare of a US–China alignment—giving Nixon decisive leverage in Moscow three months later.</p><p>Overall, economic strain supplied the continuous shared incentive for Détente, while nuclear parity, Ostpolitik, and Nixon’s China card provided the critical timing that brought SALT I’s ICBM freeze and ABM Treaty into force in May 1972 despite continued Soviet human rights abuses against dissidents like Sakharov and Solzhenitsyn.</p>',
  },
};

// Exact Paper 1B Recto Mode Assignment across all 12 lessons matching data/aqa_cold_war.json:
// - 5 × q1_q3 (Q1 4m + Q3 Account 8m): L1, L3, L8, L9, L11
// - 4 × q2_full (Dedicated Full-Page Q2 Utility 12m): L2, L4, L7, L10
// - 3 × q4_full (Dedicated Full-Page Q4 Essay 16m + 4 SPaG): L5, L6, L12
const RECTO_MODE_BY_IDX = [
  'q1_q3',   // L1  (p. 3)  - Q1 Yalta Document + Q3 Breakdown in Trust 1945
  'q2_full', // L2  (p. 5)  - Dedicated Q2 (12m) Stalin Pravda + Soviet Election Poster
  'q1_q3',   // L3  (p. 7)  - Q1 Berryman Greek Aid Cartoon + Q3 Containment/Retaliation
  'q2_full', // L4  (p. 9)  - Dedicated Q2 (12m) Candy Bomber + NATO Signing
  'q4_full', // L5  (p. 11) - Dedicated Q4 (16+4 SPaG) Mao 1949 & Spread of Cold War in Asia
  'q4_full', // L6  (p. 13) - Dedicated Q4 (16+4 SPaG) Domino Theory & US Involvement in Vietnam
  'q2_full', // L7  (p. 15) - Dedicated Q2 (12m) Titan II ICBM Silo + Yuri Gagarin
  'q1_q3',   // L8  (p. 17) - Q1 Hungarian Holed Flag + Q3 May 1960 U-2 Crisis
  'q1_q3',   // L9  (p. 19) - Q1 Brandenburg Militia + Q3 Berlin Refugee Crisis to Wall
  'q2_full', // L10 (p. 21) - Dedicated Q2 (12m) Illingworth Arm-Wrestle Cartoon + Khrushchev Letter
  'q1_q3',   // L11 (p. 23) - Q1 Prague Flag Protest + Q3 Prague Spring Crisis 1968
  'q4_full', // L12 (p. 25) - Dedicated Q4 (16+4 SPaG) Economic Strain vs Geopolitics for SALT I
];

function extractReferencedSourceLetters(questionText) {
  const found = [];
  const regex = /\bSources?\s+([A-E])(?:\s+and\s+([A-E]))?/gi;
  let m;
  while ((m = regex.exec(String(questionText || ''))) !== null) {
    if (m[1] && !found.includes(m[1].toUpperCase())) found.push(m[1].toUpperCase());
    if (m[2] && !found.includes(m[2].toUpperCase())) found.push(m[2].toUpperCase());
  }
  return found;
}

function buildLessonConfig(lesson, globalIdx) {
  const partNum = Math.floor(globalIdx / 4) + 1;
  const idxInPart = (globalIdx % 4) + 1;
  const code = `Part ${partNum}.${idxInPart}`;
  const leftPage = 2 + globalIdx * 2;
  const rightPage = leftPage + 1;
  const startTbPage = 4 + globalIdx * 2;
  const subTitle = lesson.title.replace(/^KT\s*\d+\.\d+:\s*/i, '').trim();
  const qs = (lesson.exam_practice && lesson.exam_practice.questions) || [];
  const rectoMode = RECTO_MODE_BY_IDX[globalIdx];

  const findSrc = (letter) => (lesson.sources || []).find((s) => String(s.letter || '').toUpperCase() === letter);

  let task1 = null;
  let task2 = null;
  let printedSources = [];

  if (rectoMode === 'q1_q3') {
    const q1 = qs.find((q) => q.type === 'aqa_source_know_4');
    const q3 = qs.find((q) => q.type === 'aqa_account_8');
    const letters = extractReferencedSourceLetters(q1.question);
    const srcObj = findSrc(letters[0] || 'A') || (lesson.sources || [])[0];
    if (srcObj) printedSources = [srcObj];

    task1 = {
      codeLabel: 'Q1 (4m)',
      header: 'Question 1 &bull; Source Analysis &amp; Contextual Knowledge (5 mins)',
      marks: 4,
      stem: `${cleanQuestionStem(q1.question)} [4 marks]`,
      method: '<strong>Method:</strong> Identify 1–2 specific visual/textual clues from the source AND link directly to your own contextual knowledge or provenance.',
      wagoll: q1.model || '',
    };
    task2 = {
      codeLabel: 'Q3 (8m)',
      header: 'Question 3 &bull; Write an Account of How Crisis Escalated (10 mins)',
      marks: 8,
      marksDisplay: '8',
      stem: `${cleanQuestionStem(q3.question)} [8 marks]`,
      wagoll: q3.model || '',
      methodCells: [
        ['1. Trigger Phase', 'Explain how the issue began with precise dates, names & context'],
        ['2. Escalation Link', 'Show cause &amp; effect: why events worsened superpower tension'],
        ['3. Crisis Outcome', 'Explain the wider international consequence across Europe / world'],
      ],
      connectives: '<em>Initially, tensions arose when... &bull; This directly escalated into a crisis because... &bull; Consequently, superpower relations shifted...</em>',
    };
  } else if (rectoMode === 'q2_full') {
    const q2 = qs.find((q) => q.type === 'aqa_utility_12');
    const letters = extractReferencedSourceLetters(q2.question);
    printedSources = letters.map(findSrc).filter(Boolean);
    if (printedSources.length < 2) {
      printedSources = (lesson.sources || []).slice(0, 2);
    }

    task1 = null;
    task2 = {
      codeLabel: 'Q2 (12m)',
      header: 'Question 2 &bull; How Useful Are Both Sources? (Dedicated Full-Page &bull; 15 mins)',
      marks: 12,
      marksDisplay: '12',
      stem: `${cleanQuestionStem(q2.question)} [12 marks]`,
      wagoll: q2.model || '',
      methodCells: [
        ['1. First Source (C+P+K)', 'Analyse specific content + provenance (date/author/purpose) + own knowledge'],
        ['2. Second Source (C+P+K)', 'Analyse content + provenance + own knowledge (judge strictly at its date)'],
        ['3. Combined Verdict', 'Weigh how BOTH sources work together &amp; reach a sharp utility judgement'],
      ],
      connectives: '<em>Source X is highly useful because it reveals... &bull; Its provenance as a contemporary... adds value because... &bull; Taken together, both sources...</em>',
    };
  } else {
    const q4 = qs.find((q) => q.type === 'aqa_essay_16_spag');
    task1 = null;
    task2 = {
      codeLabel: 'Q4 (16+4)',
      header: 'Question 4 &bull; Extended Statement Evaluation Essay (Dedicated Full-Page &bull; 25 mins &bull; +4 SPaG)',
      marks: 20,
      marksDisplay: '16 + 4 SPaG',
      stem: `${cleanQuestionStem(q4.question)} [16 marks + 4 SPaG]`,
      wagoll: q4.model || '',
      methodCells: [
        ['1. Named Factor', 'Analyse the factor in the statement deeply with exact dates, people &amp; impact'],
        ['2. Two+ Other Factors', 'Weigh at least two competing causes/factors from across the period'],
        ['3. Links &amp; Verdict (+4 SPaG)', 'Explain how factors interacted + sustain a clear judgement with specialist terms'],
      ],
      connectives: '<em>There is strong evidence for the statement because... &bull; However, an equally decisive factor was... &bull; Crucially, these factors interacted... Overall...</em>',
    };
  }

  return {
    num: globalIdx + 1,
    partNum,
    code,
    leftPage,
    rightPage,
    pages: `pp. ${leftPage}–${rightPage}`,
    lessonId: lesson.id,
    inquiryQuestion: lesson.enquiry || lesson.enquiryQuestion,
    subTitle,
    textbookPages: `pp. ${startTbPage}–${startTbPage + 1}`,
    spineMode: lesson.spine_mode || 'chronological',
    stages: lesson.workbook_stages.map((st, sIdx) => ({
      step: sIdx + 1,
      date: st.date || st.dates || '',
      theme: st.theme || '',
      questionHeading: st.questionHeading || st.question,
    })),
    vocabBank: getShuffledVocab10(globalIdx),
    rectoMode,
    printedSources,
    task1,
    task2,
  };
}

function renderClassicFooter(pageNum) {
  if (pageNum === TOTAL_PAGES) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span>
        <span class="footer-quip" style="text-align: right;">AQA is a registered trademark of AQA Education. The History Revision Hub is an independent publisher; not endorsed by AQA.</span>
      </div>`;
  }
  if (pageNum % 2 === 0) {
    return `
      <div class="page-footer-strip">
        <span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span>
        <span class="footer-quip" style="text-align: right;">AQA GCSE (9–1) History (8145/1B/C) &bull; Conflict and tension between East and West, 1945–1972</span>
      </div>`;
  }
  return `
      <div class="page-footer-strip">
        <span class="footer-quip" style="text-align: left;">The History Revision Hub &bull; Golden-Template Pupil Workbook (Parts 1–3)</span>
        <span class="footer-page-num">Page ${pageNum} of ${TOTAL_PAGES}</span>
      </div>`;
}

function renderFrontCover() {
  const coverB64 = getBase64Image('/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg');
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_cold_war`);

  const enquiryPlcItems = [
    { partHeader: 'Part 1: The origins of the Cold War, 1945–1949' },
    { code: '1.1', title: 'Ideological Rivalry, Yalta & Potsdam (1945), Zones & Atom Bomb', pp: 'pp. 2–3' },
    { code: '1.2', title: 'Iron Curtain, Soviet Eastern Expansion & Tito’s Yugoslavia (1945–48)', pp: 'pp. 4–5' },
    { code: '1.3', title: 'US Containment vs Soviet Blocs: Truman, Marshall, Cominform & Comecon', pp: 'pp. 6–7' },
    { code: '1.4', title: 'The Berlin Blockade & Airlift (1948–49): Divided Germany & NATO', pp: 'pp. 8–9' },
    { partHeader: 'Part 2: The development of the Cold War, 1949–1960' },
    { code: '2.1', title: 'Asia (I): Mao’s 1949 China Revolution, Sino-Soviet Pact & Korea (1950–53)', pp: 'pp. 10–11' },
    { code: '2.2', title: 'Asia (II): Dien Bien Phu (1954), Geneva, Vietcong & Early US Advisers', pp: 'pp. 12–13' },
    { code: '2.3', title: 'Military Rivalry: Arms Race (ICBMs, Polaris), Warsaw Pact & Space Race', pp: 'pp. 14–15' },
    { code: '2.4', title: 'Khrushchev’s ‘Thaw’, Hungarian Uprising (1956) & U-2 Crisis (1960)', pp: 'pp. 16–17' },
    { partHeader: 'Part 3: Transformation of the Cold War, 1961–1972' },
    { code: '3.1', title: 'Berlin Wall (1961): Refugee Crisis, Vienna Summit & Checkpoint Charlie', pp: 'pp. 18–19' },
    { code: '3.2', title: 'Cuba & the Brink: Castro, Bay of Pigs, Missile Crisis (1962) & Treaties', pp: 'pp. 20–21' },
    { code: '3.3', title: 'Prague Spring (1968): Dubček’s Reforms, Invasion & Brezhnev Doctrine', pp: 'pp. 22–23' },
    { code: '3.4', title: 'Human Rights, Soviet Dissidents & Road to Détente and SALT I (1972)', pp: 'pp. 24–25' },
  ];

  const plcRowsHtml = enquiryPlcItems
    .map((row) => {
      if (row.partHeader) {
        return `
      <tr style="background: #eef2ff; border-bottom: 1px solid #94a3b8;">
        <td colspan="3" style="padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; color: #1e3a5f; text-transform: uppercase; letter-spacing: 0.2px;">
          ${esc(row.partHeader)}
        </td>
      </tr>`;
      }
      return `
      <tr style="border-bottom: 0.8px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 1.4px 6px; font-family: 'Inter', sans-serif; font-size: 7.55pt; line-height: 1.12; color: #0f172a; border-right: 1px solid #cbd5e1;">
          <strong style="color: #1e3a5f;">Part ${row.code}</strong> &bull; ${esc(row.title)} <span style="color: #64748b; font-weight: 600;">(${row.pp})</span>
        </td>
        <td style="width: 13mm; text-align: center; vertical-align: middle; border-right: 1px solid #cbd5e1;">
          <span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px; background: #ffffff;"></span>
        </td>
        <td style="width: 13mm; text-align: center; vertical-align: middle;">
          <span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px; background: #ffffff;"></span>
        </td>
      </tr>`;
    })
    .join('');

  const qStrip = [
    ['Q1 &bull; Source Analysis', '4m', '#0369a1', '#e0f2fe', 'Explain how Source A supports or opposes a view using detail + knowledge.'],
    ['Q2 &bull; Utility of B &amp; C', '12m', '#0f766e', '#ccfbf1', 'Evaluate Content, Provenance &amp; Own Knowledge on BOTH sources + verdict.'],
    ['Q3 &bull; Write an Account', '8m', '#b45309', '#fef3c7', 'Write 2–3 linked causal phases explaining how an event became a crisis.'],
    ['Q4 &bull; Statement Essay', '16m + 4 SPaG', '#991b1b', '#fee2e2', 'Weigh named factor vs alternative factor(s), link causes &amp; sustain a clear verdict.'],
  ]
    .map(
      ([title, m, col, bg, desc]) => `
      <div style="border: 1.1px solid #0f172a; border-top: 2.5px solid ${col}; border-radius: 3px; padding: 2.5px 6px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: center; font-family: 'Inter', sans-serif; margin-bottom: 1px;">
          <strong style="font-size: 7.6pt; color: #0f172a; text-transform: uppercase;">${title}</strong>
          <span style="font-size: 7.5pt; font-weight: 900; background: ${bg}; color: ${col}; padding: 0.5px 4px; border-radius: 2px; white-space: nowrap;">${m}</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.55pt; color: #334155; line-height: 1.14;">${desc}</div>
      </div>`,
    )
    .join('');

  return `
  <div class="page page-container front-cover-page" id="page-1" style="padding: 4.5mm 6.5mm; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 3.5px;">
      <div data-department-name="The History Department" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #1e3a5f; padding-bottom: 2.5px; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; color: #1e3a5f; text-transform: uppercase; letter-spacing: 0.4px;">
          <span class="school-brand-target">The History Department</span> &bull; THE HISTORY REVISION HUB
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; color: #ffffff; background: #1e3a5f; padding: 1.5px 8px; border-radius: 2px; text-transform: uppercase;">
          AQA GCSE (9–1) History &bull; Paper 1B (8145/1B/C)
        </div>
      </div>

      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #ffffff; border-radius: 4px; padding: 5.5px 10px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
          <div>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #fcd34d; margin-bottom: 1.5px;">
              WIDER WORLD DEPTH STUDY PUPIL WORKBOOK (32 PAGES &bull; 12 ENQUIRIES)
            </div>
            <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 15.2pt; font-weight: 900; margin: 0 0 1.5px 0; line-height: 1.06; color: #ffffff;">
              Conflict and Tension Between East and West, 1945–1972
            </h1>
            <div style="font-family: 'Inter', sans-serif; font-size: 7.7pt; color: #e2e8f0; font-weight: 500;">
              Origins &amp; Berlin Airlift &bull; China, Korea, Vietnam &amp; Space Race &bull; Cuba, Prague &amp; SALT I
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2.5px; border-radius: 3px; flex-shrink: 0;">
            <div style="width: 13mm; height: 13mm;">${hubQr}</div>
            <span data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 5.5pt; font-weight: 900; color: #0f172a; text-transform: uppercase; margin-top: 1px;">Audio &bull; App</span>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1.4fr 0.9fr 0.7fr; gap: 8px; margin-top: 4px; padding-top: 4px; border-top: 1px solid rgba(255,255,255,0.28); font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 700;">
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Name:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Class:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
          <div style="display: flex; align-items: baseline; gap: 5px;"><span>Target:</span><span class="line" style="flex: 1; border-bottom: 1.2px solid #ffffff; height: 10px; display: inline-block;"></span></div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1.02fr 0.98fr; gap: 7px; border: 1.4px solid #0f172a; border-radius: 4px; padding: 4.5px 6px; background: #f8fafc; flex-shrink: 0;">
        <div style="display: flex; flex-direction: column;">
          <div style="height: 41mm; background: #0f172a; border-radius: 3px; overflow: hidden; display: flex; align-items: center; justify-content: center;">
            <img src="${coverB64}" alt="Clement Attlee, Harry S. Truman, and Joseph Stalin seated on Cecilienhof Palace terrace at Potsdam, August 1945" style="width: 100%; height: 100%; object-fit: cover; object-position: center 22%;">
          </div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.55pt; color: #334155; margin-top: 2px; line-height: 1.15;">
            <strong>Archival Plate:</strong> Attlee, Truman, and Stalin at Cecilienhof Palace, Potsdam (Aug 1945, NARA / Public Domain).
          </div>
        </div>
        <div style="display: flex; flex-direction: column; justify-content: space-between; font-family: 'Inter', sans-serif;">
          <div>
            <div style="font-size: 7.55pt; font-weight: 900; text-transform: uppercase; color: #b45309; letter-spacing: 0.3px; margin-bottom: 1.5px;">
              Primary Evidence Pre-Flight &bull; 3 Details to Spot
            </div>
            <ul style="margin: 0 0 3px 0; padding-left: 13px; font-size: 7.55pt; line-height: 1.16; color: #0f172a;">
              <li style="margin-bottom: 1.5px;">Roosevelt had died and Attlee replaced Churchill mid-Potsdam, leaving new leaders facing veteran dictator Stalin.</li>
              <li style="margin-bottom: 1.5px;">Behind polite wicker-chair smiles, Soviet armies held Poland while America prepared atomic bombs.</li>
              <li>Across twenty-seven years, superpower rivalry spanned Berlin, Korea, Vietnam, orbit, and Cuba before 1972 SALT I.</li>
            </ul>
          </div>
          <div style="border: 1.2px solid #1e3a5f; border-left: 3.5px solid #b45309; background: #ffffff; border-radius: 3px; padding: 3px 6px;">
            <div style="font-size: 7.55pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 0.5px;">Class Discussion Prompt</div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 7.8pt; font-weight: 700; font-style: italic; color: #0f172a; line-height: 1.16;">
              Why did 1945 wartime allies spend twenty-seven years near nuclear war before signing SALT I in 1972?
            </div>
          </div>
        </div>
      </div>

      <div style="border: 1.3px solid #0f172a; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #1e3a5f; color: #ffffff; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>AQA GCSE 8145/1B/C Personal Learning Checklist (1945–1972)</span>
          <span>Tick as You Master Each Enquiry</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #0f172a; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 1.5px 6px; text-align: left; border-right: 1px solid #cbd5e1;">Specification Part &amp; Mandatory Enquiry</th>
              <th style="padding: 1.5px; text-align: center; border-right: 1px solid #cbd5e1; width: 13mm;">Taught</th>
              <th style="padding: 1.5px; text-align: center; width: 13mm;">Revised</th>
            </tr>
          </thead>
          <tbody>${plcRowsHtml}</tbody>
        </table>
      </div>

      <div style="flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 1.5px; display: flex; justify-content: space-between;">
          <span>AQA Paper 1 Section B (8145/1B/C) Exam Question Tariffs</span>
          <span>Total: 40 + 4 SPaG = 44 Marks &bull; 60 Mins</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 3.5px;">
          ${qStrip}
        </div>
      </div>

      ${renderClassicFooter(1)}
    </div>
  </div>`;
}

function renderMonochromeSourceBox(src, heightMm = 36) {
  const b64 = src.image ? getBase64Image(src.image) : '';
  if (b64) {
    return `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 3px 5.5px; background: #f4f4f5; display: flex; flex-direction: column;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.8px solid #000000; padding-bottom: 1px; margin-bottom: 2px;">
          Source ${esc(src.letter)} &bull; ${esc(src.title)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 5.5pt; font-style: italic; color: #000000; line-height: 1.14; margin-bottom: 2px;">
          ${esc(src.provenance)}
        </div>
        <div style="height: ${heightMm}mm; background: #ffffff; border: 0.8px solid #000000; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 1.5px;">
          <img src="${b64}" alt="${esc(src.image_alt || src.title)}" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12);">
        </div>
      </div>`;
  }
  const quoteText = String(src.quote || src.text || src.caption || '').trim();
  return `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 3.5px 6px; background: #f4f4f5; display: flex; flex-direction: column;">
        <div style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.8px solid #000000; padding-bottom: 1px; margin-bottom: 2px;">
          Source ${esc(src.letter)} &bull; ${esc(src.title)}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 5.6pt; font-style: italic; color: #000000; line-height: 1.14; margin-bottom: 2.5px;">
          ${esc(src.provenance)}
        </div>
        <div style="font-family: 'Georgia', serif; font-size: 6.7pt; color: #000000; line-height: 1.26;">
          &ldquo;${esc(quoteText)}&rdquo;
        </div>
      </div>`;
}

function renderLessonSpread(cfg) {
  const lessonUrl = `${HUB_BASE}/?view=lessons&unit=aqa_cold_war&lesson=${cfg.lessonId}`;
  const isThematic = cfg.spineMode === 'thematic';

  const stagesHtml = cfg.stages
    .map((st) => {
      const pillText = isThematic ? st.theme || st.date : st.date;
      const badgeHtml = pillText
        ? isThematic
          ? `<span style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 800; color: #000000; background: #ffffff; border: 1.2px solid #000000; padding: 0.3px 4.5px; border-radius: 2px; text-transform: uppercase; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
          : `<span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; color: #000000; white-space: nowrap; flex-shrink: 0;">${esc(pillText)}</span>`
        : '';

      const workedStage1 =
        cfg.leftPage === 2 && st.step === 1
          ? `<div style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;">
               <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #334155;">
                 <strong style="font-style: normal; color: #000000; margin-right: 4px;">[MODELLED STAGE 1 SHORTHAND]:</strong> Apr 1945 River Elbe: Grand Alliance (1941&ndash;45) was marriage of convenience vs Hitler
               </div>
               <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; display: flex; align-items: flex-end; padding-bottom: 1px; font-family: 'Inter', sans-serif; font-size: 6.4pt; font-style: italic; color: #334155;">
                 US/UK capitalism + elections vs Stalin one-party communism + 1918 intervention distrust
               </div>
               <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000;"></div>
             </div>`
          : `<div data-auto-lines data-line-height="8.5" style="display: flex; flex-direction: column; flex: 1; min-height: 0; justify-content: flex-start; padding: 0 5px;"></div>`;

      return `
        <div class="spine-stage-block" style="display: flex; flex-direction: column; flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 2.5px; overflow: hidden; background: #ffffff;">
          <div class="stage-banner" style="background: #f4f4f5; color: #000000; padding: 2.5px 7px; display: flex; align-items: baseline; gap: 5.5px; border-bottom: 1.2px solid #000000; flex-shrink: 0;">
            <span style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; padding: 0.5px 5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0;">
              Stage ${st.step}
            </span>
            ${badgeHtml}
            ${pillText ? '<span style="font-weight: 900; font-size: 7.3pt; flex-shrink: 0;">&bull;</span>' : ''}
            <span style="font-family: 'Georgia', serif; font-size: 7.8pt; font-weight: 700; color: #000000; line-height: 1.16; white-space: normal; flex: 1; min-width: 0;">
              ${st.questionHeading}
            </span>
          </div>
          ${workedStage1}
        </div>`;
    })
    .join('\n');

  const vocabItemsHtml = cfg.vocabBank
    .slice(0, 10)
    .map(
      (term) => `
      <div style="display: flex; align-items: center; gap: 3.5px; font-family: 'Inter', sans-serif; font-size: 6.1pt; font-weight: 700; color: #000000; line-height: 1.15; white-space: nowrap;">
        <span style="display: inline-block; width: 8.5px; height: 8.5px; border: 1.2px solid #000000; border-radius: 1px; flex-shrink: 0; background: #ffffff;"></span>
        <span>${esc(term)}</span>
      </div>`,
    )
    .join('\n');

  const methodStripHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-bottom: 1px solid #000000; background: #f4f4f5;">
        ${cfg.task2.methodCells
          .map(
            ([h, b], idx) => `
          <div style="padding: 2.5px 5px; ${idx < 2 ? 'border-right: 1px solid #000000;' : ''} font-family: 'Inter', sans-serif; font-size: 6.0pt; line-height: 1.15;">
            <strong style="display: block; text-transform: uppercase;">${h}</strong>
            <span>${b}</span>
          </div>`,
          )
          .join('')}
      </div>
      <div style="padding: 2px 6px; background: #ffffff; font-family: 'Inter', sans-serif; font-size: 6.0pt; color: #000000; line-height: 1.15;">
        <strong>Bridge From Left Page:</strong> Draw evidence from Stages 1–5 &bull; <strong>Connectives:</strong> ${cfg.task2.connectives}
      </div>`;

  let rectoHeaderLabel = '';
  let rectoRightBadge = '';
  let rectoContentHtml = '';

  if (cfg.rectoMode === 'q1_q3') {
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/C) Source Analysis &amp; Account`;
    rectoRightBadge = '12 Marks Total &bull; 15 Minutes';
    const src0 = cfg.printedSources[0];
    const hasImg = src0 && src0.image && getBase64Image(src0.image);

    const q1BlockHtml = hasImg
      ? `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task1.header}</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="display: grid; grid-template-columns: 58mm 1fr; gap: 7px; align-items: start; margin-bottom: 2px;">
          ${renderMonochromeSourceBox(src0, 34)}
          <div style="display: flex; flex-direction: column;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.1pt; font-weight: 800; color: #000000; line-height: 1.16; margin-bottom: 2px;">
              ${formatMarksNowrap(esc(cfg.task1.stem))}
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 5.9pt; color: #000000; margin-bottom: 1.5px; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
              ${cfg.task1.method}
            </div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
          </div>
        </div>
      </div>`
      : `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3.5px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task1.header}</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        ${src0 ? `<div style="margin-bottom: 2.5px;">${renderMonochromeSourceBox(src0, 26)}</div>` : ''}
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.2pt; font-weight: 800; color: #000000; line-height: 1.15; margin-bottom: 1.5px;">
          ${formatMarksNowrap(esc(cfg.task1.stem))}
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 5.9pt; color: #000000; margin-bottom: 1px; border-top: 0.8px dashed #000000; padding-top: 1.5px;">
          ${cfg.task1.method}
        </div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
        <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
      </div>`;

    rectoContentHtml = `
      ${q1BlockHtml}
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 2.5px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task2.header}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.3pt; font-weight: 800; color: #000000; line-height: 1.16;">
            ${formatMarksNowrap(esc(cfg.task2.stem))}
          </div>
        </div>
        ${methodStripHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>`;
  } else if (cfg.rectoMode === 'q2_full') {
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/C) Dedicated Source Utility Practice`;
    rectoRightBadge = '12 Marks &bull; 15 Minutes';
    rectoContentHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 3.5px; flex-shrink: 0;">
        ${cfg.printedSources.slice(0, 2).map((s) => renderMonochromeSourceBox(s, 36)).join('')}
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 3.5px 7px; border-bottom: 1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">${cfg.task2.header}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.9pt; font-weight: 900; border: 1.3px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 12</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.5pt; font-weight: 800; color: #000000; line-height: 1.16;">
            ${formatMarksNowrap(esc(cfg.task2.stem))}
          </div>
        </div>
        ${methodStripHtml}
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>`;
  } else {
    rectoHeaderLabel = `${cfg.code} &bull; AQA Paper 1 Section B (8145/1B/C) Dedicated Extended Essay Practice`;
    rectoRightBadge = '16 Marks + 4 SPaG = 20 Marks &bull; 25 Minutes';
    rectoContentHtml = `
      <div style="border: 1.5px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="padding: 4.5px 8px; border-bottom: 1.1px solid #000000; background: #ffffff;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
            <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">${cfg.task2.header}</strong>
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; &nbsp;&nbsp;&nbsp; / 4 SPaG</span>
          </div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900; color: #000000; line-height: 1.2;">
            ${formatMarksNowrap(esc(cfg.task2.stem))}
          </div>
        </div>
        ${methodStripHtml}
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; border-top: 1px solid #000000; background: #ffffff;">
          <div style="padding: 2.5px 6px; border-right: 1px solid #000000; min-height: 15mm;">
            <div style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 900; text-transform: uppercase;">Plan Box 1 &bull; Named Factor Evidence:</div>
          </div>
          <div style="padding: 2.5px 6px; border-right: 1px solid #000000; min-height: 15mm;">
            <div style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 900; text-transform: uppercase;">Plan Box 2 &bull; Other Factor(s) Evidence:</div>
          </div>
          <div style="padding: 2.5px 6px; min-height: 15mm;">
            <div style="font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 900; text-transform: uppercase;">Plan Box 3 &bull; Interaction &amp; Overall Verdict:</div>
          </div>
        </div>
      </div>
      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 2px 0;"></div>`;
  }

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-${cfg.leftPage}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 3px; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px; flex-wrap: wrap;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">
              ${cfg.code} &bull; Enquiry ${String(cfg.num).padStart(2, '0')} &bull; 5-Stage Chronological Spine
            </span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; color: #000000; border: 1.2px solid #000000; padding: 0.5px 5.5px; border-radius: 2px; background: #f4f4f5;">
              Textbook ${cfg.textbookPages}
            </span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0 0 1px 0; font-weight: 900; line-height: 1.14;">
            ${esc(cfg.inquiryQuestion)}
          </h2>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 600; color: #000000; line-height: 1.14;">
            ${esc(cfg.subTitle)}
          </div>
        </div>
        ${renderVersoLessonQr({
          unitId: 'aqa_cold_war',
          lessonId: cfg.lessonId,
          hubUrl: lessonUrl,
          label: 'Audio &bull; Quiz',
          sizeMm: 13.5,
        })}
      </div>

      <div class="spine-notes-container" style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 3px; margin-bottom: 3px;">
        ${stagesHtml}
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 2.5px; background: #ffffff; overflow: hidden; flex-shrink: 0; margin-bottom: 2px;">
        <div style="background: #000000; color: #ffffff; padding: 1.5px 6px; font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; display: flex; justify-content: space-between;">
          <span>Key Specification Terms &bull; Tick Each Term Used in Your Stage Notes</span>
          <span>10 Core Terms</span>
        </div>
        <div style="padding: 3px 6px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2.5px 5px;">
          ${vocabItemsHtml}
        </div>
      </div>

      ${renderClassicFooter(cfg.leftPage)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-${cfg.rightPage}" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px;">
          ${rectoHeaderLabel}
        </span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">
          ${rectoRightBadge}
        </span>
      </div>

      ${rectoContentHtml}

      ${renderClassicFooter(cfg.rightPage)}
    </div>
  </div>`;
}

function renderCentrefoldCanvas() {
  const qrSvg = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_cold_war`);
  const renderNodes = (nodes) =>
    nodes
      .map(
        (b) => `
      <div style="position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 0; padding: 4px 0;">
        <div style="display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%;">
          <div style="flex: 1; text-align: right; font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.14;">
            &#9666; ${esc(b.leftCue)}
          </div>
          <div style="background: #000000; color: #ffffff; padding: 3.5px 8px; border-radius: 20px; font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-align: center; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; box-shadow: 0 0 0 5px #ffffff; border: 1.4px solid #000000; flex-shrink: 0;">
            <span style="background: #ffffff; color: #000000; padding: 1px 4.5px; border-radius: 10px; font-size: 5.8pt; font-weight: 900;">${esc(b.date)}</span>
            <span style="color: #ffffff;">${esc(b.title)}</span>
            <span style="font-size: 5.6pt; font-weight: 700; color: #ffffff;">(${esc(b.part)})</span>
          </div>
          <div style="flex: 1; text-align: left; font-family: 'Inter', sans-serif; font-size: 5.8pt; font-weight: 800; color: #000000; text-transform: uppercase; line-height: 1.14;">
            ${esc(b.rightCue)} &#9656;
          </div>
        </div>
      </div>`,
      )
      .join('\n');

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-26" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">Master Mind-Map Canvas &bull; Part I</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 800; text-transform: uppercase;">1945–1963: Origins &amp; Cold War in Asia</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
          Open Center-Spine Specification Canvas (Turning Points 1–6)
        </h2>
        <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.5pt; color: #000000; line-height: 1.18;">
          <strong>HOW TO USE THIS CANVAS (pp. 26–27):</strong> Branch key causes, treaties, and dates into the open space on the left, and direct superpower consequences into the open space on the right, using retrieval before checking your textbook.
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 4px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 14px; bottom: 14px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(CENTREFOLD_DATA.leftNodes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; text-transform: uppercase;">Continues Across Page 27 (1955–1972) &#10132;</span>
      </div>
      ${renderClassicFooter(26)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-27" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; position: relative;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000000; padding-bottom: 2.5px; margin-bottom: 4px; flex-shrink: 0; gap: 8px;">
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
            <span style="font-family: 'Inter', sans-serif; font-size: 7.4pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1.5px 7px; border-radius: 2px;">Master Mind-Map Canvas &bull; Part II</span>
            <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">Interactive 5-Ring Mind Map &rarr;</span>
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.4pt; color: #000000; margin: 1px 0 2px 0; font-weight: 900; line-height: 1.15;">
            Space Race, Berlin, Cuba, Prague &amp; Road to SALT I (Turning Points 7–12)
          </h2>
          <div style="border: 1.2px solid #000000; border-radius: 2.5px; background: #ffffff; padding: 2px 6px; font-family: 'Inter', sans-serif; font-size: 6.5pt; color: #000000; line-height: 1.18;">
            <strong>CHECK &amp; REVISE:</strong> Test every causal link from the 1955 Warsaw Pact and Hungary (1956) to May 1972 SALT I before sitting the Workout (pp. 28–29) and Mini-Mock (pp. 30–31).
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; flex-shrink: 0;">
          <div style="width: 12.5mm; height: 12.5mm; border: 1.1px solid #000000; padding: 1px; background: #ffffff;">${qrSvg}</div>
          <span style="font-family: 'Inter', sans-serif; font-size: 4.8pt; font-weight: 900; text-transform: uppercase; margin-top: 1px; white-space: nowrap;">Course Hub</span>
        </div>
      </div>
      <div style="position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; margin: 4px 0 2px 0;">
        <div style="position: absolute; left: 50%; top: 14px; bottom: 14px; width: 2.5px; background: #000000; transform: translateX(-50%); z-index: 1;"></div>
        ${renderNodes(CENTREFOLD_DATA.rightNodes)}
      </div>
      <div style="display: flex; justify-content: flex-end; align-items: center; padding: 0 2px 1px 0; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.4pt; font-weight: 800; text-transform: uppercase;">27-Year Cold War Spine Complete (1945–1972) &#10132;</span>
      </div>
      ${renderClassicFooter(27)}
    </div>
  </div>`;
}

function renderWorkoutSpread() {
  const seqRowsHtml = WORKOUT_DATA.chronologyItems
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #000000;">
        <td style="width: 8mm; text-align: center; font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; border-right: 1px solid #000000; padding: 2.5px 2px;">${item.letter}</td>
        <td style="padding: 2.5px 5px; font-family: 'Georgia', serif; font-size: 7.0pt; line-height: 1.14; border-right: 1px solid #000000;">${esc(item.event)}</td>
        <td style="width: 21mm; text-align: center; border-right: 1px solid #000000; padding: 2px 4px;"><div style="border-bottom: 1.1px solid #000000; height: 11px; width: 100%;"></div></td>
        <td style="width: 14mm; text-align: center; padding: 2px 3px;"><span style="display: inline-block; width: 16px; height: 14px; border: 1.2px solid #000000; border-radius: 2px;"></span></td>
      </tr>`,
    )
    .join('\n');

  const causeRowsHtml = WORKOUT_DATA.causeRows
    .map(
      (row) => `
      <div style="border: 1.2px solid #000000; border-radius: 2.5px; padding: 2.5px 6px; background: #ffffff; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="flex-shrink: 0; margin-bottom: 1px;">
          <div style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; color: #000000;">${esc(row.cause)}</div>
          <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; font-style: italic; color: #000000;">${esc(row.prompt)}</div>
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>`,
    )
    .join('\n');

  const renderVisualQ1Drill = (dr, idx) => {
    const b64 = getBase64Image(dr.image);
    return `
      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 3px 7px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 1.5px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 6.7pt; font-weight: 900; text-transform: uppercase;">Q1 Visual Drill ${idx + 1} &bull; ${esc(dr.sourceTitle)} (5 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5; white-space: nowrap; flex-shrink: 0;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="display: grid; grid-template-columns: 44mm 1fr; gap: 6px; align-items: start;">
          <div style="border: 1px solid #000000; padding: 2px; background: #f4f4f5;">
            <div style="height: 29mm; background: #ffffff; display: flex; align-items: center; justify-content: center; overflow: hidden;">
              <img src="${b64}" alt="${esc(dr.sourceTitle)}" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12);">
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 5.0pt; font-style: italic; line-height: 1.12; margin-top: 1.5px;">${esc(dr.provenance)}</div>
          </div>
          <div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.0pt; font-weight: 800; color: #000000; line-height: 1.15; margin-bottom: 1px;">${formatMarksNowrap(esc(dr.question))}</div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
          </div>
        </div>
      </div>`;
  };

  return `
  <div class="page page-container verso-page interior-monochrome" id="page-28" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Master Consolidation Workout &bull; Chronology &amp; Causation</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Score: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 14</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.14;">
          Sequencing East &amp; West Cold War (1945–1972) &amp; Causal Links
        </h2>
      </div>
      <div style="border: 1.3px solid #000000; border-radius: 3px; overflow: hidden; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="background: #f4f4f5; border-bottom: 1.2px solid #000000; padding: 2px 7px; font-family: 'Inter', sans-serif; font-size: 6.5pt; font-weight: 900; display: flex; justify-content: space-between;">
          <span>TASK A &bull; Number Events A–J in Chronological Order (1 = Earliest, 10 = Latest) &amp; Write the Date</span>
          <span>[10 Marks]</span>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #000000; color: #ffffff; font-family: 'Inter', sans-serif; font-size: 5.9pt; text-transform: uppercase;">
              <th style="padding: 1.5px; border-right: 1px solid #ffffff;">ID</th>
              <th style="padding: 1.5px 5px; text-align: left; border-right: 1px solid #ffffff;">AQA 8145/1B/C Specification Turning Point</th>
              <th style="padding: 1.5px; border-right: 1px solid #ffffff;">Month / Year</th>
              <th style="padding: 1.5px;">Order</th>
            </tr>
          </thead>
          <tbody>${seqRowsHtml}</tbody>
        </table>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
        <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">TASK B &bull; Cause &rarr; Direct Superpower Consequence Chain</span>
        <span style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 900;">[4 Marks]</span>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1; min-height: 0; gap: 2.5px; margin-bottom: 2px;">${causeRowsHtml}</div>
      ${renderClassicFooter(28)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-29" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border-bottom: 2px solid #000000; padding-bottom: 2px; margin-bottom: 3.5px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 6px; border-radius: 2px;">Exam Workout &bull; AQA Q1 Visual Sources &amp; Q3 Account</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 800; text-transform: uppercase;">16 Marks Total &bull; 20 Minutes</span>
        </div>
        <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 10.0pt; color: #000000; margin: 0; font-weight: 900; line-height: 1.14;">
          Rapid AQA Paper 1B Political Cartoon &amp; Crisis Account Drills
        </h2>
      </div>

      ${renderVisualQ1Drill(WORKOUT_DATA.q1Drill1, 0)}
      ${renderVisualQ1Drill(WORKOUT_DATA.q1Drill2, 1)}

      <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; display: flex; flex-direction: column; background: #ffffff; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; text-transform: uppercase;">Q3 Drill &bull; Write an Account of an International Crisis (10 mins)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.3pt; font-weight: 800; color: #000000; line-height: 1.16; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(WORKOUT_DATA.q3Drill.question))}</div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; border-top: 0.8px dashed #000000; padding-top: 1.5px; margin-bottom: 2px; flex-shrink: 0;">
          <strong>Checklist:</strong> &#9633; Trigger (Mao 1949 &amp; Jun 1950) &nbsp;&bull;&nbsp; &#9633; Escalation (UN Inchon &amp; Chinese Yalu entry) &nbsp;&bull;&nbsp; &#9633; Consequence (38th Parallel truce &amp; NSC-68)
        </div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(29)}
    </div>
  </div>`;
}

function renderColdMiniMockSpread() {
  const mm = MINI_MOCK_DATA;
  const srcAB64 = getBase64Image(mm.sourceA.image);
  return `
  <div class="page page-container verso-page interior-monochrome" id="page-30" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.8px solid #000000; border-radius: 3px; padding: 4px 8px; margin-bottom: 4px; background: #f4f4f5; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.2px solid #000000; padding-bottom: 2px; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.3pt; font-weight: 900; text-transform: uppercase; background: #000000; color: #ffffff; padding: 1px 7px; border-radius: 2px;">Closed-Book Unscaffolded Mini-Mock</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">40 Minutes &bull; Total (pp. 30–31): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 28 + 4 SPaG</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px;">
          <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 9.0pt; font-weight: 900;">${esc(mm.title)}</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.2pt; font-weight: 700; white-space: nowrap;">Answer Q1, Q3 (p. 30) &amp; Q4 (p. 31) without notes.</span>
        </div>
      </div>

      <div style="border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; margin-bottom: 4px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">Q1 &bull; Visual Source Analysis (5 mins &bull; Unscaffolded)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 4</span>
        </div>
        <div style="display: grid; grid-template-columns: 58mm 1fr; gap: 7px; align-items: start;">
          <div style="border: 1.1px solid #000000; padding: 2.5px 4px; background: #f4f4f5;">
            <div style="font-family: 'Inter', sans-serif; font-size: 6.0pt; font-weight: 900; text-transform: uppercase; border-bottom: 0.8px solid #000000; padding-bottom: 1px; margin-bottom: 2px;">${esc(mm.sourceA.label)} &bull; ${esc(mm.sourceA.title)}</div>
            <div style="height: 36mm; background: #ffffff; display: flex; align-items: center; justify-content: center; overflow: hidden;">
              <img src="${srcAB64}" alt="${esc(mm.sourceA.title)}" style="max-width: 100%; max-height: 100%; object-fit: contain; filter: grayscale(100%) contrast(1.12);">
            </div>
            <div style="font-family: 'Inter', sans-serif; font-size: 5.2pt; font-style: italic; line-height: 1.12; margin-top: 1.5px;">${esc(mm.sourceA.provenance)}</div>
          </div>
          <div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.2pt; font-weight: 800; line-height: 1.18; margin-bottom: 2px;">${formatMarksNowrap(esc(mm.q1.stem))}</div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
            <div class="task-line" style="height: 8.5mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>
          </div>
        </div>
      </div>

      <div style="flex: 1; min-height: 0; border: 1.3px solid #000000; border-radius: 3px; padding: 4px 7px; display: flex; flex-direction: column; background: #ffffff; margin-bottom: 2px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; flex-shrink: 0;">
          <strong style="font-family: 'Inter', sans-serif; font-size: 7.2pt; font-weight: 900; text-transform: uppercase;">Q3 &bull; Write an Account of an International Crisis (10 mins &bull; Unscaffolded)</strong>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.0pt; font-weight: 900; border: 1.2px solid #000000; padding: 0.5px 6px; border-radius: 2px; background: #f4f4f5;">Mark: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 8</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.4pt; font-weight: 800; line-height: 1.18; margin-bottom: 2px; flex-shrink: 0;">${formatMarksNowrap(esc(mm.q3.stem))}</div>
        <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;"></div>
      </div>

      ${renderClassicFooter(30)}
    </div>
  </div>

  <div class="page page-container recto-page interior-monochrome" id="page-31" style="padding: 4mm 6mm;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%;">
      <div style="border: 1.5px solid #000000; border-radius: 3px; padding: 4.5px 8px; margin-bottom: 3.5px; background: #ffffff; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; gap: 8px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; text-transform: uppercase;">Q4 &bull; Extended Statement Evaluation Essay (25 mins &bull; Unscaffolded)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 7.1pt; font-weight: 900; border: 1.3px solid #000000; padding: 1px 7px; border-radius: 2px; background: #f4f4f5; white-space: nowrap;">Mark: &nbsp;&nbsp;&nbsp;&nbsp; / 16 &nbsp;+&nbsp; &nbsp;&nbsp;&nbsp; / 4 SPaG</span>
        </div>
        <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 8.9pt; font-weight: 900; color: #000000; line-height: 1.2;">
          <strong>Q4</strong> &nbsp;${formatMarksNowrap(esc(mm.q4.stem))}
        </div>
      </div>

      <div data-auto-lines data-line-height="8.5" style="flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start; margin: 1px 0 3.5px 0;"></div>

      <div style="border: 1.4px solid #000000; border-radius: 3px; padding: 3.5px 8px; background: #f4f4f5; margin-bottom: 2px; flex-shrink: 0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
          <span style="font-family: 'Inter', sans-serif; font-size: 6.8pt; font-weight: 900; text-transform: uppercase;">Post-Mock Green-Pen Feedback &amp; Improvement Target (DIRT)</span>
          <span style="font-family: 'Inter', sans-serif; font-size: 6.3pt; font-weight: 700;">Record total (/32) on Back Cover (Page 32)</span>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Strength (WWW):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 11px;"></div>
        </div>
        <div style="font-family: 'Inter', sans-serif; font-size: 6.6pt; font-weight: 800; display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px;">
          <span style="white-space: nowrap;">Target / Missing Detail to Add (EBI):</span>
          <div style="flex: 1; border-bottom: 1.1px solid #000000; height: 11px;"></div>
        </div>
        <div style="border-bottom: 1.1px solid #000000; height: 6mm;"></div>
      </div>

      ${renderClassicFooter(31)}
    </div>
  </div>`;
}

function renderBackCover(lessons) {
  const hubQr = generateQrSvg(`${HUB_BASE}/?view=lessons&unit=aqa_cold_war`);
  const BACK_SHORT_TITLES = [
    'Yalta, Potsdam (1945), Zones & Atom Bomb',
    'Iron Curtain, Eastern Europe & Tito (1945–48)',
    'Truman Doctrine, Marshall Plan & Cominform',
    'Berlin Blockade, Airlift, Divided Germany & NATO',
    'Mao’s 1949 China Revolution & Korean War',
    'Dien Bien Phu, Geneva & Early Vietnam Role',
    'Arms Race, Warsaw Pact & Space Race to Apollo',
    'Khrushchev’s Thaw, Hungary 1956 & U-2 Crisis',
    'Berlin Refugee Brain Drain & Berlin Wall (1961)',
    'Castro, Bay of Pigs & Cuban Missile Crisis (1962)',
    'Prague Spring (1968) & Brezhnev Doctrine',
    'Soviet Dissidents, Ostpolitik, Détente & SALT I',
  ];

  const rowsHtml = lessons
    .map((l, idx) => {
      const t1Cell = l.task1 ? `${l.task1.codeLabel}: ___/${l.task1.marks}` : 'Full-Page';
      const t2Cell = `${l.task2.codeLabel}: ___/${l.task2.marks}`;
      const shortName = BACK_SHORT_TITLES[idx] || l.subTitle;
      return `
      <tr style="border-bottom: 0.9px solid #cbd5e1; background: #ffffff;">
        <td style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; color: #1e3a5f; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.code}</td>
        <td style="padding: 2px 5px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 700; color: #0f172a; border-right: 1px solid #cbd5e1; white-space: nowrap;">${esc(shortName)}</td>
        <td style="padding: 2px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 700; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${l.pages}</td>
        <td style="padding: 2px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${t1Cell}</td>
        <td style="padding: 2px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-align: center; white-space: nowrap; border-right: 1px solid #cbd5e1;">${t2Cell}</td>
        <td style="padding: 2px 4px; text-align: center; width: 11mm;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
      </tr>`;
    })
    .join('');

  return `
  <div class="page page-container back-cover-page" id="page-32" style="padding: 4.5mm 6.5mm; background: #ffffff;">
    <div class="page-body-full" style="display: flex; flex-direction: column; height: 100%; gap: 4.5px;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: #ffffff; border-radius: 4px; padding: 6px 10px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;">
        <div>
          <div style="font-family: 'Inter', sans-serif; font-size: 7.6pt; font-weight: 800; color: #fcd34d; text-transform: uppercase; letter-spacing: 0.4px;">
            PROGRESS TRACKER &amp; ASSESSMENT RECORD &bull; AQA 8145/1B/C
          </div>
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 13.0pt; font-weight: 900; margin: 1px 0 0 0; color: #ffffff;">
            East and West Cold War, 1945–1972: Course Mastery Log
          </h2>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; background: #ffffff; padding: 2px; border-radius: 3px;">
          <div style="width: 13mm; height: 13mm;">${hubQr}</div>
          <span data-qr-caption style="font-family: 'Inter', sans-serif; font-size: 5.2pt; font-weight: 900; color: #0f172a; text-transform: uppercase;">Revision Hub</span>
        </div>
      </div>

      <div style="border: 1.4px solid #0f172a; border-radius: 4px; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column;">
        <div style="background: #1e3a5f; color: #ffffff; padding: 2.5px 7px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; text-transform: uppercase; display: flex; justify-content: space-between; flex-shrink: 0;">
          <span>All 12 Enquiries + Consolidation Workout &amp; Mini-Mock</span>
          <span>Record Marks &amp; Tick Green-Pen DIRT</span>
        </div>
        <table style="width: 100%; border-collapse: collapse; flex: 1;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.2px solid #0f172a; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-transform: uppercase; color: #0f172a;">
              <th style="padding: 2px 5px; text-align: left; border-right: 1px solid #cbd5e1;">Unit</th>
              <th style="padding: 2px 5px; text-align: left; border-right: 1px solid #cbd5e1;">Enquiry Focus</th>
              <th style="padding: 2px 4px; text-align: center; border-right: 1px solid #cbd5e1;">Pages</th>
              <th style="padding: 2px 4px; text-align: center; border-right: 1px solid #cbd5e1;">Task 1</th>
              <th style="padding: 2px 4px; text-align: center; border-right: 1px solid #cbd5e1;">Task 2</th>
              <th style="padding: 2px 4px; text-align: center;">DIRT</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            <tr style="border-bottom: 0.9px solid #cbd5e1; background: #f8fafc;">
              <td style="padding: 2.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; color: #0f172a; border-right: 1px solid #cbd5e1;">Workout</td>
              <td style="padding: 2.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 800; color: #0f172a; border-right: 1px solid #cbd5e1;">Chronology, Causation &amp; Q1 / Q3 Drills</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 700; text-align: center; border-right: 1px solid #cbd5e1; white-space: nowrap;">pp. 28–29</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-align: center; border-right: 1px solid #cbd5e1; white-space: nowrap;">p.28: ___/14</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; text-align: center; border-right: 1px solid #cbd5e1; white-space: nowrap;">p.29: ___/16</td>
              <td style="padding: 2.5px 4px; text-align: center;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
            <tr style="background: #fef3c7;">
              <td style="padding: 2.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; color: #92400e; border-right: 1px solid #cbd5e1;">Mini-Mock</td>
              <td style="padding: 2.5px 5px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; color: #0f172a; border-right: 1px solid #cbd5e1;">Closed-Book AQA 1B Mini-Mock (Q1+Q3+Q4)</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1; white-space: nowrap;">pp. 30–31</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1; white-space: nowrap;">Q1+Q3: ___/12</td>
              <td style="padding: 2.5px 4px; font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 800; text-align: center; border-right: 1px solid #cbd5e1; white-space: nowrap;">Q4: ___/20</td>
              <td style="padding: 2.5px 4px; text-align: center;"><span style="display: inline-block; width: 9px; height: 9px; border: 1.2px solid #0f172a; border-radius: 1.5px;"></span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style="border: 1.3px solid #1e3a5f; border-radius: 4px; padding: 4.5px 8px; background: #f8fafc; flex-shrink: 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 7.55pt; font-weight: 900; text-transform: uppercase; color: #1e3a5f; margin-bottom: 2px;">
          Exam-Hall Golden Rules &bull; AQA Paper 1B (8145/1B/C &bull; 60 Mins &bull; 44 Marks)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px 8px; font-family: 'Inter', sans-serif; font-size: 7.55pt; color: #0f172a; line-height: 1.18;">
          <div><strong>1. Cartoons (Q1 &amp; Q2):</strong> Never call cartoons “just biased”. Decode symbols and judge sources strictly at their date.</div>
          <div><strong>2. Q2 Utility (12m):</strong> Cover Content + Provenance + Own Knowledge on BOTH B and C, plus a comparative verdict.</div>
          <div><strong>3. Q3 &amp; Q4 (8m / 16+4):</strong> Trace 2–3 escalating phases for Q3; evaluate linked factors in depth + 4/4 SPaG terms for Q4.</div>
          <div><strong>4. Anchor Dates (1945–72):</strong> Aug 45 Hiroshima &bull; Jun 48 Airlift &bull; Oct 49 China &bull; Aug 61 Wall &bull; Oct 62 Cuba &bull; Aug 68 Prague &bull; May 72 SALT I.</div>
        </div>
      </div>

      <div data-department-name="The History Department" style="text-align: center; font-family: 'Inter', sans-serif; font-size: 7.55pt; color: #475569; flex-shrink: 0;">
        <strong style="color: #0f172a;"><span class="school-brand-target">The History Department</span> &bull; The History Revision Hub</strong> (historyrevisionhub.co.uk) &bull; Independent Publisher
      </div>

      ${renderClassicFooter(32)}
    </div>
  </div>`;
}

function buildWorkbookData() {
  const lessons = UNIT_DATA.lessons.map((l, idx) => buildLessonConfig(l, idx));
  return { lessons, centrefold: CENTREFOLD_DATA, workout: WORKOUT_DATA, miniMock: MINI_MOCK_DATA };
}

function buildWorkbookHtml() {
  const { lessons } = buildWorkbookData();
  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Conflict and Tension Between East and West, 1945–1972 (AQA 8145/1B/C) — 32-Page Golden-Template Pupil Workbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  ${GOLDEN_STYLE}
</head>
<body>
`;

  html += renderFrontCover();
  lessons.forEach((cfg) => {
    html += renderLessonSpread(cfg);
  });
  html += renderCentrefoldCanvas();
  html += renderWorkoutSpread();
  html += renderColdMiniMockSpread();
  html += renderBackCover(lessons);

  html += `
  <script>
    function autoFillWritingLines() {
      document.querySelectorAll('[data-auto-lines]').forEach(function (el) {
        el.innerHTML = '';
        var availablePx = el.clientHeight;
        var lineHMm = parseFloat(el.dataset.lineHeight || '8.5');
        var lineHPx = lineHMm * (96 / 25.4);
        var count = Math.max(1, Math.floor(availablePx / lineHPx));
        el.innerHTML = Array(count)
          .fill('<div class="task-line" style="height: ' + lineHMm + 'mm; flex: none; border-bottom: 1.1px solid #000000; box-sizing: border-box;"></div>')
          .join('');
      });
    }
    window.addEventListener('DOMContentLoaded', autoFillWritingLines);
    if (document.readyState !== 'loading') autoFillWritingLines();
  </script>
</body>
</html>`;

  return html;
}

async function compileWorkbook() {
  console.log('======================================================================');
  console.log('📘 COMPILING 32-PAGE GOLDEN-TEMPLATE PUPIL WORKBOOK (AQA 8145/1B/C)');
  console.log('======================================================================\n');

  const html = buildWorkbookHtml();
  const pubHtml = path.join(ROOT, 'public', 'units', 'aqa_cold_war', 'pupil_workbook.html');
  const srcHtml = path.join(ROOT, 'units', 'aqa_cold_war', 'pupil_workbook.html');
  const pdfPath = path.join(ROOT, 'public', 'pdfs', 'aqa_cold_war_pupil_workbook.pdf');

  fs.mkdirSync(path.dirname(pubHtml), { recursive: true });
  fs.mkdirSync(path.dirname(srcHtml), { recursive: true });
  fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
  fs.mkdirSync(SCRATCH_PREVIEWS, { recursive: true });

  fs.writeFileSync(pubHtml, html, 'utf8');
  fs.writeFileSync(srcHtml, html, 'utf8');

  const checkOverflowsScript = path.join(ROOT, 'scripts', 'check_overflows.cjs');
  execSync(`node "${checkOverflowsScript}" "${pubHtml}" --strict`, { stdio: 'inherit' });

  const chromePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : undefined);

  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: chromePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.goto('file:///' + pubHtml.replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluateHandle('document.fonts.ready');
    await page.evaluate(() => {
      if (typeof window.autoFillWritingLines === 'function') window.autoFillWritingLines();
    });

    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      timeout: 120000,
    });

    await page.setViewport({ width: 1122, height: 1587, deviceScaleFactor: 2 });
    for (const pNum of [1, 2, 3, 5, 11, 21, 26, 29, 30, 31, 32]) {
      const el = await page.$('#page-' + pNum);
      if (el) {
        await el.screenshot({
          path: path.join(SCRATCH_PREVIEWS, `aqa_cold_war_wb_p${String(pNum).padStart(2, '0')}.png`),
        });
      }
    }
    await page.close();
  } finally {
    await browser.close();
  }

  const parsed = await pdfParse(fs.readFileSync(pdfPath));
  if (parsed.numpages !== TOTAL_PAGES) {
    throw new Error(`❌ Skia Spillover on Pupil Workbook: got ${parsed.numpages} pages (expected ${TOTAL_PAGES})!`);
  }
  const mb = (fs.statSync(pdfPath).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Compiled & Verified 32-Page Golden-Template Pupil Workbook (${parsed.numpages}/32p, ${mb} MB, 0px overflow) -> ${pdfPath}`);
}

module.exports = {
  buildWorkbookData,
  buildWorkbookHtml,
  compileWorkbook,
};

if (require.main === module) {
  compileWorkbook().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
