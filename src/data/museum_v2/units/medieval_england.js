/**
 * Museum V2 — Curated Unit Sidecar: `medieval_england` (Exhibits `med_eng_02`–`med_eng_06`)
 * Paired with `med_eng_01` (Cut Silver Halfpenny) in `pilot_curated.js` for 6/6 unit completion.
 */

export const MEDIEVAL_ENGLAND_CURATED = {
  med_eng_02: {
    id: 'med_eng_02',
    wing: 'Trade & Money',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1250,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Split timber tally · roughly the length of a school ruler',
    alt: 'Two split halves of a pale wooden medieval tally stick on white, showing square peg-holes at the ends, stepped edge notches, faded Latin ink lines, and an amber repair on the lower half.',
    hook: 'A notched stick split lengthways so nobody could forge a medieval tax receipt.',
    journeySummary: 'Winchester · Hampshire Museums',
    location: { place: 'Winchester, Hampshire', coords: [-1.318, 51.0632] },
    hideLabelPrompt:
      'Look at the stepped notches carved along the narrow edges, the faded Latin ink across the top face, and the square peg-hole at each wide end. Why did medieval officials split one stick down the middle instead of writing two paper receipts?',
    wallLabel:
      'Faded Latin ink runs across the upper split half, while stepped notches bite into both wooden edges and a square hole pierces each wide end. After 1066, Exchequer clerks recorded taxes by cutting different-sized notches for pounds, shillings, and pence, then splitting the timber lengthways. Neither sheriff nor taxpayer could forge a receipt without failing to match the natural grain.',
    chapters: [
      {
        heading: 'How a Split Hazel Stick Beat Forgery',
        body:
          'Parchment was expensive and most villagers could not read Latin, yet notches cut across wood were plain to everyone in a shire court. Clerks handed the longer piece (the "stock") to the payer or sheriff and filed the shorter "foil" at the Treasury. Pressing the two jagged wood-grain halves back together proved at once whether an account was genuine.',
      },
      {
        heading: 'What Worn Wood Leaves Unanswered',
        body:
          'Preserved in Winchester City Council Museums’ Hampshire collection, the broken tips, amber-repaired split, and rubbed ink reveal the mechanics of Norman and Plantagenet tax collection. Yet a surviving wooden receipt cannot tell us whether the person paying felt fair relief or deep anger—nor how many disputes raged in local courts over royal sheriffs’ demands.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_england',
        lessonIndex: 1,
        title: 'Medieval England · Castles, Terror & The Domesday Book (1066–1086)',
      },
    ],
    connected: [
      { id: 'med_eng_01', reason: 'Pair pre-1066 cut silver pennies with Norman wooden tax receipts' },
      { id: 'mwc_01', reason: 'Compare English anti-forgery tally sticks with tamper-proof Cairo glass weights' },
    ],
  },

  med_eng_03: {
    id: 'med_eng_03',
    wing: 'Everyday Life',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1400,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '5.2 cm tall · roughly the length of a thumb',
    alt: 'Two views of a flattened cast lead medieval pilgrim ampulla beside a centimetre scale, showing a crushed open top rim, side suspension loops, a diagonal crack, and a cross-hatched heart motif on the belly.',
    hook: 'A thumb-sized pilgrim flask bitten or sliced open over medieval farmland.',
    journeySummary: 'Wiltshire · Salisbury Museum',
    location: { place: 'Wiltshire, England', coords: [-1.7945, 51.0688] },
    hideLabelPrompt:
      'Look at the torn, crushed opening at the top and the faint cross-hatched heart pattern on the reverse belly. Why would someone carry a sealed lead pocket flask out into a Wiltshire field and prise it open there?',
    wallLabel:
      'Beside the centimetre scale, this flattened lead flask shows a crushed open neck, twin suspension loops, and a faint cross-hatched heart on its belly. Pilgrims bought miniature ampullae at English shrines to carry home holy water. Many, like this Wiltshire find, were bitten or sliced open in farmland—likely to sprinkle blessed drops over sick livestock or newly ploughed fields.',
    chapters: [
      {
        heading: 'How Parish Faith Met the Plough',
        body:
          'Chroniclers focused on dramatic clashes between kings and archbishops like Henry II and Thomas Becket. Yet ordinary villagers experienced medieval Christianity through healing shrines and everyday protection. Small cast lead flasks (36.7 grams here) turned a cathedral pilgrimage into something portable—worn on a cord around the neck and carried straight back to village barns and fields.',
      },
      {
        heading: 'A Shrine That Cannot Be Named',
        body:
          'Recorded through the Portable Antiquities Scheme via Salisbury Museum (FindID 767278), this Wiltshire field find carries a generic heart-and-flower relief rather than a specific saint’s name or shrine stamp. Without an inscription, archaeologists cannot trace which abbey or priory sold it—or whether the pilgrim who opened it hoped to save a crop, an animal, or a neighbour.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_england',
        lessonIndex: 2,
        title: 'Medieval England · Crown vs Church: Henry II & Thomas Becket (1154–1174)',
      },
    ],
    connected: [
      { id: 'med_eng_06', reason: 'Pair rural Wiltshire pilgrimage with Lincolnshire women’s everyday spinning weights' },
      { id: 'med_eng_04', reason: 'Both portable lead and bronze finds were uncovered in English soil and logged with PAS' },
    ],
  },

  med_eng_04: {
    id: 'med_eng_04',
    wing: 'Trade & Money',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1425,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '2.3 cm tall, 15 g · smaller than a sewing thimble',
    alt: 'Four side views and two stamp faces of a dark copper-alloy double-ended seal matrix beside a centimetre scale and a red wax test impression, showing a central waist hole, a tiny incised star on the foot, and mirror-engraved Gothic lettering.',
    hook: 'A thimble-sized bronze stamp carried on a cord to seal contracts in hot wax.',
    journeySummary: 'Hertfordshire · St Albans Museum',
    location: { place: 'St Albans, Hertfordshire', coords: [-0.336, 51.752] },
    hideLabelPrompt:
      'Spot the bright red wax impression at the bottom left, the hole through the handle’s waist, and the tiny scratched star near the bottom rim. Why did its owner carve a miniature star onto the outside of the metal?',
    wallLabel:
      'Next to the red wax test print, this 2.3 cm dark bronze stamp shows two engraved faces, a central cord hole, and a tiny star scratched on its flared foot. Its mirror-image script reads "Seal of Juriaen Sadelqwe", likely a Dutch-speaking merchant in late-medieval England. Worn around the neck, the little star showed which way up to press hot wax.',
    chapters: [
      {
        heading: 'Legal Identity Beyond Kings and Barons',
        body:
          'History lessons often centre on King John’s giant wax Great Seal pressed onto Magna Carta at Runnymede in 1215. Yet by the 14th and 15th centuries, thousands of copper-alloy personal matrices prove that sealed legal identity had spread far below the nobility—allowing merchants, townspeople, and migrants to authenticate contracts, debts, and wool bales.',
      },
      {
        heading: 'One Name in Metal, Much Left Unwritten',
        body:
          'Logged with St Albans Museum and the Portable Antiquities Scheme (FindID 568494), the seal preserves Juriaen Sadelqwe’s name and double-M trader’s mark on a double-ended 15-gram stamp. Yet archaeology leaves no parish ledger telling us which town in the Low Countries he travelled from, what goods he traded in Hertfordshire, or how he lost the cord-hung seal.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_england',
        lessonIndex: 3,
        title: 'Medieval England · King John & Magna Carta (1199–1225)',
      },
    ],
    connected: [
      { id: 'med_eng_02', reason: 'Compare a merchant’s personal wax seal with the Crown’s split wooden tax tallies' },
      { id: 'mwc_02', reason: 'Both relied on trusted official marks to guarantee trade across regions' },
    ],
  },

  med_eng_05: {
    id: 'med_eng_05',
    wing: 'Power & Protest',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1450,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Adult leather shoe · extended toe roughly doubles the foot’s length',
    alt: 'Side profile of a dark stitched calfskin medieval poulaine shoe fitted on a wooden form on a red museum display shelf, with side leather-thong lacing and an elongated tapering pointed toe.',
    hook: 'Why elongated pointed leather toes sparked medieval dress bans and class panic.',
    journeySummary: 'Frankfurt · Museum für Angewandte Kunst',
    location: { place: 'Frankfurt am Main, Germany', coords: [8.6821, 50.1109] },
    hideLabelPrompt:
      'Look at the side leather-thong lacing, the wooden display block inside the ankle, and the stiff tapering leather beak stretching far past the wearer’s real toes. Why would anyone choose shoes that made mud and stairs hazardous?',
    wallLabel:
      'Dark stitched calfskin laces at the ankle with narrow leather thongs before tapering into a rigid, elongated beak over this wooden form. Known as poulaines (or crakows), extreme pointed shoes were stuffed with moss to hold their shape and prove the wearer avoided muddy labour. After the Black Death lifted workers’ wages, authorities passed strict sumptuary laws restricting who could wear them.',
    chapters: [
      {
        heading: 'Sumptuary Panic After the Black Death',
        body:
          'When plague killed roughly a third of Europe’s workforce after 1348, surviving artisans and labourers demanded higher pay and bought finer clothes. Nobles and royal parliaments—including England’s 1363 Sumptuary Act—tried to outlaw lower ranks from wearing bright dyes, furs, and long pointed toes, fearing blurred social boundaries years before the 1381 Peasants’ Revolt.',
      },
      {
        heading: 'What Survives in Frankfurt—and What Rots Away',
        body:
          'Preserved at Frankfurt’s Museum für Angewandte Kunst (Inv. Nr. 6076), this 15th-century European survivor shows the high fashion worn across Northern Europe and England alike. Yet leather rarely survives outside waterlogged town cesspits or elite collections, leaving far less physical evidence of how often poorer rural villagers actually wore such dramatic toes.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_england',
        lessonIndex: 4,
        title: 'Medieval England · The Black Death & The Peasants’ Revolt (1348–1381)',
      },
    ],
    connected: [
      { id: 'med_eng_06', reason: 'Contrast elite fashion spikes with the everyday woollen yarn spun by rural women' },
      { id: 'med_eng_04', reason: 'Both reveal late-medieval townspeople asserting status and identity' },
    ],
  },

  med_eng_06: {
    id: 'med_eng_06',
    wing: 'Everyday Life',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1490,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '1.6 cm wide, 10.7 g · smaller than a 1p coin',
    alt: 'Two face views and a biconvex side profile of a grey patinated cast lead spindle whorl beside millimetre scale bars, showing a rough central hole for a wooden shaft.',
    hook: 'A 10-gram lead flywheel found across English fields—marking women’s hidden wool labour.',
    journeySummary: 'Haxey · North Lincolnshire Museum',
    location: { place: 'Haxey, North Lincolnshire', coords: [-0.847, 53.495] },
    hideLabelPrompt:
      'Look at the three views against the scale bar: a thick, double-coned grey disc barely 1.6 cm across with a rough hole bored straight through the centre. Why do archaeologists dig up far more tiny lead discs like this than medieval swords?',
    wallLabel:
      'Shown from both faces and in double-coned profile beside the millimetre scale, this 1.6 cm grey lead disc weighs just 10.7 grams. Slipped onto a wooden hand-spindle like a miniature flywheel, it kept raw fleece twisting smoothly into continuous woollen thread while a spinner walked, tended animals, or sat by the hearth—leaving silent proof of medieval women’s daily labour.',
    chapters: [
      {
        heading: 'The Workforce Monastic Chroniclers Ignored',
        body:
          'Abbey chronicles filled parchment with kings, tax disputes, and Black Death revolts while barely naming working women. Yet English wool—spun hour after hour on portable drop-spindles weighted with cheap lead whorls like this—bankrolled royal armies, parish churches, and European cloth markets. A single heavy whorl in ploughsoil marks work that supported entire village households.',
      },
      {
        heading: 'Why Only the Lead Survives',
        body:
          'Logged by North Lincolnshire Museum through the Portable Antiquities Scheme (FindID 453875) near Haxey, this biconvex weight (c. 1450–1550) outlasted every organic part of the tool. The carved wooden shaft, the fleece on the distaff, the finished yarn, and the spinner’s own name all vanished—leaving just ten grams of patinated metal behind.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_england',
        lessonIndex: 4,
        title: 'Medieval England · The Black Death & The Peasants’ Revolt (1348–1381)',
      },
    ],
    connected: [
      { id: 'med_eng_05', reason: 'Pair rural women’s spun wool with urban status clothing after the Black Death' },
      { id: 'fbe_01', reason: 'Compare English hand-spun woollen craft with hand-painted Indian cottons' },
    ],
  },
};
