/**
 * Museum V2 — Curated Unit Sidecar: `crime_punishment` (All 6 Exhibits)
 * HistoryStep (historystep.co.uk)
 */

export const CRIME_PUNISHMENT_CURATED = {
  cp_01: {
    id: 'cp_01',
    wing: 'Power & Protest',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1122,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: '22 cm × 15 cm · roughly the size of a paperback book',
    alt: 'Photograph of a twelfth-century parchment folio from the Textus Roffensis featuring a large ornate initial G followed by bold Old English headings Godes feoh and dense dark script listing graded fines.',
    hook: 'The oldest surviving copy of English law, pricing every injury from a king to a labourer.',
    journeySummary: 'Rochester Cathedral · Medway Archives Centre',
    location: { place: 'Rochester, Kent', coords: [0.502, 51.388] },
    hideLabelPrompt:
      'Spot the large decorated letter G and the ranked lines of shillings below it. Why did early English kings write down exact silver prices for every crime instead of sending everyone to prison?',
    wallLabel:
      'Copied by monks at Rochester Cathedral around 1122, the Textus Roffensis preserves King Æthelberht’s seventh-century law code—the oldest written law in English. Beginning with church property (Godes feoh), it prices every theft, insult, and killing in shillings. Rather than imprisoning offenders, Anglo-Saxon communities used graded compensation (wergild) to halt deadly blood feuds.',
    chapters: [
      {
        heading: 'Why Status Set the Price',
        body:
          'Look down the neat columns of numbers: a bishop’s stolen property repaid eleven-fold, a priest’s nine-fold, and a commoner’s far less. Early English justice was deeply unequal—reflecting who sat at the top of society—yet still aimed to replace revenge killings with cash settlements.',
      },
      {
        heading: 'Surviving Fire and Civil War',
        body:
          'Bound into a small cathedral book by Norman scribes preserving English custom, this single manuscript survived medieval raids, the Reformation, and even falling into the River Medway during the seventeenth century—saving England’s earliest written voice in law.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'crime_punishment',
        lessonIndex: 0,
        title: 'Crime & Punishment · KT 1.1: Anglo-Saxon Crime, Tithings & Wergild',
      },
    ],
    connected: [
      {
        id: 'cp_02',
        reason: 'Jump from medieval compensation tariffs to early modern fears of treason and heresy',
      },
      {
        id: 'cp_03',
        reason: 'Contrast hand-copied cathedral law books with nineteenth-century printed policing gazettes',
      },
    ],
  },

  cp_02: {
    id: 'cp_02',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1603,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '19 cm tall · pocket-sized printed treatise',
    alt: 'Black-and-white printed title page reading Daemonologie, In Forme of a Dialogue, Divided into three books, written by King James, printed in London in 1603 with decorative woodcut borders.',
    hook: 'A ruling monarch’s pocket guide insisting witches were real enemies of the state.',
    journeySummary: 'London 1603 · Wellcome Collection',
    location: { place: 'London, England', coords: [-0.133, 51.525] },
    hideLabelPrompt:
      'Read the proud title across the top and the royal author’s name halfway down. How did a small printed book like this turn local village quarrels into capital trials across Britain?',
    wallLabel:
      'Printed in London in 1603—the year James VI of Scotland inherited the English throne—Daemonologie argued passionately that witches plotted directly against godly kings. By framing suspected witchcraft as both heresy and treason, royal print encouraged magistrates, neighbours, and later witch-hunters like Matthew Hopkins to treat rumours as urgent crimes.',
    chapters: [
      {
        heading: 'From Local Suspicion to Royal Policy',
        body:
          'Ordinary villagers had blamed illness or failed butter-churning on bad magic for centuries. When the king himself published a dialogue defending witch trials, magistrates across England gained powerful royal authority—and Parliament tightened the Witchcraft Act the very next year, in 1604.',
      },
      {
        heading: 'Why Print Changed Punishment',
        body:
          'Before printing presses, royal fears travelled slowly by herald. Cheap London editions spread the monarch’s arguments into parish halls and gentlemen’s libraries, helping fuel peak witch-hunts during the chaotic English Civil War of 1645–47.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'crime_punishment',
        lessonIndex: 7,
        title: 'Crime & Punishment · KT 2.4: Matthew Hopkins & East Anglian Witch-Hunts',
      },
    ],
    connected: [
      {
        id: 'cp_01',
        reason: 'Compare early modern religious panic with Anglo-Saxon compensation law',
      },
    ],
  },

  cp_03: {
    id: 'cp_03',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1831,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: '32 cm × 21 cm · folded newspaper sheet',
    alt: 'Front page of Police Gazette; or, Hue and Cry, No. 371, dated Saturday August 6, 1831, featuring the Royal Coat of Arms and printed columns listing rewards for forgery, theft, and stolen horses.',
    hook: 'Britain’s national crime sheet linking old hue-and-cry calls with the new Bow Street network.',
    journeySummary: 'London 1831 · British Library',
    location: { place: 'Bow Street, London', coords: [-0.122, 51.513] },
    hideLabelPrompt:
      'Look at the two old words printed beside the royal crest: Hue and Cry. Why was a national crime newspaper still running rewards for stolen horses in 1831, two years after Peel founded the Met?',
    wallLabel:
      'Published from Bow Street on 6 August 1831, Issue 371 of the Police Gazette; or, Hue and Cry listed stolen horses, forged cheques, church plate thefts, and cash rewards from Portsmouth to Scarborough. Its double title captures policing mid-transition—fusing centuries-old community pursuit with a modern national intelligence sheet distributed to magistrates and constables.',
    chapters: [
      {
        heading: 'One Foot in the Middle Ages',
        body:
          'Even in 1831, outside London most towns had no full-time police force. Victims still paid rewards and relied on parish constables reading notices aloud—proving policing changed gradually rather than overnight.',
      },
      {
        heading: 'Forensics in Fine Print',
        body:
          'Read the stolen-horse descriptions closely: “two white heels behind, small fullness on the near hock.” Before mugshots or fingerprints existed, sharp written detail was the best tracking tool officers possessed across Britain’s coaching roads.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'crime_punishment',
        lessonIndex: 8,
        title: 'Crime & Punishment · KT 3.1: Highway Robbery, Poaching & Smuggling',
      },
    ],
    connected: [
      {
        id: 'cp_04',
        reason: 'Follow the move from printed reward sheets to uniformed professional officers',
      },
      {
        id: 'cp_05',
        reason: 'Compare 1831 postal crime notices with instant 999 telephone dispatch',
      },
    ],
  },

  cp_04: {
    id: 'cp_04',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1953,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '24 cm tall · heavy cork shell covered in blue wool felt',
    alt: 'Black wool-felt British police Custodian helmet with a silver-white Brunswick star badge reading METROPOLITAN POLICE and the EIIR royal cypher inside the centre.',
    hook: 'Deliberately unmilitary headwear built to win public trust on London’s streets.',
    journeySummary: 'London · Metropolitan Police Heritage Collection',
    location: { place: 'New Scotland Yard, London', coords: [-0.125, 51.502] },
    hideLabelPrompt:
      'Spot the royal cypher at the centre and the rounded cork dome with no chinstrap or visor spike. Why did London’s police choose a tall civilian-style helmet instead of an army steel cap?',
    wallLabel:
      'Introduced in 1863 to replace Robert Peel’s original top hats, this Custodian helmet pattern carried Britain’s policing image into the reign of Elizabeth II (EIIR). Made of protective cork under navy felt and crowned with a silver Brunswick star, it projected calm authority without looking like an occupying army patrolling British streets.',
    chapters: [
      {
        heading: 'Peeling Away Military Fear',
        body:
          'When Peel created the Metropolitan Police in 1829, critics feared armed soldiers spying on free citizens. Deliberately dark blue uniforms, wooden truncheons, and unmistakable rounded helmets stressed “policing by consent”—making beat officers visible, approachable, and clearly civilian.',
      },
      {
        heading: 'A Design That Outlasted Horse Patrols',
        body:
          'While early 1829 officers wore reinforced leather-crowned top hats to resist blows, the 1863 Custodian helmet added height, a brass or silver comb, and ventilated crown—remaining iconic even after police cars and radios replaced foot beats.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'crime_punishment',
        lessonIndex: 10,
        title: 'Crime & Punishment · KT 3.3: Fielding Brothers, Peel’s Met & CID',
      },
    ],
    connected: [
      {
        id: 'cp_03',
        reason: 'See the professional street force emerging alongside the 1831 Police Gazette',
      },
    ],
  },

  cp_05: {
    id: 'cp_05',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1937,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '22 cm wide · weighted Bakelite desk telephone',
    alt: 'Black 300-series Bakelite GPO rotary telephone with silver finger wheel marked ENTERPRISE 1193 and a front instruction strip for London 01- dialling.',
    hook: 'The household rotary dial that connected ordinary streets straight to police in seconds.',
    journeySummary: 'London · Science Museum Group / BT Heritage',
    location: { place: 'Holborn, London', coords: [-0.114, 51.517] },
    hideLabelPrompt:
      'Trace the round finger wheel and the small printed notice along the black base. How did turning three numbers on a machine like this change what British people expected from the police?',
    wallLabel:
      'Built on the classic General Post Office 300-series pattern introduced in 1937—the exact year London launched the world’s first 999 emergency number—this heavy Bakelite telephone transformed crime reporting. Before 999, callers waited behind routine exchange queues or ran for a street constable; three quick turns summoned patrol cars in minutes.',
    chapters: [
      {
        heading: 'Why 999 and Not 111?',
        body:
          'On old rotary dials, the zero and nine slots sat farthest from the finger stop, preventing accidental bumps in the dark while staying easy to feel during a blackout or smoke-filled hallway. That small engineering choice saved thousands of minutes across wartime and post-war Britain.',
      },
      {
        heading: 'Closing the Gap Between Home and Station',
        body:
          'Speedy reporting raised public expectations too: residents began expecting rapid car responses rather than knowing a local beat bobby by name—sparking late twentieth-century debates over community policing and Neighbourhood Watch.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'crime_punishment',
        lessonIndex: 13,
        title: 'Crime & Punishment · KT 4.2: Modern Policing, Tech & DNA',
      },
    ],
    connected: [
      {
        id: 'cp_03',
        reason: 'Contrast 999 instant dispatch with slow postal reward notices in 1831',
      },
    ],
  },

  cp_06: {
    id: 'cp_06',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1889,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Full-sheet lithographed street map · London School of Economics',
    alt: 'Colour-coded section of Charles Booth’s 1889 poverty map of Whitechapel showing black shaded back streets around Christ Church Spitalfields alongside dark blue, brown, and red main roads.',
    hook: 'Colour-coded Victorian data proving poverty sat one alley away from busy London shops.',
    journeySummary: 'Whitechapel 1889 · LSE Booth Archive',
    location: { place: 'Whitechapel, East London', coords: [-0.071, 51.518] },
    hideLabelPrompt:
      'Compare the bright red main road cutting diagonally below with the solid black alleys tucked just north of it. Why did this colour map challenge Victorian newspapers blaming crime solely on “bad people”?',
    wallLabel:
      'Walked street by street with H Division police officers in 1889, Charles Booth’s colour-coded map exposed Whitechapel’s sharp contrasts. Red marked middle-class shopkeepers on Whitechapel High Street; dark blue and solid black flagged extreme poverty and cramped rookeries just yards behind them—linking dark alleys, overcrowding, and policing challenges across the East End.',
    chapters: [
      {
        heading: 'Built From Beat Constables’ Notebooks',
        body:
          'Booth didn’t guess from parliament speeches. His investigators walked beside Whitechapel policemen, rating every street door by door—making this map one of Britain’s earliest statistical bridges between living conditions and crime.',
      },
      {
        heading: 'What Maps Hide Behind Colours',
        body:
          'Black-shaded streets labelled residents as “semi-criminal” alongside destitute families simply unable to pay higher rent. Used carefully, Booth’s map reveals real hardship—and exposes Victorian class prejudice baked straight into the ink.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'crime_punishment',
        lessonIndex: 17,
        title: 'Crime & Punishment · KT 5.2: Whitechapel’s Inhabitants & Lodging Houses',
      },
    ],
    connected: [
      {
        id: 'cp_01',
        reason: 'Compare who wrote the rules—from medieval bishops to Victorian social surveyors',
      },
      {
        id: 'cp_04',
        reason: 'Link H Division’s street map to the Metropolitan Police officers walking it',
      },
    ],
  },
};
