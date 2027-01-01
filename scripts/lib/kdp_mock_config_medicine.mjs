/**
 * scripts/lib/kdp_mock_config_medicine.mjs
 *
 * Per-unit configuration (~15% data layer) for:
 *   HistoryStep B&W A4 Exam Practice & Unseen Mock Workbook (96p)
 *   Book #1: Edexcel GCSE (9–1) History — Paper 1, Option 11 (1HI0/11)
 *   Medicine in Britain, c1250–present & The British sector of the Western Front, 1914–18
 *
 * Strict editorial rules:
 *   - Calm, authoritative Oxford/Hodder-grade academic English (zero whimsical/playful copy).
 *   - Nominative exam-board phrasing ("For Edexcel"), independent non-affiliation disclaimer.
 *   - Zero overlap with Colour Revision Guide 118p v6 (8 sampler stems + 80-Q quiz excluded).
 *   - Zero overlap between Worked Models and Unseen Mocks 1–3; zero June 2024–26 repeats on Mocks.
 *   - Zero parentheses inside >= 8m model essay prose; zero banned AI-sheen or clinical jargon.
 *   - All images commercially cleared & registered in scripts/master_rights_database.json.
 */

export const MEDICINE_MOCK_CONFIG = {
  unitId: 'edexcel_medicine',
  paperType: 'p1',
  board: 'edexcel_1hi0',
  boardLabel: 'For Edexcel GCSE (9–1) History',
  specCode: '1HI0/11',
  paperCode: '11',
  paperShort: 'Paper 1',
  slug: 'edexcel-medicine',
  editionId: 'HS-EMP-MED-BW-96P-V1',
  outSubdir: 'edexcel_medicine_mock_bw_96p',
  fileBase: 'HistoryStep-GCSE-Medicine-Exam-Practice-Mock-Workbook-KDP',

  bookTitle: 'Medicine in Britain: Exam Practice & Unseen Mock Workbook',
  shortTitle: 'Medicine in Britain',
  coverSubtitle: 'c1250–present & The British Sector of the Western Front, 1914–18',
  kdpSubtitle: 'For Edexcel GCSE Paper 1 (1HI0/11): 3 Unseen Mocks, Annotated Models & Mark Schemes',
  seriesName: 'HistoryStep GCSE Exam Practice & Unseen Mock Series',
  coverBoardBar: 'For Edexcel GCSE (9–1) History · Paper 1 (1HI0/11)',
  coverYearPill: '2026+ EXAMS',
  coverStrap: 'EXAM PRACTICE & UNSEEN MOCK WORKBOOK',
  coverFootLine: ['3 UNSEEN 2026+ MOCKS', 'GRADE 8–9 MODELS', 'FULL MARK SCHEMES'],
  spineCode: 'EDX · P1 · 11',
  spineTitle: 'MEDICINE IN BRITAIN · EXAM PRACTICE & MOCKS',
  accentNavy: '#112038',
  accentTeal: '#0F766E',
  accentGold: '#D9A441',
  accentCream: '#FAF7F0',

  // Commercially cleared, visually verified front cover plate (distinct from 118p v6 Scutari lithograph)
  coverImage: '/images/edexcel_medicine/kt5/med_kt5_l55_banner_ccs_operating_theatre_l0030464.jpg',
  coverCaption: 'In the Operating Theatre: 34th (1/1 West Lancashire) Casualty Clearing Station, RAMC (c.1915–18)',
  frontCoverCaption: 'Operating Theatre, 34th Casualty Clearing Station, Western Front (c.1915–18)',

  presetIds: ['kdp_book_mock_1', 'kdp_book_mock_2', 'kdp_book_mock_3'],
  mockHubUrl: 'https://historystep.co.uk/?view=mock-exams&unit=edexcel_medicine',
  mockReviewBaseUrl: 'https://historystep.co.uk/?view=mock-review&unit=edexcel_medicine&papers=p1&p1=11',

  retailPriceGbp: '8.99',
  printCostGbp: '2.15',
  netRoyaltyGbp: '3.24',

  backCoverLead:
    'Purpose-built exam practice for <b>Edexcel GCSE Paper 1 (1HI0/11)</b> in one 96-page A4 monochrome workbook — annotated Grade 8–9 vs Developing models, <b>three full unseen 2026+ mock papers</b> with 8-page ruled writing booklets, and complete self-mark schemes.',
  backCoverPillars: [
    ['01', 'Annotated Models', 'Developing vs Grade 8–9 comparisons for every Paper 1 question type, showing exactly where marks are earned or capped.'],
    ['02', '3 Unseen 2026+ Mocks', 'Three complete 52-mark Paper 1 exams with archival Western Front sources, planning sheets, and 8-page ruled writing booklets.'],
    ['03', 'Full Mark Schemes', 'Level descriptors, indicative points, calibrated Grade 8–9 answers, progress tracking, and online Mock Review Studio QRs.'],
  ],
  backCoverDisclaimer:
    'Independent exam practice workbook aligned nominatively to Pearson Edexcel GCSE (9–1) History Paper 1 (Option 11, 2026+); not endorsed by, sponsored by, or affiliated with Pearson Education Ltd.',
  coverTopics: [
    ['c1250–c1500', 'Medieval Medicine'],
    ['c1500–c1700', 'Medical Renaissance'],
    ['c1700–c1900', '18th & 19th Century'],
    ['c1900–present', 'Modern Medicine'],
    ['1914–1918', 'Western Front'],
  ],

  companionGuide: {
    title: 'Medicine in Britain: Visual Revision Guide & Active Recall Book',
    editionLine: '118 Full-Colour Pages · 8.5 × 11 in Paperback · Paired Launch Edition',
    description:
      'Designed as the content-revision partner to this Exam Practice Workbook. Includes 27 full-colour visual topic pages, a 90°-rotated Western Front atlas, 7 visual synthesis guides, 27 facing Active Recall spreads, 80 quick-fire quiz questions with answers, a 5-page fillable timeline organiser, and narrated British Studio audio QRs.',
    nonOverlapNote:
      'Zero repeated question stems, quiz items, or mark schemes across the two books — study content in the Visual Revision Guide, then sit timed papers in this workbook.',
  },

  seriesOthers: [
    { title: 'Superpower Relations & the Cold War, 1941–91', meta: 'Paper 2 · Option P4 · Companion Workbook' },
    { title: 'Weimar & Nazi Germany, 1918–39', meta: 'Paper 3 · Option 31 · Companion Workbook' },
    { title: 'Early Elizabethan England, 1558–88', meta: 'Paper 2 · Option B4 · Companion Workbook' },
    { title: 'Crime & Punishment in Britain, c1000–present', meta: 'Paper 1 · Option 10 · Companion Workbook' },
    { title: 'Conflict in the Middle East, 1945–95', meta: 'Paper 2 · Option P5 · Companion Workbook' },
    { title: 'Medicine Visual Revision Guide (118p Colour)', meta: 'Paper 1 · Option 11 · Paired Colour Edition' },
  ],

  // =========================================================================
  // PART 1: PAPER 1 BLUEPRINT, TRAPS, ARCHIVES, SPaG & STRANDS (pp. 4–8)
  // =========================================================================
  blueprint: {
    duration: '1 hour 20 minutes (80 mins)',
    totalMarks: '52 marks (incl. +4 SPaG on Q5 or Q6 only)',
    weighting: '30% of total GCSE (calculated before SPaG)',
    specNote: 'Aligned nominatively to the Pearson Edexcel 1HI0/11 assessment model (Issue 6, Summer 2026+)',
    sections: [
      {
        label: 'Section A · Historic Environment',
        topic: 'The British sector of the Western Front, 1914–18',
        marks: '16 marks',
        time: '25 mins',
        questions: 'Q1(a) [2] · Q1(b) [2] · Q2(a) [8] · Q2(b) [4]',
      },
      {
        label: 'Section B · Thematic Study',
        topic: 'Medicine in Britain, c1250–present',
        marks: '36 marks (incl. 4 SPaG)',
        time: '55 mins',
        questions: 'Q3 [4] · Q4 [12] · EITHER Q5 OR Q6 [16 + 4 SPaG]',
      },
    ],
    clockBars: [
      { w: '31%', shade: '#112038', txt: 'Sec A · 25m' },
      { w: '30%', shade: '#334155', txt: 'Q3 & Q4 · 24m' },
      { w: '33%', shade: '#475569', txt: 'Q5 OR Q6 · 26m' },
      { w: '6%', shade: '#94A3B8', txt: '5m' },
    ],
    clockRows: [
      ['0–5 min', 'Q1(a) & Q1(b) · 4m', 'Write two concise sentences per feature — one valid point plus one linked Western Front detail.'],
      ['5–19 min', 'Q2(a) Utility · 8m', 'Two separate paragraphs: Source A, then Source B. Content + specific own knowledge + NOP. Zero comparison.'],
      ['19–25 min', 'Q2(b) Follow-Up · 4m', 'Four linked rows: short content quote, enquiry question, one specific real archive, and how it answers row 2.'],
      ['25–31 min', 'Q3 Comparison · 4m', 'One clear similarity or difference backed by exact dated facts from both named periods.'],
      ['31–49 min', 'Q4 Explain Why · 12m', 'Three separate PEEL causation paragraphs linking back to the question stem. No intro or ranking conclusion.'],
      ['49–75 min', 'Q5 OR Q6 Essay · 16m', 'Select one essay only. Criteria-driven intro, three separated aspects across both sides, weighed conclusion.'],
      ['75–80 min', 'SPaG & Script Check · +4m', 'Check capital letters, dates, paragraph breaks, and specialist spellings on Q5/Q6 only.'],
    ],
    aoNote: 'Assessment Objective 4 (modern historian interpretations) is NOT tested on Paper 1. Spend zero time arguing about historians’ bias on Section A sources.',
    questionMatrix: [
      ['Q1(a) & Q1(b)', '2 + 2 = 4m', '5m', 'AO1 (points)', 'Describe one feature of…', 'One valid feature [1m] plus one linked supporting detail [1m] for each separate topic.', 'Do not merge 1(a) and 1(b), or cite Sources A/B.'],
      ['Q2(a)', '8m', '14m', 'AO3 (LoR)', 'How useful are Sources A and B for an enquiry into…?', 'Evaluate Source A and Source B independently: content + own knowledge + NOP affecting utility.', 'Never compare A vs B, list omissions, or write “biased = useless”.'],
      ['Q2(b)', '4m', '6m', 'AO3 (points)', 'How could you follow up Source A/B to find out more about…?', 'Exact quote from content → linked enquiry question → one real named archive → data that answers Q2.', 'Never quote provenance above the box or write generic “RAMC records”.'],
      ['Q3', '4m', '6m', 'AO1/AO2 (LoR)', 'Explain one way in which X was similar / different…', 'State one explicit comparison clearly, then prove it with dated evidence from both named eras.', 'One strong comparison scores 4/4; avoid detailing only one century.'],
      ['Q4', '12m', '18m', 'AO1/AO2 (LoR)', 'Explain why… (normally 100+ years)', 'Three distinct causation paragraphs, each closing with a direct link to the exact question stem.', 'Fewer than 3 aspects caps at 8/12. Ranking causes earns 0 marks.'],
      ['Q5 OR Q6', '16 + 4 SPaG', '26m + 5m check', 'AO1/AO2 (LoR) + SPaG', '‘Statement.’ How far do you agree?', 'Criteria intro + 3 distinct aspects weighing both sides + sustained conclusion matching intro criteria.', 'Pick one essay only. Fewer than 3 aspects caps at 11/16.'],
    ],
    commandWords: [
      ['Describe one feature', 'State one clear characteristic and immediately add one specific supporting detail (date, place, figure, or function).'],
      ['How useful are Sources…', 'Judge evidential value for the exact enquiry by weaving source detail, contextual knowledge, and Nature, Origin, or Purpose (NOP).'],
      ['Follow up Source…', 'Turn one specific source detail into a historical question answered by one identifiable contemporary primary record.'],
      ['Similar / Different', 'Identify what remained alike or changed between two named eras and evidence both periods explicitly.'],
      ['Explain why…', 'Give developed cause-and-effect reasons — never a descriptive timeline of events.'],
      ['How far do you agree?', 'Weigh the named factor against two alternatives using one explicit judgement criterion across the whole essay.'],
    ],
    traps: [
      ['1. Fighting Injuries vs Trench Illnesses', 'On a Q1 fighting-injury prompt, trench foot or trench fever scores 0. Use shrapnel, rifle/machine-gun wounds, head injuries, or poison gas.'],
      ['2. Pre-War Staples Trap', 'Carbolic acid, ether/chloroform, basic amputation, and whale oil score 0 as “new WWI treatments”. Use debridement, Carrel–Dakin, Thomas splint, mobile X-rays, or blood storage.'],
      ['3. Comparing Sources A & B on Q2(a)', 'Zero marks are awarded for comparing the two sources or declaring one “more useful”. Evaluate each source separately on its own merits.'],
      ['4. “Biased = Useless” & Omissions', 'Do not dismiss a source because it omits later events or reflects censorship. Explain how its Nature, Origin, or Purpose shapes the usefulness of what IS inside it.'],
      ['5. Vague “RAMC Records” on Q2(b)', 'Always match one specific archive to the exact enquiry — e.g. CCS admission registers for death rates, or Battalion War Diaries (WO 95) for transport delays.'],
      ['6. Fewer Than 3 Aspects (Q4 & Q5/Q6)', 'Addressing only two distinct aspects caps Q4 at 8/12 and Q5/Q6 at 11/16, even if written fluently. Always plan a third own-knowledge aspect.'],
      ['7. Ranking Causes on Q4 (12 Marks)', 'Q4 assesses causation only. Zero marks exist for a conclusion deciding which cause was “most important”. Save judgement criteria for Q5 or Q6.'],
      ['8. Strand & Century Slippage', 'Do not confuse Cause, Prevention, Treatment, and Care — and double-check dates: 18th century = 1700–1799; 19th century = 1800–1899.'],
    ],
    archivePicker: [
      ['Wound death / survival rates', 'Casualty Clearing Station admission & discharge registers', 'Exact counts admitted, operated on, evacuated, or died per month and wound type.'],
      ['Frontline gas attack casualties', 'Field Ambulance & CCS daily admission books', 'Numbers treated for chlorine, phosgene, or mustard gas during a named battle.'],
      ['Transport & evacuation delays', 'Battalion & RAMC Field Ambulance War Diaries (WO 95)', 'Dated entries recording mud depth, stretcher-carry times, and ambulance bottlenecks.'],
      ['Trench foot / hygiene orders', 'Battalion Routine Standing Orders & daily foot-inspection logs', 'Official instructions on whale oil, dry socks, duckboards, and disciplinary inspections.'],
      ['Lice / trench fever prevalence', 'War Office Sanitary Reports & Divisional medical statistics', 'Hospital admission percentages, delousing station throughput, and sick-parade totals.'],
      ['Mobile X-ray use & surgery', 'CCS operating-theatre logs & radiographer case notebooks', 'Frequency of X-ray plate checks before surgery and recorded shrapnel extractions.'],
      ['Stored blood transfusions', 'Base Hospital & CCS No. 48 blood-transfusion case sheets', 'Donor group records, days blood remained stored, and patient survival outcomes.'],
      ['Nursing & ambulance-train work', 'QAIMNS matron reports & ambulance-train patient manifests', 'Staffing ratios, journey lengths to coastal Base Hospitals, and ward conditions.'],
      ['Sector terrain & hospital siting', 'Official British Army trench maps & Royal Engineers surveys', 'Exact locations of RAPs, ADSs, railheads, canal routes, and chalk quarry tunnels.'],
      ['Public portrayal & morale', 'British national newspapers & official War Office press releases', 'Shows what civilians were told about medical care compared against private records.'],
    ],
    spagTerms: [
      ['anaesthetic', 'antibiotic', 'antiseptic', 'apothecary', 'aseptic'],
      ['barber-surgeon', 'bloodletting', 'carbolic', 'casualty', 'chloroform'],
      ['cholera', 'circulation', 'debridement', 'diagnosis', 'dysentery'],
      ['evacuation', 'Four Humours', 'gangrene', 'genetics', 'inoculation'],
      ['laissez-faire', 'miasma', 'microbe', 'mortality', 'penicillin'],
      ['phlebotomy', 'quarantine', 'respirator', 'sanitation', 'vaccination'],
    ],
    strandGrid: [
      {
        era: 'c1250–c1500 · Medieval',
        causes: 'God’s punishment, astrology, Four Humours (Hippocrates/Galen), miasma.',
        prevention: 'Prayer, penance, fasting, Regimen Sanitatis, carrying herbs, basic town laws.',
        treatment: 'Bloodletting, purging, opposites, herbal remedies, charms, praying to saints.',
        care: 'Family/wise women; physicians, apothecaries, barber-surgeons; 1,100+ monastic hospitals (care not cure).',
      },
      {
        era: 'c1500–c1700 · Renaissance',
        causes: 'Humours declining slowly; Sydenham observation; printing press & Royal Society (1662); still no germ knowledge.',
        prevention: 'Continuity in miasma & prayer; stricter 1665 Great Plague quarantine, searchers & watchmen.',
        treatment: 'Major continuity: bleeding/purging persisted; new herbs (cinchona, tobacco) used humorally; Vesalius (1543) & Harvey (1628) brought few cures.',
        care: 'Monasteries closed (1536); secular charity hospitals & pest houses; women/apothecaries remained main caregivers.',
      },
      {
        era: 'c1700–c1900 · 18th–19th C.',
        causes: 'Spontaneous generation replaced by Pasteur’s Germ Theory (1861) & Koch isolating microbes (1876–83).',
        prevention: 'Jenner smallpox vaccine (1796; compulsory 1853); Snow (1854); Great Stink (1858); compulsory Public Health Act (1875).',
        treatment: 'Anaesthetics (chloroform 1847), antiseptics (Lister 1865), aseptic theatres (1880s+); patent medicines still widespread before 1900.',
        care: 'Nightingale reformed training & pavilion wards (1854–60); specialist hospitals expanded; voluntary/workhouse infirmaries remained uneven.',
      },
      {
        era: 'c1900–present · Modern',
        causes: 'Genetics & DNA (1953; Genome 2003); lifestyle links (smoking 1950); blood tests, X-rays, CT (1971), MRI (1977), scopes.',
        prevention: 'Mass NHS vaccinations (polio, measles); lifestyle campaigns; Clean Air Acts; smoking ban (2007) & plain packs (2016).',
        treatment: 'Magic bullets (Salvarsan 606, Prontosil), penicillin (1928–44), keyhole ops, transplants, radiotherapy, chemotherapy, immunotherapy.',
        care: 'Beveridge Report (1942); free universal NHS (5 July 1948, Bevan); high-tech diagnostic & specialist cancer centres.',
      },
    ],
    factors: [
      'Individuals (Vesalius, Harvey, Jenner, Nightingale, Snow, Pasteur, Koch, Lister, Fleming, Florey & Chain)',
      'Institutions (Catholic Church, Royal Society, Parliament, British government & NHS)',
      'Science & Technology (printing press, microscopes, petri dishes, X-rays, DNA, CT/MRI scanners)',
      'Attitudes in Society (respect for Galen, laissez-faire, fear of anaesthetics, public health demands)',
      'War & Communication (Western Front surgical experiments, WWII penicillin funding, journals)',
    ],
    anchorDates: [
      ['1348', 'Black Death hits England'],
      ['1543', 'Vesalius publishes Fabric'],
      ['1628', 'Harvey circulation proof'],
      ['1662', 'Royal Society charter'],
      ['1665', 'Great Plague of London'],
      ['1796', 'Jenner smallpox vaccine'],
      ['1847', 'Simpson chloroform'],
      ['1854', 'Snow Soho & Nightingale'],
      ['1861', 'Pasteur Germ Theory'],
      ['1865', 'Lister carbolic acid'],
      ['1875', 'Public Health Act'],
      ['1909', 'Salvarsan 606'],
      ['1928', 'Fleming spots penicillin'],
      ['1948', 'NHS launches (5 July)'],
      ['1953', 'DNA structure mapped'],
    ],
  },

  // =========================================================================
  // PART 2: ANNOTATED WORKED MODEL MASTERCLASS (pp. 9–24)
  // ZERO overlap with Mocks 1–3 OR Colour Guide v6 sampler stems!
  // =========================================================================
  workedModels: {
    q1: {
      stemA: 'Describe one feature of the Thomas splint used on the Western Front.',
      stemB: 'Describe one feature of the Casualty Clearing Station (CCS) in the chain of evacuation.',
      devA: 'The Thomas splint was a splint used on soldiers who had broken legs during the war.',
      devAMark: '1 / 2',
      devANote: 'Identifies what it was, but repeats the question stem without adding a specific linked detail such as metal frame, traction, or survival impact.',
      devB: 'Casualty Clearing Stations were medical stations placed behind the trenches where wounded soldiers went.',
      devBMark: '1 / 2',
      devBNote: 'Valid basic feature, yet lacks concrete detail on triage, surgical capability, distance from the front, or proximity to railheads.',
      topA: 'One feature of the Thomas splint was its metal leg frame, which kept fractured thigh bones still during transport and cut deaths from broken femurs from 80% down to under 20%.',
      topAMark: '2 / 2',
      topANote: 'Crisp feature (metal leg frame) plus specific linked Western Front impact (80% to under 20%).',
      topB: 'One feature of a Casualty Clearing Station was its location seven to twelve miles behind the frontline near railway lines, allowing surgeons to perform urgent life-saving operations inside tented or hutted theatres.',
      topBMark: '2 / 2',
      topBNote: 'Specific distance/rail siting [1m] directly linked to forward emergency surgery [1m].',
    },
    q2: {
      stem: 'Study Sources A and B. How useful are Sources A and B for an enquiry into the work of stretcher bearers and the problems of transporting the wounded in the chain of evacuation on the Western Front?',
      followUpStem: 'Study Source A. How could you follow up Source A to find out more about the problems faced by stretcher bearers on the Western Front?',
      sourceAImage: '/images/edexcel_medicine/kt5/med_kt5_l54_s0_passchendaele_bearers_q5935.jpg',
      sourceAAlt: 'Seven stretcher bearers carrying a wounded soldier through deep mud near Boezinge, Passchendaele, August 1917',
      sourceAProv:
        'Source A: A British official photograph taken on 1 August 1917 near Boezinge during the Third Battle of Ypres, also known as Passchendaele. It was taken by official War Office photographer Lieutenant John Warwick Brooke and shows seven stretcher bearers carrying a wounded soldier across waterlogged mud.',
      sourceBProv:
        'Source B: From an exam-style account adapted from British battalion medical officer reports at a Regimental Aid Post on the Western Front, 1916. Here the officer describes conditions immediately behind the frontline trench during an artillery bombardment.',
      sourceBText:
        '“Our Regimental Aid Post sits inside a timbered dugout barely two hundred yards behind the firing line. After heavy shelling begins, wounded men arrive faster than the bearers can move them down the narrow communication trenches. We have no running water and no space for real surgery. My job is rapid first aid only: tie off bleeding wounds with field dressings, inject anti-tetanus serum, give morphine for pain, and send the worst cases back by stretcher once the barrage eases.”',
      devMark: '4 / 8 (Level 2)',
      devParas: [
        {
          label: 'SOURCE A',
          text: 'Source A is useful because it shows seven stretcher bearers carrying a wounded man through very deep mud at Passchendaele in 1917. This proves moving wounded soldiers was hard work and took a long time. However, it is a British official photograph taken by Lieutenant John Warwick Brooke, so it is propaganda and biased. It also does not show motor ambulances, Casualty Clearing Stations, or Base Hospitals, which makes it less useful for the whole chain of evacuation.',
          tag: 'L2 LIMIT: Calls propaganda “biased” without analysing purpose, and penalises Source A for missing later stages.',
        },
        {
          label: 'SOURCE B',
          text: 'Source B is also useful because a medical officer writes about working in a dugout near the front with no running water. He gave morphine and dressings before stretcher bearers moved men back. This is useful because he was actually there. Overall, Source B is more useful than Source A because a written diary gives more medical facts than a photograph.',
          tag: 'L2 LIMIT: Thin own knowledge, generic “was actually there”, and wastes time comparing A vs B for 0 marks.',
        },
      ],
      topMark: '8 / 8 (Level 3)',
      topParas: [
        {
          label: 'SOURCE A',
          text: 'Source A is very useful for showing the severe strain on stretcher bearers crossing the Ypres salient. The August 1917 photograph shows seven mud-soaked bearers wading knee-deep across churned ground to lift one casualty in the open. From my own knowledge, battalions had only sixteen stretcher bearers in four-man squads, so shell-damaged tracks required extra men and turned short carries into six-hour ordeals that raised shock and infection risk. Taken by official War Office photographer John Warwick Brooke under censorship to reassure civilians at home, it avoids graphic injuries yet still exposes real Passchendaele mud. Because it shows extreme wet clay, it reflects the worst Flanders sector rather than drier chalk ground such as Arras.',
          tag: 'L3: Content + exact context (16 bearers, 6-hour carry, Arras contrast) + purposeful NOP (censorship & typicality).',
        },
        {
          label: 'SOURCE B',
          text: 'Source B is equally useful for explaining bottlenecks leaving the Regimental Aid Post. The medical officer describes working two hundred yards behind the frontline in a dugout without running water, giving dressings, anti-tetanus serum, and morphine while waiting for shelling to ease. This matches knowledge that narrow zig-zag communication trenches blocked six-foot stretchers and delayed evacuation toward Advanced Dressing Stations and Casualty Clearing Stations seven to twelve miles back. Written as an operational account from a frontline medical officer rather than home-front publicity, it gives candid practical detail. Covering one sector during a single 1916 bombardment limits its view of quieter spells, yet it accurately records the frontline handover.',
          tag: 'L3: Specific link to stretcher bottlenecks + exact clinical/distance context + evaluated without comparing to Source A.',
        },
      ],
      q2bDev: [
        ['1. Detail in Source A', 'The men carrying a stretcher through thick mud.'],
        ['2. Question I would ask', 'How long did the war last at Passchendaele?'],
        ['3. Type of source', 'RAMC medical records.'],
        ['4. How this helps', 'They would tell me lots of information about soldiers in the war.'],
      ],
      q2bDevMark: '2 / 4',
      q2bDevNote: 'Row 1 passes, but Row 2 drifts off stretcher-bearer problems, Row 3 is too vague (“RAMC records”), and Row 4 fails to link to exact evidence.',
      q2bTop: [
        ['1. Detail in Source A', 'Seven stretcher bearers wading knee-deep across churned mud to lift a single casualty.'],
        ['2. Question I would ask', 'How long did stretcher carries take from aid posts to dressing stations near Boezinge in August 1917?'],
        ['3. Type of source', 'Field Ambulance War Diaries in National Archives series WO 95 from August 1917.'],
        ['4. How this helps', 'Daily diary entries would record exact journey times, squad numbers required per stretcher, and delays caused by flooded tracks.'],
      ],
      q2bTopMark: '4 / 4',
      q2bTopNote: 'All four rows chain tightly: exact visual detail → focused August 1917 enquiry → one real archive → exact data answering Row 2.',
    },
    q3: {
      stem: 'Explain one way in which diagnosis of disease in the Medieval period, c1250–c1500, was different from diagnosis of disease in the period c1900–present.',
      devMark: '2 / 4',
      devText:
        'In the medieval period, doctors diagnosed illness by looking at a patient’s urine in a glass flask and checking star charts because they believed in the Four Humours and astrology. This was very unscientific and often led to wrong treatments like bloodletting.',
      devNote: 'Good medieval detail, but zero dated or specific evidence from c1900–present — capped at Level 1 (2/4).',
      topMark: '4 / 4',
      topText:
        'One clear difference was that medieval diagnosis relied on humoral balance and astrology, whereas modern diagnosis uses scientific laboratory tests and internal scanners. Between c1250 and c1500, physicians inspected urine charts, checked pulse, and consulted zodiac almanacs to decide which of the Four Humours was unbalanced. By contrast, since 1900 British doctors have used blood tests to identify specific microbes, X-rays after 1895, CT scanners introduced in 1971, and MRI scanners from 1977 to diagnose tumours and hidden disease accurately inside the body.',
      topNote: 'Clear difference stated immediately plus specific evidence from both named eras (urine/zodiac vs blood tests, CT 1971, MRI 1977).',
    },
    q4: {
      stem: 'Explain why surgery changed rapidly in the period c1800–c1900.',
      bullets: ['James Simpson’s discovery of chloroform, 1847', 'Joseph Lister’s use of carbolic acid, 1865'],
      devMark: '7 / 12 (Level 3)',
      devParas: [
        'One reason surgery changed between c1800 and c1900 was anaesthetics. Before 1846 operations were agonising and rushed because patients stayed awake throughout amputations. Surgeons such as Robert Liston worked in seconds to cut down shock. In 1847 James Young Simpson discovered chloroform in Edinburgh, which put patients cleanly to sleep so surgeons could work more slowly and carefully. After Queen Victoria used chloroform in 1853, opposition began to fade, though dirty tools still spread infection during the Black Period of surgery.',
        'Another reason was Joseph Lister introducing carbolic acid in 1865. After reading Louis Pasteur’s Germ Theory from 1861, Lister soaked instruments and dressings in carbolic solution and sprayed theatres in Glasgow to kill microbes causing gangrene. Mortality fell sharply on his ward within three years, although several older surgeons resisted adopting the spray because it cracked their skin and stung their eyes.',
        'Overall, I think Joseph Lister was the most important reason surgery changed because stopping wound infection saved far more lives than stopping operative pain.',
      ],
      devNote: 'Capped at max 8/12 (only 2 distinct aspects — omits aseptic surgery). Adds a wasted ranking conclusion worth 0 marks on Q4.',
      topMark: '12 / 12 (Level 4)',
      topParas: [
        'One major reason surgery changed rapidly between c1800 and c1900 was the conquest of operative pain and shock through anaesthetics, especially chloroform in 1847. Before 1846, surgeons such as Robert Liston amputated limbs in under thirty seconds while conscious patients risked fatal shock. After ether proved flammable and irritating to the lungs, Edinburgh professor James Young Simpson discovered smoother chloroform in 1847. When Dr John Snow administered chloroform to Queen Victoria in 1853, religious and safety objections weakened rapidly, allowing slower, more complex operations despite unwashed hands causing an initial rise in sepsis. Therefore, surgery changed rapidly because chloroform removed lethal pain and shock.',
        'A second reason surgery changed rapidly was Joseph Lister’s introduction of carbolic acid antisepsis in 1865. Inspired by Louis Pasteur’s Germ Theory of 1861, Lister recognised that invisible microbes, not bad air, caused hospital gangrene and blood poisoning. At Glasgow Royal Infirmary, he soaked bandages and steel instruments in carbolic acid and introduced a carbolic mist across the operating theatre, cutting ward mortality from 46 per cent to 15 per cent within three years. Therefore, surgery changed rapidly because chemical antisepsis destroyed deadly wound bacteria for the first time.',
        'A third reason was the transition from harsh chemical antiseptics to germ-free aseptic operating theatres by 1900. Because carbolic spray cracked surgeons’ hands and irritated lungs, hospital teams from the late 1880s excluded microbes before operations began by boiling metal instruments in high-temperature steam sterilisers and wearing sterilised rubber gloves, face masks, and fresh white gowns. Therefore, surgery changed rapidly in the nineteenth century because aseptic theatres stopped infection from entering wounds altogether.',
      ],
      topNote: '3 cleanly separated aspects (anaesthetics, antisepsis, own-knowledge asepsis), precise figures, direct wrap-up links, zero wasted conclusion.',
    },
    q5: {
      stem: '‘Louis Pasteur’s Germ Theory of 1861 was the main reason for progress in understanding the causes of disease in the period c1700–c1900.’ How far do you agree?',
      bullets: ['Pasteur’s Germ Theory, 1861', 'Robert Koch’s work on microbes'],
      devMark: '10 / 16 + 2 SPaG (Level 3)',
      devParas: [
        'I partly agree that Pasteur was very important because he proved germs caused decay in 1861. Earlier doctors still believed in miasma or spontaneous generation, which blamed rotting matter for creating disease automatically. Pasteur’s swan-neck flask experiment showed boiled broth stayed clear until airborne dust entered the flask. This overturned old assumptions and gave scientists a clear starting point for investigating disease accurately.',
        'However, Robert Koch was also very important in making these ideas work for human illness during the 1870s and 1880s. Working in Germany, Koch found how to grow pure strains of bacteria on solid agar jelly inside petri dishes and used chemical purple dyes to stain them clearly under microscopes. He identified the specific bacteria causing anthrax in 1876, tuberculosis in 1882, and cholera in 1883, giving doctors direct proof of separate pathogens rather than a single vague theory.',
        'In conclusion, I somewhat agree with both sides. Pasteur began the theory in 1861 and Koch proved which germs caused particular human killers, so both men mattered equally and neither could really be placed above the other.',
      ],
      devNote: 'Hits 2 aspects only (max 11/16 cap), omits British reception/technology & attitudes, uses weak vocabulary, and sits on the fence with no yardstick.',
      topMark: '16 / 16 + 4 SPaG (Level 4)',
      topParas: [
        { tag: 'INTRO + CRITERIA', text: 'I strongly agree that Louis Pasteur’s Germ Theory of 1861 was the main reason understanding of the causes of disease progressed between c1700 and c1900 when judged by overturning false beliefs about where illness came from. Robert Koch turned the theory into practical proof and improved microscopes enabled both men, yet Pasteur provided the essential scientific breakthrough.' },
        { tag: 'ASPECT 1 · AGREE', text: 'On the one hand, Pasteur’s 1861 publication directly disproved spontaneous generation. For centuries doctors clung to the Theory of the Four Humours or miasma, insisting rotting matter created germs automatically. Using swan-neck flasks to keep boiled broth sterile unless exposed to airborne microbes, Pasteur proved living organisms caused decay and fermentation, later linking specific microbes to silkworm disease in 1865. Judged by overturning false explanations, Germ Theory created the conceptual shift upon which every later discovery depended.' },
        { tag: 'ASPECT 2 · ALTERNATIVE', text: 'On the other hand, Robert Koch made Germ Theory genuinely useful for human medicine during the 1870s and 1880s. Working in Germany with agar jelly, petri dishes, and industrial purple dyes, Koch stained and photographed individual bacteria under high-powered lenses. He identified the specific microbes causing anthrax in 1876, tuberculosis in 1882, and cholera in 1883, giving doctors clear proof that each disease had one distinct cause. Nevertheless, Koch himself built directly on Pasteur’s scientific discovery rather than inventing a rival explanation.' },
        { tag: 'ASPECT 3 · ALTERNATIVE', text: 'Finally, advances in technology and British clinical observation prepared the ground for Germ Theory to gain acceptance in Britain. Clearer achromatic lenses developed by Joseph Jackson Lister in 1830 let scientists view microscopic cells sharply, while John Snow’s 1854 Soho cholera map showed water, not bad air, spread outbreaks in London. Even so, Snow lacked laboratory proof of the microbe, and British doctors such as Henry Charlton Bastian still argued for spontaneous generation into the 1870s until Pasteur and Koch settled the debate.' },
        { tag: 'VERDICT', text: 'In conclusion, I agree that Pasteur’s Germ Theory was the main driver of progress in understanding causes between c1700 and c1900. Improved microscopes and Snow’s fieldwork provided vital clues, and Koch proved specific human pathogens, yet Pasteur’s 1861 experiment supplied the decisive breakthrough that replaced miasma and unlocked modern microbiology.' },
      ],
      topNote: 'Criteria-driven intro sustained across all 3 distinct aspects and verdict; exact dates & British context; specialist terms secure 4/4 SPaG.',
    },
  },

  // =========================================================================
  // PART 3 & PART 4: 3 FULL UNSEEN 2026+ PAPER 1 MOCKS (pp. 25–72 + MS 74–91)
  // Stems match data/kdp_book_mock_presets.json WORD-FOR-WORD!
  // =========================================================================
  mocks: [
    {
      mockNum: 1,
      presetId: 'kdp_book_mock_1',
      label: 'Unseen Practice Paper 1 · Mock 1',
      themeTag: 'Gas Attacks · Prevention Across Centuries · Hospitals & Penicillin',
      sourceAImage: '/images/edexcel_medicine/kt5/med_kt5_l53_s4_vickers_ph_gas_helmet_q3995.jpg',
      sourceAAlt: 'Two British Machine Gun Corps soldiers wearing PH anti-gas helmets operating a Vickers machine gun near Ovillers, July 1916',
      sourceAProv:
        'Source A: A British official photograph taken near Ovillers during the Battle of the Somme in July 1916. It was taken by official War Office photographer Lieutenant John Warwick Brooke and shows two British Machine Gun Corps soldiers wearing PH anti-gas helmets while operating a Vickers machine gun.',
      sourceANopHint: 'Look closely at the top-right background — what is the third soldier doing? What does that suggest about the photograph’s purpose and staging?',
      sourceBProv:
        'Source B: From an exam-style account adapted from Royal Army Medical Corps officer reports describing the first German chlorine gas attack at the Second Battle of Ypres on 22 April 1915. Here the officer describes casualties reaching a dressing station.',
      sourceBText:
        '“At 5 p.m. a strange greenish-yellow vapour drifted towards the Allied trenches near Langemarck. Within minutes, soldiers staggered back coughing violently, clutching their throats and tearing open their tunics for air. Men collapsed beside the road in spasms, their faces turning slate-blue as fluid filled their lungs. We had no official anti-gas respirators issued to us. Medical officers ordered men to tie handkerchiefs or flannel soaked in urine or bicarbonate of soda across their mouths and noses to blunt the gas, but dozens suffocated in our dressing stations before dawn.”',
      q1a: 'Describe one feature of base hospitals on the Western Front.',
      q1b: 'Describe one feature of the work of the RAMC and nurses on the Western Front.',
      q2a: 'How useful are Sources A and B for an enquiry into the effects of gas attacks and the methods used to protect soldiers against gas on the Western Front?',
      q2b: 'How could you follow up Source B to find out more about the effects of gas attacks on British soldiers on the Western Front?',
      q2bShortTitle: 'Effects of gas attacks on British soldiers',
      q3: 'Explain one way in which methods of preventing disease in the Medieval period, c1250–c1500, were different from methods of preventing disease in the period c1900–present.',
      q4: 'Explain why there was little change in the treatment of disease in the period c1500–c1700.',
      q4Bullets: ['The Theory of the Four Humours', 'The work of Andreas Vesalius and William Harvey'],
      q5: '‘In the period c1250–c1500, the medieval hospital was the most important place providing care and treatment for the sick in England.’ How far do you agree?',
      q5Bullets: ['Care within the community and at home', 'The physician, apothecary, and barber-surgeon'],
      q6: '‘The development of penicillin was the most significant breakthrough in the treatment of disease in the period c1900–present.’ How far do you agree?',
      q6Bullets: ['Howard Florey and Ernst Chain', 'Magic bullets'],
      markScheme: {
        q1aPoints: ['Large permanent facilities near French coastal ports such as Étaples or Boulogne.', 'Divided into specialist wards (e.g. X-ray, fractures, gas, or facial recovery) linked by ambulance trains.', 'Handled long-term recovery before patients returned to duty or boarded hospital ships to Britain.'],
        q1aModel: 'One feature of base hospitals was their location near French coastal ports such as Étaples, where specialist wards and ambulance-train links allowed long-term recovery before return to Britain.',
        q1bPoints: ['RAMC medical officers, stretcher bearers, and orderlies ran the full chain of evacuation from RAPs to Base Hospitals.', 'Trained nurses (QAIMNS) and volunteer FANY/VAD drivers staffed CCS wards, base hospitals, and motor ambulances.', 'Both men and women worked under heavy casualty surges, e.g. 57,470 British casualties on the first day of the Somme.'],
        q1bModel: 'One feature of the work of the RAMC and nurses was running frontline evacuation together, with male stretcher bearers clearing trenches while QAIMNS nurses and FANY drivers cared for casualties further back.',
        q2bRows: [
          ['1. Detail in Source B', '“dozens suffocated in our dressing stations before dawn.”'],
          ['2. Question I would ask', 'How many British soldiers died from chlorine gas at dressing stations during the Second Battle of Ypres in April 1915?'],
          ['3. Type of source', 'Casualty Clearing Station and Field Ambulance admission registers from April 1915.'],
          ['4. How this helps', 'These registers record the exact numbers admitted for chlorine poisoning and how many died from it during that battle.'],
        ],
        q2aIndicativeA: ['Shows PH flannel anti-gas helmets with glass eyepieces and breathing tubes in July 1916.', 'Own knowledge: PH hoods were soaked in phenate and hexamine; replaced 1915 cotton pads; Small Box Respirator followed later in 1916.', 'NOP: Staged by official War Office photographer Brooke for home-front morale — third unmasked soldier proves no live gas was present.'],
        q2aIndicativeB: ['Describes violent coughing, slate-blue faces, fluid-filled lungs, lack of respirators, and urine/bicarbonate cloths.', 'Own knowledge: 160 tons of chlorine released on 22 April 1915; British troops lacked issued respirators until July 1915; phosgene & mustard followed.', 'NOP: RAMC eyewitness medical account captures immediate April 1915 chaos; limited to early gas attack rather than later defences.'],
        q2aModel: [
          'Source A is very useful for showing British anti-gas protection in July 1916. It clearly displays two Machine Gun Corps soldiers wearing flannel PH anti-gas helmets with round glass eyepieces and breathing tubes while firing a Vickers gun near Ovillers. From my own knowledge, PH hoods were soaked in phenate and hexamine chemicals against chlorine and phosgene, replacing improvised 1915 cotton pads before the Small Box Respirator arrived later in 1916. Taken by official War Office photographer John Warwick Brooke to maintain civilian morale at home, a third soldier stands casually without a mask in the background, proving the photograph was staged away from live gas. It hides combat panic and fogged eyepieces, yet it accurately records genuine frontline protective equipment issued midway through the war.',
          'Source B is equally useful for showing the physical effects of the first chlorine attack and British unpreparedness in April 1915. The officer describes casualties coughing violently, tearing at their throats, turning slate-blue, and suffocating while medics improvised urine- or bicarbonate-soaked cloths. From my own knowledge, Germany released 160 tons of chlorine at Second Ypres on 22 April 1915, and British soldiers had no official respirators until July 1915; later phosgene and blistering mustard gas caused even wider harm. Written by an eyewitness RAMC medical officer at a dressing station rather than for propaganda, it gives candid clinical detail, though it reflects early 1915 emergency conditions rather than later protective respirators.',
        ],
        q3Indicative: ['States one explicit difference in prevention (supernatural/miasma vs scientific vaccines & laws).', 'Medieval (c1250–c1500): prayer, fasting, pilgrimage, flagellation, sweet herbs, local filth clearance.', 'Modern (c1900–present): NHS mass vaccinations (polio, measles), 2007 smoking ban, 2016 plain packaging.'],
        q3Model: 'One clear difference was that medieval prevention relied on religion and miasma beliefs, whereas modern prevention relies on scientific vaccines and government laws. Between c1250 and c1500, people prayed, fasted, went on pilgrimages, and carried sweet-smelling herbs to ward off the Black Death of 1348. In contrast, since 1900 the National Health Service has delivered mass vaccination programmes against diphtheria, polio, and measles, and the government passed the 2007 indoor smoking ban to reduce lung cancer.',
        q4Indicative: ['Aspect 1 — Four Humours continuity: university training still taught Galen, bleeding, purging; new remedies like cinchona bark fitted humoral rules.', 'Aspect 2 — Anatomical breakthroughs lacked cures: Vesalius (1543) & Harvey (1628) corrected anatomy/circulation without curing infections or plague.', 'Aspect 3 — Weak microscopes & no Germ Theory: 1600s lenses could not reveal bacteria; miasma/God beliefs persisted through the 1665 Great Plague.'],
        q4Model: [
          'One key reason there was little change in the treatment of disease between c1500 and c1700 was continuing belief in the Theory of the Four Humours. Although physicians read newly printed books, university training remained centred on Galen’s idea of rebalancing blood, phlegm, yellow bile, and black bile. As a result, doctors kept prescribing bloodletting, purging, and herbal mixes throughout the era. Even when new imports such as cinchona bark or tobacco arrived from the Americas, physicians fitted them into humoral ideas rather than abandoning old methods. Therefore, there was little change in treatment because ancient humoral practice remained firmly established.',
          'A second reason was that the major breakthroughs of Andreas Vesalius and William Harvey brought little immediate change to bedside cures. Vesalius published On the Fabric of the Human Body in 1543, proving Galen had made errors about human anatomy, and Harvey proved in 1628 that blood circulated continuously around the body. Yet knowing how organs looked or how blood flowed did not show doctors how to stop fevers, sepsis, or plague. Consequently, patients during the 1665 Great Plague still received sweating rooms, bleeding, and herbal poultices. Therefore, there was little change in treatment because anatomical discoveries did not produce practical remedies.',
          'A third reason was the absence of scientific proof about the true causes of disease. Microscopes in the seventeenth century were far too weak to reveal bacteria, and Louis Pasteur did not publish Germ Theory until 1861. Without knowing germs existed, physicians and ordinary people continued blaming foul air, God’s punishment, or evil spirits, while conservative doctors resisted dropping familiar remedies that paying patients expected. Therefore, there was little change in treatment between c1500 and c1700 because nobody could identify or target real biological causes of illness.',
        ],
        q5Indicative: ['Agree (hospitals): ~1,100+ monastic/charity houses by 1500; food, warmth, clean linen, prayers, herb gardens; St Bartholomew’s & St Thomas’s.', 'Limit of hospitals: care not cure; infectious/pregnant patients often refused entry; tiny share of total sick population.', 'Alternative 1 (home/community): wives, mothers, wise women gave nursing, herbal potions, poultices for free to the vast majority.', 'Alternative 2 (fee-paid healers): physicians (<100 in England, rich only), apothecaries (mixed drugs), barber-surgeons (bleeding, teeth, amputations).'],
        q5Model: [
          'I disagree that the medieval hospital was the most important place providing care and treatment for the sick in England between c1250 and c1500 when judged by the number of ordinary people actually treated. Hospitals offered steady shelter and nursing, yet home care reached far more families and trained healers handled surgical and drug treatments outside hospital walls.',
          'On the one hand, medieval hospitals grew steadily, with over one thousand one hundred institutions operating by 1500, mostly funded by the Church and wealthy patrons. Foundations such as St Bartholomew’s in London provided warm beds, regular meals, clean sheets, and spiritual comfort so the sick could recover naturally. Even so, judged by how many people received practical treatment, hospitals were limited: most prioritised care not cure, barred pregnant women, the mentally ill, and sufferers of infectious disease, and served mainly travellers, pilgrims, and the elderly poor.',
          'On the other hand, care within the community and at home remained the primary lifeline for almost every English family. Mothers, wives, and local wise women nursed relatives directly beside the hearth using cheap herbal remedies, broths, honey, and plantain poultices passed down orally or recorded in household recipes. Because ordinary peasants could not afford university-trained doctors or travel far to monastic towns, home care treated far greater numbers of everyday fevers, cuts, and childbirths than hospitals ever reached.',
          'Finally, specialist medical providers operated mainly in towns, marketplaces, and private homes rather than hospital wards. Fewer than one hundred university-trained physicians practised in England, advising wealthy nobles using urine charts and zodiac tables, while apothecaries sold compounded remedies and barber-surgeons pulled teeth, let blood, set bones, and cut superficial growths. For anyone seeking active physical treatment instead of rest and prayer, these three paid practitioners mattered far more than monastic dormitories.',
          'In conclusion, I disagree that the medieval hospital was the most important provider of care and treatment between c1250 and c1500. Hospitals offered valuable shelter and pious nursing for a narrow group, yet everyday care at home sustained the vast majority of the population while apothecaries and barber-surgeons supplied most hands-on treatments.',
        ],
        q6Indicative: ['Agree (penicillin): Fleming 1928; Florey, Chain & Heatley 1939–41; US deep-tank funding ($80m), 2.3m doses for D-Day June 1944; inspired later antibiotics.', 'Alternative 1 (magic bullets): Paul Ehrlich Salvarsan 606 (1909, syphilis); Gerhard Domagk Prontosil (1932, blood poisoning) — proved chemical targeting first, but narrower/toxic.', 'Alternative 2 (NHS & high-tech care): NHS launched 5 July 1948 (Bevan); free access; radiotherapy, chemotherapy, keyhole ops, organ transplants — yet all rely on antibiotics to curb infection.'],
        q6Model: [
          'I strongly agree that the development of penicillin was the most significant breakthrough in treating disease between c1900 and the present when judged by delivering safe, mass-produced cures for previously lethal bacterial infections. Earlier magic bullets pioneered chemical drugs and the National Health Service transformed access and hospital surgery, yet penicillin saved millions directly and underpinned modern operative medicine.',
          'Firstly, penicillin became the world’s first safe, mass-produced antibiotic. Although Alexander Fleming observed mould killing bacteria in September 1928, he lacked funding and chemistry expertise to purify a usable drug. In 1939 Howard Florey and Ernst Chain at Oxford extracted pure penicillin with Norman Heatley, testing it on mice and policeman Albert Alexander in 1941. Crucial United States government wartime backing financed deep-tank factory brewing, yielding over two million doses in time for D-Day in June 1944. By curing septic wounds, pneumonia, and meningitis safely, penicillin transformed survival rates worldwide.',
          'On the other hand, chemical magic bullets proved earlier that targeted drugs could destroy microbes inside the human body. In 1909 Paul Ehrlich tested six hundred and six arsenic compounds to produce Salvarsan 606 against syphilis, and in 1932 Gerhard Domagk developed Prontosil against blood poisoning. Those breakthroughs established the principle of selective chemotherapy before penicillin entered wards. Measured by safety and breadth of impact, however, early magic bullets remained far narrower: Salvarsan 606 carried toxic side effects, and Prontosil acted only on limited bacterial strains.',
          'Finally, the launch of the National Health Service in July 1948 and modern high-tech hospital treatments dramatically widened what doctors could cure. Under Aneurin Bevan, free universal access removed fees for operations and prescriptions, while radiotherapy, chemotherapy, keyhole surgery, organ transplants, and targeted cancer drugs tackled chronic and non-infectious killers. Even so, major hospital surgery and transplants depended heavily on penicillin and later antibiotics to prevent deadly post-operative sepsis, confirming penicillin’s foundational role.',
          'In conclusion, I agree that penicillin was the most significant treatment breakthrough since 1900. Magic bullets launched chemical targeting and the National Health Service delivered free high-tech care, yet penicillin created the antibiotic revolution that cured routine killers directly and made modern hospital medicine safe.',
        ],
        targetPages: {
          q1: 'Visual Revision Guide KT 5.4 · pp. 36–37',
          q2: 'Visual Revision Guide KT 5.3 · p. 35',
          q3: 'Visual Revision Guide KT 1.5 & 4.5 · pp. 14, 30',
          q4: 'Visual Revision Guide KT 2.1–2.5 · pp. 16–20',
          q5: 'Visual Revision Guide KT 1.3–1.4 · pp. 8–9',
          q6: 'Visual Revision Guide KT 4.3–4.4 · pp. 27–29',
        },
      },
    },

    {
      mockNum: 2,
      presetId: 'kdp_book_mock_2',
      label: 'Unseen Practice Paper 1 · Mock 2',
      themeTag: 'Wounds & Infection · Hospitals & DNA · Lung Cancer & Harvey',
      sourceAImage: '/images/med_stage_carrel_dakin_tubes.jpg',
      sourceAAlt: 'Carrel-Dakin wound irrigation ampoule and four-branch rubber distributor tubes from a 1917 medical treatise',
      sourceAProv:
        'Source A: Anatomical apparatus diagrams from The Treatment of Infected Wounds, a published medical treatise by Dr Alexis Carrel and Georges Dehelly, 1917. Figures 28 and 29 show a glass reservoir ampoule, drop-counter, and four-branch rubber distributor tubes used to flush deep wounds.',
      sourceANopHint: 'Who wrote this treatise, and who was it published for in 1917? Notice what the clean line diagram clarifies — and what real battlefield chaos it omits.',
      sourceBProv:
        'Source B: From an exam-style surgical report adapted from 1916 Royal Army Medical Corps findings on wound excision and chemical irrigation at Casualty Clearing Stations in France.',
      sourceBText:
        '“Standard carbolic acid dressings repeatedly fail inside jagged shell wounds because harsh antiseptic burns healthy tissue while soil bacteria survive deep inside crushed muscle. Every shrapnel wound must first be opened wide and trimmed of dead flesh and mud-caked cloth within twelve hours. Once excised, slender rubber tubes are laid to the bottom of the wound so a mild sodium hypochlorite solution can be flushed every two hours until microscope swabs show the tissue is free of infection and ready to stitch closed.”',
      q1a: 'Describe one feature of the increased numbers of head injuries on the Western Front.',
      q1b: 'Describe one feature of the dressing station in the chain of evacuation on the Western Front.',
      q2a: 'How useful are Sources A and B for an enquiry into new techniques in the treatment of wounds and infection on the Western Front?',
      q2b: 'How could you follow up Source B to find out more about new techniques in the treatment of wound infection on the Western Front?',
      q2bShortTitle: 'New techniques in treating wound infection',
      q3: 'Explain one way in which care in hospitals in the medieval period, c1250–c1500, was different from care in hospitals in the period c1700–c1900.',
      q4: 'Explain why there was rapid progress in understanding the causes of disease and illness in the period c1900–present.',
      q4Bullets: ['The discovery of DNA and genetic factors', 'Lifestyle factors'],
      q5: '‘Improvements in science and technology in diagnosis and treatment have been more important than government action in the fight against lung cancer in the twenty-first century.’ How far do you agree?',
      q5Bullets: ['Diagnosis using scans and cameras', 'Smoking bans and lifestyle campaigns'],
      q6: '‘The discovery of the circulation of the blood by William Harvey was the most significant medical breakthrough in the period c1500–c1700.’ How far do you agree?',
      q6Bullets: ['William Harvey’s work in 1628', 'Andreas Vesalius’s work on anatomy'],
      markScheme: {
        q1aPoints: ['Heavy shelling caused rising shrapnel head wounds; early war soft cloth caps gave zero splinter protection.', 'Led to issue of the Mark I Brodie steel helmet in 1915–16, sharply cutting fatal skull wounds.', 'Severe cases prompted Harvey Cushing’s specialist brain surgery at CCS No. 46 (magnets, local painkiller).'],
        q1aModel: 'One feature of the increased numbers of head injuries was that cloth caps offered no protection against falling shrapnel, prompting the British Army to issue Brodie steel helmets from late 1915.',
        q1bPoints: ['Advanced and Main Dressing Stations sat about half a mile to two miles behind the frontline trench.', 'Tented or dug-in buildings staffed by Field Ambulance medical officers and RAMC orderlies.', 'Changed bandages, applied splints, gave tetanus shots, and sorted casualties for motor ambulance rides to a CCS.'],
        q1bModel: 'One feature of the dressing station was its position up to two miles behind the frontline, where Field Ambulance teams stabilised shock, re-bandaged wounds, and sorted casualties for transport to a CCS.',
        q2bRows: [
          ['1. Detail in Source B', '“trimmed of dead flesh and mud-caked cloth within twelve hours.”'],
          ['2. Question I would ask', 'How often did surgeons at Casualty Clearing Stations successfully perform wound excision within twelve hours in 1916?'],
          ['3. Type of source', 'Casualty Clearing Station operating-theatre logbooks and surgical case sheets from 1916.'],
          ['4. How this helps', 'Logbooks record admission times, excision procedures, and rates of gas gangrene or sepsis after surgery.'],
        ],
        q2aIndicativeA: ['Shows glass reservoir, drop-counter, pinchcock, and 4-branch rubber tubes for continuous/intermittent wound washing.', 'Own knowledge: Carrel–Dakin method used mild sodium hypochlorite (bleach) to kill soil bacteria driving gas gangrene where carbolic failed.', 'NOP: Published 1917 surgical textbook by Carrel & Dehelly to instruct military doctors accurately; technical diagram leaves out pain, shortages & mud.'],
        q2aIndicativeB: ['Details failure of carbolic acid, urgent 12-hour excision of dead muscle/cloth, two-hourly hypochlorite flushing, and swab testing.', 'Own knowledge: Debridement + Carrel–Dakin + delayed primary closure slashed amputation and sepsis deaths compared with 1914.', 'NOP: Practical 1916 CCS surgical findings directly describe frontline treatment protocol; reflects equipped CCS teams rather than chaotic RAPs or peak Somme surges.'],
        q2aModel: [
          'Source A is very useful for showing the exact design of new wound-irrigation equipment introduced during the First World War. The 1917 textbook diagrams depict a glass reservoir ampoule, regulating drop-counter, and four-branch rubber distributor tubes feeding liquid into deep wounds simultaneously. From my own knowledge, the Carrel–Dakin method dripped mild sodium hypochlorite solution to flush out gas gangrene bacteria brought in by heavily manured Flanders soil, replacing pre-war carbolic acid which struggled inside torn tissue. Created by pioneers Alexis Carrel and Georges Dehelly to train military surgeons across Allied armies, the clear diagrams accurately convey mechanical operation, though as an instructional manual illustration it shows ideal clean apparatus rather than crowded tents or time pressure.',
          'Source B is equally useful for explaining why new surgical steps replaced traditional antiseptics inside Casualty Clearing Stations. It specifies cutting away dead muscle and mud-caked cloth within twelve hours, laying rubber tubes inside the wound, flushing every two hours, and testing swabs before stitching closed. From my own knowledge, pairing wound debridement with Carrel–Dakin irrigation and delayed stitching sharply lowered sepsis and amputation rates compared with 1914, when primary closure trapped bacteria inside deep shell wounds. Written as a practical 1916 surgical report guiding theatre teams rather than public propaganda, it supplies reliable clinical detail, although such careful swab testing worked best during steadier periods rather than overwhelming offensives like the opening day of the Somme.',
        ],
        q3Indicative: ['States one clear difference (religious “care not cure” vs reformed medical treatment & sanitation).', 'Medieval (c1250–c1500): monastic/Church run, 1,100+ houses, prayers, barred infectious/mental cases.', 'c1700–c1900: Nightingale pavilion wards, trained nurses, cleanliness, ventilation, anaesthetics & antiseptics, specialist hospitals.'],
        q3Model: 'One clear difference was that medieval hospitals offered religious care rather than active medical cures, whereas nineteenth-century hospitals increasingly provided clean, professional medical treatment. Between c1250 and c1500, monastic hospitals run by monks and nuns offered rest, food, and prayer but rarely employed physicians and turned away infectious patients. By contrast, after Florence Nightingale’s reforms following 1854, British hospitals adopted airy pavilion wards, trained nurses, strict hygiene, and by the 1880s antiseptic and aseptic surgery to cure patients.',
        q4Indicative: ['Aspect 1 — Genetics & DNA: Crick, Watson, Wilkins & Rosalind Franklin (Photo 51, 1953); Human Genome Project (2003); hereditary conditions (cystic fibrosis, haemophilia).', 'Aspect 2 — Lifestyle factors: Doll & Hill smoking–lung cancer link (1950); research linking diet, alcohol, exercise & heart disease.', 'Aspect 3 — Diagnostic technology & science: blood tests, biopsies, X-rays, fibre-optic endoscopes, CT scanners (1971), MRI (1977), ECG monitors.'],
        q4Model: [
          'One major reason understanding of the causes of disease progressed rapidly in the period c1900 to the present was the discovery of DNA and genetic causes of illness. Before 1900 doctors knew some illnesses ran in families without knowing why. In 1953 Francis Crick, James Watson, and Maurice Wilkins used Rosalind Franklin’s X-ray diffraction image to map the double-helix structure of DNA, and by 2003 the Human Genome Project decoded human genes completely. Scientists could then pinpoint inherited conditions such as cystic fibrosis and haemophilia directly. Therefore, understanding of causes progressed rapidly because genetics revealed internal biological triggers beyond microbes.',
          'A second reason was growing scientific proof of lifestyle factors affecting health. As infectious killers declined with vaccines and antibiotics, doctors investigated rising chronic illnesses such as lung cancer and heart disease. In 1950 Sir Richard Doll and Austin Bradford Hill proved statistically that tobacco smoking caused lung cancer, while later studies linked high-fat diets, heavy drinking, and lack of exercise to heart attacks and diabetes. Therefore, understanding of causes progressed rapidly because epidemiology showed how everyday personal habits directly harmed the body.',
          'A third reason was the rapid expansion of diagnostic technology in British hospitals. Automated blood tests allowed laboratories to identify specific bacteria, cholesterol levels, and genetic markers quickly, while flexible fibre-optic endoscopes, CT scanners invented in 1971, and MRI scanners from 1977 revealed soft-tissue tumours and blocked arteries without exploratory surgery. Together with ECG heart monitors, these tools let doctors verify exact causes far earlier than nineteenth-century physicians could. Therefore, understanding of causes progressed rapidly since 1900 because high-tech tools allowed doctors to see inside the living body accurately.',
        ],
        q5Indicative: ['Agree (science & technology): CT/PET scans, bronchoscopy, radiotherapy, chemotherapy, targeted immunotherapy, robotic/keyhole lung surgery.', 'Limit: spongy lungs hold few pain nerves so diagnosis often arrives late; survival still depends on early detection.', 'Alternative (government action): 1965 TV ad ban; 2007 public smoking ban; 2016 plain packaging; NHS Stop Smoking & tobacco duties; targeted CT lung screening pilots.'],
        q5Model: [
          'I disagree that science and technology in diagnosis and treatment have been more important than government action in the fight against lung cancer in the twenty-first century when judged by preventing deaths across the whole population. Modern scanners and therapies save individual patients, yet prevention through tobacco law removes the primary cause before tumours ever form.',
          'On the one hand, science and technology transformed how doctors detect and treat lung cancer once suspected. High-resolution CT scans, PET imaging, and flexible bronchoscopes locate tiny tumours and collect biopsies accurately, replacing blunt exploratory operations. Patients diagnosed early now receive targeted keyhole surgery, precision radiotherapy, chemotherapy, or immunotherapy drugs tailored to the genetic profile of their tumour. These breakthroughs improved survival for treated patients, yet spongy lung tissue holds few pain nerves, meaning many cancers are still found only at late stages when even advanced technology struggles to cure.',
          'On the other hand, twenty-first-century government action directly cut smoking rates and therefore prevented lung cancer on a national scale. Following decades of tobacco taxation and the 1965 television advertising ban, Parliament introduced the 2007 indoor smoking ban across workplaces and pubs, banned shop displays, raised minimum purchase ages to eighteen, and enforced plain standardised packaging in 2016. Alongside graphic health warnings and free NHS Stop Smoking services, these laws drastically lowered exposure to second-hand smoke and reduced youth uptake far more broadly than hospital care alone.',
          'Finally, government policy also funded the technology and public screening needed to catch lung cancer earlier. The Department of Health and the National Health Service backed public awareness campaigns such as Be Clear on Cancer urging persistent-cough checks, and invested in mobile CT lung-health scanning trucks for older ex-smokers in high-risk areas. Without public funding and law, high-tech scans and immunotherapy could never have reached millions equally.',
          'In conclusion, I disagree that science and technology outweighed government action in the twenty-first-century fight against lung cancer. Modern imaging and targeted drugs improve outcomes for diagnosed patients, yet nationwide smoking laws, warnings, and publicly funded screening prevented far more cases and turned medical breakthroughs into everyday public protection.',
        ],
        q6Indicative: ['Agree (Harvey): De Motu Cordis (1628); one-way vein valves, cold-blooded reptile heart experiments, blood volume maths disproved Galen’s liver-burning theory.', 'Limit of Harvey: could not see capillaries (Malpighi 1661) and brought few immediate cures — bleeding still persisted in 1665.', 'Alternative 1 (Vesalius): On the Fabric of the Human Body (1543); corrected 300+ Galenic animal errors (jawbone, sternum, septum), encouraged human dissection.', 'Alternative 2 (Sydenham & Royal Society): bedside observation/species of disease (1676), printing press & Philosophical Transactions (1665) spread ideas faster.'],
        q6Model: [
          'I agree that William Harvey’s discovery of the circulation of the blood in 1628 was the most significant medical breakthrough between c1500 and c1700 when judged by proving how a living human body actually worked through repeatable experiment. Vesalius exposed Galen’s static mistakes and the Royal Society spread new ideas, yet Harvey supplied the dynamic experimental proof that dismantled ancient physiology.',
          'Firstly, Harvey proved the heart acted as a mechanical pump driving one continuous circulation of blood. Teaching at the Royal College of Physicians and serving King Charles I, he dissected slow-beating cold-blooded reptiles, measured blood pumped per hour to disprove Galen’s claim that the liver made fresh blood endlessly, and pressed arm veins to reveal one-way valves in De Motu Cordis in 1628. Although microscopes were too weak to reveal capillaries until Marcello Malpighi saw them in 1661 and bleeding persisted for decades, Harvey replaced book-bound guesswork with repeatable physical proof.',
          'On the other hand, Andreas Vesalius laid the essential foundation eighty-five years earlier. Performing direct human dissections at Padua rather than relying on barber-surgeons, Vesalius published On the Fabric of the Human Body in 1543, proving Galen had dissected apes and pigs instead of humans by correcting mistakes on the jawbone, breastbone, and heart septum. His accurate woodcuts transformed anatomical training across Europe, yet Vesalius mapped static structure without demonstrating how organs functioned together in living circulation.',
          'Finally, Thomas Sydenham and new institutions such as the Royal Society changed how ideas were tested and shared. Sydenham urged physicians to observe real patients closely at the bedside and classify distinct illnesses such as measles and scarlet fever rather than trusting ancient books, while the Royal Society, chartered in 1662, published peer-reviewed experiments in Philosophical Transactions. Even so, both Sydenham and the Royal Society depended on pioneering experimental evidence like Harvey’s to win European debate.',
          'In conclusion, I agree that Harvey’s 1628 circulation proof was the most significant breakthrough of the English Medical Renaissance. Vesalius exposed Galen’s static errors and the Royal Society accelerated scientific communication, yet Harvey established living experimental physiology as the benchmark for all future medical discovery.',
        ],
        targetPages: {
          q1: 'Visual Revision Guide KT 5.3–5.4 · pp. 35–36',
          q2: 'Visual Revision Guide KT 5.5 · pp. 38–39',
          q3: 'Visual Revision Guide KT 1.4 & 3.3 · pp. 9, 22',
          q4: 'Visual Revision Guide KT 4.1–4.2 · pp. 25–26',
          q5: 'Visual Revision Guide KT 4.5 · pp. 30–31',
          q6: 'Visual Revision Guide KT 2.2–2.4 · pp. 17–19',
        },
      },
    },

    {
      mockNum: 3,
      presetId: 'kdp_book_mock_3',
      label: 'Unseen Practice Paper 1 · Mock 3',
      themeTag: 'Mobile X-Rays · Cholera vs Black Death · NHS & Great Plague',
      sourceAImage: '/images/edexcel_medicine/kt5/med_kt5_l55_s3_voiture_radiologique_exterior_1914.jpg',
      sourceAAlt: 'French military mobile X-ray van marked Radiologie with a Red Cross symbol, November 1914',
      sourceAProv:
        'Source A: A French press photograph taken by Agence Rol in November 1914. It shows an early Allied mobile field radiography van, nicknamed a “Petite Curie”, belonging to the French Service de Santé, marked with a Red Cross and “RADIOLOGIE” with stretcher poles strapped to its roof.',
      sourceANopHint: 'Check the nationality and date carefully — French army, November 1914. How does that help compare with the British sector’s fleet of six mobile X-ray vans?',
      sourceBProv:
        'Source B: From an exam-style memoir extract adapted from British Casualty Clearing Station accounts near Poperinghe in 1917, describing surgical work during heavy Ypres fighting.',
      sourceBText:
        '“During peak fighting our four-table operating hut ran day and night without pause. Before the mobile X-ray van parked beside our siding, surgeons had to probe blindly inside torn muscles with metal forceps to hunt for deep shrapnel, risking fatal infection and tearing arteries. Now our radiographer develops a glass plate within twenty minutes, letting us locate every jagged splinter before cutting. The worst drawback is that the fragile glass plates snap easily on rutted roads and the van’s dynamo overheats after too many consecutive exposures.”',
      q1a: 'Describe one feature of the organisation of the trench system on the Western Front.',
      q1b: 'Describe one feature of the nature of wounds from rifles and explosives on the Western Front.',
      q2a: 'How useful are Sources A and B for an enquiry into the use of mobile x-ray units on the Western Front?',
      q2b: 'How could you follow up Source B to find out more about the use of mobile x-ray units in treating wounded soldiers on the Western Front?',
      q2bShortTitle: 'Use of mobile x-ray units in treating wounded soldiers',
      q3: 'Explain one way in which responses to cholera in London (1854) were different from responses to the Black Death (1348–49).',
      q4: 'Explain why there was rapid change in the prevention of disease in the period c1700–c1900.',
      q4Bullets: ['Edward Jenner’s smallpox vaccination, 1796', 'The Public Health Act of 1875'],
      q5: '‘The creation of the National Health Service (NHS) in 1948 was the most significant improvement in medical care and treatment in the period c1900–present.’ How far do you agree?',
      q5Bullets: ['Improved access to care', 'High-tech medical and surgical treatment in hospitals'],
      q6: '‘Supernatural and religious beliefs were the main reason why attempts to treat and prevent the Great Plague in London (1665) failed.’ How far do you agree?',
      q6Bullets: ['Fasting and prayer', 'Quarantine and shutting up infected houses'],
      markScheme: {
        q1aPoints: ['Built in three parallel lines — frontline fire trench, support trench, and reserve trench — linked by communication trenches.', 'Zig-zag layout limited shell-blast spread and enemy line of fire, though sharp corners blocked six-foot stretchers.', 'Included fire-steps, sandbagged parapets, duckboards, and deep dugouts offering partial shelter from shelling.'],
        q1aModel: 'One feature of the trench system was its zig-zag design linking frontline, support, and reserve trenches via communication trenches, which reduced blast damage yet hindered rapid carrying of six-foot stretchers.',
        q1bPoints: ['Artillery shells and shrapnel caused roughly 58% of wounds, tearing jagged holes and driving uniform cloth and manure-soaked mud deep inside.', 'High-velocity rifle and machine-gun bullets shattered bone and created larger exit wounds.', 'Blast injuries, buried casualties, and rising wound infection posed far greater risks than pre-war clean cuts.'],
        q1bModel: 'One feature of rifle and explosive wounds was jagged shrapnel tearing deep muscle while driving mud-caked uniform cloth inside the body, causing severe blood loss and rapid gas gangrene infection.',
        q2bRows: [
          ['1. Detail in Source B', '“fragile glass plates snap easily on rutted roads and the van’s dynamo overheats.”'],
          ['2. Question I would ask', 'How frequently did equipment breakdowns stop mobile X-ray vans from operating at Casualty Clearing Stations in 1917?'],
          ['3. Type of source', 'RAMC Casualty Clearing Station radiography logs and vehicle maintenance records from 1917.'],
          ['4. How this helps', 'These logs show daily numbers of X-ray plates successfully exposed alongside downtime caused by cracked plates or generator faults.'],
        ],
        q2aIndicativeA: ['Shows motorised radiography van marked “RADIOLOGIE”, wooden-spoked wheels, enclosed darkroom body, and roof-mounted stretcher.', 'Own knowledge: British sector deployed only 6 mobile X-ray vans (expanding slowly), supplementing fixed base units; engine drove X-ray dynamo.', 'NOP: French press photo (Agence Rol, Nov 1914) proves early Allied mobility, yet depicts French Service de Santé unit rather than British RAMC deployment.'],
        q2aIndicativeB: ['Highlights shift from blind probing to 20-min plate imaging, plus fragile glass plates and overheating dynamos.', 'Own knowledge: Locating deep shrapnel before incision saved time and reduced fatal sepsis; glass plates lacked modern film durability.', 'NOP: Practical 1917 CCS surgeon perspective gives candid strengths AND technical drawbacks; reflects busy Ypres fighting rather than quiet reserve sectors.'],
        q2aModel: [
          'Source A is very useful for showing the physical build and mobility of early Allied X-ray vans on the Western Front. The November 1914 photograph reveals a motor vehicle with an enclosed darkroom body marked with a Red Cross and the word Radiologie, wooden-spoked wheels, and stretcher poles strapped to the roof. From my own knowledge, the van’s petrol engine powered a dynamo running Wilhelm Röntgen’s X-ray tube close behind the lines; Britain later operated only six mobile vans across the British sector, far fewer than France, so most imaging still occurred at fixed base hospitals. Taken by the French press agency Agence Rol early in the war, it highlights innovation clearly for public readers, though as a French Service de Santé vehicle photographed away from battle it does not show British RAMC shortages or muddy road failures.',
          'Source B is equally useful for explaining both the surgical value and practical limits of mobile X-ray units in 1917. The surgeon recalls moving away from blind probing with forceps to locating hidden shrapnel on a developed plate within twenty minutes, while warning that fragile glass plates snapped on rough roads and the dynamo overheated. From my own knowledge, cutting straight to metal splinters reduced operating time, internal bleeding, and deadly infection, though slow exposure times and limited vans meant not every wounded soldier received a scan. Written from an eyewitness British Casualty Clearing Station viewpoint rather than official publicity, it balances success with honest mechanical flaws during intense Ypres offensives.',
        ],
        q3Indicative: ['States one clear difference (evidence-based investigation vs religious/miasma reactions).', '1854 London cholera: John Snow mapped Broad Street pump deaths, linked water companies, removed handle on 8 Sept 1854.', '1348–49 Black Death: prayer, fasting, flagellation, burning sweet herbs, shutting travellers out without understanding water/flea causes.'],
        q3Model: 'One clear difference was that responses to cholera in London in 1854 increasingly used scientific evidence, whereas responses to the Black Death in 1348 relied on religion and miasma. In 1854 Dr John Snow mapped local Soho deaths around the Broad Street pump, noted brewery workers avoided illness, and convinced vestrymen to remove the pump handle on 8 September. By contrast, during the 1348 Black Death English people fasted, prayed, carried sweet herbs, and joined processions because they blamed God or foul air.',
        q4Indicative: ['Aspect 1 — Jenner & vaccination (1796–1871): cowpox safely replaced risky inoculation; Parliament made it free (1840), compulsory (1853), enforced fines (1871).', 'Aspect 2 — Germ Theory vaccines (1861–85): Pasteur’s chicken cholera, anthrax & rabies vaccines turned prevention into repeatable lab science; Koch isolated killer microbes.', 'Aspect 3 — Government public health law: 1858 Great Stink, Bazalgette London sewers, 1867 Reform Act, compulsory 1875 Public Health Act ending laissez-faire.'],
        q4Model: [
          'One major reason there was rapid change in the prevention of disease between c1700 and c1900 was Edward Jenner’s development of smallpox vaccination in 1796. Earlier eighteenth-century inoculation used live smallpox pus and often triggered fatal outbreaks. Observing that milkmaids with harmless cowpox escaped smallpox, Jenner vaccinated James Phipps cleanly in 1796. Although anti-vaccination leagues opposed it initially, Parliament made infant vaccination free in 1840, compulsory in 1853, and enforced fines from 1871, driving sharp falls in smallpox deaths. Therefore, there was rapid change in prevention because vaccination offered safe state-backed immunity against a major killer.',
          'A second reason was Louis Pasteur’s Germ Theory of 1861, which transformed prevention into repeatable laboratory science. Once microbes were proved to cause infectious disease rather than bad air or spontaneous generation, scientists could design targeted vaccines deliberately instead of relying on chance observations. Pasteur developed vaccines against chicken cholera, anthrax, and rabies during the late 1870s and 1880s, while Robert Koch isolated anthrax, tuberculosis, and cholera bacteria. Therefore, there was rapid change in prevention because germ science unlocked systematic protection against multiple deadly diseases.',
          'A third reason was the collapse of laissez-faire through compulsory government public health reform. Following the 1858 Great Stink, Joseph Bazalgette constructed London’s vast sewer network, and the 1867 Reform Act gave urban working-class men the vote, forcing politicians to address slum conditions. Disraeli’s compulsory 1875 Public Health Act forced every council in England and Wales to provide clean piped water, sewers, street lighting, food checks, and Medical Officers of Health, sharply cutting cholera, typhoid, and typhus. Therefore, there was rapid change in prevention between c1700 and c1900 because binding national law delivered clean living conditions to millions daily.',
        ],
        q5Indicative: ['Agree (NHS 1948): Beveridge Report (1942), Aneurin Bevan 5 July 1948; ended fee barriers (free GPs, hospitals, maternity, prescriptions); universal care for rich and poor.', 'Alternative 1 (high-tech hospital care): keyhole/robotic surgery, organ transplants, dialysis, chemotherapy, radiotherapy, CT/MRI diagnostics.', 'Alternative 2 (antibiotics & mass prevention): penicillin (1940s), polio/measles vaccinations & lifestyle laws prevented illness before hospitalisation.'],
        q5Model: [
          'I strongly agree that the creation of the National Health Service in 1948 was the most significant improvement in medical care and treatment between c1900 and the present when judged by delivering equal, lifelong access to effective treatment for the entire population. High-tech hospital machines and antibiotics provided powerful cures, yet without the National Health Service millions of working-class families could not afford them.',
          'Firstly, launching the National Health Service on 5 July 1948 removed financial fear from British healthcare. Following the 1942 Beveridge Report identifying Disease as one of five social evils, Health Minister Aneurin Bevan nationalised hospitals and introduced universal services funded through taxation. Before 1948, the 1911 National Insurance Act covered only low-paid workers themselves, leaving wives, children, and elderly relatives paying heavy bills for doctors and operations. By making GP visits, maternity wards, hospital care, and medicines free at the point of need, the service transformed daily survival for millions immediately.',
          'On the other hand, high-tech medical and surgical treatments transformed what hospitals could physically achieve. From the 1950s onward, radiotherapy, chemotherapy, kidney dialysis, open-heart surgery, organ transplants, and keyhole operations saved patients who would have died even with free basic care in 1948. Combined with CT scanners from 1971 and MRI scanners from 1977, British hospitals moved far beyond simple wound care and bed rest. Nevertheless, those costly machines and specialist surgical teams were deployed across every region primarily because national public taxation financed them.',
          'Finally, new drugs such as penicillin and mass vaccination programmes also saved vast numbers directly. By cutting sepsis and eradicating smallpox and polio in Britain, antibiotics and immunisation reduced hospital demand and made surgery safer. Yet universal NHS delivery networks, school clinics, and free GP prescriptions were what actually distributed penicillin and vaccines evenly to every household regardless of income.',
          'In conclusion, I agree that the creation of the National Health Service in 1948 was the most significant improvement in care and treatment since 1900. Antibiotics and high-tech machines provided the medical power, yet the National Health Service turned scientific breakthroughs into universal protection for the whole nation.',
        ],
        q6Indicative: ['Agree (religion/supernatural): widespread fasting, public prayer days, processions, blaming God’s anger; prevented search for real biological cause.', 'Alternative 1 (miasma & humoral treatments): fires/bonfires, pomanders, sweet herbs, bloodletting, purging, sweating rooms, tobacco smoking — failed because fleas/rats carried plague.', 'Alternative 2 (weak enforcement & limits of quarantine): red-cross shutting up locked healthy relatives with sick; poor overcrowded wooden houses; rich fled; watchmen bribed; no germ knowledge until 1861.'],
        q6Model: [
          'I disagree that supernatural and religious beliefs were the main reason attempts to treat and prevent the Great Plague in London in 1665 failed when judged by scientific effectiveness against disease. Prayer and fasting did nothing physically to halt plague, yet even London’s most practical non-religious measures failed because nobody understood fleas, rats, or bacteria.',
          'On the one hand, religious and supernatural explanations dominated public reaction and wasted effort. Clergymen urged Londoners to confess sins, attend special fast days, and beg God for mercy, while astrologers blamed the 1664 comet and the alignment of planets. Families hung charms or recited prayers instead of protecting against contagion. Clearly, relying on divine forgiveness could neither cure bubonic plague nor break transmission chains across crowded parishes.',
          'On the other hand, London’s doctors and authorities also relied heavily on mistaken natural theories, especially miasma and the Four Humours. Believing poisoned air spread illness, the Lord Mayor ordered coal fires lit on street corners, carts swept waste away, and citizens carried vinegar sponges, sweet herbs, or smoked tobacco pipes. Meanwhile, physicians treated dying victims with bleeding, purging, sweating rooms, and strapped-on live chickens or frogs. These natural methods appeared logical in 1665 yet proved wholly useless against plague bacteria carried by rat fleas.',
          'Finally, practical quarantine rules often worsened local spread or collapsed under human fear. Officials painted red crosses on infected houses and stationed armed watchmen for forty days, trapping healthy family members indoors beside sick relatives and infected fleas. Wealthy citizens fled to the countryside, starving labourers slipped past guards at night, and over sixty-eight thousand Londoners died officially before cold winter weather finally slowed flea activity. Weak enforcement and total ignorance of germs ensured even secular laws failed.',
          'In conclusion, I disagree that religious beliefs alone were the main reason responses to the 1665 Great Plague failed. Supernatural remedies offered no cure, yet the deeper failure lay in widespread ignorance of fleas and germs, which rendered both miasma treatments and harsh quarantine powerless to stop the epidemic.',
        ],
        targetPages: {
          q1: 'Visual Revision Guide KT 5.1 & 5.3 · pp. 32, 35',
          q2: 'Visual Revision Guide KT 5.5 · pp. 38–39',
          q3: 'Visual Revision Guide KT 1.5 & 3.5 · pp. 14, 23',
          q4: 'Visual Revision Guide KT 3.2 & 3.5 · pp. 21, 23–24',
          q5: 'Visual Revision Guide KT 4.3 · p. 27',
          q6: 'Visual Revision Guide KT 2.5 · p. 20',
        },
      },
    },
  ],

  // Transparent commercial text rights log for auto-generated Picture Credits page (p. 94)
  primarySources: [
    {
      location: 'p. 11 · Worked Model Source B',
      title: 'Adapted Battalion Medical Officer Dugout Account (1916)',
      creator: 'HistoryStep Editorial',
      rightsClass: 'HistoryStep IP',
      legalBasis: 'Original HistoryStep exam-style primary account authored for GCSE source analysis practice',
      verbatim: false,
    },
    {
      location: 'p. 27 · Mock 1 Source B',
      title: 'Adapted RAMC Officer Account of Chlorine Gas at Second Ypres (1915)',
      creator: 'HistoryStep Editorial',
      rightsClass: 'HistoryStep IP',
      legalBasis: 'Original HistoryStep exam-style primary account authored for GCSE source analysis practice',
      verbatim: false,
    },
    {
      location: 'p. 43 · Mock 2 Source B',
      title: 'Adapted CCS Surgical Report on Wound Excision & Irrigation (1916)',
      creator: 'HistoryStep Editorial',
      rightsClass: 'HistoryStep IP',
      legalBasis: 'Original HistoryStep exam-style primary account authored for GCSE source analysis practice',
      verbatim: false,
    },
    {
      location: 'p. 59 · Mock 3 Source B',
      title: 'Adapted CCS Surgeon Memoir on Mobile Radiography (1917)',
      creator: 'HistoryStep Editorial',
      rightsClass: 'HistoryStep IP',
      legalBasis: 'Original HistoryStep exam-style primary account authored for GCSE source analysis practice',
      verbatim: false,
    },
  ],

  // Metadata for KDP Upload Listing Sheet
  kdpKeywords: [
    'edexcel gcse history medicine mock papers',
    'gcse history exam practice workbook paper 1',
    'edexcel 1hi0 11 medicine unseen mocks 2026',
    'medicine through time model answers grade 9',
    'western front source utility practice gcse',
    'year 10 year 11 edexcel history mock booklet',
    'gcse history mark schemes writing booklet',
  ],
  amazonDescriptionHtml: `<p><b>Three full unseen 2026+ Paper 1 mocks. Annotated Grade 8–9 models. Real exam-hall writing booklets.</b></p>
<p>Purpose-built to sit alongside the <i>HistoryStep Medicine in Britain Visual Revision Guide &amp; Active Recall Book</i> (zero overlapping exam stems or quiz items), this <b>96-page A4 monochrome Exam Practice &amp; Unseen Mock Workbook</b> gives Year 10 and Year 11 candidates structured, timed practice aligned nominatively to <b>Pearson Edexcel GCSE (9–1) History Paper 1, Option 11 (1HI0/11)</b>.</p>
<ul>
  <li><b>Part 1 — Paper 1 Blueprint &amp; Strategy (pp. 4–8):</b> 80-minute exam-room clock, command-word and tariff matrix (52 marks + 4 SPaG on Q5/Q6 only), Top 8 Examiner Traps, Q2(b) Real-Archive Picker, 30-term SPaG spelling bank, and a 4-era thematic strand cheat grid.</li>
  <li><b>Part 2 — Annotated Worked Model Masterclass (pp. 9–24):</b> Side-by-side Developing vs Grade 8–9 annotated models for <i>every</i> Paper 1 question type — Q1(a)/(b), Q2(a) utility, Q2(b) follow-up, Q3 comparison, Q4 12-mark explain why, and Q5/Q6 16+4 SPaG essay — plus planning frames and SPaG upgrade diagnostics.</li>
  <li><b>Part 3 — 3 Complete Unseen 2026+ Paper 1 Mocks (pp. 25–72):</b> Authentic Western Front archival Sources A &amp; B with wide annotation margins, full Section A &amp; B question booklets, 5-minute planning canvases, <b>8-page ruled exam writing booklets</b> per paper, time logs, and post-mock fix-it sheets.</li>
  <li><b>Part 4 — Mark Schemes, Indicative Points &amp; Progress Tracking (pp. 73–96):</b> Level descriptors, calibrated Grade 8–9 model answers for all three mocks, notional grade boundaries, a 3-mock progress tracker, commercial picture credits, and QR access to HistoryStep&rsquo;s free browser-based <b>Mock Review Studio</b> (no app or account required).</li>
</ul>
<p><b>Independent study workbook aligned nominatively to Pearson Edexcel GCSE (9–1) History Paper 1 (Option 11, 2026+);</b> not endorsed by, sponsored by, or affiliated with Pearson Education Ltd. <b>Zero AI-generated imagery; 100% commercially cleared archival sources.</b></p>`,
};
