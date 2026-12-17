/**
 * Museum V2 — Curated Unit Sidecar: `interwar_ww2` (Remaining 4 Exhibits)
 * Paired with `iww2_02` (ARP Gas Rattle) and `iww2_06` (Hiroshima Watch, solemn) in `pilot_curated.js`.
 */

export const INTERWAR_WW2_CURATED = {
  iww2_01: {
    id: 'iww2_01',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1925,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~24 cm across · standard glazed porcelain dinner plate',
    alt: 'Glazed white porcelain dinner plate with a gold rim, hand-painted flower sprays, a bold black Cyrillic rim slogan, and a central red flag and star stamped КИМ.',
    hook: 'Gold-rimmed royal palace china repainted with Communist youth slogans for Soviet tables.',
    journeySummary: 'Leningrad · The British Museum, London',
    location: { place: 'Leningrad (Saint Petersburg), USSR', coords: [30.3351, 59.9343] },
    hideLabelPrompt:
      'Look at the delicate flowers and gold edge—then read the bold red banner stamped “КИМ” and the black Cyrillic letters sweeping round the rim. Why did Soviet artists paint revolutionary slogans straight onto luxury dining china in 1925?',
    wallLabel:
      'Delicate painted blossoms and a gilded rim frame a startling red banner stamped “КИМ” inside a five-pointed star. Designed by Sergei Chekhonin at Leningrad’s State Porcelain Factory in 1925, the dish reuses stacked blank plates left over from the former Imperial Porcelain Factory. Its sweeping Cyrillic slogan urges Communist Youth League members: “Through Leninist study into the ranks of the RCP(b).”',
    chapters: [
      {
        heading: 'From Imperial Blanks to Agitprop Dinnerware',
        body:
          'After the 1917 revolutions, Bolshevik artists inherited storerooms full of unmarked white porcelain at Petrograd’s former Imperial factory. Rather than discarding luxury china, painters led by Sergei Chekhonin over-glazed them with red stars, factory emblems, and party slogans—known as agitfarfor (“agitational porcelain”)—carrying single-party ideology onto dining tables and exhibition shelves.',
      },
      {
        heading: 'Exhibition Piece or Everyday Kitchen Plate?',
        body:
          'Although agitprop art aimed to reshape daily life, hand-painted gold-rimmed plates remained expensive collectors’ and exhibition wares—many sold abroad to earn foreign currency for the Soviet state. A surviving museum plate alone cannot prove whether ordinary families in 1925 ever ate supper off slogans or believed them.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'interwar_ww2',
        lessonIndex: 0,
        title: 'Interwar & WWII · Enquiry 1: Democracy vs Dictatorship in Interwar Europe',
      },
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'russia_soviet_union',
        lessonIndex: 7,
        title: 'Russia & the Soviet Union · The NEP, Youth Organisations & Agitprop Culture',
      },
    ],
    connected: [
      { id: 'aor_06', reason: 'Compare state slogans on porcelain with suffragette protest stamped onto coins' },
      { id: 'iww2_02', reason: 'Contrast 1920s single-party table propaganda with 1941 British civil defence' },
    ],
  },

  iww2_03: {
    id: 'iww2_03',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1940,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '5 cm copper block (~10 cm with glass leads) · fits in one palm',
    alt: 'Finned circular copper cavity magnetron with eight round drilled chambers and glass wire leads resting over 1941 handwritten physics sheets and a wavelength diagram labelled 9.1 cm.',
    hook: 'Eight drilled copper holes that shrank Allied radar onto night fighters and Atlantic warships.',
    journeySummary: 'Single site · Birmingham',
    location: { place: 'University of Birmingham, England', coords: [-1.9305, 52.4508] },
    hideLabelPrompt:
      'Count the eight neat round chambers drilled into this palm-sized copper block and spot the “9.1 cm” diagram inked underneath. How did a tiny metal ring from a Birmingham physics lab change night skies and Atlantic convoys?',
    wallLabel:
      'Eight cylindrical holes surround a silver cathode inside this palm-sized finned copper ring, resting on August 1941 calculations marked “9.1 cm”. Invented in February 1940 by John Randall and Harry Boot at the University of Birmingham, the cavity magnetron generated intense centimetre-wavelength microwaves—shrinking bulky coastal radar into sets compact enough for night-fighter noses and convoy-escort aircraft.',
    chapters: [
      {
        heading: 'From Chain Home Towers to Aircraft Noses',
        body:
          'During the 1940 Battle of Britain, tall coastal Chain Home masts spotted incoming Luftwaffe raids—yet their long-wave beams were too wide and the sets far too heavy to hunt single U-boat periscopes or night bombers. Drilling eight tiny resonators into solid copper multiplied microwave power dramatically, opening the door to airborne centimetre radar across 1941–1943.',
      },
      {
        heading: 'Why Wartime Science Crossed the Atlantic',
        body:
          'In September 1940 the secret Tizard Mission carried a hand-built British cavity magnetron in a black metal box across the Atlantic to American engineers, who mass-produced it alongside US radar sets. Even so, a silent lab prototype leaves out the WAAF plotters, aircrews, and convoy sailors who turned raw signals into victory.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'interwar_ww2',
        lessonIndex: 2,
        title: 'Interwar & WWII · Enquiry 3: 1940 Survival, Battle of Britain & The Blitz',
      },
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'interwar_ww2',
        lessonIndex: 3,
        title: 'Interwar & WWII · Enquiry 4: Battle of the Atlantic & Global Turning Points',
      },
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'warfare_british_society',
        lessonIndex: 12,
        title: 'Warfare & British Society · KT 4.1: Modern Weapons, Radar & Specialised Corps',
      },
    ],
    connected: [
      { id: 'iww2_02', reason: 'Pair university radar laboratories with street wardens’ wooden gas-warning rattles' },
      { id: 'iww2_04', reason: 'Both wartime devices began in Birmingham workshops before shaping Allied campaigns' },
    ],
  },

  iww2_04: {
    id: 'iww2_04',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1944,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '~5 cm long · fits neatly between thumb and forefinger',
    alt: 'Close-up side view of a small stamped brass D-Day cricket clicker with a flat lower steel spring blade showing a circular snap-dimple, an oval thumb groove on top, and a lanyard hole.',
    hook: 'A penny Birmingham toy snapper issued to D-Day paratroopers jumping into pitch darkness.',
    journeySummary: 'Birmingham-made · Normandy drop',
    location: { place: 'Sainte-Mère-Église Sector, Normandy, France', coords: [-1.317, 49.409] },
    hideLabelPrompt:
      'Look inside the arched brass shell at the flat lower steel spring blade with its round snap-dimple and the elongated thumb groove on top. There are no batteries or wires anywhere—so why did Allied paratroopers rely on this penny noise-maker before dawn on 6 June 1944?',
    wallLabel:
      'A flat steel spring blade stamped with a round snap-dimple runs along the base beneath a folded brass shell with an oval thumb groove and lanyard hole. Made in Birmingham by J. Hudson & Co. (Acme) as a children’s toy, thousands of these “cricket” clickers were issued to US 101st Airborne paratroopers before dropping behind Utah Beach on 5–6 June 1944—one click answered by two.',
    chapters: [
      {
        heading: 'Finding Friends in Flooded Normandy Hedgerows',
        body:
          'Anti-aircraft fire and low cloud scattered Allied paratroopers miles from their Normandy drop zones in pitch darkness. Shouting English passwords risked giving positions away to German patrols, whereas a crisp double “click-clack” sounded fleetingly like a countryside insect—allowing separated soldiers to identify allies before stepping out of the shadows.',
      },
      {
        heading: 'What a Single Pocket Clicker Leaves Unsaid',
        body:
          'This photographed example—recorded without an individual trooper’s name or museum accession tag—captures the split-second tension of 6 June 1944. Yet Operation Overlord only succeeded because years of Soviet attrition at Stalingrad, Allied victory in the 1943 Atlantic, and vast industrial logistics had already weakened German defences.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'interwar_ww2',
        lessonIndex: 3,
        title: 'Interwar & WWII · Enquiry 4: Global Turning Points — Stalingrad, El Alamein & D-Day',
      },
    ],
    connected: [
      { id: 'iww2_03', reason: 'Another compact Birmingham-made device that proved vital to Allied survival and victory' },
      { id: 'iww2_05', reason: 'Contrast D-Day combat signals with the Airgraph mail linking Commonwealth troops home' },
    ],
  },

  iww2_05: {
    id: 'iww2_05',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1943,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '~13 cm × 11 cm · shrunk on 16 mm film then printed pocket-sized',
    alt: '1943 Airgraph photographic letter form with striped borders, a Perth Western Australia circular postmark, handwritten address to F/O W. M. Wilson c/o R.A.A.F. Base Post Office Middle East, Shenton Park sender address, and cursive ink letter dated Nov 3rd 1943 signed by Edith Wilson.',
    hook: 'Shrunk onto 16 mm cinema film so 1,600 family letters weighed just five ounces.',
    journeySummary: '3 stops · Perth → Ceylon → Cairo (air corridor)',
    location: { place: 'Shenton Park, Perth, Western Australia', coords: [115.805, -31.961] },
    hideLabelPrompt:
      'Read the striped border, the “Nov 3rd 1943” date line beside the Western Australia postmark, and the warning box: “The name and address must not be typewritten.” Why were millions of ordinary Commonwealth letters photographed onto tiny cinema film strips before crossing oceans?',
    wallLabel:
      'Diagonal striped borders frame a November 1943 Western Australia postmark and Edith Wilson’s handwritten address to her airman son, “F/O W. M. Wilson, c/o R.A.A.F. Base Post Office, Middle East,” written from Perth on 3 November 1943. Photographed onto 16 mm microfilm so 1,600 letters weighed barely five ounces, Airgraphs saved cargo space before being enlarged near the front.',
    chapters: [
      {
        heading: 'Keeping 330 Million Commonwealth Letters Moving',
        body:
          'With troopships and long-range aircraft packed with fuel, ammunition, and medical supplies, ordinary paper sacks took up far too much weight. Between 1941 and 1945 the Airgraph system carried over 330 million letters across Britain, Australia, India, Kenya, Canada, and Egypt—sustaining morale with family news, parcels, and gentle warnings not to overspend on stockings.',
      },
      {
        heading: 'Whose Voices Are Missing From Surviving Mail',
        body:
          'Edith Wilson’s warm letter from Perth shows Dominion family life in vivid detail—yet postal archives do not represent every Empire experience equally. Few surviving Airgraphs record the desperation of Bengali families during the 1943 famine or the unequal pay and racial barriers faced by African, Indian, and Caribbean volunteers.',
      },
    ],
    journey: {
      title: '1943 Empire Airgraph Air Corridor',
      subtitle:
        'Posted in Perth on 3 November 1943. Australian Airgraphs were microfilmed by Kodak in Melbourne, flown non-stop across the Indian Ocean from Perth to Ceylon on Qantas “Double Sunrise” Catalina flying boats, and carried onward by air to Cairo (exact aircraft manifest unrecorded).',
      mainCallout: {
        text: 'Indicative 1943 Airgraph air corridor (Perth → Ceylon → Cairo)',
        coords: [86.0, -5.0],
      },
      mainWaypoints: [
        [
          [115.805, -31.961],
          [105.0, -21.0],
          [92.0, -8.0],
          [80.32, 5.99],
        ],
        [
          [80.32, 5.99],
          [73.0, 15.0],
          [67.0, 24.8],
          [56.0, 26.5],
          [47.5, 29.8],
          [38.0, 30.2],
          [31.2357, 30.0444],
        ],
      ],
      stops: [
        {
          label: '1. Shenton Park Postmark',
          place: 'Perth, Western Australia',
          coords: [115.805, -31.961],
          date: '3 Nov 1943',
          note: 'Written by Edith Wilson at 98 Herbert Rd; Australian Airgraphs were microfilmed in Melbourne before departing Perth across the Indian Ocean.',
        },
        {
          label: '2. Koggala / Colombo (Approx.)',
          place: 'Ceylon (Sri Lanka)',
          coords: [80.32, 5.99],
          date: 'Nov 1943',
          uncertainty: 'approximate',
          note: 'Non-stop 24–32 hour Qantas “Double Sunrise” Catalina flying-boat landing point linking Australia to the Allied air network.',
        },
        {
          label: '3. RAAF Base Post Office (Approx.)',
          place: 'Cairo / Middle East Base',
          coords: [31.2357, 30.0444],
          date: 'Nov 1943',
          uncertainty: 'approximate',
          note: 'Enlarged back onto paper for F/O W. M. Wilson via the Allied India–Persian Gulf–Cairo air link.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'interwar_ww2',
        lessonIndex: 4,
        title: 'Interwar & WWII · Enquiry 5: Global Empire & Commonwealth Forces in WWII',
      },
    ],
    connected: [
      { id: 'iww2_04', reason: 'Pair a distant mother’s Airgraph letter with paratroopers fighting across Europe' },
      { id: 'iww2_02', reason: 'Compare Home Front civil defence in London with Australian families writing overseas' },
    ],
  },
};
