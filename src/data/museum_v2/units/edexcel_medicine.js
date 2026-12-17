/**
 * Museum V2 — Curated Unit Sidecar: `edexcel_medicine` (All 6 Exhibits)
 * HistoryStep (historystep.co.uk)
 */

export const EDEXCEL_MEDICINE_CURATED = {
  edmed_01: {
    id: 'edmed_01',
    wing: 'Science & Health',
    era: 'medieval',
    eraLabel: 'Ancient & Medieval',
    sortYear: 1451,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '25 cm tall · roughly the height of a school ruler',
    alt: 'Heavy cast brass apothecary mortar with two rope-twisted square handles, studded flared base, and twin pointed Gothic arches framing the Virgin and Child beside a haloed saint holding a crozier.',
    hook: 'Heavy brass handles meet Gothic saints: how medieval apothecaries blended prayer with herbal remedies.',
    journeySummary: 'Central Europe · The Met, NY',
    location: { place: 'Austria (Central Europe)', coords: [14.5501, 47.5162] },
    hideLabelPrompt:
      'Look closely at the thick rope-twisted square handles, studded foot, and pointed church arches framing two carved figures. Why would a metalworker cast heavy Christian imagery onto a bowl built to withstand a pounding pestle?',
    wallLabel:
      'Trace the rope-twisted square handles and twin pointed Gothic arches cast into this 25-centimetre brass mortar: one niche frames the Virgin and Child, the other a haloed saint gripping a crozier. Cast in Austria around 1451—often by the same bell-founders who made church bells—it sat on abbey or town apothecary benches, uniting Christian devotion with daily grinding of herbs and spices.',
    chapters: [
      {
        heading: 'Bell-Founders, Abbots, and Apothecary Benches',
        body:
          'Late medieval metalworkers rarely separated sacred and practical commissions. Casting molten brass into carved moulds let monastic infirmaries and wealthy town apothecaries own durable pounding vessels whose very walls reminded healers that herbs worked only by God’s will.',
      },
      {
        heading: 'From Wealthy Abbeys to Missing Rural Bowls',
        body:
          'Surviving signed or dated brass mortars belonged to prosperous institutions or guild shops. They cannot show the cheap wooden bowls used by village wise women, nor prove whether complex remedies like theriaca actually relieved fever.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 3,
        title: 'Medicine in Britain · KT1.4: Medical Care Providers & Monastic Hospitals: ‘Care Not Cure’ (c1250–c1500)',
      },
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'water_and_sanitation',
        lessonIndex: 1,
        title: 'Water & Sanitation · Medieval Towns, Monasteries & Public Health',
      },
    ],
    connected: [
      { id: 'edmed_02', reason: 'Compare medieval abbey mortar craft with Restoration apothecary shelf jars' },
      { id: 'was_02', reason: 'Explore monastic hygiene and everyday care across late medieval Europe' },
    ],
  },

  edmed_02: {
    id: 'edmed_02',
    wing: 'Science & Health',
    era: 'early_modern',
    eraLabel: 'Early Modern',
    sortYear: 1705,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Countertop drug jar · roughly the size of a large kitchen canister',
    alt: 'White crazed English delftware apothecary jar painted in cobalt blue with a bird, fruit basket, winged cherub head, and a ribbon reading C:PAP:ERR.',
    hook: 'Coded Latin letters on blue-and-white pottery: what “C:PAP:ERR” hid on Restoration shelves.',
    journeySummary: 'London · Wellcome & Science Museum',
    location: { place: 'London (Wellcome / Science Museum)', coords: [-0.1339, 51.5259] },
    hideLabelPrompt:
      'Read the blue-painted ribbon reading “C:PAP:ERR” beneath the perched bird and fruit basket, then check the smooth flared rim. What soothing ingredient sat inside, and how did an apothecary seal it without a screw lid?',
    wallLabel:
      'Look at the fine cracks across the white tin glaze and the bold cobalt ribbon reading “C:PAP:ERR” above a winged cherub. Made in England between 1670 and 1740, this jar stored wild red corn-poppy petal conserve, beaten with sugar for pain and chest pleurisy. Chemists tied oiled parchment around the smooth unthreaded rim to keep remedies dry.',
    chapters: [
      {
        heading: 'Sydenham’s Observation Versus Everyday Guild Shelves',
        body:
          'Even as Thomas Sydenham championed bedside observation and imported New World cinchona bark in Restoration London, street apothecaries kept filling Latin-labelled delftware jars with traditional herbal conserves. Medical authority still rested on classical ingredients and guild prestige.',
      },
      {
        heading: 'Coded Labels for Paying Customers',
        body:
          'Abbreviated Latin letters guarded trade secrets while reassuring town buyers of a druggist’s learning. Yet an ornamental shop jar records commercial stock for paying patients rather than the home-brewed poppy teas relied upon by rural labourers.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 6,
        title: 'Medicine in Britain · KT2.2: Thomas Sydenham & The Art of Bedside Observation (1676)',
      },
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 9,
        title: 'Medicine in Britain · KT2.5: Continuity in Treatment & The Great Plague of London (1665)',
      },
      {
        badge: 'KS3',
        isGcse: false,
        unitId: 'water_and_sanitation',
        lessonIndex: 2,
        title: 'Water & Sanitation · Early Modern London, Cesspits & Plague (1500–1665)',
      },
    ],
    connected: [
      { id: 'edmed_01', reason: 'Track how herbal apothecary tools evolved from medieval brass to early modern delftware' },
      { id: 'was_03', reason: 'Pair Restoration apothecary remedies with 1665 silver pomanders against miasma' },
    ],
  },

  edmed_03: {
    id: 'edmed_03',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1875,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Turned wooden tube · roughly the length of a 30 cm school ruler',
    alt: 'Three-section turned brown hardwood monaural stethoscope with raised joint rings and a flat ear disc pierced by a single metal-lined central hole.',
    hook: 'A hollow stick of turned wood that let Victorian doctors hear inside living lungs.',
    journeySummary: 'France · Wellcome Collection, London',
    location: { place: 'France (Approx.)', coords: [2.3522, 48.8566] },
    hideLabelPrompt:
      'Spot the two raised wooden joint rings and the flat disc with its tiny metal-lined hole—with no rubber tubes or lenses anywhere. How did a nineteenth-century physician use this rigid timber cylinder at a hospital bedside?',
    wallLabel:
      'Examine the polished three-section hardwood cylinder and the tiny metal-lined bore centred in its flat ear disc. Built in France between 1851 and 1900 after René Laennec’s 1816 design—and once owned by Dr Paul Gachet—this monaural stethoscope let hospital doctors listen for lung fluid and heart murmurs without pressing a bare ear onto a patient’s chest.',
    chapters: [
      {
        heading: 'Listening Inside the Chest Without Cutting Open',
        body:
          'Alongside Florence Nightingale’s cleaner wards, tools like the wooden stethoscope turned hospital care into systematic clinical observation. Doctors could suddenly distinguish bronchitis from tuberculosis crackles at the bedside rather than waiting for a post-mortem.',
      },
      {
        heading: 'Hearing Sickness Still Could Not Cure It',
        body:
          'Accurate diagnosis ran far ahead of safe treatment. Identifying fluid or consumption inside a Victorian chest helped a doctor name the illness, yet before antibiotics or safe thoracic surgery, listening closely rarely saved a dying patient.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 12,
        title: 'Medicine in Britain · KT3.3: Improvements in Hospital Care: Florence Nightingale & British Nursing Reform (1854–1890s)',
      },
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 16,
        title: 'Medicine in Britain · KT4.2: Lifestyle Factors & The Technological Revolution in Diagnosis (c.1900–present)',
      },
    ],
    connected: [
      { id: 'was_05', reason: 'Pair bedside acoustic diagnosis with 1860s brass binocular microscopes' },
      { id: 'edmed_05', reason: 'Compare 19th-century diagnosis without cures to 1940s penicillin' },
    ],
  },

  edmed_04: {
    id: 'edmed_04',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1916,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Pocket-sized book · fits inside a uniform tunic pocket',
    alt: 'Open maroon-bound British Army Book 166 showing marbled endpapers, black cloth tie strap, and fanned punched wound cards bordered in bright red with fields for Name, Wound, Treatment, and Signature.',
    hook: 'Red-bordered pocket cards tied to tunics to stop fatal double doses in Flanders.',
    journeySummary: 'London · Wellcome & Science Museum',
    location: { place: 'London (Wellcome / Science Museum)', coords: [-0.1339, 51.5259] },
    hideLabelPrompt:
      'Look at the punched string hole near the left edge of each card, the printed lines for “Wound” and “Treatment”, and why one thick stack carries a bright red frame. Why did medics tie these to soldiers’ uniforms?',
    wallLabel:
      'Fanned inside maroon covers with marbled endpapers and a black tie strap, these punched cards from Army Book 166 carry printed lines for “Wound”, “Treatment”, and “Signature”. Issued to First World War Royal Army Medical Corps medics, red-bordered tags were knotted onto wounded soldiers’ tunic buttons at aid posts to flag urgent surgery and log morphine doses.',
    chapters: [
      {
        heading: 'Paperwork Along the Four-Stage Evacuation Chain',
        body:
          'Moving thousands of casualties from Regimental Aid Posts through Dressing Stations to Casualty Clearing Stations created chaos unless information travelled with the body. Pencilling anti-tetanus serum and morphine timings onto a red-bordered tag stopped semiconscious men receiving fatal double doses.',
      },
      {
        heading: 'Clean Printed Forms Versus Somme Rain and Mud',
        body:
          'An unused booklet preserves the tidy British Army system exactly as staff planners designed it. It cannot convey how pouring Flanders rain, shellfire, or sudden Somme surges soaked ink, tore paper tags, and overwhelmed stretcher-bearers.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 23,
        title: 'Western Front · KT5.4: The Chain of Evacuation: Stretcher Bearers, RAP, Dressing Stations & CCS (1914–1918)',
      },
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 22,
        title: 'Western Front · KT5.3: Battlefield Trauma: High Explosive Shrapnel, Gas Attacks & Infection (1914–1918)',
      },
    ],
    connected: [
      { id: 'edmed_05', reason: 'From WWI anti-tetanus triage tags to Second World War mass-standardised penicillin' },
      { id: 'iww2_02', reason: 'Compare First World War front-line triage with Second World War gas preparedness' },
    ],
  },

  edmed_05: {
    id: 'edmed_05',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1946,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: 'Ampoule & mailing tube · roughly the size of a roll of coins',
    alt: 'Flame-sealed glass ampoule holding white powder tagged No. 43 Issued 27.4.46 by the Medical Research Council at 1600 International Units per milligram, beside its brown cardboard mailing tube.',
    hook: 'Hand-dated “27.4.46”: the 30 mg powder standard that kept global penicillin doses reliable.',
    journeySummary: 'Hampstead, London · NIMR / Science Museum',
    location: { place: 'Hampstead, London (NIMR / Wellcome)', coords: [-0.1755, 51.5567] },
    hideLabelPrompt:
      'Read the handwritten “No. 43” and “Issued 27.4.46” beside the warning “Store at 0°C. or below.” Why did Britain’s Medical Research Council seal tiny 30-milligram samples of dry penicillin two years after D-Day?',
    wallLabel:
      'At the base of the flame-sealed glass ampoule rests a pinch of white powder tagged “No. 43” and hand-dated “27.4.46” by Hampstead’s National Institute for Medical Research. Printed rules demand “Store at 0°C. or below” and fix potency at 1,600 International Units per milligram. After wartime mass production, every factory needed an exact benchmark so hospital doses worked safely.',
    chapters: [
      {
        heading: 'From Fleming’s Mould to Industrial Quality Control',
        body:
          'Alexander Fleming spotted Penicillium mould in 1928, and Howard Florey and Ernst Chain’s Oxford team purified it in 1940, yet turning fragile liquid broth into everyday medicine required freeze-drying and strict state standardisation across British and American factories.',
      },
      {
        heading: 'What a Frozen 1946 Benchmark Cannot Foresee',
        body:
          'Kept dry at freezing temperatures, ampoule No. 43 captures post-war confidence in antibiotic magic bullets. Yet pristine laboratory standards could not stop widespread over-prescribing from selecting resistant hospital bacteria such as MRSA within decades.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 18,
        title: 'Medicine in Britain · KT4.4: Case Study 1: The Antibiotic Revolution: Fleming, Florey & Chain and Penicillin (1928–1945)',
      },
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 17,
        title: 'Medicine in Britain · KT4.3: The Search for Magic Bullets, High-Tech Treatments & The Birth of the NHS (1909–1948)',
      },
    ],
    connected: [
      { id: 'edmed_06', reason: 'Standardised post-war antibiotics alongside universal NHS care launched in 1948' },
      { id: 'was_06', reason: 'Compare 1940s penicillin standardisation with 1880s Pasteur–Chamberland water filters' },
    ],
  },

  edmed_06: {
    id: 'edmed_06',
    wing: 'Science & Health',
    era: 'modern',
    eraLabel: 'Modern World',
    sortYear: 1951,
    keyStage: 'GCSE',
    lightBackdrop: false,
    isDocumentaryPhoto: false,
    institutionType: 'museum',
    tone: 'standard',
    scale: '13 cm frame width · standard adult pair of reading glasses',
    alt: 'Translucent pale-pink plastic NHS spectacles with rounded oval clear lenses, simple metal hinges, and slender arms ending in curved metal wire earhooks.',
    hook: 'Plain pink NHS utility frames that exposed centuries of neglected eyesight—and triggered 1951 charges.',
    journeySummary: 'London · Wellcome & Science Museum',
    location: { place: 'London (Wellcome / Science Museum)', coords: [-0.1339, 51.5259] },
    hideLabelPrompt:
      'Look at the plain translucent pink plastic rims and simple curved wire earhooks with zero luxury trim. Why did millions of working-class Britons queue for glasses like these after July 1948?',
    wallLabel:
      'Light catches the translucent pale-pink plastic bridge, plain hinges, and curved metal wire earhooks of these 1950s National Health Service spectacles. Issued free when Aneurin Bevan launched the NHS in July 1948, millions of pairs transformed everyday sight for people who could never afford private opticians—while soaring demand forced Parliament to introduce charges in 1951.',
    chapters: [
      {
        heading: 'Street-Level Proof of Unmet Health Need',
        body:
          'Earlier reforms like the 1911 National Insurance Act covered wage-earning workers for basic GP visits while excluding wives, children, pensioners, and optical care. When free NHS clinics opened in 1948, huge queues for glasses and dentures revealed decades of hidden poverty.',
      },
      {
        heading: 'The Lifelong NHS Funding Tension',
        body:
          'Ordinary utility eyewear anchors abstract parliamentary acts in daily life, yet cannot show the bitter BMA opposition Bevan faced before 1948—nor how universal care soon shifted debate toward chronic lifestyle illnesses like smoking and heart disease.',
      },
    ],
    journey: null,
    lessons: [
      {
        badge: 'GCSE Edexcel P1',
        isGcse: true,
        unitId: 'edexcel_medicine',
        lessonIndex: 17,
        title: 'Medicine in Britain · KT4.3: The Search for Magic Bullets, High-Tech Treatments & The Birth of the NHS (1909–1948)',
      },
    ],
    connected: [
      { id: 'edmed_05', reason: 'Post-war antibiotic breakthroughs arriving alongside free NHS access' },
      { id: 'was_04', reason: 'Contrast Victorian poverty and patchy sanitation with tax-funded universal healthcare' },
    ],
  },
};
