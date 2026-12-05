/**
 * Part 4 (KT4) Lesson Data (Lesson 13: Historic Environment Hub — 2027, 2028 & 2029 Sites)
 * AQA GCSE (9–1) History Paper 2 Section B (8145/2B/A):
 * Norman England, c1066–c1100 — The Historic Environment of Norman England
 */

const KT4_LESSONS = [
  // ==========================================================================
  // LESSON 13 (KT 4.1): Historic Environment Studio Hub (2027 / 2028 / 2029)
  // ==========================================================================
  {
    id: 'lesson_4_1',
    num: '13',
    ktNum: 4,
    prefix: 'KT 4.1',
    thematic_strand: 'Historic Environment Enquiry (Q4 · 16 Marks)',
    title: 'KT 4.1: Historic Environment Studio Hub — Hastings, White Tower & Castle Acre',
    enquiry: 'How do Norman battlefields, stone keeps, and priories illuminate conquest, control, and monasticism?',
    datesBadge: '2027–2029 Exam Sites',
    topicLabel: 'Part 4 (KT4): The historic environment of Norman England',
    specification_anchor:
      '4.1 Location, physical layout, architectural/terrain features, and functions of the specified site (2027 Battle of Hastings; 2028 The White Tower; 2029 Castle Acre Priory); key people connected with the site and how its physical features reflect Norman conquest, feudal control, architecture, or monasticism; using site-specific physical evidence to evaluate 16-mark Paper 2B Question 4 historical statements.',
    learning_objective:
      'Master AQA Paper 2B Question 4 (16 marks, 0 SPaG) by analysing location, layout, architectural/terrain features, functions, and key people across the 2027 Battle of Hastings, 2028 White Tower, and 2029 Castle Acre Priory.',
    banner_image: '/images/aqa_norman_england/he_2028_white_tower_exterior.jpg',
    banner_caption:
      'The White Tower at the Tower of London, showing pale imported Caen limestone corners, rounded turrets, and arched Romanesque windows begun c1078 (CC BY 2.0).',
    bridges: ['5 Exam Lenses', '2027 Hastings', '2028 White Tower', '2029 Castle Acre', 'Q4 16m Mastery'],
    aqa_historic_environment: {
      unitId: 'aqa_norman_england',
      paperLabel: 'AQA Paper 2B • Question 4 (16 Marks · 10% of GCSE · 0 SPaG)',
      sites: [
        {
          year: '2027',
          siteId: 'aqa_he_norman_2027_battle_of_hastings',
          label: 'The Battle of Hastings (1066)',
          shortLabel: 'Battle of Hastings',
        },
        {
          year: '2028',
          siteId: 'aqa_he_norman_2028_white_tower',
          label: 'The White Tower, London',
          shortLabel: 'White Tower',
        },
        {
          year: '2029',
          siteId: 'aqa_he_norman_2029_castle_acre_priory',
          label: 'Castle Acre Priory, Norfolk',
          shortLabel: 'Castle Acre Priory',
        },
      ],
    },
    stages: [
      {
        stage: 1,
        date: '2027–2029 Sites',
        title: 'Mastering the Five Historic Environment Lenses',
        tag: '🔍 FIVE Q4 LENSES',
        actor: 'Norman Builders, Commanders & Exam Candidates',
        trigger: 'AQA Paper 2B Question 4 tests site evidence directly against the wider Norman world.',
        desc: 'historic environment • location • physical layout • architectural • terrain features • functions • specified site',
        connective:
          'Converts stones, ridge contours, and cloisters into sharp historical arguments about Norman conquest and society.',
        question: 'How do the five historic environment lenses unlock Paper 2B Question 4?',
        level_4:
          'Top Paper 2B Question 4 answers link location, physical layout, architectural or terrain features, functions, and key people connected with the site directly to Norman conquest, feudal control, architecture, or monasticism.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Interactive Q4 Exam Toolkit',
          title: 'The Five Lenses Every AQA Historic Environment Answer Needs',
          default_index: 0,
          caption: 'Tap each exam lens before launching your target 2027, 2028, or 2029 site inside the Interactive Studio below.',
          steps: [
            {
              tab_label: '1. Location & Terrain',
              date: 'Where It Stood',
              badge: 'Strategic Setting',
              color: '#0369a1',
              title: 'Why Position & Geography Mattered',
              prose:
                'Explain why exact placement mattered—from Senlac Ridge blocking the Sussex road through Anderida forest, to the White Tower’s Thames corner inside London’s Roman wall, to Castle Acre’s River Nar valley beside Warenne’s castle.',
              so_what: 'Location always reveals military chokepoints, river trade, or feudal lordship.',
            },
            {
              tab_label: '2. Function & Purpose',
              date: 'Why It Was Built',
              badge: 'Shifting Roles',
              color: '#b45309',
              title: 'Military Control, Royal Majesty & Intercessory Prayer',
              prose:
                'Show how site functions reflected Norman priorities: breaking Harold’s shieldwall and founding Battle Abbey, projecting intimidating palace-fortress authority in London, or singing Cluniac prayers in Norfolk.',
              so_what: 'Always link physical function directly to wider Norman challenges.',
            },
            {
              tab_label: '3. Layout & Design',
              date: 'Stones & Slopes',
              badge: 'Physical Evidence',
              color: '#047857',
              title: 'Ridges, 4.6m Caen Walls & Blind Arcading',
              prose:
                'Use exact architectural and terrain features—200-foot ridge slopes, St John’s Chapel’s Romanesque arches and first-floor keep door, or Barnack stone blind arcading and flushed reredorter—to prove your argument.',
              so_what: 'Concrete physical evidence keeps essays out of vague storytelling.',
            },
            {
              tab_label: '4. People & Debate',
              date: 'Key Figures',
              badge: '16-Mark Judgement',
              color: '#991b1b',
              title: 'Connecting Key People to Competing Factors',
              prose:
                'Link William I, Harold, Bishop Gundulf, Rufus, or William de Warenne II to the named essay factor first, then compare two clear alternative factors cleanly before reaching a sustained judgement.',
              so_what: 'Never write a tour-guide list: weigh which factor mattered most.',
            },
          ],
        },
        vss_img: '/images/aqa_norman_england/he_2028_white_tower_exterior.jpg',
        vss_stat: '16 Marks • 0 SPaG • 10% of GCSE',
        vss_html:
          'The <strong>historic environment</strong> examines <strong>location</strong>, <strong>functions</strong>, <strong>physical layout</strong>, <strong>architectural</strong> and <strong>terrain features</strong>, and key <strong>people connected</strong> with a <strong>specified site</strong> whose features <strong>reflect</strong> Norman rule.',
        svgConfig: {
          type: 'flow',
          kicker: 'FIVE AQA Q4 HISTORIC ENVIRONMENT LENSES',
          steps: [
            { label: 'Location & Layout', sub1: 'Strategic geography', sub2: 'Terrain & plan' },
            { label: 'Features & People', sub1: 'Stones, slopes & halls', sub2: 'Builders & leaders' },
            { label: 'Wider Context', sub1: 'Conquest & feudalism', sub2: '16m comparative verdict' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Part 4 examines the <strong>historic environment</strong> of Norman England, worth sixteen marks on <strong>Paper 2B Question 4</strong> with zero extra SPaG marks. Rather than writing a flat guidebook description, historians study a specified site across five clear lenses. These focus on location, intended functions, physical layout, key people connected with the site, and wider Norman society.',
          '<span class="para-ref">[1.2]</span> Every site’s architectural and terrain features reflect Norman <strong>conquest</strong>, <strong>feudal control</strong>, <strong>architecture</strong>, and monasticism. Using site-specific physical evidence to evaluate historical statements, the Studio below unlocks maps, tours, and essay plans. Explore 2027 (Battle of Hastings), 2028 (The White Tower), or 2029 (Castle Acre Priory).',
        ],
      },
      {
        stage: 2,
        date: '2027 Site · Oct 1066',
        title: '2027 Specified Site: The Battle of Hastings (1066)',
        tag: '⚔️ 2027 BATTLE OF HASTINGS',
        actor: 'William of Normandy, Harold II & Housecarls',
        trigger: 'Senlac Ridge’s steep slope, boggy flanks, Pevensey fort, and Battle Abbey’s altar shaped the conquest’s decisive day.',
        desc: '2027 Battle of Hastings • Senlac Ridge • Pevensey • feigned retreats • Battle Abbey',
        connective:
          'Connects Sussex terrain and combined-arms warfare straight to Norman victory and Battle Abbey’s foundation.',
        question: 'How did terrain features and tactics decide the 2027 Battle of Hastings site?',
        level_4:
          'For 2027 Battle of Hastings essays, steep 750-metre Senlac Ridge and marshy flanks let Harold’s shieldwall resist for six hours after Stamford Bridge, before Pevensey’s coastal fort, high-angle archers, and feigned retreats broke the crest—marked later by Battle Abbey.',
        image: '/images/aqa_norman_england/hastings_phase1_landing_march.svg',
        image_alt: 'Natural Earth d3-geo campaign map showing Stamford Bridge, Pevensey landing, and the forced march to Senlac Ridge',
        caption:
          '2027 Historic Environment campaign map: Stamford Bridge forced march, unopposed Pevensey landing, and the narrow Weald road to Senlac Ridge (Hub Cartography).',
        vss_photo: true,
        vss_stat: '2027 Exam • Senlac Ridge & Pevensey',
        vss_html:
          'The <strong>2027 Battle of Hastings</strong> environment links Senlac Ridge’s <strong>terrain features</strong>, combined-arms tactics, and Battle Abbey to Norman <strong>conquest</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> For 2027 candidates, the specified site is the battlefield of the <strong>2027 Battle of Hastings</strong> (14 October 1066). After landing unopposed at Pevensey on 28 September and raising a wooden fort at Hastings, Duke William drew exhausted King Harold south from Stamford Bridge. Harold blocked the narrow Weald road atop steep, 750-metre Senlac Ridge guarded by muddy flanks.',
          '<span class="para-ref">[2.2]</span> All morning, Senlac’s steep slope negated Norman horsemen against Harold’s tight housecarl shieldwall. Yet once Breton panic and deliberate feigned retreats lured part-time fyrdmen downhill toward Telham Hill—paired with plunging archery—knights breached the crest and slew Harold. Years later, William placed Battle Abbey’s high altar squarely over Harold’s death spot as royal penance.',
        ],
      },
      {
        stage: 3,
        date: '2028 Site · c1078–1100',
        title: '2028 Specified Site: The White Tower, London',
        tag: '🏰 2028 THE WHITE TOWER',
        actor: 'William I, Bishop Gundulf, Rufus & Ranulf Flambard',
        trigger: 'Begun c1078 inside London’s Roman wall, the 27-metre Caen-stone keep fused fortress terror with palace majesty.',
        desc: '2028 The White Tower • Bishop Gundulf • Caen stone • St John’s Chapel • feudal control',
        connective:
          'Showcases how thick walls, first-floor doors, and St John’s Chapel broadcast irreversible Norman rule over London.',
        question: 'What does the White Tower reveal about conquest and feudal control?',
        level_4:
          'Prescribed for 2028, The White Tower reflects Norman conquest and feudal control: built by Bishop Gundulf inside London’s Roman wall with 4.6-metre Caen-stone walls, first-floor entry, internal well, Council Chamber, and Romanesque St John’s Chapel.',
        image: '/images/aqa_norman_england/he_2028_white_tower_thames.jpg',
        image_alt: 'Tower of London viewed across the River Thames showing the tall pale White Tower keep rising behind outer battlements',
        caption:
          '2028 Historic Environment plate: The White Tower rising above London’s Thames riverfront, guarding shipping while intimidating London citizens (CC BY-SA 3.0).',
        vss_photo: true,
        vss_stat: '2028 Exam • 27m Caen Keep (c1078)',
        vss_html:
          'The <strong>2028 The White Tower</strong> study connects Bishop Gundulf’s 4.6m Caen-stone keep, St John’s Chapel, and Thames siting to <strong>feudal control</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> For 2028 exams, <strong>The White Tower</strong> in London reveals how <strong>conquest</strong> matured into permanent <strong>feudal control</strong>. William I ordered the fortress around 1078 under monk-architect Bishop Gundulf of Rochester. Rising 27 metres beside the south-east Roman wall, the keep watched both Thames shipping and restless London citizens.',
          '<span class="para-ref">[3.2]</span> Its architectural design balanced siege fear with royal majesty. Thick 4.6-metre walls trimmed in pale Caen limestone, a first-floor doorway, spiral stairs, and an internal well helped a small garrison survive attack. Upper Council halls and St John’s Chapel showed William I and Rufus ruled as God-chosen kings.',
        ],
      },
      {
        stage: 4,
        date: '2029 Site · c1089–1100',
        title: '2029 Specified Site: Castle Acre Priory, Norfolk',
        tag: '⛪ 2029 CASTLE ACRE PRIORY',
        actor: 'William de Warenne II, Gundrada’s Kin & Cluniac Monks',
        trigger: 'Built half a mile from Warenne’s Norfolk castle, Castle Acre’s ornate Cluniac priory paired feudal lordship with prayer.',
        desc: '2029 Castle Acre Priory • William de Warenne • Cluniac • West Front • monasticism',
        connective:
          'Links Barnack-stone Romanesque arcades, cloisters, and River Nar drainage straight to Cluniac reform and baronial piety.',
        question: 'How does Castle Acre Priory reflect Norman monasticism and aristocratic patronage?',
        level_4:
          'Prescribed for 2029, Castle Acre Priory (founded c1089 by William de Warenne II near his Norfolk castle) embodies Norman monasticism and patronage through its Cluniac status, Barnack-stone Romanesque West Front, cloister square, Prior’s Lodging, and River Nar reredorter.',
        image: '/images/aqa_norman_england/he_2029_castle_acre_west_front.jpg',
        image_alt: 'Ornate Romanesque West Front of Castle Acre Priory showing stacked Barnack stone blind arches beside the Prior’s Lodging',
        caption:
          '2029 Historic Environment plate: Ornate Romanesque blind arcading on Castle Acre Priory’s Barnack limestone West Front alongside the Prior’s Lodging (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: '2029 Exam • Cluniac House (c1089)',
        vss_html:
          'The <strong>2029 Castle Acre Priory</strong> study links Warenne’s castle-valley patronage, ornate Romanesque <strong>architecture</strong> on the West Front, and cloister to Cluniac <strong>monasticism</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> For 2029 students, <strong>Castle Acre Priory</strong> in Norfolk illuminates Norman <strong>monasticism</strong> and baronial patronage. William de Warenne II founded it around 1089 as a Cluniac daughter house of Lewes Priory. Its monks moved from Warenne’s cramped castle bailey into the sheltered River Nar valley, half a mile from his fortress.',
          '<span class="para-ref">[4.2]</span> Its stones showcase both Cluniac reform and aristocratic wealth. An ornate Barnack-limestone West Front dazzled rural Norfolk with Romanesque blind arches and chevron carvings. Behind stood a square cloister, chapter house, piped river reredorter (latrines), and heated Prior’s Lodging, where monks prayed for Warenne souls and fed local poor.',
        ],
      },
      {
        stage: 5,
        date: 'Exam Mastery',
        title: 'Answering Paper 2B Question 4 & Launching the Studio',
        tag: '🎓 Q4 MASTERY STUDIO',
        actor: 'AQA Paper 2B Candidates',
        trigger: 'High-scoring Q4 essays avoid tour-guide description by weighing three factors using site-specific physical evidence.',
        desc: 'Paper 2B Question 4 • 16-mark • site-specific physical evidence • historical statements',
        connective:
          'Unlocks full interactive tours, 3-phase battle maps, Feature Linkers, and 16-mark essay sandboxes below.',
        question: 'How do you avoid the tour-guide trap on Paper 2B Question 4?',
        level_4:
          'To hit Level 4 on 16-mark Paper 2B Question 4, test the stated factor first using concrete site-specific physical evidence tied to wider Norman context, evaluate two alternative factors equally well, and end with a comparative judgement.',
        image: '/images/aqa_norman_england/hastings_phase3_feigned_retreat_victory.svg',
        image_alt: 'Natural Earth tactical map tracing Hastings feigned retreats, coastal Dover route, Berkhamsted surrender, and Westminster coronation',
        caption:
          'Natural Earth aftermath map from Hastings to Berkhamsted and Westminster—demonstrating how physical site events fed national political outcomes in Q4 essays (Hub Cartography).',
        vss_photo: true,
        vss_stat: '0 Tour-Guide Trap • Weigh 3 Factors',
        vss_html:
          'Use <strong>site-specific physical evidence</strong> in the Studio below to evaluate <strong>16-mark</strong> <strong>Paper 2B Question 4</strong> <strong>historical statements</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> <strong>Paper 2B Question 4</strong> always gives one comparative challenge: testing how far studying your site supports a stated factor. Merely listing stones, rooms, or battle moves—the "tour-guide trap"—caps marks in Level 1 or 2. Always tie <strong>site-specific physical evidence</strong> directly to wider Norman power, society, or faith.',
          '<span class="para-ref">[5.2]</span> Across these 16-mark <strong>historical statements</strong> (with zero SPaG marks), analyse the stated factor first using sharp site facts. Then compare two alternative factors fairly and end with a reasoned judgement. Launch the <strong>Historic Environment Studio</strong> below for 2027, 2028, and 2029 interactive practice without writing source provenance.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'View Uphill Towards Battle Abbey and Senlac Ridge (2027 Site)',
        type: 'image',
        image: '/images/aqa_norman_england/he_2027_battle_abbey_senlac_ridge.jpg',
        image_alt: 'Sloping green meadow looking uphill toward the stone ruins and trees of Battle Abbey atop Senlac Ridge',
        caption:
          'View looking uphill from lower Norman slopes toward Senlac Ridge and Battle Abbey’s remains, showing the steep gradient Harold’s shieldwall defended on 14 October 1066 (CC BY-SA 4.0).',
        provenance: 'Modern landscape view across the 1066 Battle of Hastings hillside in East Sussex.',
        question_badge: '2027 Terrain Lens',
        question: 'How does Source A help explain why the Battle of Hastings lasted roughly nine hours?',
        model_answer:
          'Source A reveals the steep uphill gradient facing Norman infantry and cavalry charges, explaining why Harold’s locked shieldwall held the ridge summit for hours until feigned retreats drew fyrdmen downhill.',
        context:
          'Norman horsemen attacking uphill lost charge speed rapidly against axe-wielding housecarls standing on the crest.',
        discussion_prompt:
          'How can mentioning the slope visible in Source A turn a battle narrative into sharp Question 4 terrain analysis?',
      },
      {
        letter: 'B',
        title: 'Architectural Floorplan of the White Tower (2028 Site)',
        type: 'image',
        image: '/images/aqa_norman_england/he_2028_white_tower_plan.jpg',
        image_alt: 'Architectural plan showing the White Tower’s thick outer walls, Council Chamber, Great Hall, St John’s Chapel apse, and corner spiral stairs',
        caption:
          'Floorplan of the White Tower (begun c1078), revealing how 4.6-metre thick stone defences framed spacious upper royal halls and St John’s Chapel (Public Domain).',
        provenance: 'Architectural survey drawing of the upper principal storey of the White Tower, London.',
        question_badge: '2028 Layout Lens',
        question: 'What dual purpose of the White Tower does Source B demonstrate cleanly?',
        model_answer:
          'Source B demonstrates that the White Tower functioned simultaneously as an intimidating siege fortress—with thick outer stone walls and corner spiral stairs—and a grand royal palace housing the Council Chamber and Romanesque St John’s Chapel.',
        context:
          'Bishop Gundulf’s internal spine wall divided the hall cleanly for defensive survival while framing royal ceremonies.',
        discussion_prompt:
          'If asked whether status or intimidation mattered more at the White Tower, which details in Source B back each side?',
      },
      {
        letter: 'C',
        title: 'Wide Precinct View of Castle Acre Priory and Prior’s Lodging (2029 Site)',
        type: 'image',
        image: '/images/aqa_norman_england/he_2029_castle_acre_aerial_plan.jpg',
        image_alt: 'Wide photograph showing Castle Acre Priory’s Romanesque West Front, adjoining Prior’s Lodging, and outer valley meadow',
        caption:
          'Castle Acre Priory, Norfolk: ornate Romanesque church facade standing directly beside the Prior’s Lodging overlooking the River Nar valley (CC BY 3.0).',
        provenance: 'Wide precinct view of the 1089 Cluniac priory ruins at Castle Acre, Norfolk.',
        question_badge: '2029 Monastic Lens',
        question: 'How does Source C illustrate both Cluniac spiritual ambition and aristocratic wealth?',
        model_answer:
          'Source C juxtaposes the soaring Romanesque blind-arcaded church front—built in costly Barnack stone for Cluniac worship—with the comfortable heated Prior’s Lodging welcoming wealthy Warenne patrons and noble guests.',
        context:
          'Water from the nearby River Nar flushed the monks’ stone reredorter and stocked fishponds just south of the priory.',
        discussion_prompt:
          'Why did Cluniac priors need private heated guest halls like the Prior’s Lodging right next to monks’ silent cloisters?',
      },
      {
        letter: 'D',
        title: 'The Carmen de Hastingae Proelio on Senlac’s Slope (c1067)',
        type: 'text',
        quote:
          'A hill stood high near the woods where the English crowded thick upon the steep brow, their shields locked so tightly that scarce an arrow could pierce the wall; yet when our Normans feigned flight twice down the slope, the rustics broke line with wild shouts and perished on the lower plain.',
        provenance:
          'Adapted from Carmen de Hastingae Proelio (Song of the Battle of Hastings), written shortly after 1066.',
        question_badge: '2027 Tactics Evidence',
        question: 'How does Source D link terrain and tactics together for a 2027 Question 4 answer?',
        model_answer:
          'Source D proves Senlac’s steep wooded hill made Harold’s shieldwall nearly impenetrable until Norman feigned retreats tricked overeager defenders onto flat lower slopes where cavalry overwhelmed them.',
        context:
          'Notice how Source D distinguishes disciplined fighters on the hilltop from "rustics" (fyrd) who broke line downhill.',
        discussion_prompt:
          'What does Source D suggest about the interaction between terrain, English mistakes, and Norman cunning?',
      },
      {
        letter: 'E',
        title: 'William de Warenne II’s Foundation Charter for Castle Acre (c1090)',
        type: 'text',
        quote:
          'For the soul of my father William and my mother Gundrada, and for King William who gave us our lands, I confirm to the monks of St Pancras at Lewes the church of Acre with two carucates of land beside my castle, our mills, and meadows by the Nar, so Cluniac brothers may serve God there forever.',
        provenance:
          'Adapted from William de Warenne II’s Latin foundation charter for Castle Acre Priory, Norfolk (c1089–90).',
        question_badge: '2029 Charter Proof',
        question: 'What does Source E reveal about the connection between Castle Acre’s monks, the Warenne castle, and Norman kingship?',
        model_answer:
          'Source E shows Castle Acre Priory grew directly out of feudal loyalty and religious piety—endowed with mills and Nar meadows by the Warenne family right beside their castle to pray eternally for both family and king.',
        context:
          'Within one village, Castle Acre paired a mighty baronial earth-and-stone castle with a daughter priory of Lewes and Cluny.',
        discussion_prompt:
          'Compare Castle Acre’s charter motives with King William’s motive for raising Battle Abbey over Harold’s death spot.',
      },
    ],
    vocab: [
      { term: 'Historic environment', definition: 'Prescribed physical site (battlefield or building) analysed across five lenses for 16-mark Q4.' },
      { term: 'Paper 2B Question 4', definition: 'Compulsory 16-mark essay (0 SPaG) evaluating a statement using site-specific physical evidence.' },
      { term: 'Battle of Hastings (2027)', definition: 'AQA’s 2027 site study analysing Senlac Ridge terrain, Pevensey fort, combined arms, and Battle Abbey.' },
      { term: 'The White Tower (2028)', definition: 'AQA’s 2028 site study of Bishop Gundulf’s c1078 Caen-stone London keep, St John’s Chapel, and royal halls.' },
      { term: 'Castle Acre Priory (2029)', definition: 'AQA’s 2029 site study of Warenne’s c1089 Cluniac priory in Norfolk, its West Front, cloister, and river drain.' },
      { term: 'Bishop Gundulf', definition: 'Monk-architect Bishop of Rochester who designed the White Tower around 1078 for William I.' },
      { term: 'Caen limestone', definition: 'Pale cream French stone shipped across the Channel from Normandy to dress the White Tower and cathedrals.' },
      { term: 'Tour-guide trap', definition: 'Common Q4 mistake of listing physical features without linking them to wider Norman arguments.' },
    ],
    vocab_cloze_text:
      'Mastering Part 4’s [Historic environment] unlocks 16 marks on [Paper 2B Question 4] without falling into the [Tour-guide trap]. For [Battle of Hastings (2027)], analyse Senlac terrain; for [The White Tower (2028)], connect [Bishop Gundulf] and imported [Caen limestone] to London power; and for [Castle Acre Priory (2029)], trace Cluniac reform and Warenne lordship.',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'By 1087, how many native Anglo-Saxon abbots remained across English monasteries?', answer: 'Only three', explanation: 'Replacement of Saxon abbots sparked clashes such as Glastonbury in 1083.' },
        { stage: 2, question: 'Where did William de Warenne found England’s first Cluniac priory in 1077?', answer: 'Lewes Priory', explanation: 'Lewes soon founded daughter priories including Norfolk’s Castle Acre.' },
        { stage: 3, question: 'What c1077 Canterbury rulebook imposed uniform Benedictine silence, poverty, and obedience?', answer: 'Lanfranc’s Monastic Constitutions', explanation: 'Lanfranc standardised daily prayer and stripped private comforts from monks.' },
        { stage: 4, question: 'How many daily Latin services shaped monastic life from 2 a.m. Matins until dusk?', answer: 'Eight daily services', explanation: 'Monks combined regular prayer with silent meals and gatehouse alms.' },
        { stage: 5, question: 'Which English abbey preserved the Anglo-Saxon Chronicle in Old English until 1154?', answer: 'Peterborough Abbey', explanation: 'Almost everywhere else shifted rapidly to Latin usage in chronicles and schools.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'How many marks is AQA Paper 2B Question 4 worth, including SPaG?', options: ['Sixteen marks with zero SPaG marks', '20 marks with 4 SPaG', '8 marks only', '40 marks'], a: 'Sixteen marks with zero SPaG marks', explanation: 'Paper 2B Question 4 carries 16 marks and zero separate SPaG marks.' },
      { stage: 1, q: 'Which five lenses should every strong Historic Environment study cover?', options: ['Location, functions, physical layout, key people, and wider context', 'Modern gift shop prices and train routes', 'Random facts from other centuries', 'Only military battles without buildings'], a: 'Location, functions, physical layout, key people, and wider context', explanation: 'Linking physical features directly to wider Norman themes unlocks Level 4.' },
      { stage: 1, q: 'What is the "tour-guide trap" on Paper 2B Question 4?', options: ['Writing a flat guidebook description without wider Norman society', 'Using exact site dimensions', 'Comparing three factors fairly', 'Mentioning key builders'], a: 'Writing a flat guidebook description without wider Norman society', explanation: 'Pure physical description caps candidates in Levels 1–2.' },
      { stage: 1, q: 'Which wider Norman themes do Part 4 site features illuminate?', options: ['Conquest, feudal control, architecture, or monasticism', 'Tudor sea voyages only', 'Industrial cotton mills', 'Modern politics'], a: 'Conquest, feudal control, architecture, or monasticism', explanation: 'Every prescribed site connects directly to core Part 1–3 themes.' },
      { stage: 2, q: 'Which specific AQA exam year prescribes The Battle of Hastings (1066) as the Historic Environment site?', options: ['2027', '2028', '2029', '2026'], a: '2027', explanation: '2027 Paper 2B candidates examine the Battle of Hastings battlefield.' },
      { stage: 2, q: 'What key terrain features protected King Harold’s shieldwall on Senlac Ridge?', options: ['Steep 750-metre slope flanked by muddy valleys and forest rear', 'Flat open beaches', 'Stone town walls', 'Deep Thames moats'], a: 'Steep 750-metre slope flanked by muddy valleys and forest rear', explanation: 'Boggy flanks funnelled Normans into exhausting frontal uphill attacks.' },
      { stage: 2, q: 'Which nearby coastal strongholds anchored William’s campaign before 14 October 1066?', options: ['Pevensey Roman fort and Hastings wooden motte', 'White Tower and Rochester', 'Durham and York', 'Exeter and Chester'], a: 'Pevensey Roman fort and Hastings wooden motte', explanation: 'Coastal forts secured Channel supply lines and goaded Harold south.' },
      { stage: 2, q: 'What religious building did William later erect directly over the spot where Harold fell?', options: ['Battle Abbey’s high altar', 'Castle Acre Priory', 'St John’s Chapel', 'Lewes Keep'], a: 'Battle Abbey’s high altar', explanation: 'Battle Abbey commemorated victory while serving as royal penance for bloodshed.' },
      { stage: 3, q: 'Which specific AQA exam year prescribes The White Tower, London?', options: ['2028', '2027', '2029', '2025'], a: '2028', explanation: 'The White Tower is AQA’s prescribed Norman Historic Environment site for 2028.' },
      { stage: 3, q: 'Who supervised construction of London’s White Tower for King William I around 1078?', options: ['Bishop Gundulf of Rochester', 'Archbishop Stigand', 'Hereward the Wake', 'William de Warenne'], a: 'Bishop Gundulf of Rochester', explanation: 'Gundulf combined monastic architecture with military stone engineering.' },
      { stage: 3, q: 'What pale stone shipped across the Channel dressed the White Tower’s corners and chapel?', options: ['Caen limestone', 'Barnack marble', 'Cornish slate', 'Scottish red sandstone'], a: 'Caen limestone', explanation: 'Pale Caen limestone proclaimed Norman engineering wealth across London’s skyline.' },
      { stage: 3, q: 'How did the White Tower’s internal design guard against siege while housing royal majesty?', options: ['4.6m walls, first-floor entry, and internal well alongside Council Chamber and St John’s Chapel', 'Ground-floor glass shop windows', 'Wooden fences only', 'Zero upper halls'], a: '4.6m walls, first-floor entry, and internal well alongside Council Chamber and St John’s Chapel', explanation: 'It fused tough siege engineering with royal palace and Romanesque chapel display.' },
      { stage: 4, q: 'Which specific AQA exam year examines Castle Acre Priory, Norfolk?', options: ['2029', '2027', '2028', '2024'], a: '2029', explanation: 'Castle Acre Priory is AQA’s prescribed Norman Historic Environment site for 2029.' },
      { stage: 4, q: 'Which Norman nobleman founded Castle Acre Priory around 1089 near his Norfolk fortress?', options: ['William de Warenne II', 'Godwinson brothers', 'Bishop Odo and Flambard', 'Edwin and Morcar'], a: 'William de Warenne II', explanation: 'The Warenne earls established Castle Acre as a daughter house of Lewes Priory.' },
      { stage: 4, q: 'Which continental monastic order did Castle Acre Priory belong to?', options: ['Cluniac order (daughter of Lewes and Cluny)', 'Cistercian order', 'Carthusian order', 'Franciscan friars'], a: 'Cluniac order (daughter of Lewes and Cluny)', explanation: 'Cluniac houses followed Burgundy’s Cluny Abbey in splendid liturgy and strict discipline.' },
      { stage: 4, q: 'How did Castle Acre’s River Nar valley location support monastic life?', options: ['Sheltered monks outside the castle with a piped river reredorter (latrines)', 'It kept all ships out of Norfolk', 'It flooded the West Front yearly', 'It powered iron weapons forges'], a: 'Sheltered monks outside the castle with a piped river reredorter (latrines)', explanation: 'Smart valley siting provided clean hygiene, water drainage, and peace outside the castle.' },
      { stage: 5, q: 'How should a Level 4 Paper 2B Question 4 essay organise its argument?', options: ['Analyse the stated factor first, compare two alternatives, and give a judgement', 'Write a chronological story without mentioning the site', 'Evaluate author provenance for Interpretation A', 'List ten random dates without explanation'], a: 'Analyse the stated factor first, compare two alternatives, and give a judgement', explanation: 'Balanced comparison anchored in site-specific physical evidence earns 13–16 marks.' },
      { stage: 5, q: 'Why must candidates NEVER waste time writing author bias or source provenance in Question 4?', options: ['Question 4 awards zero SPaG and evaluates site evidence without source provenance', 'Provenance only counts on Question 1', 'All sites were built after 1200', 'Examiners ban mentioning William I'], a: 'Question 4 awards zero SPaG and evaluates site evidence without source provenance', explanation: 'Neither Q1 nor Q4 asks for source provenance on AQA Paper 2B.' },
      { stage: 5, q: 'What distinguishes a Level 4 physical feature sentence from a weak tour-guide sentence?', options: ['Tying site-specific physical evidence to wider Norman power, society, or faith', 'Measuring every brick in millimetres only', 'Naming modern tour opening hours', 'Ignoring key people connected with the site'], a: 'Tying site-specific physical evidence to wider Norman power, society, or faith', explanation: 'Every physical detail must prove a broader historical point.' },
      { stage: 5, q: 'What can pupils practise inside the Historic Environment Studio below Lesson 13?', options: ['Interactive practice across the 2027, 2028, and 2029 prescribed sites', 'Only KS3 quizzes', 'Only blank pages', 'Unrelated twentieth-century maps'], a: 'Interactive practice across the 2027, 2028, and 2029 prescribed sites', explanation: 'Pupils can switch exam years and drill site-to-context links interactively.' },
    ],
    exam_practice: {
      q1: {
        question: '2027 Historic Environment (Q4): "The main reason William of Normandy won the Battle of Hastings was his superior tactics and leadership." How far does a study of the Battle of Hastings support this statement? [16 marks]',
        tier_l1:
          'William won the Battle of Hastings because he had horsemen and archers and pretended to run away so the English ran down the hill and got killed.',
        tier_l2:
          'Superior Norman tactics and leadership clearly drove victory at Hastings: William rallied panicked Bretons by lifting his helmet, coordinated archers with mounted cavalry, and used feigned retreats to break Senlac Ridge’s shieldwall. However, Harold’s Stamford Bridge exhaustion, missing northern levies, and steep ridge terrain also heavily shaped the outcome.',
        tier_l4:
          '<p>A study of the 1066 Battle of Hastings strongly supports the judgement that Duke William’s superior tactics and calm battlefield leadership turned an even struggle into decisive conquest. For roughly six hours atop steep Senlac Ridge, traditional Anglo-Saxon tactics nearly held firm—until tactical flexibility proved decisive. Around midday, when Breton horsemen fled downhill amid rumours of his death, William shoved back his nasal helmet to rally his ranks and slaughter isolated pursuers. Learning swiftly from that accident, William integrated combined arms rarely seen in England: ordering massed archers to fire steep overhead volleys onto raised faces while disciplined Norman cavalry executed repeated feigned retreats down the Telham-facing slopes, enticing raw fyrd troops off the high ridge until horsemen pierced the shieldwall and killed King Harold late in the day.</p><p>However, physical terrain and pre-battle exhaustion weighed almost as heavily. The 750-metre east-west ridge crest—backed by Anderida Weald woodland and shielded on both flanks by boggy stream valleys—initially negated Norman heavy cavalry momentum completely, forcing costly frontal uphill assaults against housecarls wielding two-handed Danish axes. Meanwhile, Harold fought at Hastings with an understrength, exhausted army after marching 190 miles north to crush Harald Hardrada at Stamford Bridge on 25 September and rushing south without fresh northern levies under Earls Edwin and Morcar.</p><p>Finally, preparation and coastal fortification mattered: building pre-cut timber castles at Pevensey and Hastings protected William’s Channel lifeline while goading Harold into hasty battle. Overall, while Stamford Bridge fatigue and Senlac terrain shaped the first six hours, William’s leadership—especially turning cavalry feigned retreats and archery onto an unbroken wall—proved the indispensable catalyst of Norman victory.</p>',
      },
      q2: {
        question: '2028 Historic Environment (Q4): "The main reason for building the White Tower was to intimidate London and crush rebellions." How far does a study of the White Tower support this statement? [16 marks]',
        tier_l1:
          'The White Tower was built by William I with very thick stone walls and a high doorway so Londoners could not attack Norman soldiers inside.',
        tier_l2:
          'Military intimidation and security strongly drove the White Tower’s construction: begun c1078 inside London’s Roman wall with 4.6m walls, first-floor doorway, and internal well, it towered over timber Saxon London to deter revolts and Danish raids. However, upper royal halls, St John’s Chapel, and its Thames siting also show royal prestige, Christian kingship, and trade control mattered.',
        tier_l4:
          '<p>A study of the White Tower in London strongly confirms that military intimidation and security against urban or foreign rebellion were its primary driving purpose. Begun around 1078 under monk-architect Bishop Gundulf of Rochester to replace William’s temporary 1066 timber enclosure, the keep rose 27 metres above London’s timber skyline inside the south-east angle of the old Roman wall. Its monumental 4.6-metre thick ragstone walls—faced in gleaming whitewashed Caen limestone—sent an unmistakable visual warning across England’s largest city after the bitter 1067–75 revolts. Every defensive feature inside its floorplan reinforced siege survival: windowless vaulted lower stores, an elevated first-floor doorway requiring removable wooden stairs, tight clockwise spiral corner turrets hindering attackers, an internal dividing spine wall, and a deep freshwater well enabling a small Norman garrison to hold out indefinitely.</p><p>Nevertheless, reducing the White Tower solely to fear ignores how vividly it expressed royal prestige and Christian kingship. Unlike bare frontier motte-and-bailey forts, its spacious upper storeys housed a magnificent Great Hall, Council Chamber, stone fireplaces, and wall-built latrines—functioning as a glittering royal residence where William I and William II Rufus held court. Equally revealing, integrating serene St John’s Chapel cleanly into the south-east corner using smooth Caen stone and rounded Romanesque arches proclaimed that Norman monarchy stood blessed by God and continental Church reform.</p><p>Finally, strategic location beside the River Thames guarded England’s richest port and royal customs while Rufus’s 1097 outer curtain wall later served as state prison. Overall, while palace prestige, Romanesque faith, and Thames trade shaped its design, crushing rebellion and overawing London remained the decisive core purpose.</p>',
      },
      q3: {
        question: '2029 Historic Environment (Q4): "The main reason for founding and building Castle Acre Priory was to show the wealth and feudal status of the Norman aristocracy." How far does a study of Castle Acre Priory support this statement? [16 marks]',
        tier_l1:
          'Castle Acre Priory was built by the Warenne family near their castle with a fancy stone front to show everyone in Norfolk how rich and powerful they were.',
        tier_l2:
          'Displaying Norman wealth and feudal status clearly shaped Castle Acre Priory: William de Warenne II funded an ornate Barnack-stone West Front and spacious Prior’s Lodging right beside his family castle in Norfolk. However, genuine religious anxiety for salvation through Cluniac prayers, Lanfranc’s monastic reform movement, and community charity at the gatehouse also drove its foundation and layout.',
        tier_l4:
          '<p>A study of Castle Acre Priory in Norfolk clearly demonstrates that displaying Norman aristocratic wealth and feudal lordship strongly influenced its scale and placement. Endowed around 1089 by William de Warenne II just half a mile west of the family’s massive earth-and-stone fortress beside the Peddars Way, the priory physically paired baronial sword and prayer across the Nar valley. No expense was spared projecting Warenne status: costly cream Barnack limestone carried via Fenland waterways dressed an extraordinarily ornate West Front packed with tiered Romanesque blind arcading and chevron carvings, while the comfortable heated Prior’s Lodging welcomed travelling barons, bishops, and patrons in feudal style.</p><p>However, explaining Castle Acre purely as noble vanity misses the profound medieval religious faith driving its foundation. Deeply moved after visiting Cluny Abbey in Burgundy with his wife Gundrada before founding Lewes Priory (1077), William de Warenne I and his son truly feared purgatory after the bloodshed of 1066 and 1069–70. Endowing a Cluniac daughter priory ensured disciplined French monks chanted eight nonstop daily Latin services praying eternally for Warenne family and royal souls.</p><p>Equally important, Castle Acre’s layout embodied continental monastic reform and community service. Its square cloister garth, chapter house, and advanced River Nar water channel flushing the two-storey stone reredorter followed Lanfranc’s and Cluny’s strict standards of hygiene, silence, and Benedictine order—while gatehouse almoners fed local poor and tended herbal infirmaries. Thus, while Warenne wealth made Castle Acre dazzle visually, sincere religious anxiety and Cluniac monastic reform remained inseparable from its purpose.</p>',
      },
    },
    four_corners: {
      prompt: 'Which lens unlocks the SHARPEST evaluation marks on AQA Paper 2B Question 4?',
      corners: [
        { label: 'Physical Features -> Context', summary: 'Turning 4.6m Caen walls, slopes, or blind arches into wider Norman arguments.' },
        { label: 'Location & Geography', summary: 'Weald bottleneck, Thames Roman wall corner, and Nar valley explain function.' },
        { label: 'Weighing 3 Factors', summary: 'Testing the prompt cause fairly against two rivals wins 13–16 marks.' },
        { label: 'Avoiding Tour-Guide Trap', summary: 'Never describe rooms or battles without proving what they show about Normans.' },
      ],
    },
  },
];

module.exports = { KT4_LESSONS };
