/**
 * Museum V2 — Curated Unit Sidecar: `spain_new_world` (All 6 Exhibits)
 * HistoryStep (historystep.co.uk)
 */

export const SPAIN_NEW_WORLD_CURATED = {
  snw_01: {
    id: 'snw_01',
    wing: 'Empire & Craft',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1350,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '68.5 cm tall · roughly the height of a low dining stool',
    alt: 'Carved dark hardwood Taino ceremonial figure with inlaid white shell teeth, hollow eye sockets, ear spools, and a flat circular offering canopy resting on its head.',
    hook: 'Sacred Taino wood carving used to speak with ancestors long before Columbus landed.',
    journeySummary: 'Hispaniola · The Met, NY (CC0)',
    location: { place: 'Hispaniola (Caribbean)', coords: [-70.697, 18.7357] },
    hideLabelPrompt:
      'Look at the smooth saucer resting on top of this carved wooden figure’s head and its inlaid white shell grin. Before Spanish ships ever reached the Caribbean, what role did an object like this play inside Taino village life?',
    wallLabel:
      'Carved from dense tropical hardwood before 1492 and finished with crisp white shell teeth, this Taino zemí supported a flat dish holding cohoba snuff for sacred ceremonies. Spanish chroniclers dismissed islanders as lacking complex culture—yet museum survivals like this prove Taino leaders governed ordered spiritual worlds long before Columbus dropped anchor.',
    chapters: [
      {
        heading: 'More Than ‘Simple Island Villages’',
        body:
          'Columbus’s 1492 journal painted Taino islanders as gentle, empty-handed people ready to serve Spain. Master-carved zemís like this shatter that myth: sourcing dense hardwood, carving crisp shell inlays, and staging ancestor rituals required skilled artisans and respected chiefs.',
      },
      {
        heading: 'Why So Few Taino Objects Survive',
        body:
          'Most wooden zemís perished during colonial raids, forced conversion campaigns, and humid Caribbean storms. Surviving figures were often hidden inside dry mountain caves—preserving one of the rarest physical voices from the world Spain overturned after 1492.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'spain_new_world',
        lessonIndex: 2,
        title: 'Spain & the ‘New World’ · KT 1.3: Tainos, Caribs, Gold & Tordesillas (1494)',
      },
    ],
    connected: [
      {
        id: 'snw_02',
        reason: 'Pair the Caribbean world before contact with the brass instrument navigating European ships west',
      },
      {
        id: 'snw_03',
        reason: 'Compare Taino sacred sculpture with monumental Aztec stone carving from mainland Mexico',
      },
    ],
  },

  snw_02: {
    id: 'snw_02',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1600,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~18 cm wide · roughly the span of an outstretched hand',
    alt: 'Corroded bronze mariner’s astrolabe ring recovered from a shipwreck, showing cut-out open spokes and a rotating central sighting arm mounted on a museum display stand.',
    hook: 'Heavy open-wheeled bronze instrument built to resist gale winds on rolling ocean decks.',
    journeySummary: 'Shipwreck recovery · WA Maritime Museum',
    location: { place: 'Western Australian coast (shipwreck site)', coords: [115.744, -32.055] },
    hideLabelPrompt:
      'Notice the wide empty gaps cut straight through this heavy bronze wheel instead of a solid metal disc. Why did sixteenth- and seventeenth-century ocean sailors pay extra for hollow heavy instruments like this?',
    wallLabel:
      'Recovered from the wreck of the Dutch East Indiaman Vergulde Draeck, this heavy bronze mariner’s astrolabe demonstrates the exact sighting design Iberian crews carried across Atlantic and Pacific waters from the 1490s onward. Open cut-out spokes let fierce trade winds blow straight through, while thick bronze kept the spinning alidade steady on a pitching wooden deck.',
    chapters: [
      {
        heading: 'Built for Storms, Not Libraries',
        body:
          'Earlier brass astronomers’ astrolabes were thin, ornate plates built for quiet palace courtyards. On open Atlantic voyages like Columbus’s or Magellan’s, wind tore light plates out of hands. Cut-out bronze wheels weighed heavy and resisted gusts so sailors could measure the midday sun’s height and estimate latitude.',
      },
      {
        heading: 'What an Astrolabe Still Could Not Solve',
        body:
          'Mariners’ astrolabes told captains roughly how far north or south they sailed—yet left east–west longitude a dangerous guess until the eighteenth century. That blind spot helps explain why Columbus wildly underestimated the distance to Asia and why Magellan misjudged the Pacific’s enormous width.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'spain_new_world',
        lessonIndex: 1,
        title: 'Spain & the ‘New World’ · KT 1.2: Columbus’s First Voyage (1492) & La Navidad',
      },
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'spain_new_world',
        lessonIndex: 5,
        title: 'Spain & the ‘New World’ · KT 2.2: Magellan’s Voyage & the Philippines (1519–22)',
      },
    ],
    connected: [
      {
        id: 'snw_05',
        reason: 'Pair European navigation hardware with the steel armour Spanish soldiers wore ashore',
      },
    ],
  },

  snw_03: {
    id: 'snw_03',
    wing: 'Empire & Craft',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1480,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '54.6 cm tall · roughly the height of a carry-on suitcase',
    alt: 'Carved grey volcanic basalt Aztec sculpture of maize deity Chicomecoatl wearing a towering pleated rectangular headdress with side rosettes and clutching twin ears of corn.',
    hook: 'Volcanic stone goddess clutching double ears of maize—heart of Tenochtitlan’s food supply.',
    journeySummary: 'Central Mexico · The Met, NY (CC0)',
    location: { place: 'Valley of Mexico', coords: [-99.1332, 19.4326] },
    hideLabelPrompt:
      'Focus closely on the figure’s right hand gripping two heavy rounded cobs beneath her towering rectangular pleated headdress. Why did Mexica builders carve maize into sacred volcanic stone?',
    wallLabel:
      'Chiselled from hard volcanic basalt in the late Aztec Empire (c1450–1521), this figure depicts Chicomecoatl—Seven Serpent—goddess of ripe maize. Wearing a tall folded paper headdress studded with rosettes, she clutches double ears of corn that fed Tenochtitlan’s quarter-million citizens across chinampa lake gardens before Cortés’s 1521 blockade cut food off.',
    chapters: [
      {
        heading: 'Maize Built the Aztec Metropolis',
        body:
          'When Spanish soldiers marvelled at Tenochtitlan’s glittering gold, they missed its true foundation: reliable maize harvests. Raised lake-bed gardens (chinampas) produced crops year-round, supporting massive markets, standing armies, and stone carvers working without iron chisels.',
      },
      {
        heading: 'Why Blocking Food Ended the Siege',
        body:
          'During the 1521 siege, Spanish brigantine gunboats cut canoe shipments of maize and freshwater pipes entering the island. Devotion to Chicomecoatl could not halt starvation or smallpox once Cortés and Tlaxcalan allies sealed the lake.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'spain_new_world',
        lessonIndex: 6,
        title: 'Spain & the ‘New World’ · KT 2.3: Cortés’s Expedition to Mexico (1519) & Tlaxcalans',
      },
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'spain_new_world',
        lessonIndex: 7,
        title: 'Spain & the ‘New World’ · KT 2.4: The Fall of Tenochtitlan (1521) & Surrender',
      },
    ],
    connected: [
      {
        id: 'snw_04',
        reason: 'Compare Mexica stone craft with Inca royal wooden artistry from the high Andes',
      },
      {
        id: 'snw_05',
        reason: 'Contrast Indigenous civic craft against European gilded iron armour',
      },
    ],
  },

  snw_04: {
    id: 'snw_04',
    wing: 'Empire & Craft',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1550,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~22 cm tall · roughly the size of a large pint mug',
    alt: 'Lacquered polychrome wooden Inca kero vessel sculpted as a snarling jaguar or puma head with white, red, and black geometric collar bands around the rim.',
    hook: 'Painted royal Inca wooden vessel combining fierce feline jaws with durable tree-resin lacquer.',
    journeySummary: 'Andean Highlands · Museo de América (CC0)',
    location: { place: 'Cuzco, Peru', coords: [-71.9675, -13.5319] },
    hideLabelPrompt:
      'Look past the snarling painted fangs to the bold black-and-white patterned ring encircling the base. How did sacred drinking cups like this glue distant Andean provinces to Inca emperors?',
    wallLabel:
      'Carved from dense Andean wood and sealed in glossy red, black, and cream mopa-mopa plant lacquer, this ceremonial kero (quero) takes the form of a powerful feline guardian. Inca rulers drank maize beer (chicha) from paired keros with allied lords to seal oaths, tribute, and royal hospitality—a ritual tradition surviving even under Spanish colonial rule.',
    chapters: [
      {
        heading: 'Ritual Diplomacy Before Pizarro',
        body:
          'Spanish chroniclers described conquest as pure military shock, yet Inca emperors ruled twelve million people through reciprocal gifts and shared toasts. Raising paired wooden keros sealed labour agreements (mit’a) between Cuzco nobles and provincial chiefs.',
      },
      {
        heading: 'Resilience After Conquest',
        body:
          'While conquerors melted down gold and silver goblets immediately for bullion bars, painted wooden keros survived inside Andean homes. Craftsmen continued decorating keros across the sixteenth century—blending older Inca geometric designs with colonial scenes.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'spain_new_world',
        lessonIndex: 9,
        title: 'Spain & the ‘New World’ · KT 3.1: Contact with the Incas (1528), Civil War & Pizarro',
      },
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'spain_new_world',
        lessonIndex: 10,
        title: 'Spain & the ‘New World’ · KT 3.2: Cajamarca, Revolt & Siege of Cuzco (1532–37)',
      },
    ],
    connected: [
      {
        id: 'snw_06',
        reason: 'Follow the Andean world from royal wooden keros to colonial silver extracted at Potosí',
      },
    ],
  },

  snw_05: {
    id: 'snw_05',
    wing: 'Power & Protest',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1580,
    keyStage: 'GCSE',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~30 cm tall · forged steel helmet weighing roughly 1.5–2 kg',
    alt: 'Etched and gilded sixteenth-century steel morion helmet with a tall arched central comb, upturned pointed brims front and back, and brass rosette rivets lining the base.',
    hook: 'Iconic sweeping steel helmet engineered to deflect downward blows—not stop bullets.',
    journeySummary: 'European Armoury · The Met, NY (CC0)',
    location: { place: 'Castile, Spain', coords: [-3.7038, 40.4168] },
    hideLabelPrompt:
      'Examine the towering curved fin rising down the centre and the sharply sweeping front-and-rear brim. What does a gilded parade morion reveal—and exaggerate—about Spanish steel in the Americas?',
    wallLabel:
      'Forged from hammered steel with etched gold bands and brass rosette rivets, this late sixteenth-century morion represents the sweeping crest helmet now linked in popular memory with conquistadors. Actually worn mainly after 1550 for royal guards and garrison troops, its curved comb deflected overhead sword and stone strikes while letting wearers hear orders clearly.',
    chapters: [
      {
        heading: 'Testing the ‘Steel Won Everything’ Myth',
        body:
          'Textbooks often pair gleaming European helmets with quick conquest. Yet Cortés’s 1519 expedition and Pizarro’s 1532 column wore simpler early kettle-hats and quilted cotton tunics stolen from Indigenous armies—proving heavy steel got miserably hot and slowed foot marches in jungle and mountain air.',
      },
      {
        heading: 'Why Status Mattered Too',
        body:
          'Gilded etching along this high comb proclaimed wealth, discipline, and imperial rank. Just like royal banners and trumpets at Cajamarca, visual theatre helped small Spanish garrisons intimidate rival armies and restless settlers alike.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'spain_new_world',
        lessonIndex: 7,
        title: 'Spain & the ‘New World’ · KT 2.4: The Fall of Tenochtitlan (1521) & Surrender',
      },
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'spain_new_world',
        lessonIndex: 11,
        title: 'Spain & the ‘New World’ · KT 3.3: Viceroys, Encomiendas, Las Casas & New Laws',
      },
    ],
    connected: [
      {
        id: 'snw_03',
        reason: 'Pair Spanish military steel with the volcanic maize sculpture of the world it invaded',
      },
      {
        id: 'snw_06',
        reason: 'Trace how silver paid for the armies wearing helmets like this across Europe',
      },
    ],
  },

  snw_06: {
    id: 'snw_06',
    wing: 'Trade & Money',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1630,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '~38 mm wide · roughly 27 grams of solid colonial silver',
    alt: 'Close-up photograph of a hammered silver Potosí eight-reales coin bearing a Jerusalem cross dividing castles and lions, flanked by mintmark P and assayer letter E, mounted as a pendant.',
    hook: 'Potosí-stamped silver ‘piece of eight’—the world’s first truly global trading coin.',
    journeySummary: 'Minted in Potosí · CC BY-SA 4.0',
    location: { place: 'Potosí, Upper Peru (Bolivia)', coords: [-65.7531, -19.5836] },
    hideLabelPrompt:
      'Find the crisp letter ‘P’ on the left arm of the cross and ‘E’ on the right inside Castile’s castles and León’s lions. Why did coins hammered high in Bolivia buy silk inside China and fund wars in Europe?',
    wallLabel:
      'Stamped at the Potosí mint (mintmark ‘P’) under Philip IV (successor to Charles I and Philip II), this heavy 8-reales silver coin carries the Jerusalem cross dividing Castile’s castles and León’s lions. Extracted from Cerro Rico after 1545 through harsh Andean mit’a labour and toxic mercury refining, Potosí silver became Europe, Asia, and the Americas’ shared currency—while sparking steep inflation inside Spain itself.',
    chapters: [
      {
        heading: 'Mintmark P: Tracking Global Bullion',
        body:
          'Every royal coin bore its mintmark and assayer’s initial (‘E’) to guarantee pure silver weight. Because Potosí’s ore stayed remarkably trustworthy, merchants from London to Ottoman Cairo and Manila accepted Spanish pieces of eight without melting them down first.',
      },
      {
        heading: 'Why Silver Weakened Spain at Home',
        body:
          'Floods of coins chasing unchanged bread and cloth drove Spain’s sixteenth-century inflation trap. Meanwhile, Philip’s and Charles’s European wars drained American silver straight to foreign bankers—making Spain look glittering abroad while hollowing workshops at home.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'spain_new_world',
        lessonIndex: 12,
        title: 'Spain & the ‘New World’ · KT 3.4: Potosí & Zacatecas (1545–46) & La Paz (1548)',
      },
      {
        badge: 'GCSE Edexcel P2',
        isGcse: true,
        unitId: 'spain_new_world',
        lessonIndex: 13,
        title: 'Spain & the ‘New World’ · KT 3.5: Impact on Spain — Silver, Slavery & Government',
      },
    ],
    connected: [
      {
        id: 'snw_04',
        reason: 'Connect Andean colonial silver mining back to the Inca culture that preceded it',
      },
    ],
  },
};
