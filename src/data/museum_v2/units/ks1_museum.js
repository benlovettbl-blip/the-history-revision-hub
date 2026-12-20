/**
 * Museum V2 — Key Stage 1 (Years 1–2, Ages 5–7) Object Museum ("Our Handling Table")
 * HistoryStep (historystep.co.uk)
 *
 * 24 Eyes-First verified, 100% commercial-cleared museum objects across all 6 KS1 units
 * (4 objects per unit):
 *  - ks1_toys_homes_seaside (Year 1 · Living Memory)
 *  - ks1_great_fire_of_london (Year 2 · 1666)
 *  - ks1_nurses_who_changed_history (Year 2 · 1854–1860)
 *  - ks1_pioneers_flight_exploration (Year 2 · 1903–1969)
 *  - ks1_castles_and_monarchs (Year 1 · 1066–Today)
 *  - ks1_local_history_doorstep (Year 1 · Local Clues)
 *
 * Design rules:
 *  - wallLabel <= 28 words (calm early-reader phrasing, zero academic jargon)
 *  - lookTouchWonder prompts <= 10 words each (tactile carpet & desk talk)
 *  - Strict KS1 safeguarding: lessons & connected links stay 100% inside ks1_*
 *  - Zero "Hinge", "Provenance", "SEN", or "Exam" labels anywhere
 */

export const KS1_MUSEUM_UNIT_METAS = {
  ks1_toys_homes_seaside: {
    unitId: 'ks1_toys_homes_seaside',
    title: 'Toys, Homes & Holidays',
    shortTitle: 'Toys & Homes',
    yearGroup: 'Year 1',
    keyStage: 'KS1',
    era: '1950s–Today',
  },
  ks1_great_fire_of_london: {
    unitId: 'ks1_great_fire_of_london',
    title: 'The Great Fire of London',
    shortTitle: 'Great Fire (1666)',
    yearGroup: 'Year 2',
    keyStage: 'KS1',
    era: '1666',
  },
  ks1_nurses_who_changed_history: {
    unitId: 'ks1_nurses_who_changed_history',
    title: 'Nurses & Healers',
    shortTitle: 'Nurses & Healers',
    yearGroup: 'Year 2',
    keyStage: 'KS1',
    era: '1854–1860',
  },
  ks1_pioneers_flight_exploration: {
    unitId: 'ks1_pioneers_flight_exploration',
    title: 'Pioneers of Flight',
    shortTitle: 'Flight & Moon',
    yearGroup: 'Year 2',
    keyStage: 'KS1',
    era: '1903–1969',
  },
  ks1_castles_and_monarchs: {
    unitId: 'ks1_castles_and_monarchs',
    title: 'Castles, Kings & Queens',
    shortTitle: 'Castles & Crowns',
    yearGroup: 'Year 1',
    keyStage: 'KS1',
    era: '1066–Today',
  },
  ks1_local_history_doorstep: {
    unitId: 'ks1_local_history_doorstep',
    title: 'History on Our Doorstep',
    shortTitle: 'Our Doorstep',
    yearGroup: 'Year 1',
    keyStage: 'KS1',
    era: '1813–Today',
  },
};

