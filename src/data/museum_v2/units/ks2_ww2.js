/**
 * Museum V2 — Curated Unit Sidecar: `ks2_ww2` (Remaining 4 Exhibits)
 * HistoryStep (historystep.co.uk)
 *
 * Paired with `ks2ww2_03` (Stirrup Pump) and `ks2ww2_04` (Make-Do Elephant Toy) in `pilot_curated.js`.
 */

export const KS2_WW2_CURATED = {
  ks2ww2_01: {
    id: 'ks2ww2_01',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1939,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'museum',
    tone: 'standard',
    scale: '13 cm tall · folds flat into a pocket or handbag',
    alt: 'Black-and-white 1939 photograph of a hand holding a pale rectangular folded card printed with the British Royal Coat of Arms and bold capital letters reading NATIONAL REGISTRATION IDENTITY CARD.',
    hook: 'One folded card handed to every door in Britain in September 1939.',
    journeySummary: 'Single site · Britain',
    location: { place: 'London, Britain', coords: [-0.1086, 51.4958] },
    hideLabelPrompt:
      'Look at the Royal Coat of Arms and the bold words “NATIONAL REGISTRATION IDENTITY CARD” held between thumb and fingers. Before September 1939, British citizens did not carry ID cards—why did everyone suddenly need one?',
    wallLabel:
      'A hand holds a pale card stamped with the Royal Coat of Arms and bold words: “NATIONAL REGISTRATION IDENTITY CARD”. On 29 September 1939, workers knocked on every British door to list the whole country. Everyone got a numbered card for ration books, evacuation checks, and wartime security.',
    chapters: [
      {
        heading: 'Counting Every Doorstep in One Night',
        body:
          'Just twenty-six days after Britain declared war, 65,000 enumerators visited homes across England, Wales, Scotland, and Northern Ireland on 29 September 1939. Writing down every person’s name, age, and job helped the government plan food rations, move 1.5 million evacuated children safely, and stop spies.',
      },
      {
        heading: 'What a Blank Cover Leaves Out',
        body:
          'This 1939 Imperial War Museums photograph shows only the clean front cover of an unused card. Inside, a real family’s card carried ink stamps, home addresses, and changes whenever someone moved house—evidence that lasted until wartime identity cards were finally abolished in 1952.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_ww2',
        lessonIndex: 0,
        title: 'KS2 World War II · Enquiry 1: Outbreak 1939 & Home Front Mobilisation',
      },
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_ww2',
        lessonIndex: 1,
        title: 'KS2 World War II · Enquiry 2: Operation Pied Piper & British Evacuation',
      },
    ],
    connected: [
      {
        id: 'ks2ww2_02',
        reason: 'Another 1939–1940 Home Front protection issued to families as war began',
      },
      {
        id: 'ks2ww2_04',
        reason: 'See how wartime registration and ration books shaped everyday family life',
      },
    ],
  },

  ks2ww2_02: {
    id: 'ks2ww2_02',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1940,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~45 cm hood · fits safely over a baby’s head and chest',
    alt: 'Black-and-white hospital ward photograph showing two nurses in striped dresses and white aprons fitting babies inside padded canvas anti-gas hoods with clear viewing windows inside metal cots.',
    hook: 'Two hospital nurses testing a padded breathing hood built for Britain’s tiniest citizens.',
    journeySummary: 'Single site · Britain',
    location: { place: 'London, Britain', coords: [-0.1086, 51.4958] },
    hideLabelPrompt:
      'Look at the two nurses leaning over the white metal cots and the large clear window in the padded canvas hood. Why couldn’t babies wear ordinary rubber gas masks—and how did adults pump fresh air inside?',
    wallLabel:
      'Two nurses in white aprons lean over metal cots, tucking a baby inside a padded canvas hood with a clear window. Ordinary rubber masks could suffocate tiny babies, so engineers built this protective helmet. Parents squeezed an attached rubber hand-pump to push clean, filtered air gently inside.',
    chapters: [
      {
        heading: 'Why Babies Needed Their Own Air Pump',
        body:
          'Adult gas masks worked by pulling air through a charcoal filter with strong lungs. Babies under two did not have the lung power to breathe through a thick filter, so inventors added a canvas skirt that tied round the baby’s waist and an accordion rubber pump worked by hand.',
      },
      {
        heading: 'Prepared for a Gas Attack That Never Came',
        body:
          'Between 1939 and 1940, nurses taught anxious mothers how to use anti-gas helmets during regular hospital drills. Because poison gas bombs were never dropped on British cities during World War II, this photograph captures calm preparation and medical care rather than an actual chemical raid.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_ww2',
        lessonIndex: 5,
        title: 'KS2 World War II · Enquiry 6: The Blitz & Air Raid Shelters (1940–1941)',
      },
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_ww2',
        lessonIndex: 0,
        title: 'KS2 World War II · Enquiry 1: Outbreak 1939 & Home Front Mobilisation',
      },
    ],
    connected: [
      {
        id: 'ks2ww2_03',
        reason: 'See how neighbours also protected streets during Blitz air raids with stirrup pumps',
      },
      {
        id: 'ks2ww2_01',
        reason: 'Compare 1939 identity cards with early wartime air-raid safety drills',
      },
    ],
  },

  ks2ww2_05: {
    id: 'ks2ww2_05',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1941,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~10 cm wide · roughly the size of a coaster when assembled',
    alt: 'Colour museum display photograph of an exploded German Enigma cipher rotor wheel mounted along a clear rod, showing numbered silver rings 01 to 26, a brass band, tangled green copper wires, and 26 brass contact pins.',
    hook: 'Twenty-six brass pins and tangled green wires that hid secret German messages.',
    journeySummary: 'Maryland · National Cryptologic Museum',
    location: { place: 'Fort Meade, Maryland, USA', coords: [-76.7714, 39.1141] },
    hideLabelPrompt:
      'Count the numbered silver wheel from 01 to 26 and spot the thick tangle of green copper wires packed inside. How did one click of this palm-sized wheel turn ordinary letters into a nearly unbreakable wartime code?',
    wallLabel:
      'Spread apart on a display rod, this German Enigma wheel reveals silver numbers from 01 to 26, brass pins, and a maze of green copper wires. Each time a sender pressed a key, the wheel clicked forward, scrambling letters until Bletchley Park codebreakers cracked the daily settings.',
    chapters: [
      {
        heading: 'Why Typing “AAA” Gave Three Different Letters',
        body:
          'Inside an Enigma machine, three or four rotors sat side by side. Each green wire connected one brass pin on the right to a completely different pin on the left. Because the wheel stepped round on every keypress, typing the same letter twice produced different code letters—creating trillions of combinations.',
      },
      {
        heading: 'The Secret Teamwork Behind One Open Rotor',
        body:
          'Inspecting an open rotor explains the machine’s electrical trick, yet it cannot show the huge human effort that beat it. Polish mathematicians broke early versions in the 1930s, Allied sailors risked their lives capturing codebooks at sea, and over 7,500 women worked alongside Alan Turing at Bletchley Park.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_ww2',
        lessonIndex: 8,
        title: 'KS2 World War II · Enquiry 9: Secret Codebreakers & Bletchley Park (1941–1945)',
      },
    ],
    connected: [
      {
        id: 'ks2ww2_03',
        reason: 'See another story of British women’s vital wartime work outside the battlefield',
      },
      {
        id: 'ks2ww2_06',
        reason: 'Discover other hidden heroes of World War II beyond frontline soldiers',
      },
    ],
  },

  ks2ww2_06: {
    id: 'ks2ww2_06',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1943,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '36 mm wide · slightly larger than a £2 coin',
    alt: 'Close-up colour photograph of a circular bronze medal on a black background hanging from a green, reddish-brown, and pale blue striped ribbon, embossed with a laurel wreath and the words PDSA, For Gallantry, and WE ALSO SERVE.',
    hook: 'Britain’s highest wartime bravery medal—won by 54 heroic animals, never a human soldier.',
    journeySummary: 'London · London Museum',
    location: { place: 'London, England', coords: [-0.0968, 51.5177] },
    hideLabelPrompt:
      'Read the words raised inside the bronze laurel wreath: “For Gallantry” and “WE ALSO SERVE”. No human general, pilot, or sailor was allowed to win this 1943 medal—who earned it instead?',
    wallLabel:
      'Raised inside a bronze laurel wreath, crisp letters read “For Gallantry” and “WE ALSO SERVE” beneath a green, brown, and blue ribbon. Created by animal charity founder Maria Dickin in 1943, this medal honoured heroic pigeons, rescue dogs, horses, and a ship’s cat who saved wartime lives.',
    chapters: [
      {
        heading: 'Pigeons, Blitz Dogs, and Simon the Cat',
        body:
          'Between 1943 and 1949, the PDSA awarded the Dickin Medal 54 times: to 32 messenger pigeons carrying urgent SOS messages across storms, 18 dogs including Rip who sniffed out trapped families under Blitz rubble, 3 brave police horses, and Simon, the Royal Navy ship’s cat.',
      },
      {
        heading: 'What Official Medals Cannot Count',
        body:
          'Only fifty-four extraordinary rescues earned a bronze medal like this one. Yet millions of ordinary dogs, horses, mules, and family pets worked, carried supplies, or comforted frightened children through blackouts and air raids without ever receiving an official award or museum record.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_ww2',
        lessonIndex: 9,
        title: 'KS2 World War II · Enquiry 10: VE Day, Rebuilding Britain & Remembrance (1945)',
      },
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_ww2',
        lessonIndex: 5,
        title: 'KS2 World War II · Enquiry 6: The Blitz & Air Raid Shelters (1940–1941)',
      },
    ],
    connected: [
      {
        id: 'ks2ww2_03',
        reason: 'Compare Blitz street Fire Watchers with Blitz rescue dogs who earned this medal',
      },
      {
        id: 'ks2ww2_05',
        reason: 'Pair animal heroes with secret codebreakers in Britain’s hidden wartime stories',
      },
    ],
  },
};
