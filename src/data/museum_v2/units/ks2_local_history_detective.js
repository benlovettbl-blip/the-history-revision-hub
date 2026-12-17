/**
 * Museum V2 — Curated Unit Sidecar: `ks2_local_history_detective` (KS2)
 * HistoryStep (historystep.co.uk)
 *
 * 6 curated exhibits spanning British local-history detective work:
 * 1791 Ordnance Survey triangulation, Georgian fire marks, Victorian chemist safety,
 * 1790 industrial wage tokens, returned 1916 battlefield crosses, and Box Brownie snapshots.
 */

export const KS2_LOCAL_HISTORY_DETECTIVE_CURATED = {
  ks2lhd_01: {
    id: 'ks2lhd_01',
    wing: 'Science & Health',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1791,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~90 kg · nearly 1 metre wide brass circle hauled up hilltops',
    alt: 'Museum gallery photograph of Jesse Ramsden’s 1791 brass and wood Great Theodolite inside a glass case, showing a wide spoked brass wheel with four small microscopes on a dark wooden drum base and a long brass telescope mounted above.',
    hook: 'Ninety kilograms of brass and wood carried up windswept hilltops to map Britain.',
    journeySummary: 'London · Science Museum',
    location: { place: 'Science Museum, London', coords: [-0.1745, 51.4978] },
    hideLabelPrompt:
      'Spot the four small brass microscopes around the wide spoked wheel and the long brass telescope balanced high above. Why did British map-makers haul this heavy machine up church towers and windswept hills in 1791?',
    wallLabel:
      'Four brass microscopes grip a wide spoked wheel beneath a gleaming telescope mounted high on twin supports. Built by Jesse Ramsden in 1791, this 90-kilogram instrument launched the Ordnance Survey. Surveyors hauled it up cliffs and church towers to measure exact angles between distant hilltops.',
    chapters: [
      {
        heading: 'Turning Hilltop Angles Into Paper Maps',
        body:
          'Starting from a flat baseline measured across Hounslow Heath, Board of Ordnance surveyors sighted church spires and distant beacons through Ramsden’s telescope. By chaining hundreds of invisible triangles across the countryside—later marked by stone trig pillars—they drew Britain’s first accurate local maps.',
      },
      {
        heading: 'What Brass Circles Leave Off the Map',
        body:
          'Standing inside London’s Science Museum (Object No. 1876-1203), this precision instrument explains how Victorian street lines and contours were measured. Yet brass angles alone cannot tell you whether a village name ending in “-by” or “-ton” came from Saxon farmers or Viking settlers centuries earlier.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_local_history_detective',
        lessonIndex: 0,
        title: 'KS2 Local History Detective · Enquiry 1: Secret Code in Place-Names and Old Ordnance Survey Maps',
      },
    ],
    connected: [
      {
        id: 'ks2lhd_04',
        reason: 'Compare 1790s hilltop surveying with a 1790 Midlands factory copper token',
      },
      {
        id: 'ks2lhd_02',
        reason: 'Move from mapping whole towns to spotting clues bolted onto high-street walls',
      },
    ],
  },

  ks2lhd_02: {
    id: 'ks2lhd_02',
    wing: 'Everyday Life',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1760,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '~18 cm tall · hand-sized cast-lead plaque bolted above a front door',
    alt: 'Outdoor close-up photograph of a pale painted cast-lead plaque bolted to an old red-brick wall, showing a human face inside sixteen pointed sunbeams above a rectangular plate stamped with the digits 184544.',
    hook: 'Look above old Georgian doors to spot this sun-faced firefighter’s clue.',
    journeySummary: 'Hexham · 8 Gilesgate',
    location: { place: 'Hexham, Northumberland', coords: [-2.1003, 54.9718] },
    hideLabelPrompt:
      'Count the sixteen pointed sunbeams around the face and read the raised six-digit number 184544 pressed into the lead below. Why did homeowners bolt this sun plaque high onto a brick wall?',
    wallLabel:
      'Sixteen pointed sunbeams frame a watching face above the raised numbers 184544, bolted straight into weathered red brick. Before towns paid for public fire brigades, private insurance firms hired their own firefighters. This Sun Fire Office plaque showed crews which high-street houses had paid for rescue.',
    chapters: [
      {
        heading: 'Spotting Fire Marks Above Shopfronts',
        body:
          'Founded in 1710, the Sun Fire Office screwed heavy cast-lead plaques above customers’ ground-floor windows—just like this surviving mark at 8 Gilesgate in Hexham. Whenever smoke rose from timber beams or coal chimneys, rival crews rushed to check the policy number before unrolling their leather hoses.',
      },
      {
        heading: 'What One Brick Wall Leaves Out',
        body:
          'Documented in the Geograph Britain and Ireland street archive (ID 7853586), plaque 184544 proves this homeowner bought fire insurance. On its own, however, the lead badge cannot tell us who lived behind the bricks, what rent they paid, or whether poorer neighbours next door went unprotected.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_local_history_detective',
        lessonIndex: 1,
        title: 'KS2 Local History Detective · Enquiry 2: Reading Buildings on the High Street — Timber, Brick and Royal Cyphers',
      },
    ],
    connected: [
      {
        id: 'ks2lhd_01',
        reason: 'Pair street-level brick clues with 1790s Ordnance Survey town maps',
      },
      {
        id: 'ks2lhd_03',
        reason: 'Step inside Georgian and Victorian high streets to inspect a local chemist’s bottle',
      },
    ],
  },

  ks2lhd_03: {
    id: 'ks2lhd_03',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1875,
    keyStage: 'KS2',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~20 cm tall · fits on a Victorian pantry shelf or chemist counter',
    alt: 'Studio photograph on a white background of a tall rectangular emerald-green glass bottle with sharp vertical ridges down its sides and a torn cream paper label with a blue border and faded black ink handwriting.',
    hook: 'Sharp green glass ridges designed to warn fingers reaching in the dark.',
    journeySummary: 'London · Wellcome Collection',
    location: { place: 'Wellcome Collection, London', coords: [-0.1339, 51.5259] },
    hideLabelPrompt:
      'Run your eyes down the sharp vertical ridges moulded into the bright green glass and look at the faded blue-bordered chemist’s label. Why did Victorian glassmakers give this bottle such bumpy sides?',
    wallLabel:
      'Sharp vertical ridges line this emerald-green bottle beneath a torn, blue-bordered paper label written in black ink. Before electric lights, Victorian families reached for medicines in dark, candlelit rooms. From the 1850s, high-street chemists used bright ribbed glass so fingers could feel a poison warning instantly.',
    chapters: [
      {
        heading: 'High-Street Chemists on the 1881 Census',
        body:
          'Read down a Victorian census sheet for a terraced street and you often spot a chemist, druggist, or apothecary living just round the corner. Townsfolk bought everything from soothing cough mixtures to dangerous cleaning acids across the same wooden counter—making clear bottle shapes a matter of life and death.',
      },
      {
        heading: 'Without the Chemist’s Shop Ledger',
        body:
          'Cared for at London’s Wellcome Collection (Museum No. A660188/2), this bottle preserves the glassmaker’s clever safety design and a chemist’s neat penmanship. Because the original shop ledger is missing, we cannot match this bottle to a single street address or family.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_local_history_detective',
        lessonIndex: 2,
        title: 'KS2 Local History Detective · Enquiry 3: Voices From Number 12 — Censuses, Parish Books and School Logbooks',
      },
    ],
    connected: [
      {
        id: 'ks2lhd_02',
        reason: 'Look outside Georgian and Victorian streets to see how houses warned fire crews',
      },
      {
        id: 'ks2lhd_04',
        reason: 'See the copper tokens ordinary workers spent at local high-street counters',
      },
    ],
  },

  ks2lhd_04: {
    id: 'ks2lhd_04',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1790,
    keyStage: 'KS2',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '~29 mm wide · roughly the size of a modern 2p coin',
    alt: 'Studio photograph on a white background showing both sides of a worn brown copper token: a wigged man in profile lettered IOHN WILKINSON IRON MASTER on the left, and a forge worker under a giant tilt-hammer dated 1790 on the right.',
    hook: 'When the Royal Mint ran short of copper, iron bosses struck their own pocket money.',
    journeySummary: 'Midlands · Ironworks token',
    location: { place: 'Bradley Ironworks, West Midlands', coords: [-2.0736, 52.5592] },
    hideLabelPrompt:
      'Read the bold letters “IOHN WILKINSON IRON MASTER” around the wigged portrait, then check the worker holding tongs under a giant hammer dated 1790. Why isn’t the King’s face on this coin?',
    wallLabel:
      'Stamped “IOHN WILKINSON IRON MASTER” on one face and “1790” below a roaring forge hammer on the other, this copper token looks like official money—but no king sits on it. When Britain ran short of small coins, Midlands factory bosses minted tokens to pay workers’ weekly wages.',
    chapters: [
      {
        heading: 'Turning Iron Furnaces Into Pocket Adverts',
        body:
          'By the 1790s, booming canals, coal mines, and ironworks employed thousands of workers who needed small copper change for bread, rent, and boots. Industrialists like John Wilkinson struck sturdy “Conder tokens” that doubled as weekly wages and miniature adverts for the factories powering local towns.',
      },
      {
        heading: 'What Factory Tokens Do Not Tell Us',
        body:
          'Preserved in the Wikimedia Commons Open Numismatic Collection, Wilkinson’s crisp 1790 copper disc celebrates booming machinery and business pride. It leaves out the blistering heat, soot, and danger faced by forge workers shaping glowing iron beside that giant tilt-hammer during twelve-hour shifts.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_local_history_detective',
        lessonIndex: 3,
        title: 'KS2 Local History Detective · Enquiry 4: How Our Town Earned Its Living — Farms, Canals, Mills and Stations',
      },
    ],
    connected: [
      {
        id: 'ks2lhd_01',
        reason: 'Both objects come from Britain’s 1790s burst of engineering and town growth',
      },
      {
        id: 'ks2lhd_03',
        reason: 'Imagine spending copper wages at a local Victorian chemist’s counter',
      },
    ],
  },

  ks2lhd_05: {
    id: 'ks2lhd_05',
    wing: 'Power & Protest',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1916,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'solemn',
    scale: '~2 m tall · full-height weathered oak cross standing on steps',
    alt: 'Photograph inside Durham Cathedral showing a tall weathered grey oak cross surrounded at its base by poppy wreaths and small remembrance crosses, carved with THE DURHAM LIGHT INFANTRY and NOV. 5TH & 6TH 1916.',
    hook: 'Carved in mud-soaked France in 1916, then shipped home to an English cathedral.',
    journeySummary: '2 stops · Somme to Durham',
    location: { place: 'Durham Cathedral, County Durham', coords: [-1.5763, 54.7732] },
    hideLabelPrompt: '',
    wallLabel:
      'Carved letters across this weathered oak cross honour Durham Light Infantry soldiers who fell at the Butte de Warlencourt in November 1916. After the war, temporary battlefield markers came home to British churches and cathedrals as equal white Portland stone headstones replaced them across France and Belgium.',
    chapters: [
      {
        heading: 'From Temporary Timber to Equal Portland Stone',
        body:
          'During the First World War, comrades carved wooden crosses behind the front line to mark where friends had fallen. Afterwards, Sir Fabian Ware’s Imperial War Graves Commission replaced rotting timber with permanent white stone headstones—same size for every rank—and shipped many surviving wooden crosses home to County Durham.',
      },
      {
        heading: 'Tracing Individual Names Beyond One Cross',
        body:
          'Standing inside Durham Cathedral, this weathered cross remembers three whole Durham battalions—the 6th, 8th, and 9th—together. To uncover one individual soldier’s street address, family, or trade before 1914, local detectives pair memorials like this with town rolls of honour and Commonwealth War Graves records.',
      },
    ],
    journey: {
      title: 'Provenance Journey Across the Channel',
      subtitle:
        'Carved on the Somme battlefield in late 1916 and brought home to County Durham after the war.',
      stops: [
        {
          label: '1. Butte de Warlencourt, Somme',
          place: 'Warlencourt-Eaucourt, France',
          coords: [2.785, 50.068],
          date: 'November 1916',
          note: 'Erected by comrades in memory of soldiers of the 6th, 8th, and 9th Battalions, Durham Light Infantry, who fell on 5–6 November 1916.',
        },
        {
          label: '2. Durham Cathedral',
          place: 'Durham, County Durham',
          coords: [-1.5763, 54.7732],
          date: '1920s–Present',
          note: 'Returned to England and preserved inside Durham Cathedral after permanent Portland stone headstones were installed in France.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_local_history_detective',
        lessonIndex: 4,
        title: 'KS2 Local History Detective · Enquiry 5: Names Carved in Stone — Local War Memorials and Commonwealth Records',
      },
    ],
    connected: [],
  },

  ks2lhd_06: {
    id: 'ks2lhd_06',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1925,
    keyStage: 'KS2',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'database',
    tone: 'standard',
    scale: '~11 cm tall · fits neatly in the palm of one hand',
    alt: 'Close-up colour photograph of a black pebbled-leatherette Kodak Box Brownie camera resting on a pale table, showing its top carry strap, circular central lens, tiny corner viewfinder holes, and silver side winding key.',
    hook: 'A pocket-sized black box that let ordinary families photograph their own streets.',
    journeySummary: 'Britain · Living memory',
    location: { place: 'London, Britain', coords: [-0.1276, 51.5072] },
    hideLabelPrompt:
      'Look at the central glass lens, the tiny corner peep-squares, and the silver winding key on the side. There is no screen or battery anywhere—how did this simple black box change local history?',
    wallLabel:
      'A leather strap tops this pebbled black box with a central lens, tiny corner viewfinders, and a silver winding key. Before Kodak’s affordable Box Brownie arrived, photography belonged mostly to rich studios. Cheap film cameras let everyday neighbours snap street parties, corner shops, and living memory.',
    chapters: [
      {
        heading: 'Saving Corner Shops That Official Books Forget',
        body:
          'Council minutes and tax books rarely record hand-painted grocers’ signs, milk floats, playground games, or VE Day bunting strung across terraced streets. Affordable Box Brownies put cameras into ordinary kitchens from the 1900s to the 1950s, capturing everyday scenes before high streets changed.',
      },
      {
        heading: 'Why Snapshots Still Need Spoken Voices',
        body:
          'Recorded in the Wikimedia Commons Material Culture Archive, a camera shows how family snapshots were taken—yet without a grandparent’s spoken memory or a pencil note on the back of an old print, a detective still cannot name the smiling neighbours standing outside Number 12.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS2',
        isGcse: false,
        unitId: 'ks2_local_history_detective',
        lessonIndex: 5,
        title: 'KS2 Local History Detective · Enquiry 6: Living Memory, Oral History and Saving Local Heritage',
      },
    ],
    connected: [
      {
        id: 'ks2ww2_04',
        reason: 'See another twentieth-century family keepsake kept safe in living memory',
      },
    ],
  },
};