export const KS1_MUSEUM_CURATED = {
  /* ========================================================================
     1. TOYS, HOMES & HOLIDAYS IN LIVING MEMORY (Year 1)
     ======================================================================== */
  ks1_toys_01: {
    id: 'ks1_toys_01',
    unitId: 'ks1_toys_homes_seaside',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_toys_homes_seaside.title,
    yearGroup: 'Year 1',
    lessonIndex: 1,
    title: 'Wind-Up Tin Toy Car',
    date: 'c. 1930s–1950s',
    dateTag: 'Living Memory',
    timeBucket: 'Living Memory',
    sortYear: 1945,
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Living Memory',
    keyStage: 'KS1',
    image: '/units/ks1_toys_homes_seaside/assets/tin_toy_car.jpg',
    alt: 'Blue and cream painted tinplate clockwork toy car with a silver roof rack, spoked metal wheels, and a small winding keyhole on its side.',
    archiveName: 'Deventer Toy Museum (CC0)',
    archiveUrl: '',
    institutionType: 'museum',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Fits on a child’s two open hands',
    hook: 'No batteries needed — just turn a metal key to make it zoom!',
    hideLabelPrompt: 'Spot the tiny round hole near the wheel. How did children make this blue car move without batteries?',
    wallLabel:
      'Long before plastic battery cars, toy makers pressed thin painted tin into bright little vehicles. Children turned a metal key to wind a spring inside and let it zoom!',
    lookTouchWonder: {
      look: 'Spot the shiny silver rack on the white roof.',
      touch: 'Would thin painted tin feel cold, smooth, or soft?',
      wonder: 'What kind of noise did it make across the floor?',
    },
    grownUpNote:
      'Early-to-mid 20th-century clockwork tin car at Deventer Toy Museum. Class Discussion: How is this metal toy different from a plastic toy today?',
    chapters: [
      {
        heading: 'How Clockwork Toys Moved',
        body: 'Inside this tin car sits a coiled metal spring. Turning a tiny key twisted the spring tight, and letting go spun the wheels across the carpet.',
      },
    ],
    journey: null,
    journeySummary: 'Toy Shelf · 1930s–1950s',
    location: { place: 'European Toy Museum', coords: [6.1552, 52.255] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_toys_homes_seaside',
        lessonIndex: 1,
        title: 'Lesson 2 · Toys From Long Ago',
      },
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_toys_homes_seaside',
        lessonIndex: 2,
        title: 'Lesson 3 · Wood, Tin & Plastic',
      },
    ],
    connected: [
      { id: 'ks1_toys_02', reason: 'Compare a cold tin car with a soft stitched teddy bear' },
      { id: 'ks1_toys_03', reason: 'See what else sat in a 1950s family front room' },
    ],
  },

  ks1_toys_02: {
    id: 'ks1_toys_02',
    unitId: 'ks1_toys_homes_seaside',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_toys_homes_seaside.title,
    yearGroup: 'Year 1',
    lessonIndex: 2,
    title: 'Button-in-Ear Teddy Bear',
    date: '1903 Design (Replica)',
    dateTag: 'Old Toy Design',
    timeBucket: 'Long Ago',
    sortYear: 1903,
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Living Memory',
    keyStage: 'KS1',
    image: '/units/ks1_toys_homes_seaside/assets/teddy_bear_1903.jpg',
    alt: 'Brown fluffy mohair jointed teddy bear with stitched paws, black nose, and a small shiny brass button pinned inside its ear.',
    archiveName: 'Steiff 1903 Replica Archive (CC BY-SA 4.0)',
    archiveUrl: '',
    institutionType: 'museum',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'About as tall as a picture book',
    hook: 'A fluffy stitched bear with a tiny shiny button tucked in its ear.',
    hideLabelPrompt: 'Look closely at the bear’s right ear. Why did the toy maker pin a tiny shiny button there?',
    wallLabel:
      'Over a hundred years ago, Margarete Steiff’s workshop began making jointed bears with soft goat-hair fur. They clipped a metal button in each ear as their special mark.',
    lookTouchWonder: {
      look: 'Find the shiny gold button inside the bear’s ear.',
      touch: 'Would stiff old stuffed fur feel firmer than your teddy?',
      wonder: 'Why do children still love teddy bears today?',
    },
    grownUpNote:
      'Modern faithful replica of a 1903 Steiff cinnamon mohair bear (honestly labelled as a replica). Class Discussion: What stays the same about cuddly toys from then to now?',
    chapters: [
      {
        heading: 'What Was Inside Old Teddies?',
        body: 'Early teddy bears were stuffed tightly with wood shavings rather than soft modern foam, so they felt firmer and heavier to hug.',
      },
    ],
    journey: null,
    journeySummary: '1903 Toy Design',
    location: { place: 'Giengen, Germany', coords: [10.245, 48.622] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_toys_homes_seaside',
        lessonIndex: 1,
        title: 'Lesson 2 · Toys From Long Ago',
      },
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_toys_homes_seaside',
        lessonIndex: 2,
        title: 'Lesson 3 · Wood, Tin & Plastic',
      },
    ],
    connected: [
      { id: 'ks1_toys_01', reason: 'Compare soft stitched fur with painted metal tin' },
      { id: 'ks1_local_02', reason: 'See what children used at school in the same era' },
    ],
  },

  ks1_toys_03: {
    id: 'ks1_toys_03',
    unitId: 'ks1_toys_homes_seaside',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_toys_homes_seaside.title,
    yearGroup: 'Year 1',
    lessonIndex: 3,
    title: '1950s Box Television Set',
    date: 'Early 1950s',
    dateTag: 'Living Memory',
    timeBucket: 'Living Memory',
    sortYear: 1953,
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Living Memory',
    keyStage: 'KS1',
    image: '/units/ks1_toys_homes_seaside/assets/tv_1950s.jpg',
    alt: 'Black-and-white photograph of a small boxy 1950s television set on a wooden table with five round dials beneath its curved glass screen.',
    archiveName: 'Living Memory Home Archive (CC BY-SA 2.0)',
    archiveUrl: '',
    institutionType: 'database',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    tone: 'standard',
    scale: 'Tiny screen inside a big wooden box',
    hook: 'No remote control, no colour — just five twisty dials in a wooden box!',
    hideLabelPrompt: 'Count the round knobs under the little glass screen. Why did someone have to stand up to change the channel?',
    wallLabel:
      'In the 1950s, a family television sat in a heavy wooden box with a small black-and-white screen. There was no remote — you walked over and turned the knobs!',
    lookTouchWonder: {
      look: 'Count the round dials underneath the curved screen.',
      touch: 'Imagine twisting a clicky plastic knob to change channels.',
      wonder: 'What did families watch together on a tiny screen?',
    },
    grownUpNote:
      'Original early-1950s domestic photograph showing a boxy television on a wooden stand. Class Discussion: How is watching a show today different from the 1950s?',
    chapters: [
      {
        heading: 'Black and White Pictures Only',
        body: 'Families in the 1950s gathered close to a small grey-and-white screen with only one or two channels and no pause button.',
      },
    ],
    journey: null,
    journeySummary: '1950s Living Room',
    location: { place: 'Britain, 1950s', coords: [-1.47, 52.8] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_toys_homes_seaside',
        lessonIndex: 3,
        title: 'Lesson 4 · Inside Old Homes',
      },
    ],
    connected: [
      { id: 'ks1_toys_04', reason: 'Another 1950s home machine with a twisty dial' },
      { id: 'ks1_toys_01', reason: 'See the toys children played with in the same room' },
    ],
  },

  ks1_toys_04: {
    id: 'ks1_toys_04',
    unitId: 'ks1_toys_homes_seaside',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_toys_homes_seaside.title,
    yearGroup: 'Year 1',
    lessonIndex: 3,
    title: 'British Black Rotary Telephone',
    date: 'c. 1950s–1960s',
    dateTag: 'Living Memory',
    timeBucket: 'Living Memory',
    sortYear: 1958,
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Living Memory',
    keyStage: 'KS1',
    image: '/images/ks1_toys_homes_seaside/museum/gpo_332_bakelite_telephone.jpg',
    alt: 'Glossy black British GPO 332 rotary dial telephone with shiny chrome finger holes, coiled cord, and central card reading ENTERPRISE 1193.',
    archiveName: 'British GPO 332 Specimen (Public Domain)',
    archiveUrl: '',
    institutionType: 'museum',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Heavy black phone plugged into the wall',
    hook: 'Put one finger in a shiny hole, spin the wheel, and listen to it whirr!',
    hideLabelPrompt: 'Where are the buttons on this black phone? How do you think people rang their friends?',
    wallLabel:
      'Before touchscreen phones, British homes had heavy black Bakelite telephones joined to the wall by a wire. You poked a finger into the silver wheel and spun each number.',
    lookTouchWonder: {
      look: 'Find the shiny silver holes on the round dial.',
      touch: 'Picture lifting a heavy, smooth black handset to your ear.',
      wonder: 'Could you carry this phone in your coat pocket?',
    },
    grownUpNote:
      'Authentic British General Post Office (GPO) 332 black Bakelite telephone from the 1950s–60s. Class Discussion: What can a modern phone do that this phone could never do?',
    chapters: [
      {
        heading: 'Connected by a Curly Wire',
        body: 'Because this telephone was plugged into the hallway wall, nobody could take it outside or send text messages — you stood by the wall to chat!',
      },
    ],
    journey: null,
    journeySummary: 'British Hallway · 1950s–1960s',
    location: { place: 'London, Britain', coords: [-0.1276, 51.5072] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_toys_homes_seaside',
        lessonIndex: 3,
        title: 'Lesson 4 · Inside Old Homes',
      },
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_toys_homes_seaside',
        lessonIndex: 5,
        title: 'Lesson 6 · Living-Memory Detective!',
      },
    ],
    connected: [
      { id: 'ks1_toys_03', reason: 'Compare this rotary phone with a 1950s dial TV' },
      { id: 'ks1_local_01', reason: 'Another way people sent messages across Britain' },
    ],
  },

  /* ========================================================================
     2. THE GREAT FIRE OF LONDON, 1666 (Year 2)
     ======================================================================== */
  ks1_gfol_01: {
    id: 'ks1_gfol_01',
    unitId: 'ks1_great_fire_of_london',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_great_fire_of_london.title,
    yearGroup: 'Year 2',
    lessonIndex: 3,
    title: 'Stitched Leather Fire Bucket',
    date: '1600s Style (1936 Drawing)',
    dateTag: '1666 Firefighting',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1666,
    wing: 'Everyday Life',
    era: 'early_modern',
    eraLabel: '1666 · Long Ago',
    keyStage: 'KS1',
    image: '/units/ks1_great_fire_of_london/assets/leather_fire_bucket_historic.jpg',
    alt: 'Museum watercolour drawing of a dark stitched leather fire bucket with copper-brown lining, iron handle rings, and the name SMITH painted on the front.',
    archiveName: 'National Gallery of Art, Washington (CC0)',
    archiveUrl: 'https://www.nga.gov/',
    institutionType: 'museum',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Tall enough to hold a heavy splash of river water',
    hook: 'In 1666 there were no fire hoses — just stitched leather buckets passed hand to hand!',
    hideLabelPrompt: 'Look at the letters painted on the front and the stitches at the bottom. Why was this bucket made of leather?',
    wallLabel:
      'In 1666, Londoners did not have plastic buckets or modern fire engines. Neighbours stood in long lines, passing tough stitched leather buckets full of river water.',
    lookTouchWonder: {
      look: 'Spot the row of stitches around the bottom edge.',
      touch: 'Imagine how heavy a leather bucket felt when full!',
      wonder: 'Why did the owner paint their name on the front?',
    },
    grownUpNote:
      'Honest specimen note: a 1936 watercolour study by Erwin Schwabe recording a real antique leather fire bucket (same style as 1666 London parish buckets). Class Discussion: Why was a bucket chain slow against a fast wind?',
    chapters: [
      {
        heading: 'Why Leather Instead of Wood?',
        body: 'Thick cowhide leather was tough, waterproof when sealed with pitch, and did not crack or smash if dropped in a hurry during a fire.',
      },
    ],
    journey: null,
    journeySummary: '1666 Bucket Chains',
    location: { place: 'London, England', coords: [-0.085, 51.51] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_great_fire_of_london',
        lessonIndex: 3,
        title: 'Lesson 4 · Buckets, Hooks & Firebreaks!',
      },
    ],
    connected: [
      { id: 'ks1_gfol_02', reason: 'See the giant iron hooks used beside leather buckets' },
      { id: 'ks1_gfol_03', reason: 'Compare a bucket with an early hand-pumped water tub' },
    ],
  },

  ks1_gfol_02: {
    id: 'ks1_gfol_02',
    unitId: 'ks1_great_fire_of_london',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_great_fire_of_london.title,
    yearGroup: 'Year 2',
    lessonIndex: 3,
    title: 'Iron Fire Hooks & Chains',
    date: '1600s English Parish Style',
    dateTag: '1666 Firefighting',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1667,
    wing: 'Everyday Life',
    era: 'early_modern',
    eraLabel: '1666 · Long Ago',
    keyStage: 'KS1',
    image: '/units/ks1_great_fire_of_london/assets/fire_hook_historic.jpg',
    alt: 'Two long curved black iron fire hooks with heavy dangling iron chains mounted high on a white English church porch wall.',
    archiveName: 'English Parish Church Porch (Geograph CC BY-SA 2.0)',
    archiveUrl: '',
    institutionType: 'database',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Fixed onto long wooden poles taller than a house',
    hook: 'How did huge iron hooks help stop flames jumping from house to house?',
    hideLabelPrompt: 'Look at the sharp curved hooks and heavy chains. Why were tools like these kept ready inside old church porches?',
    wallLabel:
      'When water could not stop the Great Fire, helpers lashed giant iron hooks to long poles. Teams tugged wooden houses down to make a clear gap — a firebreak!',
    lookTouchWonder: {
      look: 'Follow the long dark iron chains hanging from each hook.',
      touch: 'Feel how heavy and cold forged iron would be to lift.',
      wonder: 'How many grown-ups did it take to pull one roof down?',
    },
    grownUpNote:
      'Real historic English iron fire hooks preserved in an English parish church porch (kept there so whole streets knew where to fetch them). Class Discussion: Why did making an empty gap stop the fire?',
    chapters: [
      {
        heading: 'Making a Firebreak Gap',
        body: 'Fire needs fuel to keep burning. Pulling wooden houses down left an empty space so flames ran out of dry wood to jump across.',
      },
    ],
    journey: null,
    journeySummary: 'English Parish Porch',
    location: { place: 'England', coords: [-0.085, 51.51] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_great_fire_of_london',
        lessonIndex: 3,
        title: 'Lesson 4 · Buckets, Hooks & Firebreaks!',
      },
    ],
    connected: [
      { id: 'ks1_gfol_01', reason: 'See the leather buckets used in the same streets' },
      { id: 'ks1_gfol_03', reason: 'See the new brass water pump built right after 1666' },
    ],
  },

  ks1_gfol_03: {
    id: 'ks1_gfol_03',
    unitId: 'ks1_great_fire_of_london',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_great_fire_of_london.title,
    yearGroup: 'Year 2',
    lessonIndex: 4,
    title: '1670s Brass Hand-Pump Tub',
    date: '1670s',
    dateTag: 'After 1666',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1675,
    wing: 'Science & Health',
    era: 'early_modern',
    eraLabel: '1666 · Long Ago',
    keyStage: 'KS1',
    image: '/units/ks1_great_fire_of_london/assets/keeling_17th_c_fire_engine.jpg',
    alt: 'Antique wooden barrel tub holding an upright grey-patinated brass hand-pump cylinder bolted to the floor with two iron pump handles.',
    archiveName: 'John Keeling of Blackfriars Engine (CC BY-SA 3.0)',
    archiveUrl: '',
    institutionType: 'museum',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'As wide as a large wooden garden barrel',
    hook: 'A giant wooden water tub with a brass squirt bolted right inside!',
    hideLabelPrompt: 'Spot the brass pipe standing up inside the wooden barrel. What happened when helpers poured water in and pumped?',
    wallLabel:
      'Just years after the Great Fire, London maker John Keeling built this wooden water tub with a strong brass pump inside. Helpers poured buckets in and pumped water upwards!',
    lookTouchWonder: {
      look: 'Spot the wooden planks curving round the outside tub.',
      touch: 'Imagine pumping the iron handles up and down fast!',
      wonder: 'Why did Londoners invent better pumps after 1666?',
    },
    grownUpNote:
      'Surviving 1670s English fire engine made by John Keeling of Blackfriars, London — built in the decade straight after 1666. Class Discussion: How is this early water tub different from a modern red fire engine?',
    chapters: [
      {
        heading: 'How London Changed After the Fire',
        body: 'After 1666, Londoners rebuilt wider streets in brick and stone — and engineers like John Keeling built stronger brass water pumps to keep homes safer.',
      },
    ],
    journey: null,
    journeySummary: 'Blackfriars, London · 1670s',
    location: { place: 'Blackfriars, London', coords: [-0.104, 51.512] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_great_fire_of_london',
        lessonIndex: 3,
        title: 'Lesson 4 · Buckets, Hooks & Firebreaks!',
      },
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_great_fire_of_london',
        lessonIndex: 5,
        title: 'Lesson 6 · Remembering 1666',
      },
    ],
    connected: [
      { id: 'ks1_gfol_01', reason: 'Bucket chains poured water straight into tubs like this' },
      { id: 'ks1_gfol_04', reason: 'See an everyday clay jug from 1600s London homes' },
    ],
  },

  ks1_gfol_04: {
    id: 'ks1_gfol_04',
    unitId: 'ks1_great_fire_of_london',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_great_fire_of_london.title,
    yearGroup: 'Year 2',
    lessonIndex: 0,
    title: 'Bearded-Face Clay Jug',
    date: '1600s',
    dateTag: '1666 Everyday Life',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1660,
    wing: 'Everyday Life',
    era: 'early_modern',
    eraLabel: '1666 · Long Ago',
    keyStage: 'KS1',
    image: '/images/ks1_great_fire_of_london/museum/bartmann_stoneware_jug_17c.jpg',
    alt: 'Round speckled brown salt-glazed stoneware jug with a grumpy bearded face moulded near the neck and a round badge on its front.',
    archiveName: 'The Metropolitan Museum of Art, New York (CC0)',
    archiveUrl: 'https://www.metmuseum.org/',
    institutionType: 'museum',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'About the height of a school milk carton',
    hook: 'Look under the spout — a funny bearded face is staring right back at you!',
    hideLabelPrompt: 'Zoom in under the jug’s neck. What surprise did the potter press into the wet clay?',
    wallLabel:
      'Before plastic bottles existed, Londoners poured drinks from tough brown stoneware jugs like this. Potters pressed a funny bearded face right onto the clay neck!',
    lookTouchWonder: {
      look: 'Spot the wide eyes and beard right under the rim.',
      touch: 'Would bumpy glazed clay feel smooth, shiny, or furry?',
      wonder: 'Why did clay jugs survive fire better than wooden cups?',
    },
    grownUpNote:
      '17th-century Frechen Bartmann stoneware jug at The Met (CC0). Thousands of identical jugs were shipped up the Thames and used in 1666 London kitchens and shops. Class Discussion: What clues do surviving clay pots tell us about 1666 homes?',
    chapters: [
      {
        heading: 'Why Pots Survived 1666',
        body: 'Wooden spoons and cloth burned easily in 1666, while hard baked stoneware jugs survived buried under ash — giving archaeologists real clues to 1666 kitchens.',
      },
    ],
    journey: null,
    journeySummary: '1600s Kitchen & River Trade',
    location: { place: 'London & Rhine Trade', coords: [-0.085, 51.51] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_great_fire_of_london',
        lessonIndex: 0,
        title: 'Lesson 1 · London Long Ago (1666)',
      },
    ],
    connected: [
      { id: 'ks1_gfol_01', reason: 'See what people carried water in during 1666' },
      { id: 'ks1_nurses_03', reason: 'Compare this clay jug with a heavy bronze mixing bowl' },
    ],
  },

  /* ========================================================================
     3. NURSES & HEALERS WHO CHANGED HISTORY (Year 2)
     ======================================================================== */
  ks1_nurses_01: {
    id: 'ks1_nurses_01',
    unitId: 'ks1_nurses_who_changed_history',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_nurses_who_changed_history.title,
    yearGroup: 'Year 2',
    lessonIndex: 2,
    title: '1860 Glass & Tin Night Lantern',
    date: '1860',
    dateTag: 'Victorian Era',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1860,
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Victorian Era',
    keyStage: 'KS1',
    image: '/images/ks1_nurses_who_changed_history/museum/hand_lantern_1860_smithsonian.jpg',
    alt: 'Clear glass 1860 oil lantern with dark pierced tin top, brass base with diamond vents, curved red arm hook, and woven cloth strap.',
    archiveName: 'Cooper Hewitt, Smithsonian Design Museum (Public Domain)',
    archiveUrl: 'https://www.si.edu/',
    institutionType: 'museum',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'About as tall as a watering can',
    hook: 'No light switches in 1854 — just a tiny glowing flame safely inside glass!',
    hideLabelPrompt: 'Spot the little diamond holes around the metal top and bottom. Why did a night lantern need glass AND tiny air holes?',
    wallLabel:
      'In Victorian times there were no electric hospital lights. Night helpers carried glass lanterns like this 1860 lamp so a tiny flame stayed safe from draughts.',
    lookTouchWonder: {
      look: 'Spot the diamond air holes around the dark metal top.',
      touch: 'Imagine slipping the cloth strap over your arm at night.',
      wonder: 'How did Florence Nightingale’s glowing lamp comfort sick soldiers?',
    },
    grownUpNote:
      'Honest specimen note: an 1860 tin, brass, and glass handheld lantern from the Smithsonian (same era as Florence Nightingale’s night rounds at Scutari). Class Discussion: Why did soldiers call Florence "The Lady with the Lamp"?',
    chapters: [
      {
        heading: 'Safe Light in the Dark',
        body: 'The clear glass shielded the little flame from blowing out in cold corridors, while the tiny diamond holes let fresh air in so the lamp kept glowing.',
      },
    ],
    journey: null,
    journeySummary: '1860 Night Lantern',
    location: { place: 'Victorian Era (1860)', coords: [-0.1276, 51.5072] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_nurses_who_changed_history',
        lessonIndex: 2,
        title: 'Lesson 3 · The Lamp at Scutari',
      },
    ],
    connected: [
      { id: 'ks1_nurses_04', reason: 'See Florence Nightingale’s colourful picture chart' },
      { id: 'ks1_nurses_02', reason: 'See a Victorian leather medicine case from the same era' },
    ],
  },

  ks1_nurses_02: {
    id: 'ks1_nurses_02',
    unitId: 'ks1_nurses_who_changed_history',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_nurses_who_changed_history.title,
    yearGroup: 'Year 2',
    lessonIndex: 0,
    title: 'Victorian Leather Medicine Case',
    date: '1800s',
    dateTag: 'Victorian Era',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1855,
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Victorian Era',
    keyStage: 'KS1',
    image: '/units/ks1_nurses_who_changed_history/assets/medicine_bottles_old.jpg',
    alt: 'Round dark green patterned leather Victorian case stamped in gold letters reading MEDICINE GLASS AND MINIM MEASURE.',
    archiveName: 'Victorian Medical Collection (CC BY 4.0)',
    archiveUrl: '',
    institutionType: 'museum',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Small enough to fit neatly inside a nurse’s pocket',
    hook: 'A tiny green leather box that kept fragile medicine glasses safe on long trips!',
    hideLabelPrompt: 'Read the shiny gold words stamped on the green lid. What tiny breakable thing lived safely inside?',
    wallLabel:
      'Long ago, doctors and nurses travelled with small measuring glasses tucked inside padded leather cases. A minim was one single careful drop of medicine!',
    lookTouchWonder: {
      look: 'Spot the criss-cross pattern pressed into the green leather.',
      touch: 'Imagine twisting open a snug little round leather lid.',
      wonder: 'Why did healers measure medicine drop by drop?',
    },
    grownUpNote:
      'Victorian embossed leather case labelled "Medicine Glass and Minim Measure". Class Discussion: How do nurses today keep medicines safe and measured cleanly?',
    chapters: [
      {
        heading: 'What Was a “Minim”?',
        body: 'In Victorian times, a minim meant one tiny drop — reminding nurses to measure every dose carefully so patients stayed safe.',
      },
    ],
    journey: null,
    journeySummary: 'Victorian Medicine Kit',
    location: { place: 'Britain, 1800s', coords: [-0.1276, 51.5072] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_nurses_who_changed_history',
        lessonIndex: 0,
        title: 'Lesson 1 · Old & New Hospitals',
      },
    ],
    connected: [
      { id: 'ks1_nurses_03', reason: 'See how Mary Seacole mixed soothing herbs' },
      { id: 'ks1_nurses_01', reason: 'See the night lantern nurses carried in the dark' },
    ],
  },

  ks1_nurses_03: {
    id: 'ks1_nurses_03',
    unitId: 'ks1_nurses_who_changed_history',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_nurses_who_changed_history.title,
    yearGroup: 'Year 2',
    lessonIndex: 4,
    title: 'Bronze Herb-Grinding Bowl',
    date: '1766–1788',
    dateTag: 'Herbal Medicine',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1780,
    wing: 'Science & Health',
    era: 'early_modern',
    eraLabel: '1700s–1800s',
    keyStage: 'KS1',
    image: '/images/ks1_nurses_who_changed_history/museum/bronze_apothecary_mortar_pestle.jpg',
    alt: 'Heavy dark bronze mortar bowl with a raised band of shells and leaves around the middle and a solid bronze pestle resting inside.',
    archiveName: 'Wellcome Collection, London (CC BY 4.0)',
    archiveUrl: 'https://wellcomecollection.org/',
    institutionType: 'museum',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Heavy metal bowl the size of a big teacup',
    hook: 'Crush dried leaves, bark, and spices into soothing herbal mixes!',
    hideLabelPrompt: 'Look at the heavy metal stick sitting inside this thick bronze bowl. What job did healers do with both pieces?',
    wallLabel:
      'Before factory-made pills, healers like Mary Seacole crushed herbs and spices in heavy bowls called mortars. The solid stick inside — a pestle — ground leaves into smooth medicine.',
    lookTouchWonder: {
      look: 'Spot the little shell shapes raised around the middle.',
      touch: 'Would solid bronze feel very heavy or feather-light?',
      wonder: 'What warm smells filled Mary Seacole’s kitchen?',
    },
    grownUpNote:
      'Authentic 1766–1788 English bronze mortar and pestle at Wellcome Collection (same tool used by 19th-century doctresses and apothecaries like Mary Seacole). Class Discussion: How did Mary Seacole help sick soldiers at the British Hotel?',
    chapters: [
      {
        heading: 'Mary Seacole’s Jamaican Knowledge',
        body: 'Mary Seacole learned traditional herbal healing from her mother in Jamaica, blending warm soups, clean blankets, and gentle plant remedies to care for sick travellers and soldiers.',
      },
    ],
    journey: null,
    journeySummary: 'Wellcome Collection · London',
    location: { place: 'London, England', coords: [-0.1339, 51.5259] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_nurses_who_changed_history',
        lessonIndex: 3,
        title: 'Lesson 4 · Meet Mary Seacole',
      },
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_nurses_who_changed_history',
        lessonIndex: 4,
        title: 'Lesson 5 · The British Hotel',
      },
    ],
    connected: [
      { id: 'ks1_nurses_02', reason: 'Compare herbal mixing with Victorian measuring drops' },
      { id: 'ks1_nurses_04', reason: 'Compare Mary Seacole’s care with Florence Nightingale’s charts' },
    ],
  },

  ks1_nurses_04: {
    id: 'ks1_nurses_04',
    unitId: 'ks1_nurses_who_changed_history',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_nurses_who_changed_history.title,
    yearGroup: 'Year 2',
    lessonIndex: 2,
    title: 'Florence’s Number Flower Chart',
    date: '1858',
    dateTag: 'Victorian Era',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1858,
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Victorian Era',
    keyStage: 'KS1',
    image: '/units/ks1_nurses_who_changed_history/assets/nightingale_rose_diagram.jpg',
    alt: 'Florence Nightingale’s 1858 printed page showing two colourful circular charts with pale blue, pink, and grey wedges comparing 1854–55 and 1855–56.',
    archiveName: '1858 Printed Chart (Public Domain)',
    archiveUrl: '',
    institutionType: 'museum',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Fold-out double page from an 1858 book',
    hook: 'Florence loved maths so much she turned numbers into a clever picture!',
    hideLabelPrompt: 'Compare the big blue shape on the right with the tiny blue shape on the left. What changed when hospitals got clean?',
    wallLabel:
      'Florence Nightingale was not only a nurse — she was a brilliant mathematician! Her 1858 flower chart proved at one glance that clean water and fresh air saved lives.',
    lookTouchWonder: {
      look: 'Compare the giant blue wedges on the right and left.',
      touch: 'Trace one circle gently with your finger in the air.',
      wonder: 'Why is a picture chart easier to read than pages of numbers?',
    },
    grownUpNote:
      'Original 1858 polar-area diagram designed by Florence Nightingale (kept calm and reassuring for Year 2: focus on how the blue sickness wedges shrank once wards were cleaned). Class Discussion: Why did Florence show this picture to important leaders?',
    chapters: [
      {
        heading: 'Proving That Cleanliness Saves Lives',
        body: 'Many busy leaders skipped long lists of numbers, so Florence drew bright blue wedges that shrank smaller and smaller once clean drains, soap, and fresh air arrived.',
      },
    ],
    journey: null,
    journeySummary: 'London · 1858',
    location: { place: 'London, England', coords: [-0.1276, 51.5072] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_nurses_who_changed_history',
        lessonIndex: 2,
        title: 'Lesson 3 · The Lamp at Scutari',
      },
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_nurses_who_changed_history',
        lessonIndex: 5,
        title: 'Lesson 6 · Two Ways to Remember',
      },
    ],
    connected: [
      { id: 'ks1_nurses_01', reason: 'See the night lantern Florence is also famous for' },
      { id: 'ks1_local_04', reason: 'Compare Florence’s picture chart with an old hand-drawn map' },
    ],
  },

  /* ========================================================================
     4. PIONEERS OF FLIGHT & EXPLORATION (Year 2)
     ======================================================================== */
  ks1_flight_01: {
    id: 'ks1_flight_01',
    unitId: 'ks1_pioneers_flight_exploration',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_pioneers_flight_exploration.title,
    yearGroup: 'Year 2',
    lessonIndex: 2,
    title: '1903 Wright Flyer Engine',
    date: '1903',
    dateTag: 'First Flight',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1903,
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: '1903 · Early Flight',
    keyStage: 'KS1',
    image: '/units/ks1_pioneers_flight_exploration/assets/wright_flyer_engine.jpg',
    alt: 'Black-and-white 1903 photograph of the lightweight metal Wright Flyer engine bolted onto a cloth wing with bicycle chains leading to wooden propellers.',
    archiveName: 'Library of Congress (Public Domain)',
    archiveUrl: 'https://www.loc.gov/',
    institutionType: 'museum',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    tone: 'standard',
    scale: 'Small enough to rest on a school desk',
    hook: 'Bicycle chains and a homemade metal engine helped humans fly!',
    hideLabelPrompt: 'Spot the bumpy chains wrapped round the metal cogs. What everyday shop did the Wright brothers run before flying?',
    wallLabel:
      'Car engines in 1903 were far too heavy to fly. The Wright brothers and mechanic Charlie Taylor built this light aluminium engine and spun the propellers with bicycle chains!',
    lookTouchWonder: {
      look: 'Follow the bicycle chains running from the metal engine.',
      touch: 'Imagine how thin the cloth wing felt underneath!',
      wonder: 'Why did a flying engine have to be as light as possible?',
    },
    grownUpNote:
      'Original 1903 glass-plate photograph from the Library of Congress showing the Wright Flyer engine and bicycle-chain drive. Class Discussion: How did fixing bicycles help the Wright brothers invent an aeroplane?',
    chapters: [
      {
        heading: 'From Bicycle Shop to the Sky',
        body: 'Orville and Wilbur Wright ran a bicycle shop in Dayton, Ohio — so they used strong, lightweight bike chains and tubes to power their 12-second flight.',
      },
    ],
    journey: null,
    journeySummary: 'Dayton & Kitty Hawk · 1903',
    location: { place: 'Kitty Hawk, USA', coords: [-75.667, 36.017] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_pioneers_flight_exploration',
        lessonIndex: 1,
        title: 'Lesson 2 · The Wright Brothers',
      },
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_pioneers_flight_exploration',
        lessonIndex: 2,
        title: 'Lesson 3 · Twelve Seconds in 1903!',
      },
    ],
    connected: [
      { id: 'ks1_flight_02', reason: 'See a shiny wooden propeller from twenty years later' },
      { id: 'ks1_flight_04', reason: 'Jump 66 years forward from Kitty Hawk to the Moon!' },
    ],
  },

  ks1_flight_02: {
    id: 'ks1_flight_02',
    unitId: 'ks1_pioneers_flight_exploration',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_pioneers_flight_exploration.title,
    yearGroup: 'Year 2',
    lessonIndex: 3,
    title: '1920s Wooden Aeroplane Propeller',
    date: '1920s',
    dateTag: 'Early Pilots',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1921,
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: '1920s Flight',
    keyStage: 'KS1',
    image: '/units/ks1_pioneers_flight_exploration/assets/vintage_biplane_1920s.jpg',
    alt: 'Close-up of a golden carved wooden propeller bolted with eight metal nuts onto the mesh nose of a green 1920s Curtiss Jenny biplane.',
    archiveName: 'Curtiss JN-4D Jenny Museum Specimen (CC BY 4.0)',
    archiveUrl: '',
    institutionType: 'museum',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Longer than a grown-up is tall',
    hook: 'Early aeroplane propellers were carved from shiny layers of real wood!',
    hideLabelPrompt: 'Count the silver bolts holding this golden wooden blade on. What happens when the propeller spins super fast?',
    wallLabel:
      'In the 1920s, brave pilots like Bessie Coleman flew wooden biplanes pulled forward by hand-carved propellers like this one. Spinning blades pulled the plane cleanly through the air.',
    lookTouchWonder: {
      look: 'Count the eight round bolts in the middle metal ring.',
      touch: 'Imagine running your hand along smooth polished wood.',
      wonder: 'How loud did a wooden propeller sound as it spun?',
    },
    grownUpNote:
      'Museum photograph (credit: Logan Rickert, CC BY 4.0) of a 1920s Curtiss JN-4D Jenny biplane — the exact classic biplane era flown by Bessie Coleman! Class Discussion: What makes wood good for early flying machines?',
    chapters: [
      {
        heading: 'Brave Pilots of the 1920s',
        body: 'In 1921, Bessie Coleman learned French and flew to Paris to earn her pilot’s licence, returning home to perform daring loops and figure-of-eights in wooden biplanes.',
      },
    ],
    journey: null,
    journeySummary: '1920s Biplane Era',
    location: { place: '1920s Aviation Museum', coords: [-87.6298, 41.8781] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_pioneers_flight_exploration',
        lessonIndex: 3,
        title: 'Lesson 4 · Bessie Coleman (1921)',
      },
    ],
    connected: [
      { id: 'ks1_flight_01', reason: 'See the tiny 1903 engine that started it all' },
      { id: 'ks1_flight_03', reason: 'See the pocket compass a 1930s pilot used to steer' },
    ],
  },

  ks1_flight_03: {
    id: 'ks1_flight_03',
    unitId: 'ks1_pioneers_flight_exploration',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_pioneers_flight_exploration.title,
    yearGroup: 'Year 2',
    lessonIndex: 4,
    title: 'Jean Batten’s Brass Flying Compass',
    date: '1936',
    dateTag: '1930s Solo Flight',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1936,
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: '1930s Flight',
    keyStage: 'KS1',
    image: '/images/ks1_pioneers_flight_exploration/museum/jean_batten_flying_compass_1936.jpg',
    alt: 'Open brass pocket compass with flip-open lid, cream dial showing bold letters W and E with degree numbers, and a brass thumb ring.',
    archiveName: 'Auckland War Memorial Museum (CC BY-SA 4.0)',
    archiveUrl: 'https://www.aucklandmuseum.com/',
    institutionType: 'museum',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Fits right inside a pilot’s jacket pocket',
    hook: 'No sat-nav in the clouds — just a spinning brass pocket compass!',
    hideLabelPrompt: 'Spot the big letters W and E on the cream face. How did a pocket compass help pilots find their way over the sea?',
    wallLabel:
      'In the 1930s, trailblazing women pilots like Amelia Earhart and Jean Batten flew solo across oceans. Jean Batten carried this brass compass on her record flight from England!',
    lookTouchWonder: {
      look: 'Find the bold letters W and E on the round dial.',
      touch: 'Imagine snapping the cool brass lid shut in your palm.',
      wonder: 'What would happen if a pilot flew into thick white clouds?',
    },
    grownUpNote:
      'Real 1936 brass pocket compass carried by pioneer aviatrix Jean Batten on her solo England-to-New-Zealand record flight (Auckland Museum, CC BY-SA 4.0). Class Discussion: Why was flying alone across the ocean so brave in the 1930s?',
    chapters: [
      {
        heading: 'Finding Your Way Without Sat-Nav',
        body: 'In the 1930s, planes had no screens or GPS satellites. Pilots watched a magnetic compass needle, checked paper maps, and watched the sun and stars.',
      },
    ],
    journey: null,
    journeySummary: 'England to New Zealand · 1936',
    location: { place: 'Auckland Museum, NZ', coords: [174.777, -36.86] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_pioneers_flight_exploration',
        lessonIndex: 4,
        title: 'Lesson 5 · Amelia Earhart (1932)',
      },
    ],
    connected: [
      { id: 'ks1_flight_02', reason: 'See the wooden propeller of early planes' },
      { id: 'ks1_local_04', reason: 'Pair a pilot’s compass with an old explorer’s map' },
    ],
  },

  ks1_flight_04: {
    id: 'ks1_flight_04',
    unitId: 'ks1_pioneers_flight_exploration',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_pioneers_flight_exploration.title,
    yearGroup: 'Year 2',
    lessonIndex: 5,
    title: 'Astronaut Bootprint on the Moon',
    date: '20 July 1969',
    dateTag: 'Living Memory',
    timeBucket: 'Living Memory',
    sortYear: 1969,
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: '1969 · Space Age',
    keyStage: 'KS1',
    image: '/units/ks1_pioneers_flight_exploration/assets/apollo11_bootprint.jpg',
    alt: 'Crisp black-and-white NASA photograph of Buzz Aldrin’s ribbed space-boot footprint pressed cleanly into powdery grey Moon dust.',
    archiveName: 'NASA Apollo 11 Archive (Public Domain)',
    archiveUrl: 'https://www.nasa.gov/',
    institutionType: 'museum',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    tone: 'standard',
    scale: 'One big space-boot print in grey Moon dust',
    hook: 'With no wind or rain on the Moon, this 1969 bootprint is still there today!',
    hideLabelPrompt: 'Count the neat stripes pressed into the grey dust. Why has no wind ever blown this footprint away?',
    wallLabel:
      'On 20 July 1969, astronaut Buzz Aldrin pressed his ribbed Moon boot into soft grey dust and took this photo. With no wind or rain, it stays there today!',
    lookTouchWonder: {
      look: 'Count the deep stripes stamped across the bootprint.',
      touch: 'Imagine Moon dust feeling as fine as soft flour.',
      wonder: 'What would you say if you took a step on the Moon?',
    },
    grownUpNote:
      'Official NASA Apollo 11 photograph taken by Buzz Aldrin on 20 July 1969 (66 years after the Wright brothers’ first 12-second flight!). Class Discussion: How did flying change between 1903 and 1969?',
    chapters: [
      {
        heading: 'From 12 Seconds to the Moon',
        body: 'Just 66 years after the Wright brothers flew for 12 seconds in 1903, engineers, mathematicians like Katherine Johnson, and astronauts reached the Moon!',
      },
    ],
    journey: null,
    journeySummary: 'Sea of Tranquillity · The Moon',
    location: { place: 'Sea of Tranquillity, Moon', coords: [23.473, 0.674] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_pioneers_flight_exploration',
        lessonIndex: 5,
        title: 'Lesson 6 · Footprints on the Moon!',
      },
    ],
    connected: [
      { id: 'ks1_flight_01', reason: 'See how flying began just 66 years earlier in 1903' },
      { id: 'ks1_toys_03', reason: 'Millions watched the Moon landing on home TV sets!' },
    ],
  },

  /* ========================================================================
     5. CASTLES, KINGS & QUEENS (Year 1)
     ======================================================================== */
  ks1_castles_01: {
    id: 'ks1_castles_01',
    unitId: 'ks1_castles_and_monarchs',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_castles_and_monarchs.title,
    yearGroup: 'Year 1',
    lessonIndex: 2,
    title: 'Pointed Steel Knight’s Helmet',
    date: 'c. 1425',
    dateTag: 'Medieval Castles',
    timeBucket: 'Long Ago',
    sortYear: 1425,
    wing: 'Power & Protest',
    era: 'medieval',
    eraLabel: 'Castles Long Ago',
    keyStage: 'KS1',
    image: '/images/ks1_castles_and_monarchs/museum/visored_bascinet_helmet_1425.jpg',
    alt: 'Pointed grey forged steel medieval knight helmet with a narrow eye slit across the front visor and a small clover-shaped metal clasp on the cheek.',
    archiveName: 'The Metropolitan Museum of Art, New York (CC0)',
    archiveUrl: 'https://www.metmuseum.org/',
    institutionType: 'museum',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Big enough to cover a knight’s whole head',
    hook: 'Peek through that tiny narrow eye slit — how heavy was a steel hat?',
    hideLabelPrompt: 'Find the thin slit for the knight’s eyes and the little clover clasp on the side. Why did the front flip up?',
    wallLabel:
      'Long ago, knights wore pointed steel helmets called bascinets to protect their heads. The metal front lifted up on tiny side pins so the knight could breathe cool air!',
    lookTouchWonder: {
      look: 'Spot the little clover-shaped clasp on the cheek.',
      touch: 'Would thick hammered steel feel heavy on your head?',
      wonder: 'Could a knight see very well through that narrow slit?',
    },
    grownUpNote:
      'Authentic c. 1425 European steel visored bascinet helmet at The Met (CC0) — calm focus on craftsmanship and protection rather than fighting. Class Discussion: Why was the top shaped like a point instead of flat?',
    chapters: [
      {
        heading: 'Made by a Skilled Blacksmith',
        body: 'An armourer heated sheets of steel in a glowing forge and hammered them into a smooth pointed dome with tiny brass and steel hinges.',
      },
    ],
    journey: null,
    journeySummary: 'Medieval Europe · c. 1425',
    location: { place: 'Medieval Europe', coords: [10.9, 45.4] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_castles_and_monarchs',
        lessonIndex: 2,
        title: 'Lesson 3 · Inside a Castle Home',
      },
    ],
    connected: [
      { id: 'ks1_castles_02', reason: 'See another heavy iron object forged by a medieval smith' },
      { id: 'ks1_castles_03', reason: 'See a tiny silver coin from King Edward I’s castle age' },
    ],
  },

  ks1_castles_02: {
    id: 'ks1_castles_02',
    unitId: 'ks1_castles_and_monarchs',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_castles_and_monarchs.title,
    yearGroup: 'Year 1',
    lessonIndex: 1,
    title: 'Heavy Iron Castle Key',
    date: '1400s',
    dateTag: 'Medieval Castles',
    timeBucket: 'Long Ago',
    sortYear: 1450,
    wing: 'Power & Protest',
    era: 'medieval',
    eraLabel: 'Castles Long Ago',
    keyStage: 'KS1',
    image: '/images/ks1_castles_and_monarchs/museum/medieval_iron_key_15c.jpg',
    alt: 'Weathered grey forged iron medieval key with a three-loop clover handle and a hollow metal shaft whose turning teeth have broken off.',
    archiveName: 'The Metropolitan Museum of Art, New York (CC0)',
    archiveUrl: 'https://www.metmuseum.org/',
    institutionType: 'museum',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Much bigger and heavier than a modern house key',
    hook: 'Look at the end of this old iron key — something important is missing!',
    hideLabelPrompt: 'Trace the fancy three-loop handle down to the tip. What part broke off this old iron key long ago?',
    wallLabel:
      'Big oak castle doors and treasure chests needed big iron keys! A medieval blacksmith shaped this three-loop handle by hand — though its turning teeth snapped off long ago.',
    lookTouchWonder: {
      look: 'Count the three open loops shaped like a clover handle.',
      touch: 'Imagine turning a cold, bumpy iron key in a giant lock.',
      wonder: 'What secret room or chest did this key lock up?',
    },
    grownUpNote:
      'Authentic 15th-century forged iron key at The Met (CC0). Notice the missing bit at the tip — great concrete evidence that old objects wear and break! Class Discussion: How did castles keep people safe behind big doors?',
    chapters: [
      {
        heading: 'Clues From a Broken Tip',
        body: 'Because this key is over 500 years old, its metal teeth broke away — showing historians how tough iron still rusts and wears across centuries.',
      },
    ],
    journey: null,
    journeySummary: 'Medieval Locksmith · 1400s',
    location: { place: 'Medieval Europe', coords: [9.9, 50.1] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_castles_and_monarchs',
        lessonIndex: 1,
        title: 'Lesson 2 · Moats & Tall Towers',
      },
    ],
    connected: [
      { id: 'ks1_castles_01', reason: 'See a heavy steel knight’s helmet from the same century' },
      { id: 'ks1_castles_04', reason: 'Compare a dark iron key with the glittering Royal Crown' },
    ],
  },

  ks1_castles_03: {
    id: 'ks1_castles_03',
    unitId: 'ks1_castles_and_monarchs',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_castles_and_monarchs.title,
    yearGroup: 'Year 1',
    lessonIndex: 0,
    title: 'King Edward I’s Tiny Silver Penny',
    date: '1282–1289',
    dateTag: 'Medieval Kings',
    timeBucket: 'Long Ago',
    sortYear: 1285,
    wing: 'Trade & Money',
    era: 'medieval',
    eraLabel: 'Castles Long Ago',
    keyStage: 'KS1',
    image: '/images/ks1_castles_and_monarchs/museum/edward_i_silver_penny_pas.jpg',
    alt: 'Both sides of a tiny hammered silver penny of King Edward I beside a centimetre ruler, showing a crowned king’s face on the left and a long cross with three dots in each corner on the right.',
    archiveName: 'Portable Antiquities Scheme (PAS FindID 997816 · CC BY 2.0)',
    archiveUrl: 'https://finds.org.uk/',
    institutionType: 'database',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Smaller than a modern 5p coin (under 2 cm wide!)',
    hook: 'Look at the ruler — this real king’s silver coin is tinier than your thumb!',
    hideLabelPrompt: 'Find the king’s little crown on the left and the big cross on the right. How wide is this real silver penny?',
    wallLabel:
      'Over 700 years ago, castle-building King Edward I stamped his crowned face onto wafer-thin silver pennies in London. Someone dropped this coin in England long ago!',
    lookTouchWonder: {
      look: 'Count the three tiny dots inside each corner of the cross.',
      touch: 'Hold up your little fingernail — the coin is nearly that tiny!',
      wonder: 'What could a villager buy with one silver penny?',
    },
    grownUpNote:
      'Real 1282–1289 London Mint silver penny of King Edward I recorded by the Portable Antiquities Scheme (FindID 997816, CC BY 2.0). Class Discussion: Why do British coins still show the king or queen’s head today?',
    chapters: [
      {
        heading: 'A King’s Picture in Every Pocket',
        body: 'Before television or photos, most ordinary villagers never saw the king in person — so seeing his crown on a silver penny reminded everyone who ruled the land.',
      },
    ],
    journey: null,
    journeySummary: 'London Mint · 1282–1289',
    location: { place: 'London, England', coords: [-0.076, 51.508] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_castles_and_monarchs',
        lessonIndex: 0,
        title: 'Lesson 1 · Why Build a Castle?',
      },
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_castles_and_monarchs',
        lessonIndex: 1,
        title: 'Lesson 2 · Moats & Tall Towers',
      },
    ],
    connected: [
      { id: 'ks1_castles_04', reason: 'See a real sparkling Royal Crown close up!' },
      { id: 'ks1_local_01', reason: 'See how Queen Victoria put her initials on red postboxes' },
    ],
  },

  ks1_castles_04: {
    id: 'ks1_castles_04',
    unitId: 'ks1_castles_and_monarchs',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_castles_and_monarchs.title,
    yearGroup: 'Year 1',
    lessonIndex: 4,
    title: 'The Sparkling Imperial State Crown',
    date: '1919 Colour Plate',
    dateTag: 'Royal Symbols',
    timeBucket: 'Living Memory',
    sortYear: 1937,
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Monarchs Then & Now',
    keyStage: 'KS1',
    image: '/units/ks1_castles_and_monarchs/assets/imperial_crown_heraldry.jpg',
    alt: 'Detailed colour plate of the Imperial State Crown showing purple velvet, spotted white ermine trim, a huge red gem in front, blue sapphire cross at top, and thousands of sparkling diamonds.',
    archiveName: '1919 Archival Colour Plate (Public Domain)',
    archiveUrl: '',
    institutionType: 'museum',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Weighs over 1 kilogram — heavier than a big bag of sugar!',
    hook: 'Purple velvet, fluffy spotted fur, and a giant red gem — would it feel heavy?',
    hideLabelPrompt: 'Spot the huge glowing red jewel in the middle and the purple velvet cap. When does a king or queen wear this crown?',
    wallLabel:
      'British monarchs do not wear a crown for breakfast! The sparkling Imperial State Crown sits safely at the Tower of London until special royal days like a coronation.',
    lookTouchWonder: {
      look: 'Spot the giant red jewel right above the big diamond.',
      touch: 'Imagine balancing a heavy bag of sugar on your head!',
      wonder: 'Why is the crown guarded safely inside the Tower of London?',
    },
    grownUpNote:
      '1919 public-domain archival plate showing the Imperial State Crown (kept at the Tower of London and worn by Queen Elizabeth II and King Charles III at coronations and State Openings). Class Discussion: What makes a crown a special symbol of a monarch?',
    chapters: [
      {
        heading: 'Over Two Thousand Sparkling Stones',
        body: 'The Imperial State Crown holds nearly 3,000 diamonds, pearls, sapphires, emeralds, and the famous big red Black Prince’s Ruby!',
      },
    ],
    journey: null,
    journeySummary: 'Tower of London',
    location: { place: 'Tower of London', coords: [-0.0759, 51.5081] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_castles_and_monarchs',
        lessonIndex: 4,
        title: 'Lesson 5 · Monarchs Today!',
      },
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_castles_and_monarchs',
        lessonIndex: 3,
        title: 'Lesson 4 · Queens Long Ago',
      },
    ],
    connected: [
      { id: 'ks1_castles_03', reason: 'Spot a tiny silver crown on King Edward I’s penny' },
      { id: 'ks1_local_01', reason: 'Find a little royal crown moulded on a red street postbox!' },
    ],
  },

  /* ========================================================================
     6. HISTORY ON OUR DOORSTEP — LOCAL HISTORY (Year 1)
     ======================================================================== */
  ks1_local_01: {
    id: 'ks1_local_01',
    unitId: 'ks1_local_history_doorstep',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_local_history_doorstep.title,
    yearGroup: 'Year 1',
    lessonIndex: 1,
    title: 'Queen Victoria’s Red VR Postbox',
    date: 'Victorian Era (1866–1879)',
    dateTag: 'Street Clue',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1872,
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Victorian Streets',
    keyStage: 'KS1',
    image: '/units/ks1_local_history_doorstep/assets/postbox_vr.jpg',
    alt: 'Bright red six-sided Victorian Penfold pillar postbox with an acorn-topped dome, a small crown, the word OFFICE, and scrolled VR letters on the front.',
    archiveName: 'Rothesay Victorian Pillar Box (CC BY-SA 4.0)',
    archiveUrl: '',
    institutionType: 'database',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'As tall as a Year 1 child!',
    hook: 'Two secret letters on a red postbox tell you which monarch was on the throne!',
    hideLabelPrompt: 'Find the fancy curly letters V and R near the bottom. Which famous queen do those secret letters stand for?',
    wallLabel:
      'Every British postbox carries the royal cypher of the king or queen when it was made. This six-sided red box shows VR — Victoria Regina — for Queen Victoria!',
    lookTouchWonder: {
      look: 'Spot the curly VR letters and tiny crown on the red iron.',
      touch: 'Would painted cast iron feel bumpy and cold outdoors?',
      wonder: 'Which royal letters might you spot on a postbox near home?',
    },
    grownUpNote:
      'Victorian hexagonal Penfold pillar box in Rothesay, Scotland (CC BY-SA 4.0). Great real-world street detective habit for Y1! Class Discussion: What letters do brand-new postboxes carry today (CIIIR)?',
    chapters: [
      {
        heading: 'Be a Street Cypher Detective',
        body: 'VR means Queen Victoria, GR means King George, EIIR means Queen Elizabeth II, and brand-new boxes carry CIIIR for King Charles III!',
      },
    ],
    journey: null,
    journeySummary: 'British Street Corner · 1870s',
    location: { place: 'Rothesay, Scotland', coords: [-5.055, 55.836] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_local_history_doorstep',
        lessonIndex: 1,
        title: 'Lesson 2 · Royal Red Postboxes',
      },
    ],
    connected: [
      { id: 'ks1_castles_04', reason: 'See the Royal Crown matching the little crown on this box' },
      { id: 'ks1_local_03', reason: 'Find another date clue hiding right on a local street!' },
    ],
  },

  ks1_local_02: {
    id: 'ks1_local_02',
    unitId: 'ks1_local_history_doorstep',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_local_history_doorstep.title,
    yearGroup: 'Year 1',
    lessonIndex: 2,
    title: 'Wooden School Slate & Beads',
    date: 'c. 1880s–1910s',
    dateTag: 'Old Schools',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1895,
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Old Classrooms',
    keyStage: 'KS1',
    image: '/units/ks1_local_history_doorstep/assets/slate_writing_old.jpg',
    alt: 'Rectangular dark grey school writing slate inside a worn wooden frame with faint maths grid squares and a built-in row of five red and five black counting beads at the bottom.',
    archiveName: 'Historic Schoolroom Archive (CC BY-SA 3.0)',
    archiveUrl: '',
    institutionType: 'museum',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'About the size of a classroom mini whiteboard',
    hook: 'Before paper exercise books, children wrote on flat dark rock and wiped it clean!',
    hideLabelPrompt: 'Spot the ten little red and black beads tucked into the wooden frame. How did children use them in maths lessons?',
    wallLabel:
      'Paper cost too much for everyday practice long ago, so school children wrote with squeaky slate pencils on flat grey stone — and slid wooden beads to count!',
    lookTouchWonder: {
      look: 'Count the five red and five black beads along the bottom.',
      touch: 'Imagine a hard stone pencil squeaking across smooth slate!',
      wonder: 'What happened to your writing when you wiped it clean?',
    },
    grownUpNote:
      'Historic wooden-framed pupil slate with grid lines and built-in 10-bead abacus. Class Discussion: How is a Victorian slate like — and different from — a classroom mini whiteboard today?',
    chapters: [
      {
        heading: 'No Exercise Books to Take Home',
        body: 'Because children wiped their slates clean with a damp sponge at the end of every lesson, very little everyday schoolwork survived from 130 years ago!',
      },
    ],
    journey: null,
    journeySummary: 'Old Classroom Desk · c. 1895',
    location: { place: 'Historic Schoolroom', coords: [-1.2, 52.5] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_local_history_doorstep',
        lessonIndex: 2,
        title: 'Lesson 3 · Schools Long Ago',
      },
    ],
    connected: [
      { id: 'ks1_toys_02', reason: 'See a beloved toy from the exact same era' },
      { id: 'ks1_local_03', reason: 'See a 1909 stone date carved on an old local wall' },
    ],
  },

  ks1_local_03: {
    id: 'ks1_local_03',
    unitId: 'ks1_local_history_doorstep',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_local_history_doorstep.title,
    yearGroup: 'Year 1',
    lessonIndex: 3,
    title: 'Carved 1909 Stone Wall Plaque',
    date: '1909',
    dateTag: 'Street Clue',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1909,
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Edwardian Streets',
    keyStage: 'KS1',
    image: '/units/ks1_local_history_doorstep/assets/datestone_uk.jpg',
    alt: 'Carved grey Yorkshire stone datestone set into a brick wall showing the year 1909 framed by leafy curls and a small star at the top.',
    archiveName: 'Longwood, Yorkshire (Geograph CC BY-SA 2.0)',
    archiveUrl: '',
    institutionType: 'database',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'High up on an old stone wall — look up!',
    hook: 'Look up above old shop windows — buildings sometimes wear their own birthday!',
    hideLabelPrompt: 'Read the four big numbers carved into the stone. Why did builders put a birthday badge high up on a wall?',
    wallLabel:
      'Long ago, proud builders carved a datestone into a new house, school, or hall. Looking up on a walk helps history detectives spot when a street was built!',
    lookTouchWonder: {
      look: 'Find the neat curly lines and star above 1909.',
      touch: 'Imagine a stonemason tapping chisel marks into rough rock.',
      wonder: 'Can you spot a date stone on a walk near our school?',
    },
    grownUpNote:
      'Real 1909 carved building datestone at Longwood, West Yorkshire (Geograph CC BY-SA 2.0). Class Discussion: Why is looking UP above shopfronts a great trick for local history detectives?',
    chapters: [
      {
        heading: 'Over a Hundred Years Old',
        body: 'This wall was built in 1909 — over 115 years ago, when horses still pulled carts along many British lanes and very few families owned a car.',
      },
    ],
    journey: null,
    journeySummary: 'Longwood, Yorkshire · 1909',
    location: { place: 'Longwood, West Yorkshire', coords: [-1.839, 53.651] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_local_history_doorstep',
        lessonIndex: 3,
        title: 'Lesson 4 · Maps & Stone Dates',
      },
    ],
    connected: [
      { id: 'ks1_local_01', reason: 'Pair a stone wall date with a royal red postbox clue' },
      { id: 'ks1_local_04', reason: 'See an old hand-drawn map from a hundred years earlier' },
    ],
  },

  ks1_local_04: {
    id: 'ks1_local_04',
    unitId: 'ks1_local_history_doorstep',
    unitTitle: KS1_MUSEUM_UNIT_METAS.ks1_local_history_doorstep.title,
    yearGroup: 'Year 1',
    lessonIndex: 3,
    title: '1813 Hand-Drawn Map of Hills & Lanes',
    date: '1813',
    dateTag: 'Old Map Clue',
    timeBucket: 'Beyond Living Memory',
    sortYear: 1813,
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: '1800s Maps',
    keyStage: 'KS1',
    image: '/units/ks1_local_history_doorstep/assets/old_os_map.jpg',
    alt: 'Hand-drawn 1813 Ordnance Survey paper map in soft sepia ink and pale green water tint showing shaded hills, winding country lanes, villages, and a sandy coastline.',
    archiveName: 'British Library / Ordnance Survey Drawings (OGL v1.0)',
    archiveUrl: 'https://www.bl.uk/',
    institutionType: 'museum',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    tone: 'standard',
    scale: 'Large paper map spread right across a table',
    hook: 'No planes or cameras in 1813 — map makers walked every muddy hill on foot!',
    hideLabelPrompt: 'Look at the dark feathery shading and wiggly blue-green lines. How did people draw a bird’s-eye map before aeroplanes?',
    wallLabel:
      'Over 200 years ago, Ordnance Survey map makers walked across hills with measuring chains and dip pens. Comparing old maps with today shows which roads and houses grew!',
    lookTouchWonder: {
      look: 'Spot the wiggly river lines meeting the pale green sea.',
      touch: 'Imagine unfolding a huge crinkly sheet of old paper.',
      wonder: 'What things on a map today are missing from 1813?',
    },
    grownUpNote:
      'Original 1813 Ordnance Survey surveyor’s drawing (Sheet 188, Wales, British Library OGL v1.0). Class Discussion: Why are there no motorways or supermarkets on an 1813 map?',
    chapters: [
      {
        heading: 'Spot What Changed Over Time',
        body: 'Old maps show fields, churches, lanes, and rivers — helping children compare what stayed the same and what brand-new streets arrived later.',
      },
    ],
    journey: null,
    journeySummary: 'Ordnance Survey · 1813',
    location: { place: 'Wales, Britain (1813)', coords: [-4.18, 51.72] },
    lessons: [
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_local_history_doorstep',
        lessonIndex: 3,
        title: 'Lesson 4 · Maps & Stone Dates',
      },
      {
        badge: 'KS1',
        isGcse: false,
        unitId: 'ks1_local_history_doorstep',
        lessonIndex: 5,
        title: 'Lesson 6 · Our Town’s Story!',
      },
    ],
    connected: [
      { id: 'ks1_local_03', reason: 'Pair an old map with a carved stone building date' },
      { id: 'ks1_flight_03', reason: 'Compare a ground map with a pilot’s brass compass' },
    ],
  },
};

export const KS1_MUSEUM_UNIT_IDS = Object.keys(KS1_MUSEUM_UNIT_METAS);

export function getKs1MuseumUnitMeta(unitId) {
  const meta = KS1_MUSEUM_UNIT_METAS[String(unitId || '').trim()];
  if (!meta) return null;
  const exhibits = Object.values(KS1_MUSEUM_CURATED).filter((ex) => ex.unitId === meta.unitId);
  return { ...meta, exhibits };
}

export function getKs1LessonMuseumObject(unitId, lessonIndex) {
  const cleanUnit = String(unitId || '').trim();
  const idx = Number(lessonIndex);
  if (!cleanUnit || !Number.isInteger(idx) || idx < 0) return null;
  const unitObjs = Object.values(KS1_MUSEUM_CURATED).filter((ex) => ex.unitId === cleanUnit);
  if (!unitObjs.length) return null;
  return (
    unitObjs.find((ex) => ex.lessonIndex === idx) ||
    unitObjs.find((ex) => (ex.lessons || []).some((l) => l.lessonIndex === idx)) ||
    null
  );
}
