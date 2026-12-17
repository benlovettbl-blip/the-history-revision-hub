/**
 * Museum V2 — Curated Unit Sidecar: `us_civil_rights` (Remaining 5 Exhibits)
 * Paired with `uscr_02` (Bus No. 2857) in `pilot_curated.js` for 6/6 unit completion.
 */

export const US_CIVIL_RIGHTS_CURATED = {
  uscr_01: {
    id: 'uscr_01',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1954,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '19.5 cm × 13.5 cm · pocket-sized paperback for a car glovebox',
    alt: 'Green-tinted 1954 paperback cover of The Negro Travelers’ Green Book priced at $1.25, showing a San Francisco cable car and the warning: Carry your GREEN Book with you — you may need it.',
    hook: 'Priced at $1.25—a pocket survival guide for Black motorists on segregated roads.',
    journeySummary: 'Harlem, New York · Archival Edition',
    location: { place: 'Harlem, New York City, USA', coords: [-73.9465, 40.8116] },
    hideLabelPrompt:
      'Look at the bright $1.25 price tag, the holiday streetcar illustration, and the quiet sentence printed right at the bottom edge: “Carry your GREEN Book with you — you may need it.” Why did an ordinary 1954 American travel booklet carry a warning like that?',
    wallLabel:
      'A green-tinted photograph of a San Francisco cable car covers this $1.25 paperback—yet the quiet line at the foot warns: “Carry your GREEN Book with you — you may need it.” Compiled by Harlem postman Victor Hugo Green in 1954, the year of Brown v. Board, it guided Black motorists past hostile motels, police traps, and sundown towns after dark.',
    chapters: [
      {
        heading: 'Why a Holiday Guide Was a Safety Manual',
        body:
          'Harlem letter carrier Victor Hugo Green launched the annual directory in 1936, collecting tips from fellow postal workers and families across America. Every barbershop, guesthouse, café, and petrol station inside had been checked so Black drivers would not face humiliation—or worse—hundreds of miles from home.',
      },
      {
        heading: 'Court Rulings Versus the Open Highway',
        body:
          'Notice the year on the top left corner: 1954, the very summer Supreme Court judges outlawed school segregation in Brown v. Board. Yet passing a Washington ruling did not stop white hoteliers or small-town sheriffs from refusing Black families food, toilets, or petrol along interstate roads.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'us_civil_rights',
        lessonIndex: 0,
        title: 'US Civil Rights · Enquiry 1: Jim Crow, Brown v. Board & Emmett Till',
      },
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'usa',
        lessonIndex: 0,
        title: 'The USA, 1954–75 · KT 1.1: Segregation & Early Civil Rights, c.1950–1954',
      },
    ],
    connected: [
      { id: 'uscr_02', reason: 'Everyday Black travel shaped resistance from open highways to city buses' },
      { id: 'uscr_03', reason: 'Commercial shops and lunch counters soon became targets of student protest' },
    ],
  },

  uscr_03: {
    id: 'uscr_03',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1960,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '2.4 m counter section · 4 swivel stools preserved from a 66-seat bar',
    alt: 'Four chrome-framed diner stools with alternating green and coral vinyl cushions bolted along a scuffed wooden F. W. Woolworth lunch counter beneath a long wall mirror.',
    hook: 'Four chrome stools where nineteen-year-old students refused to leave until closing time.',
    journeySummary: '2 stops · 480 km',
    location: { place: 'Greensboro, North Carolina, USA', coords: [-79.791, 36.0717] },
    hideLabelPrompt:
      'Look closely at the wooden panels beneath these four vinyl stools—worn and scuffed by thousands of shoes. Why did four university students in smart suits choose an ordinary department-store lunch counter, rather than a courthouse or city hall, to protest in 1960?',
    wallLabel:
      'Four swivel stools with scuffed chrome rails and green or coral vinyl seats remain bolted to this length of oak counter. On 1 February 1960, four nineteen-year-old Black college freshmen bought stationery nearby, sat here until closing time without being served, and sparked sit-in protests across more than fifty Southern cities.',
    chapters: [
      {
        heading: 'Welcome to Spend, Barred From Sitting',
        body:
          'At Greensboro’s F. W. Woolworth store, staff happily took cash from Black customers at toothpaste, stationery, and clothing aisles—yet barred them from sitting down for coffee a few paces away. Ezell Blair Jr., David Richmond, Franklin McCain, and Joseph McNeil kept receipts from their purchases in their pockets to expose that everyday contradiction.',
      },
      {
        heading: 'How Four Students Rebuilt the Movement',
        body:
          'Instead of waiting years for judges or politicians, young activists sat politely, dressed in their best clothes, and kept returning in shifts even when heckled or pelted with food. Within two months, sit-ins forced Woolworth’s profits down and led to the creation of SNCC, bringing student energy straight into national civil rights.',
      },
    ],
    journey: {
      title: 'From Greensboro Storefront to the Smithsonian',
      subtitle:
        'Preserved when Greensboro’s historic Woolworth branch closed in 1993 and relocated intact to Washington, D.C.',
      stops: [
        {
          label: '1. F. W. Woolworth Store',
          place: 'Greensboro, North Carolina',
          coords: [-79.791, 36.0717],
          date: '1 Feb – July 1960',
          note: 'Site of the Greensboro Four sit-in; the store integrated its lunch counter peacefully in July 1960.',
        },
        {
          label: '2. Smithsonian NMAH (Today)',
          place: 'Washington, D.C., USA',
          coords: [-77.0301, 38.8913],
          date: '1993–Present',
          note: 'A four-stool section saved before the Greensboro store closed is preserved on permanent national display.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'us_civil_rights',
        lessonIndex: 2,
        title: 'US Civil Rights · Enquiry 3: Sit-Ins & Freedom Rides (1960–1961)',
      },
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'usa',
        lessonIndex: 4,
        title: 'The USA, 1954–75 · KT 2.1: Sit-Ins, Freedom Rides & James Meredith',
      },
    ],
    connected: [
      { id: 'uscr_02', reason: 'Turned another everyday commercial space into a non-violent frontline' },
      { id: 'uscr_04', reason: 'Student organisers like John Lewis carried sit-in discipline onto Washington’s podium' },
    ],
  },

  uscr_04: {
    id: 'uscr_04',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1963,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '28 cm × 21.5 cm · single folded sheet carried in a marcher’s pocket',
    alt: 'Cream printed Lincoln Memorial Program for the August 28, 1963 March on Washington for Jobs and Freedom, showing a sharp horizontal pocket fold crease and 18 numbered items ending in We Shall Overcome.',
    hook: 'Look down the 18-item bill: Martin Luther King Jr. is listed sixteenth.',
    journeySummary: 'Lincoln Memorial, Washington, D.C.',
    location: { place: 'Lincoln Memorial, Washington, D.C., USA', coords: [-77.0502, 38.8893] },
    hideLabelPrompt:
      'Scan all eighteen numbered items on this crumpled sheet carried on 28 August 1963. Where does Dr Martin Luther King Jr. appear—and if you look at Item 5, how many women were given a full keynote speech on the main programme?',
    wallLabel:
      'Look across the sharp horizontal fold crease down all eighteen items on this pocket sheet carried to the Lincoln Memorial on 28 August 1963. Dr King’s speech falls sixteenth—behind union leaders, clergy, and SNCC chairman John Lewis—while Item 5 pauses to salute six women fighters who were denied keynote slots on the main bill.',
    chapters: [
      {
        heading: '“For Jobs and Freedom” — The Coalition Behind the Speech',
        body:
          'Pop-history memories shrink 28 August 1963 down to one famous speech, yet the full programme exposes months of coalition craft by A. Philip Randolph and Bayard Rustin. Alongside ministers and student leader John Lewis stood trade-union chiefs—look closely at Item 7, where hasty printers even misspelt “United Automobile... Wokers of America”.',
      },
      {
        heading: 'Who Got the Microphone—and Who Didn’t',
        body:
          'Item 5’s “Tribute to Negro Women Fighters for Freedom” names Daisy Bates, Diane Nash Bevel, Myrlie Evers, Rosa Parks, Mrs Herbert Lee, and Gloria Richardson. All six had risked their lives organising campaigns—yet male march leaders gave none of them a main keynote speech, sparking fierce private debate that afternoon.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'us_civil_rights',
        lessonIndex: 3,
        title: 'US Civil Rights · Enquiry 4: Birmingham & March on Washington (1963)',
      },
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'usa',
        lessonIndex: 5,
        title: 'The USA, 1954–75 · KT 2.2: Birmingham, Selma & Civil Rights Laws',
      },
    ],
    connected: [
      { id: 'uscr_06', reason: 'Bristol’s bus colour bar fell on 28 August 1963, the exact day of this march' },
      { id: 'aor_06', reason: 'Compare disciplined coalition organisation with Britain’s Votes for Women campaign' },
    ],
  },

  uscr_05: {
    id: 'uscr_05',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1965,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '16 cm long · clear acrylic desk pen framed on black velvet',
    alt: 'Clear tapered White House desk pen stamped THE PRESIDENT – THE WHITE HOUSE mounted on black velvet above a typed slip citing S. 1564, August 6, 1965.',
    hook: 'One of over fifty pens used to turn Selma’s marches into federal law.',
    journeySummary: 'US Capitol, Washington, D.C.',
    location: { place: 'US Capitol, Washington, D.C., USA', coords: [-77.0091, 38.8899] },
    hideLabelPrompt:
      'Read the typed card mounted beneath this clear desk pen: “S. 1564, An Act to enforce the fifteenth amendment to the Constitution”. If the Fifteenth Amendment already gave Black men the vote in 1870, why was another federal law desperately needed ninety-five years later?',
    wallLabel:
      'Clear acrylic barrel stamped THE PRESIDENT – THE WHITE HOUSE, framed on black velvet beside a typed slip citing the Fifteenth Amendment of 1870. On 6 August 1965, Lyndon Johnson used over fifty Esterbrook pens to sign the Voting Rights Act—handing this one to pioneering Black journalist Ethel L. Payne after Selma’s marches broke literacy tests.',
    chapters: [
      {
        heading: 'Why Signing One Law Took Over Fifty Pens',
        body:
          'US presidents often sign major bills one tiny ink stroke at a time so each pen becomes a physical keepsake for the campaigners who forced change. That afternoon in Washington, Johnson passed pens to Martin Luther King Jr., Rosa Parks, and Ethel L. Payne—whose fearless reporting had carried Southern brutality into Northern newspapers.',
      },
      {
        heading: 'What Changed Overnight After 6 August 1965',
        body:
          'Southern states had dodged the 1870 Fifteenth Amendment for nearly a century using rigged “literacy tests” and poll intimidation—leaving under 3% of Selma’s Black adults registered to vote. The Voting Rights Act abolished literacy tests immediately and sent federal officials south; Black voter registration across Mississippi leaped from under 7% to almost 60% by 1968.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'us_civil_rights',
        lessonIndex: 4,
        title: 'US Civil Rights · Enquiry 5: Freedom Summer, Selma & the Vote',
      },
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'usa',
        lessonIndex: 5,
        title: 'The USA, 1954–75 · KT 2.2: Birmingham, Selma & Civil Rights Laws',
      },
    ],
    connected: [
      { id: 'uscr_04', reason: 'Shows how mass non-violent pressure forced federal lawmaking two years later' },
      { id: 'aor_06', reason: 'Compare the struggle for enforced voting rights across two democracies' },
    ],
  },

  uscr_06: {
    id: 'uscr_06',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1963,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '7.5 cm × 3.2 cm · smaller than a modern bank card',
    alt: 'Cream perforated Bristol Omnibus Co. Ltd. paper bus ticket stamped in purple ink for 1 shilling 3 pence, single fare, stage 26, 28 July.',
    hook: 'A pre-decimal bus ticket—and the British boycott won the day Dr King spoke.',
    journeySummary: 'Bristol, England',
    location: { place: 'Bristol, England', coords: [-2.5879, 51.4545] },
    hideLabelPrompt:
      'Look at the purple ink stamped onto this tiny pre-decimal paper slip: “BRISTOL OMNIBUS CO. LTD. · 1 SHILLINGS 3 PENCE · SINGLE”. Why did thousands of passengers in a British city deliberately walk miles instead of buying tickets like this in the summer of 1963?',
    wallLabel:
      'Stamped 1 SHILLINGS 3 PENCE · SINGLE in fading purple ink on cheap cream roll paper, tickets like this were cranked out by conductors’ chest-worn Setright machines across Bristol in 1963. To break an unwritten colour bar blocking Black and Asian crews, Bristolians boycotted these buses until the ban collapsed on 28 August 1963.',
    chapters: [
      {
        heading: 'From Montgomery to Bristol: Borrowing a Tactic',
        body:
          'When eighteen-year-old youth worker Guy Bailey was turned away from a Bristol Omnibus interview in April 1963 solely because he was Black, campaigners Paul Stephenson, Roy Hackett, Owen Henry, Audley Evans, and Prince Brown explicitly borrowed the Montgomery Bus Boycott playbook—urging locals and students not to board city buses.',
      },
      {
        heading: '28 August 1963 and the 1965 Race Relations Act',
        body:
          'After four months of lost fares and mounting public shame, the Bristol Omnibus Company surrendered and ended its colour bar on 28 August 1963—the exact same afternoon Martin Luther King Jr. addressed 250,000 people in Washington. Soon after, Bristol’s campaign fed directly into Britain’s first Race Relations Act (1965).',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'us_civil_rights',
        lessonIndex: 6,
        title: 'US Civil Rights · Enquiry 7: Global Protest — Bristol, Britain & Mexico City',
      },
      {
        badge: 'KS3 Britain',
        isGcse: false,
        unitId: 'post_war_britain',
        lessonIndex: 3,
        title: 'Post-War Britain · The 1963 Bristol Bus Boycott & Race Relations Laws',
      },
    ],
    connected: [
      { id: 'uscr_02', reason: 'Direct inspiration across the Atlantic: city buses boycotted to end segregation' },
      { id: 'uscr_04', reason: 'Both victories converged on 28 August 1963 across two continents' },
    ],
  },
};
