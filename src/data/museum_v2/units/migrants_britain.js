/**
 * Museum V2 — Curated Unit Sidecar: `migrants_britain` (All 6 Exhibits)
 * HistoryStep (historystep.co.uk)
 */

export const MIGRANTS_BRITAIN_CURATED = {
  mig_01: {
    id: 'mig_01',
    wing: 'Empire & Craft',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 775,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '24 cm tall · riveted iron crown with brass Latin crest',
    alt: 'Side-angled museum photograph of the eighth-century Coppergate Helmet showing dark iron plates joined by ornate gilded brass strips, interlocking nose guard, ear hinges, and chainmail neck guard.',
    hook: 'A royal Northumbrian helmet buried safely down a York well before Viking raids.',
    journeySummary: 'Coppergate, York · Yorkshire Museum',
    location: { place: 'York, England', coords: [-1.08, 53.958] },
    hideLabelPrompt:
      'Trace the gleaming brass strip arching cleanly over the crown from forehead to neck. What language runs along that metal crest—and why does it reveal the world Vikings entered when they settled York?',
    wallLabel:
      'Dug from a wooden well at Coppergate in 1982, this late eighth-century iron helmet belonged to a wealthy Northumbrian lord shortly before Scandinavian settlement reshaped York into Jorvik. Along its brass crest runs a Latin Christian prayer naming “Oshere”, proving northern England was already a cultured, literate kingdom attracting raiders, traders, and newcomers alike.',
    chapters: [
      {
        heading: 'Built for Prestige as Much as Battle',
        body:
          'Thin hinged cheek-pieces and gilded animal-head brasswork weren’t cheap infantry gear. Only an elite warrior could commission this helmet—yet its burial in a timber-lined well hints someone hid a treasured heirloom during turbulent times.',
      },
      {
        heading: 'Meeting Point of Two Worlds',
        body:
          'When Danish Vikings captured York in 866, they didn’t step onto empty ground. Scandinavian craftspeople moved straight into bustling Northumbrian workshops, blending Anglo-Saxon metalwork, Christian Latin literacy, and Norse trade links into one thriving city.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'migrants_britain',
        lessonIndex: 3,
        title: 'Migrants in Britain · KT 1.3: The City of York Under the Vikings (Jorvik)',
      },
    ],
    connected: [
      {
        id: 'mig_02',
        reason: 'Pair the pre-Viking York helmet with the global silver buried in the Vale of York',
      },
    ],
  },

  mig_02: {
    id: 'mig_02',
    wing: 'Trade & Money',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 927,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Cup ~10 cm wide · hoard weighing 1.3 kg of silver and gold',
    alt: 'Museum photograph against black backdrop showing a decorated gilded silver Carolingian cup packed with soil and coins surrounded by cut silver hack-silver bars, twisted arm-rings, brooch, and medieval pennies.',
    hook: 'One Viking farmer’s buried savings—connecting York to Iraq, France, Russia, and Ireland.',
    journeySummary: 'Harrogate, Yorkshire · British Museum',
    location: { place: 'Harrogate, Yorkshire', coords: [-1.542, 53.992] },
    hideLabelPrompt:
      'Count the broken metal bars and bent rings laid beside the ornate French-made cup. Why did Viking traders carry hacked-up chunks of jewellery alongside stamped silver coins?',
    wallLabel:
      'Found near Harrogate in 2007 and buried around 927, the Vale of York Hoard holds 617 silver coins, cut hack-silver ingots, and arm-rings inside a looted or traded gilded cup made in northern France. Coins struck in Anglo-Saxon England, Viking York, Ireland, Russia, and the Abbasid Caliphate prove early migrants plugged Britain directly into Eurasian trade.',
    chapters: [
      {
        heading: 'Silver Weighed, Not Just Counted',
        body:
          'Unlike modern bank notes, Viking merchants trusted weight and purity above a king’s portrait. A trader could chop an arm-ring or foreign brooch straight into “hack-silver” chips and balance them cleanly on folding brass scales in York’s markets.',
      },
      {
        heading: 'Evidence of a Connected Island',
        body:
          'Every piece inside this cup crossed water—some forged in Frankish abbeys, others minted thousands of miles east in Samarkand and Baghdad. Long before the modern era, Yorkshire already sat at a crossroads of migration and exchange.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'migrants_britain',
        lessonIndex: 0,
        title: 'Migrants in Britain · KT 1.1: Vikings & Normans, c800–c1100',
      },
    ],
    connected: [
      {
        id: 'mig_01',
        reason: 'Compare the global Viking silver hoard with the Anglo-Saxon helmet from York',
      },
      {
        id: 'mig_03',
        reason: 'Jump forward to skilled continental craft transformed in Spitalfields workshops',
      },
    ],
  },

  mig_03: {
    id: 'mig_03',
    wing: 'Empire & Craft',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1745,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Panel c. 54 cm wide · brocaded damask silk dress fabric',
    alt: 'Close-up photograph of eighteenth-century cream Spitalfields silk woven with pale damask foliage and richly embroidered sprays of red, yellow, and dark green blossoms.',
    hook: 'Delicate flower-woven silk spun in East London after French refugees rebuilt English fashion.',
    journeySummary: 'Spitalfields, London · V&A Museum',
    location: { place: 'Spitalfields, East London', coords: [-0.075, 51.519] },
    hideLabelPrompt:
      'Peer closely behind the bright red and yellow flower threads to spot the ghostly cream-on-cream shapes woven right into the ground. How did skilled refugees transform East London into Europe’s luxury silk hub?',
    wallLabel:
      'Woven in Spitalfields around 1745, this shimmering cream silk showcases the breathtaking skill French Huguenot refugees brought to London after Louis XIV revoked the Edict of Nantes in 1685. Combining invisible raised damask patterns with vivid coloured brocade flowers, refugee weavers—alongside English designers like Anna Maria Garthwaite—powered Britain’s luxury textile export boom.',
    chapters: [
      {
        heading: 'From Persecution to East End Lofts',
        body:
          'When France outlawed Protestantism in 1685, tens of thousands of Huguenot families fled across the Channel. Tall wide-windowed attic houses along Fournier Street caught maximum daylight so weavers could thread thousands of fine silk warps without losing their place.',
      },
      {
        heading: 'Friction and Shared Mastery',
        body:
          'Local English weavers initially resented newcomers competing for wages, yet within a generation Huguenot looms trained English apprentices and turned “Spitalfields silk” into a prized badge worn from London courts to colonial Virginia.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'migrants_britain',
        lessonIndex: 7,
        title: 'Migrants in Britain · KT 2.3: Huguenots in Seventeenth-Century England',
      },
    ],
    connected: [
      {
        id: 'mig_04',
        reason: 'Compare seventeenth-century European refugees with post-war Commonwealth arrivals',
      },
    ],
  },

  mig_04: {
    id: 'mig_04',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1948,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Folio ledger sheet · stamped 22 June 1948',
    alt: 'Photograph of the printed passenger manifest header for M.V. Empire Windrush stamped by the Immigration Officer London on 22 June 1948, listing Tilbury as port of arrival and age-category tallies along the lower row.',
    hook: 'The official Tilbury ledger recording the Windrush generation as British subjects arriving home.',
    journeySummary: 'Tilbury, Essex · The National Archives, Kew',
    location: { place: 'Tilbury Docks, Essex', coords: [0.359, 51.454] },
    hideLabelPrompt:
      'Spot the faded round rubber stamp dated 22 JUN 1948 and the ship name typed cleanly across the top line. Why did these passengers carry British passports instead of foreign visas when they docked at Tilbury?',
    wallLabel:
      'Stamped by immigration officials at Tilbury on 22 June 1948, this Board of Trade passenger list logged 1,027 travellers aboard the M.V. Empire Windrush—over 800 from the Caribbean. Under the British Nationality Act passed that same year, they arrived not as foreign aliens but as citizens of the United Kingdom and Colonies answering calls to rebuild post-war Britain.',
    chapters: [
      {
        heading: 'Look at the Hidden Numbers',
        body:
          'Handwritten totals along the bottom divide adults, accompanied spouses, children, and infants—silently dispelling the myth that only young single men sailed on Windrush. Families, ex-RAF mechanics, nurses, and musicians disembarked side by side.',
      },
      {
        heading: 'From Legal Welcome to Everyday Barriers',
        body:
          'While official ink welcomed Commonwealth citizens to fill NHS and London Transport vacancies, many newcomers encountered “No Blacks, No Irish, No Dogs” signs on lodging-house windows across areas like Notting Hill.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'migrants_britain',
        lessonIndex: 16,
        title: 'Migrants in Britain · KT 5.1: Post-War Notting Hill & Caribbean Arrival',
      },
    ],
    connected: [
      {
        id: 'mig_05',
        reason: 'Follow the Windrush generation’s children pushing back with Rock Against Racism',
      },
      {
        id: 'mig_06',
        reason: 'Connect 1948 arrival rights to the 1971 Mangrove Nine courtroom defence',
      },
    ],
  },

  mig_05: {
    id: 'mig_05',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1978,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '32 mm wide · tin-backed enamel lapel badge',
    alt: 'Round black-and-pink metal pin badge showing a tilted five-pointed black star stamped with bold pink capital letters reading ROCK AGAINST RACISM.',
    hook: 'A tiny jacket-lapel badge uniting punk guitars, reggae basslines, and anti-racist crowds.',
    journeySummary: 'London · People’s History Museum, Manchester',
    location: { place: 'Victoria Park, East London', coords: [-0.036, 51.536] },
    hideLabelPrompt:
      'Think about how small and cheap this pink-and-black tin button was to stamp and pin onto a denim jacket. Why did youth music become such a powerful weapon against street racism in late-1970s Britain?',
    wallLabel:
      'Worn across school playgrounds, gig queues, and marches from 1976 onward, this Rock Against Racism (RAR) pin badge marked a grassroots movement uniting Black and white British youth against the far-right National Front. Culminating in April 1978’s Victoria Park carnival of 80,000 people, bands like The Clash and Steel Pulse turned shared music into public solidarity.',
    chapters: [
      {
        heading: 'Built in Bedrooms, Not Parliament',
        body:
          'Founded by photographers, designers, and musicians furious at racist remarks onstage, RAR printed DIY fanzines, hand-stencilled posters, and cheap pin badges. Wearing one on a bus instantly signalled which side of a tense decade you stood on.',
      },
      {
        heading: 'Shaping Modern British Culture',
        body:
          'Even when laws lagged behind, mixed gigs helped shift everyday attitudes—turning reggae, ska, and two-tone into mainstream British sounds shared across every postcode.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'migrants_britain',
        lessonIndex: 13,
        title: 'Migrants in Britain · KT 4.2: Public Services, Anti-Racism & Race Relations',
      },
    ],
    connected: [
      {
        id: 'mig_06',
        reason: 'Pair 1970s youth solidarity with the Notting Hill Mangrove Nine protest flyer',
      },
    ],
  },

  mig_06: {
    id: 'mig_06',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1971,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: '30 cm × 21 cm · mimeographed Black Panther Movement flyer',
    alt: 'Black-and-white protest flyer dated 10 December 1971 titled WE DEMAND JUSTICE FOR THE MANGROVE 9 featuring headlines about Old Bailey pickets and two photographs of demonstrators holding placards.',
    hook: 'A duplicated street flyer documenting the landmark 1971 trial that forced Britain to admit police racism.',
    journeySummary: 'Notting Hill & Old Bailey · The National Archives',
    location: { place: 'Old Bailey, London', coords: [-0.102, 51.516] },
    hideLabelPrompt:
      'Look closely at the two hand-drawn protest signs photographed inside this hastily typed leaflet. Why did ordinary Londoners print and hand out sheets like this outside the Old Bailey courtroom?',
    wallLabel:
      'Published by the British Black Panther Movement on 10 December 1971, this mimeographed flyer rallied supporters outside the Old Bailey during the 55-day Mangrove Nine trial. Arrested after marching against twelve police raids on Frank Crichlow’s Notting Hill café, the defendants won historic acquittal—and prompted the judge to acknowledge “evidence of racial hatred” inside the Metropolitan Police.',
    chapters: [
      {
        heading: 'Preserved Inside Police Files',
        body:
          'Ironically, this exact activist flyer survived inside Home Office and Metropolitan Police archives—preserved as surveillance evidence. Reading grassroots flyers alongside official reports lets historians hear Black British voices directly.',
      },
      {
        heading: 'A Turning Point for British Justice',
        body:
          'Defending themselves inside the Old Bailey, Darcus Howe and Altheia Jones-LeCointe challenged jury selection and cross-examined officers relentlessly—setting a landmark precedent for race-relations scrutiny across modern Britain.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'migrants_britain',
        lessonIndex: 18,
        title: 'Migrants in Britain · KT 5.1: Racism, Policing & the 1958 Riots',
      },
    ],
    connected: [
      {
        id: 'mig_04',
        reason: 'Trace the arc from Windrush arrival in 1948 to defending civil rights in 1971',
      },
      {
        id: 'mig_05',
        reason: 'Connect grassroots street leaflets with 1970s youth anti-racist activism',
      },
    ],
  },
};
