/**
 * usa_workbook_metadata.cjs
 *
 * Core Reprographics Metadata for the USA 1954–1975 (1HI0/33)
 * Master 20-Page Pupil Workbook Engine.
 *
 * Enforces:
 *   - 20-Page Saddle-Stitch Format (5 folded A3 sheets)
 *   - Living Timeline Dual-Coding Milestones (6 turning points per Key Topic)
 *   - Pedagogical Footers across all 20 pages
 *   - Official Pearson Edexcel Specification Alignment via SSOT
 *   - Strict School Anonymity & Institutional Neutrality
 */

const { getCanonicalGCSESpec } = require('./get_canonical_spec.cjs');

const USA_FOOTERS = {
  KT1: [
    'The USA 1954–1975 • Key Topic 1 (12p Classroom Workbook) • HistoryStep',
    '“Living Timeline Part 1: Trace Jim Crow laws, Plessy v. Ferguson (1896), Brown (1954) & Little Rock (1957).”',
    '“Living Timeline Part 2: Link the Montgomery Bus Boycott (1955–56) to Southern resistance & the 1957 Act.”',
    '“KT 1.1: Poll taxes, literacy tests & KKK terror kept Black voter registration low across the Deep South.”',
    '“Paper 3 Q1 (4m): Deduce two valid points in your own words & pair each with one exact visual detail.”',
    '“KT 1.2: Chief Justice Warren’s 9–0 Brown ruling overturned ‘separate but equal’ in public schools.”',
    '“Paper 3 Q2 (12m): Link both stimulus bullets plus one own-knowledge factor with precise dates.”',
    '“KT 1.3: WPC flyers, MIA carpools & Browder v. Gayle (1956) sustained 381 days of bus boycott.”',
    '“Paper 3 Q3(a) (8m): Integrate Content + Provenance (Nature, Origin, Purpose) + Historical Context.”',
    '“KT 1.4: White Citizens’ Councils, Emmett Till’s murder & 101 Manifesto signatures slowed change.”',
    '“Paper 3 Q3(b) (4m): State the core disagreement cleanly & quote both interpretations.”',
    'Key Topic 1 Classroom Workbook Complete • Companion Section B Assessment Pack Available Separately',
  ],
  KT2: [
    'The USA 1954–1975 • Key Topic 2 (12p Classroom Workbook) • HistoryStep',
    '“Living Timeline Part 1: Track Greensboro (1960), Freedom Rides (1961), Birmingham (1963) & Selma (1965).”',
    '“Living Timeline Part 2: Compare Malcolm X, Black Power, the Black Panthers & northern urban riots (1965–68).”',
    '“KT 2.1: Student sit-ins & CORE Freedom Rides forced the ICC to ban interstate terminal segregation.”',
    '“Paper 3 Q1 (4m): Deduce two valid points in your own words & pair each with one exact visual detail.”',
    '“KT 2.2: Birmingham & ‘Bloody Sunday’ propelled the Civil Rights Act (1964) & Voting Rights Act (1965).”',
    '“Paper 3 Q2 (12m): Link both stimulus bullets plus one own-knowledge factor with precise dates.”',
    '“KT 2.3: Malcolm X, Stokely Carmichael & Black Panther programmes reshaped late-1960s activism.”',
    '“Paper 3 Q3(a) (8m): Integrate Content + Provenance (Nature, Origin, Purpose) + Historical Context.”',
    '“KT 2.4: Watts, Detroit & Newark exposed northern poverty, housing bias & policing tensions.”',
    '“Paper 3 Q3(c) (4m): Explain how historians reach different views from different primary evidence.”',
    'Key Topic 2 Classroom Workbook Complete • Companion Section B Assessment Pack Available Separately',
  ],
  KT3: [
    'The USA 1954–1975 • Key Topic 3 (12p Classroom Workbook) • HistoryStep',
    '“Living Timeline Part 1: Trace Geneva (1954), Diem’s regime, Gulf of Tonkin (1964) & Da Nang (1965).”',
    '“Living Timeline Part 2: Contrast Vietcong guerrilla war, Tet (1968) & Nixon’s Vietnamisation (1969–71).”',
    '“KT 3.1: Domino Theory fear locked US money and advisers behind Ngo Dinh Diem’s Saigon government.”',
    '“Paper 3 Q1 (4m): Deduce two valid points in your own words & pair each with one exact visual detail.”',
    '“KT 3.2: Tonkin Gulf gave LBJ broad powers, launching Rolling Thunder & ground troops at Da Nang.”',
    '“Paper 3 Q2 (12m): Link both stimulus bullets plus one own-knowledge factor with precise dates.”',
    '“KT 3.3: Cu Chi tunnels, booby traps & the Ho Chi Minh Trail negated US firepower and search-and-destroy.”',
    '“Paper 3 Q3(a) (8m): Integrate Content + Provenance (Nature, Origin, Purpose) + Historical Context.”',
    '“KT 3.4: Tet Offensive (Jan 1968) shattered US credibility; Nixon pivoted to Vietnamisation.”',
    '“Paper 3 Q3(d) Micro-Lab: State clear criteria, weigh both interpretations & sustain a judgement.”',
    'Key Topic 3 Classroom Workbook Complete • Companion Section B Assessment Pack Available Separately',
  ],
  KT4: [
    'The USA 1954–1975 • Key Topic 4 (12p Classroom Workbook) • HistoryStep',
    '“Living Timeline Part 1: Track TV war, My Lai (1968), draft lottery (1969) & Kent State (1970).”',
    '“Living Timeline Part 2: Follow Silent Majority, Paris Accords (1973) & Fall of Saigon (1975).”',
    '“KT 4.1: My Lai, draft inequality & Kent State widened public and student anti-war protest.”',
    '“Paper 3 Q1 (4m): Deduce two valid points in your own words & pair each with one exact visual detail.”',
    '“KT 4.2: Nixon appealed to the ‘Silent Majority’ while reducing US troop levels from 1969.”',
    '“Paper 3 Q2 (12m): Link both stimulus bullets plus one own-knowledge factor with precise dates.”',
    '“KT 4.3: Paris Peace Accords (Jan 1973) ended US combat deployment and freed American POWs.”',
    '“Paper 3 Q3(a) (8m): Integrate Content + Provenance (Nature, Origin, Purpose) + Historical Context.”',
    '“KT 4.4: Weak ARVN morale, cut US aid & 1975 offensive explain South Vietnam’s rapid collapse.”',
    '“Paper 3 Q3(d) Micro-Lab: State clear criteria, weigh both interpretations & sustain a judgement.”',
    'Key Topic 4 Classroom Workbook Complete • Companion Section B Assessment Pack Available Separately',
  ],
};

