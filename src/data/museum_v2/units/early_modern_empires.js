/**
 * Museum V2 — Curated Unit Sidecar: `early_modern_empires` (6 Unseen Museum Artefacts)
 * Zero image overlap with lesson narrative/source JSONs. All 6 images Eyes-First inspected & CC0 / PD / CC BY-SA.
 */

export const EARLY_MODERN_EMPIRES_CURATED = {
  eme_01: {
    id: 'eme_01',
    wing: 'Empire & Craft',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1575,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '24 cm wide · glazed stonepaste architectural tile · Iznik, Anatolia',
    alt: 'Rectangular Ottoman Iznik tile glazed in deep cobalt blue with a coral-red top border, white triple-orb cintamani medallions enclosing turquoise rings and red dots, and wavy white bands.',
    hook: 'Why did Ottoman royal kilns turn quartz sand and cobalt into luminous public mosque walls?',
    journeySummary: 'Iznik Kilns, Anatolia → Istanbul Imperial Architecture',
    location: { place: 'Iznik, Turkey', coords: [29.7211, 40.4289] },
    hideLabelPrompt:
      'Look at the bright coral-red dots, emerald rings, and bold wavy stripes against cobalt blue. What does this mass-produced royal tile reveal about Ottoman wealth and skill?',
    wallLabel:
      'Fired in Anatolian imperial workshops during the late sixteenth century, this stonepaste Iznik tile pairs deep cobalt blue with crisp white triple-orb cintamani medallions, turquoise circles, coral-red spots, and bold wavy bands. Ottoman architects lined mosques, schools, and palace courtyards with thousands of identical glowing tiles.',
    chapters: [
      {
        heading: 'Quartz Chemistry & State Patronage',
        body: 'Iznik potters perfected white quartz-rich clay topped with glowing underglaze cobalt, emerald turquoise, and raised sealing-wax red—funded directly by imperial orders from Sultan Suleiman and chief architect Mimar Sinan.',
      },
      {
        heading: 'Royal Symbols in Public Spaces',
        body: 'Triple orbs and wavy tiger-stripe bands (cintamani) signalled royal strength and protection across mosques, bathhouses, and soup kitchens open to ordinary city dwellers.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'early_modern_empires',
        lessonIndex: 0,
        title: 'Gunpowder & Oceanic Empires · Ottoman Empire & Suleiman',
      },
    ],
    connected: [
      { id: 'eme_02', reason: 'Compare Ottoman imperial kiln craft with Mughal court jade-working' },
      { id: 'eme_03', reason: 'Trace how Persian cobalt pigment linked Anatolian and Chinese ceramics' },
    ],
  },

  eme_02: {
    id: 'eme_02',
    wing: 'Empire & Craft',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1640,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '37 cm long · curved nephrite jade hilt & beaded velvet scabbard · Mughal India',
    alt: 'Mughal khanjar dagger with a curved pale greenish-white nephrite jade hilt inlaid with fine gold floral vines, a carved lotus guard, and a black velvet sheath stitched with white beads and turquoise cabochons.',
    hook: 'Why did Mughal emperors commission curved daggers carved from imported Central Asian jade?',
    journeySummary: 'Central Asian Jade Trade → Mughal Imperial Workshops, Northern India',
    location: { place: 'Agra, India', coords: [78.0081, 27.1767] },
    hideLabelPrompt:
      'Trace the delicate gold vines inlaid into pale stone and the bright turquoise beads stitched down black velvet. Why spend months decorating a single waist dagger?',
    wallLabel:
      'Carved from tough Central Asian nephrite jade and inlaid with hair-thin gold botanical sprays above a lotus-petal guard, this Mughal khanjar rests inside a black velvet scabbard stitched with silvery beads and bright turquoise stones. Emperors gifted jewelled daggers to honour loyal nobles and generals.',
    chapters: [
      {
        heading: 'Carving Stone Harder Than Steel',
        body: 'Nephrite jade came overland from Central Asia and could not be cut with ordinary chisels. Master Mughal lapidaries ground and polished its curved grip with abrasive paste before hammering fine gold leaf into shallow floral grooves.',
      },
      {
        heading: 'Craft Backed by a Quarter of World Output',
        body: 'Court workshops thrived because Mughal India’s vast textile and farming wealth—nearly a quarter of global output—drew silver, gems, and master artisans from across Persia and Eurasia.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'early_modern_empires',
        lessonIndex: 1,
        title: 'Gunpowder & Oceanic Empires · Mughal India: Akbar & Nur Jahan',
      },
    ],
    connected: [
      { id: 'fbe_01', reason: 'Pair Mughal court luxury with South Indian hand-painted cotton chintz' },
      { id: 'eme_01', reason: 'Compare royal visual splendour at Mughal Agra and Ottoman Istanbul' },
    ],
  },

  eme_03: {
    id: 'eme_03',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1640,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '45 cm tall · high-fired white kaolin porcelain · Jingdezhen, China',
    alt: 'Tall cylindrical Ming blue-and-white porcelain vase painted with misty blue mountains, a floating moon, and a scholar riding horseback under a scalloped canopy parasol held by attendants.',
    hook: 'How did one porcelain kiln city keep China at the centre of global silver flows after 1433?',
    journeySummary: 'Persian Cobalt + Jingdezhen Kilns, Jiangxi → Global Export Markets',
    location: { place: 'Jingdezhen, China', coords: [117.1784, 29.2688] },
    hideLabelPrompt:
      'Look at the horseback rider beneath the scalloped silk parasol and the vivid cobalt mountains above. How does this vase challenge the myth that China shut out the world?',
    wallLabel:
      'Fired at white-hot temperatures in Jingdezhen, this cylindrical Ming porcelain vase depicts a scholar riding horseback under a scalloped parasol beneath craggy cobalt mountains and a floating blue moon. Chinese potters fused local white kaolin clay with cobalt pigment imported via Persian trade networks.',
    chapters: [
      {
        heading: 'Persian Blue Meets Chinese Clay',
        body: 'Even after Ming emperors halted Zheng He’s treasure armadas, Jingdezhen workshops relied on imported cobalt ore and mass-produced luminous porcelain prized from Istanbul to Amsterdam.',
      },
      {
        heading: 'The World’s Silver Magnet',
        body: 'Because European kilns could not match hard-paste Chinese porcelain until the 1700s, merchants shipped vast quantities of Japanese and American silver into China to buy porcelain, silk, and tea.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'early_modern_empires',
        lessonIndex: 2,
        title: 'Gunpowder & Oceanic Empires · Ming & Qing China & Silver',
      },
    ],
    connected: [
      { id: 'eme_06', reason: 'Follow Jingdezhen porcelain onto a Dutch East India shipwreck in the Atlantic' },
      { id: 'eme_01', reason: 'Compare Jingdezhen blue-and-white porcelain with Ottoman Iznik glaze' },
    ],
  },

  eme_04: {
    id: 'eme_04',
    wing: 'Science & Health',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1569,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '31 cm diameter · engraved gilt-brass planispheric astrolabe · Louvain, 1569',
    alt: 'Circular gilt-brass planispheric astrolabe against a black backdrop with two reclining brass figures flanking the top suspension ring, delicate flame-shaped star pointers across the openwork rete, and a diagonal engraved rule.',
    hook: 'Why did a sixteenth-century Flemish brass sky computer rely on centuries of Islamic astronomy?',
    journeySummary: 'Baghdad & Córdoba Mathematical Heritage → Arsenius Workshop, Louvain (1569)',
    location: { place: 'Louvain, Belgium', coords: [4.7005, 50.8798] },
    hideLabelPrompt:
      'Look at the curved brass pointers and fine engraved Latin degree scales beneath the two figures at the top. Where did the mathematical knowledge behind this instrument first develop?',
    wallLabel:
      'Engraved in Louvain by the Arsenius workshop in 1569, this gleaming gilt-brass planispheric astrolabe carries curved flame-like star pointers across its openwork disc and a rotating diagonal rule marked with Latin declination scales. Scholars used it to tell time, track planets, and measure star heights.',
    chapters: [
      {
        heading: 'Shared Skies Across Civilisations',
        body: 'Before European workshops like Arsenius engraved brass plates in Louvain, Muslim astronomers from Baghdad to Al-Andalus refined astrolabe geometry and star catalogues over five centuries.',
      },
      {
        heading: 'Precision Instruments Before the Telescope',
        body: 'Printed star tables and fine brass tools prepared European astronomers like Copernicus, Tycho Brahe, and Galileo to test sky measurements directly instead of trusting ancient books alone.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'early_modern_empires',
        lessonIndex: 3,
        title: 'Gunpowder & Oceanic Empires · Print, Renaissance & Science',
      },
    ],
    connected: [
      { id: 'eme_06', reason: 'See how precision navigation tools met Asian porcelain across oceanic routes' },
      { id: 'was_06', reason: 'Compare early modern sky instruments with later scientific problem-solving' },
    ],
  },

  eme_05: {
    id: 'eme_05',
    wing: 'Everyday Life',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1540,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '19 cm tall · carved dense Andean hardwood drinking vessel · Peru',
    alt: 'Dark carved Andean hardwood flaring kero beaker with horizontal stepped ridges around the lower body and a sculpted feline puma figure clinging upright along the right rim.',
    hook: 'Why were Inca wooden drinking vessels always carved in identical pairs for shared toasts?',
    journeySummary: 'Andean Highland Woodcarvers · Tawantinsuyu & Early Colonial Peru',
    location: { place: 'Cusco, Peru', coords: [-71.9675, -13.5319] },
    hideLabelPrompt:
      'Look closely at the sculpted feline clinging upright to the right rim of this dark wooden cup. What kind of ceremony needed matching pairs of carved beakers?',
    wallLabel:
      'Carved from a single block of dense dark Andean hardwood, this flaring Inca kero features stepped lower ridges and a sculpted puma gripping the right rim. Andean leaders drank maize chicha beer from matching pairs of keros to seal reciprocity, hospitality, and community alliance.',
    chapters: [
      {
        heading: 'Diplomacy Sealed by Shared Toasts',
        body: 'Across Tawantinsuyu, imperial authority relied on reciprocal feasts as well as roads and knotted khipu records. Raising identical keros bound local communities and Inca rulers in mutual obligation.',
      },
      {
        heading: 'Memory Surviving Conquest',
        body: 'Even after Spanish soldiers seized Cusco in 1533, Andean woodcarvers kept shaping keros for generations—preserving Indigenous ritual, craftsmanship, and historical memory beyond Spanish letters.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'early_modern_empires',
        lessonIndex: 4,
        title: 'Gunpowder & Oceanic Empires · Aztec & Inca Worlds',
      },
    ],
    connected: [
      { id: 'eme_06', reason: 'Link Andean communities and Potosí silver to Ming porcelain crossing oceans' },
      { id: 'eme_02', reason: 'Compare ceremonial objects signalling loyalty in Andean and Mughal worlds' },
    ],
  },

  eme_06: {
    id: 'eme_06',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1613,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '7 cm tall · fractured Chinese kraak porcelain cup · Witte Leeuw wreck (1613)',
    alt: 'Delicate white Chinese kraak porcelain tea cup with a jagged V-shaped break along the back rim, painted in cobalt-blue panelled floral fronds and vertical dotted dividers.',
    hook: 'How does one broken porcelain cup from a 1613 Atlantic shipwreck overturn the myth of European dominance?',
    journeySummary: 'Jingdezhen Kilns → Bantam (Java) → Wrecked off St Helena (1613) → Amsterdam',
    location: { place: 'St Helena, South Atlantic', coords: [-5.7089, -15.965] },
    hideLabelPrompt:
      'Look at the jagged break across the white rim and the fine blue painted panels. How did a Chinese tea cup end up at the bottom of the South Atlantic Ocean in 1613?',
    wallLabel:
      'Painted in Jingdezhen with cobalt-blue panelled plants and dotted vertical borders, this fragile Ming kraak cup sank in 1613 aboard the Dutch East India ship Witte Leeuw off St Helena after a battle with Portuguese rivals. Recovered from the seabed, it proves European fleets sailed halfway round the world chasing Asian craft.',
    chapters: [
      {
        heading: 'Sunk in an Oceanic Scramble for Asian Goods',
        body: 'In June 1613, the heavily laden Dutch ship Witte Leeuw exploded during a cannon duel with Portuguese vessels off St Helena, scattering thousands of Ming porcelain pieces and pepper across the seabed.',
      },
      {
        heading: 'Why Europe Was Not Yet Number One in 1700',
        body: 'European ships linked the Atlantic, Indian, and Pacific oceans, yet their cargoes tell the deeper story: European buyers craved Chinese porcelain, silk, and Indian cotton far more than Asian empires wanted European manufactures.',
      },
    ],
    journey: {
      title: 'Verified Wreck Provenance: Jingdezhen to the South Atlantic',
      subtitle: 'Maritime VOC return route from Java to St Helena before the 1613 sinking.',
      stops: [
        {
          label: '1. Jingdezhen Kilns',
          place: 'Jingdezhen, China',
          coords: [117.1784, 29.2688],
          date: 'c. 1610',
          note: 'Export kraak porcelain shaped, cobalt-painted, and high-fired for overseas markets.',
        },
        {
          label: '2. Bantam Trading Port',
          place: 'Banten, Java',
          coords: [106.1539, -6.0367],
          date: '1612–1613',
          note: 'Loaded alongside pepper and spices onto the Dutch East India Company ship Witte Leeuw.',
        },
        {
          label: '3. Wreck off St Helena',
          place: 'St Helena, South Atlantic',
          coords: [-5.7089, -15.965],
          date: '13 June 1613',
          note: 'Sank during a naval clash with Portuguese ships; excavated from the seabed in 1976–1977 and preserved in Amsterdam.',
        },
      ],
      branches: [],
    },
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'early_modern_empires',
        lessonIndex: 5,
        title: 'Gunpowder & Oceanic Empires · Connected Global Comparison',
      },
    ],
    connected: [
      { id: 'eme_03', reason: 'Return to Jingdezhen to see a full-sized Ming vase from the same kiln world' },
      { id: 'eme_04', reason: 'See the European brass astrolabe used along these oceanic sea lanes' },
      { id: 'fbe_01', reason: 'Pair Chinese export porcelain with Indian painted cotton prized across Europe' },
    ],
  },
};
