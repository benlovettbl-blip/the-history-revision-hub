/**
 * Museum V2 — Curated Unit Sidecar: `russia_soviet_union` (All 6 Exhibits)
 * HistoryStep (historystep.co.uk)
 */

export const RUSSIA_SOVIET_UNION_CURATED = {
  rsu_01: {
    id: 'rsu_01',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1917,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: '42 cm × 29 cm · yellowed Petrograd broadsheet newspaper',
    alt: 'Front page of Izvestia dated Saturday 28 October 1917 featuring a large bold Russian headline reading Decree on Land printed in dense pre-reform Cyrillic columns.',
    hook: 'The front-page Bolshevik decree abolishing landlord estates overnight to win peasant backing.',
    journeySummary: 'Smolny Institute, Petrograd · State Archive',
    location: { place: 'Petrograd (St Petersburg), Russia', coords: [30.395, 59.946] },
    hideLabelPrompt:
      'Spot the huge dark horizontal headline halfway down the yellowed sheet and the Smolny Institute address above. Why did Lenin rush this single decree into print barely 48 hours after seizing Petrograd?',
    wallLabel:
      'Printed in Izvestia on 28 October 1917 (Old Style), the Decree on Land immediately abolished noble and church landownership without compensation. By legalising peasant seizures already sweeping the countryside, Lenin fulfilled the promise “Peace, Bread, Land” and locked fragile Bolshevik power across rural Russia before opposition armies could unite.',
    chapters: [
      {
        heading: 'Borrowing Rivals’ Best Idea',
        body:
          'Lenin actually adapted the Socialist Revolutionaries’ own land programme straight into law—neutralising rural rivals and winning precious breathing room during winter 1917–18.',
      },
      {
        heading: 'A Promise Later Reversed',
        body:
          'Peasants celebrated winning family strips in 1917. Twelve years later, Stalin’s collectivisation seized those exact plots back into state-run kolkhoz farms.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'russia_soviet_union',
        lessonIndex: 4,
        title: 'Russia & the Soviet Union · Early Bolshevik Rule & Brest-Litovsk',
      },
    ],
    connected: [
      {
        id: 'rsu_02',
        reason: 'Pair Izvestia’s Land Decree with Pravda’s front-page call for Soviet power',
      },
      {
        id: 'rsu_06',
        reason: 'Jump forward to Stalin’s 1930s poster reversing peasant family farming',
      },
    ],
  },

  rsu_02: {
    id: 'rsu_02',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1917,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Collaged newspaper front pages · November 1917',
    alt: 'Archival montage of three November 1917 issues of Bolshevik newspapers Rabochii Put and Pravda displaying bold headlines calling for all power to the Soviets, Peace, Bread, and Land.',
    hook: 'Cheap 20-kopeck party newspapers turning factory strikes into coordinated revolution.',
    journeySummary: 'Petrograd · Russian State Archive',
    location: { place: 'Petrograd (St Petersburg), Russia', coords: [30.315, 59.939] },
    hideLabelPrompt:
      'Look at the tiny price stamp — 20 kopecks — beside the towering headlines across all three sheets. How did a banned underground party use cheap daily print to overtake Russia’s Provisional Government?',
    wallLabel:
      'Selling for twenty kopecks across barracks and factory gates in late October and November 1917, Pravda (“Truth”) and Rabochii Put blasted one razor-sharp slogan: “Peace! Bread! Land!” Simple repeating headlines let Bolshevik leaders coordinate soldiers, sailors, and workers far faster than hesitant Provisional ministers.',
    chapters: [
      {
        heading: 'Changing Names to Beat Censors',
        body:
          'When Provisional Government troops smashed Pravda’s presses in July 1917, editors simply re-opened weeks later under a new banner—Rabochii Put (“Workers’ Path”)—until October victory restored Pravda.',
      },
      {
        heading: 'From Protest Press to State Voice',
        body:
          'Once Lenin took control, opposition newspapers were swiftly banned under Sovnarkom decrees—turning Pravda from a fiery rebel sheet into the Communist Party’s sole official megaphone.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'russia_soviet_union',
        lessonIndex: 3,
        title: 'Russia & the Soviet Union · Lenin’s Return & October Revolution',
      },
    ],
    connected: [
      {
        id: 'rsu_01',
        reason: 'Connect Pravda’s call to power directly to the Decree on Land',
      },
    ],
  },

  rsu_03: {
    id: 'rsu_03',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1920,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '105 cm × 70 cm · colour lithograph propaganda poster',
    alt: 'Bold red, black, and cream 1920 Soviet poster by Dmitry Moor showing a Red Army soldier in a pointed red budenovka helmet pointing straight at the viewer before smoking factory chimneys with Cyrillic text asking Have you volunteered?',
    hook: 'Dmitry Moor’s piercing Civil War finger—rallying recruits straight into the Red Army.',
    journeySummary: 'Moscow · Russian State Library',
    location: { place: 'Moscow, Russia', coords: [37.617, 55.755] },
    hideLabelPrompt:
      'Follow the pointed finger thrust straight out toward you against blazing red factory chimneys behind him. Why did Soviet artists copy Britain’s Lord Kitchener design during a desperate 1920 civil war?',
    wallLabel:
      'Created by Dmitry Moor in June 1920 during the Polish–Soviet and White Army campaigns, “Have You Signed Up as a Volunteer?” became the defining poster of the Russian Civil War. Echoing Britain’s 1914 Kitchener pose, Moor paired stark red-and-black contrast with smoking factories—speaking instantly to millions who could barely read.',
    chapters: [
      {
        heading: 'Visual Shorthand in a Vast Country',
        body:
          'Long speeches failed in villages with high illiteracy. A staring gaze, pointed star cap, and glowing ironworks turned complex civil-war survival into one unmistakable instant choice.',
      },
      {
        heading: 'Why Posters Won Hearts Alongside Rifles',
        body:
          'Pasted on agit-trains rumbling out of Moscow with Trotsky’s armies, cheap bold lithographs helped portray Bolsheviks as defenders of workers’ factories against returning landlords.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'russia_soviet_union',
        lessonIndex: 6,
        title: 'Russia & the Soviet Union · Red Terror, War Communism & Kronstadt',
      },
    ],
    connected: [
      {
        id: 'rsu_04',
        reason: 'See Moor’s exact pointing-finger trick reused to fight illiteracy seven years later',
      },
    ],
  },

  rsu_04: {
    id: 'rsu_04',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1927,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'c. 100 cm × 68 cm · constructivist lithograph poster',
    alt: 'Red, black, and cream 1927 Soviet literacy poster depicting a woman in a red headscarf pointing directly forward beside bold Constructivist Cyrillic slogans reading Are you helping to wipe out illiteracy?',
    hook: 'A 1927 Soviet campaign poster turning literacy into a patriotic duty for every citizen.',
    journeySummary: 'Leningrad · Russian State Library',
    location: { place: 'Leningrad (St Petersburg), Russia', coords: [30.316, 59.934] },
    hideLabelPrompt:
      'Spot the red headscarf, bold geometric letters, and small night-school scene tucked along the left border. Why did Communist leaders treat reading and writing like a national emergency?',
    wallLabel:
      'Issued in Leningrad for the tenth anniversary of the 1917 Revolution, this bold “Down with Illiteracy!” (Likbez) poster urged workers to join evening classes so no Soviet citizen stayed unable to read. Mass literacy transformed lives and empowered women—yet also let the state feed every schoolchild approved Party propaganda.',
    chapters: [
      {
        heading: 'Opportunity and Control Together',
        body:
          'Under Tsars, most rural peasants never opened a book. Rapid Soviet schooling slashed illiteracy dramatically across the 1920s and 1930s—unlocking factory engineering jobs while narrowing what citizens were allowed to read.',
      },
      {
        heading: 'Women at the Centre of Modernisation',
        body:
          'Notice a working woman—not a bearded general—staring directly at the viewer. Expanding clinics, nurseries, and schools opened real public roles while expecting women to juggle factory shifts and family care.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'russia_soviet_union',
        lessonIndex: 10,
        title: 'Russia & the Soviet Union · Propaganda, Official Culture & Control',
      },
    ],
    connected: [
      {
        id: 'rsu_03',
        reason: 'Compare this 1927 literacy appeal with Moor’s 1920 Red Army recruitment poster',
      },
    ],
  },

  rsu_05: {
    id: 'rsu_05',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1930,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'c. 68 cm × 100 cm · anti-religious lithograph print',
    alt: 'Stark black, yellow, and red Soviet poster by Dmitry Moor titled Triumph of Christianity depicting a golden puppet-master manipulating chained workers pulling a giant yellow cross toward a red haloed figure.',
    hook: 'State-backed anti-religious poster attacking Orthodox faith during Stalin’s cultural war.',
    journeySummary: 'Moscow · League of the Militant Godless',
    location: { place: 'Moscow, Russia', coords: [37.62, 55.752] },
    hideLabelPrompt:
      'Trace the thin taut strings running from the golden top-hatted figure onto the bent workers’ backs. Why did Soviet authorities launch bitter poster attacks on churches throughout the 1920s and 1930s?',
    wallLabel:
      'Published by the Soviet League of the Militant Godless and signed by Dmitry Moor, this biting poster (“Triumph of Christianity”) portrays religion as chains controlled by rich capitalists. Throughout the 1930s, Stalin’s regime closed thousands of Orthodox churches, mosques, and synagogues, arresting clergy to crush rival loyalties outside the Communist Party.',
    chapters: [
      {
        heading: 'Targeting Rival Moral Authority',
        body:
          'Bolsheviks saw religious faith as a stubborn shield protecting peasant village traditions—and directly blocking collectivisation and obedience to Party doctrine.',
      },
      {
        heading: 'Faith Went Quiet, Not Away',
        body:
          'Despite posters mocking priests and demolishing cathedrals like Christ the Saviour in 1931, millions quietly kept icons hidden at home—forcing Stalin to reopen churches briefly during World War II.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'russia_soviet_union',
        lessonIndex: 11,
        title: 'Russia & the Soviet Union · Education, Youth & Rewriting the Past',
      },
    ],
    connected: [
      {
        id: 'rsu_06',
        reason: 'See priests depicted alongside kulaks in Stalin’s Ukrainian collectivisation poster',
      },
    ],
  },

  rsu_06: {
    id: 'rsu_06',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1931,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'c. 100 cm × 68 cm · Soviet Ukrainian lithograph poster',
    alt: 'Red, navy, and cream early-1930s Soviet Ukrainian poster showing a giant red farm worker blocking tiny caricatured priests and kulaks beneath Ukrainian Cyrillic text refusing them entry to the kolkhoz collective farm.',
    hook: 'Collectivisation propaganda framing resistance as betrayal—just before devastating famine struck.',
    journeySummary: 'Ukraine · Soviet State Publishing House',
    location: { place: 'Kharkiv, Ukraine', coords: [36.23, 49.993] },
    hideLabelPrompt:
      'Compare the towering bright-red woman holding a rake against the small grey figures pushed down bottom left and the tractors cruising behind. What harsh real-world policy did this glossy poster disguise?',
    wallLabel:
      'Printed in Soviet Ukraine during the early 1930s, this stark kolkhoz poster urges collective farmers to drive out “priests and kulaks.” By blaming grain shortfalls on imagined village enemies, Stalin’s propaganda masked brutal forced collectivisation and grain requisitions that triggered catastrophic famine—the Holodomor—claiming millions of lives across Ukraine and Kazakhstan.',
    chapters: [
      {
        heading: 'Utopia Above, Reality Below',
        body:
          'Rows of gleaming tractors promise modern plenty on the horizon. In reality, millions of peasants slaughtered livestock rather than surrender them, while deported “kulak” families perished in Arctic exile.',
      },
      {
        heading: 'Reversing 1917’s Promise',
        body:
          'Compare this poster directly against the 1917 Decree on Land: what began as land handed freely to villagers ended fourteen years later under harsh state grain quotas.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P3',
        isGcse: true,
        unitId: 'russia_soviet_union',
        lessonIndex: 13,
        title: 'Russia & the Soviet Union · Industrialisation & Five-Year Plans',
      },
    ],
    connected: [
      {
        id: 'rsu_01',
        reason: 'Contrast this 1930s kolkhoz campaign against Lenin’s 1917 Decree on Land',
      },
      {
        id: 'rsu_05',
        reason: 'Spot the exact anti-religious hostility linking both early-1930s campaigns',
      },
    ],
  },
};
