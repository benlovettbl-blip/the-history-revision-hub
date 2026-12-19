/**
 * Part 4 (KT4) Lesson Data (Lesson 13: Historic Environment Hub — 2027, 2028 & 2029 Sites)
 * AQA GCSE (9–1) History Paper 2 Section B (8145/2B/C):
 * Elizabethan England, c1568–1603 — The Historic Environment of Elizabethan England
 */

const KT4_LESSONS = [
  // ==========================================================================
  // LESSON 13 (KT 4.1): Historic Environment Studio Hub (2027 / 2028 / 2029)
  // ==========================================================================
  {
    id: 'lesson_13',
    num: '13',
    ktNum: 4,
    prefix: 'KT 4.1',
    thematic_strand: 'Historic Environment Enquiry (Q4 · 16 Marks)',
    title: 'KT 4.1: Historic Environment Studio Hub — Armada, Kenilworth & Burghley’s Almshouses',
    enquiry: 'How do historic sites and battlefields illuminate the culture, values, and power of Elizabethan England?',
    datesBadge: '2027–2029 Exam Sites',
    topicLabel: 'Part 4 (KT4): The Historic Environment of Elizabethan England',
    specification_anchor:
      '4.1 The historic environment of Elizabethan England: location, function, structure, design, people connected with the site, how the site reflects the culture, values and fashions of the time, and how the site connects to wider Elizabethan England (2027 The Spanish Armada; 2028 Kenilworth Castle; 2029 Burghley’s Almshouses).',
    learning_objective:
      'Master AQA Paper 2B Question 4 (16 marks) by analysing location, function, structure, people connected with the site, and how the 2027 Spanish Armada, 2028 Kenilworth Castle, and 2029 Burghley’s Almshouses reflect wider Elizabethan society.',
    banner_image: '/images/aqa_elizabethan_england/he_2028_kenilworth_castle_aerial.jpg',
    banner_caption:
      'Thomas Jeavons’s 1832 engraving after J. M. W. Turner showing Kenilworth Castle’s red-sandstone towers rising above the mere valley where Robert Dudley adapted the fortress for Queen Elizabeth’s 1575 progress (CC0).',
    bridges: ['5 Exam Lenses', '2027 Spanish Armada', '2028 Kenilworth Castle', '2029 Burghley Almshouses', 'Mastery Q4 Essays'],
    aqa_historic_environment: {
      unitId: 'aqa_elizabethan_england',
      paperLabel: 'AQA Paper 2B • Question 4 (16 Marks · 10% of GCSE)',
      sites: [
        {
          year: '2027',
          siteId: 'aqa_he_elizabeth_2027_spanish_armada',
          label: 'The Spanish Armada (1588)',
          shortLabel: 'Spanish Armada',
        },
        {
          year: '2028',
          siteId: 'aqa_he_elizabeth_2028_kenilworth_castle',
          label: 'Kenilworth Castle (Warwickshire)',
          shortLabel: 'Kenilworth Castle',
        },
        {
          year: '2029',
          siteId: 'aqa_he_elizabeth_2029_burghleys_almshouses',
          label: 'Lord Burghley’s Almshouses (Stamford)',
          shortLabel: 'Burghley’s Almshouses',
        },
      ],
    },
    stages: [
      {
        stage: 1,
        date: '2027–2029 Sites',
        title: 'Mastering the Five Historic Environment Lenses',
        tag: '🔍 FIVE Q4 LENSES',
        actor: 'Historians, Site Builders & Exam Candidates',
        trigger: 'AQA Paper 2B Question 4 tests site evidence directly against the wider Elizabethan world.',
        desc: 'historic environment • location • function • structure • people connected with the site • culture',
        connective:
          'Turns architectural details, landscapes, and naval geography into sharp arguments about Elizabethan power and values.',
        question: 'How do the five historic environment lenses unlock Paper 2B Question 4?',
        level_4:
          'Examiners judge every historic environment essay by how well it links specific site evidence—location, function, structure, design, and people connected with the site—directly to Elizabethan politics, religion, culture, values, and fashions.',
        vss_img: '/images/aqa_elizabethan_england/he_2028_kenilworth_castle_aerial.jpg',
        vss_stat: '16 Marks • 10% of Total GCSE',
        vss_html:
          'Paper 2B Q4 tests <strong>location</strong>, physical <strong>layout</strong>, <strong>people connected with the site</strong>, and <strong>architectural</strong> features of the <strong>specified</strong> site using <strong>evidence</strong> for historical <strong>statements</strong>.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Interactive Q4 Exam Toolkit',
          title: 'The Five Lenses Every AQA Historic Environment Answer Needs',
          default_index: 0,
          caption: 'Tap each exam lens before launching your target 2027, 2028, or 2029 site inside the Interactive Studio below.',
          steps: [
            {
              tab_label: '1. Location & Geography',
              date: 'Where It Stood',
              badge: 'Strategic Setting',
              color: '#0369a1',
              title: 'Why Position Shaped Success or Danger',
              prose:
                'Explain why exact geography mattered—from the narrow Channel winds and shallow Dunkirk banks of the 1588 Armada, to Midlands Warwick beside royal roads at Kenilworth, to Stamford’s Great North Road bridge.',
              so_what: 'Location always reveals politics, trade routes, or military defence.',
            },
            {
              tab_label: '2. Function & Purpose',
              date: 'Why It Was Made',
              badge: 'Changing Uses',
              color: '#b45309',
              title: 'From Medieval Defence to Tudor Display and Welfare',
              prose:
                'Show how site function reflected Elizabethan priorities: royal sea-defence against Spain, luxury palace-courting during progresses at Kenilworth, or structured Protestant poor charity at Burghley’s Almshouses.',
              so_what: 'Always link physical function to wider Tudor problems.',
            },
            {
              tab_label: '3. Structure & Design',
              date: 'Culture, Values & Fashions',
              badge: 'Visual Evidence',
              color: '#047857',
              title: 'Bricks, Windows, Galleons and Gun Decks',
              prose:
                'Prove how design reflected culture, values, and fashions of the time—from low race-built galleon decks and Calais fireships to Kenilworth’s fragile tall glass towers and Stamford’s orderly twelve-bedesman chambers.',
              so_what: 'Concrete physical details lift essays straight into Level 4.',
            },
            {
              tab_label: '4. People & Wider Links',
              date: 'Actors & Debate',
              badge: '16-Mark Judgement',
              color: '#991b1b',
              title: 'Linking Individuals Directly to the Named Factor',
              prose:
                'Connect real figures—Howard, Drake, Medina Sidonia, Robert Dudley, architect William Spicer, or Lord Burghley—directly to the essay’s stated factor (such as religion, patronage, tactics, or poverty) alongside alternative factors.',
              so_what: 'Never just describe the site: argue which factor mattered most.',
            },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Part 4 studies the <strong>historic environment</strong> of <strong>Elizabethan England</strong>, carrying sixteen marks on Paper 2B Question 4 with zero extra SPaG marks. Rather than writing a tourist guidebook, students evaluate a named site using five clear lenses. These examine <strong>location</strong>, intended function, physical <strong>layout</strong>, key people connected with the site, and wider context.',
          '<span class="para-ref">[1.2]</span> Every site’s <strong>architectural</strong> and terrain features reflect Elizabethan <strong>culture, values and fashions</strong>. Physical evidence reveals deep shifts across politics, wealth, religion, poverty, and warfare. Below this lesson, the Interactive Studio opens tours and essays for your <strong>specified</strong> exam year: 2027, 2028, or 2029.',
        ],
      },
      {
        stage: 2,
        date: '2027 Site · July–Sept 1588',
        title: '2027 Specified Site: The Spanish Armada (English Channel & North Sea)',
        tag: '🚢 2027 SPANISH ARMADA',
        actor: 'Lord Howard, Francis Drake, Medina Sidonia & Parma',
        trigger: 'Narrow Channel geography, race-built hulls, Calais anchorage, and storms shaped the 1588 maritime battlefield.',
        desc: '2027 Spanish Armada • English Channel • Calais • Gravelines • tactics and technology',
        connective:
          'Connects Matthew Baker’s ship design and coastal beacon systems straight into Protestant survival.',
        question: 'How did coastal terrain and ship structure shape the 1588 Armada?',
        level_4:
          'For 2027’s Spanish Armada site study, narrow English Channel currents, shallow Dunkirk flats lacking deep ports, agile race-built galleon designs, Calais fireships, Gravelines’ four-wheeled gunnery, and Atlantic gales combined to shatter Philip II’s invasion.',
        image: '/images/aqa_elizabethan_england/armada_phase1_channel_crescent.svg',
        image_alt:
          'Natural Earth cartographic map of the English Channel showing the July–August 1588 Armada approach past Lizard Point, Plymouth, Portland Bill, and Isle of Wight',
        caption:
          '2027 Historic Environment battle route map: English Channel headlands, warning beacons, and coastal harbours that aided fast English resupply during July–August 1588 (Hub Cartography).',
        vss_photo: true,
        vss_stat: '2027 Exam • Channel to Ireland',
        vss_html:
          'The <strong>2027 Spanish Armada</strong> environment reveals how Channel <strong>terrain</strong>, Dunkirk sandbanks, and warship <strong>structure</strong> decided naval <strong>warfare</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> For pupils sitting exams in <strong>2027</strong>, the specified site is the maritime corridor of <strong>The Spanish Armada (1588)</strong>. It stretches from Plymouth past Calais and Gravelines to rocky Scottish and Irish coasts. Its coastal <strong>location</strong> and marine <strong>terrain</strong> proved decisive: English ports supplied fast resupply, while Parma’s barges sat trapped behind shallow Dunkirk sandbanks.',
          '<span class="para-ref">[2.2]</span> Equally revealing was warship <strong>structure</strong> during naval <strong>warfare</strong>. Tall Spanish transports resembled floating medieval forts for close boarding. By contrast, Baker’s sleek race-built galleons mounted rapid four-wheeled broadsides shaped by Atlantic privateering. Fireships at Calais, Gravelines guns, and northern storms defended England’s <strong>religion</strong> and independence.',
        ],
      },
      {
        stage: 3,
        date: '2028 Site · 1563–1575',
        title: '2028 Specified Site: Kenilworth Castle (Warwickshire)',
        tag: '🏰 2028 KENILWORTH CASTLE',
        actor: 'Robert Dudley (Earl of Leicester), Elizabeth I & William Spicer',
        trigger: 'Dudley turned a grim royal fortress into a glass-lit Renaissance palace to court Queen Elizabeth during 1575’s 19-day visit.',
        desc: '2028 Kenilworth Castle • Robert Dudley • Leicester’s Building • 1575 Royal Progress',
        connective:
          'Showcases Tudor patronage, marriage ambition, and the transition from castle warfare to Renaissance display.',
        question: 'What does Kenilworth Castle reveal about patronage and court politics?',
        level_4:
          'Gifted to Robert Dudley in 1563, 2028’s Kenilworth Castle reflects Renaissance design and court politics: Dudley’s soaring four-storey red-sandstone Leicester’s Building, gatehouse, and formal privy garden turned a Norman fortress into an elaborate nineteen-day bid for Elizabeth’s affection.',
        image: '/images/aqa_elizabethan_england/he_2028_kenilworth_leicesters_building.jpg',
        image_alt:
          'Tall red sandstone ruins of Leicester’s Building at Kenilworth Castle displaying giant Elizabethan mullioned window openings rising four storeys',
        caption:
          '2028 Historic Environment plate: Leicester’s Building at Kenilworth Castle (1571–75), raised by Robert Dudley solely to house Queen Elizabeth’s private suite in abundant sunlight (CC BY-SA 3.0).',
        vss_photo: true,
        vss_stat: '2028 Exam • 19-Day Progress (1575)',
        vss_html:
          'The <strong>2028 Kenilworth Castle</strong> site reflects court <strong>politics</strong>, great <strong>wealth</strong>, and gentry <strong>fashions</strong> through Dudley’s glazed palace suites.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> For 2028 students, <strong>Kenilworth Castle</strong> in Warwickshire captures Tudor patronage and <strong>politics</strong> in red sandstone. Elizabeth gifted the royal stronghold to favourite <strong>Robert Dudley, Earl of Leicester</strong>, in 1563. Master mason William Spicer transformed its austere Norman keep and broad mere into a Renaissance pleasure complex. New gatehouses and Italianate gardens showcased immense gentry <strong>wealth</strong>.',
          '<span class="para-ref">[3.2]</span> Its crowning glory was <strong>Leicester’s Building</strong>, a towering four-storey block pierced by huge clear-glass windows built for Elizabeth’s rooms. Giant fragile panes reflected peaceful Great Rebuilding <strong>fashions</strong> instead of medieval siege war. During Elizabeth’s nineteen-day visit in July 1575, masques and water pageants staged Dudley’s devotion while pursuing elusive royal marriage.',
        ],
      },
      {
        stage: 4,
        date: '2029 Site · 1597–1603',
        title: '2029 Specified Site: Lord Burghley’s Almshouses (Stamford)',
        tag: '🏡 2029 BURGHLEY ALMSHOUSES',
        actor: 'William Cecil (Lord Burghley) & Twelve Elderly Bedesmen',
        trigger: 'Elderly statesman William Cecil rebuilt Stamford’s river bridge hospital into orderly stone homes for twelve deserving poor men.',
        desc: '2029 Burghley’s Almshouses • William Cecil • Stamford • deserving poor • 1597 charity',
        connective:
          'Links Great Rebuilding stonework directly to Tudor attitudes separating worthy local elders from idle vagabonds.',
        question: 'How do Burghley’s Almshouses reflect attitudes to the deserving poor?',
        level_4:
          'Examined in 2029, Lord Burghley’s Almshouses (rebuilt 1597 by Stamford’s bridge) embody Tudor attitudes to poverty and status: strict rules sheltered twelve deserving, church-going local elderly men in dignified stone chambers funded by Cecil rents while barring beggars.',
        image: '/images/aqa_elizabethan_england/he_2029_burghleys_almshouses_exterior.jpg',
        image_alt:
          'Limestone facade of Lord Burghley’s Almshouses beside Stamford bridge featuring gabled Tudor stone dormers and wrought-iron courtyard',
        caption:
          '2029 Historic Environment plate: Lord Burghley’s Almshouses (St Martin’s Hospital, Stamford), rebuilt in neat limestone in 1597 to house twelve deserving elderly townsmen (CC BY-SA 4.0).',
        vss_photo: true,
        vss_stat: '2029 Exam • 12 Bedesmen (1597)',
        vss_html:
          'The <strong>2029 Burghley’s Almshouses</strong> study connects Stamford stonework to Tudor views of <strong>poverty</strong>, status, and the <strong>deserving poor</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> For <strong>2029</strong> candidates, <strong>Lord Burghley’s Almshouses</strong> in Stamford reveal Tudor responses to <strong>poverty</strong> and civic duty. Sitting beside the River Welland bridge on London’s Great North Road, this medieval hospice survived Henry VIII’s abbey closures. In 1597, amid four famine harvests, dying minister William Cecil rebuilt it cleanly in golden Lincolnshire limestone.',
          '<span class="para-ref">[4.2]</span> Its orderly two-storey courtyard sheltered twelve local "bedesmen" plus a warden, expressing exact Elizabethan social <strong>values</strong>. Each resident wore blue Cecil livery coats, attended parish prayers, and received two shillings and fourpence weekly. Strict rules supported upright settled elders while barring wandering beggars, proudly displaying Cecil piety to passing travellers.',
        ],
      },
      {
        stage: 5,
        date: 'Exam Mastery',
        title: 'Answering Paper 2B Question 4 & Launching the Interactive Studio',
        tag: '🎓 Q4 MASTERY STUDIO',
        actor: 'AQA Paper 2B Candidates',
        trigger: 'High-scoring Question 4 answers test the named factor directly against rival causes using crisp site facts.',
        desc: 'Paper 2B Question 4 • 16 marks • comparative judgement • site evidence',
        connective:
          'Unlocks full access below to interactive 2027, 2028, and 2029 site tours, maps, and 16-mark essays.',
        question: 'How do you structure a Level 4 answer to Paper 2B Question 4?',
        level_4:
          'Top Level 4 Question 4 essays sustain direct evaluation of the stated factor (such as religion, patronage, tactics, or charity) using precise physical site details first, weigh two clear alternative factors second, and conclude how those factors interacted.',
        image: '/images/aqa_elizabethan_england/armada_phase3_gravelines_storm_route.svg',
        image_alt:
          'Natural Earth map tracing the battered 1588 Spanish Armada forced around rocky northern Scotland and western Ireland during September storms',
        caption:
          'Natural Earth retreat map of the 1588 Armada rounding Scotland and Ireland—illustrating how physical geography and weather interacted with English tactics in Q4 arguments (Hub Cartography).',
        vss_photo: true,
        vss_stat: 'Level 4 Target • 3+ Balanced Factors',
        vss_html:
          'Use <strong>site-specific</strong> physical <strong>evidence</strong> from the Interactive Studio below to evaluate <strong>16-mark</strong> Paper 2B Question 4 historical <strong>statements</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Paper 2B Question 4 always uses one sharp comparative formula: testing whether a named factor drove a site’s importance or outcome. You will never earn top marks by writing a flat tour-guide description. Instead, use <strong>site-specific</strong> physical <strong>evidence</strong>—window glass, limestone rules, or ship hulls—to test historical <strong>statements</strong> directly.',
          '<span class="para-ref">[5.2]</span> To reach Level 4, evaluate the stated factor first with concrete site facts and Elizabethan context. Next, compare two clear alternative factors honestly before stating your overall verdict. Use the <strong>Historic Environment Studio</strong> below to explore 2027, 2028, and 2029 site tours, maps, and 16-mark models.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Robert Laneham’s Letter Describing the 1575 Progress at Kenilworth Castle',
        type: 'text',
        quote:
          'At the new bridge over the mere stood a floating island glowing with torchlight and Tritons blowing silver trumpets; every chamber shone with fresh plaster and huge windows, while barrels of ale flowed endlessly for Queen and commoner alike.',
        provenance:
          'Adapted from court official Robert Laneham’s printed eyewitness letter describing Elizabeth’s nineteen-day stay at Kenilworth, July 1575.',
        question_badge: '2028 Site Evidence',
        question: 'How does Source A help explain the purpose of Robert Dudley’s changes at Kenilworth Castle?',
        model_answer:
          'Source A demonstrates how Dudley combined huge luminous windows with dazzling water-lake pageants and generous hospitality to impress Elizabeth’s court, showcase Renaissance sophistication, and cement his prestige during the 1575 progress.',
        context:
          'The nineteen-day stay reportedly cost Robert Dudley up to £1,000 a day—deeply straining his finances even as it thrilled Whitehall.',
        discussion_prompt:
          'Why did noblemen like Robert Dudley spend crippling fortunes building palaces like Leicester’s Building for a single royal visit?',
      },
      {
        letter: 'B',
        title: 'Modern Oblique Aerial Photograph of Kenilworth Castle, Grounds & Perimeter (2018)',
        type: 'image',
        image: '/images/aqa_elizabethan_england/he_2028_kenilworth_castle_plan.jpg',
        image_alt:
          '2018 colour aerial photograph looking across Kenilworth Castle’s stone keep, curtain walls, ruined red-sandstone Leicester’s Building, formal garden enclosure, and the grassed valley where the medieval mere once lay',
        caption:
          'Modern aerial view of Kenilworth Castle (2018), revealing how medieval outer curtain walls, keep, and grassed mere valley surrounded Robert Dudley’s Elizabethan entertainment palace (CC BY-SA 2.0).',
        provenance: 'Aerial photograph of Kenilworth Castle and surrounding earthworks, Warwickshire (2018).',
        question_badge: 'Architectural Continuity',
        question: 'What does Source B reveal about how medieval castle structures changed function under Elizabeth I?',
        model_answer:
          'Source B shows how Dudley kept the towering Norman keep and outer curtain perimeter as an impressive monumental backdrop while inserting large Elizabethan residential blocks and landscaped pleasure grounds beside the once-flooded mere valley.',
        context:
          'In Elizabethan times the long artificial lake (the Mere) filled the green low-lying basin around the southern walls, turning the fortress into a dramatic water-palace approach.',
        discussion_prompt:
          'Compare Kenilworth’s adapted Norman castle with Bess of Hardwick’s brand-new Hardwick Hall: how did both express the Great Rebuilding?',
      },
      {
        letter: 'C',
        title: 'Duke of Medina Sidonia’s Battle Report on the 1588 Spanish Armada',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l11_medina_sidonia_armada.jpg',
        image_alt:
          'Historical oil portrait of Alonso Pérez de Guzmán, 7th Duke of Medina Sidonia, wearing inlaid steel armour and scarlet sash as Armada commander',
        caption:
          'Alonso Pérez de Guzmán, Duke of Medina Sidonia, reluctant commander of Spain’s 1588 Armada whose defensive crescent failed off Calais and Dunkirk (Public Domain).',
        provenance: 'Contemporary Spanish portrait of the 7th Duke of Medina Sidonia (commander of the 1588 Armada).',
        question_badge: '2027 Command Lens',
        question: 'Why does Source C’s subject challenge older English claims that Spanish leaders were simply cowardly?',
        model_answer:
          'Historians now note Medina Sidonia warned King Philip II honestly of his lack of naval experience and kept Spain’s crescent intact past Plymouth and Wight until fireships, shallow Dunkirk ports, and storms overwhelmed his fleet.',
        context:
          'Medina Sidonia obeyed Philip II’s rigid Dunkirk instructions loyally while vomiting from severe seasickness throughout.',
        discussion_prompt:
          'In a 2027 Q4 essay on the Armada, how can comparing Medina Sidonia with Lord Charles Howard sharpen your judgement?',
      },
      {
        letter: 'D',
        title: 'Lord Burghley’s 1597 Statutes for St Martin’s Hospital (Burghley’s Almshouses)',
        type: 'text',
        quote:
          'Twelve poor honest men past sixty years of age, born or long settled in Stamford and not given to drunkenness or begging, shall have separate chambers, blue wool coats every two years, and attend common parish prayers weekly.',
        provenance:
          'Adapted from William Cecil, Lord Burghley’s founding ordinances for Lord Burghley’s Almshouses, Stamford, August 1597.',
        question_badge: '2029 Welfare Values',
        question: 'What does Source D reveal about Elizabethan attitudes toward poverty at the 2029 Historic Environment site?',
        model_answer:
          'Source D reveals the sharp Elizabethan line separating virtuous, settled elderly "deserving poor" deserving dignified shelter and weekly pay from wandering beggars barred completely from Cecil’s charity.',
        context:
          'Just months later, Burghley’s Parliament incorporated this exact deserving-versus-idle principle into the national 1597–1601 Poor Law.',
        discussion_prompt:
          'Why did Lord Burghley insist every bedesman attend weekly Anglican parish prayers and wear blue Cecil livery coats?',
      },
      {
        letter: 'E',
        title: 'The Poor Relief Act 1601 (43 Elizabeth I, c. 2) — Relief and Habitation for the Impotent Poor',
        type: 'text',
        quote:
          'The Churchwardens and Overseers of the Poor shall raise competent sums of money for and towards the necessary relief of the lame, impotent, old, blind, and such other among them being poor and not able to work... and to the intent that necessary places of habitation may more conveniently be provided for such poor impotent people, it shall be lawful for the Overseers, by the leave of the Lord of the Manor, to erect convenient houses of dwelling.',
        provenance:
          'Extract from the Poor Relief Act 1601 (43 Elizabeth I, c. 2), Sections I & V (building on the 1597 Act for the Relief of the Poor), Parliamentary Archives.',
        question_badge: 'Context & Legislation',
        question: 'How does Source E connect Lord Burghley’s 1597 Stamford Almshouses to national Elizabethan poor relief?',
        model_answer:
          'Source E shows that Parliament’s 1597 and 1601 Poor Laws codified the exact distinction already built into Burghley’s 1597 Almshouses: providing compulsory relief and dwelling houses for the \'old\' and \'impotent\' unable to work, alongside private noble charity.',
        context:
          'Lord Burghley helped steer Parliament’s landmark 1597 poor-relief bills just months before his death in 1598; his Stamford hospital served as a high-profile local model of ordered relief for the deserving elderly poor.',
        discussion_prompt:
          'Class Discussion: How far did private charities like Burghley’s 13-man almshouses need the 1597 and 1601 Poor Laws to tackle national 1590s poverty?',
      },
    ],
    vocab: [
      { term: 'Historic environment', definition: 'A specific named battlefield, monument, or building studied through location, function, structure, and wider context for Q4.' },
      { term: 'Spanish Armada (2027)', definition: 'AQA’s 2027 maritime site study examining Channel geography, race-built galleons, Calais fireships, and Gravelines.' },
      { term: 'Kenilworth Castle (2028)', definition: 'AQA’s 2028 site study of Robert Dudley’s red-sandstone Warwickshire palace built for Elizabeth’s 1575 progress.' },
      { term: 'Leicester’s Building', definition: 'Soaring four-storey glazed residential tower added at Kenilworth solely for Elizabeth I’s private rooms.' },
      { term: 'William Spicer', definition: 'Master mason who converted medieval Kenilworth Castle into a Renaissance palace between 1563 and 1575.' },
      { term: 'Burghley’s Almshouses (2029)', definition: 'AQA’s 2029 site study of William Cecil’s 1597 limestone refuge in Stamford sheltering twelve deserving elderly bedesmen.' },
      { term: 'Bedesmen', definition: 'Twelve settled virtuous elderly poor men over sixty housed, clothed in blue livery, and paid weekly at Stamford.' },
      { term: 'Paper 2B Question 4', definition: 'Compulsory 16-mark essay evaluating one stated factor against rival causes using physical site evidence (0 SPaG).' },
    ],
    vocab_cloze_text:
      'Every Part 4 [Historic environment] feeds [Paper 2B Question 4]. In [Spanish Armada (2027)], geography and fireships intersect; in [Kenilworth Castle (2028)], mason [William Spicer] raised [Leicester’s Building] for Dudley; and in [Burghley’s Almshouses (2029)], twelve settled [Bedesmen] showcase Tudor charity.',
    quiz: [
      { stage: 1, q: 'How many marks is AQA Paper 2B Question 4 worth?', options: ['Sixteen marks with zero extra SPaG marks', '20 marks including 4 SPaG', '8 marks only', '40 marks'], a: 'Sixteen marks with zero extra SPaG marks', explanation: 'Paper 2B Q4 has sixteen marks and zero separate SPaG marks.' },
      { stage: 1, q: 'Which core lenses must every strong Historic Environment essay examine?', options: ['Location, function, layout, people connected with the site, and context', 'Memorised dates with zero mention of physical structure', 'Only modern tourist ticket prices', 'Other exam boards like Nazi Germany'], a: 'Location, function, layout, people connected with the site, and context', explanation: 'Concrete physical details must constantly explain wider Elizabethan society and debate.' },
      { stage: 1, q: 'What common mistake caps students on Paper 2B Question 4?', options: ['Writing a flat tour-guide description', 'Mentioning the site’s date', 'Writing clear introduction paragraphs', 'Comparing two causes together'], a: 'Writing a flat tour-guide description', explanation: 'Description alone scores poorly; site-specific evidence must test historical statements.' },
      { stage: 1, q: 'What social themes can architectural and terrain features reveal about Elizabethan England?', options: ['Politics, wealth, religion, poverty, and warfare', 'Only one factor repeated three times', 'Ten unlinked sentences', 'Only weather alone'], a: 'Politics, wealth, religion, poverty, and warfare', explanation: 'Site features illuminate values across Tudor power, religion, wealth, poverty, and war.' },
      { stage: 2, q: 'Which specific AQA exam year tests The Spanish Armada (1588) as the specified site?', options: ['2027', '2028', '2029', '2026'], a: '2027', explanation: 'The 2027 exam paper assesses the Spanish Armada maritime environment.' },
      { stage: 2, q: 'How did Channel location and terrain favour England in 1588?', options: ['English ports gave fast resupply while Parma sat trapped behind sandbanks', 'The Channel froze solid in August', 'Plymouth sat closer to Madrid than Lisbon', 'Calais was owned by England in 1588'], a: 'English ports gave fast resupply while Parma sat trapped behind sandbanks', explanation: 'Geography prevented Parma and Medina Sidonia from ever safely uniting.' },
      { stage: 2, q: 'Which contrast in warship structure shaped 1588 naval warfare?', options: ['Tall medieval boarding transports vs sleek race-built galleons', 'Steam warships vs sailing rafts', 'Wooden English barges vs iron Spanish hulls', 'Smaller Spanish boats vs massive oar-galleys'], a: 'Tall medieval boarding transports vs sleek race-built galleons', explanation: 'Matthew Baker’s ship design let English gunners fire rapid four-wheeled broadsides.' },
      { stage: 2, q: 'What combined after Calais fireships to defend England’s religion and independence?', options: ['Fireships at Calais, Gravelines guns, and northern storms', 'Sank 100 ships instantly inside Calais', 'Killed King Philip II aboard ship', 'Drained the English Channel'], a: 'Fireships at Calais, Gravelines guns, and northern storms', explanation: 'Tactics and weather united to wreck Spain’s fleet.' },
      { stage: 3, q: 'Which AQA exam year tests Kenilworth Castle (Warwickshire) as its Historic Environment site?', options: ['2028', '2027', '2029', '2025'], a: '2028', explanation: 'Kenilworth Castle is AQA’s prescribed site for 2028 summer examinations.' },
      { stage: 3, q: 'Which royal favourite spent years transforming Kenilworth Castle to impress Queen Elizabeth I?', options: ['Robert Dudley, Earl of Leicester', 'Sir Robert Cecil', 'Sir Francis Drake', 'John Whitgift'], a: 'Robert Dudley, Earl of Leicester', explanation: 'Gifted Kenilworth in 1563, Dudley poured wealth into gardens and Leicester’s Building before 1575.' },
      { stage: 3, q: 'What fashion did four-storey Leicester’s Building reflect?', options: ['Huge clear-glass windows reflecting peaceful Great Rebuilding fashions', 'Medieval arrow-slit fortification against cannons', 'Scottish stone barracks', 'Poor almshouse architecture'], a: 'Huge clear-glass windows reflecting peaceful Great Rebuilding fashions', explanation: 'Giant fragile panes celebrated Tudor peace rather than siege war.' },
      { stage: 3, q: 'How long did Elizabeth I’s 1575 visit to Kenilworth Castle last?', options: ['Nineteen days in July 1575', 'One afternoon', 'Six months', 'Two hours'], a: 'Nineteen days in July 1575', explanation: 'Masques and water pageants staged Dudley’s devotion while pursuing royal marriage.' },
      { stage: 4, q: 'Which AQA exam year examines Lord Burghley’s Almshouses (Stamford)?', options: ['2029', '2027', '2028', '2024'], a: '2029', explanation: 'Burghley’s Almshouses (St Martin’s Hospital, Stamford) is prescribed for 2029.' },
      { stage: 4, q: 'Who rebuilt the Stamford almshouses in 1597 beside the River Welland bridge?', options: ['William Cecil', 'Bess of Hardwick', 'Earl of Essex', 'Sir Walter Raleigh'], a: 'William Cecil', explanation: 'Dying minister William Cecil rebuilt the hospital during 1597 famine harvests.' },
      { stage: 4, q: 'How many elderly local "bedesmen" lived inside Lord Burghley’s Almshouses?', options: ['Twelve plus a warden', 'Two hundred', 'Only two', 'Fifty-five'], a: 'Twelve plus a warden', explanation: 'Twelve settled townsmen received chambers, blue livery coats, and weekly pay.' },
      { stage: 4, q: 'What Tudor social value do Burghley’s 1597 Almshouse rules illustrate?', options: ['Supported upright settled elders while barring wandering beggars', 'Free money handed to every wandering stranger', 'Punishing elderly sick villagers in Houses of Correction', 'Ending private charity completely'], a: 'Supported upright settled elders while barring wandering beggars', explanation: 'Strict rules mirrored England’s division between settled worthy elders and roaming beggars.' },
      { stage: 5, q: 'What can pupils explore inside the Historic Environment Studio below this lesson?', options: ['2027, 2028, and 2029 site tours, maps, and 16-mark models', 'Only inside Lesson 1', 'Only in KS3 workbooks', 'Nowhere—it is separate'], a: '2027, 2028, and 2029 site tours, maps, and 16-mark models', explanation: 'The interactive module switches cleanly between 2027 Armada, 2028 Kenilworth, and 2029 Burghley’s Almshouses.' },
      { stage: 5, q: 'How must strong Q4 paragraphs use physical details like glass, stones, or ship hulls?', options: ['Test historical statements using site-specific physical evidence', 'Only clothing marks exist', 'Dates never count on Paper 2B', 'Parliament banned site descriptions'], a: 'Test historical statements using site-specific physical evidence', explanation: 'Connecting concrete physical details to stated causal factors earns top marks.' },
      { stage: 5, q: 'To reach Level 4 on Paper 2B Question 4, how should you organise your comparison?', options: ['Evaluate the stated factor first, then compare two alternatives', 'Writing an irrelevant provenance paragraph', 'Comparing three poems only', 'Repeating one point'], a: 'Evaluate the stated factor first, then compare two alternatives', explanation: 'Weighing the stated factor fairly against two clear alternatives yields a sustained verdict.' },
      { stage: 5, q: 'Where does Lesson 13’s Interactive Studio direct pupils for Question 4 preparation?', options: ['Explore 2027, 2028, and 2029 site tours, maps, and 16-mark models', 'Both were destroyed by Spanish cannons', 'Both were built by William Shakespeare', 'Both sat inside London Tower'], a: 'Explore 2027, 2028, and 2029 site tours, maps, and 16-mark models', explanation: 'Interactive tours anchor physical location, function, and design for all three exam years.' },
    ],
    exam_practice: {
      q1: {
        question: '2027 Historic Environment (Q4): "The main reason for the defeat of the Spanish Armada was superior English tactics and technology." How far does a study of the Spanish Armada support this statement? [16 marks]',
        tier_l1:
          'English tactics and technology were important because English ships were faster and used fireships at Calais so Spanish ships sailed away and crashed in storms round Scotland.',
        tier_l2:
          'Superior English tactics and technology—such as swift race-built galleons, four-wheeled gun carriages, and midnight fireships at Calais—were crucial in breaking Spain’s tight crescent and battering ships at Gravelines. However, Spanish strategic flaws (Medina Sidonia unable to link with Parma’s blockaded Dunkirk barges and Cadiz barrel damage) alongside fierce Scottish and Irish storms also caused massive destruction.',
        tier_l4:
          '<p>A study of the 1588 Spanish Armada strongly supports the view that superior English tactics and ship technology turned potential disaster into victory. Driven by naval treasurer John Hawkins and master shipwright Matthew Baker, English race-built galleons rode lower with longer keels than towering Spanish troop transports, letting Lord Charles Howard and Francis Drake stay comfortably upwind outside boarding range along the narrow Channel. Inside gun decks, compact four-wheeled naval carriages reloaded far faster than clumsy Spanish two-wheeled field carts. Crucially, when eight days of Channel gunfire failed to crack Medina Sidonia’s seven-mile crescent, Howard and Drake’s midnight 7 August Calais fireship attack panicked captains into cutting anchors—allowing agile English crews to batter scattered hulls with rapid close-range broadsides at the 8 August Battle of Gravelines.</p><p>Nevertheless, English skill operated alongside severe Spanish planning and command flaws built into Philip II’s blueprint. Deprived of any deep Channel port and commanded by seasick Duke of Medina Sidonia after Drake’s 1587 Cadiz raid burned barrel timber—turning Spanish rations foul—the Armada depended impossibly on meeting the Duke of Parma’s 27,000 soldiers off shallow Dunkirk, where flat-bottomed barges lay penned behind Dutch gunboats.</p><p>Finally, Atlantic weather and maritime geography completed the ruin English cannons began. Pinned northward by fierce gales after Gravelines with almost zero anchors left, battered hulls smashed fatally onto unmapped Scottish and Irish rocks, sinking over half Spain’s 130 vessels. Overall, while storms inflicted the heaviest sheer ship losses, English naval tactics and Calais fireships proved the indispensable catalyst driving an intact Armada into fatal storm destruction.</p>',
      },
      q2: {
        question: '2028 Historic Environment (Q4): "The main reason for building changes at Kenilworth Castle was to display Robert Dudley’s wealth and ambition as a royal favourite." How far does a study of Kenilworth Castle support this statement? [16 marks]',
        tier_l1:
          'Kenilworth Castle was changed by Robert Dudley who built Leicester’s Building with big glass windows so Queen Elizabeth I would like him and visit in 1575.',
        tier_l2:
          'Displaying Robert Dudley’s wealth and ambition strongly drove changes at Kenilworth Castle: after receiving it in 1563, he built towering four-storey glazed Leicester’s Building, a stone gatehouse, and lavish 1575 gardens costing up to £1,000 daily during Elizabeth’s 19-day stay. Yet wider Tudor Great Rebuilding fashions and political loyalty in the peaceful Midlands also shaped its transformation.',
        tier_l4:
          '<p>A study of Kenilworth Castle in Warwickshire provides compelling proof that Robert Dudley’s personal wealth and soaring political ambition drove its transformation between 1563 and 1575. Elevated to Earl of Leicester in 1564 after Elizabeth gifted him the medieval royal castle, Dudley commissioned master mason William Spicer to turn an austere fortress into a palace worthy of winning Elizabeth’s favour—or even her hand in marriage. Nowhere was that personal ambition clearer than Leicester’s Building: a towering four-storey red-sandstone apartment block pierced by giant clear-glass windows designed solely to house Elizabeth’s private rooms high above formal Italianate privy gardens, culminating in nineteen days of allegorical masques, fireworks, and hospitality in July 1575 costing vast sums.</p><p>However, Dudley’s alterations also reflected the broader Elizabethan Great Rebuilding and changing elite fashions across England. Because Tudor royal supremacy had curbed private baronial civil wars by the 1560s, nobles everywhere—just like Bess of Hardwick at Hardwick Hall—abandoned narrow arrow slits in favour of bright long galleries, wide symmetrical window walls, and pleasure parks built for display rather than siege survival.</p><p>Furthermore, political loyalty and security weighed heavily: Elizabeth deliberately planted trusted Dudley over a central Midlands fortress guarding the route toward Mary, Queen of Scots’s captivity and the north. On balance, while national architectural fashion and Midlands governance shaped the site, Dudley’s urgent hunger to dazzle Queen Elizabeth remains the decisive explanation behind Kenilworth’s extraordinary buildings.</p>',
      },
      q3: {
        question: '2029 Historic Environment (Q4): "Lord Burghley’s Almshouses were built mainly out of genuine religious concern for the deserving poor." How far does a study of Lord Burghley’s Almshouses support this statement? [16 marks]',
        tier_l1:
          'Burghley’s Almshouses in Stamford were built in 1597 by William Cecil to give twelve old poor men warm bedrooms, coats, and weekly coins during bad harvests.',
        tier_l2:
          'Genuine Christian charity toward the deserving poor clearly shaped Burghley’s Almshouses: rebuilt in 1597 during terrible famine, it sheltered twelve settled townsmen over sixty with weekly stipends, warm stone chambers, and strict prayer rules. Yet preserving social order against vagrancy and displaying Cecil family prestige beside Stamford’s Great North Road also mattered greatly.',
        tier_l4:
          '<p>A study of Lord Burghley’s Almshouses (St Martin’s Hospital) in Stamford shows clear evidence of genuine Christian duty toward settled elderly villagers. Rebuilt cleanly in Lincolnshire limestone in 1597—right amid four catastrophic harvests (1594–97) and steep inflation—William Cecil’s endowment provided twelve local "bedesmen" aged over sixty with individual ground- and upper-floor chambers, warm beds, and guaranteed weekly pay of two shillings and fourpence plus blue cloth coats. In keeping with Protestant piety, Burghley’s ordinances required upright character and regular attendance at St Martin’s church, treating aged local craftworkers with far greater dignity than bare parish relief.</p><p>However, the almshouses equally reflected sharp Elizabethan fears of social disorder and vagabondage. Strict rules barred younger able-bodied wanderers, drunkards, and passing beggars completely—illustrating exact principles Cecil’s Parliament simultaneously enacted nationally in the 1597–1601 Poor Laws separating worthy settled elders from idle strangers.</p><p>Finally, location reveals intense family status and pride. Standing right beside Stamford’s busy River Welland bridge along the Great North Road opposite grand Burghley House, the neat Tudor gables served every northern traveller as a permanent stone monument to the dying Lord Treasurer’s piety and Cecil dynasty generosity. Thus, while fear of disorder and noble prestige powerfully shaped the site, sincere Christian compassion for Stamford’s deserving elderly poor remained its core purpose.</p>',
      },
    },
    four_corners: {
      prompt: 'Which lens unlocks the sharpest marks on AQA Paper 2B Question 4?',
      corners: [
        { label: 'Structure & Design', summary: 'Glass towers, four-wheeled guns & stone chambers prove wider Tudor culture.' },
        { label: 'Location & Geography', summary: 'Channel winds, Midlands roads & Great North Road bridge shaped site fate.' },
        { label: 'People & Motives', summary: 'Dudley, Howard & Burghley connect stones & ships directly to politics.' },
        { label: 'Debating 3 Factors', summary: 'Testing the prompt cause fairly against 2 alternatives wins Level 4 (13–16m).' },
      ],
    },
  },
];

module.exports = { KT4_LESSONS };
