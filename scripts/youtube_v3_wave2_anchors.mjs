/**
 * scripts/youtube_v3_wave2_anchors.mjs
 *
 * Canonical V3.2 Cloud-TTS Anchor Lesson specifications for Wave 2
 * matching the 17–20 Dec 2026 scheduled V4 Shorts:
 *   - wave2_bloody_code_1815   (Crime & Punishment: Bloody Code 1688–1861)  -> Short G2KXkliKve0
 *   - wave2_penicillin_1928    (Medicine: Penicillin 1928–1945)              -> Short ZLZMT72gsaI
 *   - wave2_babington_plot_1586(Elizabethan: Babington Plot & Mary 1586–87)  -> Short o37_1scdZGY
 *   - wave2_cuban_missile_1962 (Cold War: Cuban Missile Crisis 1962)         -> Short oQrzw2USzzU
 *
 * Every image MUST be 100% PD / CC0 / OGL / CC-BY-4.0 (0 CC BY-SA, 0 AI imagery)
 * and visually verified via `read_file`. Zero "Charter" terminology drift.
 */

export const WAVE2_ANCHOR_LESSONS = {
  // =========================================================================
  // WAVE 2.1: GCSE Crime & Punishment — The Bloody Code (1688–1861)
  // =========================================================================
  wave2_bloody_code_1815: {
    id: 'wave2_bloody_code_1815',
    unitId: 'crime_punishment',
    boardMode: 'shared_enquiry',
    mastheadBadge: 'GCSE HISTORY • CRIME & PUNISHMENT',
    hookBadge: 'GCSE KEY ENQUIRY  •  EDEXCEL & OCR',
    outFolder: 'V3_2_Crime_Bloody_Code_1688_1861',
    scoreFile: 'crime_punishment_unit_cover_score.mp3',
    playlistOverride: 'GCSE History (Edexcel 1HI0): Crime & Punishment in Britain c1000–Present',
    headerTitle: 'The Bloody Code (1688–1861): Why Harsh Laws Failed',
    examQuestion: 'Why did the Bloody Code fail to reduce crime by 1815?',
    breadcrumbs: [
      { id: 1, label: '1. LAWS' },
      { id: 2, label: '2. JURIES' },
      { id: 3, label: '3. REFORM' },
      { id: 4, label: '4. EXAM' },
    ],
    nextCardTitle: 'NEXT: PENICILLIN 1928',
    nextCardSub: 'Fleming, Oxford & WWII Factories',
    endcardSub: 'Full Crime & Punishment sources, quizzes & studio audio',
    endcardBoard: 'Edexcel 1HI0/10 & OCR GCSE History',
    youtubeTitle: 'Why Did the Bloody Code Fail? (1688–1861) | Edexcel & OCR GCSE Crime & Punishment (2027)',
    youtubeDescriptionLead:
      'Master the GCSE Crime & Punishment enquiry "Why did the Bloody Code fail to reduce crime by 1815?" in under 3 minutes — rising from 50 to 222 hanging offences, jury nullification at the Old Bailey, rowdy Tyburn crowds, and Peel’s 1820s–1861 repeals.',
    examBoardMapping: [
      '• Pearson Edexcel 1HI0/10 (Crime & Punishment c1000–Present): Q3 4m similarity/difference, Q4 12m "Explain why..." & Q5/6 16m evaluation',
      '• OCR GCSE History B (Crime & Punishment c1250–Present): 18th/19th-century punishment & prison reform essays',
    ],
    pinnedComment:
      'Quick GCSE Recall Check: Why did rising the number of hanging offences to over 200 actually lead MORE petty thieves to walk free at the Old Bailey? Write your 2-sentence explanation below, then test yourself at https://historystep.co.uk/gcse-crime-punishment-c1000-present/',
    thumb: {
      image: '/images/crime_punishment/kt3_tyburn_public_execution_hogarth.jpg',
      position: 'center',
      line1: 'BLOODY',
      line2: 'CODE',
      badge: '1815',
    },
    relatedShorts: [
      {
        videoId: 'G2KXkliKve0',
        status: 'SCHEDULED_2026-12-17',
        title: 'Why England Had 200 Hanging Crimes by 1815',
        bridgeCue: '↓ Full Bloody Code (1688–1861) Lesson',
      },
    ],
    samplePlan: [
      { name: '01_hook_exam_question_00s.png', segId: 'hook_exam_stem', clauseIdx: 0 },
      { name: '02_hook_3_note_headings.png', segId: 'hook_exam_stem', clauseIdx: 2 },
      { name: '03_slide1_property_domino.png', segId: 'slide_1_laws', clauseIdx: 3 },
      { name: '04_slide2_tyburn_stat.png', segId: 'slide_2_tyburn', clauseIdx: 3 },
      { name: '05_slide3_peel_clash.png', segId: 'slide_3_reform', clauseIdx: 3 },
      { name: '06_slide4_prisons_split.png', segId: 'slide_4_prisons', clauseIdx: 3 },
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
        image: '/images/crime_punishment/kt3_tyburn_public_execution_hogarth.jpg',
        insetPosition: 'center',
        credit: 'William Hogarth: The Idle ’Prentice Executed at Tyburn (1747) • Public Domain',
        tag: 'START YOUR NOTES HERE',
        heading: 'Today’s Key Enquiry',
        preMythBannerText: '3 NOTE-TAKING HEADINGS TO ANSWER THIS ENQUIRY',
        mythBannerText: 'COMMON MISTAKE: ONLY LISTING PETTY CRIMES THAT CARRIED DEATH',
        pillars: [
          { num: '1', title: 'PROPERTY LAWS', sub: '50 → 222 hanging offences', col: '#FBBF24', bg: '#251E10' },
          { num: '2', title: 'JURY REBELLION', sub: 'Acquittals & Tyburn crowds', col: '#38BDF8', bg: '#0E2236' },
          { num: '3', title: 'PEEL & PRISONS', sub: '1820s repeals & Pentonville', col: '#34D399', bg: '#0B2B22' },
        ],
        clauses: [
          {
            bullet: 'Enquiry: why did Bloody Code fail?',
            spoken:
              'Look at today’s key GCSE enquiry: why did the Bloody Code fail to reduce crime by eighteen-fifteen?',
          },
          {
            bullet: 'Avoid only listing petty hanging crimes',
            spoken:
              'Most students stall at Grade Four by listing odd laws like stealing sheep or cutting trees without explaining why hanging broke down.',
          },
          {
            bullet: 'Copy these 3 headings across your page',
            spoken:
              'Write these three headings across your page right now: Property Laws, Jury Rebellion, and Peel and Prisons.',
          },
        ],
      },
      {
        id: 'slide_1_laws',
        kind: 'split',
        visualMode: 'caviglioli_domino',
        crumbStep: 1,
        noteSectionLabel: 'HEADING 1 OF 3 • PROTECTING LAND & PROPERTY (1688–1810)',
        chapter: '1. From 50 to 222 Hanging Offences (1688–1810)',
        voiceKey: 'yt_teacher_male',
        image: '/images/crime_punishment/kt3_bow_street_public_office.jpg',
        insetPosition: 'center',
        credit: 'Bow Street Public Office, London (Ackermann, 1808) • Public Domain',
        tag: 'HEADING 1 • 1688–1810',
        heading: 'Why Laws Multiplied',
        diagramEyebrow: 'CAVIGLIOLI CAUSAL CHAIN • 1688–1815',
        diagramTitle: 'Weak Policing Pushed MPs to Extreme Deterrence',
        insetTitle: 'Bow Street Office',
        insetMeta: 'Small patrols before 1829 Met',
        linkHeading: 'LINK TO KEY ENQUIRY',
        linkLines: ['With no national', 'police force, MPs', 'relied on sheer', 'terror to deter theft.'],
        dominoSteps: [
          {
            num: '1',
            badge: '1688 BASELINE',
            title: '50 Crimes Carried Death',
            detail: '1688 strengthened wealthy landowning MPs',
            col: '#FBBF24',
            fill: '#231D0F',
          },
          {
            num: '2',
            badge: 'PROPERTY FEAR',
            title: 'No National Police Force',
            detail: 'Poaching & town theft looked easy unguarded',
            col: '#FB923C',
            fill: '#29170D',
          },
          {
            num: '3',
            badge: 'PANIC LAWS',
            title: '1723 Black Act Added Dozens',
            detail: 'Poaching deer & cutting trees carried death',
            col: '#38BDF8',
            fill: '#0E2133',
          },
          {
            num: '4',
            badge: '1810 PEAK',
            title: '222 Capital Offences Total',
            detail: 'Critics named this harsh code "Bloody Code"',
            col: '#F87171',
            fill: '#2B1117',
          },
        ],
        clauses: [
          {
            bullet: '1688: around 50 crimes carried death',
            spoken:
              'Head to Heading One. In sixteen-eighty-eight, roughly fifty offences in England carried the death penalty.',
          },
          {
            bullet: 'Wealthy MPs lacked a national police',
            spoken:
              'With zero national police force to patrol towns or estates, wealthy MPs turned to sheer terror to guard their property.',
          },
          {
            bullet: '1723 Black Act criminalised rural acts',
            spoken:
              'Laws like the seventeen-twenty-three Black Act made poaching, smuggling, and damaging trees hanging offences overnight.',
          },
          {
            bullet: 'Peaked at 222 hanging crimes by 1810',
            spoken:
              'By eighteen-ten, Parliament had pushed the total to two hundred and twenty-two capital crimes—earning the nickname the Bloody Code.',
          },
        ],
      },
      {
        id: 'slide_2_tyburn',
        kind: 'split',
        visualMode: 'caviglioli_stat_split',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2 OF 3 • JURIES & TYBURN CROWD FAILURE',
        chapter: '2. Why Courts & Crowds Broke Deterrence',
        voiceKey: 'yt_teacher_male',
        image: '/images/crime_punishment/kt5_old_bailey_courtroom_19c.jpg',
        insetPosition: 'center',
        credit: 'Old Bailey Courtroom, London (Rowlandson & Pugin, 1808) • Public Domain',
        tag: 'HEADING 2 • COURT & GALLOWS',
        heading: 'Deterrence Collapsed',
        diagramEyebrow: 'COURTROOM & SCAFFOLD BACKFIRE',
        diagramTitle: 'Sympathetic Juries & Rowdy Crowds Undercut Fear',
        statBig: '222',
        statFontSize: 72,
        statTitle: 'HANGING LAWS 1810',
        statLines: ['Up from 50 in 1688', 'Over-harsh for juries', 'Cut to 4 crimes by 1861'],
        whyTitle: 'WHY DID HANGING NOT STOP CRIME?',
        whyBody: 'Few arrested; sympathetic juries',
        splitBanner: 'TWO REASONS THE BLOODY CODE BACKFIRED IN PRACTICE',
        leftSplit: {
          badge: 'OLD BAILEY JURIES',
          title: 'Refused to Convict',
          bullets: ['Hated hanging starving kids', 'Undervalued stolen goods', 'Petty thieves walked free'],
        },
        rightSplit: {
          badge: 'TYBURN CROWDS',
          title: 'Carnival Not Fear',
          bullets: ['Crowds hit 50,000 people', 'Drinkers mocked officials', 'Pickpockets worked gallows'],
        },
        clauses: [
          {
            bullet: 'Juries refused to hang petty thieves',
            spoken:
              'Now Heading Two. Inside Old Bailey courtrooms, juries thought hanging someone for stealing a handkerchief was monstrous—so they simply acquitted them.',
          },
          {
            bullet: 'Courts undervalued goods to spare lives',
            spoken:
              'Often juries deliberately valued stolen property below hanging limits, letting obvious thieves walk free or face lesser sentences.',
          },
          {
            bullet: '50,000-strong crowds treated Tyburn as show',
            spoken:
              'Worse, public hangings drew rowdy crowds of fifty thousand people selling pies, drinking gin, and mocking the authorities.',
          },
          {
            bullet: 'Pickpockets thrived beneath the scaffold',
            spoken:
              'Rather than striking moral terror, pickpockets actively worked the distracted crowd right beneath the gallows itself.',
          },
        ],
      },
      {
        id: 'slide_3_reform',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 3 OF 3 • PEEL’S REPEALS & END OF PUBLIC HANGING',
        chapter: '3. Peel’s Legal Reforms & 1868 Prison Switch',
        voiceKey: 'yt_teacher_male',
        image: '/images/crime_punishment/kt3_john_howard_portrait.jpg',
        insetPosition: 'top',
        credit: 'Prison Reformer John Howard (1726–1790, National Portrait Gallery) • Public Domain',
        tag: 'HEADING 3 • 1820s–1868',
        heading: 'From Terror to Certainty',
        diagramEyebrow: 'NEW IDEAS ABOUT PUNISHMENT • 1820–1868',
        diagramTitle: 'Fair Punishments & Policing Replaced Mass Hanging',
        topBeats: [
          { text: 'Reformers urged certainty over rare terror', bg: '#261D10', stroke: '#FBBF24', col: '#FDE68A', bold: false },
          { text: '1820s–30s: Peel scrapped 100+ death laws', bg: '#132136', stroke: '#38BDF8', col: '#BAE6FD', bold: false },
          { text: '1861: 4 capital crimes • 1868: private', bg: '#0E241E', stroke: '#34D399', col: '#A7F3D0', bold: true },
        ],
        clashBanner: 'PUNISHMENT SHIFT • BEFORE 1820 VS AFTER 1861',
        leftCard: {
          eyebrow: 'OLD BLOODY CODE',
          title: 'Terror Without Police',
          verb: 'Punishment by lottery:',
          lines: ['222 crimes risked death', 'Most offenders escaped', 'Rowdy public scaffolds'],
        },
        centerLabel: ['1820s', 'SHIFT'],
        rightCard: {
          eyebrow: 'PEEL’S REFORMS',
          title: 'Policing & Prisons',
          verb: 'Steady, proportional justice:',
          lines: ['1829 Met Police Act', '1861: just 4 death crimes', '1868: hangings inside gaols'],
        },
        outcomeBar: 'CONSEQUENCE: JURIES CONVICTED MORE WHEN SENTENCES FIT CRIMES',
        clauses: [
          {
            bullet: 'Reformers urged certainty over terror',
            spoken:
              'Head to Heading Three. Campaigners like Samuel Romilly argued steady, certain punishment deterred crime far better than rare, brutal executions.',
          },
          {
            bullet: 'Peel repealed over 100 capital laws (1820s)',
            spoken:
              'As Home Secretary in the eighteen-twenties, Robert Peel abolished over a hundred death-penalty offences and created London’s eighteen-twenty-nine Metropolitan Police.',
          },
          {
            bullet: 'By 1861, just 4 capital crimes remained',
            spoken:
              'Further repeals meant that by eighteen-sixty-one only four crimes—including murder and treason—still carried death.',
          },
          {
            bullet: '1868 Act moved hangings inside prisons',
            spoken:
              'Backed by writers like Charles Dickens, the eighteen-sixty-eight Act ended public hangings altogether, moving executions behind prison walls.',
          },
        ],
      },
      {
        id: 'slide_4_prisons',
        kind: 'split',
        visualMode: 'caviglioli_stat_split',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 3B • TRANSPORTATION & PENTONVILLE PRISON',
        chapter: '4. Australia Transportation & Model Prisons (1787–1868)',
        voiceKey: 'yt_teacher_male',
        image: '/images/crime_punishment/kt3_pentonville_aerial_plan_1842.jpg',
        insetPosition: 'center',
        credit: 'Pentonville Model Prison, London (1842 Engraving) • Public Domain',
        tag: 'HEADING 3B • PRISONS',
        heading: 'Prisons Took Over',
        diagramEyebrow: 'ALTERNATIVES TO THE GALLOWS • 1787–1868',
        diagramTitle: 'Australia & New Gaols Replaced Capital Punishment',
        statBig: '160K',
        statFontSize: 64,
        statTitle: 'SENT TO AUSTRALIA',
        statLines: ['Australia 1787–1868', 'Ended after 1851 gold rush', 'Replaced by Model Prisons'],
        whyTitle: 'HOW DID PRISONS CHANGE (1777–1865)?',
        whyBody: 'Howard & Fry reform; then strict',
        splitBanner: 'SEPARATE SYSTEM (1842) VS SILENT SYSTEM (1865)',
        leftSplit: {
          badge: 'SEPARATE • 1842',
          title: 'Pentonville Reform',
          bullets: ['Howard & Fry cut filth', 'Individual cells & Bibles', 'Caused mental breakdowns'],
        },
        rightSplit: {
          badge: 'SILENT • 1865',
          title: 'Hard Labour & Silence',
          bullets: ['1865 Prisons Act backlash', 'Treadwheel & plank beds', 'Pure deterrence over reform'],
        },
        clauses: [
          {
            bullet: '160,000+ convicts sent to Australia (1787–1868)',
            spoken:
              'Finish Heading Three with alternatives to death. From seventeen-eighty-seven, Britain transported over a hundred and sixty thousand convicts to Australia until eighteen-sixty-eight.',
          },
          {
            bullet: 'Howard & Fry exposed filthy private gaols',
            spoken:
              'Meanwhile, reformers John Howard and Elizabeth Fry exposed squalid jails, shaping Peel’s eighteen-twenty-three Gaols Act.',
          },
          {
            bullet: '1842 Pentonville isolated prisoners to reform',
            spoken:
              'Opening in eighteen-forty-two, Pentonville Prison held inmates apart for twenty-three hours daily—cleaning jails yet triggering severe mental breakdowns.',
          },
          {
            bullet: '1865 Prisons Act enforced harsh Silent System',
            spoken:
              'Crime panics then hardened policy under the eighteen-sixty-five Prisons Act: hard labour on the treadwheel, hard fare, and strict silence.',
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
        credit: 'Examiner Diagnostic • Deterrence, Juries & Reform',
        tag: 'EXAMINER TRAP • GRADE 4 VS GRADE 9',
        heading: 'Link Severity to Acquittals',
        pureSilence: true,
        examStem: 'Why did the Bloody Code fail to reduce crime by 1815?',
        grade4Text: 'People were hanged for tiny crimes like pickpocketing, and crowds came to watch at Tyburn instead of being scared.',
        grade4Verdict: 'DESCRIBES FEATURES — MISSES CAUSAL MECHANISM',
        grade9Part1: 'With no national police to catch thieves, 222 death laws forced juries to acquit,',
        grade9Part2: 'while Tyburn crowds failed deterrence until Peel cut hanging & built Met Police.',
        grade9Verdict: 'LINKS LACK OF POLICE + JURY REBELLION + REPEAL → GRADE 9',
        clauses: [
          {
            bullet: 'Trap: describing weird crimes & crowds',
            spoken: 'Examiner Trap. Low-scoring answers describe funny hanging offences or loud Tyburn spectators without explaining why deterrence broke down.',
          },
          {
            bullet: 'Explain jury rebellion & low arrest odds',
            spoken: 'For Grade Nine, prove the paradox: without national policing, brutal laws made sympathetic juries refuse to convict,',
          },
          {
            bullet: 'Contrast lottery terror vs Peel certainty',
            spoken: 'turning executions into a rare lottery that forced Peel to trade cruelty for certain detection and proportional prisons.',
          },
        ],
      },
      {
        id: 'recall_check',
        kind: 'recall',
        chapter: '5-Second Active Recall Check',
        question: 'Why did harsh Bloody Code laws trigger jury acquittals—and how many hanging crimes stayed by 1861?',
        answer: 'Sympathetic Juries • Just 4 Crimes',
        feedback: 'Old Bailey juries refused to sentence petty theft to death; Peel’s reforms cut hanging offences to 4 by 1861.',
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
  // WAVE 2.2: GCSE Medicine Through Time — Penicillin (1928–1945)
  // =========================================================================
  wave2_penicillin_1928: {
    id: 'wave2_penicillin_1928',
    unitId: 'edexcel_medicine',
    boardMode: 'shared_enquiry',
    mastheadBadge: 'GCSE HISTORY • MEDICINE IN BRITAIN',
    hookBadge: 'GCSE KEY ENQUIRY  •  EDEXCEL & AQA',
    outFolder: 'V3_2_Medicine_Penicillin_1928_1945',
    scoreFile: 'edexcel_medicine_unit_cover_score.mp3',
    playlistOverride: 'GCSE History (Edexcel & AQA): Medicine in Britain c1250–Present',
    headerTitle: 'Penicillin (1928–45): Discovery to Mass Production',
    examQuestion: 'Why was penicillin mass-produced by 1944 despite being discovered in 1928?',
    breadcrumbs: [
      { id: 1, label: '1. FLEMING' },
      { id: 2, label: '2. OXFORD' },
      { id: 3, label: '3. WWII USA' },
      { id: 4, label: '4. EXAM' },
    ],
    nextCardTitle: 'NEXT: BABINGTON 1586',
    nextCardSub: 'Walsingham’s Cipher & Mary Stuart',
    endcardSub: 'Full GCSE Medicine quizzes, penicillin sources & timelines',
    endcardBoard: 'Edexcel 1HI0/11 & AQA 8145/2A/A',
    youtubeTitle: 'Penicillin (1928–45): Fleming, Florey, Chain & WWII Mass Production | GCSE Medicine (2027)',
    youtubeDescriptionLead:
      'Master the GCSE Medicine enquiry "Why was penicillin mass-produced by 1944 despite being discovered in 1928?" in under 3 minutes — Alexander Fleming’s St Mary’s Petri dish, Florey, Chain & Heatley’s Oxford freeze-drying, Albert Alexander, and Peoria’s 2.3 million D-Day doses.',
    examBoardMapping: [
      '• Pearson Edexcel 1HI0/11 (Medicine in Britain c1250–Present, KT4): Q4 12m "Explain why..." & Q5/6 16m factors (Science, Team, War, Government)',
      '• AQA 8145/2A/A (Britain: Health & the People): Modern antibiotic revolution factor essays',
    ],
    pinnedComment:
      'Quick GCSE Recall Check: Why could Alexander Fleming NOT turn his 1928 discovery into a usable medicine—and which TWO factors after 1938 solved that problem? Drop your answer below, then revise free at https://historystep.co.uk/edexcel-medicine/',
    thumb: {
      image: '/images/banner_fleming_lab.jpg',
      position: 'top',
      line1: 'PENICILLIN',
      line2: '1928–45',
      badge: 'GCSE',
    },
    relatedShorts: [
      {
        videoId: 'ZLZMT72gsaI',
        status: 'SCHEDULED_2026-12-18',
        title: 'Why Doctors Ignored Penicillin for 12 Years',
        bridgeCue: '↓ Full Penicillin (1928–45) Lesson',
      },
    ],
    samplePlan: [
      { name: '01_hook_exam_question_00s.png', segId: 'hook_exam_stem', clauseIdx: 0 },
      { name: '02_hook_3_note_headings.png', segId: 'hook_exam_stem', clauseIdx: 2 },
      { name: '03_slide1_fleming_domino.png', segId: 'slide_1_fleming', clauseIdx: 3 },
      { name: '04_slide2_oxford_clash.png', segId: 'slide_2_oxford', clauseIdx: 3 },
      { name: '05_slide3_peoria_stat.png', segId: 'slide_3_peoria', clauseIdx: 3 },
      { name: '06_slide4_dday_clash.png', segId: 'slide_4_impact', clauseIdx: 3 },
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
        image: '/images/banner_fleming_lab.jpg',
        insetPosition: 'top',
        credit: 'Sir Alexander Fleming in His St Mary’s Laboratory (c. 1943) • Public Domain',
        tag: 'START YOUR NOTES HERE',
        heading: 'Today’s Key Enquiry',
        preMythBannerText: '3 NOTE-TAKING HEADINGS TO ANSWER THIS ENQUIRY',
        mythBannerText: 'COMMON MISTAKE: CREDITING FLEMING’S LUCKY MOULD ON ITS OWN',
        pillars: [
          { num: '1', title: 'FLEMING’S LIMITS', sub: '1928 dish but weak juice', col: '#FBBF24', bg: '#251E10' },
          { num: '2', title: 'OXFORD SCIENCE', sub: 'Florey, Chain & Heatley', col: '#38BDF8', bg: '#0E2236' },
          { num: '3', title: 'WWII FACTORIES', sub: '2.3M D-Day doses & Nobel', col: '#34D399', bg: '#0B2B22' },
        ],
        clauses: [
          {
            bullet: 'Enquiry: why mass-made only by 1944?',
            spoken:
              'Look at today’s key GCSE enquiry: why was penicillin mass-produced by nineteen-forty-four despite being discovered in nineteen-twenty-eight?',
          },
          {
            bullet: 'Avoid crediting Fleming’s luck alone',
            spoken:
              'Most students drop top marks by claiming Alexander Fleming spotted green mould by luck and cured infections straight away.',
          },
          {
            bullet: 'Copy these 3 headings across your page',
            spoken:
              'Write these three headings across your page right now: Fleming’s Limits, Oxford Science, and World War Two US Factories.',
          },
        ],
      },
      {
        id: 'slide_1_fleming',
        kind: 'split',
        visualMode: 'caviglioli_domino',
        crumbStep: 1,
        noteSectionLabel: 'HEADING 1 OF 3 • FLEMING’S 1928 DISCOVERY & DEAD END',
        chapter: '1. Fleming’s Petri Dish & 10-Year Gap (1928–1938)',
        voiceKey: 'yt_teacher_male',
        image: '/images/fleming_petri_dish.jpg',
        insetPosition: 'center',
        credit: 'Penicillium Mould Clearing Bacteria on Agar Plate • Science Museum / CC BY 4.0',
        tag: 'HEADING 1 • 1928–38',
        heading: 'Discovered, Not Usable',
        diagramEyebrow: 'CAVIGLIOLI CAUSAL CHAIN • 1918–1929',
        diagramTitle: 'Why Doctors Ignored Penicillin for Over a Decade',
        insetTitle: 'Penicillium Notatum',
        insetMeta: 'St Mary’s Hospital • Sept 1928',
        linkHeading: 'LINK TO KEY ENQUIRY',
        linkLines: ['Fleming named the', 'mould, yet lacked', 'chemistry skills to', 'purify it into a drug.'],
        dominoSteps: [
          {
            num: '1',
            badge: '1914–18 MOTIVE',
            title: 'WWI Sepsis Failed Antiseptics',
            detail: 'Carbolic acid harmed white blood cells',
            col: '#FBBF24',
            fill: '#231D0F',
          },
          {
            num: '2',
            badge: 'SEPT 1928',
            title: 'Stray Mould Cleared Dish',
            detail: 'Untidy bench: Penicillium killed staph germs',
            col: '#FB923C',
            fill: '#29170D',
          },
          {
            num: '3',
            badge: '1929 PAPER',
            title: 'Named "Penicillin" Broth',
            detail: 'Surface-only; bloodstream washed juice away',
            col: '#38BDF8',
            fill: '#0E2133',
          },
          {
            num: '4',
            badge: 'DEAD END',
            title: 'Failed to Purify or Fund',
            detail: 'Lacked chemistry training; shelved post-1929',
            col: '#F87171',
            fill: '#2B1117',
          },
        ],
        clauses: [
          {
            bullet: 'WWI showed antiseptics failed deep cuts',
            spoken:
              'Head to Heading One. Treating First World War soldiers showed Scottish doctor Alexander Fleming how carbolic acid failed inside deep wounds.',
          },
          {
            bullet: 'Sept 1928: mould killed germs on dish',
            spoken:
              'In September nineteen-twenty-eight, tidying old Petri dishes at St Mary’s Hospital, Fleming noticed stray green mould killing deadly germs around it.',
          },
          {
            bullet: 'Crude mould juice broke down inside blood',
            spoken:
              'He named this mould juice penicillin—but unpurified broth remained too weak to inject and vanished uselessly inside blood.',
          },
          {
            bullet: '1929–38: lacked chemistry & funding to purify',
            spoken:
              'Lacking chemical experts or major grants, Fleming published a quiet paper in nineteen-twenty-nine and moved on.',
          },
        ],
      },
      {
        id: 'slide_2_oxford',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2 OF 3 • FLOREY, CHAIN & HEATLEY AT OXFORD',
        chapter: '2. Oxford’s Breakthrough & First Trials (1938–1941)',
        voiceKey: 'yt_teacher_male',
        image: '/images/edexcel_medicine/kt4/med_kt4_4_b1_oxford_fermentation_vessel_wellcome.jpg',
        insetPosition: 'center',
        credit: 'Oxford Surface Culture Vessel Used for Penicillin Brewing • Wellcome / CC BY 4.0',
        tag: 'HEADING 2 • 1938–41',
        heading: 'Teamwork Cracked Purity',
        diagramEyebrow: 'HOW OXFORD SOLVED FLEMING’S DEADLOCK • 1938–1941',
        diagramTitle: 'Freeze-Drying, Mouse Proof & Human Urgency',
        topBeats: [
          { text: '1938: Florey & Chain won UK & US grants', bg: '#261D10', stroke: '#FBBF24', col: '#FDE68A', bold: false },
          { text: 'Heatley brewed in bedpans & freeze-dried', bg: '#132136', stroke: '#38BDF8', col: '#BAE6FD', bold: false },
          { text: 'May 1940: 4 treated mice lived; 4 died', bg: '#0E241E', stroke: '#34D399', col: '#A7F3D0', bold: true },
        ],
        clashBanner: 'FIRST TRIALS • PROOF OF POWER VS SUPPLY LIMIT',
        leftCard: {
          eyebrow: 'MOUSE TRIAL • MAY 1940',
          title: '100% Survival Proof',
          verb: '8 mice given fatal germs:',
          lines: ['4 treated mice recovered', '4 untreated mice died', 'Proved internal germ cure'],
        },
        centerLabel: ['1941', 'TEST'],
        rightCard: {
          eyebrow: 'ALBERT ALEXANDER • FEB 1941',
          title: 'Ran Out of Drug',
          verb: 'Scratched by rose thorn:',
          lines: ['Police patient rallied fast', 'Even recycled from urine', 'Supplies failed; sepsis killed'],
        },
        outcomeBar: 'LESSON: OXFORD PROVED SCIENCE — WARTIME BRITAIN LACKED FACTORIES',
        clauses: [
          {
            bullet: '1938: Florey & Chain led expert Oxford team',
            spoken:
              'Now Heading Two. In nineteen-thirty-eight, Howard Florey and chemist Ernst Chain rediscovered Fleming’s paper and assembled an expert Oxford team.',
          },
          {
            bullet: 'Heatley rigged bedpans & freeze-dried doses',
            spoken:
              'Scientist Norman Heatley rigged milk churns and hospital bedpans to brew broth, freeze-drying pure penicillin into lasting brown powder.',
          },
          {
            bullet: 'May 1940: 4 treated mice survived blood germs',
            spoken:
              'In May nineteen-forty, all four mice given penicillin survived lethal blood infection while four untreated mice died.',
          },
          {
            bullet: 'Feb 1941: Albert Alexander showed supply gap',
            spoken:
              'Oxford policeman Albert Alexander recovered fast in February forty-one until supplies ran out—proving factories were desperately needed.',
          },
        ],
      },
      {
        id: 'slide_3_peoria',
        kind: 'split',
        visualMode: 'caviglioli_stat_split',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 3 OF 3 • WWII & US INDUSTRIAL SCALE (1941–1944)',
        chapter: '3. Wartime US Government Funds & Mass Brewing',
        voiceKey: 'yt_teacher_male',
        image: '/images/edexcel_medicine/kt4/med_kt4_4_s3_penicillin_saves_soldiers_poster.jpg',
        insetPosition: 'top',
        credit: 'WWII US Production Poster: “Penicillin Saves Soldiers’ Lives!” • Public Domain',
        tag: 'HEADING 3 • 1941–44',
        heading: 'War Built the Factories',
        diagramEyebrow: 'PEORIA, ILLINOIS & D-DAY PRODUCTION • 1941–1944',
        diagramTitle: 'US Money, Corn-Steep Liquid & Deep Tanks Won Scale',
        statBig: '2.3M',
        statFontSize: 64,
        statTitle: 'ALLIED D-DAY DOSES',
        statLines: ['200× higher mould yield', 'Deep fermentation tanks', 'Free post-1948 on NHS'],
        whyTitle: 'WHY DID AMERICA LEAD PRODUCTION?',
        whyBody: 'UK firms bombed & busy with arms',
        splitBanner: 'HOW SCIENCE & WWII GOVERNMENT ACTED TOGETHER',
        leftSplit: {
          badge: 'PEORIA LABS • 1941',
          title: '200× Higher Yield',
          bullets: ['Spores flown in July 1941', 'Corn-steep & mouldy melon', 'Deep air-pumped steel vats'],
        },
        rightSplit: {
          badge: 'US WAR FUNDS • DEC 1941',
          title: '21 Firms Funded',
          bullets: ['Pearl Harbor spiked demand', 'Cut combat gangrene deaths', 'Saved limbs across Normandy'],
        },
        clauses: [
          {
            bullet: 'July 1941: Florey took spores to Peoria, USA',
            spoken:
              'Head to Heading Three. Because British factories were under Blitz bombing making weapons, Florey flew to Illinois in July nineteen-forty-one with mould spores.',
          },
          {
            bullet: 'Corn-steep & melon boosted yields 200×',
            spoken:
              'Peoria scientists added corn-steep liquid and a mouldy melon strain, boosting penicillin yields two hundred times.',
          },
          {
            bullet: 'Pearl Harbor triggered massive US funding',
            spoken:
              'Once America entered the war in December forty-one, huge US government funding built giant deep fermentation tanks across twenty-one drug companies.',
          },
          {
            bullet: '2.3 million doses ready for D-Day (June 1944)',
            spoken:
              'By D-Day in June nineteen-forty-four, factories supplied two point three million doses—preventing wound gangrene for thousands of Allied troops.',
          },
        ],
      },
      {
        id: 'slide_4_impact',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 3B • NOBEL TRIUMPH & SUPERBUG WARNING',
        chapter: '4. Post-War NHS Impact & Antibiotic Resistance',
        voiceKey: 'yt_teacher_male',
        image: '/images/edexcel_medicine/kt4/med_kt4_4_cameo_howard_florey_1960.jpg',
        insetPosition: 'top',
        credit: 'Howard Florey, Leader of the Oxford Penicillin Team (c. 1945) • Public Domain',
        tag: 'HEADING 3B • IMPACT',
        heading: 'Triumph & Superbugs',
        diagramEyebrow: 'LEGACY AFTER 1945 • BREAKTHROUGH & NEW CHALLENGE',
        diagramTitle: 'Antibiotics Transformed Care — Yet Bred Resistance',
        topBeats: [
          { text: '1945: Fleming, Florey & Chain won Nobel', bg: '#0E241E', stroke: '#34D399', col: '#A7F3D0', bold: true },
          { text: '1948+: Free NHS cured routine infections', bg: '#132136', stroke: '#38BDF8', col: '#BAE6FD', bold: false },
          { text: 'Overuse & half-courses bred MRSA superbugs', bg: '#381218', stroke: '#F87171', col: '#FCA5A5', bold: false },
        ],
        clashBanner: 'PENICILLIN’S DUAL LEGACY • THEN VS TODAY',
        leftCard: {
          eyebrow: 'MEDICAL REVOLUTION',
          title: 'Everyday Infections Cured',
          verb: 'Before vs after antibiotics:',
          lines: ['Minor scratches no longer fatal', 'Safer surgery & childbirth', 'Pneumonia & sepsis beaten'],
        },
        centerLabel: ['RACE', 'ON'],
        rightCard: {
          eyebrow: 'FLEMING’S 1945 WARNING',
          title: 'Antibiotic Resistance',
          verb: 'Surviving germs multiply:',
          lines: ['Half-finished pill courses', 'Needless clinic & farm use', 'MRSA demands careful limits'],
        },
        outcomeBar: 'CONSEQUENCE: WONDER DRUGS STILL RACE AGAINST EVOLVING GERMS',
        clauses: [
          {
            bullet: '1945 Nobel Prize honoured all three pioneers',
            spoken:
              'Finish Heading Three with the aftermath. Fleming, Florey, and Chain shared the nineteen-forty-five Nobel Prize as penicillin entered civilian medicine.',
          },
          {
            bullet: 'Free NHS antibiotics cured minor lethal cuts',
            spoken:
              'Handed out free on the post-war NHS from nineteen-forty-eight, antibiotics turned once-deadly scratches, pneumonia, and childbirth infections into routine cures.',
          },
          {
            bullet: 'Fleming warned half-courses bred tough germs',
            spoken:
              'Yet in his nineteen-forty-five speech, Fleming warned that half-finished courses would train tougher germs to survive.',
          },
          {
            bullet: 'Overuse helped superbugs like MRSA evolve',
            spoken:
              'Decades of needless prescriptions and farm use bred resistant superbugs like MRSA, keeping medicine locked in an ongoing race.',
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
        credit: 'Examiner Diagnostic • Factor Interdependence (Chance, Team, War)',
        tag: 'EXAMINER TRAP • GRADE 4 VS GRADE 9',
        heading: 'Weigh Multiple Factors',
        pureSilence: true,
        examStem: 'Why was penicillin mass-produced by 1944 despite being discovered in 1928?',
        grade4Text: 'Alexander Fleming noticed mould on a Petri dish in 1928, and later Florey and Chain tested it on mice and sold it to soldiers.',
        grade4Verdict: 'NARRATES TIMELINE — IGNORES WHY THE 12-YEAR GAP CLOSED',
        grade9Part1: 'Fleming lacked chemical purification until Oxford’s 1940 team freeze-dried doses,',
        grade9Part2: 'and WWII US funding built Peoria’s deep tanks for 2.3 million D-Day doses.',
        grade9Verdict: 'LINKS CHANCE + INDIVIDUALS + SCIENCE + WAR/GOVERNMENT → GRADE 9',
        clauses: [
          {
            bullet: 'Trap: turning 1928–44 into pure narrative',
            spoken: 'Examiner Trap. Middle-band essays retell Fleming’s Petri dish and Albert Alexander without explaining why mass production took sixteen years.',
          },
          {
            bullet: 'Show Oxford science solved purification gap',
            spoken: 'For Grade Nine, compare two turning points: Oxford’s team chemistry purified and freeze-dried what Fleming could not,',
          },
          {
            bullet: 'Show WWII US funds bridged lab to factory',
            spoken: 'while World War Two urgency unlocked US government cash and Peoria deep tanks that turned vials into D-Day millions.',
          },
        ],
      },
      {
        id: 'recall_check',
        kind: 'recall',
        chapter: '5-Second Active Recall Check',
        question: 'Who freeze-dried Oxford’s penicillin—and how many D-Day doses came from US Peoria tanks in 1944?',
        answer: 'Norman Heatley • 2.3 Million Doses',
        feedback: 'Heatley rigged bedpans & freeze-dried pure drug; US government-funded tanks supplied 2.3M D-Day doses.',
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
  // WAVE 2.3: GCSE Elizabethan England — Babington Plot & Mary (1586–1587)
  // =========================================================================
  wave2_babington_plot_1586: {
    id: 'wave2_babington_plot_1586',
    unitId: 'aqa_elizabethan_england',
    boardMode: 'shared_enquiry',
    mastheadBadge: 'GCSE HISTORY • ELIZABETHAN ENGLAND',
    hookBadge: 'GCSE KEY ENQUIRY  •  AQA & EDEXCEL',
    outFolder: 'V3_2_Elizabethan_Babington_Plot_1586',
    scoreFile: 'eee_unit_cover_score.mp3',
    playlistOverride: 'AQA GCSE History (8145): Elizabethan England c1568–1603',
    headerTitle: 'Babington Plot & Mary, Queen of Scots (1586–87)',
    examQuestion: 'Why did the Babington Plot (1586) lead to Mary, Queen of Scots’ execution?',
    breadcrumbs: [
      { id: 1, label: '1. DILEMMA' },
      { id: 2, label: '2. TRAP' },
      { id: 3, label: '3. TRIAL' },
      { id: 4, label: '4. EXAM' },
    ],
    nextCardTitle: 'NEXT: CUBA 1962',
    nextCardSub: '13 Days, Secret Turkey Deal & Hotline',
    endcardSub: 'Full Elizabethan sources, plots timelines & Cipher Escape Room',
    endcardBoard: 'AQA 8145/2B/C & Edexcel 1HI0/B4',
    youtubeTitle: 'Babington Plot & Mary, Queen of Scots (1586–87): Walsingham’s Trap | GCSE Elizabethan (2027)',
    youtubeDescriptionLead:
      'Master the GCSE Elizabethan enquiry "Why did the Babington Plot (1586) lead to Mary, Queen of Scots’ execution?" in under 3 minutes — why Elizabeth spared Mary after Ridolfi (1571) and Throckmorton (1583), Walsingham’s beer-barrel cipher trap, Thomas Phelippes, Fotheringhay, and the 1588 Armada trigger.',
    examBoardMapping: [
      '• AQA 8145/2B/C (Elizabethan England c1568–1603, Troubles at Home & Abroad): 8m Explain / 12m Write an account / 16m plots essay',
      '• Pearson Edexcel 1HI0/B4 (Early Elizabethan England KT2): Mary’s 1568 arrival, plots & execution',
    ],
    pinnedComment:
      'Quick GCSE Recall Check: Why did the 1586 Babington Plot succeed in convicting Mary, Queen of Scots where Ridolfi (1571) and Throckmorton (1583) failed? Write your 2-sentence answer below, then try our free Cipher of Fotheringhay escape room at https://historystep.co.uk/aqa-gcse-elizabethan-england-c1568-1603/',
    thumb: {
      image: '/images/aqa_elizabethan_england/ki_mary_queen_of_scots.jpg',
      position: 'top',
      line1: 'BABINGTON',
      line2: 'PLOT',
      badge: '1586',
    },
    relatedShorts: [
      {
        videoId: 'o37_1scdZGY',
        status: 'SCHEDULED_2026-12-19',
        title: 'How One Cipher Letter Doomed Mary of Scots',
        bridgeCue: '↓ Full Babington Plot & Mary (1586–87) Lesson',
      },
    ],
    samplePlan: [
      { name: '01_hook_exam_question_00s.png', segId: 'hook_exam_stem', clauseIdx: 0 },
      { name: '02_hook_3_note_headings.png', segId: 'hook_exam_stem', clauseIdx: 2 },
      { name: '03_slide1_dilemma_domino.png', segId: 'slide_1_dilemma', clauseIdx: 3 },
      { name: '04_slide2_trap_clash.png', segId: 'slide_2_trap', clauseIdx: 3 },
      { name: '05_slide3_proof_stat.png', segId: 'slide_3_cipher', clauseIdx: 3 },
      { name: '06_slide4_execution_split.png', segId: 'slide_4_execution', clauseIdx: 3 },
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
        image: '/images/aqa_elizabethan_england/ki_mary_queen_of_scots.jpg',
        insetPosition: 'top',
        credit: 'Mary, Queen of Scots (Nicholas Hilliard Miniature, c. 1578) • Public Domain',
        tag: 'START YOUR NOTES HERE',
        heading: 'Today’s Key Enquiry',
        preMythBannerText: '3 NOTE-TAKING HEADINGS TO ANSWER THIS ENQUIRY',
        mythBannerText: 'COMMON MISTAKE: TREATING BABINGTON LIKE JUST ANOTHER PLOT',
        pillars: [
          { num: '1', title: '19-YEAR DILEMMA', sub: '1568 threat & 1585 Act', col: '#FBBF24', bg: '#251E10' },
          { num: '2', title: 'BEER-BARREL TRAP', sub: 'Walsingham & decoded letter', col: '#38BDF8', bg: '#0E2236' },
          { num: '3', title: 'TRIAL & ARMADA', sub: '1587 axe & Spain 1588', col: '#F87171', bg: '#2B1117' },
        ],
        clauses: [
          {
            bullet: 'Enquiry: why did 1586 plot kill Mary?',
            spoken:
              'Look at today’s key GCSE enquiry: why did the fifteen-eighty-six Babington Plot finally lead to Mary Queen of Scots’ execution?',
          },
          {
            bullet: 'Avoid treating 1586 like earlier plots',
            spoken:
              'Most students score mid-tier marks by telling the beer-barrel story without explaining why Elizabeth spared Mary for nineteen years before fifteen-eighty-six.',
          },
          {
            bullet: 'Copy these 3 headings across your page',
            spoken:
              'Write these three headings across your page right now: Nineteen-Year Dilemma, Beer-Barrel Trap, and Fotheringhay Fifteen-Eighty-Seven.',
          },
        ],
      },
      {
        id: 'slide_1_dilemma',
        kind: 'split',
        visualMode: 'caviglioli_domino',
        crumbStep: 1,
        noteSectionLabel: 'HEADING 1 OF 3 • WHY ELIZABETH WAITED 19 YEARS (1568–1585)',
        chapter: '1. Blood Claim, Earlier Plots & the 1585 Act',
        voiceKey: 'yt_teacher_male',
        image: '/images/aqa_elizabethan_england/elizabeth_pelican_portrait.jpg',
        insetPosition: 'top',
        credit: 'Elizabeth I (The Pelican Portrait, c. 1575) • Public Domain',
        tag: 'HEADING 1 • 1568–85',
        heading: 'Why Wait 19 Years?',
        diagramEyebrow: 'CAVIGLIOLI CAUSAL CHAIN • 1568–1585',
        diagramTitle: 'Anointed Queen Status Blocked Parliament Until 1585',
        insetTitle: 'Elizabeth I’s Dilemma',
        insetMeta: 'No heir • Fear of regicide',
        linkHeading: 'LINK TO KEY ENQUIRY',
        linkLines: ['Before 1585, killing', 'a fellow queen risked', 'Catholic invasion and', 'weakened royal rule.'],
        dominoSteps: [
          {
            num: '1',
            badge: 'MAY 1568',
            title: 'Mary Fled to England',
            detail: 'Blood heir & Catholic hope after Scotland',
            col: '#FBBF24',
            fill: '#231D0F',
          },
          {
            num: '2',
            badge: '1571 RIDOLFI',
            title: 'Norfolk Executed, Mary Spared',
            detail: 'Elizabeth vetoed Parliament’s death bill',
            col: '#FB923C',
            fill: '#29170D',
          },
          {
            num: '3',
            badge: '1583 THROCKMORTON',
            title: 'William of Orange Shot (1584)',
            detail: 'Assassination panicked Privy Council',
            col: '#38BDF8',
            fill: '#0E2133',
          },
          {
            num: '4',
            badge: '1585 LAW',
            title: 'Act for Queen’s Safety Passed',
            detail: 'Any backed plot stripped Mary’s immunity',
            col: '#F87171',
            fill: '#2B1117',
          },
        ],
        clauses: [
          {
            bullet: '1568: Catholic heir sheltered in England',
            spoken:
              'Head to Heading One. When Mary Queen of Scots fled to England in fifteen-sixty-eight, she became Elizabeth’s closest blood heir and a Catholic rallying point.',
          },
          {
            bullet: '1571 & 1583 plots: Elizabeth spared Mary',
            spoken:
              'Despite the Ridolfi Plot of seventy-one and Throckmorton’s eighty-three Spanish plot, Elizabeth refused to spill anointed royal blood.',
          },
          {
            bullet: '1584 Dutch leader shot; Council panicked',
            spoken:
              'Everything changed in fifteen-eighty-four when an assassin gunned down Dutch Protestant leader William of Orange.',
          },
          {
            bullet: '1585 Act removed legal shield if proven',
            spoken:
              'Parliament’s fifteen-eighty-five Act for the Queen’s Safety declared Mary could be tried for treason—if Walsingham caught written proof.',
          },
        ],
      },
      {
        id: 'slide_2_trap',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2 OF 3 • WALSINGHAM’S BEER-BARREL TRAP (1586)',
        chapter: '2. Chartley Hall, Gilbert Gifford & Thomas Phelippes',
        voiceKey: 'yt_teacher_male',
        image: '/images/aqa_elizabethan_england/ki_walsingham.jpg',
        insetPosition: 'top',
        credit: 'Sir Francis Walsingham, Principal Secretary (c. 1587) • Public Domain',
        tag: 'HEADING 2 • SPRING–JULY 1586',
        heading: 'How the Trap Worked',
        diagramEyebrow: 'WALSINGHAM’S COUNTER-ESPIONAGE AT CHARTLEY HALL • 1586',
        diagramTitle: 'Hollow Beer Corks Handed Every Cipher Letter to Spies',
        topBeats: [
          { text: 'Mary moved to Chartley with tight guard', bg: '#261D10', stroke: '#FBBF24', col: '#FDE68A', bold: false },
          { text: 'Double agent Gifford used hollow beer corks', bg: '#132136', stroke: '#38BDF8', col: '#BAE6FD', bold: false },
          { text: 'Phelippes cracked every cipher before post', bg: '#381218', stroke: '#F87171', col: '#FCA5A5', bold: true },
        ],
        clashBanner: 'MARY’S BELIEF VS WALSINGHAM’S REALITY',
        leftCard: {
          eyebrow: 'WHAT MARY THOUGHT',
          title: 'Secret Secure Channel',
          verb: 'Relied on hidden corks:',
          lines: ['Trusted loyal Catholic beer man', 'Wrote in complex symbol code', 'Approved Anthony Babington'],
        },
        centerLabel: ['WAIT', 'GAME'],
        rightCard: {
          eyebrow: 'WHAT WALSINGHAM DID',
          title: 'Patient Proof Harvest',
          verb: 'Let plot unfold deliberately:',
          lines: ['Read incoming & outgoing post', 'Added postscript request for names', 'Caught "six gentlemen" treason'],
        },
        outcomeBar: 'TURNING POINT: MARY INCRIMINATED HERSELF DIRECTLY IN WRITING',
        clauses: [
          {
            bullet: 'Walsingham recruited double agent Gifford',
            spoken:
              'Now Heading Two. Spymaster Sir Francis Walsingham moved Mary to Chartley Hall and turned Catholic courier Gilbert Gifford into a double agent.',
          },
          {
            bullet: 'Hollow beer-barrel corks carried secret post',
            spoken:
              'Gifford smuggled Mary’s letters in waterproof tubes hidden inside weekly beer barrels—routing every single barrel straight through Walsingham’s London office.',
          },
          {
            bullet: 'Phelippes decoded letters before forwarding',
            spoken:
              'Master codebreaker Thomas Phelippes cracked Mary’s symbol cipher silently and resealed each letter so plotters suspected nothing.',
          },
          {
            bullet: 'Walsingham waited until Mary incriminated self',
            spoken:
              'Critically, Walsingham waited until young Anthony Babington wrote detailing six assassins—forcing Mary to reply directly.',
          },
        ],
      },
      {
        id: 'slide_3_cipher',
        kind: 'split',
        visualMode: 'caviglioli_stat_split',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2B • THE SMOKING-GUN CIPHER REPLY (17 JULY 1586)',
        chapter: '3. Phelippes’s Gallows Mark & Elizabeth’s Proof',
        voiceKey: 'yt_teacher_male',
        image: '/images/aqa_elizabethan_england/l11_babington_cipher.jpg',
        insetPosition: 'top',
        credit: 'Babington Plot Cipher Key & Intercepted Script (1586, National Archives) • OGL',
        tag: 'HEADING 2B • 17 JULY 1586',
        heading: 'Caught Black & White',
        diagramEyebrow: 'THE DECISIVE DOCUMENT • 17 JULY 1586',
        diagramTitle: 'Mary’s Coded Approval Eliminated All Royal Doubt',
        statBig: '1586',
        statFontSize: 64,
        statTitle: '17 JULY CIPHER',
        statLines: ['Approved rescuing plot', 'Named "six gentlemen"', 'Gallows drawn on sheet'],
        whyTitle: 'WHY COULD ELIZABETH NOT REFUSE NOW?',
        whyBody: '1585 Act + written proof forced trial',
        splitBanner: 'HOW BABINGTON DIFFERED FROM EARLIER PLOTS',
        leftSplit: {
          badge: '1571 & 1583 PLOTS',
          title: 'Plausible Denial Held',
          bullets: ['Couriers acted without clear proof', 'No 1585 Safety Act existed', 'Elizabeth saved royal precedent'],
        },
        rightSplit: {
          badge: '1586 BABINGTON',
          title: 'Written Treason Proved',
          bullets: ['Approved Elizabeth’s murder', 'Six conspirators tortured', 'Parliament forced trial in Oct'],
        },
        clauses: [
          {
            bullet: '17 July 1586: Mary approved "six gentlemen"',
            spoken:
              'Still under Heading Two: on seventeen July fifteen-eighty-six, Mary wrote back in code endorsing Babington’s plan and asking about his six gentlemen.',
          },
          {
            bullet: 'Phelippes sketched a tiny gallows on decode',
            spoken:
              'Recognizing treason in black and white, Phelippes drew a tiny gallows right across his decoded copy before rushing it to Walsingham.',
          },
          {
            bullet: 'Plausible denial vanished under 1585 law',
            spoken:
              'For the first time, Mary could no longer deny backing Elizabeth’s assassination—activating Parliament’s fifteen-eighty-five Act.',
          },
          {
            bullet: 'Tortured plotters confirmed every detail',
            spoken:
              'Once Babington and his allies were arrested and tortured, Elizabeth faced united Privy Council and parliamentary pressure she could not ignore.',
          },
        ],
      },
      {
        id: 'slide_4_execution',
        kind: 'split',
        visualMode: 'caviglioli_stat_split',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 3 OF 3 • FOTHERINGHAY EXECUTION & ARMADA TRIGGER',
        chapter: '4. Fotheringhay Trial, Execution (Feb 1587) & Impact',
        voiceKey: 'yt_teacher_male',
        image: '/images/aqa_elizabethan_england/l11_fotheringhay_execution_1587.jpg',
        insetPosition: 'top',
        credit: 'Execution of Mary, Queen of Scots at Fotheringhay (Dutch Engraving, c. 1587) • PD',
        tag: 'HEADING 3 • FEB 1587',
        heading: 'Home Calm, Foreign War',
        diagramEyebrow: 'TRIAL, SCAFFOLD & EUROPEAN SHOCKWAVE • 1586–1588',
        diagramTitle: 'Ended English Catholic Plots — Yet Triggered Spain’s Armada',
        statBig: '1587',
        statFontSize: 64,
        statTitle: '8 FEB EXECUTION',
        statLines: ['Tried in October 1586', 'Elizabeth stalled months', 'Clerk Davison took blame'],
        whyTitle: 'HOW DID ELIZABETH TRY TO SAVE FACE?',
        whyBody: 'Wept publicly; jailed clerk Davison',
        splitBanner: 'SHORT-TERM RELIEF AT HOME VS CLASH WITH SPAIN',
        leftSplit: {
          badge: 'DOMESTIC SECURITY WON',
          title: 'English Plots Ended',
          bullets: ['Catholics lost Tudor rival', 'Mary left claim to Philip II', 'Scotland’s James stayed calm'],
        },
        rightSplit: {
          badge: 'FOREIGN BACKLASH',
          title: '1588 Armada Triggered',
          bullets: ['Catholic Europe horrified', 'Pope backed crusade vs Tudor', 'Philip readied 130 ships'],
        },
        clauses: [
          {
            bullet: 'Oct 1586 trial guilty; Feb 1587 beheaded',
            spoken:
              'Finish at Heading Three. Found guilty at Fotheringhay Castle in October eighty-six, Elizabeth still hesitated before signing the death warrant.',
          },
          {
            bullet: '8 Feb 1587: Council rushed North execution',
            spoken:
              'Privy Councillors rushed the warrant north without telling Elizabeth—and on eight February fifteen-eighty-seven, Mary was beheaded at Fotheringhay.',
          },
          {
            bullet: 'Home plots stopped; Mary left claim to Spain',
            spoken:
              'At home, Catholic rebellions vanished because Mary had willed her claim to Catholic Philip of Spain rather than Protestant King James of Scotland.',
          },
          {
            bullet: 'Abroad, Philip II launched 1588 Armada',
            spoken:
              'Abroad, executing an anointed queen horrified Catholic Europe and handed Philip the Second his final justification to launch the fifteen-eighty-eight Armada.',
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
        credit: 'Examiner Diagnostic • Legal Shift + Written Proof',
        tag: 'EXAMINER TRAP • GRADE 4 VS GRADE 9',
        heading: 'Compare With 1571 & 1583',
        pureSilence: true,
        examStem: 'Why did the Babington Plot (1586) lead to Mary, Queen of Scots’ execution?',
        grade4Text: 'Anthony Babington sent coded letters in beer barrels to free Mary, and Walsingham caught them so Elizabeth had her executed.',
        grade4Verdict: 'DESCRIBES ESPIONAGE ONLY — MISSES 1585 LEGAL CHANGE',
        grade9Part1: 'Unlike 1571 or 1583, the 1585 Act removed Mary’s shield once intent was proved,',
        grade9Part2: 'letting Mary’s 17 July cipher trap force execution—ending plots yet sparking war.',
        grade9Verdict: 'LINKS 1585 ACT + WRITTEN PROOF + STRATEGIC IMPACT → GRADE 9',
        clauses: [
          {
            bullet: 'Trap: telling the beer story without context',
            spoken: 'Examiner Trap. Describing beer barrels alone will not reach the top band if you ignore why Mary had survived earlier treasons.',
          },
          {
            bullet: 'Pair 1585 Act with 17 July coded consent',
            spoken: 'To lock in Grade Nine, fuse two elements: the fifteen-eighty-five Safety Act removed her legal shield, while Phelippes’s decode proved consent in writing,',
          },
          {
            bullet: 'Evaluate home relief vs 1588 Spanish war',
            spoken: 'before weighing its double impact—ending domestic succession plots yet accelerating Philip’s Armada.',
          },
        ],
      },
      {
        id: 'recall_check',
        kind: 'recall',
        chapter: '5-Second Active Recall Check',
        question: 'Which 1585 Act ended Mary’s immunity—and who drew a gallows onto her July 1586 letter?',
        answer: 'Act for the Queen’s Safety • Thomas Phelippes',
        feedback: 'The 1585 Act barred royal immunity in plots; Thomas Phelippes cracked Mary’s cipher at Chartley Hall.',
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
  // WAVE 2.4: GCSE Cold War — Cuban Missile Crisis (1962)
  // =========================================================================
  wave2_cuban_missile_1962: {
    id: 'wave2_cuban_missile_1962',
    unitId: 'gcse_cold_war',
    boardMode: 'shared_enquiry',
    mastheadBadge: 'GCSE HISTORY • SUPERPOWER RELATIONS',
    hookBadge: 'GCSE KEY ENQUIRY  •  EDEXCEL, AQA & OCR',
    outFolder: 'V3_2_ColdWar_Cuban_Missile_Crisis_1962',
    scoreFile: 'aqacw_unit_cover_score.mp3',
    playlistOverride: 'GCSE History (Edexcel & AQA): Superpower Relations & Cold War',
    headerTitle: 'Cuban Missile Crisis (1962): 13 Days & Impact',
    examQuestion: 'Explain the importance of the Cuban Missile Crisis (1962) for superpower relations.',
    breadcrumbs: [
      { id: 1, label: '1. CAUSES' },
      { id: 2, label: '2. 13 DAYS' },
      { id: 3, label: '3. HOTLINE' },
      { id: 4, label: '4. EXAM' },
    ],
    nextCardTitle: 'NEXT: BERLIN 1948',
    nextCardSub: '62s Airlift Tempo & NATO (1949)',
    endcardSub: 'Full Cold War quizzes, timelines & 8-mark narrative builders',
    endcardBoard: 'Edexcel 1HI0/P4, AQA 8145 & OCR',
    youtubeTitle: 'Cuban Missile Crisis (1962): Causes, 13 Days, Turkey Deal & Hotline | GCSE Cold War (2027)',
    youtubeDescriptionLead:
      'Master the GCSE Cold War enquiry "Explain the importance of the Cuban Missile Crisis (1962) for superpower relations" in under 3 minutes — Castro’s 1959 revolution, Bay of Pigs (1961), 14 Oct U-2 spy photos, DEFCON 2 naval quarantine, Robert Kennedy’s secret Turkey Jupiter swap, and the 1963 Hotline & Test Ban Treaty.',
    examBoardMapping: [
      '• Pearson Edexcel 1HI0/P4 (Superpower Relations & Cold War): Q1 8m Consequences, Q2 8m Narrative Account & Q3 8m Importance',
      '• AQA 8145/1B/B (Conflict & Tension East–West 1945–72): 1960s détente triggers & 16m evaluation essays',
    ],
    pinnedComment:
      'Quick GCSE Recall Check: Why did Kennedy’s SECRET promise to remove US Jupiter missiles from Turkey make BOTH sides winners in public — yet still lead to Khrushchev’s fall in 1964? Write your 2-sentence answer below, then practise at https://historystep.co.uk/gcse-cold-war-1941-1991/',
    thumb: {
      image: '/images/cold_war_jfk_khrushchev_1961.jpg',
      position: 'top',
      line1: 'CUBAN',
      line2: 'MISSILES',
      badge: '1962',
    },
    relatedShorts: [
      {
        videoId: 'oQrzw2USzzU',
        status: 'SCHEDULED_2026-12-20',
        title: 'How 13 Days Nearly Started Nuclear War',
        bridgeCue: '↓ Full Cuban Missile Crisis (1962) Lesson',
      },
    ],
    samplePlan: [
      { name: '01_hook_exam_question_00s.png', segId: 'hook_exam_stem', clauseIdx: 0 },
      { name: '02_hook_3_note_headings.png', segId: 'hook_exam_stem', clauseIdx: 2 },
      { name: '03_slide1_baypigs_domino.png', segId: 'slide_1_causes', clauseIdx: 3 },
      { name: '04_slide2_u2_clash.png', segId: 'slide_2_quarantine', clauseIdx: 3 },
      { name: '05_slide3_turkey_clash.png', segId: 'slide_3_deal', clauseIdx: 3 },
      { name: '06_slide4_hotline_split.png', segId: 'slide_4_hotline', clauseIdx: 3 },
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
        image: '/images/cold_war_jfk_khrushchev_1961.jpg',
        insetPosition: 'top',
        credit: 'Nikita Khrushchev & President John F. Kennedy at Vienna (June 1961) • Public Domain',
        tag: 'START YOUR NOTES HERE',
        heading: 'Today’s Key Enquiry',
        preMythBannerText: '3 NOTE-TAKING HEADINGS TO ANSWER THIS ENQUIRY',
        mythBannerText: 'COMMON MISTAKE: STOPPING ON 28 OCT WITHOUT HOTLINE & TREATIES',
        pillars: [
          { num: '1', title: 'CUBA & BAY PIGS', sub: '1959 revolt & 1961 defeat', col: '#FBBF24', bg: '#251E10' },
          { num: '2', title: '13 DAYS & DEAL', sub: 'Quarantine & Turkey swap', col: '#38BDF8', bg: '#0E2236' },
          { num: '3', title: 'HOTLINE & PACTS', sub: '1963 peace & arms limits', col: '#34D399', bg: '#0B2B22' },
        ],
        clauses: [
          {
            bullet: 'Enquiry: importance for Cold War ties?',
            spoken:
              'Look at today’s key GCSE enquiry: explain the importance of the nineteen-sixty-two Cuban Missile Crisis for superpower relations.',
          },
          {
            bullet: 'Avoid stopping at ships turning back',
            spoken:
              'Most students lose easy importance marks by retelling the thirteen days without proving how nearly dying changed superpower diplomacy afterwards.',
          },
          {
            bullet: 'Copy these 3 headings across your page',
            spoken:
              'Write these three headings across your page right now: Castro and Bay of Pigs, Thirteen Days and Deal, and Hotline and Treaties.',
          },
        ],
      },
      {
        id: 'slide_1_causes',
        kind: 'split',
        visualMode: 'caviglioli_domino',
        crumbStep: 1,
        noteSectionLabel: 'HEADING 1 OF 3 • FROM CUBA’S REVOLUTION TO SOVIET MISSILES',
        chapter: '1. Castro, Bay of Pigs & Turkey Missiles (1959–May 1962)',
        voiceKey: 'yt_teacher_male',
        image: '/images/cold_war/u2_cuba_missile_site_1962.jpg',
        insetPosition: 'center',
        credit: 'US U-2 Photo of San Cristóbal MRBM Launch Site, Cuba (14 Oct 1962) • Public Domain',
        tag: 'HEADING 1 • 1959–62',
        heading: 'Why Missiles Went In',
        diagramEyebrow: 'CAVIGLIOLI CAUSAL CHAIN • 1959–MAY 1962',
        diagramTitle: 'US Embargo & Bay of Pigs Pushed Castro to Khrushchev',
        insetTitle: 'San Cristóbal Pad',
        insetMeta: '90 miles off Florida • Oct 1962',
        linkHeading: 'LINK TO KEY ENQUIRY',
        linkLines: ['Soviet nuclear pads', '90 miles off Florida', 'balanced US missiles', 'aimed from Turkey.'],
        dominoSteps: [
          {
            num: '1',
            badge: 'JAN 1959',
            title: 'Castro Ousted Batista',
            detail: 'Seized US firms; 1960 US trade embargo',
            col: '#FBBF24',
            fill: '#231D0F',
          },
          {
            num: '2',
            badge: 'APR 1961',
            title: 'Bay of Pigs Humiliation',
            detail: '1,400 CIA exiles failed; Castro sought USSR',
            col: '#FB923C',
            fill: '#29170D',
          },
          {
            num: '3',
            badge: 'NUCLEAR PARITY',
            title: 'US Jupiters Sat in Turkey',
            detail: 'Khrushchev lacked range to balance US warheads',
            col: '#38BDF8',
            fill: '#0E2133',
          },
          {
            num: '4',
            badge: 'MAY 1962',
            title: 'Khrushchev Armed Cuba',
            detail: 'Secret pads aimed across North America',
            col: '#F87171',
            fill: '#2B1117',
          },
        ],
        clauses: [
          {
            bullet: '1959: Castro ousted US-backed Batista',
            spoken:
              'Head to Heading One. After Fidel Castro seized American businesses in nineteen-fifty-nine, Washington slapped a trade embargo on Cuba and pushed him toward Moscow.',
          },
          {
            bullet: 'Apr 1961: Bay of Pigs invasion collapsed',
            spoken:
              'In April sixty-one, fourteen hundred CIA-backed Cuban exiles failed at the Bay of Pigs—humiliating Kennedy and convincing Castro he needed Soviet protection.',
          },
          {
            bullet: 'US Jupiter missiles already sat in Turkey',
            spoken:
              'Meanwhile, Khrushchev felt threatened by American Jupiter nuclear missiles parked right on the Soviet border inside Turkey.',
          },
          {
            bullet: 'May 1962: Soviet missiles placed in Cuba',
            spoken:
              'So in May nineteen-sixty-two, Moscow secretly shipped nuclear launch pads ninety miles off Florida—rebalancing nuclear deterrence overnight.',
          },
        ],
      },
      {
        id: 'slide_2_quarantine',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2 OF 3 • THE THIRTEEN DAYS & NAVAL QUARANTINE',
        chapter: '2. U-2 Discovery, ExComm & Quarantine (14–24 Oct 1962)',
        voiceKey: 'yt_teacher_male',
        image: '/images/cold_war/jfk_excomm_cabinet_room_1962.jpg',
        insetPosition: 'top',
        credit: 'President Kennedy & Advisors During the Cuban Missile Crisis (Oct 1962) • Public Domain',
        tag: 'HEADING 2 • 14–24 OCT',
        heading: 'Naval Quarantine',
        diagramEyebrow: 'KENNEDY’S EXCOMM CHOICE • 16–24 OCTOBER 1962',
        diagramTitle: 'Naval "Quarantine" Bought Superpowers Thinking Time',
        topBeats: [
          { text: '14 Oct: U-2 photographed Cuban missile pads', bg: '#261D10', stroke: '#FBBF24', col: '#FDE68A', bold: false },
          { text: '22 Oct: DEFCON 2 & 500-mile quarantine', bg: '#132136', stroke: '#38BDF8', col: '#BAE6FD', bold: false },
          { text: '24 Oct: Soviet ships stopped & turned back', bg: '#0E241E', stroke: '#34D399', col: '#A7F3D0', bold: true },
        ],
        clashBanner: 'EXCOMM DILEMMA • HAWKS VS QUARANTINE',
        leftCard: {
          eyebrow: 'MILITARY HAWKS',
          title: 'Air Strikes or Invasion',
          verb: 'Instant high escalation:',
          lines: ['Kill Soviet base crews', 'Could not guarantee 100% hit', 'Risked Berlin retaliation'],
        },
        centerLabel: ['22', 'OCT'],
        rightCard: {
          eyebrow: 'KENNEDY’S CHOICE',
          title: '500-Mile Quarantine',
          verb: 'Controlled firm barrier:',
          lines: ['Dodged war-word "blockade"', 'Gave Khrushchev pause time', 'Ships stopped on 24 Oct'],
        },
        outcomeBar: 'CONSEQUENCE: STANDOFF SHIFTED FROM BOMBS TO SUPERPOWER TALKS',
        clauses: [
          {
            bullet: '14 Oct: U-2 spotted Cuban launch pads',
            spoken:
              'Now Heading Two. On fourteen October nineteen-sixty-two, American U-Two spy photos confirmed Soviet launch pads at San Cristóbal.',
          },
          {
            bullet: 'ExComm rejected immediate air strikes',
            spoken:
              'Kennedy’s top team, ExComm, rejected immediate air strikes because killing Soviet crews risked nuclear war or retaliation on West Berlin.',
          },
          {
            bullet: '22 Oct: DEFCON 2 & naval quarantine',
            spoken:
              'On twenty-two October, raising forces to DEFCON Two, Kennedy announced a five-hundred-mile naval quarantine—carefully avoiding the legal war-word blockade.',
          },
          {
            bullet: '24 Oct: Soviet freighters turned back',
            spoken:
              'Two days later, approaching Soviet cargo ships stopped dead at the line and turned home—buying leaders crucial hours to negotiate.',
          },
        ],
      },
      {
        id: 'slide_3_deal',
        kind: 'split',
        visualMode: 'caviglioli_clash',
        crumbStep: 2,
        noteSectionLabel: 'HEADING 2B • BLACK SATURDAY & THE SECRET TURKEY DEAL',
        chapter: '3. Two Letters, U-2 Shootdown & Secret Turkey Swap (26–28 Oct)',
        voiceKey: 'yt_teacher_male',
        image: '/images/cold_war/us_navy_p2_neptune_cuban_missile_1962.jpg',
        insetPosition: 'center',
        credit: 'US Navy Patrol Aircraft Monitoring Soviet Freighter During Quarantine (Oct 1962) • PD',
        tag: 'HEADING 2B • 26–28 OCT',
        heading: 'Secret Deal Saved Peace',
        diagramEyebrow: 'CLIMAX ON BLACK SATURDAY • 26–28 OCTOBER 1962',
        diagramTitle: 'Ignore Second Threat — Secretly Trade Turkish Missiles',
        topBeats: [
          { text: '26 Oct: pull out if USA vows no invasion', bg: '#132136', stroke: '#38BDF8', col: '#BAE6FD', bold: false },
          { text: '27 Oct: stiffer note + U-2 pilot shot down', bg: '#381218', stroke: '#F87171', col: '#FCA5A5', bold: true },
          { text: '28 Oct: missiles out via secret deal', bg: '#0E241E', stroke: '#34D399', col: '#A7F3D0', bold: false },
        ],
        clashBanner: 'THE TWO-PART 28 OCTOBER RESOLUTION',
        leftCard: {
          eyebrow: 'PUBLIC AGREEMENT',
          title: 'Open Non-Invasion Pledge',
          verb: 'What voters & allies saw:',
          lines: ['USSR packed Cuba missiles', 'USA vowed never to invade', 'Kennedy hailed as strong'],
        },
        centerLabel: ['BACK', 'DOOR'],
        rightCard: {
          eyebrow: 'ROBERT KENNEDY SECRET',
          title: 'Turkey Jupiters Pulled',
          verb: 'Whispered to envoy Dobrynin:',
          lines: ['US Jupiters left in 6 months', 'Must stay strictly secret', 'Khrushchev fell in Oct 1964'],
        },
        outcomeBar: 'INSIGHT: BACK-CHANNEL TALKS PREVENTED MUTUAL NUCLEAR WAR',
        clauses: [
          {
            bullet: '26–27 Oct: two letters & U-2 pilot killed',
            spoken:
              'Still under Heading Two: after a calmer Friday letter, Moscow’s stiffer Saturday letter demanded Turkey missiles out just as Soviet fire shot down U-Two pilot Rudolf Anderson.',
          },
          {
            bullet: 'Robert Kennedy bypassed crisis via Dobrynin',
            spoken:
              'Ignoring generals urging raids, John and Robert Kennedy answered only the first letter publicly while cutting a secret back-channel deal with envoy Dobrynin.',
          },
          {
            bullet: 'Secret promise: pull US Jupiters from Turkey',
            spoken:
              'America vowed publicly never to invade Cuba—and promised secretly to dismantle its ageing Jupiter missiles in Turkey within months.',
          },
          {
            bullet: '28 Oct: Moscow pulled out; Khrushchev fell later',
            spoken:
              'Khrushchev agreed on twenty-eight October—saving the world from war, though keeping Turkey secret made him look weak before Kremlin rivals ousted him in sixty-four.',
          },
        ],
      },
      {
        id: 'slide_4_hotline',
        kind: 'split',
        visualMode: 'caviglioli_stat_split',
        crumbStep: 3,
        noteSectionLabel: 'HEADING 3 OF 3 • HOTLINE & NUCLEAR ARMS TREATIES (1963–68)',
        chapter: '4. From Nuclear Brink to Safer Diplomacy (1963–1968)',
        voiceKey: 'yt_teacher_male',
        image: '/images/gcse_cold_war/kt2/cw_l6_banner_us_navy_quarantine_1962.jpg',
        insetPosition: 'center',
        credit: 'US Navy Destroyers on Quarantine Patrol Off Cuba (1962, US National Archives) • PD',
        tag: 'HEADING 3 • 1963–68',
        heading: 'Peace Guardrails',
        diagramEyebrow: 'LONG-TERM CONSEQUENCES FOR SUPERPOWER RELATIONS',
        diagramTitle: 'Mutual Shock Replaced Slow Letters With Direct Arms Treaties',
        statBig: '1963',
        statFontSize: 64,
        statTitle: 'HOTLINE & TEST BAN',
        statLines: ['June 1963 Direct Link', 'Aug 1963 Test Ban Treaty', '1968 Non-Proliferation'],
        whyTitle: 'HOW DID RELATIONS ACTUALLY IMPROVE?',
        whyBody: 'Leaders feared accidental nuclear war',
        splitBanner: 'IMMEDIATE THAW VS REMAINING COLD WAR LIMITS',
        leftSplit: {
          badge: 'DÉTENTE GUARDRAILS',
          title: '3 Historic Agreements',
          bullets: ['1963 Moscow–Washington link', '1963 Ban on open atomic tests', '1967 Space & 1968 NPT pacts'],
        },
        rightSplit: {
          badge: 'RIVALRY REMAINED',
          title: 'Tension Did Not End',
          bullets: ['USSR raced for nuclear parity', 'Cuba stayed Soviet ally', '1968 Prague Spring followed'],
        },
        clauses: [
          {
            bullet: 'June 1963: Moscow–Washington Hotline',
            spoken:
              'Finish at Heading Three. Having waited hours for coded telegrams, engineers opened a direct Moscow-to-Washington Hotline in June nineteen-sixty-three.',
          },
          {
            bullet: 'Aug 1963: Limited Test Ban Treaty',
            spoken:
              'That August, America, Britain, and the USSR signed the Limited Test Ban Treaty—halting atomic blasts in air, sea, and space.',
          },
          {
            bullet: '1967 Space & 1968 Nuclear pacts',
            spoken:
              'That spirit paved the nineteen-sixty-seven Outer Space Treaty and sixty-eight Non-Proliferation Treaty capping nuclear spread.',
          },
          {
            bullet: 'Crisis rules cut direct nuclear risk',
            spoken:
              'Arms racing continued underneath, yet sixty-two proved both superpowers now accepted guardrails to prevent direct nuclear suicide.',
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
        credit: 'Examiner Diagnostic • Importance & Superpower Impact',
        tag: 'EXAMINER TRAP • GRADE 4 VS GRADE 9',
        heading: 'Measure Change in Relations',
        pureSilence: true,
        examStem: 'Explain the importance of the Cuban Missile Crisis (1962) for superpower relations.',
        grade4Text: 'Kennedy put ships around Cuba for 13 days, and Khrushchev blinked first and took the missiles back to Russia.',
        grade4Verdict: 'NARRATES CRISIS — ZERO EXPLANATION OF POST-1962 RELATIONS',
        grade9Part1: 'Brinkmanship exposed slow links & secret Turkey-missile nuclear parity,',
        grade9Part2: 'driving 1963 Hotline, Test Ban Treaty & 1968 NPT—while arms rivalry ran on.',
        grade9Verdict: 'LINKS NEAR-DISASTER DIRECTLY TO HOTLINE & TREATIES → GRADE 9',
        clauses: [
          {
            bullet: 'Trap: stopping on 28 Oct like a story',
            spoken: 'Examiner Trap. In an Importance question, describing Kennedy’s quarantine earns only low marks if you stop when the ships turn round.',
          },
          {
            bullet: 'Link near-war shock to 1963 Hotline',
            spoken: 'To hit Grade Nine, explicitly connect how terrifying near-disaster forced the nineteen-sixty-three Hotline, Test Ban Treaty, and sixty-eight Non-Proliferation pact,',
          },
          {
            bullet: 'Note secret Turkey deal & Soviet parity push',
            spoken: 'while noting how keeping the Turkey swap secret undermined Khrushchev and spurred Soviet missile parity.',
          },
        ],
      },
      {
        id: 'recall_check',
        kind: 'recall',
        chapter: '5-Second Active Recall Check',
        question: 'Which secret US missile trade ended the crisis—and which TWO 1963 breakthroughs followed?',
        answer: 'Turkey Jupiters • Hotline & Test Ban Treaty',
        feedback: 'Robert Kennedy quietly pledged US Jupiter removal from Turkey; 1963 brought the Hotline and Limited Test Ban Treaty.',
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
