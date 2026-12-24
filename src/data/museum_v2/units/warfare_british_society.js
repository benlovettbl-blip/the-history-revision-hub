/**
 * Museum V2 — Curated Unit Sidecar: `warfare_british_society` (All 6 Exhibits)
 * HistoryStep (historystep.co.uk)
 */

export const WARFARE_BRITISH_SOCIETY_CURATED = {
  warf_01: {
    id: 'warf_01',
    wing: 'Empire & Craft',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1449,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '4.6 m long · 6-tonne forged iron siege bombard',
    alt: 'Photograph of the massive black wrought-iron cannon Mons Meg resting on a heavy wooden wheeled carriage on Edinburgh Castle battlements, displaying visible iron barrel hoops.',
    hook: 'A six-tonne Flemish monster cannon that ended centuries of safe medieval stone castles.',
    journeySummary: 'Mons, Flanders to Edinburgh Castle',
    location: { place: 'Edinburgh Castle, Scotland', coords: [-3.2, 55.949] },
    hideLabelPrompt:
      'Look along the black iron barrel and count the thick metal bands wrapped tightly round it like barrel hoops. Why did a weapon too slow to aim at charging knights still change medieval warfare forever?',
    wallLabel:
      'Forged in Mons (modern Belgium) in 1449 and gifted to King James II of Scotland in 1457, Mons Meg fired 175 kg stone cannonballs across two miles. Built from long iron bars bound by shrunk-on hoops, giant bombards turned high curtain walls into crumbling targets—signalling the slow decline of feudal knights and castle independence.',
    chapters: [
      {
        heading: 'Built Like a Giant Wooden Barrel',
        body:
          'Fifteenth-century smiths couldn’t cast six tonnes of solid iron in one mould. Instead, they hammered long strips around a core and slid white-hot iron rings over them; as the hoops cooled, they gripped tight—giving gun “barrels” their lasting name.',
      },
      {
        heading: 'Slow, Terrifying, and Expensive',
        body:
          'Hauling Mons Meg took dozens of oxen, and firing it barely managed eight shots a day. Only wealthy kings—not rebellious local barons—could afford royal artillery trains, concentrating power directly in the Crown.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'warfare_british_society',
        lessonIndex: 0,
        title: 'Warfare & British Society · KT 1.1: Medieval Weapons & Decline of the Knight',
      },
    ],
    connected: [
      {
        id: 'warf_02',
        reason: 'Pair giant siege gunpowder with the tiny forged iron bodkin arrowhead',
      },
    ],
  },

  warf_02: {
    id: 'warf_02',
    wing: 'Empire & Craft',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1415,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '5.5 cm long · roughly the length of a thumb',
    alt: 'Studio photograph of a rusted narrow diamond-section medieval iron bodkin arrowhead laid vertically beside a millimetre ruler showing roughly 55 mm length.',
    hook: 'A cheap thumb-sized iron spike engineered to punch straight between knightly plate and mail.',
    journeySummary: 'England · Portable Antiquities Scheme',
    location: { place: 'Agincourt, Northern France', coords: [2.141, 50.464] },
    hideLabelPrompt:
      'Compare this razor-narrow iron point against the millimetre scale beside it. Why did medieval English smiths forge thin needle-like tips instead of wide hunting blades?',
    wallLabel:
      'Forged by English village blacksmiths and found across Britain through the Portable Antiquities Scheme, narrow iron bodkin arrowheads were mass-produced for royal longbowmen. Designed to slip cleanly between chainmail rings and dent weaker joints of armour, thousands hammered down in clouds—turning ordinary yeoman archers into battle-winners at Falkirk, Crécy, and Agincourt.',
    chapters: [
      {
        heading: 'Cheap Enough to Lose Thousands',
        body:
          'One skilled sword took weeks; one blacksmith forged dozens of socketed bodkins in a single afternoon. Supplied in barrels by royal sheriffs, cheap arrows let English kings field disciplined armies drawn from everyday villages.',
      },
      {
        heading: 'Armour’s Race Against the Arrow',
        body:
          'Plate armour grew thicker and more rounded specifically to glance bodkin points sideways. Eventually, steel plate proved strong enough to deflect longbow shafts—pushing warfare forward toward gunpowder muskets.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'warfare_british_society',
        lessonIndex: 3,
        title: 'Warfare & British Society · KT 1.4: The Battle of Agincourt (1415)',
      },
    ],
    connected: [
      {
        id: 'warf_01',
        reason: 'Contrast mass-produced longbow tips with royal siege artillery',
      },
      {
        id: 'warf_04',
        reason: 'Jump forward to industrial precision with the 1853 Enfield rifle',
      },
    ],
  },

  warf_03: {
    id: 'warf_03',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1645,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'c. 26 cm long · hammered sheet-iron cavalry helmet',
    alt: 'Overhead museum photograph of a corroded seventeenth-century iron lobster-tail pot helmet with a central raised comb, pointed front brim, flanged neck guard, and a rust perforation along one side.',
    hook: 'Battle-worn Civil War iron helmet worn by Parliament’s disciplined New Model Army cavalry.',
    journeySummary: 'England · Portable Antiquities Scheme',
    location: { place: 'Naseby, Northamptonshire', coords: [-0.985, 52.405] },
    hideLabelPrompt:
      'Spot the wide flattened tail protecting the rear and the pointed brim projecting forward. Why had soldiers traded away heavy enclosed medieval helmets for open-faced iron pots like this?',
    wallLabel:
      'Surviving from England’s Civil Wars of the 1640s, this corroded iron “lobster-tail” pot helmet equipped cavalrymen such as Oliver Cromwell’s Ironsides. Ditching heavy visors for an open face, wide neck flange, and sliding nasal bar gave horsemen vital vision and breathing space while deflecting sweeping sword cuts during decisive charges like Naseby (1645).',
    chapters: [
      {
        heading: 'Built for Promotion on Merit, Not Birth',
        body:
          'Earlier helmets belonged to noble knights. Under the New Model Army, thousands of standardised, affordable iron pots were issued centrally—equipping tradesmen, farmers, and apprentices trained in disciplined battlefield charges.',
      },
      {
        heading: 'Why Armour Couldn’t Beat Lead Balls',
        body:
          'Full plate could no longer stop close-range musket balls without becoming impossibly heavy. Lighter iron pots protected against cavalry sabres and falling debris while accepting that firepower now ruled the battlefield.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'warfare_british_society',
        lessonIndex: 5,
        title: 'Warfare & British Society · KT 2.2: Recruitment & the New Model Army',
      },
    ],
    connected: [
      {
        id: 'warf_04',
        reason: 'Follow the shift from sabres and light armour to long-range rifled muskets',
      },
    ],
  },

  warf_04: {
    id: 'warf_04',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1853,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '1.4 m long · 4.1 kg percussion rifled musket',
    alt: 'Full-length side photograph against a black background of a Pattern 1853 Enfield rifled musket with dark walnut stock, three steel barrel bands, adjustable ladder rear sight, percussion lock, and brass nosecap.',
    hook: 'The factory-made rifle that multiplied infantry range—and made cavalry charges deadly.',
    journeySummary: 'Enfield, Middlesex · Royal Armouries',
    location: { place: 'Royal Small Arms Factory, Enfield', coords: [-0.044, 51.674] },
    hideLabelPrompt:
      'Look closely at the stepped metal sight perched midway down the long steel barrel. Why did putting tiny spiral grooves inside this tube destroy old Napoleonic line tactics?',
    wallLabel:
      'Issued to British troops from 1853 and mass-produced using interchangeable machine parts at Enfield Lock, this percussion rifled musket fired conical Minié bullets accurately beyond 500 yards—over five times farther than smoothbore Brown Bess muskets. Used during the Crimean War, it made upright close-packed charges catastrophic and forced armies into trenches.',
    chapters: [
      {
        heading: 'From Master Craftsman to Assembly Line',
        body:
          'Earlier guns had hand-filed locks that only fit one stock. Industrial steam machinery at Enfield stamped thousands of identical parts—speeding battlefield repairs and reshaping Britain’s factory economy.',
      },
      {
        heading: 'Also a Flashpoint of Empire',
        body:
          'In India in 1857, rumours that paper cartridges for this exact Enfield rifle were greased with cow and pig fat helped ignite the Indian Rebellion—showing how one industrial weapon echoed across the globe.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'warfare_british_society',
        lessonIndex: 8,
        title: 'Warfare & British Society · KT 3.1: Industrialisation & Rifled Weaponry',
      },
    ],
    connected: [
      {
        id: 'warf_02',
        reason: 'Contrast hand-forged medieval arrowheads with steam-tooled rifled barrels',
      },
      {
        id: 'warf_05',
        reason: 'Jump forward ninety years to invisible radio-wave warfare',
      },
    ],
  },

  warf_05: {
    id: 'warf_05',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1940,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: true,
    institutionType: 'museum',
    tone: 'standard',
    scale: '110 m tall · steel coastal transmitter lattice towers',
    alt: 'Black-and-white wartime photograph across an open Sussex field showing three towering steel Chain Home radar transmitter masts on the left and four shorter receiver towers on the right.',
    hook: 'The coastal steel towers that let Britain spot enemy bombers before they crossed the sea.',
    journeySummary: 'Poling, West Sussex · Imperial War Museums',
    location: { place: 'Poling, West Sussex', coords: [-0.517, 50.838] },
    hideLabelPrompt:
      'Compare the three towering steel masts on the left with the four shorter lattice towers across the grass. How did invisible radio waves bounced off those wires turn a desperate 1940 defence around?',
    wallLabel:
      'Standing silently above West Sussex fields, Chain Home stations like Poling beamed radio pulses across the English Channel to detect incoming Luftwaffe formations up to 120 miles away. Operated largely by young women of the WAAF watching green cathode-ray blips, radar meant RAF fighters waited aloft at the right height instead of burning scarce fuel patrolling blindly.',
    chapters: [
      {
        heading: 'Science Joined the Front Line',
        body:
          'Unlike guns or shells, Chain Home never fired a shot. Yet linking coastal stations by buried telephone lines straight to Fighter Command’s map tables made radar the decisive force multiplier of the Battle of Britain.',
      },
      {
        heading: 'Home Front Specialists',
        body:
          'Plotting range, height, and raid size inside darkened bunkers demanded steady concentration under bombardment—pulling thousands of young British women directly into vital front-line technical warfare.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'warfare_british_society',
        lessonIndex: 12,
        title: 'Warfare & British Society · KT 4.1: Modern Weapons & Specialised Corps',
      },
    ],
    connected: [
      {
        id: 'warf_06',
        reason: 'See the bombs that still slipped through coastal radar onto London’s streets',
      },
    ],
  },

  warf_06: {
    id: 'warf_06',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1945,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Oversized survey sheet · Ordnance Survey 1:2,500 base map',
    alt: 'Colour detail of the London County Council Bomb Damage Map around Temple Place and Victoria Embankment showing numbered red circles stamped 1896 and 1109 marking wartime bomb strikes.',
    hook: 'London’s secret colour-coded ledger recording every Blitz hit street by street.',
    journeySummary: 'Temple Place, London · London Metropolitan Archives',
    location: { place: 'Temple Place, Central London', coords: [-0.114, 51.511] },
    hideLabelPrompt:
      'Spot the giant crimson bullseye numbered 1109 next to Middle Temple Library and the smaller red ring marked 1896. Why did London’s council hide maps like this from the newspapers throughout the war?',
    wallLabel:
      'Compiled quietly by London County Council architects throughout 1940–45, these hand-tinted maps logged every high-explosive hit, V-1 flying bomb, and V-2 strike by numbered incident circle. Colour washes showed total destruction versus repairable walls—vital for rescue planning and post-war rebuilding, yet strictly censored during wartime so German planners couldn’t check accuracy.',
    chapters: [
      {
        heading: 'Censorship vs Cold Fact',
        body:
          'Wartime radio bulletins kept morale up with vague lines about “damage in southern England.” Inside County Hall, surveyors recorded exact craters down to individual street corners, libraries, and water mains.',
      },
      {
        heading: 'Shaping the Post-War City',
        body:
          'Once sirens fell silent in 1945, those stark red and purple blocks became blueprints for rebuilding London—helping shape new council estates, wider roads, and modern urban planning.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'warfare_british_society',
        lessonIndex: 21,
        title: 'Warfare & British Society · KT 5.5: Blitz Propaganda, Censorship & Maps',
      },
    ],
    connected: [
      {
        id: 'warf_05',
        reason: 'Pair coastal Chain Home radar with the street-level map logging attacks on London',
      },
      {
        id: 'warf_01',
        reason: 'Compare 1449 stone-castle siege warfare with twentieth-century total air war',
      },
    ],
  },
};
