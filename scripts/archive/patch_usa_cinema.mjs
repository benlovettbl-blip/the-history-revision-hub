import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORYSTEP_REVISION_VOICES } from './studio_voice_registry.mjs';
import { expandBritishDatesForSpeech } from './spoken_date_normalizer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SPEC_PATH = path.join(ROOT, 'data/quick_story_cinema/usa.json');

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const m = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

function measureReadability(text) {
  const clean = String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const sentenceWords = (s) => (s.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []);
  const sents = clean
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => sentenceWords(s).length >= 2);
  let words = 0;
  let syllables = 0;
  let maxSentWords = 0;
  for (const s of sents) {
    const sw = sentenceWords(s);
    words += sw.length;
    if (sw.length > maxSentWords) maxSentWords = sw.length;
    for (const w of sw) syllables += countSyllables(w);
  }
  const avgWps = sents.length ? +(words / sents.length).toFixed(1) : 0;
  const avgSyl = words ? +(syllables / words).toFixed(2) : 0;
  const fkGrade = sents.length && words ? +(0.39 * (words / sents.length) + 11.8 * (syllables / words) - 15.59).toFixed(1) : 0;
  const readingAge = +(fkGrade + 5).toFixed(1);
  return { words, sents: sents.length, avgWps, maxSentWords, avgSyl, fkGrade, readingAge };
}

