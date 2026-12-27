/**
 * Museum V2 — Curated Unit Sidecar: `ks3_local_history_detective` (6 Exhibits, 100% Layer 2 Wired)
 * Guardrails:
 *  - All 6 exhibit images match Layer 2 `narrative_block.image` plates 1-to-1.
 *  - `lhd_04` (Belfast Blitz, IWM H9464) is `tone: 'solemn'` -> zero connected, empty hideLabelPrompt, zero incoming links.
 */

export const KS3_LOCAL_HISTORY_DETECTIVE_CURATED = {
  lhd_01: {
    id: 'lhd_01',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Industrial & Modern',
    sortYear: 1967,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'heritage',
    tone: 'standard',
    scale: 'Planned new-town commercial boulevard & grid',
    alt: 'Central Milton Keynes modern steel-and-glass leisure hall framed by wide grid boulevards and young leafy trees.',
    hook: 'Why does Britain’s newest grid city look completely blank from a car window — until you read the ground?',
    journeySummary: 'Central Milton Keynes · Buckinghamshire',
    location: { place: 'Central Milton Keynes', coords: [-0.759, 52.041] },
    hideLabelPrompt:
      'Outsiders joked this planned 1967 city had zero history. What older routes, villages, and monuments actually sit quietly beneath today’s wide grid boulevards?',
    wallLabel:
      'Designated in January 1967 across nearly 22,000 acres of north Buckinghamshire, Milton Keynes became famous for fast dual carriageways and sleek modern centres. Yet working backwards from this boulevard exposes Roman Watling Street (A5), medieval Bradwell Abbey, 1840s tithe hedges, and Wolverton’s 1838 railway town.',
    chapters: [
      {
        heading: 'Peeling Back the Grid',
        body: 'Map regression works backwards from today’s tarmac. Removing the 1967 grid exposes Victorian railway terraces, an 1811 iron canal aqueduct, thirteen Domesday villages, and Roman Watling Street underneath.',
      },
      {
        heading: 'The Anywhere Principle',
        body: 'W. G. Hoskins compared Britain’s landscape to a palimpsest. Even brand-new suburbs and housing estates retain older field boundaries, lanes, and boundary walls beneath modern concrete.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'ks3_local_history_detective',
        lessonIndex: 0,
        title: 'Local History Detective · Peeling Back the Map',
      },
    ],
    connected: [
      { id: 'lhd_02', reason: 'Peel back 156 years before the 1967 grid to find the 1811 canal corridor' },
    ],
  },

  lhd_02: {
    id: 'lhd_02',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Industrial & Modern',
    sortYear: 1811,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'heritage',
    tone: 'standard',
    scale: 'Cast-iron canal trough carrying boats over a river valley',
    alt: 'The Wolverton Iron Trunk Aqueduct carrying the Grand Union Canal across the Great Ouse valley in Milton Keynes.',
    hook: 'Two hundred years before the new city, iron canals carried heavy cargo straight over this valley.',
    journeySummary: 'Wolverton · Buckinghamshire',
    location: { place: 'Wolverton, Milton Keynes', coords: [-0.816, 52.067] },
    hideLabelPrompt:
      'People often assume Milton Keynes began from empty fields in 1967. What does this 1811 cast-iron canal bridge prove about how busy the valley already was?',
    wallLabel:
      'Built in 1811 to replace an earlier brick aqueduct that collapsed, the Wolverton Iron Trunk Aqueduct carried Grand Union Canal barges high across the River Great Ouse. Twenty-seven years later, the London to Birmingham Railway arrived right beside it and created the industrial town of Wolverton.',
    chapters: [
      {
        heading: 'Transport Waves Before 1967',
        body: 'Roman engineers laid Watling Street first, canal builders bolted iron troughs across the valley in 1811, and Victorian railway workshops built rows of terraced homes after 1838.',
      },
      {
        heading: 'Reading Older Maps Against Today',
        body: 'Comparing an 1880s Ordnance Survey sheet with modern satellite imagery reveals how canal wharves, sidings, and coaching inns shaped where later roads and parks grew.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'ks3_local_history_detective',
        lessonIndex: 0,
        title: 'Local History Detective · Peeling Back the Map',
      },
    ],
    connected: [
      { id: 'lhd_01', reason: 'Contrast 1811 canal iron with the 1967 planned city grid' },
      { id: 'lhd_03', reason: 'Compare industrial transport pride with Dundee’s soaring jute chimney' },
    ],
  },

  lhd_03: {
    id: 'lhd_03',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Industrial & Modern',
    sortYear: 1866,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'heritage',
    tone: 'standard',
    scale: '86 metres tall · Italianate brick chimney overlooking Lochee',
    alt: 'Cox’s Stack, a tall ornate red-and-blue brick chimney rising beside surviving masonry of Camperdown Works in Dundee.',
    hook: 'Why would a Dundee factory spend a fortune decorating a coal chimney like an Italian bell tower?',
    journeySummary: 'Lochee · Dundee',
    location: { place: 'Lochee, Dundee', coords: [-3.012, 56.473] },
    hideLabelPrompt:
      'Ordinary mill chimneys were plain round brick tubes. Why did Cox Brothers build this 86-metre chimney in Lochee with arches, patterned bands, and decorative stonework?',
    wallLabel:
      'Completed in 1866 for Cox Brothers’ Camperdown Works in Lochee, Cox’s Stack stood 86 metres high and vented smoke from twenty-nine steam boilers. Its elaborate Italianate brickwork announced Dundee’s global confidence during the boom years when raw jute travelled up the River Tay from Bengal.',
    chapters: [
      {
        heading: 'Connecting a Chimney to the Census',
        body: 'Inside the brick streets around this stack, 1901 census schedules listed thousands of mill hands—many from Irish migrant families—as jute spinners, weavers, and preparers.',
      },
      {
        heading: 'Finding What Stone Hides',
        body: 'Impressive brick landmarks show a mill’s wealth and pride. Head-teacher logbooks reveal the human cost underneath, including half-timer children splitting each day between looms and desks.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'ks3_local_history_detective',
        lessonIndex: 1,
        title: 'Local History Detective · Adopt a House in Dundee',
      },
    ],
    connected: [
      { id: 'lhd_02', reason: 'Compare global industrial landmarks across Scotland and Buckinghamshire' },
    ],
  },

  lhd_04: {
    id: 'lhd_04',
    wing: 'Conflict & Memory',
    era: 'modern',
    eraLabel: '20th Century',
    sortYear: 1941,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'museum',
    tone: 'solemn',
    scale: 'Archival black-and-white photograph · IWM H9464',
    alt: 'Civil defence workers and residents clearing shattered brick rubble across a bombed Belfast street after the April 1941 Blitz.',
    hook: 'After Easter Tuesday 1941, clearing rubble became a quiet daily act of survival along Belfast’s streets.',
    journeySummary: 'Belfast · Imperial War Museums (H9464)',
    location: { place: 'Belfast, Northern Ireland', coords: [-5.93, 54.597] },
    hideLabelPrompt: '',
    wallLabel:
      'Recorded by official wartime photographers after the Easter Tuesday raid of 15–16 April 1941, this Imperial War Museums photograph shows workers clearing shattered brick terraces in Belfast. Planners had assumed Northern Ireland lay out of bomber range, leaving far too few shelters and guns when roughly 200 aircraft struck and killed over 700 civilians.',
    chapters: [
      {
        heading: 'When Total War Reached Home Streets',
        body: 'Unlike First World War trenches across the sea, the April 1941 air raids struck brick homes, shops, and water mains directly. In the nights that followed, thousands of families walked up Cavehill and Divis Mountain with blankets.',
      },
      {
        heading: 'Solidarity Across a Wartime Border',
        body: 'Even though independent Ireland stayed officially neutral, thirteen fire appliances drove north through blackout roads from Dublin, Dún Laoghaire, Dundalk, and Drogheda to help exhausted Belfast crews.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'ks3_local_history_detective',
        lessonIndex: 2,
        title: 'Local History Detective · Total War in Belfast',
      },
    ],
    connected: [],
  },

  lhd_05: {
    id: 'lhd_05',
    wing: 'Voices & Archive',
    era: 'modern',
    eraLabel: '20th Century',
    sortYear: 1900,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Archival dockside photograph · Bute Docks, Cardiff',
    alt: 'Steamships, dock cranes, and merchant crews crowded along Cardiff’s coal-export wharves in the late Victorian period.',
    hook: 'Behind these coal cranes lived one of Britain’s earliest global multicultural port neighbourhoods.',
    journeySummary: 'Bute Docks · Cardiff',
    location: { place: 'Butetown, Cardiff', coords: [-3.168, 51.464] },
    hideLabelPrompt:
      'Official port photographs tracked coal cranes, hulls, and export tonnage at Cardiff Docks. What vital community story sat just out of frame behind the quay walls?',
    wallLabel:
      'From the 1880s onward, Welsh steam coal sailed from Bute Docks to coaling stations across every ocean. Behind those cranes sat Butetown—known worldwide as Tiger Bay—where Yemeni, Somali, Caribbean, Greek, and Welsh families built lasting streets largely unrecorded in official files until community oral histories began in 1988.',
    chapters: [
      {
        heading: 'From Export Figures to Living Voices',
        body: 'Dock ledgers and 1960s council housing surveys logged tons of coal and damp brickwork reliably. Only recorded kitchen-table interviews captured the warmth, languages, and neighbourhood ties lost when Loudoun Square was cleared.',
      },
      {
        heading: 'Testing Both Records Side by Side',
        body: 'Oral history complements official paper rather than replacing it. Cross-checking resident memories against dated maps and council minutes exposes what each archive quietly omits.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'ks3_local_history_detective',
        lessonIndex: 3,
        title: 'Local History Detective · Oral History in Cardiff',
      },
    ],
    connected: [
      { id: 'lhd_06', reason: 'Ask whose history cities choose to display in public squares today' },
    ],
  },

  lhd_06: {
    id: 'lhd_06',
    wing: 'Conflict & Memory',
    era: 'modern',
    eraLabel: 'Industrial & Modern',
    sortYear: 1827,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: true,
    institutionType: 'heritage',
    tone: 'standard',
    scale: '45-metre sandstone column · St Andrew Square, Edinburgh',
    alt: 'The tall sandstone Melville Monument rising above St Andrew Square gardens in Edinburgh’s New Town.',
    hook: 'Why did Edinburgh keep this towering 1827 stone column standing outdoors when Bristol moved Colston inside?',
    journeySummary: 'St Andrew Square · Edinburgh',
    location: { place: 'St Andrew Square, Edinburgh', coords: [-3.193, 55.954] },
    hideLabelPrompt:
      'In 1792, Henry Dundas added the word “gradual” to an abolition motion, sparking fierce debate over whether he delayed abolition or sought a passable compromise. Should cities keep tall monuments like this with updated plaques, or move them indoors?',
    wallLabel:
      'Completed in 1827 above St Andrew Square, the Melville Monument honours Scottish statesman Henry Dundas. Rather than relocating the massive column, Edinburgh followed a retain-and-explain approach—keeping the stone standing outdoors while adding a sharper explanatory plaque at eye level.',
    chapters: [
      {
        heading: 'Two Cities, Two Public Choices',
        body: 'Bristol answered the debate over Edward Colston by moving his statue horizontally into M Shed museum with protest paint intact. Edinburgh left its stone pillar on the skyline with added historical context.',
      },
      {
        heading: 'History Versus Public Memory',
        body: 'History examines primary evidence carefully to test what happened and why. Public memory decides what living citizens choose to honour, rename, or explain in shared streets.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'ks3_local_history_detective',
        lessonIndex: 4,
        title: 'Local History Detective · Statues & Public Memory',
      },
    ],
    connected: [
      { id: 'lhd_05', reason: 'Compare hidden port stories in Cardiff with visible monuments in Edinburgh' },
    ],
  },
};
