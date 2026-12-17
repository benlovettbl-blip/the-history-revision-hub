/**
 * Museum V2 — Curated Unit Sidecar: `monarchy_religion_power` (Exhibits `mrp_01`–`mrp_06`)
 * HistoryStep (historystep.co.uk)
 */

export const MONARCHY_RELIGION_POWER_CURATED = {
  mrp_01: {
    id: 'mrp_01',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1528,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '~40 mm wide, 52.5 g · wider and far heavier than a £2 coin',
    alt: 'Obverse and reverse of a weathered lead-alloy papal bulla above a millimetre scale labelled Little Munden, showing CLE MENS PI on the left and two bearded saints flanking a small shield on the right.',
    hook: 'A weathered Roman papal seal dug from Hertfordshire mud—snapped off after 1534.',
    journeySummary: '2 stops · Rome to Hertfordshire',
    location: { place: 'Rome, Papal States', coords: [12.4964, 41.9028] },
    hideLabelPrompt:
      'Trace the raised Latin letters “CLE MENS” across the left disc and the two bearded faces on the right beside a small shield. Notches at the top and bottom once held cords. Why did lead seals bearing Pope Clement VII’s name vanish from England right after 1534?',
    wallLabel:
      'Bold Latin capitals—“CLE MENS PI”—still push through the chalky crust of this heavy lead disc, while Saints Peter and Paul flank a Medici shield opposite. Hung by hemp or silk cords beneath official letters from Rome, Pope Clement VII’s bullae ceased to hold legal force in England once Parliament’s 1534 Act of Supremacy broke with Rome.',
    chapters: [
      {
        heading: 'The Pope Who Refused Henry VIII’s Annulment',
        body:
          'Pope Clement VII, born Giulio de’ Medici, reigned from 1523 to 1534—the exact decade when Henry VIII demanded an annulment from Catherine of Aragon. Caught under military pressure from Catherine’s nephew, Emperor Charles V, Clement stalled until Henry and Thomas Cranmer pushed Parliament to declare the king Supreme Head of the Church of England.',
      },
      {
        heading: 'What Ploughsoil Finds Leave Unanswered',
        body:
          'Metal-detectorists recorded this 52.5 g seal at Little Munden through the Portable Antiquities Scheme. While Westminster statutes preserve Henry VIII’s legal break on parchment, a single cord-notched lead seal cannot reveal whether its Hertfordshire owner cut it from a papal grant in defiance, panic, or quiet obedience.',
      },
    ],
    journey: {
      title: 'From the Papal Chancery to Hertfordshire Soil',
      subtitle:
        'Struck under Pope Clement VII in Rome and recorded centuries later in rural Hertfordshire ploughsoil (intermediate parish archive unrecorded).',
      stops: [
        {
          label: '1. Papal Chancery, Rome',
          place: 'Rome, Papal States',
          coords: [12.4964, 41.9028],
          date: '1523–1534',
          note: 'Cast in lead and stamped with Pope Clement VII’s name and Medici family arms to seal an official Church decree.',
        },
        {
          label: '2. Little Munden Ploughsoil',
          place: 'Little Munden, Hertfordshire',
          coords: [-0.072, 51.874],
          date: 'Recorded via PAS',
          note: 'Recovered from English farmland and documented by the Portable Antiquities Scheme (FindID 869584 / SF-08A2B4).',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'monarchy_religion_power',
        lessonIndex: 0,
        title: 'Monarchy, Religion & Power · The Reformation & The Break with Rome (1517–1547)',
      },
    ],
    connected: [
      {
        id: 'mrp_02',
        reason: 'See how Elizabeth I’s crowned silver coinage filled the gap left after papal seals ended',
      },
      {
        id: 'med_eng_01',
        reason: 'Compare this Hertfordshire PAS ploughsoil seal with an East Anglian cut silver halfpenny',
      },
    ],
  },

  mrp_02: {
    id: 'mrp_02',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1562,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '25.4 mm wide · roughly the size of a modern 10p coin',
    alt: 'Machine-milled 1562 silver sixpence of Queen Elizabeth I showing her crowned left-facing profile in a ruffled collar beside a five-petalled Tudor rose, encircled by a toothed rim and Latin royal title.',
    hook: 'Crisp machine-milled Tudor silver—rebuilding royal trust while enforcing Elizabeth’s Sunday church fines.',
    journeySummary: 'Tower Mint, London · The Met, NY',
    location: { place: 'Tower Mint, London', coords: [-0.0759, 51.5081] },
    hideLabelPrompt:
      'Compare the tiny machine-cut teeth around this coin’s rim with older hand-hammered silver, then spot the five-petalled rose tucked behind Queen Elizabeth’s ruffled collar. Why did a young queen facing religious division spend fortunes replacing clipped, debased coins in 1560–1562?',
    wallLabel:
      'Fine serrated teeth ring this silver sixpence, framing Queen Elizabeth I’s ruffled portrait, five-petalled Tudor rose, and Latin royal title. Struck at the Tower Mint in 1562 using Eloye Mestrelle’s horse-driven screw press, milled silver cured Henry VIII’s debased coinage—and two sixpences equalled the twelve-penny fine charged to Catholic recusants who missed Sunday parish service.',
    chapters: [
      {
        heading: 'Screw Presses, Recoinage, and Royal Legitimacy',
        body:
          'When Elizabeth I inherited the throne in 1558, English pockets held copper-heavy coins debased under Henry VIII and Edward VI. Recalling bad money and hiring French engineer Eloye Mestrelle to mill crisp sterling silver convinced merchants across Europe that the young queen’s government stood on solid ground.',
      },
      {
        heading: 'Pocket Silver and the 1559 Religious Settlement',
        body:
          'Every time villagers handled a sixpence, they saw Elizabeth’s crowned profile and Tudor rose—silent daily propaganda for her Middle Way. Under the 1559 Act of Uniformity, missing Sunday Church of England prayers carried a 12-penny recusancy fine, though surviving coins cannot tell us whether families conformed from faith or fear of losing two silver sixpences.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'monarchy_religion_power',
        lessonIndex: 1,
        title: 'Monarchy, Religion & Power · Elizabeth I & The Middle Way (1558–1588)',
      },
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'eee',
        lessonIndex: 1,
        title: "Early Elizabethan England · KT 1.2: The 'Settlement' of Religion, 1559",
      },
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'eee',
        lessonIndex: 2,
        title: 'Early Elizabethan England · KT 1.3: Challenge to the Religious Settlement',
      },
    ],
    connected: [
      {
        id: 'mrp_01',
        reason: 'Follow the shift from Roman papal seals in 1534 to Elizabeth’s crowned silver coinage',
      },
      {
        id: 'mrp_05',
        reason: 'Contrast Elizabeth’s Latin royal silver with England’s kingless 1653 shilling',
      },
    ],
  },

  mrp_03: {
    id: 'mrp_03',
    wing: 'Empire & Craft',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1588,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~3 m bronze barrel · taller than a standing adult on its reconstructed field carriage',
    alt: 'Dark cast-bronze 1556 siege cannon barrel with twin curved lifting handles, mounted in the Ulster Museum on a modern bright red-and-black spoked wooden field carriage above a blue-lit floor trench.',
    hook: 'A three-metre Spanish siege cannon raised off Ireland—built for land battles Spain never reached.',
    journeySummary: '3 stops · Lisbon → Donegal Wreck → Belfast',
    location: { place: 'Kinnagoe Bay, County Donegal', coords: [-7.039, 55.203] },
    hideLabelPrompt:
      'Look at the two curved bronze lifting handles on top of this thick barrel and its tall spoked wooden wheels (a modern museum reconstruction). Why would King Philip II load massive land-siege artillery onto a warship sailing into the English Channel?',
    wallLabel:
      'Twin curved dolphin handles crown this heavy bronze barrel, mounted today in Belfast on a bright red field carriage. Cast in Brussels in 1556, the gun sank off Donegal in September 1588 aboard Philip II’s converted transport La Trinidad Valencera. Packing slow land-siege artillery onto crowded galleons crippled Spanish broadsides—leaving the fleet shattered by English guns and Atlantic gales.',
    chapters: [
      {
        heading: 'Habsburg Siege Cargo Versus Nimble English Decks',
        body:
          'Cast in Brussels by master founder Remigy de Halut thirty-two years before the Armada, this heavy piece belonged to Spain’s invasion siege train meant to batter English towns once the Duke of Parma’s army landed from Flanders. On rolling ship decks, oversized land carriages slowed reloading and left Spanish gunners out-shot by lighter English naval broadsides.',
      },
      {
        heading: 'Surviving the Wreck of La Trinidad Valencera',
        body:
          'After English fireships scattered the Armada off Calais and Gravelines, La Trinidad Valencera fled north around Scotland into fierce autumn storms and broke up in Kinnagoe Bay on 14 September 1588. Raised by Derry divers in 1971, the barrel proves Spain’s land-invasion plan—while reminding us that pre-1588 transit records from Brussels to the fleet remain unrecorded.',
      },
    ],
    journey: {
      title: 'The 1588 Spanish Armada Voyage & Recovery',
      subtitle:
        'Cast in Brussels in 1556 by Remigy de Halut (earlier transfer to Spain unrecorded), sailed with the Spanish Armada aboard La Trinidad Valencera from Lisbon in May 1588, wrecked off Donegal in September 1588, and conserved in Belfast.',
      mainCallout: {
        text: '1588 Armada track: Lisbon → Channel → round Scotland → Donegal',
        coords: [-11.5, 48.0],
      },
      mainWaypoints: [
        [
          [-9.1393, 38.7223],
          [-10.0, 41.0],
          [-9.6, 43.4],
          [-6.2, 48.8],
          [-2.0, 50.1],
          [1.5, 51.05],
          [2.2, 53.5],
          [0.8, 57.8],
          [-0.5, 60.9],
          [-4.5, 60.2],
          [-8.2, 58.3],
          [-8.3, 56.2],
          [-7.2, 55.45],
          [-7.039, 55.203],
        ],
        [
          [-7.039, 55.203],
          [-6.5, 54.9],
          [-5.9428, 54.5822],
        ],
      ],
      stops: [
        {
          label: '1. Lisbon Armada Muster',
          place: 'Lisbon, Portugal',
          coords: [-9.1393, 38.7223],
          date: 'May 1588',
          note: 'Cast in Brussels in 1556 and transferred into Spanish royal service (transit to Spain unrecorded); loaded onto the 1,100-ton transport La Trinidad Valencera before sailing north.',
        },
        {
          label: '2. Kinnagoe Bay Wreck Site',
          place: 'County Donegal, Ireland',
          coords: [-7.039, 55.203],
          date: '14 Sep 1588 · Raised 1971',
          note: 'Driven north around Scotland after Gravelines and sank in autumn gales; raised by Derry divers in 1971.',
        },
        {
          label: '3. Ulster Museum (Today)',
          place: 'Belfast, Northern Ireland',
          coords: [-5.9428, 54.5822],
          date: '1970s–Present',
          note: 'Conserved and displayed at National Museums NI on a reconstructed field carriage.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'monarchy_religion_power',
        lessonIndex: 2,
        title: 'Monarchy, Religion & Power · The Spanish Armada & Naval Warfare (1588)',
      },
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'eee',
        lessonIndex: 7,
        title: 'Early Elizabethan England · KT 2.4: The Spanish Armada: Strategy, Conflict & Defeat, 1588',
      },
    ],
    connected: [
      {
        id: 'mrp_02',
        reason: 'Connect Spain’s 1588 invasion threat to the Elizabethan throne stamped on this silver sixpence',
      },
      {
        id: 'mrp_04',
        reason: 'Compare heavy 1588 siege bronze with agile 1640s English Civil War steel armour',
      },
    ],
  },

  mrp_04: {
    id: 'mrp_04',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1635,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '2.01 kg forged steel · worn like a modern open-sided motorcycle helmet',
    alt: 'Profile view of a mottled forged-steel English harquebusier helmet with a silvered central ridge, projecting front peak with twin curved face-guard bars, hinged cheekpiece, and four overlapping lobster-tail neck plates.',
    hook: 'Forged steel cheeks and lobster-tail neck plates built for fast 1640s Civil War cavalry.',
    journeySummary: 'Greenwich Armoury · The Met, NY',
    location: { place: 'London / Greenwich, England', coords: [-0.0014, 51.4826] },
    hideLabelPrompt:
      'Count the four overlapping steel plates curving down the back like a lobster’s tail, then notice the twin slim iron bars hanging beneath the front peak instead of a closed visor. Why did 1640s Civil War horsemen trade full face armour for an open cage?',
    wallLabel:
      'Four overlapping steel neck plates curve down behind a gilded ridge and barred open face. Crafted in London or Greenwich around 1630–1640, this “lobster-tail” pot let horsemen hear orders, sight flintlock pistols, and parry sabre blows at speed. Officer-grade cavalry armour carried Prince Rupert’s Royalists and Cromwell’s Ironsides through brutal clashes from Marston Moor to Naseby.',
    chapters: [
      {
        heading: 'Built for Pistols, Sabres, and the New Model Army',
        body:
          'Unlike knights locked inside claustrophobic Tudor visors, seventeenth-century harquebusier cavalry fought with wheel-lock or flintlock pistols and heavy broadswords. Articulated neck lames flexed as riders turned in the saddle, while Parliament’s disciplined New Model Army turned cavalry cohesion into the decisive edge that broke Charles I’s field armies.',
      },
      {
        heading: 'Gilded Trim and Missing Battlefield Records',
        body:
          'Silvered and gilded borders studded with rivets mark this helmet out as wealthy officer gear from the Royal Workshops at Greenwich or London, rather than plain trooper issue. Because no seventeenth-century owner’s name survives, it cannot tell us whether its wearer charged under a Royalist or Parliamentary banner.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'monarchy_religion_power',
        lessonIndex: 3,
        title: 'Monarchy, Religion & Power · The Civil War, Regicide & The Bill of Rights (1642–1689)',
      },
    ],
    connected: [
      {
        id: 'mrp_05',
        reason: 'Follow Civil War cavalry victory straight into England’s kingless Commonwealth republic',
      },
      {
        id: 'mrp_03',
        reason: 'Contrast agile 1640s Civil War steel with heavy Armada siege bronze',
      },
    ],
  },

  mrp_05: {
    id: 'mrp_05',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1653,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '30.5 mm wide, 5.69 g · wider than a £2 coin, yet much thinner',
    alt: 'Obverse and reverse of a 1653 silver Commonwealth shilling beside a Portable Antiquities Scheme millimetre scale, showing St George’s Cross in a wreath reading THE COMMONWEALTH OF ENGLAND on the left and twin cross-and-harp shields under XII with GOD WITH VS on the right.',
    hook: 'Every Latin word and royal face erased—England’s 1653 silver shilling in plain English.',
    journeySummary: 'Tower Mint, London · Kent PAS find',
    location: { place: 'Tower Mint, London', coords: [-0.0759, 51.5081] },
    hideLabelPrompt:
      'Look across both sides of this 1653 silver coin—there is no king’s face, no crown, and not one word of Latin. Instead, read “THE COMMONWEALTH OF ENGLAND” and “XII” above two side-by-side shields. Why did Parliament reinvent everyday pocket change after 1649?',
    wallLabel:
      'Bold English capitals—“THE COMMONWEALTH OF ENGLAND”—encircle St George’s Cross inside a palm-and-laurel wreath, facing twin cross-and-harp shields dated 1653. Struck at the Tower Mint four years after Charles I’s execution, this hammered shilling stripped away both crowned portraits and centuries-old Latin titles, pushing Parliament’s kingless republic directly into ordinary shoppers’ pockets.',
    chapters: [
      {
        heading: 'Plain English Currency and “Breeches” Mockery',
        body:
          'Weeks after executing Charles I in January 1649, Parliament abolished the monarchy and stripped Latin—associated with both royal prerogative and Rome—off state coinage. Ordinary shoppers suddenly paid for bread with plain English slogans (“GOD WITH VS”), while Royalist jokesters mocked the paired English and Irish shields as “a pair of breeches”.',
      },
      {
        heading: 'State Messaging Versus Quiet Parish Feelings',
        body:
          'Lost in Kent and recorded by Kent County Council through the Portable Antiquities Scheme, this worn 5.69 g shilling proves how quickly republican silver circulated beyond Westminster. Yet coins reflect official decrees rather than popular loyalty: many villagers resented bans on traditional church festivals long before Charles II’s 1660 Restoration.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'monarchy_religion_power',
        lessonIndex: 3,
        title: 'Monarchy, Religion & Power · The Civil War, Regicide & The Bill of Rights (1642–1689)',
      },
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'monarchy_religion_power',
        lessonIndex: 4,
        title: 'Monarchy, Religion & Power · Shifting Power: Crown, Church & Parliament (1517–1689)',
      },
    ],
    connected: [
      {
        id: 'mrp_06',
        reason: 'Follow England’s constitutional story from the 1653 republic to 1689 co-monarchy',
      },
      {
        id: 'aor_06',
        reason: 'Compare Parliament erasing royal portraits in 1653 with suffragettes stamping pennies in 1913',
      },
    ],
  },

  mrp_06: {
    id: 'mrp_06',
    wing: 'Everyday Life',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1690,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '34.6 cm across · larger than a modern dinner plate, made for dresser display',
    alt: 'Round cobalt-blue and white Delftware earthenware charger painted with two crowned figures—William III in a long curled wig and Mary II in ringlets—standing side by side beneath a parted curtain above K W D 3 and M S K G.',
    hook: 'Two crowned heads painted at equal height—celebrating 1689 conditional monarchy on a parlour dish.',
    journeySummary: 'Delft · The Met, NY',
    location: { place: 'Delft, Dutch Republic', coords: [4.3571, 52.0116] },
    hideLabelPrompt:
      'Look closely at the two royal figures beneath the blue curtain: both wear arched crowns at the exact same height above “K·W·D·3” and “M·S·K·G”. Why did potters around 1690 paint two monarchs sharing one throne instead of a single ruler?',
    wallLabel:
      'Beneath a parted blue curtain, King William III and Queen Mary II wear matching crowns at equal height above Dutch initials “K·W·D·3” and “M·S·K·G”. Painted on tin-glazed Delftware around 1690, this 34.6 cm display charger celebrates Britain’s unprecedented constitutional turn: after James II fled in 1688, Parliament invited joint monarchs to rule under the 1689 Bill of Rights.',
    chapters: [
      {
        heading: 'Putting the 1689 Bill of Rights on the Kitchen Dresser',
        body:
          'When Catholic King James II fled to France during the Glorious Revolution of 1688, Parliament offered the crown jointly to his Protestant daughter Mary and Dutch husband William of Orange. Accepting the 1689 Bill of Rights barred monarchs from suspending laws or taxing without Parliament—turning constitutional monarchy into celebratory Protestant parlour crockery.',
      },
      {
        heading: 'Whose Voice Is Missing From a Celebratory Dish?',
        body:
          'Painted in Delft for Protestant buyers across the North Sea, chargers like this reflect triumphant Whig and Dutch enthusiasm rather than unanimous loyalty across Britain. Catholic and Jacobite supporters in Scotland and Ireland resisted William’s forces in bitter wars—while ordinary labourers still gained no vote under 1689 parliamentary rule.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'monarchy_religion_power',
        lessonIndex: 3,
        title: 'Monarchy, Religion & Power · The Civil War, Regicide & The Bill of Rights (1642–1689)',
      },
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'monarchy_religion_power',
        lessonIndex: 4,
        title: 'Monarchy, Religion & Power · Shifting Power: Crown, Church & Parliament (1517–1689)',
      },
    ],
    connected: [
      {
        id: 'mrp_05',
        reason: 'Compare Parliament’s 1653 kingless republic with 1689 limited co-monarchy',
      },
      {
        id: 'fbe_02',
        reason: 'Contrast James II’s 1686 royal gold guinea with the Dutch co-monarchs who replaced him in 1688',
      },
    ],
  },
};