const USA_KEY_TOPICS_METADATA = {
  KT1: {
    keyTopicNum: 1,
    title: 'The Development of the Civil Rights Movement, 1954–60',
    subtitle: 'Segregation, Legal Challenges, School Desegregation & The Montgomery Bus Boycott',
    dateRange: '1954–1960',
    paperRef: '1HI0/33 (Paper 3: Modern Depth Study)',
    heroImage: {
      src: '/units/usa/assets/sources/airborne-little-rock-patrol.jpg',
      title: 'Soldiers of the 101st Airborne Escorting the Little Rock Nine, September 1957',
      caption: 'Federal paratroopers of the 101st Airborne Division escort nine Black teenagers into Central High School, Little Rock, Arkansas, enforcing federal court desegregation orders against state resistance.',
      credit: 'US Army / National Archives Records Administration',
      objectPosition: 'center 20%',
      heightMm: 92,
      date: 'September 1957',
      shelfmark: 'NARA RG-111-SC-536489',
    },
    specBox: getCanonicalGCSESpec('usa', 1),
    milestones: [
      {
        date: '17 May 1954',
        title: 'Brown v. Board of Education Ruling',
        tag: 'Judicial Precedent',
        text: 'The US Supreme Court unanimously rules (9–0) that state laws establishing separate public schools for Black and white students are unconstitutional, dismantling Plessy v. Ferguson.',
      },
      {
        date: '28 August 1955',
        title: 'Lynching of Emmett Till in Mississippi',
        tag: 'Catalyst for Action',
        text: '14-year-old Emmett Till is brutally murdered by white supremacists in Money, Mississippi. His mother\'s open-casket funeral in Chicago shocks the nation and galvanizes civil rights resistance.',
      },
      {
        date: '1 December 1955',
        title: 'Rosa Parks Arrest in Montgomery',
        tag: 'Grassroots Trigger',
        text: 'NAACP secretary Rosa Parks refuses to surrender her seat on a segregated Montgomery bus, prompting Jo Ann Robinson and the WPC to organize an immediate, community-wide bus boycott.',
      },
      {
        date: '12 March 1956',
        title: 'The Southern Manifesto Signed',
        tag: 'Massive Resistance',
        text: '101 Southern congressmen and senators sign the Declaration of Constitutional Principles, pledging to use all lawful means to resist federal school integration and preserve Jim Crow.',
      },
      {
        date: '24 September 1957',
        title: 'Eisenhower Sends 101st Airborne to Little Rock',
        tag: 'Federal Enforcement',
        text: 'President Eisenhower federalizes the Arkansas National Guard and deploys 1,000 paratroopers of the 101st Airborne Division to protect nine Black students entering Central High School.',
      },
      {
        date: '9 September 1957',
        title: 'Civil Rights Act of 1957 Enacted',
        tag: 'Federal Statute',
        text: 'The first federal civil rights legislation since Reconstruction establishes the Civil Rights Division in the Department of Justice and the US Commission on Civil Rights.',
      },
    ],
  },
  KT2: {
    keyTopicNum: 2,
    title: 'The Protest Movement and Civil Rights Resurgence, 1960–75',
    subtitle: 'Sit-Ins, Freedom Rides, Birmingham, Selma, The Civil Rights Acts & Black Power',
    dateRange: '1960–1975',
    paperRef: '1HI0/33 (Paper 3: Modern Depth Study)',
    heroImage: {
      src: '/units/usa/assets/sources/march-on-washington-crowd.jpg',
      title: 'Mass Civil Rights Assembly at the Lincoln Memorial, 28 August 1963',
      caption: 'Over 250,000 civil rights demonstrators surround the Reflecting Pool in Washington, D.C., during the historic March on Washington for Jobs and Freedom where Dr King delivered his \'I Have a Dream\' address.',
      credit: 'National Archives and Records Administration',
      objectPosition: 'center 30%',
      heightMm: 92,
      date: '28 August 1963',
      shelfmark: 'NARA RG-306-SSM-4C-64',
    },
    specBox: getCanonicalGCSESpec('usa', 2),
    milestones: [
      {
        date: '1 February 1960',
        title: 'Greensboro Lunch Counter Sit-Ins',
        tag: 'Direct Action',
        text: 'Four Black freshmen at North Carolina A&T sit at a segregated Woolworth\'s lunch counter in Greensboro, launching a nationwide wave of student sit-ins that integrated over 100 municipal venues.',
      },
      {
        date: '4 May 1961',
        title: 'CORE Freedom Rides Depart Washington',
        tag: 'Interstate Transit',
        text: 'Interracial activists board commercial buses heading into the Deep South to test federal bans on terminal segregation, facing horrific KKK bombings in Anniston and mob violence in Birmingham.',
      },
      {
        date: '2–7 May 1963',
        title: 'Birmingham Children\'s Crusade',
        tag: 'Media Turning Point',
        text: 'Police Commissioner Bull Connor deploys high-pressure firehoses and police attack dogs against student marchers in Birmingham, Alabama, provoking international outrage.',
      },
      {
        date: '28 August 1963',
        title: 'March on Washington for Jobs and Freedom',
        tag: 'National Mobilization',
        text: '250,000 citizens march peacefully on the National Mall, uniting the \'Big Six\' civil rights groups and creating overwhelming political momentum for comprehensive federal legislation.',
      },
      {
        date: '2 July 1964',
        title: 'Civil Rights Act of 1964 Signed',
        tag: 'Legislative Landmark',
        text: 'President Johnson signs the landmark statute prohibiting racial segregation in all public accommodations, banning employment discrimination, and creating the Equal Employment Opportunity Commission.',
      },
      {
        date: '6 August 1965',
        title: 'Voting Rights Act of 1965 Enacted',
        tag: 'Democracy Restored',
        text: 'Following the brutal police beatings of marchers on \'Bloody Sunday\' in Selma, Alabama, LBJ outlaws literacy tests and authorizes federal registrars, transforming Southern elections.',
      },
    ],
  },
  KT3: {
    keyTopicNum: 3,
    title: 'US Involvement in the Vietnam War, 1954–75',
    subtitle: 'Domino Theory, Diem Regime, Gulf of Tonkin, Tet Offensive & Nixon’s Vietnamisation',
    dateRange: '1954–1975',
    paperRef: '1HI0/33 (Paper 3: Modern Depth Study)',
    heroImage: {
      src: '/units/usa/assets/sources/huey_combat_landing_vietnam.jpg',
      title: 'US Army "Huey" Combat Assault Landing in South Vietnam, 1966',
      caption: 'Bell UH-1D Iroquois helicopters land US infantry into a forward jungle clearing, demonstrating the air mobility and search-and-destroy doctrine central to General Westmoreland\'s strategy.',
      credit: 'US Army Signal Corps / National Archives',
      objectPosition: 'center 40%',
      heightMm: 92,
      date: '1966',
      shelfmark: 'NARA RG-111-SC-635291',
    },
    specBox: getCanonicalGCSESpec('usa', 3),
    milestones: [
      {
        date: '21 July 1954',
        title: 'Geneva Accords Partition Vietnam',
        tag: 'Cold War Border',
        text: 'Following the French defeat at Dien Bien Phu, international agreements divide Vietnam at the 17th parallel pending nationwide democratic elections scheduled for 1956.',
      },
      {
        date: '1 November 1963',
        title: 'Assassination of Ngo Dinh Diem',
        tag: 'Regime Collapse',
        text: 'Following widespread Buddhist protests and international revulsion at self-immolations, South Vietnamese military generals overthrow and assassinate Catholic dictator Ngo Dinh Diem.',
      },
      {
        date: '7 August 1964',
        title: 'Gulf of Tonkin Resolution Passed',
        tag: 'Executive Blank Cheque',
        text: 'Following alleged North Vietnamese torpedo attacks on the USS Maddox, Congress passes the resolution empowering President Johnson to take all necessary steps to defend South Vietnam.',
      },
      {
        date: '8 March 1965',
        title: 'US Combat Marines Land at Da Nang',
        tag: 'Direct Intervention',
        text: '3,500 US Marines land on Red Beach Two at Da Nang to protect the American airbase, marking the transition from military advisers to direct ground combat operations.',
      },
      {
        date: '14–18 November 1965',
        title: 'Battle of the Ia Drang Valley',
        tag: 'Conventional Clash',
        text: 'The 1st Cavalry Division engages North Vietnamese regulars in the first major conventional battle, confirming the lethality of helicopter airmobile tactics and dense jungle ambush.',
      },
      {
        date: '30–31 January 1968',
        title: 'The Tet Offensive Launched',
        tag: 'Strategic Turning Point',
        text: '84,000 Vietcong and North Vietnamese soldiers breach the US Embassy in Saigon and strike 100 cities, shattering General Westmoreland\'s claims that the war was nearly won.',
      },
    ],
  },
  KT4: {
    keyTopicNum: 4,
    title: 'The Escalation and Ending of the Conflict in Vietnam, 1968–75',
    subtitle: 'Vietnamization, Domestic Opposition, Paris Peace Accords & The Fall of Saigon',
    dateRange: '1968–1975',
    paperRef: '1HI0/33 (Paper 3: Modern Depth Study)',
    heroImage: {
      src: '/units/usa/assets/sources/kent-state-protests-1970.jpg',
      title: 'National Guardsmen Facing Student Protesters at Kent State, 4 May 1970',
      caption: 'Ohio National Guardsmen deploy on the university commons with rifles during anti-war demonstrations against the secret invasion of Cambodia, moments before four students were fatally shot.',
      credit: 'Library of Congress Prints and Photographs Division',
      objectPosition: 'center 35%',
      heightMm: 92,
      date: '4 May 1970',
      shelfmark: 'LOC LC-USZ62-124982',
    },
    specBox: getCanonicalGCSESpec('usa', 4),
    milestones: [
      {
        date: '12 November 1969',
        title: 'My Lai Massacre Exposed to the Public',
        tag: 'Moral Crisis',
        text: 'Journalist Seymour Hersh reveals that US soldiers murdered over 500 unarmed Vietnamese civilians in the hamlet of Son My in March 1968, sparking nationwide revulsion.',
      },
      {
        date: '3 November 1969',
        title: 'Nixon\'s "Silent Majority" Address',
        tag: 'Domestic Polarization',
        text: 'President Nixon appeals to conservative, patriotic Americans to support his Vietnamization policy against the demands of vocal campus anti-war protesters.',
      },
      {
        date: '30 April 1970',
        title: 'US Incursion into Cambodia Announced',
        tag: 'Expansion of War',
        text: 'Nixon announces the secret invasion of neutral Cambodia to destroy communist sanctuaries along the Ho Chi Minh Trail, sparking riots across hundreds of college campuses.',
      },
      {
        date: '4 May 1970',
        title: 'Kent State University Shootings',
        tag: 'Domestic Tragedy',
        text: 'Ohio National Guardsmen fire 67 rounds into unarmed student demonstrators protesting the Cambodian invasion, killing four students and triggering a nationwide student strike of four million.',
      },
      {
        date: '27 January 1973',
        title: 'Paris Peace Accords Signed',
        tag: 'American Exit',
        text: 'The United States, North Vietnam, South Vietnam, and the PRG sign the ceasefire agreement in Paris, securing the complete withdrawal of all US military personnel and POW releases.',
      },
      {
        date: '30 April 1975',
        title: 'Fall of Saigon to Communist Forces',
        tag: 'Communist Victory',
        text: 'North Vietnamese tanks smash through the gates of the Presidential Palace in Saigon. The remaining Americans are evacuated by helicopter from the embassy rooftop; Vietnam is reunited.',
      },
    ],
  },
};

module.exports = {
  USA_FOOTERS,
  USA_KEY_TOPICS_METADATA,
};

