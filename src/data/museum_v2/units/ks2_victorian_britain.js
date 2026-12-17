/**
 * Museum V2 — Curated Unit Sidecar: `ks2_victorian_britain` (Exhibits `ks2vic_01`–`ks2vic_06`)
 * HistoryStep (historystep.co.uk)
 */

export const KS2_VICTORIAN_BRITAIN_CURATED = {
  ks2vic_01: {
    id: 'ks2vic_01',
    wing: 'Trade & Money',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1872,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~5 cm wide · slips neatly into a waistcoat pocket',
    alt: 'Silver open-faced pocket watch on black with a white Roman-numeral enamel dial, a small 60-second sub-dial at the bottom, and a long silver link chain holding a T-bar clasp and tiny brass winding key.',
    hook: 'A Birmingham pocket watch that helped put fast Victorian trains onto one national clock.',
    journeySummary: 'Birmingham-made · Held in Auckland',
    location: { place: 'Birmingham, England (Held in Auckland)', coords: [-1.8904, 52.4862] },
    hideLabelPrompt:
      'Spot the tiny 60-second dial at the bottom of the white face and the small brass winding key dangling from the silver chain. Before fast steam trains, Bristol clocks ran ten minutes behind London—why did railway guards suddenly need exact seconds?',
    wallLabel:
      'A tiny 60-second dial sits below black Roman numerals on this silver watch, linked by a T-bar chain to its brass winding key. Hallmarked in Birmingham in 1872, watches like this helped railway workers and passengers keep standard Greenwich “Railway Time” so speeding steam trains did not crash.',
    chapters: [
      {
        heading: 'When Bristol Ran Ten Minutes Behind London',
        body:
          'Before the 1840s Railway Mania, towns set their clocks by the midday sun, so local noon arrived ten minutes later in Bristol than in London. Fast steam trains made sun-time dangerous. Railway companies insisted on shared Greenwich time across every station, signal box, and pocket watch.',
      },
      {
        heading: 'A Birmingham Watch Far From Home',
        body:
          'Silver hallmarks prove this watch was assayed in Birmingham in 1872, and it is now cared for at Auckland War Memorial Museum in New Zealand (1967.64, H189). No ledger survives to name the original owner or say whether a British guard or emigrant carried it.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_victorian_britain',
        lessonIndex: 0,
        title: 'Enquiry 1: Young Queen Victoria, Steam Railways and Shrinking Britain (1837–1860)',
      },
    ],
    connected: [
      {
        id: 'ks2vic_05',
        reason: 'See how Victorian railways also carried visitors to see inventions at the 1851 Great Exhibition',
      },
      {
        id: 'ks2vic_02',
        reason: 'Follow the steam engines that powered both railway locomotives and Lancashire cotton mills',
      },
    ],
  },

  ks2vic_02: {
    id: 'ks2vic_02',
    wing: 'Empire & Craft',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1894,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~35 cm long · heavy as a wooden mallet with steel tips',
    alt: 'Polished brown hardwood flying shuttle with pointed steel ends resting across freshly woven blue-and-white striped cotton cloth on a wooden-framed Lancashire power loom, with white cotton thread trailing from its side hole.',
    hook: 'A steel-tipped wooden shuttle that slammed across noisy Lancashire looms dozens of times each minute.',
    journeySummary: 'Single site · Burnley, Lancashire',
    location: { place: 'Queen Street Mill, Burnley, Lancashire', coords: [-2.2156, 53.7972] },
    hideLabelPrompt:
      'Look closely at the sharp metal tips at both ends of this boat-shaped piece of wood and the fine white thread peeking out of its side hole. Why did weavers need a heavy steel-pointed shuttle resting atop striped cotton cloth?',
    wallLabel:
      'Sharp steel tips cap both ends of this smooth wooden boat, while white cotton thread trails from a hole in its side. Inside deafening Lancashire mills, steam-powered hammers slammed shuttles like this across looms dozens of times a minute, weaving striped cloth while child workers dodged flying splinters.',
    chapters: [
      {
        heading: 'Cotton Towns Built on Speed and Danger',
        body:
          'Steam engines drove hundreds of looms in a single Lancashire weaving shed, turning raw cotton shipped from overseas plantations into cheap cloth for Britain and the world. If a wooden pirn snapped or a shuttle flew off its track, workers risked bruised ribs or lost eyesight.',
      },
      {
        heading: 'A Late-Victorian Mill Survivor',
        body:
          'Photographed on a loom at Queen Street Mill Textile Museum in Burnley, which opened in 1894, this shuttle dates from the end of Queen Victoria’s reign. Even so, its hardwood body and metal tips match the dangerous shuttles used by child piecers across earlier Victorian decades.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_victorian_britain',
        lessonIndex: 1,
        title: 'Enquiry 2: Chimneys, Cotton Mills and Children Underground (1837–1850)',
      },
    ],
    connected: [
      {
        id: 'ks2vic_06',
        reason: 'Compare the striped cloth made in Lancashire cotton mills with the woollen grip on a home iron',
      },
      {
        id: 'ks2vic_04',
        reason: 'Contrast tired child workers in cotton mills with a ten-year-old girl stitching linen at school',
      },
    ],
  },

  ks2vic_03: {
    id: 'ks2vic_03',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1813,
    keyStage: 'KS2',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '45 mm wide, 72 g · heavier and wider than a £2 coin',
    alt: 'Both sides of a dark weathered copper-alloy token beside a 5 cm ruler on white: the front shows a clock-towered brick workhouse stamped BIRMINGHAM 1813 THREE PENCE, and the back bears a shield reading ONE POUND NOTE FOR 80 TOKENS.',
    hook: 'A chunky 1813 copper token from Birmingham’s workhouse—before the strict 1834 Poor Law.',
    journeySummary: 'Birmingham mint · Cambridgeshire PAS',
    location: { place: 'Birmingham, England', coords: [-1.8986, 52.4814] },
    hideLabelPrompt:
      'Compare both faces beside the 5 cm ruler: spot the long building with a central clock tower on the left, and the shield on the right reading “ONE POUND NOTE ... FOR 80 TOKENS”. Why did a workhouse mint its own heavy money in 1813?',
    wallLabel:
      'A brick building with a tall clock tower fills this weathered copper token, stamped “BIRMINGHAM”, “1813”, and “THREE PENCE”. During a coin shortage, Birmingham’s workhouse gave out chunky tokens so poor families could buy bread outside—until Parliament’s harsh 1834 Poor Law forced families inside workhouse walls.',
    chapters: [
      {
        heading: 'How the 1834 Poor Law Changed Everything',
        body:
          'Before 1834, many parishes gave poor families small cash or food payments to survive at home. Under the 1834 New Poor Law—just three years before Queen Victoria took the throne—Parliament ended outdoor cash relief for able-bodied adults, separating parents and children inside grim workhouses.',
      },
      {
        heading: 'Lost in Cambridgeshire Soil',
        body:
          'Recorded by the Portable Antiquities Scheme (FindID 853233) after being dug up in Cambridgeshire, this heavy 71.9-gram token travelled roughly 150 kilometres from Birmingham. Soil marks show where it rested for decades, yet archaeology cannot reveal whose pocket dropped it or how it reached East Anglia.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_victorian_britain',
        lessonIndex: 2,
        title: 'Enquiry 3: Workhouses, Ragged Schools and Champions of Reform (1834–1880)',
      },
    ],
    connected: [
      {
        id: 'ks2vic_04',
        reason: 'Compare workhouse poverty before 1834 with fee-paying school needlework in 1838',
      },
      {
        id: 'ks2vic_06',
        reason: 'Link poor families buying daily bread to the heavy kitchen work inside Victorian homes',
      },
    ],
  },

  ks2vic_04: {
    id: 'ks2vic_04',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1838,
    keyStage: 'KS2',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~40 cm tall · framed like a family school certificate',
    alt: 'Wooden-framed linen needlework sampler on white showing green and red floral borders, stitched capital and lowercase alphabets, numbers 1 to 25, an eight-line rhyme beginning “Behold the labour of my tender age”, a tiny brown deer, and the signature “Eliza Ann Griffiths Aged 10 years 1838”.',
    hook: 'Every stitched letter and tiny deer finished by a ten-year-old schoolgirl in 1838.',
    journeySummary: 'British-stitched · Held in Auckland',
    location: { place: 'Britain (Exact town unrecorded)', coords: [-1.47, 52.56] },
    hideLabelPrompt:
      'Read the stitched rows from top to bottom: capital letters A–Z, numbers 1–25, an eight-line verse, and a tiny brown deer beside “Eliza Ann Griffiths Aged 10 years 1838”. Why did ten-year-old girls spend weeks sewing alphabets?',
    wallLabel:
      'Neat stitched letters, numbers 1 to 25, and a tiny brown deer fill this linen cloth, signed “Eliza Ann Griffiths Aged 10 years 1838”. Decades before the 1870 Education Act opened schools to every child, girls in classrooms proved reading and sewing skills by stitching samplers.',
    chapters: [
      {
        heading: 'Schooling Before the 1870 Education Act',
        body:
          'When Eliza finished this sampler in 1838—just one year into Victoria’s reign—school was not free or compulsory. Only families who could pay small fees or find charity places sent girls to classrooms, where neat handwriting, tidy stitches, and verses about obeying parents mattered deeply.',
      },
      {
        heading: 'Whose Childhood Is Missing From Linen',
        body:
          'Because fine linen and coloured threads cost money, this sampler at Auckland War Memorial Museum (1965.78 / 809-1) captures a lucky ten-year-old’s pride, yet tells us nothing about the millions of poor 1838 children working long shifts in cotton mills, coal mines, or fields.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_victorian_britain',
        lessonIndex: 3,
        title: 'Enquiry 4: Inside a Victorian Classroom — Slates, Drill and the 1870 School Act (1870–1901)',
      },
    ],
    connected: [
      {
        id: 'ks2vic_02',
        reason: 'Compare a ten-year-old girl inside a classroom with children her age working in Lancashire mills',
      },
      {
        id: 'ks2ww2_04',
        reason: 'See another hand-stitched textile piece made by hand a century later during World War II',
      },
    ],
  },

  ks2vic_05: {
    id: 'ks2vic_05',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1851,
    keyStage: 'KS2',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~30 cm long · held up to the face like binoculars',
    alt: 'Two 19th-century stereoscope viewers and five fanned cardboard photo cards on a bright white surface: at top left a wooden handheld viewer with an embossed silver eye hood holding a camel scene, at top right a mahogany box viewer with a hinged flap, and five double-image photo cards below.',
    hook: 'Queen Victoria loved this 1851 invention that turned two flat photos into 3D scenes.',
    journeySummary: 'Single site · Bremerhaven collection',
    location: { place: 'Bremerhaven, Germany', coords: [8.5809, 53.5396] },
    hideLabelPrompt:
      'Look closely at the five fanned cardboard cards at the bottom and the card clipped onto the wooden frame at top left. Every card holds TWO nearly identical photos side by side—why couldn’t a single picture create that effect?',
    wallLabel:
      'Every fanned cardboard card carries two nearly identical photos side by side, matching the twin lenses inside the wooden viewers above. After Queen Victoria tried Sir David Brewster’s stereoscope at the 1851 Crystal Palace, families bought viewers in huge numbers to make castles and camel caravans pop into 3D.',
    chapters: [
      {
        heading: 'How Two Cameras Tricked the Victorian Brain',
        body:
          'Twin-lens cameras snapped two photographs spaced roughly as far apart as a person’s left and right eyes. Peering through the curved silver eye hood or the wooden box’s lenses forced your brain to blend both flat pictures into a single solid scene with astonishing depth.',
      },
      {
        heading: 'A German Museum Pair Showing a British Craze',
        body:
          'These surviving instruments belong to the Schulhistorische Sammlung (School Historical Museum) in Bremerhaven, Germany, and the fanned cards include European buildings alongside a Middle Eastern camel scene. They show how the 1851 Crystal Palace optical craze spread rapidly across Europe as well as British parlours.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_victorian_britain',
        lessonIndex: 4,
        title: 'Enquiry 5: Workshop of the World — The 1851 Crystal Palace and Dazzling Inventions (1851–1901)',
      },
    ],
    connected: [
      {
        id: 'ks2vic_01',
        reason: 'Pair optical science from the 1851 Great Exhibition with Greenwich Railway Time precision',
      },
      {
        id: 'ks2vic_06',
        reason: 'Compare dazzling Victorian parlour inventions with everyday coal-range chores downstairs',
      },
    ],
  },

  ks2vic_06: {
    id: 'ks2vic_06',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1875,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~18 cm long · heavy as a house brick in cast iron',
    alt: 'Rear view of a heavy dark grey cast-iron box flat iron on a blue studio backdrop, showing rough dark woollen cloth stitched tightly around the curved handle and a small metal latch opening into a hollow rear cavity holding a thick metal heating block.',
    hook: 'Before electricity, Victorian laundry ran on heavy cast-iron boxes stuffed with fire-heated bricks.',
    journeySummary: 'British-made · Held in Auckland',
    location: { place: 'Britain (Exact town unrecorded)', coords: [-1.47, 52.56] },
    hideLabelPrompt:
      'Look at the back end of this heavy iron triangle: spot the little metal latch holding a thick block inside the hollow base, and the dark stitched wool wrapped tightly around the handle. Why did ironing without electricity need both?',
    wallLabel:
      'Dark rough wool is stitched around this curved handle, while a rear metal catch locks a thick iron block inside the hollow base. Before electric irons reached homes, Victorian servants and mothers heated metal slugs in glowing kitchen coals, keeping heavy box irons scorching hot for Tuesday laundry.',
    chapters: [
      {
        heading: 'Shared Chores Across Rich and Poor Homes',
        body:
          'In wealthy Victorian townhouses, scullery maids and laundresses heated two metal bricks on a coal range—sliding a glowing brick inside with tongs so soot stayed off clean white collars. In cramped back-to-back cottages, working-class mothers wrestled the same heavy heat with fewer helpers.',
      },
      {
        heading: 'Workshop Marks Without a Street Address',
        body:
          'Stamped only with simple maker initials (“F J” on the body and “S” on the block) and preserved at Auckland War Memorial Museum (650828-3), this iron hides its exact town and owner. Even the hand-stitched wool pad keeps silent about whose palms it protected from burns.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_victorian_britain',
        lessonIndex: 5,
        title: 'Enquiry 6: Rich and Poor Homes, Seaside Holidays and Victoria’s 63-Year Legacy (1850–1901)',
      },
    ],
    connected: [
      {
        id: 'ks2vic_02',
        reason: 'See the striped Lancashire cotton cloth that Victorian box irons pressed smooth each week',
      },
      {
        id: 'ks2vic_03',
        reason: 'Compare daily household struggle with earlier parish poor relief before the 1834 workhouses',
      },
    ],
  },
};
