/**
 * scripts/build_us_civil_rights_cinema.cjs
 *
 * Compiles 7 x 10-beat Cinema Quick Stories -> data/quick_story_cinema/us_civil_rights.json
 * Matching `medieval_world_connected.json` Cinema Quick Story schema 1-to-1:
 *  - `lessons[]` array with `lessonId`, `num` ("01".."07"), `shortTitle`, `takeaway`, `cover`, `graphics` (6 Caviglioli cards), `beats` (10 beats, alternating female/male historian, zero portraits), `quickCheck` (`[{ q, opts, ans, fb }]`).
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const unit = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'us_civil_rights.json'), 'utf8'));

const IMGS = {
  // E1
  cinema: '/images/upgraded/gcse-p3/usa_l01_banner_jim_crow_cinema_belzoni_ms.jpg',
  water: '/images/usa/kt1/usa_l01_b1_colored_water_cooler_oklahoma_1939.jpg',
  sign: '/units/usa/assets/sources/colored-waiting-room-sign.jpg',
  brown2: '/images/usa/kt1/usa_l02_b1_brown_ii_deliberate_speed_nara.jpg',
  till: '/images/usa/kt1/usa_l04_b1_mamie_till_funeral_burr_oak_1955.jpg',
  naacp: '/images/usa/kt1/usa_l01_b3_naacp_leaders_poster_1956.jpg',
  // E2
  high: '/images/usa/kt1/usa_l02_banner_central_high_little_rock_loc.jpg',
  trial: '/images/usa/kt1/usa_l03_b0_rosa_parks_ed_nixon_trial_1955.jpg',
  flyer: '/images/upgraded/gcse-p3/usa_l03_s1_mia_boycott_flyer_1956.jpg',
  busPlan: '/images/usa/kt1/usa_l03_rosa_parks_bus_diagram_nara_1955.jpg',
  court: '/images/usa/kt1/usa_l03_b3_mlk_coretta_montgomery_court_1956.jpg',
  newport: '/images/usa/kt1/usa_l02_b2_eisenhower_faubus_newport_1957.jpg',
  troops: '/images/usa/kt1/usa_l02_101st_airborne_little_rock_1957.jpg',
  // E3
  facade: '/images/upgraded/gcse-p3/usa_l05_banner_woolworth_greensboro_facade.jpg',
  four: '/units/usa/assets/sources/greensboro_four_1960.jpg',
  durham: '/images/usa/kt2/usa_l2_1_s0_durham_woolworth_sitin_1960.jpg',
  anniston: '/units/usa/assets/sources/freedom_riders_anniston_nps_1961.jpg',
  // E4
  leaders: '/images/usa_march_on_washington_leaders.jpg',
  dogs: '/units/usa/assets/sources/birmingham-protests-dogs-1963.jpg',
  crowd: '/units/usa/assets/sources/march-on-washington-crowd.jpg',
  waving: '/units/usa/assets/sources/mlk-waving-washington-1963.jpg',
  lbj64: '/units/usa/assets/sources/lbj-mlk-signing-1964.jpg',
  // E5
  frontline: '/images/usa/kt2/usa_l2_2_b3_selma_march_frontline_1965.jpg',
  vep: '/images/usa/kt2/usa_l2_2_b4_voter_education_project_loc.jpg',
  troopers: '/images/usa/kt2/usa_l2_2_s3_bloody_sunday_troopers_doj_1965.jpg',
  lbj65: '/units/usa/assets/sources/lbj-signing-voting-rights-1965.jpg',
  tax: '/images/us_civil_rights/uscr_l5_s5_alice_irby_poll_tax_receipt_1966.jpg',
  // E6
  capitol: '/images/upgraded/gcse-p3/usa_l07_banner_mlk_malcolm_x_capitol_1964.jpg',
  paper: '/units/usa/assets/sources/malcolm-x-newspaper.jpg',
  housing: '/images/usa/kt2/usa_l2_4_b1_chicago_west_side_housing_nara.jpg',
  watts: '/images/usa/kt2/usa_l2_4_s0_watts_avalon_blvd_fire_1965.jpg',
  detroit: '/images/usa/kt2/usa_l2_4_b2_detroit_free_press_paratroopers_1967.jpg',
  meredith: '/images/usa/kt2/usa_l2_3_b1_meredith_march_against_fear_1966.jpg',
  panthers: '/images/usa/kt2/usa_l2_3_b2_huey_newton_black_panthers.jpg',
  memphis: '/images/usa/kt2/usa_l2_4_b4_mlk_memphis_sanitation_march_1968.jpg',
  // E7
  march: '/images/post_war_britain/bristol_bus_boycott_student_march_1963.jpg',
  bristolBus: '/images/post_war_britain/pwb_l4_b1_bristol_omnibus_bus_1257.jpg',
  plaque: '/images/post_war_britain/bristol_bus_boycott_plaque.jpg',
  olympics: '/images/usa/kt2/usa_l2_3_olympics_victory_salute_plaque_cc0.jpg',
};

function makeBeat(idx, label, voiceKey, imgKey, caption, sourceTag, sourceMeta, graphicIdx, scale, ox, oy, text, pull = false) {
  return {
    id: `b${idx}`,
    label: `${idx + 1}. ${label}`,
    speaker: voiceKey === 'male_historian' ? 'Historian' : 'Close Eye',
    voiceKey,
    style: voiceKey === 'male_historian' ? 'broadcaster' : 'forensic',
    image: IMGS[imgKey],
    caption,
    sourceTag,
    sourceMeta,
    graphicIdx,
    scale,
    originX: ox,
    originY: oy,
    isPullBack: pull,
    pauseBeforeSec: idx === 0 ? 0.35 : 0.30,
    pauseAfterSec: idx === 9 ? 1.80 : 0.25,
    text,
  };
}

function makeGraphics(lesson) {
  const blocks = lesson.narrative_blocks || [];
  const cards = (lesson.visual_story_sheet && lesson.visual_story_sheet.cards) || [];
  return blocks.slice(0, 5).map((b, i) => ({
    type: 'hero_bullets',
    badge: `Stage ${i + 1}`,
    date: (cards[i] && cards[i].date) || lesson.dates,
    kicker: String(b.title || `Stage ${i + 1}`).toUpperCase().slice(0, 46),
    num: (cards[i] && cards[i].stat) || `Stage ${i + 1}`,
    sub: (lesson.workbook_stages[i] && lesson.workbook_stages[i].questionHeading) || lesson.enquiry,
    tone: i % 2 === 0 ? 'blue' : 'gold',
    bullets: (lesson.causal_domino_spine?.stages?.[i]
      ? [
          lesson.causal_domino_spine.stages[i].actor,
          lesson.causal_domino_spine.stages[i].trigger,
        ]
      : [b.title]),
  })).concat([
    {
      type: 'hero_bullets',
      badge: 'Verdict',
      date: lesson.dates,
      kicker: 'ENQUIRY TAKEAWAY',
      num: `Enquiry ${lesson.num}`,
      sub: lesson.visual_story_sheet?.takeaway || lesson.prologue,
      tone: 'red',
      bullets: (lesson.visual_story_sheet?.bridges || []).slice(0, 2),
    },
  ]);
}

const STORY_DEFS = [
  {
    lessonId: 'l1_jim_crow_brown_till',
    hookSub: 'Step inside segregated Southern towns in 1954 to uncover why Supreme Court wins clashed with Emmett Till’s brutal murder in Mississippi.',
    coverImgKey: 'cinema',
    coverProv: 'Segregated cinema stairs in Belzoni, Mississippi (FSA / Library of Congress, Public Domain).',
    beats: [
      makeBeat(0, 'Belzoni, Mississippi (1954)', 'female_historian', 'cinema', 'Segregated cinema entrance in Belzoni, Mississippi.', 'JIM CROW SOUTH · 1954', '17 states separated public life', 0, 1.0, 50, 44,
        'Enquiry 1 opens in 1954 across seventeen Southern states. Why was segregation so hard to break, and why did 1954 to 1955 spark mass anger?'),
      makeBeat(1, 'Oklahoma Water Cooler', 'male_historian', 'water', 'Russell Lee photograph of a segregated terminal water cooler (1939).', 'CLOSE EYE · SEPARATE BUT UNEQUAL', 'Worn schools vs fair cash', 0, 1.35, 62, 55,
        'White lawmakers called separate facilities equal. In reality, Black schools received worn textbooks, fewer buses, and weak funding while signs marked daily life.'),
      makeBeat(2, 'Loss of the Vote', 'female_historian', 'sign', 'Permanent COLORED WAITING ROOM railway sign.', 'NO BALLOT, NO JURIES', 'Literacy tests & poll taxes', 0, 1.25, 50, 45,
        'Behind daily separation stood total loss of voting rights. Rigged reading tests and cash poll taxes barred Black adults from ballots, juries, and sheriff elections.'),
      makeBeat(3, 'Thurgood Marshall Wins Brown', 'male_historian', 'brown2', 'Original US Supreme Court decree in Brown II (May 1955).', '17 MAY 1954 · BROWN v. BOARD', 'Unanimous 9–0 Supreme Court ban', 1, 1.15, 50, 48,
        'NAACP lawyer Thurgood Marshall fought for nine-year-old Linda Brown of Topeka. On 17 May 1954, Chief Justice Earl Warren ruled separate schools were never equal.'),
      makeBeat(4, 'The "Deliberate Speed" Delay', 'female_historian', 'brown2', 'Brown II order signed E.W. by Chief Justice Warren.', 'BROWN II · MAY 1955', 'Zero deadline let states stall', 1, 1.5, 48, 60,
        'Families hoped mixed classrooms would open that autumn. Instead, Brown II set no firm closing date—telling judges to act with all deliberate speed while governors stalled.'),
      makeBeat(5, 'Councils & Southern Manifesto', 'male_historian', 'naacp', 'NAACP 1956 protest poster against Southern terror.', 'BACKLASH · 1954–1956', '101 politicians signed Manifesto', 2, 1.18, 50, 42,
        'White Citizens Councils sacked Black workers and blocked loans, while Klan bombs hit churches. In 1956, 101 politicians signed the Southern Manifesto while Eisenhower stayed quiet.'),
      makeBeat(6, 'Emmett Till in Mississippi', 'female_historian', 'till', 'Mamie Till-Mobley grieving beside family at Emmett Till’s funeral (Sept 1955).', 'AUGUST 1955 · SUMNER TRIAL', 'Chicago boy visiting relatives', 3, 1.15, 50, 42,
        'In August 1955, fourteen-year-old Emmett Till left Chicago to visit Mississippi. Two white men, Roy Bryant and J. W. Milam, kidnapped the boy at night and killed him.'),
      makeBeat(7, 'Mamie Till’s Open Casket', 'male_historian', 'till', 'Over 50,000 mourners filed past Emmett Till’s casket in Chicago.', 'OPEN CASKET · WORLD WITNESS', 'Jet magazine printed the truth', 3, 1.38, 48, 38,
        'His mother Mamie Till-Mobley refused to hide his battered face. Crowds filed past his open casket in Chicago, and Jet magazine printed photographs worldwide.'),
      makeBeat(8, 'Sixty-Seven Minutes', 'female_historian', 'naacp', 'NAACP poster naming Emmett Till among four 1955 murder victims.', 'SUMNER COURT · 67 MINUTES', 'Mose Wright pointed at killers', 3, 1.45, 52, 54,
        'Great-uncle Mose Wright pointed directly at both killers in court. Even so, an all-white Mississippi jury freed Roy Bryant and J. W. Milam in sixty-seven minutes.'),
      makeBeat(9, 'Why Courts Were Not Enough', 'male_historian', 'cinema', 'Ten weeks after Till’s trial, Montgomery riders began their boycott.', 'TURNING POINT · LATE 1955', 'Ordinary citizens prepare to march', 5, 1.0, 50, 50,
        'Courts had failed to shield a child from local juries and police. Young Americans vowed never to bow quietly—and ten weeks later Montgomery riders acted.', true),
    ],
  },
  {
    lessonId: 'l2_montgomery_little_rock',
    hookSub: 'Discover how Jo Ann Robinson’s 52,000 flyers, 381 days of empty buses, and nine Arkansas teenagers pushed a hesitant president to intervene.',
    coverImgKey: 'high',
    coverProv: 'Central High School in Little Rock, Arkansas (Library of Congress, Public Domain).',
    beats: [
      makeBeat(0, 'Montgomery & Arkansas (1955–57)', 'male_historian', 'high', 'Little Rock Central High School building.', 'ENQUIRY 2 · 1955–1957', 'Two turning points in two states', 0, 1.0, 50, 45,
        'Enquiry 2 asks how a city bus boycott in Montgomery and nine teenagers in Arkansas forced Washington leaders to step in.'),
      makeBeat(1, 'Rosa Parks on Bus 2857', 'female_historian', 'busPlan', 'Federal court diagram Exhibit A showing Rosa Parks in Row 5.', '1 DECEMBER 1955 · ROW 5', 'Trained NAACP branch secretary', 0, 1.4, 52, 46,
        'On 1 December 1955, seamstress Rosa Parks kept her seat in Bus 2857’s middle section. She was no accidental rebel, but a trained NAACP branch worker.'),
      makeBeat(2, '52,000 Flyers Overnight', 'male_historian', 'flyer', 'MIA boycott pamphlet distributed across Montgomery.', 'WOMEN’S POLITICAL COUNCIL', 'Jo Ann Robinson acted overnight', 0, 1.2, 50, 44,
        'Behind the scenes, Black women had prepared for months. That night, Jo Ann Robinson and college teachers printed 52,000 leaflets urging riders off buses on Monday.'),
      makeBeat(3, '300 Carpool Cars for 381 Days', 'female_historian', 'trial', 'Rosa Parks and E. D. Nixon arriving at Montgomery court (1955).', 'MIA & CARPOOL SYSTEM', '90% of Black riders walked', 1, 1.2, 48, 44,
        'Ninety per cent of Black commuters stayed off buses, starving the bus firm of cash. Young pastor Martin Luther King Jr. spoke for the MIA while churches ran 300 carpool cars.'),
      makeBeat(4, 'Browder v. Gayle Breaks Buses', 'male_historian', 'court', 'Dr King and Coretta Scott King outside court in Montgomery (1956).', 'DEC 1956 · BROWDER v. GAYLE', '381-day stamina defeated arrests', 1, 1.18, 52, 40,
        'White attackers bombed King’s porch and arrested eighty-nine boycott leaders. Even so, walkers held out for 381 days until Browder v. Gayle opened mixed buses on 21 December 1956.'),
      makeBeat(5, 'Governor Faubus Bars Nine Teens', 'female_historian', 'high', 'Central High School in Little Rock, Arkansas.', 'SEPTEMBER 1957 · LITTLE ROCK NINE', 'National Guard surrounded gates', 2, 1.22, 50, 46,
        'In September 1957, nine Black teens enrolled at Central High in Little Rock. Seeking white votes, Governor Orval Faubus deployed Arkansas National Guardsmen to bar them.'),
      makeBeat(6, 'Elizabeth Eckford & Global TV', 'male_historian', 'newport', 'President Eisenhower meeting Governor Faubus during the stalemate.', '4 SEPTEMBER 1957 · COLD WAR SHAME', 'Mob screamed at 15-year-old', 2, 1.18, 50, 44,
        'Fifteen-year-old Elizabeth Eckford missed a phone warning and walked calmly past bayonets and screaming crowds alone—handing Soviet newspapers an easy taunt worldwide.'),
      makeBeat(7, 'Eisenhower Sends 101st Airborne', 'female_historian', 'troops', 'US paratroopers flanking Little Rock teenagers outside Central High.', '25 SEPT 1957 · 1,000 PARATROOPERS', 'Federal command protected courts', 3, 1.15, 48, 48,
        'When mobs beat Black journalists on 23 September, President Eisenhower sent 1,000 soldiers of the 101st Airborne to guard the Little Rock Nine through school doors.'),
      makeBeat(8, 'Ernest Green & The Lost Year', 'male_historian', 'troops', 'Escorted entry along Little Rock Central High steps.', 'MAY 1958 · HARSH ENDURANCE', 'City closed schools for one year', 4, 1.35, 50, 44,
        'Inside school, white teens kicked and bullied the nine pupils daily. Ernest Green became Central High’s first Black graduate in May 1958 before Faubus closed every school for a year.'),
      makeBeat(9, 'Boycotts Plus Television Cameras', 'female_historian', 'court', 'Twin levers of economic pressure and public shame forced Washington to act.', 'TURNING POINT · TWO LEVERS', 'Economic pain + Cold War prestige', 5, 1.0, 50, 50,
        'Montgomery hit white bus profits directly, while Little Rock’s cameras shamed the White House globally—proving presidents moved fastest when local action forced a crisis.', true),
    ],
  },
  {
    lessonId: 'l3_sit_ins_freedom_rides',
    hookSub: 'Follow four freshmen at a Greensboro lunch counter as student sit-ins, Ella Baker’s SNCC, and Alabama Freedom Rides force a 1961 federal ban.',
    coverImgKey: 'facade',
    coverProv: 'Historic F. W. Woolworth Co. facade in Greensboro, North Carolina (Public Domain).',
    beats: [
      makeBeat(0, 'Student Direct Action (1960–61)', 'female_historian', 'facade', 'F. W. Woolworth store in Greensboro, North Carolina.', 'ENQUIRY 3 · 1960–1961', 'Students took charge of the pace', 0, 1.0, 50, 48,
        'Enquiry 3 traces how college students in 1960 and 1961 moved civil rights out of slow courts into restaurants and interstate buses.'),
      makeBeat(1, 'The Greensboro Four Sit Down', 'male_historian', 'four', 'Four A&T freshmen leaving Woolworth’s after their February 1960 sit-in.', '1 FEBRUARY 1960 · WOOLWORTH’S', 'Neatly dressed in suits & ties', 0, 1.2, 50, 44,
        'On 1 February 1960, four Black college freshmen sat politely at Woolworth’s whites-only counter in Greensboro and stayed calmly until closing time.'),
      makeBeat(2, 'Fifty Cities in Two Months', 'female_historian', 'durham', 'Students seated calmly reading books at Durham Woolworth’s, Feb 1960.', 'SPRING 1960 · 50,000 MARCHERS', 'Polite calm defeated white abuse', 0, 1.28, 48, 48,
        'Sit-ins raced across fifty-five Southern cities as fifty thousand young people joined. Smart dress and calm study exposed white cruelty without hitting back.'),
      makeBeat(3, 'Diane Nash Breaks Nashville', 'male_historian', 'durham', 'Strict non-violent rules held even when abused at counters.', 'NASHVILLE · MAY 1960 VICTORY', 'Downtown stores served Black diners', 0, 1.4, 72, 55,
        'In Nashville, leader Diane Nash trained volunteers never to strike back or curse. Facing boycotts and press pressure, downtown lunch counters opened in May 1960.'),
      makeBeat(4, 'Ella Baker Founds SNCC', 'female_historian', 'four', 'Students gathered at Shaw University in Raleigh at Easter 1960.', 'EASTER 1960 · SHAW UNIVERSITY', 'Group rule over one leader', 1, 1.22, 48, 45,
        'Veteran organiser Ella Baker gathered two hundred student leaders in Raleigh. She urged them to build SNCC independently rather than obeying older pastors.'),
      makeBeat(5, 'CORE Sends Freedom Riders', 'male_historian', 'anniston', 'CORE Greyhound bus burning outside Anniston, Alabama (14 May 1961).', 'MAY 1961 · INTERSTATE BUSES', 'Testing ignored court rulings', 2, 1.15, 50, 46,
        'Southern states ignored Supreme Court orders banning bus depot separation. In May 1961, CORE leader James Farmer sent thirteen Black and white Freedom Riders south from Washington.'),
      makeBeat(6, 'Firebomb in Anniston', 'female_historian', 'anniston', 'Thick smoke pouring from the firebombed Greyhound bus, Mother’s Day 1961.', '14 MAY 1961 · KLAN MOB', 'Birmingham police stood aside', 2, 1.4, 48, 52,
        'Outside Anniston on Mother’s Day, Klansmen slashed tyres and threw a firebomb inside. As passengers stumbled out choking, mobs beat them while Birmingham police stepped back.'),
      makeBeat(7, 'Diane Nash Keeps Buses Rolling', 'male_historian', 'facade', 'Nashville SNCC students stepped straight onto Southern buses.', 'REINFORCEMENTS FROM NASHVILLE', 'Never let violence win', 3, 1.25, 50, 46,
        'Pro-ban politicians thought firebombs would halt the rides. Diane Nash refused to let mob terror destroy non-violence, sending fresh SNCC riders straight into Alabama.'),
      makeBeat(8, 'Jail, No Bail at Parchman Farm', 'female_historian', 'durham', 'Over 300 activists crowded Mississippi prison cells.', 'SUMMER 1961 · JACKSON, MS', 'Global summit pressure on Kennedy', 3, 1.32, 45, 45,
        'Fearing Cold War shame before a Vienna summit, Robert Kennedy pushed Alabama for guards. Yet Mississippi jailed over three hundred riders choosing Jail, No Bail at Parchman Farm.'),
      makeBeat(9, 'Strict ICC Ban Takes Effect', 'male_historian', 'facade', 'From 1 November 1961, interstate terminals tore down signs.', 'SEPTEMBER 1961 · ICC RULING', 'Youth action set Birmingham’s blueprint', 5, 1.0, 50, 50,
        'Pushed by Robert Kennedy, federal regulators forced every bus and rail depot to strip White and Colored signs by 1 November—proving student direct action worked fast.', true),
    ],
  },
  {
    lessonId: 'l4_birmingham_march_washington',
    hookSub: 'Witness how Project C, Birmingham schoolchildren, 250,000 Washington marchers, and grief forged the landmark 1964 Civil Rights Act.',
    coverImgKey: 'leaders',
    coverProv: 'Civil rights leaders linking arms during the March on Washington, 28 August 1963 (NARA, Public Domain).',
    beats: [
      makeBeat(0, 'Birmingham & Washington (1963)', 'male_historian', 'leaders', 'March on Washington leaders walking together in August 1963.', 'ENQUIRY 4 · 1963', 'Year of crisis & turning point', 0, 1.0, 50, 44,
        'Enquiry 4 investigates how schoolchildren in Birmingham, television cameras, and 250,000 Washington marchers forced a federal Civil Rights Act.'),
      makeBeat(1, 'Bombingham & Bull Connor', 'female_historian', 'dogs', 'Kelly Ingram Park clash between officers and protesters in May 1963.', 'APRIL 1963 · PROJECT C', '18 bombings in 6 years', 0, 1.2, 46, 46,
        'Nicknamed Bombingham after eighteen bombings, Birmingham became Project C’s target. Local pastor Fred Shuttlesworth and Martin Luther King Jr. tested brutal police chief Bull Connor.'),
      makeBeat(2, 'Letter From Birmingham Jail', 'male_historian', 'leaders', 'King wrote his famous reply on newspaper scraps from jail.', '16 APRIL 1963 · WAIT MEANS NEVER', 'Answered moderate white clergy', 0, 1.25, 52, 44,
        'Locked in jail on Good Friday, King answered eight local white priests begging protesters to wait. Justice too long delayed is justice denied, King warned.'),
      makeBeat(3, 'The Children’s Crusade', 'female_historian', 'dogs', 'Over a thousand Black pupils marched peacefully from Sixteenth Street church.', '2 MAY 1963 · JAMES BEVEL', 'Parents feared job sackings', 1, 1.32, 34, 42,
        'Adult marches slowed because parents feared losing jobs. SCLC leader James Bevel trained over a thousand schoolchildren to step cleanly out of church on 2 May.'),
      makeBeat(4, 'Police Dogs & Fire Hoses', 'male_historian', 'dogs', 'Front-page photograph of a police dog lunging at a teenager (3 May 1963).', '3 MAY 1963 · GLOBAL SHOCK', 'Shops integrated on 10 May', 1, 1.45, 52, 58,
        'Bull Connor turned German Shepherds and blast-strength water hoses on unarmed children. Front-page photographs sickened President Kennedy, forcing city stores to mix counters on 10 May.'),
      makeBeat(5, 'Kennedy Backs a Civil Rights Bill', 'female_historian', 'waving', 'President Kennedy spoke live on 11 June 1963.', '11–12 JUNE 1963 · MEDGAR EVERS', 'Moral issue vs sniper hate', 2, 1.2, 50, 42,
        'On 11 June 1963, federal troops cleared Governor George Wallace from a college doorway and Kennedy promised a sweeping bill—hours before gunmen shot NAACP leader Medgar Evers dead.'),
      makeBeat(6, 'Quarter Million on the Mall', 'male_historian', 'crowd', 'Over 250,000 marchers filling the National Mall toward the Lincoln Memorial.', '28 AUG 1963 · JOBS AND FREEDOM', 'Randolph & Rustin united 6 groups', 3, 1.15, 50, 46,
        'Union pioneer A. Philip Randolph and Bayard Rustin planned the 28 August March on Washington, gathering 250,000 Black and white marchers before Abraham Lincoln’s memorial.'),
      makeBeat(7, 'I Have a Dream & Voter Plea', 'female_historian', 'waving', 'Dr King waving before crowds at the Lincoln Memorial, 28 August 1963.', 'LINCOLN MEMORIAL STEPS', 'John Lewis warned bill stayed weak', 3, 1.32, 50, 38,
        'Mahalia Jackson sang gospel hymns while young SNCC chair John Lewis warned voters still lacked protection—before Dr King inspired the world with I Have a Dream.'),
      makeBeat(8, 'Church Bombing & Dallas Tragedy', 'male_historian', 'crowd', 'Four Birmingham girls murdered just eighteen days after Washington.', 'SEPT–NOV 1963 · DEEP GRIEF', 'JFK shot in Dallas, Nov 1963', 4, 1.28, 50, 52,
        'Victory carried terrible grief. Eighteen days later, Klan bombs killed four young girls in Birmingham’s Sixteenth Street church before JFK was shot in Dallas.'),
      makeBeat(9, 'LBJ Signs the 1964 Civil Rights Act', 'female_historian', 'lbj64', 'President Johnson shaking hands with Dr King after signing the 1964 Act.', '2 JULY 1964 · FEDERAL LAW', 'Broke 83-day Senate delay', 5, 1.0, 50, 45,
        'New President Lyndon Johnson broke an eighty-three-day Southern Senate talk-out and signed the Civil Rights Act on 2 July 1964, outlawing public segregation and job bias.', true),
    ],
  },
  {
    lessonId: 'l5_selma_voting_rights',
    hookSub: 'Follow Freedom Summer volunteers and marchers onto Selma’s Edmund Pettus Bridge as Bloody Sunday forces the 1965 Voting Rights Act.',
    coverImgKey: 'frontline',
    coverProv: 'Selma to Montgomery march front line along Highway 80 (March 1965, LOC, Public Domain).',
    beats: [
      makeBeat(0, 'The Ballot Battle (1964–1965)', 'female_historian', 'vep', 'Voter Education Project workers campaigning across the Deep South.', 'ENQUIRY 5 · 1964–1965', 'Why votes proved harder than cafes', 0, 1.0, 50, 46,
        'Enquiry 5 asks why winning the vote proved even harder than passing the 1964 Civil Rights Act—until Selma broke Southern resistance.'),
      makeBeat(1, 'Only 6.7% in Mississippi', 'male_historian', 'vep', 'GO REGISTER TO VOTE poster behind Voter Education Project desk.', '1964 · LITERACY TESTS', 'Clerks fired Black applicants', 0, 1.32, 60, 40,
        'Cafes opened in 1964, yet only 6.7 per cent of Black Mississippians could vote. White clerks set impossible literacy tests and printed applicants’ names so bosses sacked them.'),
      makeBeat(2, 'Freedom Summer Murders', 'female_historian', 'vep', 'Bob Moses led 1,000 northern volunteers to run Freedom Schools.', 'JUNE 1964 · FREEDOM SUMMER', 'Chaney, Goodman & Schwerner killed', 1, 1.25, 42, 48,
        'SNCC leader Bob Moses brought roughly a thousand volunteers south for Freedom Summer in June 1964. Days in, Klan police murdered Chaney, Goodman, and Schwerner.'),
      makeBeat(3, 'Fannie Lou Hamer on Live TV', 'male_historian', 'frontline', 'Live TV testimony shamed Democratic Party leaders in August 1964.', 'AUG 1964 · FANNIE LOU HAMER', '37 Black churches burned', 1, 1.22, 50, 44,
        'Thirty-seven churches burned that summer, yet sharecropper Fannie Lou Hamer went on national television to describe jail beatings for seeking a vote.'),
      makeBeat(4, 'Selma: Two Per Cent Registered', 'female_historian', 'troopers', 'Sheriff Jim Clark blocked Black voters across Dallas County, Alabama.', 'EARLY 1965 · SELMA CRISIS', 'Jimmie Lee Jackson shot dead', 2, 1.18, 35, 58,
        'In Selma, Alabama, just two per cent held votes. Local activist Amelia Boynton and SNCC called in Dr King after state troopers shot dead young Jimmie Lee Jackson.'),
      makeBeat(5, 'Walking Onto Pettus Bridge', 'male_historian', 'troopers', 'Alabama troopers blocking marchers on Edmund Pettus Bridge (7 Mar 1965).', '7 MARCH 1965 · SIX HUNDRED', 'John Lewis & Hosea Williams led', 2, 1.38, 60, 42,
        'On Sunday 7 March 1965, John Lewis and Hosea Williams led six hundred peaceful marchers up Selma’s Edmund Pettus Bridge toward Montgomery.'),
      makeBeat(6, 'Bloody Sunday Interrupts TV', 'female_historian', 'troopers', 'Troopers in helmets and gas masks formed an armed wall across Highway 80.', 'BLOODY SUNDAY · ABC TV', 'Clubs, whips & tear gas', 2, 1.42, 32, 62,
        'State troopers and horsemen charged with clubs, whips, and tear gas. Television networks cut into Sunday night films, bringing Southern police terror into every home.'),
      makeBeat(7, 'We Shall Overcome on Highway 80', 'male_historian', 'frontline', 'Clergy, children, and 25,000 marchers along Highway 80, March 1965.', '15–25 MAR 1965 · HIGHWAY 80', 'Johnson backed voting law on TV', 3, 1.18, 52, 44,
        'Priests and nuns rushed to Selma even as Klansmen killed James Reeb and Viola Liuzzo. On 15 March, President Johnson promised We Shall Overcome as troops protected 25,000 marchers.'),
      makeBeat(8, '250,000 New Black Voters', 'female_historian', 'lbj65', 'President Johnson signing the Voting Rights Act (6 August 1965).', '6 AUG 1965 · VOTING RIGHTS ACT', 'Banned reading tests immediately', 4, 1.2, 52, 46,
        'Signed on 6 August 1965, the Voting Rights Act banned literacy tests overnight and sent federal registrars straight south, signing on 250,000 Black voters within months.'),
      makeBeat(9, 'Alice Irby’s 1966 Poll Tax Receipt', 'male_historian', 'tax', 'Three-dollar Alabama poll tax receipt dated 29 January 1966.', 'JAN 1966 · UNFINISHED CHANGE', 'Poll taxes banned in 1966', 5, 1.0, 50, 50,
        'Even in 1966, Selma voter Alice Irby paid a poll tax until Supreme Court judges struck it down—and northern poverty stayed unresolved.', true),
    ],
  },
  {
    lessonId: 'l6_malcolm_x_black_power',
    hookSub: 'Examine why Malcolm X, northern urban uprisings, Stokely Carmichael, and the Black Panthers challenged non-violence between 1964 and 1968.',
    coverImgKey: 'capitol',
    coverProv: 'Dr Martin Luther King Jr. and Malcolm X at the US Capitol, 26 March 1964 (Library of Congress, Public Domain).',
    beats: [
      makeBeat(0, 'A Divided Movement After 1965', 'male_historian', 'capitol', 'Dr King and Malcolm X meeting briefly in Congress (26 March 1964).', 'ENQUIRY 6 · 1964–1968', 'North vs Southern focus', 0, 1.0, 50, 44,
        'Enquiry 6 explores why many Black Americans challenged patient non-violence after 1965—even as Southern legal segregation fell.'),
      makeBeat(1, 'Malcolm X Speaks to the North', 'female_historian', 'paper', 'Malcolm X holding newspaper reporting civil rights strife.', 'MALCOLM X · SELF-DEFENCE', 'By any means necessary', 0, 1.25, 48, 42,
        'Having grown up facing white terror in Michigan, former Nation of Islam speaker Malcolm X warned that staying peaceful while churches burned left Black families unsafe.'),
      makeBeat(2, 'Ballot or the Bullet & Mecca', 'male_historian', 'capitol', 'Malcolm X widened his vision in 1964 before his Feb 1965 murder.', 'APRIL 1964 – FEB 1965', 'Black pride & global human rights', 0, 1.38, 52, 46,
        'He urged Black-owned shops, pride in Africa, and self-defence in The Ballot or the Bullet. After visiting Mecca and breaking with old allies, gunmen killed him in February 1965.'),
      makeBeat(3, 'De Facto Northern Segregation', 'female_historian', 'housing', 'Overcrowded West Side Chicago street in the mid-1960s.', 'DE FACTO SEGREGATION', 'Banks, suburbs & harsh policing', 1, 1.2, 50, 48,
        'Outside the South, de facto segregation needed no signs. Banks denied mortgages, suburbs closed doors, and rough policing hit slums—problems 1964 laws left untouched.'),
      makeBeat(4, 'Watts & Detroit Erupt', 'male_historian', 'watts', 'Watts neighbourhood burning in Los Angeles, August 1965.', '1965–1967 · KERNER COMMISSION', '34 dead in Watts; 43 in Detroit', 1, 1.28, 48, 46,
        'Six days after the Voting Rights Act, Watts exploded in Los Angeles. Unrest hit Newark and Detroit in 1967, prompting the Kerner Commission to warn of two unequal societies.'),
      makeBeat(5, 'James Meredith Ambushed', 'female_historian', 'meredith', 'March Against Fear along Mississippi Highway 51 (June 1966).', '6 JUNE 1966 · HIGHWAY 51', 'Shot walking solo for voters', 2, 1.2, 50, 44,
        'Young Southern workers lost patience too. On 6 June 1966, a sniper shot James Meredith—the man who integrated Mississippi’s university—during his solo voting walk.'),
      makeBeat(6, 'Greenwood & "Black Power!"', 'male_historian', 'detroit', 'Troops patrolling Detroit during 1967 urban unrest.', 'STOKELY CARMICHAEL · 1966', 'Arrested 27 times before call', 2, 1.25, 50, 48,
        'Rushing south after Meredith’s shooting, SNCC chairman Stokely Carmichael used his speech in Greenwood to spark chants of Black Power—demanding Black political control and pride.'),
      makeBeat(7, 'Panthers Patrol Oakland Streets', 'female_historian', 'panthers', 'Black Panther leaders Huey Newton and Bobby Seale at press desk.', 'OCTOBER 1966 · OAKLAND', 'Law books & legal unloaded guns', 3, 1.2, 48, 42,
        'In Oakland, California, Huey Newton and Bobby Seale founded the Black Panther Party for Self-Defense, carrying law books and legal unloaded guns to watch police arrests.'),
      makeBeat(8, 'Ten-Point Program & Breakfasts', 'male_historian', 'panthers', 'Panthers ran clinics and Free Breakfast for Children clubs.', 'COMMUNITY SURVIVAL PROGRAMMES', 'Targeted fiercely by FBI', 3, 1.36, 56, 50,
        'Their Ten-Point Program went far beyond weapons—running Free Breakfast for Children clubs and health clinics across cities even as FBI director Hoover targeted them.'),
      makeBeat(9, 'Memphis & Fair Housing Act', 'female_historian', 'memphis', 'Martin Luther King Jr. leading striking Memphis dustmen, March 1968.', '4 APRIL 1968 · MEMPHIS & HOUSING', 'King slain; Fair Housing passed', 5, 1.0, 50, 45,
        'Joining striking Memphis dustmen, King was shot dead on 4 April 1968. Fury across a hundred cities pushed Congress days later to pass the Fair Housing Act, though poverty remained.', true),
    ],
  },
  {
    lessonId: 'l7_global_protest_bristol_mexico',
    hookSub: 'Cross the Atlantic to uncover Claudia Jones’s London carnival, Bristol’s victorious 1963 bus boycott, British Race Laws, and the 1968 Mexico City salute.',
    coverImgKey: 'march',
    coverProv: 'University of Bristol students marching with NO COLOUR BAR placards, May 1963 (Public Domain).',
    beats: [
      makeBeat(0, 'Global Protest (1963–1968)', 'female_historian', 'march', 'Bristol student march backing the 1963 bus boycott.', 'ENQUIRY 7 · TRANSATLANTIC LINKS', 'Copy or two-way exchange?', 0, 1.0, 50, 46,
        'Our final enquiry asks how far US Civil Rights inspired protest beyond America—and how Black and Asian Britons drove change from below.'),
      makeBeat(1, 'Britain’s Unwritten Colour Bar', 'male_historian', 'bristolBus', 'Bristol Omnibus Company bus from the 1960s fleet.', 'POST-WAR BRITAIN · COLOUR BAR', 'Legal Windrush citizenship vs bias', 0, 1.2, 50, 46,
        'Unlike America, post-war Britain had no written Jim Crow laws. Yet an unwritten colour bar hung No Coloureds signs, barred Black workers, and fuelled 1958 Notting Hill mob attacks.'),
      makeBeat(2, 'Claudia Jones & 1959 Carnival', 'female_historian', 'march', 'Early Black British activism linked Caribbean and US experience.', 'CLAUDIA JONES · 1955–1959', 'West Indian Gazette in London', 0, 1.25, 38, 42,
        'Deported from Cold War America in 1955, journalist Claudia Jones built London’s West Indian Gazette and staged Britain’s first indoor Caribbean carnival in 1959 to unite communities.'),
      makeBeat(3, 'Guy Bailey Tests Bristol Buses', 'male_historian', 'bristolBus', 'Bristol Omnibus secretly kept Black and Asian crews off buses.', 'APRIL 1963 · PAUL STEPHENSON', 'Bosses cancelled Bailey’s slot', 1, 1.32, 52, 50,
        'In April 1963, Bristol youth worker Paul Stephenson booked skilled teenager Guy Bailey a bus crew interview—only for bosses to cancel once they heard he was Black.'),
      makeBeat(4, '28 August 1963: Double Victory', 'female_historian', 'plaque', 'Memorial plaque at Bristol Bus Station honouring boycott leaders.', '28 AUG 1963 · BRISTOL & WASHINGTON', 'Inspired by Rosa Parks', 1, 1.18, 50, 44,
        'Inspired openly by Rosa Parks, Stephenson, Roy Hackett, and Owen Henry boycotted buses with Bristol students and MP Tony Benn—winning on 28 August 1963, the day Dr King spoke.'),
      makeBeat(5, 'Sikh Crewman & King in London', 'male_historian', 'capitol', 'Dr King urged Black and Asian Britons to unite in Dec 1964.', '1963–1964 · RAGHBIR SINGH & CARD', 'First non-white Bristol conductor', 2, 1.22, 46, 46,
        'Sikh conductor Raghbir Singh broke Bristol’s crew barrier in September 1963. Stopping in London for his Nobel Prize in late 1964, Dr King sparked campaigners to form CARD.'),
      makeBeat(6, 'Britain’s Race Relations Acts', 'female_historian', 'plaque', 'Bristol triumph and CARD pressure reshaped British Parliament law.', 'WESTMINSTER · 1965 & 1968 ACTS', 'Outlawed venue, job & home bias', 2, 1.38, 52, 48,
        'Backed by Bristol’s victory and CARD’s lobbying, Prime Minister Harold Wilson passed Britain’s 1965 Race Relations Act banning public bias, before 1968 covered jobs and homes.'),
      makeBeat(7, 'Malcolm X in Smethwick', 'male_historian', 'capitol', 'Malcolm X visited Smethwick nine days before his assassination.', 'FEBRUARY 1965 · SMETHWICK', 'Backed Asian & Black Britons', 3, 1.3, 55, 44,
        'Transatlantic exchange flowed both ways. Nine days before his 1965 murder, Malcolm X stood in Smethwick near Birmingham backing Indian and Caribbean workers fighting street racism.'),
      makeBeat(8, 'Mexico City Olympic Salute', 'female_historian', 'olympics', 'Memorial plaque to Tommie Smith and John Carlos, 1968 Olympics.', '16 OCT 1968 · OLYMPIC PODIUM', 'Peter Norman wore rights badge', 3, 1.22, 50, 44,
        'On 16 October 1968 in Mexico City, sprinters Tommie Smith and John Carlos raised black-gloved fists for human rights beside white Australian medallist Peter Norman.'),
      makeBeat(9, 'Two-Way Global Solidarity', 'male_historian', 'march', 'Handmade Bristol placards linking British jobs and Montgomery tactics.', 'VERDICT · TWO-WAY EXCHANGE', 'US methods + anti-colonial roots', 5, 1.0, 50, 50,
        'Rosa Parks and Black Power clearly shaped global headlines, yet Claudia Jones, Indian Workers’ Associations, and Bristol youth led from home-grown anti-colonial roots.', true),
    ],
  },
];

const compiled = STORY_DEFS.map((def) => {
  const lesson = unit.lessons.find((l) => l.id === def.lessonId);
  if (!lesson) throw new Error(`Missing lesson ${def.lessonId}`);
  const qcs = (lesson.quick_quiz || []).slice(0, 3).map((qq) => ({
    q: qq.question || qq.q,
    opts: qq.options,
    ans: Math.max(0, qq.options.indexOf(qq.answer)),
    fb: qq.explanation || '',
  }));
  return {
    lessonId: lesson.id,
    num: String(lesson.num).padStart(2, '0'),
    shortTitle: lesson.short_title,
    takeaway: lesson.visual_story_sheet?.takeaway || lesson.prologue,
    cover: {
      title: lesson.enquiry,
      hookLabel: 'Enquiry Hook',
      hookQuestion: lesson.enquiry,
      hookSub: def.hookSub,
      sourceLabel: 'Key Evidence',
      provenance: def.coverProv,
      image: IMGS[def.coverImgKey],
    },
    graphics: makeGraphics(lesson),
    beats: def.beats,
    quickCheck: qcs,
  };
});

// Assert every graphic asset exists on disk and no portrait asset slipped in
for (const l of compiled) {
  for (const b of l.beats) {
    if (/portrait/i.test(b.image)) throw new Error(`Portrait image in cinema beat: ${b.image}`);
    const full = path.join(ROOT, 'public', b.image.replace(/^\//, ''));
    if (!fs.existsSync(full)) throw new Error(`Missing cinema beat image: ${b.image}`);
  }
}

fs.mkdirSync(path.join(ROOT, 'data', 'quick_story_cinema'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'data', 'quick_story_cinema', 'us_civil_rights.json'),
  JSON.stringify({ unitId: 'us_civil_rights', version: 1, lessons: compiled }, null, 2) + '\n',
  'utf8',
);
console.log(`✅ Built canonical Cinema Quick Stories: ${compiled.length} lessons x 10 beats = ${compiled.reduce((a, b) => a + b.beats.length, 0)} beats.`);
