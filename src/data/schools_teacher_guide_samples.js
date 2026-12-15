/**
 * Curated ECT & Non-Specialist Teacher Guide Excerpts for `/schools/`
 *
 * Adapted directly from the unit `teacher_notes` across KS2, KS3, GCSE Edexcel,
 * and GCSE AQA so visiting Heads of Department, Primary Leads, and ECTs can
 * inspect a real subject-knowledge primer, 50-minute lesson sequence, common
 * pupil misconceptions, Class Discussion check, and page-matched Teacher Copy.
 */

export const SCHOOLS_TEACHER_GUIDE_SAMPLES = {
  ks2: {
    stageBadge: 'Key Stage 2 • Years 3–6 Sample',
    unitTitle: 'Ancient Egypt: Earliest Civilisations',
    lessonTitle: 'Lesson 1: Four River Cradles & The Gift of the Nile',
    subjectPrimer:
      'This opening enquiry places Ancient Egypt alongside Ancient Sumer (Tigris and Euphrates), the Indus Valley, and the Shang Dynasty (Yellow River) as required by the National Curriculum. Pupils investigate how the annual Nile flood created fertile Black Land (Kemet) beside desert Red Land (Deshret), how farmers irrigated crops using shaduf levers, and how King Narmer united Upper and Lower Egypt around 3100 BC.',
    lessonPlan: [
      {
        time: '00–08m',
        title: 'Baseline Recall Starter',
        detail: 'Check prior chronological awareness (BC timelines, North African climate, and why towns grew beside rivers).',
      },
      {
        time: '08–25m',
        title: 'Illustrated Textbook Read-Aloud',
        detail: 'Read Stages 1–2 together (four river cradles, flood silt, shaduf farming, wheat, flax, and papyrus).',
      },
      {
        time: '25–42m',
        title: 'Archaeological Evidence Tasks',
        detail: 'Inspect the Sumerian barley clay tablet and the Tomb of Ipuy shaduf wall painting to explain how rivers fed cities.',
      },
      {
        time: '42–50m',
        title: 'Class Discussion Check',
        detail: 'Test understanding with the closing question below before pupils record two short summary sentences.',
      },
    ],
    misconceptions: [
      {
        myth: 'Ancient Egypt was the only great ancient civilisation at this time.',
        reality: 'Great river civilisations rose in Sumer, the Indus Valley, and Shang China during the same era.',
      },
      {
        myth: 'Upper Egypt is at the top of the map.',
        reality: 'Because the Nile flows north toward the Mediterranean Sea, Upper (higher) Egypt lies in the south and Lower Egypt in the north delta.',
      },
    ],
    discussionPrompt: {
      question: 'Why did Sculptor Ipuy choose to paint an everyday Nile garden and irrigation canal on the wall of his tomb?',
      modelAnswer:
        'Egyptians believed tomb paintings magically recreated favourite earthly comforts in the afterlife—water, shade, crops, and a peaceful Nile garden.',
    },
    teacherCopyPath: '/pdfs/ks2_ancient_egypt_pupil_workbook_markscheme.pdf',
    teacherCopyLabel: 'Open KS2 Teacher Copy (PDF)',
  },
  ks3: {
    stageBadge: 'Key Stage 3 • Year 9 Sample',
    unitTitle: 'Interwar Dictatorships & WWII (1919–1945)',
    lessonTitle: 'Lesson 1: Democracy vs Dictatorship in Interwar Europe',
    subjectPrimer:
      'Designed for mixed-ability Year 9 classes without duplicating full GCSE Weimar depth, this lesson compares why fragile democracies buckled across Europe after 1919—contrasting Mussolini’s Fascist Italy, Stalin’s Soviet Union, and Weimar’s collapse into Nazi rule in 1933.',
    lessonPlan: [
      {
        time: '00–08m',
        title: 'Spaced Recall Starter',
        detail: 'Short retrieval check on 1918–1919 post-war treaties and economic exhaustion across Europe.',
      },
      {
        time: '08–25m',
        title: 'Guided Reading & Left-Hand Notes',
        detail: 'Read Stages 1–3 with optional British studio narration while pupils annotate the 5-step lesson roadmap (worked Stage 1 model included).',
      },
      {
        time: '25–42m',
        title: 'Source Contrast & Regime Matrix',
        detail: 'Compare Stalin’s collectivisation, Mussolini’s corporate state, and Hitler’s 1933 legal decrees alongside a 1933 Punch cartoon.',
      },
      {
        time: '42–50m',
        title: 'Structured Judgement Check',
        detail: 'Lead the Class Discussion question below before a brief extended response on why conservative elites miscalculated in January 1933.',
      },
    ],
    misconceptions: [
      {
        myth: 'Hitler seized power purely through a violent armed coup in 1933.',
        reality: 'Despite Nazi street intimidation, President Hindenburg legally appointed Hitler Chancellor on 30 January 1933 because conservative ministers wrongly thought they could control him.',
      },
      {
        myth: 'Communist and Fascist dictatorships ran identical economies.',
        reality: 'Stalin abolished private farms and factories under Five-Year Plans, whereas Mussolini and Hitler kept private business owners operating under strict state direction.',
      },
    ],
    discussionPrompt: {
      question: 'Why did American bank failures in October 1929 hit Berlin factories and German voters so quickly?',
      modelAnswer:
        'Germany relied on short-term American loans after 1924; when Wall Street crashed and US banks called in loans, German unemployment soared and voters turned to extreme parties.',
    },
    teacherCopyPath: '/pdfs/interwar_ww2_pupil_workbook_markscheme.pdf',
    teacherCopyLabel: 'Open KS3 Teacher Copy (PDF)',
  },
  edexcel: {
    stageBadge: 'GCSE Edexcel 1HI0 • Option 31 Sample',
    unitTitle: 'Weimar & Nazi Germany (1918–1939)',
    lessonTitle: 'Lesson 1: The Origins of the Republic (1918–1919)',
    subjectPrimer:
      'Covers the chaotic birth of Germany’s new democracy from defeat in late 1918: the British naval blockade, the Kiel sailors’ mutiny, Kaiser Wilhelm II’s abdication on 9 November, Friedrich Ebert’s secret army pact, and the democratic strengths and structural flaws of the 1919 Weimar Constitution.',
    lessonPlan: [
      {
        time: '00–08m',
        title: 'Paper 3 Retrieval Warm-Up',
        detail: 'Recall Kaiser Wilhelm II’s imperial system, Allied blockade shortages, and fear of the 1917 Russian Revolution.',
      },
      {
        time: '08–25m',
        title: 'Exposition & Source Scrutiny',
        detail: 'Trace the November 1918 timeline with Berlin street photographs and Prince Max’s abdication proclamation.',
      },
      {
        time: '25–42m',
        title: 'Edexcel Exam Task Practice',
        detail: 'Pupils plan and draft Paper 3 Question 1 (two inferences) or Question 2 (Explain why the Republic faced crises in 1918–1919).',
      },
      {
        time: '42–50m',
        title: 'Model Benchmarking',
        detail: 'Project the Grade 9 exemplar paragraph to self-check causal explanation before collecting.',
      },
    ],
    misconceptions: [
      {
        myth: 'Confusing the November 1918 Armistice with the June 1919 Treaty of Versailles.',
        reality: 'Matthias Erzberger signed the ceasefire Armistice on 11 November 1918; territorial losses, War Guilt, and reparations came seven months later at Versailles.',
      },
      {
        myth: 'Writing pre-1918 Kaiserreich background in Option 31 answers.',
        reality: 'Edexcel Option 31 begins strictly in 1918; pre-1918 German naval laws belong to other specifications and earn zero credit.',
      },
    ],
    discussionPrompt: {
      question: 'Why was Friedrich Ebert furious with Philipp Scheidemann minutes after he proclaimed the German Republic from a Reichstag balcony?',
      modelAnswer:
        'Ebert wanted an elected national assembly—not a rushed street announcement—to decide Germany’s constitution, though Scheidemann acted to block communist leaders from declaring a Soviet republic first.',
    },
    teacherCopyPath: '/units/edexcel_medicine/mock_a_2026_predict_mark_scheme.html',
    teacherCopyLabel: 'Open GCSE Mock Mark Scheme & Grade 9 Model',
  },
  'aqa-ocr': {
    stageBadge: 'GCSE AQA 8145 • Paper 2B Sample',
    unitTitle: 'Elizabethan England (c1568–1603)',
    lessonTitle: 'Rotating Historic Environment: Armada (2027), Kenilworth (2028) & Burghley (2029)',
    subjectPrimer:
      'Takes the headache out of AQA’s rotating 16-mark Question 4 site study. Non-specialists and HoDs get all seven AQA assessment criteria mapped onto clickable site tours, British Historian audio guides, and three years of ready-to-print 8-page booklets.',
    lessonPlan: [
      {
        time: '00–10m',
        title: 'Interactive Cinema Photo Tour',
        detail: 'Play the guided audio walkthrough through the key physical features of the specified 2027, 2028, or 2029 site.',
      },
      {
        time: '10–25m',
        title: 'Feature-to-Context Linking Drill',
        detail: 'Pairs match concrete site evidence directly to wider Elizabethan politics, religion, wealth, or warfare.',
      },
      {
        time: '25–42m',
        title: '16-Mark Question 4 Planning',
        detail: 'Weigh the stated factor against two competing factors using the booklet’s planning grid and sentence signposts.',
      },
      {
        time: '42–50m',
        title: 'Level 2 to Level 4 Upgrade',
        detail: 'Compare pupils’ paragraphs directly against the booklet’s Page 8 Answer Key, mark scheme, and Level 4 model answer.',
      },
    ],
    misconceptions: [
      {
        myth: 'Writing a descriptive guidebook tour of buildings earns high marks on Question 4.',
        reality: 'Pure site description is capped in Level 2 (5–8 marks). Top-band Level 4 answers must use physical evidence to argue about wider historical factors.',
      },
      {
        myth: 'Writing about the wrong year’s site loses marks.',
        reality: 'HistoryStep filters Lesson 13 audio, booklets, and essay statements cleanly by exam cohort (2027, 2028, or 2029) so pupils only revise their exact site.',
      },
    ],
    discussionPrompt: {
      question: 'Why do top-band Paper 2B Question 4 essays still need specific physical site details alongside wider historical knowledge?',
      modelAnswer:
        'AQA examiners cap essays that ignore the named place; pupils must anchor every wider argument (such as English ship design or Tudor domestic peace) in concrete physical evidence from the site itself.',
    },
    teacherCopyPath: '/pdfs/aqa_elizabethan_england/aqa_he_elizabeth_2027_spanish_armada_pack.pdf',
    teacherCopyLabel: 'Open 2027 Armada Pack & Page 8 Mark Scheme (PDF)',
  },
};
