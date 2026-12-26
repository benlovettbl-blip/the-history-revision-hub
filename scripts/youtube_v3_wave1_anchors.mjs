/**
 * scripts/youtube_v3_wave1_anchors.mjs
 *
 * Canonical V3.2 Cloud-TTS Anchor Lesson specifications for Wave 1
 * matching the 12–15 Dec 2026 scheduled V4 Shorts:
 *   - wave1_armada_1588        (AQA 2027 Spanish Armada & Edexcel B4) -> Short NJAO4QqsHTs
 *   - wave1_harrying_1069      (Harrying of the North 1069–86)          -> Short 9c1fi-L4ANA
 *   - wave1_berlin_airlift_1948(Berlin Blockade & Airlift 1948–49)      -> Short vwcu8EvEDy4
 *   - wave1_john_snow_1854     (John Snow & 1854 Soho Cholera)          -> Short qlTCbFoeYv0
 *
 * Every image MUST be 100% PD / CC0 / OGL / CC-BY-4.0 (0 CC BY-SA, 0 AI imagery)
 * and visually verified via `read_file`. Zero "Charter" terminology drift.
 */

export const WAVE1_ANCHOR_LESSONS = {
  // =========================================================================
  // WAVE 1.1: AQA 2027 Historic Environment & Edexcel — Spanish Armada (1588)
  // =========================================================================
  wave1_armada_1588: {
    id: 'wave1_armada_1588',
    unitId: 'aqa_elizabethan_england',
    boardMode: 'shared_enquiry',
    mastheadBadge: 'GCSE HISTORY • ELIZABETHAN ENGLAND',
    hookBadge: 'GCSE KEY ENQUIRY  •  AQA & EDEXCEL',
    outFolder: 'V3_2_AQA_2027_Spanish_Armada_1588',
    scoreFile: 'eee_unit_cover_score.mp3',
    playlistOverride: 'AQA GCSE History (8145): Elizabethan England c1568–1603',
    headerTitle: 'Spanish Armada (1588): Why Philip’s Fleet Failed',
    examQuestion: 'Why was the Spanish Armada defeated in 1588?',
    breadcrumbs: [
      { id: 1, label: '1. CAUSES' },
      { id: 2, label: '2. CRESCENT' },
      { id: 3, label: '3. FIRESHIPS' },
      { id: 4, label: '4. EXAM' },
    ],
    nextCardTitle: 'NEXT: HARRYING 1069',
    nextCardSub: 'Northern Revolt & 1086 Domesday',
    endcardSub: 'Full Elizabethan quizzes, Armada sources & studio audio',
    endcardBoard: 'AQA 8145 (2027 Site) & Edexcel 1HI0',
    youtubeTitle: 'Why Did the Spanish Armada Fail? (1588) | AQA 2027 Historic Environment & Edexcel GCSE',
    youtubeDescriptionLead:
      'Master the key GCSE Elizabethan enquiry "Why was the Spanish Armada defeated in 1588?" in under 3 minutes — Philip II’s invasion triggers, the Channel crescent, Calais fireships, four-wheeled gun carriages at Gravelines, and North Sea storms.',
    examBoardMapping: [
      '• AQA 8145/2B/C (Elizabethan England — 2027 Historic Environment): Q4 16m Historic Environment essay',
      '• Pearson Edexcel 1HI0/B4 (Early Elizabethan England): Q2 12m "Explain why..." & Q3/4 16m "How far do you agree?"',
    ],
    pinnedComment:
      'Quick GCSE Recall Check: Why were English 4-wheeled gun carriages AND the Calais fireships BOTH needed to defeat the 1588 Armada? Write your 2-sentence answer below, then test yourself at https://historystep.co.uk/aqa-gcse-elizabethan-england-c1568-1603/',
    thumb: {
      image: '/images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg',
      position: 'top',
      line1: 'SPANISH',
      line2: 'ARMADA',
      badge: '1588',
    },
    relatedShorts: [
      {
        videoId: 'NJAO4QqsHTs',
        status: 'SCHEDULED_2026-12-12',
        title: "Why English Cannons Didn't Sink the Armada",
        bridgeCue: '↓ Full Spanish Armada 1588 Lesson',
      },
    ],
    samplePlan: [
      { name: '01_hook_exam_question_00s.png', segId: 'hook_exam_stem', clauseIdx: 0 },
      { name: '02_hook_3_note_headings.png', segId: 'hook_exam_stem', clauseIdx: 2 },
      { name: '03_slide1_philip_domino.png', segId: 'slide_1_causes', clauseIdx: 3 },
      { name: '04_slide2_crescent_stat.png', segId: 'slide_2_crescent', clauseIdx: 3 },
      { name: '05_slide3_fireships_clash.png', segId: 'slide_3_fireships', clauseIdx: 3 },
      { name: '06_slide4_storms_split.png', segId: 'slide_4_storms', clauseIdx: 3 },
      { name: '07_examiner_grade4_vs_9.png', segId: 'examiner_trap', clauseIdx: 2 },
      { name: '08_recall_countdown.png', recallOffset: 0.5 },
      { name: '09_recall_model_answer.png', recallOffset: 6.5 },
    ],
    segments: [
      {
        id: 'hook_exam_stem',
        kind: 'split',
        visualMode: 'hook_exam_map',
        crumbStep: 0,
        noteSectionLabel: 'SETUP • WRITE YOUR 3 NOTE HEADINGS',
        chapter: '00:00 Exam Question & 3-Heading Note Map',
        voiceKey: 'yt_teacher_male',
        image: '/images/eee/iconic/elizabeth_i_armada_portrait_woburn_hires.jpg',
        insetPosition: 'top',
        credit: 'Elizabeth I Armada Portrait (c. 1588), Woburn Abbey • Public Domain',
        tag: 'START YOUR NOTES HERE',
        heading: 'Today’s Key Enquiry',
        preMythBannerText: '3 NOTE-TAKING HEADINGS TO ANSWER THIS ENQUIRY',
        mythBannerText: 'COMMON MISTAKE: CREDITING ONLY CANNONS OR STORMS ALONE',
        pillars: [
          { num: '1', title: 'PLAN FLAWS', sub: 'Delay & fragile Parma rendezvous', col: '#FBBF24', bg: '#251E10' },
          { num: '2', title: 'NAVAL TACTICS', sub: 'Fireships & fast 4-wheel guns', col: '#38BDF8', bg: '#0E2236' },
          { num: '3', title: 'NORTH SEA', sub: 'No anchors into gale wrecks', col: '#F87171', bg: '#2B1117' },
        ],
        clauses: [
          {
            bullet: 'Enquiry: explain WHY Armada failed',
            spoken:
              'Look at today’s key GCSE enquiry: why was the Spanish Armada defeated in fifteen-eighty-eight?',
          },
          {
            bullet: 'Avoid crediting only cannons or storms',
            spoken:
              'Most students lose top marks by saying English guns or autumn storms beat Spain on their own.',
          },
          {
            bullet: 'Copy these 3 headings across your page',
            spoken:
              'Write these three headings across your page right now: Plan Flaws, Naval Tactics, and North Sea.',
          },
        ],
      },
      {
        id: 'slide_1_causes',
        kind: 'split',
        visualMode: 'caviglioli_domino',
        crumbStep: 1,
        noteSectionLabel: 'HEADING 1 OF 3 • PHILIP II & FLAWED INVASION PLAN',
        chapter: '1. Why Philip Launched — & Flawed Plan (1587–88)',
        voiceKey: 'yt_teacher_male',
        image: '/images/aqa_elizabethan_england/ki_philip_ii.jpg',
        insetPosition: 'top',
        credit: 'King Philip II of Spain (16th Century) • Public Domain',
        tag: 'HEADING 1 • 1587–88',
        heading: 'Flawed Spanish Plan',
        diagramEyebrow: 'CAVIGLIOLI CAUSAL CHAIN • 1585–88',
        diagramTitle: 'Religious Clash, Cadiz Delay & Parma Trap',
        insetTitle: 'Philip II of Spain',
        insetMeta: '130 ships • 30,000 men (est.)',
        linkHeading: 'LINK TO KEY ENQUIRY',
        linkLines: ['Cadiz burned staves', 'so food & water rotted', 'before Parma even', 'reached Calais.'],
        dominoSteps: [
          {
            num: '1',
            badge: '1585–87',
            title: 'Netherlands & Mary Executed',
            detail: 'Protestant Dutch aid & Mary’s death triggered war',
            col: '#FBBF24',
            fill: '#231D0F',
          },
          {
            num: '2',
            badge: 'APRIL 1587',
            title: 'Drake Singed Cadiz Harbour',
            detail: 'Burned 30 ships & seasoned water-barrel staves',
            col: '#FB923C',
            fill: '#29170D',
          },
          {
            num: '3',
            badge: 'STRATEGY',
            title: 'Medina Sidonia Named Leader',
            detail: 'Lacked naval experience; plan split with Parma',
            col: '#38BDF8',
            fill: '#0E2133',
          },
          {
            num: '4',
            badge: 'FLAW',
            title: 'No Deep-Water Channel Port',
            detail: 'Armada could not anchor safely beside Parma’s barges',
            col: '#F87171',
            fill: '#2B1117',
          },
        ],
        clauses: [
          {
            bullet: 'Dutch aid & Mary triggered 1588 invasion',
            spoken:
              'Head to Heading One. English aid to Dutch Protestants and Mary Queen of Scots’ execution pushed Catholic Philip the Second to invade.',
          },
          {
            bullet: 'Drake’s 1587 Cadiz raid rotted barrels',
            spoken:
              'Drake’s fifteen-eighty-seven Cadiz raid destroyed seasoned oak staves, spoiling Spanish food and water in green barrels.',
          },
          {
            bullet: 'Inexperienced Medina Sidonia needed Parma’s army',
            spoken:
              'Soldiers commanded the fleet under Medina Sidonia, relying on a risky link-up with Parma’s army in the Netherlands.',
          },
          {
            bullet: 'Zero deep-water port stalled invasion plan',
            spoken:
              'With no deep-water Channel port, Spain’s entire plan hung on vulnerable barges slipping out past Dutch blockades.',
          },
        ],
      },
      {
        id: 'slide_2_crescent',
        kind: 'split',
        visualMode: 'caviglioli_stat_split',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2 OF 3 • THE CHANNEL CRESCENT STANDOFF',
        chapter: '2. Why Channel Broadsides Failed at First (July 1588)',
        voiceKey: 'yt_teacher_male',
        image: '/images/aqa_elizabethan_england/l12_pine_armada_crescent.jpg',
        credit: 'Armada Crescent Formation (Pine Engraving, 1739 after 1590 tapestries) • CC0 Met Open Access',
        tag: 'HEADING 2 • 29 JUL–6 AUG',
        heading: 'Tight Crescent Held',
        diagramEyebrow: 'ENGLISH CHANNEL • 7-DAY STANDOFF',
        diagramTitle: 'Tight Crescent Shielded Vulnerable Transports',
        statBig: '2/130',
        statFontSize: 64,
        statTitle: 'SUNKEN SHIPS ONLY',
        statLines: ['130 ships sailed north', '7 days of Channel fire', 'Howard low on powder'],
        whyTitle: 'WHY COULD HOWARD NOT BREAK IN?',
        whyBody: 'Discipline & crescent kept range long',
        splitBanner: 'CHANNEL STALEMATE BEFORE CALAIS ANCHORAGE',
        leftSplit: {
          badge: 'SPANISH DISCIPLINE',
          title: 'Defensive Crescent',
          bullets: ['Warships guarded outer wing', 'Transports sheltered inside', 'Resisted close boarding'],
        },
        rightSplit: {
          badge: 'ENGLISH CRISIS',
          title: 'Powder Running Low',
          bullets: ['Long-range culverins missed', 'Only 2 stragglers captured', 'Fleet moored off Calais'],
        },
        clauses: [
          {
            bullet: '130 Spanish ships held disciplined crescent',
            spoken:
              'Now Heading Two. Entering the English Channel, Medina Sidonia’s hundred and thirty ships locked into a tight defensive crescent.',
          },
          {
            bullet: '7 days sunk just 2 Spanish ships',
            spoken:
              'For seven days, English long-range cannons sank just two stragglers while Lord Howard ran dangerously low on powder.',
          },
          {
            bullet: 'Armada reached Calais nearly completely intact',
            spoken:
              'Spain’s formation sheltered weak supply hulks cleanly, allowing the Armada to anchor off Calais nearly intact.',
          },
          {
            bullet: 'Parma’s delays opened midnight fireship window',
            spoken:
              'Yet Parma needed a full week to embark troops, handing Drake and Howard a decisive midnight opening.',
          },
        ],
      },
      {
        id: 'slide_3_fireships',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 2B • CALAIS FIRESHIPS & BATTLE OF GRAVELINES',
        chapter: '3. Fireships at Calais & Fast Guns at Gravelines (7–8 Aug)',
        voiceKey: 'yt_teacher_male',
        image: '/images/monarchy_religion_power/armada_fireships_calais_1588.jpg',
        credit: 'English Fireships off Calais (17th Century Oil) • Public Domain',
        tag: 'HEADING 2B • 7–8 AUG 1588',
        heading: 'Fireships & Gravelines',
        diagramEyebrow: 'DECISIVE TURNING POINT • 7–8 AUGUST 1588',
        diagramTitle: 'Eight Fireships Broke Crescent; Fast Guns Pounded',
        topBeats: [
          { text: '7 Aug: 8 pitch-loaded fireships sent downwind', bg: '#261D10', stroke: '#FBBF24', col: '#FDE68A', bold: false },
          { text: 'Panicked Spanish crews cut anchor cables', bg: '#132136', stroke: '#38BDF8', col: '#BAE6FD', bold: false },
          { text: '8 Aug Gravelines: crescent broke in open sea', bg: '#381218', stroke: '#F87171', col: '#FCA5A5', bold: true },
        ],
        clashBanner: 'BATTLE OF GRAVELINES • WHY ENGLISH GUNFIRE WORKED',
        leftCard: {
          eyebrow: 'ENGLISH BROADSIDE',
          title: '4-Wheel Carriages',
          verb: 'Reloaded 3× faster:',
          lines: ['Compact trucks recoiled inside', 'Gunners ran safer at hull', 'Smashed hulls at close range'],
        },
        centerLabel: ['GUN', 'CLASH'],
        rightCard: {
          eyebrow: 'SPANISH DECKS',
          title: '2-Wheel Heavy Carts',
          verb: 'Jammed & mismatched:',
          lines: ['Long tails blocked cramped decks', 'Mixed cannonballs didn’t fit', '5 ships sunk or beached'],
        },
        outcomeBar: 'OUTCOME: RENDEZVOUS RUINED — SPAIN FORCED NORTH AROUND SCOTLAND',
        clauses: [
          {
            bullet: '8 fireships panicked crews off Calais',
            spoken:
              'Still under Heading Two: at midnight on seven August, eight blazing fireships drifted straight toward the anchored Spanish fleet.',
          },
          {
            bullet: 'Cut anchor cables shattered Spanish crescent',
            spoken:
              'Terrified captains cut priceless anchor cables and scattered downwind, shattering their crescent formation before dawn.',
          },
          {
            bullet: '4-wheeled gun carriages fired 3× faster',
            spoken:
              'Next morning at Gravelines, compact English four-wheeled carriages reloaded three times faster than Spain’s clumsy two-wheeled carts.',
          },
          {
            bullet: 'Gravelines ended Parma link & forced retreat',
            spoken:
              'Sinking or grounding five galleons, English broadsides blocked Parma completely and drove Spain north into open seas.',
          },
        ],
      },
      {
        id: 'slide_4_storms',
        kind: 'split',
        visualMode: 'caviglioli_stat_split',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 3 OF 3 • NORTH SEA GALES & PROPAGANDA',
        chapter: '4. North Sea Gales, Cut Anchors & Tudor Propaganda (Sept 1588)',
        voiceKey: 'yt_teacher_male',
        image: '/images/aqa_elizabethan_england/l12_gravelines_broadsides.jpg',
        credit: 'English & Spanish Ships Off Calais/Gravelines (16th Century) • Public Domain',
        tag: 'HEADING 3 • SEPT 1588',
        heading: 'Gales Sealed Defeat',
        diagramEyebrow: 'SCOTLAND & IRELAND • AUGUST–OCTOBER 1588',
        diagramTitle: 'Cut Anchors Turned North Sea Gales Fatal',
        statBig: '67/130',
        statFontSize: 60,
        statTitle: 'RETURNED TO SPAIN',
        statLines: ['Over 60 ships lost', 'Roughly 20,000 dead', 'Ireland coast wrecks'],
        whyTitle: 'WHY WERE STORMS SO LETHAL?',
        whyBody: 'Calais anchor loss left no shelter',
        splitBanner: 'HOW ENGLISH TACTICS & WEATHER COMBINED',
        leftSplit: {
          badge: 'HUMAN TACTICS FIRST',
          title: 'Fireships & Guns',
          bullets: ['Forced fleet into Atlantic', 'Removed anchor cables', 'Cracked hulls at Gravelines'],
        },
        rightSplit: {
          badge: 'LORDS’ LEGACY',
          title: 'Protestant Wind Myth',
          bullets: ['Armada Portrait behind Queen', 'Medals: "God blew..."', 'Masked later war costs'],
        },
        clauses: [
          {
            bullet: 'Wrecked off Scotland & rocky Irish coast',
            spoken:
              'Finish at Heading Three. Forced north around Scotland without charts or fresh food, fierce Atlantic gales smashed Spanish ships onto Ireland’s rocks.',
          },
          {
            bullet: 'Cut anchors stopped crews sheltering safely',
            spoken:
              'Storms proved fatal specifically because Calais fireships had already forced Spanish captains to cut their anchors.',
          },
          {
            bullet: 'Only 67 of 130 ships limped home',
            spoken:
              'Only sixty-seven of a hundred and thirty vessels limped back to Spain, leaving roughly twenty thousand sailors dead.',
          },
          {
            bullet: 'Armada Portrait celebrated divine Protestant triumph',
            spoken:
              'Elizabeth’s Armada Portrait credited divine wind, masking how English ships, logistics, and Spanish miscalculations—combined—sealed victory.',
          },
        ],
      },
      {
        id: 'examiner_trap',
        kind: 'examiner',
        visualMode: 'grade_compare',
        crumbStep: 4,
        noteSectionLabel: 'EXAMINER MARK-SCHEME UPGRADE • PAUSE TO SCREENSHOT',
        chapter: '5. Examiner Trap: Grade 4 vs Grade 9 Model Answer',
        voiceKey: 'yt_examiner',
        credit: 'Examiner Diagnostic • Grade 4 vs Grade 9 Causation',
        tag: 'EXAMINER TRAP • GRADE 4 VS GRADE 9',
        heading: 'Link Tactics to Storms',
        pureSilence: true,
        examStem: 'Why was the Spanish Armada defeated in 1588?',
        grade4Text: 'English cannons and Drake’s fireships sank the Armada, and bad storms wrecked the remaining ships near Ireland.',
        grade4Verdict: 'LISTS SEPARATE FACTORS — STUCK AT GRADE 4',
        grade9Part1: 'Calais fireships severed anchor cables and broke the crescent so fast English guns damaged hulls,',
        grade9Part2: 'ensuring Atlantic gales wrecked anchorless ships off Scotland & Ireland.',
        grade9Verdict: 'PROVES CAUSAL INTERDEPENDENCE → GRADE 9',
        clauses: [
          {
            bullet: 'Trap: listing cannons, fireships & storms',
            spoken: 'Examiner Trap. Students constantly list English guns, fireships, and storms as separate bullet points without connecting them.',
          },
          {
            bullet: 'Show how fireships forced anchor cuts',
            spoken: 'To reach Grade Nine, prove causal dependence: fireships broke the crescent and forced anchor cuts,',
          },
          {
            bullet: 'Link Gravelines to lethal storm wrecks',
            spoken: 'so rapid four-wheeled gunfire damaged ships before North Sea gales wrecked an anchorless fleet.',
          },
        ],
      },
      {
        id: 'recall_check',
        kind: 'recall',
        chapter: '5-Second Active Recall Check',
        question: 'Why did Calais fireships AND four-wheeled gun carriages make later North Sea storms far more deadly?',
        answer: 'Cut Anchors & Shattered Crescent',
        feedback: 'Fireships cut anchor cables so fast 4-wheel English guns crippled hulls before Atlantic gales wrecked them.',
        pureSilence: true,
      },
      {
        id: 'endcard',
        kind: 'endcard',
        pureSilence: true,
      },
    ],
  },

  // =========================================================================
  // WAVE 1.2: Edexcel & AQA — Harrying of the North & 1086 Domesday (1069–86)
  // =========================================================================
  wave1_harrying_1069: {
    id: 'wave1_harrying_1069',
    unitId: 'anglo_saxon_norman',
    boardMode: 'shared_enquiry',
    mastheadBadge: 'GCSE HISTORY • NORMAN ENGLAND',
    hookBadge: 'GCSE KEY ENQUIRY  •  EDEXCEL & AQA',
    outFolder: 'V3_2_Norman_Harrying_of_the_North_1069-86',
    scoreFile: 'anglo_saxon_norman_unit_cover_score.mp3',
    playlistOverride: 'AQA GCSE History (8145): Norman England c1066–c1100',
    headerTitle: 'Harrying of the North (1069–86): Rebellion to Domesday',
    examQuestion: 'Why did William I carry out the Harrying of the North (1069–70) — and what was its impact?',
    breadcrumbs: [
      { id: 1, label: '1. REVOLT' },
      { id: 2, label: '2. SCORCHED' },
      { id: 3, label: '3. DOMESDAY' },
      { id: 4, label: '4. EXAM' },
    ],
    nextCardTitle: 'NEXT: BERLIN 1948',
    nextCardSub: 'Blockade, 62s Airlift & NATO',
    endcardSub: 'Full Norman quizzes, Domesday sources & studio audio',
    endcardBoard: 'Edexcel 1HI0/B1 & AQA 8145',
    youtubeTitle: 'Harrying of the North (1069–70): Why 60% of Yorkshire Was Waste | Edexcel & AQA GCSE (2027)',
    youtubeDescriptionLead:
      'Master the key GCSE Norman enquiry "Why did William I carry out the Harrying of the North (1069–70) — and what was its impact?" in under 3 minutes — Cumin’s murder at Durham, Edgar Aethling & Sweyn’s Danish fleet at York, winter scorched-earth terror, Orderic Vitalis, and 1086 Domesday Book "wasta" evidence.',
    examBoardMapping: [
      '• Pearson Edexcel 1HI0/B1 (Anglo-Saxon & Norman England): Q2 12m "Explain why..." & Q3/4 16m "How far do you agree?"',
      '• AQA 8145/2B/A (Norman England c1066–c1100): Q2 8m "Explain what was important about..." & Q3 8m "Write an account..."',
    ],
    pinnedComment:
      'Quick GCSE Recall Check: Why does Domesday Book marking 60% of Yorkshire holdings as "wasta" in 1086 prove William’s campaign went far beyond normal warfare? Drop your 2-sentence answer below, then revise at https://historystep.co.uk/gcse-anglo-saxon-norman-england-1060-1088/',
    thumb: {
      image: '/images/anglo_saxon_norman/ki_william_conqueror_bayeux.jpg',
      line1: 'HARRYING',
      line2: 'THE NORTH',
      badge: 'IN 3 MINS',
    },
    relatedShorts: [
      {
        videoId: '9c1fi-L4ANA',
        status: 'SCHEDULED_2026-12-13',
        title: "Why 60% of Yorkshire Was 'Waste' in 1086",
        bridgeCue: '↓ Full Harrying & Domesday Lesson',
      },
    ],
    samplePlan: [
      { name: '01_hook_exam_question_00s.png', segId: 'hook_exam_stem', clauseIdx: 0 },
      { name: '02_hook_3_note_headings.png', segId: 'hook_exam_stem', clauseIdx: 2 },
      { name: '03_slide1_revolt_domino.png', segId: 'slide_1_revolt', clauseIdx: 3 },
      { name: '04_slide2_scorched_clash.png', segId: 'slide_2_scorched', clauseIdx: 3 },
      { name: '05_slide3_domesday_stat.png', segId: 'slide_3_domesday', clauseIdx: 3 },
      { name: '06_slide4_legacy_clash.png', segId: 'slide_4_legacy', clauseIdx: 3 },
      { name: '07_examiner_grade4_vs_9.png', segId: 'examiner_trap', clauseIdx: 2 },
      { name: '08_recall_countdown.png', recallOffset: 0.5 },
      { name: '09_recall_model_answer.png', recallOffset: 6.5 },
    ],
    segments: [
      {
        id: 'hook_exam_stem',
        kind: 'split',
        visualMode: 'hook_exam_map',
        crumbStep: 0,
        noteSectionLabel: 'SETUP • WRITE YOUR 3 NOTE HEADINGS',
        chapter: '00:00 Exam Question & 3-Heading Note Map',
        voiceKey: 'yt_teacher_male',
        image: '/images/anglo_saxon_norman/ki_william_conqueror_bayeux.jpg',
        credit: 'William I on the Bayeux Tapestry (11th Century) • Public Domain',
        tag: 'START YOUR NOTES HERE',
        heading: 'Today’s Key Enquiry',
        preMythBannerText: '3 NOTE-TAKING HEADINGS TO ANSWER THIS ENQUIRY',
        mythBannerText: 'COMMON MISTAKE: TREATING IT AS BLIND ANGER — EXPLAIN STRATEGY',
        pillars: [
          { num: '1', title: '1069 REVOLT', sub: 'Cumin, York & Danish invasion', col: '#FBBF24', bg: '#251E10' },
          { num: '2', title: 'SCORCHED LAND', sub: 'Winter famine & starving rebels', col: '#38BDF8', bg: '#0E2236' },
          { num: '3', title: '1086 DOMESDAY', sub: '60% waste & zero future revolts', col: '#F87171', bg: '#2B1117' },
        ],
        clauses: [
          {
            bullet: 'Enquiry: explain causes & long-term impact',
            spoken:
              'Look at today’s key GCSE enquiry: why did William the First carry out the Harrying of the North—and what was its long-term impact?',
          },
          {
            bullet: 'Avoid treating Harrying as pure rage',
            spoken:
              'Strong essays show this wasn’t blind fury; it was calculated deterrence backed up by hard Domesday numbers.',
          },
          {
            bullet: 'Copy these 3 headings across your page',
            spoken:
              'Write these three headings across your page right now: Ten-Sixty-Nine Revolt, Scorched Land, and Domesday Proof.',
          },
        ],
      },
      {
        id: 'slide_1_revolt',
        kind: 'split',
        visualMode: 'caviglioli_domino',
        crumbStep: 1,
        noteSectionLabel: 'HEADING 1 OF 3 • NORTHERN REBELLION & DANISH THREAT',
        chapter: '1. Cumin’s Murder, York Siege & Danish Fleet (1069)',
        voiceKey: 'yt_teacher_male',
        image: '/images/anglo_saxon_norman/l06_b2_cliffords_tower_york.jpg',
        credit: 'Clifford’s Tower Motte, York • Public Domain',
        tag: 'HEADING 1 • JAN–SEPT 1069',
        heading: 'York & Danish Threat',
        diagramEyebrow: 'CAVIGLIOLI CAUSAL CHAIN • 1069',
        diagramTitle: 'How Rebellion & Invasion Forced William North',
        insetTitle: 'York Castle Motte',
        insetMeta: 'Site of 1069 Norman garrison',
        linkHeading: 'WHY WILLIAM PANICKED',
        linkLines: ['240 Danish ships', 'joined Edgar Aethling—', 'threatening William’s', 'crown in London.'],
        dominoSteps: [
          {
            num: '1',
            badge: 'JAN 1069',
            title: 'Robert Cumin Slain at Durham',
            detail: 'New Norman earl & 900 knights ambushed in street',
            col: '#FBBF24',
            fill: '#231D0F',
          },
          {
            num: '2',
            badge: 'SEPT 1069',
            title: 'King Sweyn’s Danes Landed',
            detail: '240 warships sailed up Humber with Anglo-Danes',
            col: '#FB923C',
            fill: '#29170D',
          },
          {
            num: '3',
            badge: 'EDGAR',
            title: 'York’s Castles Stormed',
            detail: '3,000 Normans killed backing royal rival Edgar',
            col: '#38BDF8',
            fill: '#0E2133',
          },
          {
            num: '4',
            badge: 'GUERRILLAS',
            title: 'Rebels Melted Into Marshes',
            detail: 'Refused open battle; hid across northern hills',
            col: '#F87171',
            fill: '#2B1117',
          },
        ],
        clauses: [
          {
            bullet: 'Rebels killed Cumin & 900 Normans',
            spoken:
              'Head to Heading One. In January ten-sixty-nine, northern English rebels burned William’s new earl Robert Cumin alive in Durham.',
          },
          {
            bullet: 'Sweyn’s Danish fleet joined Edgar Aethling',
            spoken:
              'By September, King Sweyn of Denmark landed two hundred and forty ships in the Humber to back Anglo-Saxon heir Edgar Aethling.',
          },
          {
            bullet: '3,000 Norman troops fell at York',
            spoken:
              'Combined rebels stormed York’s two wooden castles, killing roughly three thousand Norman garrison soldiers.',
          },
          {
            bullet: 'Guerrillas dodged open battle in hills',
            spoken:
              'Whenever William marched north, fighters vanished into fens and hills, refusing a decisive battle like Hastings.',
          },
        ],
      },
      {
        id: 'slide_2_scorched',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2 OF 3 • BRIBE & WINTER SCORCHED EARTH',
        chapter: '2. Paying Off the Danes & Scorched-Earth Terror (Winter 1069–70)',
        voiceKey: 'yt_teacher_male',
        image: '/images/anglo_saxon_norman/l05_banner_bayeux_hastings_motte.jpg',
        credit: 'Bayeux Tapestry: Norman Cavalry & Castle Motte (11th Century) • Public Domain',
        tag: 'HEADING 2 • WINTER 1069–70',
        heading: 'Winter Scorched Earth',
        diagramEyebrow: 'DUAL STRATEGY • WINTER 1069–70',
        diagramTitle: 'Buy Off Denmark, Then Starve Future Rebellions',
        topBeats: [
          { text: '1. William bribed Danes to winter offshore', bg: '#261D10', stroke: '#FBBF24', col: '#FDE68A', bold: false },
          { text: '2. Split knights into hunting columns north', bg: '#132136', stroke: '#38BDF8', col: '#BAE6FD', bold: false },
          { text: '3. Destroyed 100+ miles from Humber to Tees', bg: '#381218', stroke: '#F87171', col: '#FCA5A5', bold: true },
        ],
        clashBanner: 'WHY BURN FIELDS, PLOUGHS & SEED-CORN IN WINTER?',
        leftCard: {
          eyebrow: 'IMMEDIATE AIMS',
          title: 'Destroy Rebel Bases',
          verb: 'Eliminate guerrilla food:',
          lines: ['Burned homes, barns & grain', 'Slaughtered oxen & ploughs', 'Salted or spoiled winter stores'],
        },
        centerLabel: ['TOTAL', 'DENIAL'],
        rightCard: {
          eyebrow: 'STRATEGIC DETERRENCE',
          title: 'Stop Future Danes',
          verb: 'Deny future landing zone:',
          lines: ['Empty countryside starves armies', 'Revenge for Cumin & York', 'Crushed northern elite power'],
        },
        outcomeBar: 'SPRING PLANTING RUINED — WINTER FAMINE KILLED TENS OF THOUSANDS',
        clauses: [
          {
            bullet: 'Paid Danes Danegeld to leave coast',
            spoken:
              'Now Heading Two. William first paid Sweyn’s Danish fleet a heavy silver bribe to sit harmlessly offshore.',
          },
          {
            bullet: 'Soldiers burned crops, oxen & ploughs',
            spoken:
              'With rebels isolated, Norman columns systematically burned villages, slaughtered oxen, and smashed ploughs across Yorkshire.',
          },
          {
            bullet: 'Torched winter seed ruined spring harvest',
            spoken:
              'Torching winter seed-corn guaranteed zero spring harvest, turning guerrilla punishment into mass winter starvation.',
          },
          {
            bullet: 'Starved landscape denied future Danish bases',
            spoken:
              'A wasteland could neither shelter hidden rebels nor feed any future Danish invasion army.',
          },
        ],
      },
      {
        id: 'slide_3_domesday',
        kind: 'split',
        visualMode: 'caviglioli_stat_split',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 3 OF 3 • 1086 DOMESDAY BOOK DATA',
        chapter: '3. 1086 Domesday Proof: 60% Wasta Across Yorkshire',
        voiceKey: 'yt_teacher_male',
        image: '/images/anglo_saxon_norman/l07_b1_domesday_sneculfcros_yorkshire.jpg',
        insetPosition: 'top',
        credit: 'Great Domesday Book Yorkshire Folio (1086) • OGL v3.0 / Public Domain',
        tag: 'HEADING 3 • DOMESDAY 1086',
        heading: '60% Wasta Proof',
        diagramEyebrow: 'GREAT DOMESDAY SURVEY • 16 YEARS LATER (1086)',
        diagramTitle: 'Archive Numbers Prove Lasting Economic Ruin',
        statBig: '60%',
        statFontSize: 78,
        statTitle: 'YORKSHIRE “WASTA”',
        statLines: ['Empty manors in 1086', '80,000+ fewer people', 'Orderic: 100,000+ dead'],
        whyTitle: 'WHAT DOES “WASTA” MEAN?',
        whyBody: 'Uncultivated land paying zero tax',
        splitBanner: '16-YEAR IMPACT MEASURED IN 1086 DOMESDAY FOLIOS',
        leftSplit: {
          badge: 'HUMAN & FARM LOSS',
          title: 'Collapse in North',
          bullets: ['100,000+ famine victims', 'Fewer sheep, oxen & ploughs', 'Families fled south or died'],
        },
        rightSplit: {
          badge: 'LAND VALUES',
          title: 'Tax Yield Slashed',
          bullets: ['60% Yorkshire marked waste', '25–33% fewer farm values', 'Decades to recover wealth'],
        },
        clauses: [
          {
            bullet: 'Domesday marked 60% of Yorkshire waste',
            spoken:
              'Now Heading Three. Sixteen years later, William’s ten-eighty-six Domesday Book still marked sixty percent of Yorkshire holdings wasta—meaning waste.',
          },
          {
            bullet: 'Famine killed over 100,000, says Orderic',
            spoken:
              'Chronicler Orderic Vitalis claimed over a hundred thousand died of winter starvation, with families eating dogs, horses, even corpses.',
          },
          {
            bullet: 'Population & ploughs plunged across North',
            spoken:
              'Historians still debate exact numbers, yet Domesday proves eighty thousand fewer people and ruined tax values.',
          },
          {
            bullet: 'Desolation lasted far beyond one winter',
            spoken:
              'Seeing blank Latin waste entries nearly two decades on proves William shattered northern society permanently.',
          },
        ],
      },
      {
        id: 'slide_4_legacy',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 3B • POLITICAL CONTROL VS MORAL STAIN',
        chapter: '4. No More Northern Revolts — & Orderic’s Verdict',
        voiceKey: 'yt_teacher_male',
        image: '/images/aqa_norman_england/l12_medieval_scriptorium_monk.jpg',
        insetPosition: 'top',
        credit: 'Medieval Benedictine Chronicler in Scriptorium • Public Domain',
        tag: 'HEADING 3B • 1070–87',
        heading: 'Control vs Remorse',
        diagramEyebrow: 'STRATEGIC VERDICT • 1070–1087',
        diagramTitle: 'Ended Northern Revolts — Even Shocked Normans',
        topBeats: [
          { text: 'No major northern English revolt ever returned', bg: '#0E241E', stroke: '#34D399', col: '#A7F3D0', bold: true },
          { text: 'Replaced English earls with tough Norman barons', bg: '#132136', stroke: '#38BDF8', col: '#BAE6FD', bold: false },
          { text: 'Even monk Orderic condemned “shameful wrath”', bg: '#381218', stroke: '#F87171', col: '#FCA5A5', bold: false },
        ],
        clashBanner: 'WEIGHING POLITICAL GAIN AGAINST HUMAN & RELIGIOUS COST',
        leftCard: {
          eyebrow: 'NORMAN RULE SECURED',
          title: 'Total Submission',
          verb: 'Reshaped kingdom north:',
          lines: ['Hereward’s 1070 Ely stood alone', '1085 Danish threat collapsed', 'Domesday eased Norman rule'],
        },
        centerLabel: ['RULE', 'PRICE'],
        rightCard: {
          eyebrow: 'MORAL BACKLASH',
          title: 'Shame & Remorse',
          verb: 'Normans & Church shocked:',
          lines: ['Orderic blasted savage hunger', 'Pope fined knights for murders', 'William begged forgiveness 1087'],
        },
        outcomeBar: 'CRUELTY SECURED ENGLAND POLITICALLY, YET SCARRED YORKSHIRE',
        clauses: [
          {
            bullet: 'Zero northern rebellions broke out again',
            spoken:
              'Politically, the terror worked: no major northern English army ever rose against William again.',
          },
          {
            bullet: 'William planted loyal Norman barons north',
            spoken:
              'Replacing rebel earls, William handed shattered Yorkshire estates to fiercely loyal Norman barons.',
          },
          {
            bullet: 'Orderic condemned William’s merciless cruelty',
            spoken:
              'Yet even Norman-born monk Orderic Vitalis denounced William’s shameful wrath against starving mothers and children.',
          },
          {
            bullet: 'Remorse haunted William on his deathbed',
            spoken:
              'Shaken by papal penance—and allegedly his own ten-eighty-seven deathbed confession—William turned brutality into enduring royal power.',
          },
        ],
      },
      {
        id: 'examiner_trap',
        kind: 'examiner',
        visualMode: 'grade_compare',
        crumbStep: 4,
        noteSectionLabel: 'EXAMINER MARK-SCHEME UPGRADE • PAUSE TO SCREENSHOT',
        chapter: '5. Examiner Trap: Grade 4 vs Grade 9 Model Answer',
        voiceKey: 'yt_examiner',
        credit: 'Examiner Diagnostic • Grade 4 vs Grade 9 Analysis',
        tag: 'EXAMINER TRAP • GRADE 4 VS GRADE 9',
        heading: 'Prove Impact With Data',
        pureSilence: true,
        examStem: 'Why did William I carry out the Harrying of the North (1069–70) — and what was its impact?',
        grade4Text: 'William was angry about rebellions in York so his army burned houses and crops in the North and lots of people starved.',
        grade4Verdict: 'RETELLING ONLY — NO STRATEGY OR 1086 DATA',
        grade9Part1: 'Scorched-earth famine starved hidden guerrillas and blocked future Danish landings after York,',
        grade9Part2: 'crushing northern revolts—proven by 60% Yorkshire wasta in 1086 Domesday.',
        grade9Verdict: 'LINKS STRATEGY + DOMESDAY EVIDENCE → GRADE 9',
        clauses: [
          {
            bullet: 'Trap: retelling cruelty without strategic aim',
            spoken: 'Examiner Trap. Students constantly retell burnt villages without explaining William’s strategic reasons or proving long-term impact.',
          },
          {
            bullet: 'Explain anti-guerrilla & anti-Danish denial',
            spoken: 'To reach Grade Nine, link winter crop destruction to starving guerrillas and blocking future Danish invasions,',
          },
          {
            bullet: 'Cite 60% Domesday waste as proof',
            spoken: 'then cite Domesday’s sixty percent waste figure sixteen years later to prove total devastation.',
          },
        ],
      },
      {
        id: 'recall_check',
        kind: 'recall',
        chapter: '5-Second Active Recall Check',
        question: 'Name two strategic reasons William burned Yorkshire in winter 1069—and the Domesday statistic proving 16-year ruin.',
        answer: 'Starve Rebels/Danes • 60% Wasta (1086)',
        feedback: 'Famine starved northern rebels and future Danes; 1086 Domesday still recorded 60% of Yorkshire as waste.',
        pureSilence: true,
      },
      {
        id: 'endcard',
        kind: 'endcard',
        pureSilence: true,
      },
    ],
  },

  // =========================================================================
  // WAVE 1.3: Cold War — Berlin Blockade & Airlift (1948–49)
  // =========================================================================
  wave1_berlin_airlift_1948: {
    id: 'wave1_berlin_airlift_1948',
    unitId: 'gcse_cold_war',
    boardMode: 'shared_enquiry',
    mastheadBadge: 'GCSE HISTORY • COLD WAR',
    hookBadge: 'GCSE KEY ENQUIRY  •  EDEXCEL & AQA',
    outFolder: 'V3_2_Cold_War_Berlin_Blockade_Airlift_1948-49',
    scoreFile: 'aqacw_unit_cover_score.mp3',
    playlistOverride: 'GCSE History (Edexcel & AQA): Superpower Relations & Cold War',
    headerTitle: 'Berlin Blockade & Airlift (1948–49): First Hot Brink',
    examQuestion: 'What caused the Berlin Blockade (1948–49) — and how did the Airlift reshape the Cold War?',
    breadcrumbs: [
      { id: 1, label: '1. CAUSES' },
      { id: 2, label: '2. CORRIDORS' },
      { id: 3, label: '3. NATO SPLIT' },
      { id: 4, label: '4. EXAM' },
    ],
    nextCardTitle: 'NEXT: JOHN SNOW',
    nextCardSub: '1854 Cholera & Broad Street Pump',
    endcardSub: 'Full Cold War quizzes, maps & studio audio',
    endcardBoard: 'Edexcel 1HI0/P4 & AQA 8145/1B/B',
    youtubeTitle: 'Berlin Blockade & Airlift (1948–49): Causes, 62s Tempo & NATO | GCSE Cold War (2027)',
    youtubeDescriptionLead:
      'Master the key GCSE Cold War enquiry "What caused the Berlin Blockade (1948–49) — and how did the Airlift reshape the Cold War?" in under 3 minutes — Bizonia, Marshall Aid, the June 1948 Deutschmark, Truman’s three unarmed air corridors, 62-second peak landings, NATO (Apr 1949), and Germany’s permanent FRG/GDR split.',
    examBoardMapping: [
      '• Pearson Edexcel 1HI0/P4 (Superpower Relations & Cold War): Q1 4m Consequence, Q2 8m Narrative Account & Q3 8m Importance',
      '• AQA 8145/1B/B (Conflict & Tension 1945–72): Q3 8m "Write an account..." & Q4 16+4 SPaG Essay',
    ],
    pinnedComment:
      'Quick GCSE Recall Check: Why did Truman send unarmed cargo planes instead of armed tanks through the Soviet zone in June 1948—and what two 1949 outcomes did it lock in? Write your 2-sentence answer below, then revise at https://historystep.co.uk/gcse-cold-war-1941-1991/',
    thumb: {
      image: '/images/upgraded/gcse-cw-cme/cw_l3_berlin_airlift_tempelhof_runway_1948.jpg',
      line1: 'BERLIN',
      line2: 'AIRLIFT',
      badge: '1948–49',
    },
    relatedShorts: [
      {
        videoId: 'vwcu8EvEDy4',
        status: 'SCHEDULED_2026-12-14',
        title: 'How One Plane Every 62 Seconds Beat Stalin',
        bridgeCue: '↓ Full Berlin Airlift 1948–49 Lesson',
      },
    ],
    samplePlan: [
      { name: '01_hook_exam_question_00s.png', segId: 'hook_exam_stem', clauseIdx: 0 },
      { name: '02_hook_3_note_headings.png', segId: 'hook_exam_stem', clauseIdx: 2 },
      { name: '03_slide1_causes_domino.png', segId: 'slide_1_causes', clauseIdx: 3 },
      { name: '04_slide2_dilemma_clash.png', segId: 'slide_2_dilemma', clauseIdx: 3 },
      { name: '05_slide3_airlift_stat.png', segId: 'slide_3_airlift', clauseIdx: 3 },
      { name: '06_slide4_fallout_clash.png', segId: 'slide_4_fallout', clauseIdx: 3 },
      { name: '07_examiner_grade4_vs_9.png', segId: 'examiner_trap', clauseIdx: 2 },
      { name: '08_recall_countdown.png', recallOffset: 0.5 },
      { name: '09_recall_model_answer.png', recallOffset: 6.5 },
    ],
    segments: [
      {
        id: 'hook_exam_stem',
        kind: 'split',
        visualMode: 'hook_exam_map',
        crumbStep: 0,
        noteSectionLabel: 'SETUP • WRITE YOUR 3 NOTE HEADINGS',
        chapter: '00:00 Exam Question & 3-Heading Note Map',
        voiceKey: 'yt_teacher_male',
        image: '/images/ks3_cold_war/cw_gr2_c54_candy_drop_berlin_1949.jpg',
        credit: 'USAF C-54 Skymaster Over Tempelhof (Operation Vittles, 1948–49) • Public Domain',
        tag: 'START YOUR NOTES HERE',
        heading: 'Today’s Key Enquiry',
        preMythBannerText: '3 NOTE-TAKING HEADINGS TO ANSWER THIS ENQUIRY',
        mythBannerText: 'COMMON MISTAKE: CONFUSING 1948 AIRLIFT WITH 1961 BERLIN WALL',
        pillars: [
          { num: '1', title: 'DEUTSCHMARK', sub: 'Trizonia, Marshall Aid & blockade', col: '#FBBF24', bg: '#251E10' },
          { num: '2', title: '3 CORRIDORS', sub: 'Unarmed deterrence & 62s tempo', col: '#38BDF8', bg: '#0E2236' },
          { num: '3', title: '1949 SPLIT', sub: 'NATO defence & FRG vs GDR', col: '#F87171', bg: '#2B1117' },
        ],
        clauses: [
          {
            bullet: 'Enquiry: causes & fallout of 1948–49',
            spoken:
              'Look at today’s key GCSE Cold War enquiry: what caused the Berlin Blockade of nineteen-forty-eight—and how did the Airlift reshape Europe?',
          },
          {
            bullet: 'Never confuse 1948 Blockade with 1961 Wall',
            spoken:
              'Biggest examiner warning first: never confuse Stalin’s nineteen-forty-eight blockade with Khrushchev’s nineteen-sixty-one Berlin Wall.',
          },
          {
            bullet: 'Copy these 3 headings across your page',
            spoken:
              'Write these three headings across your page right now: Deutschmark Trigger, Three Corridors, and Nineteen-Forty-Nine Split.',
          },
        ],
      },
      {
        id: 'slide_1_causes',
        kind: 'split',
        visualMode: 'caviglioli_domino',
        crumbStep: 1,
        noteSectionLabel: 'HEADING 1 OF 3 • BIZONIA, DEUTSCHMARK & BLOCKADE',
        chapter: '1. Why Stalin Blocked West Berlin (June 1948)',
        voiceKey: 'yt_teacher_male',
        image: '/images/aqa_cold_war/ki_joseph_stalin.jpg',
        insetPosition: 'top',
        credit: 'Joseph Stalin (Official Wartime Photograph) • Public Domain',
        tag: 'HEADING 1 • MAR–JUN 1948',
        heading: 'The Deutschmark Trigger',
        diagramEyebrow: 'CAVIGLIOLI CAUSAL CHAIN • 1948',
        diagramTitle: 'From Western Zones to Stalin’s Road Seal',
        insetTitle: 'Joseph Stalin',
        insetMeta: 'Feared rich West Germany',
        linkHeading: 'WEST BERLIN’S CRISIS',
        linkLines: ['2.1 million people', 'deep inside Soviet zone', 'with just 36 days', 'of food left.'],
        dominoSteps: [
          {
            num: '1',
            badge: '1947–48',
            title: 'Bizonia, Trizonia & Marshall',
            detail: 'US, UK & France merged zones; USSR refused aid',
            col: '#FBBF24',
            fill: '#231D0F',
          },
          {
            num: '2',
            badge: '20 JUN 1948',
            title: 'New Deutschmark Launched',
            detail: 'Western currency sparked instant Berlin boom',
            col: '#FB923C',
            fill: '#29170D',
          },
          {
            num: '3',
            badge: 'FEAR',
            title: 'Stalin Feared Strong Germany',
            detail: 'Saw rebuilt capitalist Germany as military threat',
            col: '#38BDF8',
            fill: '#0E2133',
          },
          {
            num: '4',
            badge: '24 JUN 1948',
            title: 'All Roads, Rail & Canals Cut',
            detail: 'Sealed West Berlin links; cut zone electricity',
            col: '#F87171',
            fill: '#2B1117',
          },
        ],
        clauses: [
          {
            bullet: 'West merged Trizonia with Marshall Aid',
            spoken:
              'Head to Heading One. Britain, France, and America merged their German occupation zones into Trizonia and poured in Marshall Aid without consulting Stalin.',
          },
          {
            bullet: '20 June Deutschmark triggered Soviet panic',
            spoken:
              'When the West launched a strong new Deutschmark on twenty June nineteen-forty-eight, Stalin feared a rich capitalist Germany on Russia’s border.',
          },
          {
            bullet: '24 June: roads, rail & canals sealed',
            spoken:
              'Four days later, Soviet troops severed every road, railway, and canal crossing East Germany into West Berlin.',
          },
          {
            bullet: '2.1M Berliners held just 36 days’ food',
            spoken:
              'Trapped a hundred miles inside the Soviet zone, two point one million West Berliners held only thirty-six days of food.',
          },
        ],
      },
      {
        id: 'slide_2_dilemma',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2 OF 3 • TRUMAN’S DETERRENCE CHOICE',
        chapter: '2. Truman’s Dilemma: Tanks vs Three Air Corridors (June 1948)',
        voiceKey: 'yt_teacher_male',
        image: '/images/cold_war/berlin_blockade_air_corridors_map.png',
        credit: 'Berlin Blockade & Three 20-Mile Allied Air Corridors Map • Public Domain',
        tag: 'HEADING 2 • 26 JUN 1948',
        heading: 'Three Unarmed Air Lanes',
        diagramEyebrow: 'TRUMAN’S CONTAINMENT CHOICE • JUNE 1948',
        diagramTitle: 'Force Risks World War Three; Air Lanes Dare Stalin',
        topBeats: [
          { text: 'Retreat = destroys US Containment credibility', bg: '#381218', stroke: '#F87171', col: '#FCA5A5', bold: false },
          { text: 'Armoured tanks = firing first risks WW3', bg: '#261D10', stroke: '#FBBF24', col: '#FDE68A', bold: false },
          { text: '3 air lanes = legal 1945 treaty corridors', bg: '#0E241E', stroke: '#34D399', col: '#A7F3D0', bold: true },
        ],
        clashBanner: 'WHY UNARMED CARGO PLANES CHECKMATED STALIN',
        leftCard: {
          eyebrow: 'ARMOURED CONVOY',
          title: 'High Escalation Risk',
          verb: 'US pushes through roads:',
          lines: ['Allies fire first at checkpoints', 'Huge Soviet army outnumbered US', 'Nuclear standoff triggers war'],
        },
        centerLabel: ['AIR', 'TRAP'],
        rightCard: {
          eyebrow: 'OPERATIONS VITTLES & PLAINFARE',
          title: '3 Unarmed Corridors',
          verb: 'Force decision onto Moscow:',
          lines: ['US & RAF flew food + coal', 'Shooting food planes looked evil', 'Stalin backed down without firing'],
        },
        outcomeBar: 'OUTCOME: STALIN REFUSED TO FIRE — CONTAINMENT HELD WITHOUT WAR',
        clauses: [
          {
            bullet: 'Retreating from Berlin ruined containment',
            spoken:
              'Now Heading Two. Abandoning West Berlin would shatter Truman’s Containment pledge across Western Europe.',
          },
          {
            bullet: 'Sending armoured tanks risked World War III',
            spoken:
              'Yet smashing Soviet roadblocks with armed tanks risked firing the opening shots of World War Three.',
          },
          {
            bullet: 'Three 1945 air corridors offered legal route',
            spoken:
              'Instead, Truman and Britain launched Operations Vittles and Plainfare down three twenty-mile air corridors guaranteed in nineteen-forty-five.',
          },
          {
            bullet: 'Unarmed planes forced Stalin into firing',
            spoken:
              'By flying unarmed coal and flour planes, America dared Stalin to murder food pilots—turning containment into peaceful deterrence.',
          },
        ],
      },
      {
        id: 'slide_3_airlift',
        kind: 'split',
        visualMode: 'caviglioli_stat_split',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2B • TEMPELHOF SCALE & VICTORY (1948–49)',
        chapter: '3. 277,000 Flights & 62-Second Landings Beat the Siege',
        voiceKey: 'yt_teacher_male',
        image: '/images/upgraded/gcse-cw-cme/cw_l3_berlin_airlift_tempelhof_runway_1948.jpg',
        credit: 'C-54 Skymasters Unloading at Tempelhof Airfield, Berlin (1948) • Public Domain USAF',
        tag: 'HEADING 2B • 324 DAYS',
        heading: 'One Plane Every 62s',
        diagramEyebrow: 'OPERATION VITTLES & PLAINFARE • 1948–1949',
        diagramTitle: 'Industrial Logistics Kept 2.1M Berliners Alive',
        statBig: '1/62s',
        statFontSize: 56,
        statTitle: 'PEAK TEMPO',
        statLines: ['277,000+ Allied flights', '2.3 million tons flown', '12 May 1949: siege cut'],
        whyTitle: 'WHO WON HEARTS & MINDS?',
        whyBody: 'Candy Bombers & 4-hour winter resolve',
        splitBanner: 'HOW ALLIED LOGISTICS BROKE THE 324-DAY BLOCKADE',
        leftSplit: {
          badge: 'TEMPELHOF, GATOW & TEGEL',
          title: 'Non-Stop Air Bridge',
          bullets: ['30-minute unload turnarounds', 'Candy Bombers dropped sweets', 'Coal warmed icy Berlin winter'],
        },
        rightSplit: {
          badge: '12 MAY 1949 RETREAT',
          title: 'Stalin Lifted Siege',
          bullets: ['Air bridge beat Soviet gamble', 'West counter-blocked East trade', 'USSR suffered PR humiliation'],
        },
        clauses: [
          {
            bullet: '277,000 flights hauled 2.3 million tons',
            spoken:
              'Over three hundred and twenty-four days, US and British crews flew two hundred and seventy-seven thousand sorties carrying two point three million tons.',
          },
          {
            bullet: 'Easter Parade hit one plane every 62s',
            spoken:
              'During the Easter Parade push, cargo planes touched down at Tempelhof every sixty-two seconds around the clock.',
          },
          {
            bullet: 'Berliners endured winter; pilots dropped sweets',
            spoken:
              'Berliners survived on four hours of daily electricity, while Candy Bomber pilots parachuted chocolate bars to cheering children.',
          },
          {
            bullet: '12 May 1949: Stalin lifted failed blockade',
            spoken:
              'Stung by a Western counter-blockade and total propaganda defeat, Stalin quietly lifted the blockade on twelve May nineteen-forty-nine.',
          },
        ],
      },
      {
        id: 'slide_4_fallout',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 3 OF 3 • NATO & TWO GERMANYS (1949)',
        chapter: '4. Consequences: NATO Alliance & Divided Germany (1949)',
        voiceKey: 'yt_teacher_male',
        image: '/images/gcse_cold_war/truman_signing_nato_1949.jpg',
        credit: 'President Truman Signing the North Atlantic Treaty (4 April 1949) • Public Domain',
        tag: 'HEADING 3 • APR–OCT 1949',
        heading: 'NATO & Two Germanys',
        diagramEyebrow: 'LONG-TERM CONSEQUENCES • 1949',
        diagramTitle: 'Crisis Locked In Military Blocs & Divided Germany',
        topBeats: [
          { text: '4 Apr 1949: 12 Western nations founded NATO', bg: '#132136', stroke: '#38BDF8', col: '#BAE6FD', bold: true },
          { text: 'May 1949: West Germany (FRG) born democratic', bg: '#0E241E', stroke: '#34D399', col: '#A7F3D0', bold: false },
          { text: 'Oct 1949: Stalin formed East Germany (GDR)', bg: '#381218', stroke: '#F87171', col: '#FCA5A5', bold: false },
        ],
        clashBanner: 'EUROPE PERMANENTLY POLARISED INTO RIVAL ARMED BLOCS',
        leftCard: {
          eyebrow: 'WEST • APRIL–MAY 1949',
          title: 'NATO & West Germany',
          verb: 'Collective security forged:',
          lines: ['Article 5: attack one = all', 'USA anchored Western Europe', 'FRG capital set in Bonn'],
        },
        centerLabel: ['COLD', 'SPLIT'],
        rightCard: {
          eyebrow: 'EAST • OCTOBER 1949+',
          title: 'East Germany & Pact',
          verb: 'Soviet bloc hardened:',
          lines: ['GDR established Oct 1949', 'FRG joined NATO in 1955', 'USSR formed Warsaw Pact 1955'],
        },
        outcomeBar: 'CONSEQUENCE: COOPERATION OVER — GERMANY SPLIT FOR 41 YEARS (TO 1990)',
        clauses: [
          {
            bullet: 'April 1949: 12 nations formed NATO pact',
            spoken:
              'Finish at Heading Three. Shaken by Stalin’s siege, twelve Western nations signed the North Atlantic Treaty—NATO—on four April nineteen-forty-nine.',
          },
          {
            bullet: 'May 1949: democratic West Germany (FRG)',
            spoken:
              'One month later, the three Western zones formally united as the democratic Federal Republic of Germany—West Germany.',
          },
          {
            bullet: 'October 1949: Soviet East Germany (GDR)',
            spoken:
              'Stalin retaliated in October nineteen-forty-nine by creating the communist German Democratic Republic in the East.',
          },
          {
            bullet: '1955 FRG NATO entry spurred Warsaw Pact',
            spoken:
              'Allied wartime cooperation was dead, locking Germany and Europe into two armed camps—eventually prompting the nineteen-fifty-five Warsaw Pact.',
          },
        ],
      },
      {
        id: 'examiner_trap',
        kind: 'examiner',
        visualMode: 'grade_compare',
        crumbStep: 4,
        noteSectionLabel: 'EXAMINER MARK-SCHEME UPGRADE • PAUSE TO SCREENSHOT',
        chapter: '5. Examiner Trap: Grade 4 vs Grade 9 Model Answer',
        voiceKey: 'yt_examiner',
        credit: 'Examiner Diagnostic • Grade 4 vs Grade 9 Causation & Consequence',
        tag: 'EXAMINER TRAP • GRADE 4 VS GRADE 9',
        heading: 'Explain Political Fallout',
        pureSilence: true,
        examStem: 'What caused the Berlin Blockade (1948–49) — and how did the Airlift reshape the Cold War?',
        grade4Text: 'Stalin blocked Berlin roads in 1948 so America and Britain flew planes carrying food until Stalin stopped.',
        grade4Verdict: 'DESCRIBES AIRLIFT ONLY — MISSES CURRENCY & 1949 SPLIT',
        grade9Part1: 'Sparked by the 1948 Deutschmark, unarmed air corridors defeated Stalin’s siege without war,',
        grade9Part2: 'driving NATO’s creation in April 1949 and splitting Germany into FRG & GDR.',
        grade9Verdict: 'LINKS TRIGGER → CONTAINMENT → PERMANENT BLOC SPLIT',
        clauses: [
          {
            bullet: 'Trap: narrating planes without 1949 fallout',
            spoken: 'Examiner Trap. Far too many students describe planes landing food and stop as soon as Stalin lifts the blockade.',
          },
          {
            bullet: 'Connect Deutschmark fear to deterrence trap',
            spoken: 'For full marks, trace Stalin’s fear of the nineteen-forty-eight Deutschmark through Truman’s non-violent air deterrence,',
          },
          {
            bullet: 'Conclude with NATO & FRG/GDR division',
            spoken: 'then prove consequence: how victory produced NATO and two permanent German states in nineteen-forty-nine.',
          },
        ],
      },
      {
        id: 'recall_check',
        kind: 'recall',
        chapter: '5-Second Active Recall Check',
        question: 'Which 20 June 1948 Western move triggered Stalin’s blockade—and which two 1949 bodies locked Europe’s division?',
        answer: 'Deutschmark • NATO & FRG/GDR (1949)',
        feedback: 'The June 1948 Deutschmark triggered the blockade; defeating it spurred NATO and divided Germany into FRG & GDR.',
        pureSilence: true,
      },
      {
        id: 'endcard',
        kind: 'endcard',
        pureSilence: true,
      },
    ],
  },

  // =========================================================================
  // WAVE 1.4: Edexcel & AQA Medicine — John Snow & 1854 Soho Cholera
  // =========================================================================
  wave1_john_snow_1854: {
    id: 'wave1_john_snow_1854',
    unitId: 'edexcel_medicine',
    boardMode: 'shared_enquiry',
    mastheadBadge: 'GCSE HISTORY • MEDICINE & HEALTH',
    hookBadge: 'GCSE KEY ENQUIRY  •  EDEXCEL & AQA',
    outFolder: 'V3_2_Medicine_John_Snow_Cholera_1854',
    scoreFile: 'edexcel_medicine_unit_cover_score.mp3',
    playlistOverride: 'GCSE History (Edexcel & AQA): Medicine in Britain c1250–Present',
    headerTitle: 'John Snow & 1854 Cholera: Pump, Brewery & Limits',
    examQuestion: 'Why was John Snow’s 1854 cholera study a turning point — and why was change still slow?',
    breadcrumbs: [
      { id: 1, label: '1. MIASMA' },
      { id: 2, label: '2. SPOT MAP' },
      { id: 3, label: '3. LIMITS' },
      { id: 4, label: '4. EXAM' },
    ],
    nextCardTitle: 'NEXT: WEIMAR KT1',
    nextCardSub: 'Origins, Crises & Stresemann',
    endcardSub: 'Full Medicine quizzes, primary sources & studio audio',
    endcardBoard: 'Edexcel 1HI0/11 & AQA 8145/2A/A',
    youtubeTitle: 'John Snow & 1854 Cholera: Broad Street Pump, Brewery Clue & Limits | GCSE Medicine (2027)',
    youtubeDescriptionLead:
      'Master the key GCSE Medicine enquiry "Why was John Snow’s 1854 cholera study a turning point — and why was change still slow?" in under 3 minutes — miasma orthodoxy, Broad Street Spot Map, the 0/70 Lion Brewery anomaly, Grand Experiment water companies, missing Germ Theory (1861), and the 1875 Public Health Act.',
    examBoardMapping: [
      '• Pearson Edexcel 1HI0/11 (Medicine in Britain): Q4 12m "Explain why..." & Q5/6 16+4 SPaG "How far do you agree?"',
      '• AQA 8145/2A/A (Britain: Health and the People): Q2 8m "Explain the significance of..." & Q4 16+4 SPaG Factors essay',
    ],
    pinnedComment:
      'Quick GCSE Recall Check: Explain how BOTH the Broad Street spot map AND the 0/70 Lion Brewery clue proved cholera spread by water—and why officials still delayed national sewers until after 1858–75. Write your 2-sentence answer below, then revise at https://historystep.co.uk/edexcel-medicine/',
    thumb: {
      image: '/images/edexcel_medicine/kt3/med_kt3_l5_cameo_john_snow_1856.jpg',
      position: 'top',
      line1: 'JOHN SNOW',
      line2: '& CHOLERA',
      badge: '1854',
    },
    relatedShorts: [
      {
        videoId: 'qlTCbFoeYv0',
        status: 'SCHEDULED_2026-12-15',
        title: "Why Zero Beer Workers Died in Soho's 1854 Plague",
        bridgeCue: '↓ Full John Snow 1854 Lesson',
      },
    ],
    samplePlan: [
      { name: '01_hook_exam_question_00s.png', segId: 'hook_exam_stem', clauseIdx: 0 },
      { name: '02_hook_3_note_headings.png', segId: 'hook_exam_stem', clauseIdx: 2 },
      { name: '03_slide1_miasma_domino.png', segId: 'slide_1_miasma', clauseIdx: 3 },
      { name: '04_slide2_spotmap_stat.png', segId: 'slide_2_spotmap', clauseIdx: 3 },
      { name: '05_slide3_pump_clash.png', segId: 'slide_3_pump', clauseIdx: 3 },
      { name: '06_slide4_limits_clash.png', segId: 'slide_4_limits', clauseIdx: 3 },
      { name: '07_examiner_grade4_vs_9.png', segId: 'examiner_trap', clauseIdx: 2 },
      { name: '08_recall_countdown.png', recallOffset: 0.5 },
      { name: '09_recall_model_answer.png', recallOffset: 6.5 },
    ],
    segments: [
      {
        id: 'hook_exam_stem',
        kind: 'split',
        visualMode: 'hook_exam_map',
        crumbStep: 0,
        noteSectionLabel: 'SETUP • WRITE YOUR 3 NOTE HEADINGS',
        chapter: '00:00 Exam Question & 3-Heading Note Map',
        voiceKey: 'yt_teacher_male',
        image: '/images/edexcel_medicine/kt3/med_kt3_l5_cameo_john_snow_1856.jpg',
        insetPosition: 'top',
        credit: 'Dr John Snow Photograph (c. 1856) • Public Domain',
        tag: 'START YOUR NOTES HERE',
        heading: 'Today’s Key Enquiry',
        preMythBannerText: '3 NOTE-TAKING HEADINGS TO ANSWER THIS ENQUIRY',
        mythBannerText: 'COMMON MISTAKE: THINKING THE PUMP HANDLE CONVERTED LONDON',
        pillars: [
          { num: '1', title: 'MIASMA GRIP', sub: '500 dead & bad-air orthodoxy', col: '#FBBF24', bg: '#251E10' },
          { num: '2', title: 'SPOT & BREWERY', sub: '0/70 deaths & handle removed', col: '#38BDF8', bg: '#0E2236' },
          { num: '3', title: 'WHY SLOW?', sub: 'No Germ Theory & sewer cost', col: '#F87171', bg: '#2B1117' },
        ],
        clauses: [
          {
            bullet: 'Enquiry: turning point vs slow change',
            spoken:
              'Look at today’s key GCSE Medicine enquiry: why was John Snow’s work in eighteen-fifty-four a turning point—and why did change remain slow?',
          },
          {
            bullet: 'Pump handle alone didn’t transform Britain',
            spoken:
              'Avoid the trap of claiming taking off one pump handle instantly convinced Victorian Britain to build clean sewers.',
          },
          {
            bullet: 'Copy these 3 headings across your page',
            spoken:
              'Write these three headings across your page right now: Miasma Grip, Spot Map and Brewery, and Why Change Was Slow.',
          },
        ],
      },
      {
        id: 'slide_1_miasma',
        kind: 'split',
        visualMode: 'caviglioli_domino',
        crumbStep: 1,
        noteSectionLabel: 'HEADING 1 OF 3 • 1854 SOHO OUTBREAK & MIASMA',
        chapter: '1. 1854 Soho Outbreak & Miasma Orthodoxy',
        voiceKey: 'yt_teacher_male',
        image: '/images/court_for_king_cholera.png',
        credit: 'A Court for King Cholera (Punch Cartoon, 1852) • Public Domain',
        tag: 'HEADING 1 • AUG 1854',
        heading: 'The Grip of Miasma',
        diagramEyebrow: 'VICTORIAN PUBLIC HEALTH • 1848–1854',
        diagramTitle: 'Why Doctors & Parliament Blamed Bad Air',
        insetTitle: 'King Cholera Cartoon',
        insetMeta: 'Punch satire on London slums, 1852',
        linkHeading: 'SNOW’S CENTRAL PROBLEM',
        linkLines: ['Without microscopes', 'showing cholera germs,', 'miasma seemed obvious', 'in stinking slums.'],
        dominoSteps: [
          {
            num: '1',
            badge: '1831–54',
            title: 'Repeated Cholera Epidemics',
            detail: 'Watery diarrhoea killed victims inside 24 hours',
            col: '#FBBF24',
            fill: '#231D0F',
          },
          {
            num: '2',
            badge: 'MIASMA',
            title: 'Official Miasma Orthodoxy',
            detail: 'Edwin Chadwick blamed rotting waste fumes in air',
            col: '#FB923C',
            fill: '#29170D',
          },
          {
            num: '3',
            badge: 'LAISSEZ-FAIRE',
            title: 'Weak 1848 Public Health Act',
            detail: 'Voluntary local boards ignored costly clean pipes',
            col: '#38BDF8',
            fill: '#0E2133',
          },
          {
            num: '4',
            badge: 'AUG 1854',
            title: '500+ Dead in Ten-Day Soho Crisis',
            detail: 'Broad Street collapsed; Dr Snow walked every door',
            col: '#F87171',
            fill: '#2B1117',
          },
        ],
        clauses: [
          {
            bullet: 'Victorian doctors blamed miasma (bad air)',
            spoken:
              'Head to Heading One. When cholera returned in eighteen-fifty-four, Britain’s medical establishment firmly blamed miasma—poisonous bad air rising from rotting filth.',
          },
          {
            bullet: '1848 Health Act was weak & voluntary',
            spoken:
              'Parliament’s eighteen-forty-eight Public Health Act left councils free to ignore sanitation rather than tax ratepayers.',
          },
          {
            bullet: 'Over 500 died round Broad Street',
            spoken:
              'In late August eighteen-fifty-four, over five hundred Soho residents died in just ten terrifying days near Broad Street.',
          },
          {
            bullet: 'Snow doubted air & tested water hypothesis',
            spoken:
              'Anaesthetist John Snow noticed cholera struck the stomach first—not the lungs—convincing him poisoned water carried the killer.',
          },
        ],
      },
      {
        id: 'slide_2_spotmap',
        kind: 'split',
        visualMode: 'caviglioli_stat_split',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2 OF 3 • SPOT MAP & BREWERY ANOMALY',
        chapter: '2. Broad Street Spot Map & The 0/70 Lion Brewery Clue',
        voiceKey: 'yt_teacher_male',
        image: '/images/snow_cholera_map.jpg',
        credit: 'Dr John Snow’s Soho Cholera Spot Map (1854/55) • Public Domain',
        tag: 'HEADING 2 • EVIDENCE 1854',
        heading: 'Spot Map & Brewery Clue',
        diagramEyebrow: 'DOOR-TO-DOOR SCIENTIFIC PROOF • SOHO 1854',
        diagramTitle: 'Clusters Pointed to One Pump — Except Next Door',
        statBig: '0/70',
        statFontSize: 70,
        statTitle: 'BREWERY DEATHS',
        statLines: ['70 men next to pump', 'Identical Soho air', 'Drank malt beer only'],
        whyTitle: 'WHY DID BREWERS SURVIVE?',
        whyBody: 'Free beer & private well beat Soho air',
        splitBanner: 'HOW EMPIRICAL OBSERVATION SHATTERED MIASMA',
        leftSplit: {
          badge: 'SPOT MAP CLUSTERING',
          title: 'Broad Street Bullseye',
          bullets: ['Black bars mapped 500+ dead', 'Outlying case drank cart water', 'Isolated one contaminated pump'],
        },
        rightSplit: {
          badge: 'THE LION BREWERY',
          title: 'Zero Deaths Next Door',
          bullets: ['70 workers breathed Soho air', 'Never touched Broad St water', 'Proved water—not air—killed'],
        },
        clauses: [
          {
            bullet: 'Spot map centred deaths on one pump',
            spoken:
              'Now Heading Two. Snow mapped every Soho death door-to-door, revealing tight black bars clustering unmistakably around the Broad Street water pump.',
          },
          {
            bullet: 'Outliers even drank Broad Street water',
            spoken:
              'Even victims miles away in Hampstead had carted Broad Street pump water home because they liked its taste.',
          },
          {
            bullet: '0 of 70 Lion Brewery workers died',
            spoken:
              'Crucially, seventy men working inside the Lion Brewery right beside the pump suffered zero cholera deaths.',
          },
          {
            bullet: 'Free malt beer & private well spared them',
            spoken:
              'Breathing identical Soho air yet paid in malt beer from their own private well, the brewers proved air wasn’t killing anyone.',
          },
        ],
      },
      {
        id: 'slide_3_pump',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2B • PUMP HANDLE & SOUTH LONDON EXPERIMENT',
        chapter: '3. Removing the Handle & South London’s Water Experiment',
        voiceKey: 'yt_teacher_male',
        image: '/images/snow_treatise_page_42_brewery.jpg',
        credit: 'Dr John Snow’s Treatise Page 42 (Lion Brewery Testimony, 1855) • Public Domain',
        tag: 'HEADING 2B • 8 SEPT 1854',
        heading: 'Handle & Water Survey',
        diagramEyebrow: '8 SEPTEMBER 1854 + GRAND EXPERIMENT',
        diagramTitle: 'Inspecting the Well & Comparing Water Companies',
        topBeats: [
          { text: '8 Sept: Vestry removed pump handle', bg: '#0E241E', stroke: '#34D399', col: '#A7F3D0', bold: true },
          { text: 'Excavation found cesspit 3ft from well', bg: '#261D10', stroke: '#FBBF24', col: '#FDE68A', bold: false },
          { text: 'South London Table IX tracked 300,000 homes', bg: '#132136', stroke: '#38BDF8', col: '#BAE6FD', bold: false },
        ],
        clashBanner: 'SNOW’S SOUTH LONDON NATURAL EXPERIMENT (TABLE IX, 1854)',
        leftCard: {
          eyebrow: 'SOUTHWARK & VAUXHALL CO.',
          title: 'Sewage-Tainted Pipes',
          verb: 'Drew downstream near Battersea:',
          lines: ['Raw sewage entered intake', '315 dead / 10,000 homes', '8.5× higher death rate'],
        },
        centerLabel: ['WATER', 'PROOF'],
        rightCard: {
          eyebrow: 'LAMBETH WATER CO.',
          title: 'Clean Upstream Pipes',
          verb: 'Moved upstream to Thames Ditton:',
          lines: ['Clean intake above drains', '37 dead / 10,000 homes', 'Same air, far safer water'],
        },
        outcomeBar: 'TURNING POINT: STATISTICAL PROOF OF WATERBORNE DISEASE BEFORE GERMS',
        clauses: [
          {
            bullet: '8 Sept: handle removed; cesspit leaked in',
            spoken:
              'On eight September, Snow persuaded local officials to unbolt the pump handle—and digging later exposed a baby’s cesspit leaking straight into the well.',
          },
          {
            bullet: 'Grand Experiment studied 300,000 London homes',
            spoken:
              'Next, Snow’s Grand Experiment compared South London houses served along the very same streets by two rival water companies.',
          },
          {
            bullet: 'Sewage-pipe homes died 8.5× more often',
            spoken:
              'Homes drinking Southwark and Vauxhall’s sewage-polluted downstream water died eight and a half times more often than clean upstream Lambeth customers.',
          },
          {
            bullet: 'Snow pioneered modern epidemiological mapping',
            spoken:
              'Without seeing a single microbe, Snow forged modern epidemiology—linking statistics and mapping to isolate how disease spreads.',
          },
        ],
      },
      {
        id: 'slide_4_limits',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 3 OF 3 • WHY CHANGE REMAINED SLOW',
        chapter: '4. Why Officials Resisted Snow Until 1858–1875',
        voiceKey: 'yt_teacher_male',
        image: '/images/snow_grand_experiment_table_1854.jpg',
        credit: 'Snow’s Table IX: Water Companies Death Comparison (1855) • Public Domain',
        tag: 'HEADING 3 • 1854–75',
        heading: 'Why Change Was Slow',
        diagramEyebrow: 'RESISTANCE & DELAYED REFORM • 1854–1875',
        diagramTitle: 'No Germ Theory & High Costs Delayed Sewers',
        topBeats: [
          { text: '1855 Board of Health rejected Snow’s report', bg: '#381218', stroke: '#F87171', col: '#FCA5A5', bold: true },
          { text: 'No microscopic Germ Theory until Pasteur 1861', bg: '#261D10', stroke: '#FBBF24', col: '#FDE68A', bold: false },
          { text: '1858 Great Stink & 1875 Act forced action', bg: '#0E241E', stroke: '#34D399', col: '#A7F3D0', bold: false },
        ],
        clashBanner: 'FOUR BARRIERS BLOCKED IMMEDIATE ACTION AFTER 1854',
        leftCard: {
          eyebrow: 'SCIENTIFIC & MENTAL LIMITS',
          title: 'No Invisible Germ Proof',
          verb: 'Why experts stayed sceptical:',
          lines: ['Showed link, not the germ', 'Pasteur Germ Theory: 1861', 'Koch isolated cholera: 1883'],
        },
        centerLabel: ['SLOW', 'SHIFT'],
        rightCard: {
          eyebrow: 'MONEY & POLITICS',
          title: 'Tax & Laissez-Faire',
          verb: 'What finally broke deadlock:',
          lines: ['Firms denied blame over cost', '1858 Stink funded Bazalgette', '1875 Act forced council action'],
        },
        outcomeBar: 'CONSEQUENCE: FULL REFORM NEEDED PASTEUR’S SCIENCE & 1875 COMPULSION',
        clauses: [
          {
            bullet: '1855 Board of Health rejected Snow’s findings',
            spoken:
              'Finish at Heading Three. Despite clear numbers, Britain’s General Board of Health formally rejected Snow’s report in eighteen-fifty-five.',
          },
          {
            bullet: 'Snow lacked microscope proof until 1861',
            spoken:
              'Snow could not explain what tiny agent poisoned the water; Pasteur’s Germ Theory only arrived in eighteen-sixty-one, and Koch spotted the cholera bacterium in eighty-three.',
          },
          {
            bullet: 'Water firms & rate-payers fought sewer taxes',
            spoken:
              'Meanwhile, water companies fiercely denied blame to avoid costly filter beds while laissez-faire councils fought higher sewer rates.',
          },
          {
            bullet: '1858 Stink & 1875 Act sealed national reform',
            spoken:
              'Only the eighteen-fifty-eight Great Stink funded Bazalgette’s London sewers—culminating in the compulsory eighteen-seventy-five Public Health Act.',
          },
        ],
      },
      {
        id: 'examiner_trap',
        kind: 'examiner',
        visualMode: 'grade_compare',
        crumbStep: 4,
        noteSectionLabel: 'EXAMINER MARK-SCHEME UPGRADE • PAUSE TO SCREENSHOT',
        chapter: '5. Examiner Trap: Grade 4 vs Grade 9 Model Answer',
        voiceKey: 'yt_examiner',
        credit: 'Examiner Diagnostic • Medical Breakthroughs & Limits',
        tag: 'EXAMINER TRAP • GRADE 4 VS GRADE 9',
        heading: 'Balance Breakthrough & Limits',
        pureSilence: true,
        examStem: 'Why was John Snow’s 1854 cholera study a turning point — and why was change still slow?',
        grade4Text: 'John Snow drew a map of Soho and took the handle off the Broad Street pump so people stopped dying of cholera.',
        grade4Verdict: 'ONE ANECDOTE ONLY — IGNORES BREWERY & LIMITS',
        grade9Part1: 'Snow’s spot map, 0/70 brewery clue, and Grand Experiment disproved miasma locally,',
        grade9Part2: 'yet reform waited until Germ Theory (1861), new sewers & the 1875 Act.',
        grade9Verdict: 'WEIGHS METHODOLOGICAL TURNING POINT VS BARRIERS',
        clauses: [
          {
            bullet: 'Trap: stopping at the Broad Street handle',
            spoken: 'Examiner Trap. Too many essays tell the Broad Street pump story and claim Snow ended Victorian cholera overnight.',
          },
          {
            bullet: 'Pair brewery proof with statistical method',
            spoken: 'To hit Grade Nine, weigh both halves: pair the brewery anomaly and Grand Experiment as a statistical breakthrough,',
          },
          {
            bullet: 'Explain 1855 rejection & missing Germ Theory',
            spoken: 'against why change dragged until Germ Theory, the Great Stink, and the eighteen-seventy-five Act.',
          },
        ],
      },
      {
        id: 'recall_check',
        kind: 'recall',
        chapter: '5-Second Active Recall Check',
        question: 'How did the 0/70 Lion Brewery clue disprove miasma—and what 1861 breakthrough finally explained Snow’s discovery?',
        answer: 'Free Beer / Well • Pasteur’s Germ Theory',
        feedback: 'Brewers breathed Soho air yet avoided Broad St water; Pasteur’s 1861 Germ Theory proved microbes.',
        pureSilence: true,
      },
      {
        id: 'endcard',
        kind: 'endcard',
        pureSilence: true,
      },
    ],
  },
};
