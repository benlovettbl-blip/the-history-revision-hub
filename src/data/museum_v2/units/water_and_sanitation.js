/**
 * Museum V2 — Curated Unit Sidecar: `water_and_sanitation` (Remaining 5 Exhibits)
 * Paired with `was_06` (Pasteur-Chamberland Filter) in `pilot_curated.js` for 6/6 unit completion.
 */

export const WATER_AND_SANITATION_CURATED = {
  was_01: {
    id: 'was_01',
    wing: 'Everyday Life',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 100,
    keyStage: 'KS3',
    lightBackdrop: true,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '22.5 cm long · roughly the length of a dinner knife',
    alt: 'Curved green-patinated Roman bronze bathhouse strigil with a hollow scraping blade and straight double-slotted handle.',
    hook: 'Before soap—how Roman bathers scraped olive oil and street dust off their skin.',
    journeySummary: 'Roman Cyprus · The Met, NY',
    location: { place: 'Roman Cyprus (Mediterranean)', coords: [33.3823, 35.1856] },
    hideLabelPrompt:
      'Look at this curved green-bronze hook with a smooth rounded tip and lightweight slotted handle. There is no sharp cutting edge anywhere on it. How did an ordinary townsperson use this tool inside a Roman bathhouse?',
    wallLabel:
      'Cast in lightweight bronze with a double-slotted grip and smooth curved groove, this Roman strigil belonged to an everyday bathhouse kit. Instead of lathering modern soap, bathers rubbed warm olive oil over sweaty skin after exercise and scraped away oil, sweat, and street dust before plunging into cold pools.',
    chapters: [
      {
        heading: 'Why Roman Bathing Was Oily, Social, and Daily',
        body:
          'Public bathhouses served Roman cities like community centres as well as washing halls. Even ordinary craftspeople paid tiny copper entrance coins to exercise, sweat inside steam rooms, rub down with olive oil, and scrape clean with a curved bronze or iron strigil before sharing local news.',
      },
      {
        heading: 'Public Aqueducts Versus Personal Routine',
        body:
          'Monumental stone aqueducts proved Roman emperors could move millions of gallons of fresh spring water across miles of valleys—yet simple pocket tools like this strigil reveal how public engineering became an unthinking daily ritual for townspeople.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'water_and_sanitation',
        lessonIndex: 0,
        title: 'Water & Sanitation · Roman Water Engineering: Aqueducts, Baths & Sewers',
      },
    ],
    connected: [
      { id: 'was_02', reason: 'Track personal hand-washing and clean water etiquette across 1,100 years' },
    ],
  },

  was_02: {
    id: 'was_02',
    wing: 'Everyday Life',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1275,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '24.5 cm tall · heavy cast bronze jug for a dining table',
    alt: 'Cast medieval bronze aquamanile shaped like a seated lion with engraved wavy mane, circular filling opening behind its ear, and a curved winged dragon forming the rear handle.',
    hook: 'A bronze lion that poured clean water at medieval tables—long before forks existed.',
    journeySummary: 'Northern Europe · The Met, NY',
    location: { place: 'Northern Europe (Lower Saxony Approx.)', coords: [9.95, 52.15] },
    hideLabelPrompt:
      'Spot the round opening behind the lion’s left ear and the winged dragon curving down its back as a handle. Medieval people did not yet eat with table forks—so what essential job did this heavy bronze animal perform right beside plates of food?',
    wallLabel:
      'Filled through the round opening behind its left ear and tilted by the curved dragon handle on its back, this 13th-century bronze lion poured clean water onto diners’ fingers before and after meals. Long before table forks became everyday cutlery, abbeys, castles, and guildhalls treated hand-washing at the table as crucial good manners.',
    chapters: [
      {
        heading: 'Busting the “Filthy Middle Ages” Myth',
        body:
          'Victorian writers painted medieval Europe as indifferent to cleanliness. In reality, surviving aquamaniles (“water-for-hands” jugs), etiquette books, and monastery washing troughs (lavatoriums) prove both clergy and lay households valued rinsing food grease and dirt off fingers carefully.',
      },
      {
        heading: 'Monastic Piped Water Versus Poor Town Streets',
        body:
          'Clean water depended heavily on wealth and organisation. Great Benedictine abbeys engineered lead pipes, settling tanks, and flushed latrines fed by clean rivers—yet overcrowded poor parishes still drew drinking buckets beside street gutters and butcher waste.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'water_and_sanitation',
        lessonIndex: 1,
        title: 'Water & Sanitation · Medieval Towns, Monasteries & Public Health',
      },
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 3,
        title: 'Medicine in Britain · KT1.4: Monastic Hospitals & Care',
      },
    ],
    connected: [
      { id: 'was_01', reason: 'Compare Roman public bath kits with medieval table hand-washing etiquette' },
      { id: 'was_03', reason: 'From visible cleanliness to early-modern fear of invisible bad air' },
    ],
  },

  was_03: {
    id: 'was_03',
    wing: 'Science & Health',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1665,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '4–6 cm wide · carried on a silver chain or waist girdle',
    alt: 'Three 16th–17th century silver and gold pomander spheres on dark glass, the right silver sphere unscrewed open like an eight-petal flower showing a spice compartment engraved Macis.',
    hook: 'Unscrew the silver petals: “Macis” spice compartments built to fight “bad air”.',
    journeySummary: 'London · Wellcome Collection',
    location: { place: 'London (Wellcome Collection)', coords: [-0.1339, 51.5259] },
    hideLabelPrompt:
      'Examine the silver sphere on the right: its top screw has loosened so eight curved petals fold flat like a metal flower, revealing tiny sliding compartments labelled with Latin spice names such as “Macis” (mace). Why did terrified Londoners carry hollow spice balls near their faces in 1665?',
    wallLabel:
      'Loosen the screw atop the right-hand silver sphere and eight hinged petals fold outward like a flower, revealing sliding chambers stamped “Macis” (mace spice). Because Stuart physicians blamed the 1665 Great Plague on poisoned miasma vapours rather than rat fleas, fearful Londoners pressed sweet cloves, ambergris, and rosemary pomanders to their noses past sick alleys.',
    chapters: [
      {
        heading: 'How Miasma Theory Shaped Everyday Fear',
        body:
          'When death bills topped 7,000 burials a week in late summer 1665, nobody knew Yersinia pestis bacteria spread via fleas. Following Galen’s miasma theory, families believed foul smells literally carried plague into the lungs—turning sweet spices into portable armour.',
      },
      {
        heading: 'Why Sweet Smells Couldn’t Stop 1665',
        body:
          'Expensive silver pomanders reassured wealthy citizens, while parishes burned tar barrels and killed stray dogs and cats—unknowingly leaving black rats with even fewer predators. Strong continuity in medical beliefs meant real understanding waited two more centuries for Germ Theory.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'water_and_sanitation',
        lessonIndex: 2,
        title: 'Water & Sanitation · Early Modern London, Cesspits & Plague (1500–1665)',
      },
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 9,
        title: 'Medicine in Britain · KT2.5: Continuity & Great Plague of London (1665)',
      },
    ],
    connected: [
      { id: 'was_05', reason: 'It took Victorian precision microscopes to finally overturn miasma beliefs' },
      { id: 'was_06', reason: 'Contrast 1665 perfume-filtering air with 1880s porcelain-filtering water' },
    ],
  },

  was_04: {
    id: 'was_04',
    wing: 'Everyday Life',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1820,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '22 cm rim width · heavy dent-proof bedside pewter pot',
    alt: 'Dark-grey heavy pewter chamber pot with a wide flat rim, sturdy curved handle with thumb-spur, and incised horizontal lathe rings.',
    hook: 'Why industrial-era cesspools overflowed straight into working-class drinking pumps.',
    journeySummary: 'London · Wellcome Collection',
    location: { place: 'London (Wellcome Collection)', coords: [-0.1339, 51.5259] },
    hideLabelPrompt:
      'Made from heavy pewter metal instead of fragile clay so it would not shatter on dark bedroom floorboards, this wide-rimmed pot held household waste every night. Before flushing sewers reached ordinary streets, where did thousands of morning pots like this get tipped?',
    wallLabel:
      'Cast in heavy dent-proof pewter with a wide flat rim and sturdy thumb-spurred handle, bedside chamber pots remained everyday necessities long into Victorian industrial cities. Every morning, families emptied them into shared backyard privies and unlined brick cesspools—allowing human waste to seep straight into shallow street pumps and ignite deadly cholera outbreaks.',
    chapters: [
      {
        heading: 'Life Before Indoor Flushing Toilets',
        body:
          'Even after John Harington’s flush toilet invention in 1596 and the weak 1848 Public Health Act, indoor plumbing belonged mostly to rich homes. Rapid factory-town overcrowding squeezed dozens of families onto one overflowing courtyard cesspool that nightsoil men rarely emptied cleanly.',
      },
      {
        heading: 'From Backyard Cesspools to Bazalgette’s Sewers',
        body:
          'Early reformers accidentally made rivers worse by ordering houses to drain flushing closets into rain sewers leading straight into the Thames—causing the 1858 Great Stink. Only Joseph Bazalgette’s 1,100-mile brick intercepting sewers and the binding 1875 Public Health Act finally cleaned the cycle.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'water_and_sanitation',
        lessonIndex: 3,
        title: 'Water & Sanitation · Industrial Slums, Cholera & The Great Stink',
      },
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 14,
        title: 'Medicine in Britain · KT3.5: John Snow, Broad Street & 1875 Act',
      },
    ],
    connected: [
      { id: 'was_05', reason: 'Shows the overflowing street waste that Dr Sutton’s cholera wards fought in 1866' },
      { id: 'was_06', reason: 'Why households kept filtering water well into the 1890s' },
    ],
  },

  was_05: {
    id: 'was_05',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1866,
    keyStage: 'KS3',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '42 cm tall · solid lacquered brass on a heavy Y-shaped tripod',
    alt: 'Tall gleaming Victorian brass binocular compound microscope with twin angled eyepieces, large focusing wheels, brass specimen stage, and swivelling sub-stage mirror.',
    hook: 'Twin brass eyepieces built in London—giving Victorian doctors eyes to defeat miasma.',
    journeySummary: 'Whitechapel, London',
    location: { place: 'London Hospital, Whitechapel, England', coords: [-0.0596, 51.5186] },
    hideLabelPrompt:
      'Look closely at the twin angled brass eyepieces, big knurled focusing wheels, and swivelling bottom light mirror. John Snow mapped Soho cholera in 1854, yet medical boards argued for another thirty years—how did optical instruments like this finally settle the battle?',
    wallLabel:
      'Crafted in lacquered brass with twin eyepieces and fine focusing wheels by London makers Smith, Beck & Beck, this compound microscope was presented to Dr Henry Sutton for his work in Whitechapel’s 1866 cholera wards. Precision Victorian lenses finally bridged John Snow’s 1854 pump map and Robert Koch’s 1884 sighting of the cholera microbe.',
    chapters: [
      {
        heading: 'Why Officials Doubted John Snow in 1854',
        body:
          'John Snow removed Soho’s Broad Street pump handle through brutal shoe-leather detective work—interviewing families and plotting deaths—yet he could not hold a slide under a lens and point to a clear killer bacterium. Powerful officials clung to “bad air” miasma excuses until microbes became visible.',
      },
      {
        heading: 'From 1866 Whitechapel Wards to Koch’s Microbe Hunters',
        body:
          'Across the 1860s–1880s, steadier brass stands, paired eyepieces, and distortion-free oil-immersion lenses transformed medical science. Once Louis Pasteur proved Germ Theory and Robert Koch stained specific bacteria in the 1880s, nobody could blame cholera on foul breezes again.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'water_and_sanitation',
        lessonIndex: 4,
        title: 'Water & Sanitation · John Snow, Germ Theory & 1875 Act',
      },
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 10,
        title: 'Medicine in Britain · KT3.1: Pasteur’s Germ Theory & Koch’s Microbe Hunters',
      },
    ],
    connected: [
      { id: 'was_06', reason: 'Once microscopes proved microbes, engineers built porcelain household water filters' },
      { id: 'was_03', reason: 'Marks the decisive victory over early-modern miasma beliefs' },
    ],
  },
};