function applyUsaPhonetics(raw) {
  let t = String(raw || '');

  // Pre-expand multi-day ranges with "to" where span > 1 day so British spoken ordinals read naturally
  t = t
    .replace(/\b2[–-]4\s+August\b/gi, 'the second to the fourth of August')
    .replace(/\b11[–-]17\s+August\b/gi, 'the eleventh to the seventeenth of August')
    .replace(/\b18[–-]29\s+December\b/gi, 'the eighteenth to the twenty-ninth of December');

  const pairs = [
    // Legal & military titles / initials / abbreviations
    [/\bv\.\s+/g, 'versus '],
    [/\bU\.S\.\s*/g, 'U S '],
    [/\bUS\b/g, 'U S'],
    [/\bWashington,?\s*D\.?C\.?(?=\s|,|;|$)/g, 'Washington D C'],
    [/\bWashington,?\s*D\.?C\.?\./g, 'Washington D C.'],
    [/\bA\.\s*Philip\s+Randolph\b/g, 'A Philip Randolph'],
    [/\bE\.\s*D\.\s*Nixon\b/g, 'E D Nixon'],
    [/\bJ\.\s*W\.\s*Milam\b/g, 'J W Milam'],
    [/\bJ\.\s*Edgar\s+Hoover\b/g, 'J Edgar Hoover'],
    [/\bDr\.\s+/g, 'Doctor '],
    [/\bDr\s+/g, 'Doctor '],
    [/\bJr\.?(?=[,\s.]|$)/g, 'Junior'],
    [/\bRev\.\s+/g, 'Reverend '],
    [/\bLt\.\s+/g, 'Lieutenant '],
    [/\bGen\.\s+/g, 'General '],
    [/\bCapt\.\s+/g, 'Captain '],

    // Organisations & acronyms
    [/\bNAACP\b/g, 'N double-A C P'],
    [/\bSNCC\b/g, 'Snick'],
    [/\bSCLC\b/g, 'S C L C'],
    [/\bCORE\b/g, 'Core'],
    [/\bMIA\b/g, 'M I A'],
    [/\bEEOC\b/g, 'E E O C'],
    [/\bCOINTELPRO\b/g, 'Co-in-tel-pro'],
    [/\bARVN\b/g, 'A R V N'],
    [/\bNLF\b/g, 'N L F'],
    [/\bNVA\b/g, 'N V A'],
    [/\bPOWs\b/g, 'P O Ws'],
    [/\bPOW\b/g, 'P O W'],
    [/\bROTC\b/g, 'R O T C'],
    [/\bSDS\b/g, 'S D S'],
    [/\bVVAW\b/g, 'V V A W'],
    [/\bAFL-CIO\b/g, 'A F L C I O'],
    [/\bCIA\b/g, 'C I A'],
    [/\bFBI\b/g, 'F B I'],
    [/\bKKK\b/g, 'K K K'],
    [/\bICC\b/g, 'I C C'],
    [/\bLBJ\b/g, 'L B J'],
    [/\bJFK\b/g, 'J F K'],
    [/\bTV\b/g, 'T V'],
    [/\bCBS\b/g, 'C B S'],
    [/\bUSS\b/g, 'U S S'],
    [/\bB-52s\b/g, 'B fifty-twos'],
    [/\bB-52\b/g, 'B fifty-two'],
    [/\bC-141\b/g, 'C one-forty-one'],
    [/\bUH-1\b/g, 'U H one'],
    [/\bCOLORED\b/g, 'colored'],
    [/\bNIXON\b/g, 'Nixon'],
    [/\bI AM A MAN\b/g, 'I am a man'],

    // Legal/historical terms, names & foreign phrases
    [/\bde jure\b/gi, 'day joor-ay'],
    [/\bde facto\b/gi, 'day fak-toe'],
    [/\bPlessy\b/g, 'Pless-ee'],
    [/\bBrown II\b/g, 'Brown Two'],
    [/\bLinebacker II\b/g, 'Linebacker Two'],
    [/\b(Executive\s+)?Order 9981\b/g, (_, ex) => `${ex || ''}Order ninety-nine eighty-one`],
    [/\bCable 243\b/g, 'Cable two-forty-three'],
    [/\bTank 390\b/g, 'Tank three-ninety'],
    [/\bBus 2857\b/g, 'Bus twenty-eight fifty-seven'],
    [/\bOrval Faubus\b/g, 'Or-vul Faw-bus'],
    [/\bJo Ann Robinson\b/g, 'Joe Ann Robinson'],
    [/\bBayard Rustin\b/g, 'By-erd Rustin'],
    [/\bMarquette\b/g, 'Mar-ket'],
    [/\b17th Parallel\b/g, 'Seventeenth Parallel'],
    [/\b15th Amendment\b/g, 'Fifteenth Amendment'],
    [/\b14th Amendment\b/g, 'Fourteenth Amendment'],
    [/\b101st\b/g, 'Hundred and First'],
    [/\b9th\b/g, 'Ninth'],
    [/\b9–0\b/g, 'nine to zero'],
    [/\b416–0\b/g, 'four hundred and sixteen to zero'],
    [/\b88–2\b/g, 'eighty-eight to two'],
    [/\b1954–75\b/g, 'nineteen fifty-four to seventy-five'],
    [/\b1958–59\b/g, 'nineteen fifty-eight to fifty-nine'],
    [/\b1964–73\b/g, 'nineteen sixty-four to seventy-three'],
    [/\b347 to 504\b/g, 'three hundred and forty-seven to five hundred and four'],

    // Vietnamese names & places
    [/\bNgo Dinh Diem(['’]s)?\b/g, (_, s) => `Ngo Din Dee-em${s || ''}`],
    [/\bDiem(['’]s)?\b/g, (_, s) => `Dee-em${s || ''}`],
    [/\bDien Bien Phu\b/g, 'Dyen Byen Foo'],
    [/\bHo Chi Minh\b/g, 'Ho Chee Min'],
    [/\bVo Nguyen Giap\b/g, 'Vo Nwin Zyap'],
    [/\bGiap(['’]s)?\b/g, (_, s) => `Zyap${s || ''}`],
    [/\bNguyen Van Thieu(['’]s)?\b/g, (_, s) => `Nwin Van Tyoo${s || ''}`],
    [/\bThieu(['’]s)?\b/g, (_, s) => `Tyoo${s || ''}`],
    [/\bVan Tien Dung(['’]s)?\b/g, (_, s) => `Van Tyen Zoong${s || ''}`],
    [/\bLe Duc Tho\b/g, 'Lay Dook Toe'],
    [/\bBan Me Thuot\b/g, 'Bahn May Twot'],
    [/\bDa Nang(['’]s)?\b/g, (_, s) => `Dah Nang${s || ''}`],
    [/\bPleiku\b/g, 'Play-koo'],
    [/\bCu Chi(['’]s)?\b/g, (_, s) => `Koo Chee${s || ''}`],
    [/\bMy Lai(['’]s)?\b/g, (_, s) => `Mee Lie${s || ''}`],
    [/\bHue(['’]s)?\b/g, (_, s) => `Hway${s || ''}`],
    [/\bHaiphong\b/g, 'High-fong'],
  ];

  for (const [re, rep] of pairs) {
    t = t.replace(re, rep);
  }
  return t;
}

const COVER_FIXES = {
  lesson_1_2: {
    hookSub:
      'Press Play to explore federal troops guarding Central High alongside the Warren Court, Massive Resistance, and the 101st Airborne.',
    provenance:
      'Archival press photograph of 101st Airborne paratroopers escorting Little Rock Nine students from an army station wagon at Central High School, Arkansas, September 1957.',
  },
};

const GRAPHIC_FIXES = {
  lesson_1_2: {
    0: {
      top: { num: '101st Airborne', tone: 'blue' },
      bottom: { title: 'Guarding Central High', sub: 'Protected **Little Rock Nine** before world cameras', tone: 'red' },
    },
  },
};

const B5_FIXES = {
  lesson_1_2: {
    image: '/units/usa/assets/sources/eisenhower-little-rock-speech.jpg',
    caption:
      'President Dwight D. Eisenhower addressing Americans on television from the White House over Little Rock, September 1957.',
  },
  lesson_2_3: {
    dropMid: true,
  },
};

const B7_IMAGE_FIXES = {
  lesson_1_1: {
    image: '/images/us_civil_rights/museum_01_green_book_1954.jpg',
    caption:
      'The 1954 Negro Travelers’ Green Book alongside segregation maps, NAACP leaders, and Order 9981 traces America on a knife-edge.',
  },
  lesson_1_2: {
    image: '/units/usa/assets/sources/orval_faubus_little_rock_1957.jpg',
    caption:
      'Governor Orval Faubus backed by Arkansas state troopers, capturing local defiance against Brown II and federal troops.',
    compareImage2Fix: '/images/usa/kt1/usa_l02_b3_101st_paratrooper_time_1957.jpg',
  },
  lesson_1_3: {
    image: '/images/us_civil_rights/museum_02_montgomery_bus_2857_henry_ford.jpg',
    caption:
      'Montgomery City Lines Bus 2857, the police seating chart, and the victory flyer trace the 381-day boycott.',
  },
  lesson_1_4: {
    image: '/units/usa/assets/sources/emmett_till_freedom_trail_marker_ccby4.jpg',
    caption:
      'Emmett Till’s Bryant’s Grocery historical marker, Sumner court testimony, and the 1957 law explain why reform stalled.',
  },
  lesson_2_1: {
    image: '/images/us_civil_rights/museum_03_woolworth_lunch_counter_nmah.jpg',
    caption:
      'The preserved Woolworth’s lunch counter beside Alabama press shock and Ole Miss escorts traces youth direct action.',
  },
  lesson_2_3: {
    image: '/images/usa/kt2/usa_l2_3_black_panther_convention_1970_pd.jpg',
    caption:
      'Black Panther Party 1970 Convention poster, reflecting how Black Power widened protest from Oakland patrols to global TV.',
  },
  lesson_2_4: {
    image: '/images/aqa_america_opportunity/l11_src_d_poor_peoples_campaign_1968.jpg',
    caption:
      'Poor People’s Campaign marchers in Washington alongside Detroit unrest and Memphis strikers reveal the fight for economic justice.',
  },
  lesson_3_1: {
    image: '/images/aqa_conflict_asia/l05_b1_dien_bien_phu_1954.jpg',
    caption:
      'French prisoners at Dien Bien Phu in 1954, Geneva diplomacy, and Cable 243 trace nine years of deepening entanglement.',
  },
  lesson_3_2: {
    image: '/units/usa/assets/sources/marines_landing_beach_danang_1965.jpg',
    caption:
      'US Marines marching inland at Da Nang after the Tonkin Resolution and Rolling Thunder locked America into ground war.',
  },
  lesson_3_3: {
    image: '/images/cold_war/museum/museum_03_ho_chi_minh_sandals.jpg',
    caption:
      'Tyre-rubber sandals of Ho Chi Minh’s fighters beside supply bicycles, defoliant sprays, and burning huts explain guerrilla resilience.',
  },
  lesson_3_4: {
    image: '/images/aqa_conflict_asia/l08_s1_tet_saigon_embassy_1968.jpg',
    caption:
      'US Military Police outside the Saigon Embassy during the 1968 Tet Offensive, which shattered Washington victory claims.',
  },
  lesson_4_1: {
    image: '/images/usa/kt4/usa_kt4_l13_b1_draft_counseling_1967.jpg',
    caption:
      'Anti-draft counselling beside My Lai photos and the Pentagon Papers shows why opposition outgrew college campuses.',
  },
  lesson_4_2: {
    image: '/units/usa/assets/sources/kent-state-protests-1970.jpg',
    caption:
      'Kent State tear-gas protests triggered working-class backlash that helped hand Nixon 49 states in 1972.',
  },
  lesson_4_3: {
    image: '/images/aqa_conflict_asia/l09_s2_nixon_beijing_1972.jpg',
    caption:
      'Nixon meeting Mao Zedong in Beijing (1972) alongside B-52 raids, freed POWs, and the War Powers Act traces America’s break with Vietnam.',
  },
  lesson_4_4: {
    image: '/images/aqa_conflict_asia/l12_banner_vietnam_veterans_memorial.jpg',
    caption:
      'The Vietnam Veterans Memorial Wall honours 58,220 Americans lost as Hanoi’s victory and Washington aid cuts sealed Saigon’s fate.',
  },
};

const BEATS_BY_LESSON = {
  lesson_1_1: [
    'On an Oklahoma platform in 1939, Jim Crow policed even a drink of cold water.',
    'A white sign reading COLORED hung on the stand beside separate restrooms. <short pause> Jim Crow turned basic public life into forced separation.',
    'By 1954, seventeen Southern states and Washington D.C. kept strict de jure segregation under Plessy v. Ferguson. <short pause> That 1896 ruling promised separate but equal care. White officials starved Black schools instead.',
    'Painted signs forced Black riders into back seats, separate clinics, and steep cinema stairs. <short pause> Voting bars kept Black citizens off juries. All-white Southern courts then excused racist crime.',
    'The 15th Amendment gave Black men the vote on paper. <short pause> County officials still used poll taxes and rigged tests to block them. KKK terror brought eviction or death.',
    'Still, Black Americans organised early change. NAACP lawyer Thurgood Marshall used the 14th Amendment to win university cases in 1950. <short pause> CORE also ran sit-ins and 1947 Freedom Rides.',
    'Over one million Black troops served in World War Two behind the Double V Campaign. They fought fascism abroad and racism at home. <short pause> In July 1948, President Truman signed Executive Order 9981 to desegregate US forces.',
    'Three forces put 1954 on a knife-edge: the Green Book’s South, NAACP lawsuits, and Order 9981. <short pause> State laws held firm. Yet courts and veterans had cracked the colour line.',
    'Russell Lee photographed that Oklahoma platform for a federal archive. It showed how deeply Jim Crow ruled daily life. <short pause> One calm photo could not show the poll traps or Klan terror behind it.',
    'Executive Order 9981 covered only military forces. Southern schools, buses, and voting booths stayed shut. <short pause> Even so, NAACP lawyers, churches, and veterans stood ready for 1954.',
  ],
  lesson_1_2: [
    'At Little Rock in September 1957, US paratroopers guarded nine Black teens walking into school.',
    'One Black pupil stepped out of an army car clutching books beside armed guards. <short pause> US law now needed soldiers at bayonet point while television crews watched.',
    'Earlier, NAACP lawyer Thurgood Marshall used the Clark doll tests to prove harm. <short pause> On 17 May 1954, Earl Warren’s court ruled 9–0 in Brown v. Topeka against segregated schools.',
    'Yet Brown II in 1955 gave no firm deadline. It only urged all deliberate speed. <short pause> Senator Harry Byrd led Massive Resistance. Some 101 congressmen signed the Southern Manifesto, keeping mixed schools under two percent.',
    'When nine Black teens tried to enter Central High in September 1957, Governor Orval Faubus blocked them with state troops. <short pause> Talks with Eisenhower failed. Furious white crowds soon mobbed the doors.',
    'Eisenhower privately doubted forced mixing, yet no governor could defy federal judges. <short pause> On 24 September, he took over Arkansas’s Guard. He flew 1,000 troops of the 101st Airborne to guard the nine.',
    'Inside Central High, the nine faced daily abuse. Next year, Faubus shut all four city high schools. <short pause> Around 4,000 pupils missed The Lost Year until Cooper v. Aaron reopened schools in 1959.',
    'Faubus’s troopers, Brown II, and federal paratroopers reveal a fierce power clash. <short pause> Court orders stalled when state police defied them. Live TV chaos finally pushed the President to send troops.',
    'Soldiers ringing Central High turned a local Arkansas dispute into a Cold War scandal. <short pause> Broadcast worldwide, those scenes forced Washington to back Brown v. Topeka with force.',
    'Still, Little Rock showed the clear limits of court wins alone. <short pause> Deep South classrooms stayed shut for years until mass street protest changed the law.',
  ],
  lesson_1_3: [
    'On a Montgomery bus in December 1956, one calm ride ended city bus segregation.',
    'Rosa Parks sat near the front window while a white man sat quietly behind her. <short pause> That short trip sealed the triumph of a 381-day city bus boycott.',
    'It started on 1 December 1955 when Rosa Parks refused driver James Blake’s seat order. <short pause> That night, Jo Ann Robinson and the Women’s Political Council printed 52,000 leaflets calling a boycott.',
    'On 5 December, judges fined Parks ten dollars while 40,000 riders left buses empty. <short pause> Churches formed the MIA under Martin Luther King Jr. Some 5,000 listeners packed Holt Street Baptist Church.',
    'Churches ran 300 cars across forty-eight stops while people walked, cutting bus fares sixty-five percent. <short pause> When bombs hit King’s home on 30 January 1956, he urged angry crowds to stay calm.',
    'Mayor Gayle joined the White Citizens’ Council while police fined carpool drivers and convicted King. <short pause> NAACP lawyers took the fight to federal judges. In November 1956, Browder v. Gayle banned bus segregation.',
    'Court orders took effect on 20 December 1956. Flyers urged riders to sit proudly and calmly. <short pause> King, Ralph Abernathy, and E. D. Nixon rode up front, launching the SCLC in January 1957.',
    'Montgomery Bus 2857, the seat chart, and the flyer explain why unity won. <short pause> Women planned fast, churches kept carpools running, and NAACP lawsuits won lasting legal change.',
    'Rosa Parks posed on that bus with a reporter right after victory arrived. <short pause> Behind one brave seamstress stood 40,000 walkers, drivers, and church donors who stayed firm.',
    'Klan snipers and church blasts forced Montgomery to stop night buses in early 1957. <short pause> Even so, the boycott gave Black America a peaceful plan and made King a national leader.',
  ],
  lesson_1_4: [
    'On Arkansas’s Capitol steps in 1959, white protesters rallied openly against civil rights.',
    'Men and women in neat clothes waved US flags beside signs calling race mixing communism. <short pause> Not night riders alone, respectable citizens cast Jim Crow as patriotic duty.',
    'After Brown, Robert Patterson started the first White Citizens’ Council in Mississippi. <short pause> Soon 60,000 bankers, planters, and officials backed the Southern Manifesto, evicting and sacking Black activists.',
    'Economic pressure ran beside murder. In August 1955, Roy Bryant and J. W. Milam killed fourteen-year-old Emmett Till. <short pause> Mamie Till-Mobley held an open-casket funeral seen by 50,000 mourners and Jet readers.',
    'Inside Sumner court, Till’s uncle Moses Wright risked his life to name both killers. <short pause> An all-white jury freed them in sixty-seven minutes. They later sold a 4,000-dollar Look confession.',
    'Free courts fuelled a violent KKK revival. In Birmingham—called Bombingham—Klansmen set over fifty blasts. <short pause> Bombs hit Fred Shuttlesworth’s home at Christmas 1956 while sheriffs shielded white suspects.',
    'When Eisenhower backed the 1957 Civil Rights Act, Dixiecrat Strom Thurmond spoke for twenty-four hours. <short pause> Lyndon Johnson kept white jury trials to pass it. Black voter rolls rose under three percent.',
    'Emmett Till’s marker, the Sumner verdict, and the 1957 Act show why fifties reform stalled. <short pause> Biased juries, KKK blasts, and Senate vetoes locked voting power in white hands.',
    'Daylight rallies showed how strongly white Southern voters defended segregation in public. <short pause> Neat signs hid the dynamite and court deals that mocked 50,000 Till mourners’ grief.',
    'White resistance stalled school mixing through the 1950s. <short pause> Yet anger over Till’s death and weak laws pushed young Black students into direct action in 1960.',
  ],
  lesson_2_1: [
    'On an Alabama road in May 1961, smoke poured from a firebombed Freedom Rider bus.',
    'Near Anniston, a Klan mob slashed tyres and threw a firebomb through the bus window. <short pause> Choking Black and white riders tumbled onto the grass after barely escaping the flames.',
    'Student protest surged on 1 February 1960, when four Black youths sat at Woolworth’s. <short pause> Over 70,000 joined across fifty-five cities. More than 100 towns desegregated lunch counters.',
    'In April 1960, Ella Baker helped 200 students launch SNCC at Shaw University. <short pause> Next year, CORE chief James Farmer sent thirteen Freedom Riders south under Boynton v. Virginia.',
    'In Birmingham and Montgomery, police vanished while Klan mobs beat riders with iron pipes, hurting John Lewis. <short pause> Embarrassed before his Vienna summit, President John F. Kennedy rushed 600 marshals south.',
    'Led by Diane Nash, over 400 riders refused to quit and packed Jackson’s jails. <short pause> Pressed by Robert Kennedy, the ICC banned Jim Crow terminal signs from November 1961.',
    'In October 1962, Governor Ross Barnett blocked veteran James Meredith from joining Ole Miss. <short pause> When deadly riots broke out, President Kennedy sent federal troops and marshals to protect him.',
    'The Woolworth counter, Alabama news riots, and Meredith’s walk mark a clear turning point. <short pause> Brave young protesters exposed Southern violence and forced reluctant presidents to uphold the law.',
    'That burning Anniston bus showed the blunt truth about early Kennedy policy. <short pause> Washington preferred quiet talks until world cameras turned chaos into a national crisis.',
    'By late 1962, students had integrated counters, buses, and Ole Miss without one new federal law. <short pause> That win led Dr King straight to mass protest in Birmingham next spring.',
  ],
  lesson_2_2: [
    'In Birmingham in May 1963, police dogs and fire hoses shocked millions of TV viewers.',
    'During Project C, police chief Bull Connor turned dogs and water cannons on school children. <short pause> Photos of teenager Walter Gadsden pushed President Kennedy to seek a Civil Rights Bill.',
    'To press Congress, A. Philip Randolph and Bayard Rustin planned the March on Washington on 28 August 1963. <short pause> Before 250,000 peaceful people, Dr King gave his I Have a Dream speech.',
    'After Kennedy’s death, Lyndon Johnson broke a fifty-four-day filibuster to sign the Civil Rights Act on 2 July 1964. <short pause> It banned public segregation and built the EEOC. Freedom Summer showed voting stayed shut.',
    'In Selma, Alabama, white registrars kept Black voters down at two percent. <short pause> On 7 March 1965, John Lewis led 600 marchers onto Pettus Bridge, where troopers beat them.',
    'Shocked by Bloody Sunday, clergy and citizens flooded Alabama to walk to Montgomery. <short pause> On 15 March, President Johnson told Congress on live TV: we shall overcome.',
    'On 6 August 1965, Johnson signed the Voting Rights Act and ended literacy tests. <short pause> Federal staff moved south, pushing Black voter registration past sixty percent in four years.',
    'Washington’s march, Selma’s bridge clash, and the signing room form one clear chain. <short pause> Peaceful courage exposed brutality on evening TV, giving Johnson power to pass both laws.',
    'Birmingham’s street battle achieved what years of quiet lobbying never could. <short pause> Harsh photos stripped away excuses and won the 1964 Civil Rights Act and 1965 Voting Rights Act.',
    'By August 1965, de jure Jim Crow and Southern voting bars had fallen in law. <short pause> Five days later, flames over Watts proved Southern ballots could not cure northern poverty.',
  ],
  lesson_2_3: [
    'In 1963, Malcolm X held up a fiery newspaper blasting civil rights’ slow pace.',
    'Muhammad Speaks warned that freedom could not wait while polite talks dragged on. <short pause> Speaking for northern ghettos left out by Southern wins, he preached Black pride and self-defence.',
    'Joining the Nation of Islam in prison, Malcolm X urged defence by any means necessary. <short pause> After leaving Elijah Muhammad and visiting Mecca in 1964, he softened before his 1965 murder.',
    'In June 1966, a sniper shot James Meredith on his solo March Against Fear in Mississippi. <short pause> Arrested in Greenwood, SNCC leader Stokely Carmichael chanted Black Power, splitting radicals from King.',
    'In October 1966 in Oakland, Huey Newton and Bobby Seale formed the Black Panther Party. <short pause> Carrying law books and legal guns against police abuse, their Ten-Point Plan demanded jobs and homes.',
    'Black Power stunned 400 million TV viewers at the 1968 Mexico City Olympics. <short pause> Tommie Smith and John Carlos stood shoeless in black socks and raised gloved fists before suspension.',
    'In fifty cities, Panthers ran medical clinics and Free Breakfast clubs feeding 20,000 children daily. <short pause> FBI chief J. Edgar Hoover ran COINTELPRO raids, killing Fred Hampton in December 1969.',
    'The 1970 Panther convention poster, King’s talks, and Mexico City show Black Power’s double edge. <short pause> Fierce pride built vital local aid, yet scared white moderates who backed King.',
    'Malcolm X’s 1963 front page explains why anger grew after Southern voting acts passed. <short pause> Desegregating Southern buses did not fix northern slums, joblessness, or harsh city policing.',
    'By 1970, FBI raids and deep splits had weakened both SNCC and the Panthers. <short pause> Still, Black Power put racial pride and economic justice at the centre of US politics.',
  ],
  lesson_2_4: [
    'Five days after the Voting Rights Act, thick smoke rolled over Los Angeles.',
    'Triggered by Marquette Frye’s arrest, the Watts riot burned Avalon Boulevard in August 1965. <short pause> Six days left 34 dead, forty million dollars lost, and 14,000 Guardsmen on city streets.',
    'Targeting northern poverty in 1966, Dr King rented a cramped West Side flat in Chicago. <short pause> Bricks hit him in Marquette Park. Mayor Richard Daley quietly dropped their housing deal.',
    'During 1967’s Long Hot Summer, riots swept over 150 American cities. <short pause> Newark killed 26 and Detroit killed 43. Johnson sent army tanks and paratroopers into Detroit.',
    'In February 1968, the Kerner Report warned America was splitting into two unequal worlds. <short pause> Blaming white racism and slum poverty, it urged billions in aid that Vietnam swallowed.',
    'In spring 1968, King joined Black bin workers in Memphis carrying I AM A MAN signs. <short pause> On 4 April, James Earl Ray shot him dead, sparking riots in over 100 cities.',
    'Seven days later, Congress passed the 1968 Fair Housing Act, while Black mayors grew. <short pause> Yet Resurrection City tents and busing riots proved wide economic gaps still stayed.',
    'Poor People’s marchers, Detroit ruins, and Memphis strikers reveal the movement’s hardest shift. <short pause> Laws smashed Southern Jim Crow, yet deep northern poverty resisted quick federal laws.',
    'Flames over Watts ended the comforting myth that racism stopped at the Mason-Dixon Line. <short pause> Northern cities kept hard de facto gaps in homes, schools, and good jobs.',
    'By 1975, twenty years of struggle ended legal Jim Crow and raised Black votes. <short pause> Yet Vietnam costs, King’s murder, and white backlash left economic justice unfinished.',
  ],
  lesson_3_1: [
    'In 1957, Washington rolled out a red carpet for South Vietnam’s Ngo Dinh Diem.',
    'President Eisenhower greeted Diem with full honours at Washington National Airport. <short pause> US leaders praised Diem as a Cold War ally while his harsh rule lost rural villages.',
    'After France fell at Dien Bien Phu in May 1954, Geneva split Vietnam at the 17th Parallel. <short pause> Fearing Ho Chi Minh would win 1956 elections under Domino Theory, Eisenhower sent aid.',
    'Backed by CIA cash, Diem claimed 98.2 percent in 1955 with 605,000 ballots from 450,000 voters. <short pause> He cancelled 1956 unity polls and gave top posts to family members.',
    'Diem jailed 40,000 critics, ended local votes, and gave rice farms back to rich landlords. <short pause> In December 1960, southern rebels formed the NLF—the Vietcong—supplied down the Trail.',
    'Under Kennedy, US advisers grew from 900 to over 16,000 while Strategic Hamlets upset peasants. <short pause> In 1963, Diem raided Buddhist pagodas, shocking America after a monk’s protest death.',
    'In August 1963, secret Cable 243 signalled US funds would stay if generals ousted Diem. <short pause> On 1–2 November 1963, rebels killed Diem and his brother, starting endless coups.',
    'Dien Bien Phu, Geneva talks, and Cable 243 trace nine years of deepening entrapment. <short pause> Domino fears led America to fund a dictator, then back a coup leaving chaos.',
    'That sunny 1957 airport welcome hid a deep weakness in Washington’s plan. <short pause> Saigon depended totally on US money while losing support across rural rice villages.',
    'Three weeks after Diem died, President Kennedy was shot dead in Dallas. <short pause> Lyndon Johnson inherited over 16,000 US advisers propping up a broken Saigon junta.',
  ],
  lesson_3_2: [
    'On 8 March 1965, US Marines waded onto Da Nang’s beach to begin ground war.',
    'Some 3,500 Marines splashed off landing craft onto Red Beach with rifles and packs. <short pause> Sent nominally to guard Da Nang’s airfield, they soon pushed into jungle patrols.',
    'Trouble peaked in August 1964 after ten coups left the Vietcong holding forty percent of villages. <short pause> On 2 August, torpedo boats hit USS Maddox, and stormy radar later claimed another strike.',
    'Captain John Herrick cabled Washington urging care because freak weather clouded night sonar reports. <short pause> Facing a November election, President Johnson ordered immediate bombing raids anyway.',
    'Johnson called the clash unprovoked, winning the Gulf of Tonkin Resolution on 7 August 1964. <short pause> Passing 416–0 in the House and 88–2 in the Senate gave him a blank cheque.',
    'After Vietcong sappers killed eight Americans at Pleiku in February 1965, Johnson started Rolling Thunder. <short pause> Over three years, jets dropped 864,000 tons of bombs while northern supplies flowed on.',
    'As ARVN units hit desertions, generals said Saigon could not defend US airfields. <short pause> Backed by Westmoreland and McNamara, Johnson built US forces from 184,000 to 536,000 troops by 1968.',
    'Da Nang’s sandy beach, Tonkin’s law, and Rolling Thunder worked like one escalator. <short pause> Sea clashes won vast powers, bombers needed guards, and guards became a huge army.',
    'Villagers met those Marines with flowers, yet that landing transformed America’s war overnight. <short pause> Washington stopped advising Saigon and sent 536,000 soldiers into Asian jungle combat.',
    'Johnson escalated rather than lose a Cold War ally to communism before voters. <short pause> Soon half a million US troops faced fighters picking every ambush time and place.',
  ],
  lesson_3_3: [
    'At Cu Chi in 1967, superpower weapons collided with hidden fighters under red soil.',
    'A US tunnel rat knelt over a dark shaft carrying only a torch and pistol. <short pause> Below US jets stretched 250 kilometres of dug Cu Chi tunnels hiding clinics and guerrillas.',
    'General Vo Nguyen Giap’s fighters wore plain peasant clothes and hugged US lines against bombs. <short pause> Mines and smeared punji traps caused over ten percent of US losses, haunting draftees.',
    'Hanoi sent arms down the Ho Chi Minh Trail through neutral Laos and Cambodia. <short pause> Over 30,000 trail workers with bikes and trucks filled bomb craters overnight to keep moving.',
    'Ranch Hand planes sprayed twenty million gallons of Agent Orange, stripping jungle leaves and crops. <short pause> Napalm burns shocked world news and drove grieving farmers to join the Vietcong.',
    'General Westmoreland used UH-1 Huey choppers to drop troops fast onto jungle hills. <short pause> Once US helicopters flew home, guerrillas quietly slipped back into those hamlets by night.',
    'Angry squads burned thatched huts and rice stores with Zippos on Search and Destroy sweeps. <short pause> Body-count rules led to fake kill claims and civilian deaths that ruined village trust.',
    'Simple tyre sandals, trail bicycles, chemical planes, and burned huts explain Vietcong grit. <short pause> Heavy bombs flattened forests, yet every wrecked village won fresh guerrilla recruits.',
    'That lone tunnel rat at Cu Chi showed an exhausting mismatch of war. <short pause> America’s richest army fought blind underground against villagers defending their home soil.',
    'In late 1967, Westmoreland promised Americans light at the end of the tunnel. <short pause> Weeks later, the shock Tet Offensive crushed that claim on evening news screens.',
  ],
  lesson_3_4: [
    'In February 1968, newsman Walter Cronkite stood in Hue’s ruins and doubted victory.',
    'In army clothes beside CBS cameras, America’s trusted anchor surveyed shattered city blocks. <short pause> On 27 February, Cronkite warned Vietnam was stuck in stalemate, shaking President Johnson.',
    'On 30 January 1968, 80,000 communist troops struck over 100 cities, hitting Saigon’s US Embassy. <short pause> Communists lost 50,000 dead, yet TV embassy combat broke Westmoreland’s claims.',
    'Rattled by Eugene McCarthy’s strong New Hampshire vote, Johnson spoke on TV on 31 March 1968. <short pause> Halting northern bombing for talks, he shocked America by quitting the race.',
    'Winning in 1968 on peace with honour, Richard Nixon backed Vietnamisation to arm one million ARVN. <short pause> US troops fell from 543,000 in early 1969 to under 156,000 by late 1971.',
    'While cutting troops, Nixon and Kissinger secretly bombed Cambodia and sent 30,000 troops in 1970. <short pause> Yet ARVN’s panic in Laos in 1971 showed Saigon still needed US jets.',
    'As pullouts sped up, nineteen-year-old draftees refused to die last in a fading war. <short pause> Heroin, patrol refusals, and over 800 fragging attacks tore morale apart in US camps.',
    'The Saigon Embassy raid, Johnson’s exit, and lowered unit flags show Nixon’s bind. <short pause> Troop cuts trimmed US deaths, yet border raids could not let Saigon stand alone.',
    'Cronkite’s Hue verdict landed hard because it echoed what families saw at home. <short pause> When guerrillas stormed Washington’s own embassy compound, victory boasts lost all credit.',
    'From 1968 to 1971, Washington moved from seeking victory to searching for a clean exit. <short pause> Yet Nixon’s Cambodian raid soon triggered the deadliest protests inside the United States.',
  ],
  lesson_4_1: [
    'At Kent State on 4 May 1970, Vietnam’s violence exploded onto an American campus.',
    'Students ran through drifting tear gas before armed Ohio National Guardsmen. <short pause> Troops fired sixty-seven rounds in thirteen seconds, killing four students and wounding nine.',
    'Colour TV sat in ninety percent of homes, bringing bloody body bags onto dinner tables. <short pause> Star voices spurred dissent, led by boxing hero Muhammad Ali refusing the draft in 1967.',
    'Over two million men were drafted from 1964 to 1973 while college rules spared richer youths. <short pause> Working-class and Black soldiers died most. SDS led protests while 30,000 men fled abroad.',
    'In March 1968, Charlie Company under Lt. William Calley killed 347 to 504 villagers at My Lai. <short pause> Hidden until November 1969, only Calley faced guilt before receiving house arrest.',
    'Nixon’s Cambodian raid on 30 April 1970 sparked Kent State fury, burning the ROTC building. <short pause> After troops killed four students, over two million struck across 400 campuses.',
    'In June 1971, Daniel Ellsberg leaked the 7,000-page Pentagon Papers exposing decades of lies. <short pause> Earlier, Vietnam Veterans Against the War threw combat medals at the Capitol.',
    'Anti-draft posters, My Lai evidence, and leaked top-secret files broke US consent. <short pause> Unfair call-ups, war crimes, and official lies widened protest beyond radical campuses.',
    'Kent State’s smoky grass showed Vietnam was tearing American unity apart. <short pause> Polls stayed bitterly split even after 7,000 leaked pages exposed hidden White House plans.',
    'Protests could not halt fighting overnight, yet they stripped Washington of public trust. <short pause> Congress grew bolder on war powers, though millions still backed Nixon’s exit plan.',
  ],
  lesson_4_2: [
    'On the Cabinet table in May 1970 sat union hard hats rallying behind Nixon.',
    'A shiny helmet stamped NIXON carried a tiny US flag in its crown. <short pause> Union chiefs gave it to Nixon after workers attacked peace marchers near Wall Street.',
    'On 3 November 1969, Nixon spoke over television past reporters to the Silent Majority. <short pause> Urging suburban and older voters to reject retreat, he won 77 percent support and piled telegrams.',
    'Four days after Kent State, on 8 May 1970, 1,000 students marched near Wall Street. <short pause> At lunch, 200 builders waved US flags and chased protesters down Broadway.',
    'Hawks in Congress warned that fast retreat would hand Asia to communism. <short pause> Blue-collar parents resented rich college deferments, furious when youths burned flags.',
    'Patriotic pride divided US veterans themselves during 1971. <short pause> American Legion crowds cheered Nixon’s line, while Veterans for Peace returned medals demanding troops leave.',
    'In November 1972, voters praised troop cuts, Beijing and Moscow trips, and peace talks. <short pause> Seeing George McGovern as extreme, Nixon won sixty-one percent and forty-nine of fifty states.',
    'Kent State shocks, Nixon’s telegrams, and that 49-state map show a split home front. <short pause> Loud protests never spoke for every voter, buying Nixon four more years in power.',
    'Those hard hats along the Cabinet table show Nixon’s sharp cultural skill. <short pause> Using blue-collar anger against campus radicals bought his White House vital political space.',
    'Still, Nixon’s 49-state landslide was never a call for endless jungle combat. <short pause> Loyal voters still wanted troops home, pushing him toward December bombs before Paris.',
  ],
  lesson_4_3: [
    'In Paris on 27 January 1973, envoys signed accords leaving 150,000 northern troops in the South.',
    'At the Majestic Hotel, William Rogers signed beside neat rows of fountain pens. <short pause> Paris ended US fighting, yet leaving 150,000 northern soldiers south shook Saigon.',
    'While open talks stalled, Henry Kissinger met North Vietnam’s Le Duc Tho secretly from 1969. <short pause> In October 1972, Kissinger let 150,000 northern troops stay, angering President Thieu.',
    'When sixty-nine edits broke talks, Nixon ordered Linebacker II in December 1972. <short pause> B-52 jets dropped 20,000 tons over eleven days, losing fifteen bombers before talks resumed.',
    'Signed on 27 January 1973, the treaty set a ceasefire, sixty-day US exit, and POW swaps. <short pause> Because northern armies held southern land, heavy fighting soon broke out again.',
    'In February, 591 freed POWs flew home, and final US troops left on 29 March 1973. <short pause> America paid 58,220 dead, 300,000 wounded, and 168 billion dollars.',
    'Angered by Watergate and Cambodia raids, Congress passed the War Powers Act in November 1973 over Nixon’s veto. <short pause> Setting 48-hour notice and a sixty-day cap, it barred return to war.',
    'Beijing diplomacy, Christmas B-52s, returning POWs, and the War Powers law ended US war. <short pause> Heavy bombing freed prisoners, then Congress locked the law against returning.',
    'Nixon hailed Paris as peace with honour, yet 150,000 northern troops stayed south. <short pause> Watergate soon broke Nixon’s presidency, turning secret pledges to Saigon into empty words.',
    'Nine years after Tonkin’s blank cheque, Congress took back war powers and shut funds. <short pause> Without US bombers or spare shells, South Vietnam stood two years from defeat.',
  ],
  lesson_4_4: [
    'Off Saigon in April 1975, Navy crews pushed helicopters overboard as 7,000 people fled.',
    'Sailors pushed a Huey chopper straight off a carrier deck into the South China Sea. <short pause> Deck space was urgent as flights brought 7,000 fleeing Americans and allies to the fleet.',
    'Starved of US fuel and shells, ARVN cracked before General Van Tien Dung’s March 1975 attack. <short pause> After Ban Me Thuot fell, Thieu’s retreat turned into the Convoy of Tears.',
    'Across nineteen hours on 29–30 April, Operation Frequent Wind lifted 7,000 people off rooftops. <short pause> Hours later, North Vietnamese Tank 390 crashed Saigon’s palace gates to unify Vietnam.',
    'First, communist success grew from tough nationalist willpower after absorbing over a million dead. <short pause> Vietcong traps plus steady Soviet and Chinese arms down the Trail outlasted America.',
    'Second, US firepower failed in rural war while Saigon stayed corrupt. <short pause> Twelve-month tours drained skill, while napalm and burned huts pushed villagers toward the Vietcong.',
    'Third, America’s home front snapped after 58,220 deaths, inflation, My Lai, and Kent State. <short pause> Congress cut aid and left a Vietnam Syndrome wary of foreign wars.',
    'The Veterans Memorial Wall, NLF fighters, and burning huts join every cause of defeat. <short pause> Guerrilla grit forced stalemate, harsh raids lost villages, and lost trust cut Saigon’s aid.',
    'That chopper sinking in dark waves turned US tech might into a picture of retreat. <short pause> Ten years of heavy weapons could not buy trust for a weak regime.',
    'From 1954 to 1975, America smashed legal Jim Crow at home while losing abroad. <short pause> Together, civil rights and Vietnam changed US democracy and curbed presidential power.',
  ],
};

function main() {
  const spec = JSON.parse(fs.readFileSync(SPEC_PATH, 'utf8'));
  if (!Array.isArray(spec.lessons) || spec.lessons.length !== 16) {
    throw new Error(`Expected 16 lessons in usa.json, found ${spec.lessons?.length}`);
  }

  const badBeats = [];
  const deicticRe = /\b(zoom|move\s+in|move\s+close|move\s+right\s+in|look\s+closely|look\s+at|look\s+down|notice\s+the|notice\s+how|standing\s+here|step\s+onto|step\s+inside|step\s+aboard|pull\s+back\s+to|step\s+back\s+to|freeze\s+on|shown\s+here|seen\s+here|here\s+on\s+the\s+right|peer\s+into|this\s+poster|this\s+photo|this\s+statute|this\s+order|this\s+southern\s+manifesto|that\s+headline)\b/i;

  spec.lessons.forEach((lesson, lIdx) => {
    const lid = lesson.lessonId;
    const rewritten = BEATS_BY_LESSON[lid];
    if (!rewritten || rewritten.length !== lesson.beats.length) {
      throw new Error(`Beat array mismatch for ${lid}: got ${rewritten?.length}, expected ${lesson.beats.length}`);
    }

    if (COVER_FIXES[lid] && lesson.cover) {
      lesson.cover = { ...lesson.cover, ...COVER_FIXES[lid] };
    }
    if (GRAPHIC_FIXES[lid] && Array.isArray(lesson.graphics)) {
      for (const [gIdxStr, patch] of Object.entries(GRAPHIC_FIXES[lid])) {
        const gIdx = Number(gIdxStr);
        if (lesson.graphics[gIdx]) {
          lesson.graphics[gIdx] = { ...lesson.graphics[gIdx], ...patch };
        }
      }
    }

    // Cast A (Olivia + Arthur) on KT1 (0..3) & KT3 (8..11)
    // Cast B (Isla + Harry) on KT2 (4..7) & KT4 (12..15)
    const useCastA = lIdx < 4 || (lIdx >= 8 && lIdx < 12);
    const femaleKey = useCastA ? 'rev_female_modern_gb' : 'rev_female_scottish_gb';
    const maleKey = useCastA ? 'rev_male_northern_gb' : 'rev_male_modern_gb';

    lesson.beats = lesson.beats.map((b, bIdx) => {
      const isFemale = bIdx === 0 || bIdx % 2 === 1;
      const voiceKey = isFemale ? femaleKey : maleKey;
      const speaker = isFemale ? 'Presenter A' : 'Presenter B';
      const style = HISTORYSTEP_REVISION_VOICES[voiceKey].style;
      const text = rewritten[bIdx];
      const ttsText = expandBritishDatesForSpeech(applyUsaPhonetics(text));

      if (deicticRe.test(text)) {
        badBeats.push(`${lid}/b${bIdx}: camera deictic -> "${text}"`);
      }
      if (/\bSource\s+[A-F]\b/i.test(text) || /\bSource\s+[A-F]\b/i.test(ttsText)) {
        badBeats.push(`${lid}/b${bIdx}: spoken Source X label`);
      }

      const nextBeat = {
        ...b,
        speaker,
        voiceKey,
        style,
        pauseBeforeSec: bIdx === 0 ? 0.12 : 0.08,
        pauseAfterSec: bIdx === lesson.beats.length - 1 ? 1.5 : 0.16,
        text,
        ttsText,
      };

      if (bIdx === 5 && B5_FIXES[lid]) {
        const fx = B5_FIXES[lid];
        if (fx.dropMid) {
          delete nextBeat.midImage;
          delete nextBeat.midCaption;
        }
        if (fx.image) nextBeat.image = fx.image;
        if (fx.caption) nextBeat.caption = fx.caption;
      }

      if (bIdx === 7 && B7_IMAGE_FIXES[lid]) {
        const fx = B7_IMAGE_FIXES[lid];
        nextBeat.image = fx.image;
        if (fx.caption) nextBeat.caption = fx.caption;
        if (fx.compareImage2Fix && Array.isArray(nextBeat.compareImages) && nextBeat.compareImages[2]) {
          nextBeat.compareImages[2] = {
            ...nextBeat.compareImages[2],
            src: fx.compareImage2Fix,
          };
        }
      }

      return nextBeat;
    });
  });

  if (badBeats.length) {
    throw new Error(`Deictic/label violations:\n  - ${badBeats.join('\n  - ')}`);
  }

  const allText = spec.lessons.flatMap((l) => l.beats.map((b) => b.text)).join(' ');
  const stats = measureReadability(allText);
  console.log('📊 USA 16-Lesson Cinema Readability Stats:', stats);
  spec.lessons.forEach((l) => {
    const ls = measureReadability(l.beats.map((b) => b.text).join(' '));
    console.log(
      `  ${l.lessonId.padEnd(10)} | avgW/s: ${String(ls.avgWps).padEnd(4)} | maxSent: ${String(ls.maxSentWords).padEnd(2)} | RA: ${ls.readingAge}`,
    );
    if (ls.maxSentWords > 24) {
      badBeats.push(`${l.lessonId}: maxSentWords=${ls.maxSentWords} (>24)`);
    }
  });

  if (badBeats.length) {
    throw new Error(`Sentence length violations:\n  - ${badBeats.join('\n  - ')}`);
  }
  if (stats.avgWps > 14.5 || stats.maxSentWords > 24 || stats.readingAge > 14.5) {
    throw new Error(`Readability gate failed: avgWps=${stats.avgWps}, maxSent=${stats.maxSentWords}, RA=${stats.readingAge}`);
  }

  fs.writeFileSync(SPEC_PATH, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('\n✅ Saved updated 160-beat USA Cinema JSON (rotating Cast A KT1/KT3 & Cast B KT2/KT4).');
}

main();
