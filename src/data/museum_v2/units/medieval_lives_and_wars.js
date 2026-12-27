/**
 * Museum V2 — Curated Unit Sidecar: `medieval_lives_and_wars` (6 Unseen Museum Artefacts)
 * Zero image overlap with lesson narrative/source JSONs or existing `src/data/unit_relics.js`.
 */

export const MEDIEVAL_LIVES_AND_WARS_CURATED = {
  mlw_01: {
    id: 'mlw_01',
    wing: 'Belief & Community',
    era: 'medieval',
    eraLabel: 'Late Medieval England',
    sortYear: 1430,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Carved English alabaster relief panel with traces of red, ochre & blue paint · Paris (ex-England)',
    alt: 'A carved English alabaster panel showing the Nativity with Mary resting, Joseph bearded behind, and painted ox and cradle details.',
    hook: 'Why did a quiet Midlands town carve bright painted altar panels exported across medieval Europe?',
    journeySummary: 'Nottinghamshire, England · Musée de Cluny, Paris',
    location: { place: 'Nottingham, England', coords: [-1.158, 52.954] },
    hideLabelPrompt:
      'People often picture medieval churches as dull grey stone boxes. Look closely at the ox’s head and the drapery — what does this carved panel force us to rethink?',
    wallLabel:
      'Carved in soft pale alabaster by English workshops around 1420–1450, panels like this Nativity glowed with bright red, ochre, and green paint before fading over centuries. Parishes across England and France bought them to tell Bible stories vividly in stone.',
    chapters: [
      {
        heading: 'Mass-Produced Colour for Ordinary Parishes',
        body: 'Skilled carvers near Nottingham turned English alabaster into glowing altarpieces affordable enough for market-town churches, not just royal cathedrals.',
      },
      {
        heading: 'Why Colour Matters',
        body: 'For villagers who could not read Latin texts, glowing reds, blues, and gold leaf turned stone altars into bright visual stories linking heaven to daily life.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_lives_and_wars',
        lessonIndex: 0,
        title: 'Medieval Lives & Wars · Parish Faith & Calendars',
      },
    ],
    connected: [
      { id: 'mlw_06', reason: 'Compare public parish altar art with a private gold-and-sapphire prayer pendant' },
    ],
  },

  mlw_02: {
    id: 'mlw_02',
    wing: 'Voices & Agency',
    era: 'medieval',
    eraLabel: '15th-Century Europe',
    sortYear: 1450,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Illuminated vellum folio · Book of Hours (Office of the Dead)',
    alt: 'Illuminated 15th-century Book of Hours page showing a candlelit funeral service above a skeleton drawn inside the gold letter R.',
    hook: 'Why was a small personal prayer book the most common treasured object passed from mothers to daughters?',
    journeySummary: '15th-Century Devotional Manuscript · Museum Archive',
    location: { place: 'East Anglia, England', coords: [0.95, 52.63] },
    hideLabelPrompt:
      'Look at the tiny gold bird on the left margin and the painted skeleton inside the letter R. What does one page tell us about how medieval families faced death and remembered loved ones?',
    wallLabel:
      'Books of Hours were late medieval bestsellers, often owned by women who prayed from them at home and passed them down inside family wills. This painted page opens the Office of the Dead, pairing candlelit black robes with bright floral borders.',
    chapters: [
      {
        heading: 'Women’s Everyday Libraries',
        body: 'Even before printing reached England, mothers taught children their alphabet directly from richly painted Books of Hours kept beside the hearth.',
      },
      {
        heading: 'Memory & Purgatory Together',
        body: 'Families prayed regularly from these books to honour loved ones and shorten time in purgatory — showing grief paired closely with hope.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_lives_and_wars',
        lessonIndex: 1,
        title: 'Medieval Lives & Wars · Medieval Women: Agency & Voice',
      },
    ],
    connected: [
      { id: 'mlw_06', reason: 'See prayers for protection engraved straight onto worn gold jewellery' },
    ],
  },

  mlw_03: {
    id: 'mlw_03',
    wing: 'Four Nations',
    era: 'medieval',
    eraLabel: 'Wales & France, 1406',
    sortYear: 1406,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Surviving Latin address endorsement on parchment · Paris',
    alt: 'Archival close-up of dark medieval ink lettering addressing the letter to Owain, Prince of Wales, on worn parchment.',
    hook: 'Why is a Welsh rebel leader’s 1406 dream of two universities still kept inside a French archive today?',
    journeySummary: 'Pennal, Wales → Paris, France (Archives Nationales)',
    location: { place: 'Pennal, Wales', coords: [-4.08, 52.6] },
    hideLabelPrompt:
      'Why would clerks in Paris carefully fold, label, and preserve an address reading “Owain, Prince of Wales” during war with England?',
    wallLabel:
      'This surviving endorsement labels Owain Glyndŵr’s Pennal Letter sent to King Charles VI of France on 31 March 1406. Inside, Glyndŵr asked not just for French troops, but for an independent Welsh Church and two Welsh universities.',
    chapters: [
      {
        heading: 'Diplomacy Beyond One Island',
        body: 'By writing straight to Paris, Glyndŵr stepped outside English borders and claimed the full standing of a European prince.',
      },
      {
        heading: 'Identity Survives Defeat',
        body: 'Although English troops crushed the revolt, the Paris parchment kept Wales’s vision of independent schools and law safe for six centuries.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_lives_and_wars',
        lessonIndex: 2,
        title: 'Medieval Lives & Wars · Four Nations: Wales & Scotland',
      },
    ],
    connected: [
      { id: 'mlw_04', reason: 'Track how France’s war against England shaped both Wales and Agincourt' },
    ],
  },

  mlw_04: {
    id: 'mlw_04',
    wing: 'Warfare & Technology',
    era: 'medieval',
    eraLabel: 'Hundred Years’ War',
    sortYear: 1415,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Forged iron armour-piercing bodkin arrowhead · c. 15th century',
    alt: 'Close-up photograph of a slender, four-sided dark iron bodkin arrowhead mounted on a pale wooden shaft.',
    hook: 'How could a cheap, slender nail of hammered iron change battles dominated by costly steel knights?',
    journeySummary: 'English & Welsh Archery Workshops · 15th Century',
    location: { place: 'Agincourt, France', coords: [2.13, 50.46] },
    hideLabelPrompt:
      'Compare a heavy knight’s steel suit costing a small fortune against this plain iron spike costing pennies. What does the contrast reveal about medieval warfare?',
    wallLabel:
      'Forged in huge bundles by blacksmiths and counted on royal muster rolls, slender iron bodkin points focused heavy yew-longbow force onto one sharp square tip — turning ordinary paid archers into decisive battlefield troops.',
    chapters: [
      {
        heading: 'Penny Metal, Royal Logistics',
        body: 'Clerks ordered hundreds of thousands of iron arrowheads packed into barrels alongside tall yew staves and sixpence-a-day wages.',
      },
      {
        heading: 'The End of Pure Chivalry',
        body: 'First longbows at Agincourt, then bronze gunpowder cannons at Castillon proved organisation and mass weapons mattered more than noble duels.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_lives_and_wars',
        lessonIndex: 3,
        title: 'Medieval Lives & Wars · Hundred Years’ War & Joan of Arc',
      },
    ],
    connected: [
      { id: 'mlw_05', reason: 'Follow household warriors from France straight into England’s 1485 civil war' },
    ],
  },

  mlw_05: {
    id: 'mlw_05',
    wing: 'Interpretations & Archaeology',
    era: 'medieval',
    eraLabel: 'Wars of the Roses, 1483',
    sortYear: 1483,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Carved alabaster white boar pendant · Norbury Church, Derbyshire',
    alt: 'Close-up of a carved alabaster knight’s collar displaying a worn white boar livery pendant across his chest.',
    hook: 'Why would a proud Derbyshire knight have Richard III’s tiny boar badge carved onto his tomb forever?',
    journeySummary: 'Norbury Church, Derbyshire · Ralph Fitzherbert Tomb (1483)',
    location: { place: 'Norbury, Derbyshire', coords: [-1.816, 52.974] },
    hideLabelPrompt:
      'In Tudor stories, Richard III appears universally hated. Why does this 1483 knight’s collar proudly display Richard’s white boar?',
    wallLabel:
      'Carved on Ralph Fitzherbert’s 1483 alabaster tomb at Norbury, this small collar badge shows a loyal gentry follower proudly wearing Richard III’s white boar emblem — echoing the real silver-gilt boar found at Fenn Lane near Bosworth in 2009.',
    chapters: [
      {
        heading: 'Livery & Loyalty in Civil War',
        body: 'In the Wars of the Roses, kings and great lords built armed networks bound by silver or pewter badges worn on collars and coats.',
      },
      {
        heading: 'Testing Tudor Hindsight',
        body: 'Contemporary tombs remind Year 7 that Tudor authors wrote *after* Bosworth — loyal followers once trusted Richard enough to wear his badge to the grave.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_lives_and_wars',
        lessonIndex: 4,
        title: 'Medieval Lives & Wars · Wars of the Roses & Bosworth 1485',
      },
    ],
    connected: [
      { id: 'mlw_06', reason: 'Step inside Richard III’s northern Yorkshire world via the Middleham Jewel' },
    ],
  },

  mlw_06: {
    id: 'mlw_06',
    wing: 'Belief & Community',
    era: 'medieval',
    eraLabel: 'Late 15th-Century Yorkshire',
    sortYear: 1470,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Gold lozenge reliquary pendant with 10-carat cabochon sapphire · Yorkshire Museum (YORYM 1991.43)',
    alt: 'The diamond-shaped gold Middleham Jewel set with a deep blue sapphire above fine engravings of the Trinity and Latin prayer inscriptions.',
    hook: 'How can one palm-sized gold pendant connect parish faith, women’s lives, distant trade, and Richard III?',
    journeySummary: 'Found near Middleham Castle, North Yorkshire (1985) · Yorkshire Museum',
    location: { place: 'Middleham, North Yorkshire', coords: [-1.81, 54.28] },
    hideLabelPrompt:
      'Think across all five enquiries of this unit. What clues about faith, wealth, protection, and the Yorkist north sit inside this single piece of gold?',
    wallLabel:
      'Discovered in 1985 beside a footpath near Middleham Castle — northern stronghold of Richard, Duke of Gloucester (later Richard III) — this gold-and-sapphire locket carries engraved Latin Mass prayers and fifteen saints linked to healing and childbirth.',
    chapters: [
      {
        heading: 'Faith Worn Next to the Heart',
        body: 'Sliding open its back once revealed tiny sacred relics inside — showing late medieval believers blended orthodox Mass words with urgent hope for safe childbirth and health.',
      },
      {
        heading: 'One World in One Locket',
        body: 'Its deep blue sapphire travelled from distant trade routes to a Yorkshire castle linked straight to the Wars of the Roses — tying all five enquiries together.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'medieval_lives_and_wars',
        lessonIndex: 4,
        title: 'Synthesis · Medieval Lives, Faith, Women & Divided Kingdoms',
      },
    ],
    connected: [
      { id: 'mlw_01', reason: 'Compare parish alabasters with elite personal goldwork' },
      { id: 'mlw_05', reason: 'Pair the Middleham north with Norbury’s white boar collar' },
    ],
  },
};
