/**
 * Curated ECT, Non-Specialist, International & Home-Ed Guide Excerpts for `/schools/`
 *
 * Adapted directly from the unit `teacher_notes` across KS2, KS3, GCSE Edexcel,
 * GCSE AQA, Cambridge IGCSE (0470/0977), and UK Home Education journeys so visiting
 * Heads of Department, Primary Leads, International Leads, ECTs, and families can
 * inspect a real subject-knowledge primer, 50-minute teaching sequence, common
 * pupil misconceptions, Class Discussion check, and linked printable booklet.
 */

export const SCHOOLS_TEACHER_GUIDE_SAMPLES = {
  ks1: {
    stageBadge: 'Key Stage 1 • Year 2 (Ages 6–7) Sample',
    unitTitle: 'The Great Fire of London (1666)',
    lessonTitle: 'Lesson 1: Pudding Lane & Why the Fire Spread',
    subjectPrimer:
      'Built for busy Year 1–2 non-specialists around a 40-minute story-first structure (8–10 minutes max on the carpet, practical bucket-chain or brick-vs-wood handling, and a low-write glue-in). Includes a child-safe Reassurance Script explaining how modern brick homes, smoke alarms, and fire engines keep families safe today.',
    lessonPlan: [
      {
        time: '00–08m',
        title: 'Carpet Story Hook',
        detail: 'Introduce Thomas Farriner’s wooden bakery on Pudding Lane early on Sunday 2 September 1666 using the illustrated storybook and Reassurance Script.',
      },
      {
        time: '08–18m',
        title: 'Practical Object Box',
        detail: 'Pass around dry wood and a real clay brick for a quick feel test, then space out cardboard boxes to model how a firebreak stopped sparks jumping.',
      },
      {
        time: '18–30m',
        title: 'Laminated Sort & Drama',
        detail: 'Groups sort the Old (1666) vs Today picture cards (leather bucket vs red fire engine) and hot-seat Samuel Pepys hiding his cheese and diary.',
      },
      {
        time: '30–40m',
        title: 'Low-Write Floorbook Check',
        detail: 'Record oral answers and one key word on the Floorbook sheet, checking the Class Discussion question below before packing away.',
      },
    ],
    misconceptions: [
      {
        myth: 'Most City of London roofs were straw thatch.',
        reality: 'Straw thatch was banned in 1212; houses had overhanging timber frames, tarred roofs, and sheds packed with dry hay.',
      },
      {
        myth: 'Samuel Pepys was like a TV news camera.',
        reality: 'Pepys was one eyewitness writing in secret shorthand — historians also check John Evelyn, maps, and objects.',
      },
    ],
    discussionPrompt: {
      question: 'Why did King Charles II make new rules to rebuild London in brick and stone after the fire?',
      modelAnswer:
        'Brick and stone do not catch fire easily like dry wood, and wider streets stopped sparks jumping from house to house, keeping London safer.',
    },
    teacherCopyPath: '/ks1-great-fire-of-london/',
    teacherCopyLabel: 'Open Live KS1 Great Fire Lesson',
    openUnitId: 'ks1_great_fire_of_london',
  },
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
    teacherCopyPath: '/ks2-ancient-egypt/',
    teacherCopyLabel: 'Open Live KS2 Ancient Egypt Lesson',
    openUnitId: 'ks2_ancient_egypt',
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
    teacherCopyPath: '/pdfs/interwar_ww2/interwar_ww2_lesson_01_workbook.pdf',
    teacherCopyLabel: 'Open Free Lesson 1 Worksheet (PDF)',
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
    teacherCopyPath: '/pdfs/weimar_nazi_germany/weimar_nazi_germany_lesson_01_workbook.pdf',
    teacherCopyLabel: 'Open Free Weimar Lesson 1 Worksheet (PDF)',
  },
  'aqa-ocr': {
    stageBadge: 'GCSE AQA 8145 • Paper 2B Sample',
    unitTitle: 'Elizabethan England (c1568–1603)',
    lessonTitle: 'Rotating Historic Environment: Armada (2027), Kenilworth (2028) & Burghley (2029)',
    subjectPrimer:
      'Takes the headache out of AQA’s rotating 16-mark Question 4 site study. Non-specialists and HoDs get all seven AQA assessment criteria mapped onto clickable site tours, British Historian audio guides, and cohort-filtered Lesson 13 revision across 2027, 2028, and 2029 sites.',
    lessonPlan: [
      {
        time: '00–10m',
        title: 'Interactive Site Photo Tour',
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
        detail: 'Weigh the stated factor against two competing factors using the on-screen planning grid and sentence signposts.',
      },
      {
        time: '42–50m',
        title: 'Level 2 to Level 4 Upgrade',
        detail: 'Compare pupils’ paragraphs directly against the calibrated Level 4 model answer and mark-scheme bands on screen.',
      },
    ],
    misconceptions: [
      {
        myth: 'Writing a descriptive guidebook tour of buildings earns high marks on Question 4.',
        reality: 'Pure site description is capped in Level 2 (5–8 marks). Top-band Level 4 answers must use physical evidence to argue about wider historical factors.',
      },
      {
        myth: 'Writing about the wrong year’s site loses marks.',
        reality: 'HistoryStep filters Lesson 13 audio, quizzes, and essay statements cleanly by exam cohort (2027, 2028, or 2029) so pupils only revise their exact site.',
      },
    ],
    discussionPrompt: {
      question: 'Why do top-band Paper 2B Question 4 essays still need specific physical site details alongside wider historical knowledge?',
      modelAnswer:
        'AQA examiners cap essays that ignore the named place; pupils must anchor every wider argument (such as English ship design or Tudor domestic peace) in concrete physical evidence from the site itself.',
    },
    teacherCopyPath: '/aqa-elizabethan-england/',
    teacherCopyLabel: 'Open Live AQA Elizabethan England Course',
    openUnitId: 'aqa_elizabethan_england',
  },
  international: {
    stageBadge: 'Cambridge IGCSE 0470/0977 • Option B Core Sample',
    unitTitle: 'The Twentieth Century: International Relations since 1919',
    lessonTitle: 'KT 1.1: The Paris Peace Conference & Terms of Versailles (1919)',
    subjectPrimer:
      'Explains the aims and motives of the Big Three (Wilson, Clemenceau, and Lloyd George), why thirty-two nations met at Paris in January 1919, why compromise proved unavoidable, and the main terms of the Treaty of Versailles—with clear British narration and glossary scaffolds tailored for EAL learners.',
    lessonPlan: [
      {
        time: '00–08m',
        title: 'Post-War Recall Warm-Up',
        detail: 'Check prior knowledge of November 1918 armistice expectations and wartime losses across France, Britain, and the United States.',
      },
      {
        time: '08–25m',
        title: 'Guided Narrative & British Audio',
        detail: 'Follow the five narrative stages with optional sentence-tracked studio narration and click-to-open key terms for EAL cohorts.',
      },
      {
        time: '25–42m',
        title: 'Paper 1 Structured Response Practice',
        detail: 'Contrast Wilson and Clemenceau’s aims and practise a balanced Paper 1 (c) 10-mark judgement paragraph.',
      },
      {
        time: '42–50m',
        title: 'Mark Scheme & Balance Check',
        detail: 'Review how top-level responses weigh both sides before giving a supported judgement—zero SPaG marks lost on formatting.',
      },
    ],
    misconceptions: [
      {
        myth: 'Assuming Cambridge IGCSE History (0470/0977) awards separate SPaG marks like AQA or Edexcel.',
        reality: 'There are 0 SPaG marks on Papers 1, 2, and 4—marks come strictly from historical knowledge, causal explanation, evaluation, and source analysis.',
      },
      {
        myth: 'Giving one-sided answers on Paper 1 (c) 10-mark questions.',
        reality: 'One-sided explanations are capped below the top level; students must explain both sides and add a supported judgement.',
      },
    ],
    discussionPrompt: {
      question: 'Why did Woodrow Wilson and Georges Clemenceau clash so sharply in Paris in January 1919?',
      modelAnswer:
        'France had suffered invasion and massive casualties on its own soil so Clemenceau demanded harsh security and reparations, whereas Wilson wanted lasting peace through the League of Nations and fair treatment.',
    },
    teacherCopyPath: '/cambridge-igcse-20th-century-core-1919-1989/',
    teacherCopyLabel: 'Open Live Cambridge 0470 Core Lesson',
    openUnitId: 'cie_20c_core',
  },
  'home-ed': {
    stageBadge: 'UK Home Education • Ages 5–16 Snapshot',
    unitTitle: 'Calm, Structured Progression from Years 1–11',
    lessonTitle: 'How Families Use One Lesson Across Primary, KS3 & Private-Candidate Exams',
    subjectPrimer:
      'Designed so parents can sit beside a child without building lesson plans or setting up accounts. Every unit pairs interactive Digital Flipbooks and printable single-lesson worksheets with British studio narration, gentle page tints, and verified museum archives—covering Primary curiosities right up to Edexcel, AQA, OCR, and Cambridge IGCSE.',
    lessonPlan: [
      {
        time: 'Step 1',
        title: 'Read or Listen Calmly (10–15 mins)',
        detail: 'Switch on Calm Read, choose a gentle page tint, or listen aloud together with British studio narration—zero ads or pop-ups.',
      },
      {
        time: 'Step 2',
        title: 'Talk Through Real Evidence (10 mins)',
        detail: 'Explore two or three authentic museum images or a short read-aloud story from The Library with plain-English discussion prompts.',
      },
      {
        time: 'Step 3',
        title: 'Write On Paper or Laptop (10–15 mins)',
        detail: 'Print the single-lesson worksheet for quiet desk work, or use Laptop Mode and gentle Coach Lens prompts to draft and download a document.',
      },
      {
        time: 'Step 4',
        title: 'Keep a Simple Record',
        detail: 'Save completed lesson sheets, downloaded drafts, or quiz scores to show calm, coherent progress whenever helpful.',
      },
    ],
    misconceptions: [
      {
        myth: 'Home-educated learners need complex logins or constant screen time.',
        reality: 'Every lesson opens in one click with zero student accounts, and printable single-lesson worksheets plus British studio read-alouds let families work calmly away from busy screens.',
      },
      {
        myth: 'Private exam candidates cannot match school exam-board precision at home.',
        reality: 'All 43 GCSE and IGCSE courses match official Edexcel (1HI0 & 4HI1), AQA (8145), OCR (J198), and Cambridge (0470/0977) specifications word-for-word, complete with calibrated exam models and 1-Min Hide & Blurt audio.',
      },
    ],
    discussionPrompt: {
      question: 'Which approach works best for your child this week—single-lesson sheets, read-aloud listening, or exploring a narrated Step Into place?',
      modelAnswer:
        'You can mix all three freely: listen to one chapter together, print the matching single-lesson sheet for quiet desk work, and explore a Library story or Museum object when curiosity sparks.',
    },
    teacherCopyPath: '/home-ed/',
    teacherCopyLabel: 'Open Full Home-Education Guide',
  },
};
