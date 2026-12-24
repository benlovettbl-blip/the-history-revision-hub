/**
 * Museum V2 — Curated Unit Sidecar: `henry_viii_ministers` (All 6 Exhibits)
 * HistoryStep (historystep.co.uk)
 */

export const HENRY_VIII_MINISTERS_CURATED = {
  h8_01: {
    id: 'h8_01',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1526,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '41 mm wide · 15.5 g hammered fine gold',
    alt: 'Front and back photograph of a hammered gold Sovereign coin of Henry VIII (WLW-SF-E0C594) showing the enthroned king holding orb and sceptre on the obverse and crowned royal shield with supporters on the reverse.',
    hook: 'Henry’s giant gold showcase coin—worth a skilled labourer’s entire month of wages.',
    journeySummary: 'Tower Mint, London · Portable Antiquities Scheme',
    location: { place: 'Tower of London Mint', coords: [-0.076, 51.508] },
    hideLabelPrompt:
      'Spot the enthroned king clutching both orb and sceptre on the left, then the crowned royal shield on the right. Why did Tudor kings mint gold coins too valuable for ordinary market shopping?',
    wallLabel:
      'Struck from rich 23-carat gold at the Tower Mint, this Henry VIII Sovereign coin (recorded as WLW-SF-E0C594) projected royal majesty across Europe’s courts. Worth 20 shillings—roughly a craftsman’s month’s pay—sovereigns rarely bought bread at market; they paid diplomats, dazzled rival princes, and proved the young Tudor dynasty stood equal to France and Spain.',
    chapters: [
      {
        heading: 'Pocket-Sized Propaganda',
        body:
          'Long before banknotes or photographs, gold coins carried a king’s image across borders. Henry sits enthroned in full majesty, wearing his imperial crown while lions and dragons brace his shield.',
      },
      {
        heading: 'Too Rich for Everyday Pockets',
        body:
          'Most English villagers only handled tiny silver pence and groats. Yet later in Henry’s reign, frantic spending on French wars drove him to mix cheaper metal into Tudor coins—sparking “the Great Debasement” and bitter inflation.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'henry_viii_ministers',
        lessonIndex: 0,
        title: 'Henry VIII & His Ministers · KT 1.1: Tudor England in 1509',
      },
    ],
    connected: [
      {
        id: 'h8_02',
        reason: 'Pair Henry’s royal gold sovereign with Wolsey’s princely terracotta display at Hampton Court',
      },
    ],
  },

  h8_02: {
    id: 'h8_02',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1521,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'c. 1.5 m tall · Italian-sculpted terracotta wall plaque',
    alt: 'Photograph of Cardinal Wolsey’s terracotta coat of arms set into red Tudor brick at Hampton Court Palace, featuring two cherubs holding a wide-brimmed cardinal’s hat over a shield and Latin motto Dominus Michi Adiutor.',
    hook: 'Wolsey’s Renaissance brick palace plaque—broadcasting wealth that rivalled the King himself.',
    journeySummary: 'Hampton Court Palace · Historic Royal Palaces',
    location: { place: 'Hampton Court, Surrey', coords: [-0.337, 51.404] },
    hideLabelPrompt:
      'Notice the wide tasseled cardinal’s hat perched directly above the coat of arms and the Italian winged boys carved in warm clay. Why did this brick wall badge provoke fierce jealousy among England’s oldest noble families?',
    wallLabel:
      'Set above the inner archway of Hampton Court Palace in the 1520s, this sculpted terracotta plaque displays Cardinal Thomas Wolsey’s personal arms crowned by a papal cardinal’s hat and motto “The Lord is my Helper.” Crafted by Italian sculptor Giovanni da Maiano, it showcased both Wolsey’s Renaissance taste and the dizzying rise of an Ipswich butcher’s son.',
    chapters: [
      {
        heading: 'Built to Impress Europe’s Diplomats',
        body:
          'When Wolsey hosted the Field of the Cloth of Gold and European ambassadors, Hampton Court’s grand brick courtyards screamed English power. Italian terracotta roundels signalled Wolsey kept pace with Rome and Paris.',
      },
      {
        heading: 'Gifted in Hopes of Survival',
        body:
          'Noblemen whispered that Wolsey built bigger palaces than the King. As the annulment crisis worsened in 1529, Wolsey desperately gifted Hampton Court straight to Henry VIII—yet couldn’t save his own political career.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'henry_viii_ministers',
        lessonIndex: 2,
        title: 'Henry VIII & His Ministers · KT 1.3: Wolsey’s Foreign Policy & Status',
      },
    ],
    connected: [
      {
        id: 'h8_03',
        reason: 'Move from Wolsey’s Hampton Court splendour to the secret letters toppling him',
      },
    ],
  },

  h8_03: {
    id: 'h8_03',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1528,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Single folded paper leaf · ink autograph manuscript',
    alt: 'Photograph of a handwritten parchment letter from Henry VIII to Anne Boleyn in bold Tudor cursive, signed H. R. in the middle with a French postscript signed Henry R. and cryptic monogram below.',
    hook: 'One of seventeen surviving love letters—kept not in London, but inside the Vatican.',
    journeySummary: 'London to Rome · Vatican Apostolic Library',
    location: { place: 'Vatican Library, Rome', coords: [12.454, 41.905] },
    hideLabelPrompt:
      'Spot the large monogram H. R. halfway down and the sudden switch to French lines at the bottom. Why on earth did Henry VIII’s private love notes to Anne Boleyn end up locked in the Pope’s library in Rome?',
    wallLabel:
      'Written around 1528 in Henry VIII’s own sprawling hand, this letter urges Anne Boleyn to stay patient while “my lord cardinall” pushes Rome for an annulment. Switching from English to courtly French below, it closes with a secret drawn heart-monogram. Ironically, papal agents stole seventeen of these notes—sending them straight to Pope Clement VII as evidence.',
    chapters: [
      {
        heading: 'A Rare Glimpse Behind the Throne',
        body:
          'Kings usually dictated stiff letters to royal clerks. Writing personally proved Henry’s obsession with Anne—and reveals how deeply Wolsey’s entire career now hung on winning a stubborn papal permission.',
      },
      {
        heading: 'Evidence Against the King’s Story',
        body:
          'Henry claimed conscience alone drove him to leave Catherine of Aragon for lack of a male heir. Stolen love letters sitting in Vatican drawers handed Rome blunt proof another woman sat at the heart of the crisis.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'henry_viii_ministers',
        lessonIndex: 3,
        title: 'Henry VIII & His Ministers · KT 1.4: Catherine, the Annulment & Wolsey’s Fall',
      },
    ],
    connected: [
      {
        id: 'h8_04',
        reason: 'See how Thomas Cromwell replaced failed papal pleas with English royal control',
      },
    ],
  },

  h8_04: {
    id: 'h8_04',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1535,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: 'Large illuminated parchment membrane · Kew archives',
    alt: 'Illuminated manuscript heading of Valor Ecclesiasticus showing a golden Tudor initial V framing enthroned Henry VIII flanked by councillors beneath heraldic lions, dragons, and Tudor roses above dense Latin lines.',
    hook: 'Cromwell’s nationwide Domesday Book of church wealth—mapping every abbey before the fall.',
    journeySummary: 'Westminster · The National Archives, Kew',
    location: { place: 'Westminster, London', coords: [-0.125, 51.5] },
    hideLabelPrompt:
      'Spot the crowned king framed inside the bright golden initial V on the left while rows of tiny Latin tax lines stretch across the page. What huge project did counting every penny of church land unlock?',
    wallLabel:
      'Ordered by Thomas Cromwell in 1535, Valor Ecclesiasticus was England’s most sweeping tax survey since the Domesday Book. Royal commissioners rode into every parish and monastery to tally rents, tithes, sheep, and silver plate. Framed beneath Tudor heraldry, those neat Latin columns handed Henry the exact financial blueprint needed to dissolve the monasteries from 1536.',
    chapters: [
      {
        heading: 'Counting First, Closing Second',
        body:
          'Under the Act of Supremacy, the King could tax church wealth directly. Commissioners didn’t just note totals—they exposed how richly endowed many abbeys were compared to ordinary parishes, feeding both fiscal greed and reform arguments.',
      },
      {
        heading: 'A Bureaucratic Revolution',
        body:
          'Completed in under a year without modern spreadsheets, Valor Ecclesiasticus displays Cromwell’s ruthless administrative brilliance—creating a new royal department, the Court of Augmentations, purely to manage seized monastic lands.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'henry_viii_ministers',
        lessonIndex: 6,
        title: 'Henry VIII & His Ministers · KT 2.3: Cromwell, Royal Finance & Parliament',
      },
    ],
    connected: [
      {
        id: 'h8_05',
        reason: 'Pair Cromwell’s financial survey with the English Bible printed the very same year',
      },
      {
        id: 'h8_06',
        reason: 'Connect monastic seizures to the northern badge of the Pilgrimage of Grace',
      },
    ],
  },

  h8_05: {
    id: 'h8_05',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1535,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'archive',
    tone: 'standard',
    scale: '30 cm × 20 cm · woodcut-printed folio title page',
    alt: 'Printed woodcut title page of Miles Coverdale’s 1535 English Bible showing biblical scenes framing the central title and, at the bottom, Henry VIII enthroned handing the open Bible to kneeling bishops.',
    hook: 'The first complete printed English Bible—with Henry VIII cast as God’s royal distributor.',
    journeySummary: 'Antwerp/London · British Library',
    location: { place: 'St Paul’s Churchyard, London', coords: [-0.098, 51.514] },
    hideLabelPrompt:
      'Look all the way down to the bottom border beneath the printed title. Who sits on the throne handing out the big open book—and why did reformist printers put the King there instead of the Pope?',
    wallLabel:
      'Published in 1535 by Miles Coverdale, this was the first complete Bible printed in English. Its woodcut border deliberately places Henry VIII—not the Pope—enthroned at the bottom, handing scripture straight to kneeling bishops. Although Henry distrusted radical Protestants, Cromwell steered royal approval because English Bibles reinforced royal supremacy across every parish.',
    chapters: [
      {
        heading: 'Dangerous Words Turned Official',
        body:
          'Only a decade earlier, William Tyndale had been hunted down for translating the New Testament into English. Coverdale borrowed heavily from Tyndale’s prose while smoothing rough edges and dedicating the whole work boldly to Henry.',
      },
      {
        heading: 'Opening Debates in Every Parish',
        body:
          'When royal injunctions later ordered an English Great Bible chained inside every church, ordinary men and women heard scripture aloud in their own tongue—sparking debates over faith Henry struggled to rein back.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'henry_viii_ministers',
        lessonIndex: 8,
        title: 'Henry VIII & His Ministers · KT 3.1: Break with Rome, Oaths & Treason',
      },
    ],
    connected: [
      {
        id: 'h8_04',
        reason: 'See how 1535 reshaped both English church wealth and English worship together',
      },
    ],
  },

  h8_06: {
    id: 'h8_06',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1536,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'c. 3 cm wide · stamped copper-alloy devotional badge',
    alt: 'Front, side, and back photographs of a small corroded heart-shaped copper-alloy badge with scalloped edges and stamped circular rings beside a centimetre scale bar.',
    hook: 'A pocket-sized religious badge—echoing the sacred emblem stitched onto northern rebels’ sleeves.',
    journeySummary: 'England · Portable Antiquities Scheme',
    location: { place: 'York, Yorkshire', coords: [-1.08, 53.959] },
    hideLabelPrompt:
      'Trace the jagged heart outline and faint stamped circles pressed into this tiny green-patinated badge. Why did northern Englishmen risk treason by pinning the Five Wounds of Christ to their coats in 1536?',
    wallLabel:
      'No larger than a £2 coin, scalloped copper-alloy heart badges like this carried devotion to the Five Wounds of Christ—the exact emblem stitched onto banners and sleeves during the 1536 Pilgrimage of Grace. Rising across Lincolnshire and Yorkshire after Cromwell dissolved smaller abbeys, 30,000 northerners used traditional sacred symbols to insist they stayed loyal to God—and asked Henry to halt reform.',
    chapters: [
      {
        heading: 'Faith Woven Into Everyday Metal',
        body:
          'Long before rebellion broke out, devout parishioners bought cheap tin or copper badges on pilgrimage. Turning familiar prayer symbols into protest uniforms signalled peaceful Christian appeal rather than foreign treason.',
      },
      {
        heading: 'Why Promises Broke the Rising',
        body:
          'Outnumbered at Doncaster Bridge, the Duke of Norfolk promised a royal pardon and a northern parliament. Once Robert Aske peacefully sent rebels home for Christmas, Henry withdrew the promise and executed over 170 leaders—proving Tudor mercy rarely survived fear.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'henry_viii_ministers',
        lessonIndex: 11,
        title: 'Henry VIII & His Ministers · KT 3.4: The Pilgrimage of Grace, 1536–37',
      },
    ],
    connected: [
      {
        id: 'h8_04',
        reason: 'Connect northern religious protest straight back to Cromwell’s 1535 survey',
      },
      {
        id: 'h8_01',
        reason: 'Contrast a pilgrim’s humble copper badge with the King’s heavy gold sovereign',
      },
    ],
  },
};
