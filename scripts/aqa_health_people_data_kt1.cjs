/**
 * Part 1 (KT1) Lesson Data (Lessons 1–4)
 * AQA GCSE (9–1) History Paper 2 Section A (8145/2A/A):
 * Britain: Health and the People, c1000 to the Present Day
 * Part One: Medicine Stands Still, c1000–c1500
 */

const KT1_LESSONS = [
  // ==========================================================================
  // LESSON 1 (KT 1.1): Supernatural & Natural Beliefs: Hippocrates, Galen & Medieval Doctors
  // ==========================================================================
  {
    id: 'lesson_1_1',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Disease & Infection',
    title: 'KT 1.1: Supernatural & Natural Beliefs: Hippocrates, Galen, Four Humours & Medieval Doctors',
    enquiry: 'Why did ancient Greek and Roman theories dominate medieval British medicine for five centuries?',
    datesBadge: 'c1000–c1500',
    topicLabel: 'Part 1 (KT1): Medicine Stands Still, c1000–c1500',
    specification_anchor:
      '1.1 Medieval medicine: Approaches including natural, supernatural, ideas of Hippocratic and Galenic methods and treatments; Medieval doctors: training, beliefs about cause of illness (Four Humours, miasma, astrology, God).',
    learning_objective:
      'Explain how supernatural beliefs, Hippocratic and Galenic ideas, the Four Humours, miasma, astrology, and university training shaped medieval British doctors and humoral treatments.',
    banner_image: '/images/aqa_health_people/l01_banner_galen_illuminated.jpg',
    banner_caption:
      'Medieval illuminated manuscript showing the Roman physician Claudius Galen enthroned as a supreme medical authority (Wellcome Collection, CC BY 4.0).',
    bridges: ['God & Astrology', 'Four Humours', 'Galen & Miasma', 'Doctor Training', 'Bloodletting'],
    stages: [
      {
        stage: 1,
        date: 'c1000–1500',
        title: 'Supernatural Beliefs: God & Astrology',
        vss_heading: 'Supernatural Beliefs & Astrology',
        tag: '⛪ SUPERNATURAL IDEAS',
        actor: 'Christian Church, Priests & Medieval Parishioners',
        trigger: 'Belief that God sent illness to punish sin and that planetary movements governed health.',
        desc: 'supernatural • God • sin • astrology • Zodiac Man • pilgrimage',
        connective: 'Taught ordinary people to seek spiritual forgiveness and consult star charts before questioning physical causes.',
        question: 'Why did medieval people link illness to God and astrology?',
        level_4:
          'Medieval Britons believed God sent disease to punish sin and test faith, while physicians used astrology and Zodiac Man charts to check whether planetary alignments made treatments safe.',
        image: '/images/aqa_health_people/l01_b1_zodiac_man.jpg',
        image_alt: 'Middle Welsh medieval Zodiac Man diagram linking astrological signs to parts of the human body',
        caption:
          'Medieval Zodiac Man diagram showing which star signs supposedly governed each organ and limb (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Sin, Prayer & 12 Zodiac Signs',
        vss_html:
          '<strong>Supernatural</strong> beliefs blamed illness on <strong>God</strong> punishing sin or harmful <strong>astrology</strong> tracked on Zodiac charts.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Across medieval villages and towns, church bells tolled whenever fever struck. Most people explained sickness through <strong>supernatural</strong> causes. The Christian Church taught that <strong>God</strong> controlled every breath and sent disease to punish sin or test human faith. Sick pilgrims therefore walked to holy shrines, prayed to saints, fasted, and bought amulets hoping for a miracle cure.',
          '<span class="para-ref">[1.2]</span> Educated doctors also studied <strong>astrology</strong>, the belief that planets and stars shaped the human body. Physicians carried folding almanacs showing a <strong>Zodiac Man</strong>, a diagram linking each star sign to a specific body part. Before cutting a vein or mixing medicine, a doctor checked the stars to ensure the moon stood in a safe position.',
        ],
      },
      {
        stage: 2,
        date: 'c460 BC–1500',
        title: 'Hippocrates & the Four Humours',
        vss_heading: 'Hippocrates & Four Humours',
        tag: '🏺 NATURAL THEORY',
        actor: 'Hippocrates of Kos & Medieval Natural Philosophers',
        trigger: 'Ancient Greek natural theory explaining disease as an imbalance of four bodily liquids.',
        desc: 'natural • Hippocratic • Four Humours • blood • phlegm • yellow bile • black bile',
        connective: 'Offered a logical natural explanation of illness that shaped medical diagnosis across Europe for over a thousand years.',
        question: 'How did Hippocrates explain the natural causes of human illness?',
        level_4:
          'Hippocrates rejected supernatural causes and argued the body contained Four Humours—blood, phlegm, yellow bile, and black bile—which caused illness whenever they fell out of balance.',
        image: '/images/aqa_health_people/l01_b2_hippocrates_portrait.jpg',
        image_alt: 'Engraved frontispiece portrait of the ancient Greek physician Hippocrates of Kos',
        caption:
          'Engraved portrait of Hippocrates of Kos, whose Four Humours and bedside observation laid the basis of Hippocratic medicine (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'HIPPOCRATIC NATURAL MEDICINE',
          steps: [
            { label: '4 Humours', sub1: 'Blood & phlegm', sub2: 'Yellow & black bile' },
            { label: 'Imbalance', sub1: 'Too much liquid', sub2: 'Causes sickness' },
            { label: 'Observe', sub1: 'Record symptoms', sub2: 'Restore balance' },
          ],
        },
        vss_stat: '4 Liquids • Clinical Observation',
        vss_html:
          '<strong>Hippocratic</strong> ideas blamed illness on an imbalance of the <strong>Four Humours</strong> rather than angry gods.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Alongside religious faith, educated doctors relied on <strong>natural</strong> theories inherited from ancient Greece. Around 400 BC, the Greek doctor <strong>Hippocrates</strong> rejected supernatural myths and argued that sickness came from physical changes inside the body. He taught doctors to observe patients carefully, record daily symptoms, and swear the Hippocratic Oath to protect patients from harm.',
          '<span class="para-ref">[2.2]</span> At the heart of <strong>Hippocratic</strong> ideas lay the <strong>Four Humours</strong>. Doctors believed the human body contained four vital liquids: blood, phlegm, yellow bile, and black bile. Each humour matched a season and an element. Good health depended on keeping all four liquids balanced. If a patient developed a fever or cough, doctors blamed too much of one humour.',
        ],
      },
      {
        stage: 3,
        date: 'AD 129–1500',
        title: 'Galen’s Theory of Opposites & Miasma',
        vss_heading: 'Galen, Opposites & Miasma',
        tag: '📜 GALENIC AUTHORITY',
        actor: 'Claudius Galen of Pergamon & Christian Scholars',
        trigger: 'Roman expansion of humoral medicine endorsed by the medieval Christian Church.',
        desc: 'Galenic • Theory of Opposites • miasma • Church backing • animal dissection',
        connective: 'Locked Christian universities onto Galenic textbooks for centuries while making any challenge look like heresy.',
        question: 'Why did Galenic ideas and miasma remain unchallenged for centuries?',
        level_4:
          'Galen developed the Theory of Opposites and believed one Creator designed the body, so the Christian Church approved his books, while bad smells called miasma seemed to match filthy streets.',
        image: '/images/aqa_health_people/l01_b3_galen_portrait.jpg',
        image_alt: 'Line engraving portrait of Roman physician Claudius Galen of Pergamon',
        caption:
          'Classical engraving of Claudius Galen of Pergamon, whose Galenic treatments and anatomy dominated medieval universities (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'pact',
          leftTitle: 'GALENIC METHODS',
          leftSub1: 'Theory of Opposites',
          leftSub2: 'Hot vs cold cures',
          rightTitle: 'CHURCH BACKING',
          rightSub1: 'Fit belief in 1 God',
          rightSub2: 'Books left unquestioned',
          bottomBadge: 'MIASMA: BAD AIR ALSO BLAMED FOR SPREADING DISEASE',
        },
        vss_stat: '1,300 Years Unchallenged',
        vss_html:
          '<strong>Galenic</strong> medicine used the Theory of Opposites and won Church approval, while <strong>miasma</strong> blamed foul smells.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Five hundred years after Hippocrates, the Roman physician Claudius Galen expanded humoral theory into a complete system. His <strong>Galenic</strong> methods introduced the <strong>Theory of Opposites</strong>. A cold, wet phlegm illness needed hot, dry pepper; a fiery fever needed cooling cucumber. Galen also dissected pigs and apes to describe anatomy, producing mistakes because animal bodies differed from human ones.',
          '<span class="para-ref">[3.2]</span> Yet Galen’s books stayed unquestioned for over a thousand years. Because Galen wrote that one intelligent Creator designed the human body, the medieval Christian Church approved his texts and copied them in monasteries. Alongside humours, medieval Britons also feared <strong>miasma</strong>, poisonous foul-smelling air rising from rotting rubbish, swamps, and open drains that seemed to carry deadly fevers.',
        ],
      },
      {
        stage: 4,
        date: 'c1100–1500',
        title: 'Training Medieval Doctors & Diagnosis',
        vss_heading: 'Training Medieval Doctors',
        tag: '🎓 UNIVERSITY PHYSICIANS',
        actor: 'University-Trained Medieval Physicians (Oxford, Cambridge, Paris)',
        trigger: 'Seven-year book-based university degrees focused on Latin theory rather than bedside experiments.',
        desc: 'medieval doctors • seven-year training • urine charts • pulse • scarce and expensive',
        connective: 'Produced expensive scholarly physicians who relied on urine flasks and old texts rather than testing fresh ideas.',
        question: 'How were medieval doctors trained, and how did they diagnose illness?',
        level_4:
          'Medieval doctors studied Galen and Hippocrates in Latin at universities like Oxford for seven years without practical experiments, diagnosing wealthy patients through urine charts, pulse checks, and star charts.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Medieval Diagnosis Toolkit',
          title: 'How a University-Trained Medieval Physician Examined a Patient',
          default_index: 0,
          caption: 'Step through the four book-based tools a medieval doctor used before prescribing treatment.',
          steps: [
            {
              tab_label: '1. Urine Chart',
              date: 'Uroscopy',
              badge: 'Primary Tool',
              color: '#b45309',
              title: 'Inspecting Colour, Smell & Taste of Urine',
              prose:
                'Physicians poured urine into a glass flask called a matula and matched its shade against a 20-colour urine wheel to judge which of the Four Humours was unbalanced.',
            },
            {
              tab_label: '2. Astrology',
              date: 'Zodiac Man',
              badge: 'Star Charts',
              color: '#1d4ed8',
              title: 'Checking Planets & Birth Signs',
              prose:
                'Doctors consulted folding almanacs showing the Zodiac Man to calculate whether the moon and planets favoured bleeding or purging on that exact day.',
            },
            {
              tab_label: '3. Pulse & Books',
              date: '7-Year Study',
              badge: 'Galen First',
              color: '#047857',
              title: 'Matching Symptoms to Latin Texts',
              prose:
                'After seven years reading Galen and Avicenna at Oxford, Cambridge, or Bologna, physicians trusted written authority over practical dissections, which were rare and supervised.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'MEDIEVAL PHYSICIAN TRAINING',
          steps: [
            { label: '7 Years Uni', sub1: 'Read Galen in Latin', sub2: 'No experiments' },
            { label: 'Diagnose', sub1: 'Urine chart & pulse', sub2: 'Check star signs' },
            { label: 'High Fees', sub1: 'Only rich afforded', sub2: 'Few in England' },
          ],
        },
        vss_stat: '7 Years Study • Fewer Than 100 in England',
        vss_html:
          '<strong>Medieval doctors</strong> trained for seven years on Latin books, using <strong>urine charts</strong> and star charts for wealthy patients.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Becoming one of England’s licensed <strong>medieval doctors</strong> required seven to ten years of expensive university study at Oxford, Cambridge, Paris, or Bologna. Students spent their years memorising Latin translations of Hippocrates, Galen, and Islamic scholars. Practical training barely existed. When a rare dissection happened, a barber cut the body while the professor read Galen aloud from a high desk.',
          '<span class="para-ref">[4.2]</span> Because fewer than a hundred university physicians practised in medieval England, only royalty and rich nobles could pay their fees. At the bedside, a physician rarely touched wounds. Instead, he held a glass urine flask up to the light and matched its colour against a <strong>urine chart</strong>. He also felt the pulse and checked astrology tables before planning a humoral cure.',
        ],
      },
      {
        stage: 5,
        date: 'c1000–1500',
        title: 'Humoral Treatments: Bloodletting & Purging',
        vss_heading: 'Bloodletting & Purging',
        tag: '🩸 HUMORAL TREATMENTS',
        actor: 'Physicians, Barber-Surgeons & Sick Patients',
        trigger: 'Attempt to drain excess humours from the body through bleeding, vomiting, and enemas.',
        desc: 'bloodletting • leeches • cupping • purging • clysters • theriac',
        connective: 'Frequently weakened sick patients through blood loss and dehydration, yet endured because doctors trusted Galenic logic.',
        question: 'What treatments did medieval doctors prescribe to rebalance humours?',
        level_4:
          'Medieval doctors prescribed bloodletting with lancets, leeches, or heated cups, purging with emetics and laxative clysters, and complex herbal mixtures like theriac to force excess humours out.',
        image: '/images/aqa_health_people/l01_b5_bloodletting_manuscript.jpg',
        image_alt: 'Illuminated medieval medical manuscript showing a physician letting blood from a patient arm into a catch-bowl',
        caption:
          'Medieval manuscript depicting bloodletting (phlebotomy) into a catch-bowl to remove excess blood and rebalance the humours (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'photo',
        vss_stat: 'Lancets, Leeches & Emetics',
        vss_html:
          'Doctors used <strong>bloodletting</strong>, leeches, <strong>purging</strong>, and spicy herbal mixtures to force unbalanced humours out of patients.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Once a physician decided which humour was excessive, he ordered drastic treatments to drain it away. <strong>Bloodletting</strong> was the most common Galenic remedy. Barber-surgeons cut open a vein with a sharp lancet, attached live leeches to draw blood slowly, or placed heated glass cups over scratched skin to pull blood to the surface.',
          '<span class="para-ref">[5.2]</span> Doctors also ordered vigorous <strong>purging</strong> to empty the stomach and bowels. Patients swallowed bitter emetics to trigger vomiting, drank strong laxatives, or received enemas pumped through metal clyster pipes. Wealthy patients bought <strong>theriac</strong>, a spice-and-herb mixture containing up to seventy ingredients. Though bleeding often weakened sick bodies further, families trusted these ancient rituals because no better scientific explanation existed.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Medieval Doom Painting of the Last Judgement (St Thomas’s Church, Salisbury)',
        type: 'image',
        image: '/images/aqa_health_people/l01_s1_doom_painting.jpg',
        image_alt: 'Fifteenth-century medieval English Doom painting over the chancel arch showing Christ judging saved souls and demons dragging sinners to hell',
        caption:
          'Fifteenth-century Doom painting at St Thomas’s Church, Salisbury, reminding illiterate parishioners that God judged every human sin (Public Domain).',
        provenance: 'Wall painting above the chancel arch of St Thomas’s Parish Church, Salisbury, England, c. 1475.',
        question_badge: 'AQA Visual Utility',
        question: 'How useful is Source A to a historian studying medieval beliefs about the causes of disease?',
        model_answer:
          'Source A visually shows ordinary parishioners staring daily at scenes of divine judgement and hellfire, confirming why the Church convinced medieval people that God sent illness to punish human sin.',
        context:
          'Because most medieval villagers could not read Latin, parish churches used dramatic wall paintings to teach religious obedience and divine punishment.',
        discussion_prompt:
          'Why did seeing paintings like Source A every Sunday make medieval people slow to challenge Church-backed medical ideas?',
      },
      {
        letter: 'B',
        title: 'The Phlebotomy "Vein Man" Woodcut (Johannes de Ketham, 1494)',
        type: 'image',
        image: '/images/aqa_health_people/l01_s2_vein_man_ketham.jpg',
        image_alt: 'Late medieval woodcut chart showing a standing human figure covered in labelled bloodletting points across head, arms, torso, and legs',
        caption:
          'Phlebotomy "Vein Man" woodcut from Johannes de Ketham’s Fasciculo de Medicina (1494), mapping safe veins for bloodletting (Public Domain).',
        provenance: 'Woodcut medical diagram published in Johannes de Ketham’s Fasciculo de Medicina, Venice, 1494 (used widely across late medieval Europe).',
        question_badge: 'Humoral Practice',
        question: 'What does Source B reveal about how medieval doctors applied Galenic theory in practice?',
        model_answer:
          'Source B marks dozens of exact cutting points across the body, showing that bloodletting was not random but followed strict Galenic rules linking specific veins to specific illnesses.',
        context:
          'Physicians and barber-surgeons hung vein charts beside zodiac diagrams to guide bleeding treatments according to both the patient’s symptoms and the calendar.',
        discussion_prompt:
          'How could a systematic chart like Source B make doctors feel scientific even when bloodletting actually harmed weak patients?',
      },
      {
        letter: 'C',
        title: 'Uroscopy Consultation Woodcut (Late 15th Century)',
        type: 'image',
        image: '/images/aqa_health_people/l01_s3_uroscopy_consultation.jpg',
        image_alt: 'Late medieval woodcut showing a robed university physician seated at a lectern inspecting a urine flask while patients wait with wicker baskets',
        caption:
          'University physician inspecting a glass urine flask beside shelves of medical books in a late medieval consultation scene (Public Domain).',
        provenance: 'Woodcut frontispiece depicting Petrus de Montagnana from Fasciculo de Medicina, 1493–1494.',
        question_badge: 'Physician Status',
        question: 'How does Source C show the status and working methods of a university-trained medieval physician?',
        model_answer:
          'Source C shows the physician seated in fine academic robes beneath rows of bound books, examining a urine flask from a distance rather than performing messy hands-on treatment himself.',
        context:
          'University physicians guarded their elite gentleman status carefully, leaving manual bleeding and surgery to lower-status barber-surgeons.',
        discussion_prompt:
          'Why did separating book-trained physicians from hands-on surgeons hold back practical medical discoveries?',
      },
      {
        letter: 'D',
        title: 'Graduated Pewter Bloodletting Bowl (Archival Artefact)',
        type: 'image',
        image: '/images/aqa_health_people/l01_s4_bleeding_bowl.jpg',
        image_alt: 'Antique metal pewter bloodletting bowl with horizontal graduated ounce lines stamped inside the basin',
        caption:
          'Graduated pewter bloodletting bowl marked in fluid ounces so practitioners could measure how much blood was drained (Wellcome Collection, CC BY 4.0).',
        provenance: 'Surviving graduated pewter phlebotomy basin preserved in the Wellcome Collection medical archive.',
        question_badge: 'Material Culture',
        question: 'What can a historian learn from the measurement rings stamped inside Source D?',
        model_answer:
          'The ounce markings inside Source D show that bloodletting was carefully measured to remove prescribed amounts of blood, proving humoral treatments were routine medical procedures.',
        context:
          'Monks, nobles, and ordinary patients underwent regular preventative bloodletting several times a year to keep their humours balanced.',
        discussion_prompt:
          'What limits does a physical artefact like Source D have when trying to find out whether patients survived bloodletting?',
      },
      {
        letter: 'E',
        title: 'Geoffrey Chaucer Describes a Medieval Physician (c. 1387)',
        type: 'text',
        quote:
          'With us there was a Doctor of Physic; in all this world none was like him to speak of medicine and surgery, for he was grounded in astronomy. He knew the cause of every malady, whether hot or cold, moist or dry, and where they engendered and of what humour. Well knew he the old Aesculapius, Hippocrates, Galen, Rhazes, and Avicenna.',
        provenance: 'Adapted from Geoffrey Chaucer, General Prologue to The Canterbury Tales, written in England c. 1387.',
        question_badge: 'Contemporary Evidence',
        question: 'What does Source E confirm about the ideas that educated English doctors respected in the late 1300s?',
        model_answer:
          'Chaucer confirms that English physicians combined astronomy (astrology) with the Four Humours (hot, cold, moist, dry) and relied heavily on ancient Greek, Roman, and Islamic textbooks such as Hippocrates, Galen, Rhazes, and Avicenna.',
        context:
          'Chaucer wrote for educated English audiences who immediately recognised a stereotypical physician’s obsession with astrology, old books, and gold fees.',
        discussion_prompt:
          'Why does Chaucer’s list of Rhazes and Avicenna alongside Hippocrates and Galen prove medieval English medicine was connected to the wider world?',
      },
    ],
    vocab: [
      { term: 'Four Humours', definition: 'Ancient Greek theory that the body held four liquids (blood, phlegm, yellow bile, black bile) whose imbalance caused disease.' },
      { term: 'Theory of Opposites', definition: 'Galen’s treatment system prescribing an opposite quality (such as hot pepper for cold phlegm) to rebalance the humours.' },
      { term: 'Miasma', definition: 'The medieval belief that poisonous, foul-smelling bad air from rotting waste or swamps caused deadly diseases.' },
      { term: 'Astrology', definition: 'The study of planetary and star positions, which medieval doctors believed influenced illness and safe treatment days.' },
      { term: 'Bloodletting', definition: 'Draining blood using lancets, leeches, or heated cups to remove excess blood and restore humoral balance.' },
      { term: 'Purging', definition: 'Forcing a patient to vomit or empty their bowels using emetics, laxatives, or enemas to expel unbalanced humours.' },
      { term: 'Urine chart', definition: 'A colour-coded diagnostic diagram physicians used to judge a patient’s humoral balance from a glass urine flask.' },
      { term: 'Supernatural', definition: 'Explanations of illness beyond nature, especially believing God sent disease as punishment for sin.' },
    ],
    vocab_cloze_text:
      'In medieval Britain, many people blamed [Supernatural] forces such as God punishing sin, while educated physicians checked planetary [Astrology] before acting. Natural medicine followed Hippocrates’s [Four Humours] alongside Galen’s [Theory of Opposites] and widespread fear of foul-smelling [Miasma]. After studying Latin books, doctors inspected a [Urine chart] and prescribed [Bloodletting] or [Purging] to rebalance the body.',
    do_now: [
      { q: 'Which ancient civilisation built public bathhouses and aqueducts across Roman Britain before AD 410?', a: 'The Romans', options: ['The Romans', 'The Vikings', 'The Normans', 'The Tudors'], explanation: 'Roman engineers built aqueducts, baths, and stone latrines across Britain before leaving in AD 410.' },
      { q: 'Roughly what time span does the Middle Ages in Britain cover on this GCSE course?', a: 'c1000 to c1500', options: ['c1000 to c1500', 'c1500 to c1700', 'c1750 to c1900', 'c1900 to present'], explanation: 'Part One of Britain: Health and the People spans the medieval era from c1000 to c1500.' },
      { q: 'Which powerful institution controlled almost all schools, libraries, and books in medieval Europe?', a: 'The Christian Church', options: ['The Christian Church', 'The Royal Society', 'Parliament', 'Local guilds'], explanation: 'The Christian Church ran monasteries, universities, and book copying across medieval Europe.' },
      { q: 'In which language were almost all European university textbooks written during the Middle Ages?', a: 'Latin', options: ['Latin', 'Modern English', 'German', 'French'], explanation: 'Latin served as the shared scholarly language of medieval European churches and universities.' },
      { q: 'Where did most ordinary people in medieval England live and work?', a: 'Rural farming villages', options: ['Rural farming villages', 'Factory cities', 'Seaside resorts', 'Suburban estates'], explanation: 'Over eighty per cent of medieval Britons lived in small agricultural villages.' },
      { q: 'Which invention of the 1440s later transformed how quickly medical books could be copied?', a: 'The printing press', options: ['The printing press', 'The steam engine', 'The telegraph', 'The X-ray tube'], explanation: 'Before Gutenberg’s printing press in the 1440s, monks had to copy every book slowly by hand.' },
      { q: 'What major medieval epidemic struck Britain in 1348 and killed over a third of the population?', a: 'The Black Death', options: ['The Black Death', 'Cholera', 'Spanish flu', 'Smallpox'], explanation: 'The Black Death reached England in 1348 and caused catastrophic loss of life.' },
      { q: 'What is a primary historical source?', a: 'Evidence created at the time being studied', options: ['Evidence created at the time being studied', 'A modern school textbook', 'A television drama', 'An online summary'], explanation: 'Primary sources—such as manuscripts, woodcuts, and artefacts—come directly from the historical period.' },
      { q: 'In history, what does "continuity" mean across a long period of time?', a: 'Ideas or practices staying largely the same', options: ['Ideas or practices staying largely the same', 'Rapid overnight revolution', 'Forgetting every old belief', 'Building new technology'], explanation: 'Continuity describes beliefs and methods that remained unchanged across centuries.' },
      { q: 'Which major British university was founded in medieval England to train scholars and clergy?', a: 'Oxford University', options: ['Oxford University', 'Manchester University', 'Warwick University', 'Sussex University'], explanation: 'Oxford and Cambridge were England’s two medieval universities where licensed physicians trained.' },
    ],
    quiz: [
      { stage: 1, q: 'What did the medieval Christian Church teach was a major supernatural cause of sickness?', a: 'God punishing sin or testing faith', options: ['God punishing sin or testing faith', 'Invisible bacteria in water', 'Poor factory ventilation', 'Inherited genetic mutations'], explanation: 'Medieval Christianity taught that God controlled health and sent disease to punish sin or test faith.' },
      { stage: 1, q: 'Why did sick medieval pilgrims travel to holy shrines?', a: 'To pray to saints for a miracle cure', options: ['To pray to saints for a miracle cure', 'To receive smallpox vaccinations', 'To attend surgical lectures', 'To buy carbolic acid'], explanation: 'Believing God caused illness, sick pilgrims visited shrines, fasted, and prayed for miraculous healing.' },
      { stage: 1, q: 'What did medieval doctors believe astrology controlled?', a: 'How planets and stars shaped the body', options: ['How planets and stars shaped the body', 'How sewers drained town streets', 'How steam sterilised surgical knives', 'How white blood cells fought germs'], explanation: 'Astrology taught that the movement of planets and stars directly affected health and treatment timing.' },
      { stage: 1, q: 'What diagram did medieval physicians check before cutting a vein or mixing medicine?', a: 'The Zodiac Man diagram', options: ['The Zodiac Man diagram', 'The Broad Street spot map', 'The DNA double helix', 'The Coxcomb mortality chart'], explanation: 'Physicians consulted the Zodiac Man in folding almanacs to match body parts with safe star signs.' },
      { stage: 2, q: 'Which ancient Greek doctor rejected supernatural myths in favour of natural explanations?', a: 'Hippocrates', options: ['Hippocrates', 'William Harvey', 'Joseph Lister', 'Edwin Chadwick'], explanation: 'Around 400 BC, Hippocrates argued that illness came from physical changes inside the body.' },
      { stage: 2, q: 'What were the Four Humours in Hippocratic medicine?', a: 'Blood, phlegm, yellow bile, and black bile', options: ['Blood, phlegm, yellow bile, and black bile', 'Air, water, salt, and iron', 'Bacteria, viruses, fungi, and mould', 'Heart, liver, lungs, and brain'], explanation: 'Hippocratic theory held that the body contained blood, phlegm, yellow bile, and black bile.' },
      { stage: 2, q: 'According to the Four Humours, what caused a patient to fall ill?', a: 'Too much of one of the four liquids', options: ['Too much of one of the four liquids', 'Drinking unboiled milk', 'Broken veins in the arms', 'Lack of exercise alone'], explanation: 'Doctors believed health relied on keeping all four humours balanced; too much of one caused sickness.' },
      { stage: 2, q: 'What practical habit did Hippocrates teach doctors at the bedside?', a: 'Observe patients carefully and record symptoms', options: ['Observe patients carefully and record symptoms', 'Dissect human corpses daily', 'Spray carbolic acid over beds', 'Prescribe antibiotics immediately'], explanation: 'Hippocrates urged doctors to observe patients closely, record symptoms, and uphold the Hippocratic Oath.' },
      { stage: 3, q: 'Which treatment method did Roman physician Claudius Galen add to humoral medicine?', a: 'The Theory of Opposites', options: ['The Theory of Opposites', 'Germ Theory', 'Cowpox vaccination', 'Keyhole surgery'], explanation: 'Galen’s Theory of Opposites treated a humour with its opposite quality, such as hot pepper for cold phlegm.' },
      { stage: 3, q: 'Why did the medieval Christian Church approve and promote Galen’s textbooks?', a: 'Galen believed one Creator designed the body', options: ['Galen believed one Creator designed the body', 'Galen was an English bishop', 'Galen rejected the Four Humours', 'Galen banned all bloodletting'], explanation: 'Galen’s belief in one intelligent Creator matched Christian teaching, so monks copied and protected his books.' },
      { stage: 3, q: 'Why did Galen’s anatomical descriptions contain major errors?', a: 'He dissected pigs and apes instead of humans', options: ['He dissected pigs and apes instead of humans', 'He never looked inside any animal', 'He refused to write any books', 'He lived during the Industrial Revolution'], explanation: 'Galen dissected animals like pigs and apes whose anatomy differed from human bodies.' },
      { stage: 3, q: 'What was miasma in medieval medical belief?', a: 'Poisonous foul-smelling air carrying disease', options: ['Poisonous foul-smelling air carrying disease', 'A sweet herbal ointment for burns', 'A Latin textbook on bone fractures', 'A clean monastic drinking pipe'], explanation: 'Medieval people believed foul smells from rotting rubbish and swamps produced deadly miasma.' },
      { stage: 4, q: 'How long did university training for a medieval physician typically last?', a: 'Seven to ten years', options: ['Seven to ten years', 'Six months', 'Two years of hospital shifts', 'One summer apprenticeship'], explanation: 'Licensed physicians studied Latin texts at universities like Oxford or Bologna for seven to ten years.' },
      { stage: 4, q: 'What happened during a rare medieval university dissection?', a: 'A barber cut while the professor read Galen', options: ['A barber cut while the professor read Galen', 'Students proved Galen wrong freely', 'Surgeons tested new anaesthetics', 'Microscopes were used to inspect cells'], explanation: 'Professors read Galen aloud from a high desk while a barber cut, discouraging new discoveries.' },
      { stage: 4, q: 'Why could most ordinary medieval Britons never consult a university physician?', a: 'Fewer than a hundred practised and fees were high', options: ['Fewer than a hundred practised and fees were high', 'Universities banned treating English people', 'Physicians only lived inside monasteries', 'The king outlawed private doctors'], explanation: 'With fewer than a hundred university physicians in England, only royalty and wealthy nobles could afford them.' },
      { stage: 4, q: 'Which diagnostic tool did a medieval physician match against a glass flask of urine?', a: 'A urine chart', options: ['A urine chart', 'A mercury thermometer', 'A stethoscope', 'An X-ray plate'], explanation: 'Physicians matched the colour and smell of urine against a colour-coded urine chart.' },
      { stage: 5, q: 'Which Galenic remedy was the most common treatment for removing excess blood?', a: 'Bloodletting', options: ['Bloodletting', 'Antibiotic injections', 'Steam sterilisation', 'Skin grafting'], explanation: 'Bloodletting with lancets, leeches, or heated cups was the most widespread humoral remedy.' },
      { stage: 5, q: 'What three tools were commonly used to carry out medieval bloodletting?', a: 'Lancets, live leeches, and heated cups', options: ['Lancets, live leeches, and heated cups', 'Syringes, scalpels, and chloroform', 'X-rays, forceps, and silk ligatures', 'Clysters, posies, and bandages'], explanation: 'Barber-surgeons opened veins with lancets, applied leeches, or used heated glass cups on scratched skin.' },
      { stage: 5, q: 'How did medieval doctors carry out purging to clear the stomach and bowels?', a: 'Emetics, laxatives, and clyster enemas', options: ['Emetics, laxatives, and clyster enemas', 'Fasting for forty days alone', 'Cold baths and fresh milk', 'Bandaging wounds with wine'], explanation: 'Purging forced vomiting with emetics or emptied the bowels using strong laxatives and metal clyster pipes.' },
      { stage: 5, q: 'What was theriac, bought by wealthy medieval patients?', a: 'A spice-and-herb mixture with up to seventy ingredients', options: ['A spice-and-herb mixture with up to seventy ingredients', 'A monastic freshwater settling tank', 'A steel surgical saw for amputations', 'A royal law banning street rubbish'], explanation: 'Theriac was an expensive Galenic compound mixing up to seventy spices and herbs.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'B',
        question: 'How useful is Source B to a historian studying medieval medical treatments? Explain your answer using Source B and your contextual knowledge. [8 marks]',
        tier_l1: 'Source B is useful because it shows a man with lines pointing to lots of places on his body where doctors cut veins to let blood out. Medieval doctors did bloodletting a lot.',
        tier_l2: 'Source B is useful because it shows the "Vein Man" chart mapping exact spots on the arms, head, and legs where medieval doctors performed bloodletting to rebalance the Four Humours. From contextual knowledge, physicians believed excess blood caused fevers and used lancets, leeches, or cupping. Its provenance as a 1494 printed medical manual proves this method was taught systematically across Europe, although it does not show herbal remedies or prayers used by poorer people.',
        tier_l4:
          '<p>Source B is highly useful to a historian studying medieval treatments because its content directly illustrates how systematically <strong>Galenic bloodletting</strong> was organised. The woodcut maps dozens of exact phlebotomy points across the head, arms, torso, and legs, showing that practitioners did not cut patients randomly. From contextual knowledge, medieval physicians followed Hippocrates’s theory of the <strong>Four Humours</strong> and Galen’s <strong>Theory of Opposites</strong>, believing that draining excess blood with lancets, leeches, or heated cups restored physical balance and cured fevers. Alongside vein charts, doctors checked folding Zodiac Man almanacs to ensure planetary positions were safe before cutting.</p><p>The provenance of Source B strengthens its utility. Published in Johannes de Ketham’s <em>Fasciculo de Medicina</em> in 1494—the very end of the medieval period—its purpose was to serve as an authoritative reference guide for educated physicians and barber-surgeons across Europe. The fact that a printed medical compendium still centred on phlebotomy in 1494 confirms how deeply Galenic treatments endured across five centuries without serious challenge. However, a historian must recognise Source B’s limitations at its date: it reflects elite, book-based university medicine and tells us nothing about purging with emetics, expensive theriac mixtures, supernatural pilgrimages to saints’ shrines, or the everyday herbal cures provided by wise women to ordinary English villagers who could never afford a physician.</p><p>Overall, Source B is very useful for revealing the structured, rule-bound nature of late medieval Galenic bloodletting, provided a historian balances it with evidence of religious healing and popular domestic remedies.</p>',
      },
      q2: {
        question: 'Explain the significance of Hippocratic and Galenic methods and treatments in the development of medicine in Britain. [8 marks]',
        tier_l1: 'Hippocrates invented the Four Humours and Galen made the Theory of Opposites. Medieval doctors read their books for a long time and used bloodletting.',
        tier_l2: 'Hippocratic and Galenic methods and treatments were significant in the short term because they replaced pure superstition with natural theories—the Four Humours and Theory of Opposites—and taught bedside observation. In the medieval era, the Christian Church backed Galen’s writings so they formed the entire basis of seven-year university training. However, in the long term their unchecked authority slowed progress because doctors refused to question Galen’s animal-dissection mistakes until Renaissance pioneers like Vesalius and Harvey challenged them.',
        tier_l4:
          '<p>Hippocratic and Galenic methods and treatments were hugely significant in the development of British medicine, though their impact shifted sharply from an early positive foundation to a long-term barrier to progress. In the short term, both ancient physicians helped move educated medicine away from purely supernatural explanations. Hippocrates established the principle of <strong>clinical observation</strong>—recording patients’ symptoms carefully—alongside the natural theory of the <strong>Four Humours</strong> and the ethical Hippocratic Oath. Galen expanded these ideas into a comprehensive system through the <strong>Theory of Opposites</strong>, giving medieval British doctors trained at Oxford and Cambridge a logical, consistent framework for diagnosis via urine charts and treatments like bloodletting and purging.</p><p>Yet across the medieval centuries (c1000–c1500), their significance turned increasingly restrictive. Because Galen wrote that one Creator designed the human body, the medieval Christian Church endorsed his books and monasteries copied them faithfully. As a result, university professors read Galen aloud while barbers carried out rare dissections, treating his animal-based anatomical errors—such as holes in the heart’s septum and a two-part human jawbone—as sacred truth. Questioning Galen risked looking like heresy.</p><p>In the longer term, overcoming Galenic authority became the defining catalyst of the Renaissance revolution. Andreas Vesalius (1543) proved Galen’s anatomy wrong through human dissection, and William Harvey (1628) overturned Galen’s claim that the liver constantly made blood. Even then, Hippocrates’s method of bedside observation inspired Thomas Sydenham in the 1600s and still underpins modern clinical medicine today, proving their significance evolved across a thousand years.</p>',
      },
    },
    four_corners: {
      prompt: 'Which belief held the strongest grip over how medieval English people understood disease between c1000 and c1500?',
      corners: [
        { label: 'God & Sin', text: 'Parish churches taught everyone that sickness was divine punishment, driving prayers and pilgrimages.' },
        { label: 'Four Humours & Galen', text: 'Church-backed Galenic books dominated university training and elite treatments like bloodletting.' },
        { label: 'Miasma (Bad Air)', text: 'Foul smells from rotting town streets gave everyone visible everyday proof that bad air killed.' },
        { label: 'Astrology & Stars', text: 'Even trained physicians checked the Zodiac Man and planets before daring to cut a vein.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 2 (KT 1.2): Medieval Surgery, Barber-Surgeons, John of Arderne & Islamic Medicine
  // ==========================================================================
  {
    id: 'lesson_1_2',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Surgery & Anatomy',
    title: 'KT 1.2: Medieval Surgery, Barber-Surgeons, John of Arderne & Islamic Medicine',
    enquiry: 'How far did Islamic scholarship and skilled medieval surgeons overcome the dangers of medieval surgery?',
    datesBadge: 'c1000–c1500',
    topicLabel: 'Part 1 (KT1): Medicine Stands Still, c1000–c1500',
    specification_anchor:
      '1.2 Medieval surgery & Islamic medicine: Nature and importance of Islamic medicine and surgery (Rhazes, Avicenna, Abulcasis); Surgery in medieval times: ideas and techniques (barber-surgeons, John of Arderne, cauterisation, wound men); Role of apothecaries, wise women, and herbal remedies.',
    learning_objective:
      'Evaluate the contributions of Islamic scholars (Rhazes, Avicenna, Abulcasis), medieval barber-surgeons, John of Arderne, apothecaries, and wise women to medieval surgery and everyday healing.',
    banner_image: '/images/aqa_health_people/l02_banner_medieval_surgery.jpg',
    banner_caption:
      'Anglo-Norman illuminated surgical folio from Roger Frugardi’s Chirurgia depicting hands-on medieval wound treatment (Wellcome Collection, CC BY 4.0).',
    bridges: ['Rhazes & Avicenna', 'Abulcasis & Europe', 'Barber-Surgeons', 'John of Arderne', 'Apothecaries & Wise Women'],
    stages: [
      {
        stage: 1,
        date: 'c850–1200',
        title: 'Islamic Medicine: Rhazes & Avicenna',
        vss_heading: 'Islamic Medicine: Rhazes & Avicenna',
        tag: '🌙 ISLAMIC GOLDEN AGE',
        actor: 'Rhazes (Al-Razi) & Avicenna (Ibn Sina)',
        trigger: 'Islamic religious duty to care for the sick and translate Greek texts at Baghdad’s House of Wisdom.',
        desc: 'Islamic medicine • Rhazes • smallpox and measles • Avicenna • Canon of Medicine • bimaristan hospitals',
        connective: 'Preserved ancient Greek medicine while advancing clinical diagnosis, hospital wards, and pharmacology far beyond Western Europe.',
        question: 'Why was Islamic medicine under Rhazes and Avicenna so important?',
        level_4:
          'Islamic hospitals treated all patients for free, Rhazes distinguished smallpox from measles and tested Galen clinically, and Avicenna’s Canon of Medicine became the core European textbook for centuries.',
        image: '/images/aqa_health_people/l02_b1_avicenna_ibn_sina.jpg',
        image_alt: 'Historical portrait engraving of Persian physician Avicenna (Ibn Sina) holding an open medical book',
        caption:
          'Portrait of Avicenna (Ibn Sina, 980–1037), author of the million-word Canon of Medicine used in European universities until the 1600s (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'photo',
        vss_stat: '1 Million Words • Canon of Medicine',
        vss_html:
          'Highlighting the importance of <strong>Islamic medicine</strong>, <strong>Rhazes</strong> and <strong>Avicenna</strong> advanced hospitals and textbooks.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> While Western Europe lost many Greek books after Rome fell, the vital importance of <strong>Islamic medicine</strong> grew across Baghdad, Cairo, and Córdoba. Inspired by Islamic teachings urging charity and medical learning, caliphs funded libraries and clean public hospitals called bimaristans. These hospitals separated infectious wards, treated rich and poor alike, and trained student doctors directly at the bedside.',
          '<span class="para-ref">[1.2]</span> Two brilliant physicians led this advance. <strong>Rhazes</strong> (Al-Razi, c865–925) stressed careful clinical observation, wrote over 150 books, and became the first doctor to distinguish clearly between smallpox and measles. He even dared to challenge mistakes in Galen. Later, <strong>Avicenna</strong> (Ibn Sina, 980–1037) wrote the million-word <em>Canon of Medicine</em>, listing 760 drugs and diagnosing conditions from anorexia to diabetes.',
        ],
      },
      {
        stage: 2,
        date: 'c936–1250',
        title: 'Abulcasis & Knowledge Reaching Europe',
        vss_heading: 'Abulcasis & Latin Translations',
        tag: '✂️ ISLAMIC SURGERY',
        actor: 'Abulcasis (Al-Zahrawi) & European Translators',
        trigger: 'Illustrated surgical encyclopaedias translated into Latin via Spain, Italy, and Crusades contact.',
        desc: 'Abulcasis • 200 surgical instruments • catgut stitches • Crusades • Latin translations',
        connective: 'Carried advanced surgical instruments and translated Greek-Arabic textbooks straight into European universities.',
        question: 'How did Abulcasis advance surgery, and how did Islamic ideas reach Europe?',
        level_4:
          'Abulcasis invented over 200 illustrated surgical instruments and dissolving catgut stitches in Al-Tasrif, while trade, the Crusades, and translators in Spain and Salerno carried Arabic texts into Latin Europe.',
        image: '/images/aqa_health_people/l02_b2_abulcasis_instruments.jpg',
        image_alt: 'Archival plate showing medieval surgical instrument diagrams from Abulcasis Al-Tasrif manuscripts',
        caption:
          'Surgical instrument illustrations from Abulcasis (Al-Zahrawi)’s Al-Tasrif, copied across medieval medical manuscripts (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'HOW ISLAMIC MEDICINE REACHED BRITAIN',
          steps: [
            { label: 'Abulcasis', sub1: '200+ instruments', sub2: 'Catgut stitches' },
            { label: 'Contact', sub1: 'Trade & Crusades', sub2: 'Spain & Italy' },
            { label: 'Latin Books', sub1: 'Translated texts', sub2: 'Used at Oxford' },
          ],
        },
        vss_stat: '200+ Tools • Catgut Stitches',
        vss_html:
          '<strong>Abulcasis</strong> designed over 200 surgical instruments and catgut stitches; trade and Crusades carried Arabic books to Europe.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> In Muslim Spain, the great Córdoba surgeon <strong>Abulcasis</strong> (Al-Zahrawi, 936–1013) transformed practical surgery. His thirty-volume encyclopaedia, <em>Al-Tasrif</em>, included clear drawings of over two hundred surgical instruments—including forceps, scalpels, bone saws, and syringes. He pioneered dissolving stitches made from animal catgut, set dislocated shoulders, and used silk thread to tie off bleeding arteries centuries before Western Europe.',
          '<span class="para-ref">[2.2]</span> Slowly, this wealth of learning reached Britain. Merchant trade through Sicily and Spain, alongside military contact during the Crusades, brought Christian scholars face to face with Islamic libraries. At translation centres in Toledo and Salerno, scholars turned Arabic books by Rhazes, Avicenna, and Abulcasis into Latin. Soon Avicenna’s <em>Canon</em> became standard reading at Oxford and Cambridge.',
        ],
      },
      {
        stage: 3,
        date: 'c1100–1450',
        title: 'Barber-Surgeons, Cauterisation & Wound Men',
        vss_heading: 'Barber-Surgeons & Wound Men',
        tag: '🔥 BATTLEFIELD SURGERY',
        actor: 'Medieval Barber-Surgeons & Army Surgeons',
        trigger: 'Constant medieval warfare demanding fast external wound repair without safe pain relief or germ theory.',
        desc: 'barber-surgeons • cauterisation • wound men • wine antiseptic • pain, bleeding, infection',
        connective: 'Forced surgeons to stick to surface wounds and fast amputations because opening the body cavity meant near-certain death.',
        question: 'What techniques and dangers shaped medieval barber-surgeons’ work?',
        level_4:
          'Barber-surgeons trained through apprenticeships, used Wound Man charts, wine as a mild antiseptic, and hot iron cauterisation to stop bleeding, but pain, blood loss, and infection barred deep operations.',
        image: '/images/aqa_health_people/l02_b3_barber_surgeon_wound.jpg',
        image_alt: 'Illuminated medieval miniature showing a surgeon treating a patient head wound',
        caption:
          'Medieval surgeon examining and dressing a patient’s head wound, from a medieval surgical manual (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          kicker: 'MEDIEVAL SURGERY: SKILLS VS DANGERS',
          leftTitle: 'WHAT WORKED',
          leftPoints: ['Wine cleaned wounds', 'Set broken bones', 'Removed arrowheads'],
          rightTitle: 'DEADLY BARRIERS',
          rightPoints: ['Agonising pain', 'Hot cautery shock', 'Fatal wound infection'],
        },
        vss_stat: '3 Deadly Barriers • No Safe Anaesthetic',
        vss_html:
          'Surgery in medieval times relied on <strong>barber-surgeons</strong>’ ideas and techniques—<strong>wound men</strong>, wine, and <strong>cauterisation</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> In medieval Britain, most operations relied on practical techniques carried out by <strong>barber-surgeons</strong> trained through apprenticeships rather than university lectures. Alongside cutting hair and pulling teeth, they lanced boils, set broken limbs, and treated battlefield injuries. Military surgeons carried <strong>wound men</strong> diagrams—illustrations showing every arrow, sword, and club injury a soldier might suffer—to guide quick emergency treatment.',
          '<span class="para-ref">[3.2]</span> Surgeons showed surprising skill on surface wounds, even using wine as a mild antiseptic and herbal sponges soaked in opium or hemlock to dull pain. Yet herbal doses could easily kill a patient. Surgeons also drilled skulls (trepanning) to relieve head pressure or release imagined evil spirits. To seal bleeding vessels, surgeons pressed red-hot irons onto flesh in painful <strong>cauterisation</strong>. Without safe anaesthetics or knowledge of germs, shock, blood loss, and infection made deep internal surgery nearly fatal.',
        ],
      },
      {
        stage: 4,
        date: '1307–1392',
        title: 'John of Arderne: England’s Master Surgeon',
        vss_heading: 'John of Arderne’s Practica',
        tag: '🏆 ENGLISH PIONEER',
        actor: 'John of Arderne (1307–1392)',
        trigger: 'Battlefield experience in the Hundred Years’ War combined with careful hands-on surgical innovation.',
        desc: 'John of Arderne • Practica • anal fistula • painkilling ointment • Guild of Surgeons • 50% success rate',
        connective: 'Proved an English surgeon could challenge risky traditional habits through practical skill, cleanliness, and written manuals.',
        question: 'Why was John of Arderne such an unusual and successful medieval surgeon?',
        level_4:
          'John of Arderne gained battlefield skill in the Hundred Years’ War, invented a painkilling ointment and specialist fistula operation achieving over 50% survival, and founded the Guild of Surgeons.',
        image: '/images/aqa_health_people/l02_b4_john_of_arderne_instruments.jpg',
        image_alt: 'Fifteenth-century English manuscript page from John of Arderne Practica showing surgical knives, probes, and fistula diagrams',
        caption:
          'Original English manuscript from John of Arderne’s Practica showing his specialist instruments for operating on painful anal abscesses (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'photo',
        vss_stat: '50%+ Survival Rate • Guild of Surgeons',
        vss_html:
          '<strong>John of Arderne</strong> wrote <em>Practica</em>, crafted his own painkilling ointment, and achieved an exceptional 50% survival rate.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> One remarkable English pioneer stood well above ordinary barber-surgeons. <strong>John of Arderne</strong> served as an army surgeon during the Hundred Years’ War before practising in Newark and London. He specialised in curing painful anal fistulas caused by long hours riding armoured warhorses. Rather than relying blindly on ancient books, Arderne relied on steady hands, gentle speech, and direct bedside experience.',
          '<span class="para-ref">[4.2]</span> Arderne designed custom surgical probes and brewed his own painkilling ointment from hemlock, opium, and henbane to avoid agonising cautery. Remarkably, over half his fistula patients survived—an extraordinary medieval success rate. In 1376 he wrote <em>Practica</em>, an illustrated English surgical manual advising cleanliness and charging nobles huge fees while treating the poor free. He also helped found London’s elite Guild of Surgeons.',
        ],
      },
      {
        stage: 5,
        date: 'c1000–1500',
        title: 'Apothecaries, Wise Women & Herbal Remedies',
        vss_heading: 'Apothecaries & Wise Women',
        tag: '🌿 EVERYDAY HEALERS',
        actor: 'Town Apothecaries, Village Wise Women & Midwives',
        trigger: 'Ordinary families needing affordable, practical everyday remedies when university physicians were out of reach.',
        desc: 'apothecaries • wise women • midwives • herbal remedies • honey • plantain • garlic',
        connective: 'Provided Britain’s real everyday healthcare, blending practical natural plant cures with folk charms.',
        question: 'How did apothecaries and wise women care for ordinary medieval people?',
        level_4:
          'Apothecaries mixed affordable herbal remedies and spices in town shops, while village wise women and midwives delivered babies and treated everyday ailments using effective plants like honey, willow bark, and garlic.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Everyday Medieval Healthcare',
          title: 'Who Treated Ordinary Medieval Britons Outside Elite Universities?',
          default_index: 0,
          caption: 'Explore the practical healers who actually cared for 95% of medieval English families.',
          steps: [
            {
              tab_label: '1. Apothecaries',
              date: 'Town Shops',
              badge: 'Spice & Herb Mixers',
              color: '#b45309',
              title: 'Mixing Herbal Remedies & Ointments',
              prose:
                'Trained through seven-year apprenticeships, town apothecaries ground imported spices and native herbs into syrups, ointments, and plasters at a fraction of a physician’s fee.',
            },
            {
              tab_label: '2. Wise Women',
              date: 'Village Healers',
              badge: 'Generational Skill',
              color: '#047857',
              title: 'Local Mothers, Healers & Midwives',
              prose:
                'Barred from universities, village wise women and midwives delivered almost every baby and passed down herbal cures using honey (antibacterial), garlic, plantain, and willow bark.',
            },
            {
              tab_label: '3. Practical Value',
              date: 'Mixed Success',
              badge: 'Real Relief',
              color: '#1d4ed8',
              title: 'Why Some Medieval Herbs Actually Worked',
              prose:
                'Modern tests show garlic-and-onion eye salves killed MRSA bacteria, honey prevented wound germs, and meadowsweet eased pain—far safer than draining a patient’s blood!',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'AFFORDABLE MEDIEVAL HEALING',
          steps: [
            { label: 'Apothecary', sub1: 'Town spice shop', sub2: 'Mixed ointments' },
            { label: 'Wise Women', sub1: 'Village midwives', sub2: 'Herbal knowledge' },
            { label: 'Real Plants', sub1: 'Honey & garlic', sub2: 'Soothing & safer' },
          ],
        },
        vss_stat: '95% Treated by Everyday Healers',
        vss_html:
          '<strong>Apothecaries</strong> and village <strong>wise women</strong> gave ordinary people affordable <strong>herbal remedies</strong> using honey, garlic, and plants.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Because university doctors were scarce and costly, most medieval townspeople turned to <strong>apothecaries</strong>. Trained through guild apprenticeships, apothecaries mixed imported spices, tree resins, and local plants into syrups, poultices, and ointments. Although physicians looked down on them as mere shopkeepers, apothecaries gave busy craftsmen practical advice and affordable medicines without seven years of Latin theory.',
          '<span class="para-ref">[5.2]</span> In the countryside, mothers, midwives, and local <strong>wise women</strong> provided nearly all everyday medical care. Barred from attending medieval universities, women handed down <strong>herbal remedies</strong> from mother to daughter. In early English manuscripts such as Bald’s Leechbook (c950–1000), Anglo-Saxon healers brewed garlic, onion, and oxgall eye salves that modern tests show killed bacteria. Honey slowed wound infection, plantain and aloe soothed burns, and willow bark eased feverish aches far more safely than aggressive bloodletting.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Illuminated Miniature of Rhazes (Al-Razi) Examining a Patient (c. 1250)',
        type: 'image',
        image: '/images/aqa_health_people/l02_s1_rhazes_al_razi.jpg',
        image_alt: 'Thirteenth-century illuminated manuscript initial showing physician Rhazes holding a glass urine flask while checking a bedridden patient pulse',
        caption:
          'Illuminated initial from Gerard of Cremona’s Latin translation of Rhazes’s medical works (c. 1250), showing bedside pulse and urine inspection (Public Domain).',
        provenance: 'Illuminated manuscript of Gerard of Cremona’s Latin translation of Rhazes (Al-Razi), Recueil des traités de médecine, c. 1250.',
        question_badge: 'AQA Visual Utility',
        question: 'How useful is Source A to a historian studying the influence of Islamic medicine on medieval Europe?',
        model_answer:
          'Source A is highly useful because it appears inside a Latin translation made for European doctors around 1250, showing Rhazes dressed as a respected medieval scholar performing bedside diagnosis and proving how deeply Islamic learning entered Western universities.',
        context:
          'Gerard of Cremona worked at Toledo in Spain translating over seventy Arabic scientific and medical books—including Rhazes and Avicenna—into Latin for European readers.',
        discussion_prompt:
          'Why did the European illustrator paint the Persian doctor Rhazes wearing European clerical robes in Source A?',
      },
      {
        letter: 'B',
        title: 'Medieval "Wound Man" Surgical Reference Woodcut (c. 1491)',
        type: 'image',
        image: '/images/aqa_health_people/l02_s2_wound_man_1491.jpg',
        image_alt: 'Late medieval woodcut diagram of a standing man pierced by arrows, swords, daggers, clubs, and spears across every part of his body',
        caption:
          'The "Wound Man" diagram showing battlefield injuries treated by medieval barber-surgeons (Public Domain).',
        provenance: 'Surgical reference woodcut from late medieval European wound manuals (Fasciculus Medicinae tradition, c. 1491).',
        question_badge: 'War & Surgery',
        question: 'What does Source B reveal about the causes and nature of medieval surgical work?',
        model_answer:
          'Source B depicts swords, daggers, arrows, spears, and blunt clubs piercing every limb and organ, showing that constant medieval warfare forced barber-surgeons to develop practical expertise in extracting weapons and treating trauma.',
        context:
          'Major wars such as the Crusades and the Hundred Years’ War gave barber-surgeons and John of Arderne vital hands-on experience that university lecturers never gained.',
        discussion_prompt:
          'How did medieval warfare both injure thousands of men AND push practical surgery forward?',
      },
      {
        letter: 'C',
        title: 'John of Arderne Advises Fellow Surgeons on Conduct (1376)',
        type: 'text',
        quote:
          'Let the surgeon always keep his hands clean and his fingernails well trimmed. Speak modestly and comfort the patient with good words so his spirits stay strong. Never boast falsely of impossible cures. Take a bold fee from rich lords, yet treat the poor gently for the love of God.',
        provenance: 'Adapted from John of Arderne, Practica (Treatises of Fistula in Ano), written in England, 1376.',
        question_badge: 'Surgical Professionalism',
        question: 'How does Source C show John of Arderne trying to raise the reputation of English surgeons?',
        model_answer:
          'Arderne urges surgeons to keep clean hands, avoid false boasting, comfort anxious patients, and serve the poor charitably, distancing skilled Guild surgeons from untrained quacks and rough barbers.',
        context:
          'In 1368 Arderne helped establish the Fellowship of Surgeons in London to separate skilled practitioners from ordinary barber-surgeons.',
        discussion_prompt:
          'Why was advising clean hands and trimmed nails accidentally helpful in 1376 even though Arderne knew nothing about germs?',
      },
      {
        letter: 'D',
        title: 'Medieval English Female Healer Examining a Patient (15th Century)',
        type: 'image',
        image: '/images/aqa_health_people/l02_s4_medieval_female_healer.jpg',
        image_alt: 'Fifteenth-century English manuscript ink drawing depicting a female medical practitioner caring for a seated patient',
        caption:
          'Fifteenth-century English manuscript drawing of a female healer tending a patient (Wellcome Collection, CC BY 4.0).',
        provenance: 'Fifteenth-century English medical manuscript illustration preserved in the Wellcome Collection.',
        question_badge: 'Unheard Voices',
        question: 'Why is Source D valuable evidence about who actually delivered medical care in medieval England?',
        model_answer:
          'Source D proves women actively examined and treated sick people in medieval England, challenging the impression left by university records that only male physicians practised medicine.',
        context:
          'Despite being excluded from Oxford and Cambridge, women worked widely as wise women, midwives, nurses, and wives running family herb gardens.',
        discussion_prompt:
          'Why do fewer written records survive from medieval wise women than from university physicians?',
      },
      {
        letter: 'E',
        title: 'Medieval Midwife Caring for a Newborn and Mother (Archival Miniature)',
        type: 'image',
        image: '/images/aqa_health_people/l02_s5_medieval_midwife.jpg',
        image_alt: 'Medieval manuscript illumination showing female midwives caring for a newborn child and mother in a domestic bedchamber',
        caption:
          'Medieval domestic birthing room tended exclusively by female midwives and family helpers (Wellcome Collection, CC BY 4.0).',
        provenance: 'Late medieval European manuscript miniature depicting childbirth care, Wellcome Collection.',
        question_badge: 'Everyday Care',
        question: 'What does Source E reveal about the role of women in medieval childbirth and family medicine?',
        model_answer:
          'Source E shows childbirth taking place safely inside the home under the sole care of experienced female midwives and neighbours, highlighting that male physicians rarely entered birthing rooms.',
        context:
          'Midwives held respected positions in medieval parishes and were even licensed by bishops to baptise fragile newborns in emergencies.',
        discussion_prompt:
          'How did female practical experience in childbirth compare with the book-based training of medieval university physicians?',
      },
    ],
    vocab: [
      { term: 'Islamic medicine', definition: 'Advanced medical scholarship across medieval Baghdad, Cairo, and Spain that preserved Greek texts and pioneered hospitals and clinical study.' },
      { term: 'Canon of Medicine', definition: 'Avicenna’s million-word medical encyclopaedia listing 760 drugs, used in European universities until the seventeenth century.' },
      { term: 'Barber-surgeons', definition: 'Apprentice-trained craftsmen who cut hair, pulled teeth, let blood, and performed external operations in medieval Britain.' },
      { term: 'Cauterisation', definition: 'Sealing bleeding wounds by pressing red-hot irons or boiling oil onto torn flesh, causing severe pain and shock.' },
      { term: 'Wound Man', definition: 'An illustrated surgical chart mapping common battlefield sword, arrow, and club injuries to guide emergency wound care.' },
      { term: 'John of Arderne', definition: 'Fourteenth-century English master surgeon who wrote Practica, devised a painkilling ointment, and pioneered anal fistula surgery.' },
      { term: 'Apothecaries', definition: 'Guild-trained town shopkeepers who compounded spices, herbs, and resins into affordable medicines and ointments.' },
      { term: 'Wise women', definition: 'Local female healers and midwives who cared for ordinary villages using inherited herbal remedies and practical experience.' },
    ],
    vocab_cloze_text:
      'While [Islamic medicine] thrived through Baghdad hospitals and Avicenna’s [Canon of Medicine], European surgery remained hazardous. Apprentice-trained [Barber-surgeons] consulted [Wound Man] charts and stopped bleeding with painful [Cauterisation]. In England, [John of Arderne] raised surgical standards with painkilling ointments, while town [Apothecaries] and village [Wise women] provided affordable herbal care for ordinary families.',
    quiz: [
      { stage: 1, q: 'What were the clean public hospitals funded across Baghdad and Cairo called?', a: 'Bimaristans', options: ['Bimaristans', 'Workhouses', 'Lazar houses', 'Voluntary infirmaries'], explanation: 'Islamic bimaristans separated infectious wards, treated rich and poor alike, and trained student doctors.' },
      { stage: 1, q: 'Which two diseases did Islamic physician Rhazes first distinguish clearly?', a: 'Smallpox and measles', options: ['Smallpox and measles', 'Cholera and typhoid', 'Plague and tuberculosis', 'Rickets and scurvy'], explanation: 'Rhazes relied on bedside observation to distinguish smallpox from measles and even questioned Galen.' },
      { stage: 1, q: 'What famous million-word medical textbook did Avicenna (Ibn Sina) write?', a: 'The Canon of Medicine', options: ['The Canon of Medicine', 'On the Fabric of the Human Body', 'Practica', 'De Motu Cordis'], explanation: 'Avicenna’s Canon of Medicine listed 760 drugs and served as a standard university text for centuries.' },
      { stage: 1, q: 'How many drugs did Avicenna catalogue in his Canon of Medicine?', a: '760 drugs', options: ['760 drugs', '40 drugs', '120 drugs', '5,000 drugs'], explanation: 'Avicenna’s Canon of Medicine catalogued 760 medicinal substances and clinical conditions.' },
      { stage: 2, q: 'How many surgical instruments did Abulcasis illustrate in his encyclopaedia Al-Tasrif?', a: 'Over two hundred surgical instruments', options: ['Over two hundred surgical instruments', 'Twelve basic knives', 'Twenty wooden splints', 'Fifty brass sprays'], explanation: 'Abulcasis illustrated over 200 instruments including forceps, scalpels, bone saws, and syringes.' },
      { stage: 2, q: 'What dissolving stitching material did Abulcasis pioneer for closing wounds?', a: 'Animal catgut', options: ['Animal catgut', 'Nylon thread', 'Steel wire', 'Horsehair rope'], explanation: 'Abulcasis pioneered dissolving catgut stitches and silk ligatures centuries before Western Europe.' },
      { stage: 2, q: 'Which two major forms of contact helped carry Islamic medical texts into Western Europe?', a: 'Merchant trade and the Crusades', options: ['Merchant trade and the Crusades', 'Steam railways and telegraphs', 'The Printing Press and Royal Society', 'The NHS and BBC radio'], explanation: 'Trade via Spain and Sicily alongside military contact during the Crusades spread Islamic libraries.' },
      { stage: 2, q: 'Which two European translation centres turned Arabic medical books into Latin?', a: 'Toledo and Salerno', options: ['Toledo and Salerno', 'Manchester and Leeds', 'Berlin and Vienna', 'Berkeley and Glasgow'], explanation: 'Scholars at Toledo in Spain and Salerno in Italy translated Rhazes, Avicenna, and Abulcasis into Latin.' },
      { stage: 3, q: 'How did medieval barber-surgeons learn their trade?', a: 'Through practical apprenticeships', options: ['Through practical apprenticeships', 'Ten-year degrees at Oxford', 'Government medical boards', 'Hospital nursing schools'], explanation: 'Barber-surgeons learned hands-on through apprenticeships rather than university lectures.' },
      { stage: 3, q: 'What diagram did medieval military surgeons consult to treat battlefield injuries?', a: 'Wound men diagrams', options: ['Wound men diagrams', 'Cholera spot maps', 'DNA karyotypes', 'Coxcomb diagrams'], explanation: 'Wound men diagrams illustrated every arrow, sword, and club injury soldiers suffered in battle.' },
      { stage: 3, q: 'What painful method did medieval surgeons use to seal bleeding blood vessels?', a: 'Cauterisation with red-hot irons', options: ['Cauterisation with red-hot irons', 'Carbolic acid sprays', 'Chloroform inhalers', 'Antibiotic powder'], explanation: 'Surgeons pressed red-hot irons onto wounds in agonising cauterisation to stop bleeding.' },
      { stage: 3, q: 'What liquid did some medieval surgeons use as a mild antiseptic on wounds?', a: 'Wine', options: ['Wine', 'Carbolic acid', 'Chlorine bleach', 'Distilled vinegar only'], explanation: 'Medieval surgeons sometimes washed wounds with wine, which acted as a mild natural antiseptic.' },
      { stage: 4, q: 'Where did English surgeon John of Arderne gain his early surgical experience?', a: 'As an army surgeon in the Hundred Years’ War', options: ['As an army surgeon in the Hundred Years’ War', 'In a Victorian Glasgow infirmary', 'On the Western Front in 1916', 'At Padua University in Italy'], explanation: 'John of Arderne gained vital practical trauma skill serving during the Hundred Years’ War.' },
      { stage: 4, q: 'Which painful condition did John of Arderne famously cure with custom probes?', a: 'Anal fistulas', options: ['Anal fistulas', 'Smallpox blisters', 'Tuberculosis', 'Cholera dehydration'], explanation: 'Arderne achieved over 50% survival operating on painful anal fistulas suffered by knights on horseback.' },
      { stage: 4, q: 'What ingredients did John of Arderne use in his own painkilling ointment?', a: 'Hemlock, opium, and henbane', options: ['Hemlock, opium, and henbane', 'Chloroform and ether', 'Penicillin and carbolic acid', 'Pepper and cucumber'], explanation: 'Arderne brewed an ointment of hemlock, opium, and henbane to avoid agonising red-hot cautery.' },
      { stage: 4, q: 'What was the title of John of Arderne’s 1376 illustrated surgical manual?', a: 'Practica', options: ['Practica', 'Canon of Medicine', 'Micrographia', 'De Motu Cordis'], explanation: 'Arderne wrote Practica in 1376 to share his practical surgical skills and encourage clean hands.' },
      { stage: 5, q: 'Who compounded spices, tree resins, and local plants in medieval town shops?', a: 'Apothecaries', options: ['Apothecaries', 'Rakers', 'Gong farmers', 'Flagellants'], explanation: 'Guild-trained apothecaries mixed affordable syrups, poultices, and ointments for ordinary townspeople.' },
      { stage: 5, q: 'Who provided nearly all everyday medical care and childbirth help in medieval villages?', a: 'Mothers, midwives, and local wise women', options: ['Mothers, midwives, and local wise women', 'University physicians from Oxford', 'Royal surgeons from London', 'Municipal sanitary inspectors'], explanation: 'Barred from universities, women handed down practical herbal remedies and delivered almost every baby.' },
      { stage: 5, q: 'Which medieval herbal ingredient naturally slowed wound infection?', a: 'Honey', options: ['Honey', 'Mercury', 'Rotten fat', 'Lead dust'], explanation: 'Honey has natural antibacterial properties that helped prevent infection in cuts and wounds.' },
      { stage: 5, q: 'Which natural plant did medieval wise women use to ease feverish aches?', a: 'Willow bark', options: ['Willow bark', 'Tobacco leaves', 'Cinchona bark', 'Carbolic soap'], explanation: 'Willow bark contains salicin (related to aspirin) and genuinely reduced everyday pain and fever.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'A',
        question: 'How useful is Source A to a historian studying the importance of Islamic medicine in the Middle Ages? Explain your answer using Source A and your contextual knowledge. [8 marks]',
        tier_l1: 'Source A is useful because it shows Rhazes checking a sick man in bed with a urine bottle. This shows Islamic doctors treated sick patients.',
        tier_l2: 'Source A is useful because it depicts the great Persian physician Rhazes checking a patient’s pulse and inspecting urine at the bedside, matching his emphasis on clinical observation. From contextual knowledge, Rhazes distinguished smallpox from measles and wrote over 150 books. Its provenance as a c. 1250 Latin translation by Gerard of Cremona proves that Islamic texts were eagerly copied and respected in Christian Europe, although the miniature omits Islamic hospitals and surgeons like Abulcasis.',
        tier_l4:
          '<p>Source A is very useful to a historian studying the importance of Islamic medicine because both its visual content and its European provenance demonstrate how deeply Arabic scholarship shaped medieval medicine. Inside the illuminated initial, <strong>Rhazes</strong> (Al-Razi) stands attentively at a patient’s bedside, taking the man’s pulse with one hand while examining a glass urine flask with the other. From contextual knowledge, this accurately reflects Rhazes’s insistence on careful clinical observation rather than blind dogma: he wrote over 150 books, was the first doctor to distinguish smallpox from measles, and even questioned anatomical errors in Galen. Alongside Rhazes, Islamic medicine flourished through clean public <em>bimaristan</em> hospitals in Baghdad and Cairo, <strong>Avicenna’s</strong> million-word <em>Canon of Medicine</em>, and <strong>Abulcasis’s</strong> illustrated encyclopaedia of over two hundred surgical instruments.</p><p>The provenance of Source A makes it especially valuable. Created around 1250 inside Gerard of Cremona’s Latin translation of Rhazes’s works, it proves that Christian scholars in centres like Toledo and Salerno actively translated Islamic medical treatises so Western universities such as Oxford could study them. Notice that the European artist even dressed Rhazes in Western scholarly robes—reflecting how respected Islamic authorities had become by 1250, rather than being rejected as foreign. Naturally, at its date, Source A has limitations: a single illuminated miniature cannot show the scale of Baghdad’s hospitals or Abulcasis’s catgut stitches, and Europeans largely absorbed Islamic textbooks that reinforced Galen rather than adopting Rhazes’s sceptical questioning.</p><p>Overall, Source A is highly useful as direct physical proof that Islamic scholarship preserved, expanded, and transmitted vital medical knowledge into medieval Christian Europe.</p>',
      },
      q2: {
        question: 'Explain the significance of Islamic medicine and surgery in the development of medicine. [8 marks]',
        tier_l1: 'Islamic doctors like Rhazes, Avicenna, and Abulcasis wrote important books and invented surgical tools that helped medieval Europe.',
        tier_l2: 'Islamic medicine was significant at the time because Baghdad and Cairo built free bimaristan hospitals with separate wards while Rhazes separated smallpox from measles and Abulcasis invented 200 surgical tools and catgut stitches. In the longer term, Latin translations of Avicenna’s Canon of Medicine preserved lost Greek knowledge and formed the foundation of European university training until the 1600s, although Western doctors later copied them too uncritically.',
        tier_l4:
          '<p>Islamic medicine and surgery were profoundly significant both in the medieval world and across later centuries of European medical development. In the short term (c850–c1250), while Western Europe struggled after the fall of Rome, Islamic civilisation preserved Greek texts at centres like Baghdad’s House of Wisdom and pushed practical care far ahead. Caliphs funded public <strong>bimaristan</strong> hospitals with separate infectious wards and bedside training for students. Individual pioneers transformed diagnosis and surgery: <strong>Rhazes</strong> first distinguished smallpox from measles and dared to question Galen through clinical evidence, <strong>Avicenna</strong> compiled 760 drugs in his <em>Canon of Medicine</em>, and <strong>Abulcasis</strong> in Córdoba illustrated over two hundred surgical tools alongside dissolving catgut stitches and silk ligatures.</p><p>In the medium term, Islamic scholarship reshaped Christian Europe through communication and trade. Translators at Toledo and Salerno—alongside Crusades contact—turned Arabic texts into Latin during the twelfth and thirteenth centuries. Without Islamic preservation and translation, much of Hippocrates and Galen would have been lost to Britain. Avicenna’s <em>Canon</em> quickly became a core textbook at Oxford, Cambridge, and Paris, directly raising medical literacy across medieval Europe.</p><p>Over the longer term, however, Islamic medicine’s impact in Europe became double-edged. While European universities relied on Avicenna until the seventeenth century, Christian scholars often adopted Islamic summaries as rigid authority rather than embracing Rhazes’s experimental spirit. Even so, Abulcasis’s instruments and silk ligatures anticipated Renaissance breakthroughs by Ambroise Paré, proving Islamic medicine served as the indispensable bridge between ancient Greece and modern science.</p>',
      },
    },
    four_corners: {
      prompt: 'Who made the greatest practical difference to surviving illness or injury in the medieval world?',
      corners: [
        { label: 'Islamic Scholars', text: 'Rhazes, Avicenna, and Abulcasis preserved Greek learning, built real hospitals, and designed 200+ surgical tools.' },
        { label: 'John of Arderne', text: 'Achieved 50%+ survival in complex surgery using painkilling ointment, clean hands, and his Practica manual.' },
        { label: 'Wise Women & Midwives', text: 'Delivered nearly every baby and provided safe, effective herbal remedies like honey and willow bark to villages.' },
        { label: 'Town Apothecaries', text: 'Mixed affordable medicines and ointments every day for ordinary workers who could never afford physicians.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 3 (KT 1.3): Medieval Public Health: Monasteries vs Towns & the Christian Church
  // ==========================================================================
  {
    id: 'lesson_1_3',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: 'Public Health',
    title: 'KT 1.3: Medieval Public Health: Monasteries vs Towns & the Christian Church',
    enquiry: 'Why were medieval monasteries so much cleaner than medieval English towns?',
    datesBadge: 'c1000–c1500',
    topicLabel: 'Part 1 (KT1): Medicine Stands Still, c1000–c1500',
    specification_anchor:
      '1.3 Public health & Christianity: Contribution of Christianity to medical progress and hospitals; Towns and monasteries: sanitation, water supplies, cesspits, rakers, and monastic hygiene systems; Limits of medieval town councils and king’s ordinances on street cleanliness.',
    learning_objective:
      'Compare Christian hospitals and monastic hygiene systems with sanitation, water supplies, cesspits, rakers, and the limits of town councils and king’s ordinances in medieval English towns.',
    banner_image: '/images/aqa_health_people/l03_banner_monastic_hospital.jpg',
    banner_caption:
      'Interior of the medieval monastic hospital ward at Hôtel-Dieu, Paris, where religious sisters cared for the sick (Wellcome Collection, CC BY 4.0).',
    bridges: ['Church Help & Hindrance', 'Christian Hospitals', 'Monastic Hygiene', 'Town Sanitation', 'Council & Royal Limits'],
    stages: [
      {
        stage: 1,
        date: 'c1000–1500',
        title: 'Christianity: Helping & Hindering Medicine',
        vss_heading: 'Christianity: Help or Hindrance?',
        tag: '⛪ FAITH & LEARNING',
        actor: 'The Christian Church, Monks & Roger Bacon',
        trigger: 'Church control over universities, manuscript copying, and limits on scientific dissection.',
        desc: 'Christianity • monastic libraries • copying manuscripts • Roger Bacon • ban on dissection',
        connective: 'Kept medical literacy alive across Europe yet discouraged doctors from testing or questioning Galenic authority.',
        question: 'In what ways did Christianity both help and hinder medieval medicine?',
        level_4:
          'Christianity helped by preserving medical manuscripts, founding universities, and funding hospitals, yet hindered progress by promoting Galen’s authority, banning routine human dissection, and arresting critics like Roger Bacon.',
        image: '/images/aqa_health_people/l03_b1_monastic_scriptorium.jpg',
        image_alt: 'Illuminated medieval miniature showing a scholar writing and copying bound manuscripts in a monastic scriptorium',
        caption:
          'A medieval scholar copying books by hand inside a monastic scriptorium, preserving medical knowledge before printing (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          kicker: 'CHRISTIANITY’S DUAL IMPACT ON MEDICINE',
          leftTitle: 'HELPED PROGRESS',
          leftPoints: ['Copied ancient books', 'Built 1,100+ hospitals', 'Founded universities'],
          rightTitle: 'HELD BACK CHANGE',
          rightPoints: ['Backed Galen as truth', 'Restricted dissection', 'Imprisoned Roger Bacon'],
        },
        vss_stat: '1,100+ Hospitals • Strict Orthodoxy',
        vss_html:
          'Assessing the contribution of <strong>Christianity</strong> to medical progress: monks built <strong>hospitals</strong> yet restricted challenges to Galen.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Assessing the contribution of <strong>Christianity</strong> to medieval medical progress reveals sharp contradictions. On the positive side, monks preserved ancient Greek and Arabic medical books by copying manuscripts painstakingly by hand in abbey libraries. The Church also founded Europe’s earliest universities and taught that caring for the sick and poor was a sacred Christian duty.',
          '<span class="para-ref">[1.2]</span> Yet Church authority also slowed scientific discovery. Because Galen’s ideas fitted Christian belief in one Creator, universities taught his books as unchallengeable fact. For centuries the Church restricted human dissection, insisting bodies stay intact for Judgement Day. When the English monk <strong>Roger Bacon</strong> argued in the 1260s that doctors should perform independent experiments rather than trust old books, Church leaders imprisoned him.',
        ],
      },
      {
        stage: 2,
        date: '1123–1500',
        title: 'Christian Hospitals: Care, Not Cure',
        vss_heading: 'Christian Hospitals: Care Not Cure',
        tag: '🏥 MONASTIC WARDS',
        actor: 'Monks, Nuns & Founders of St Bartholomew’s & St Leonard’s',
        trigger: 'Christian charity creating over 1,100 small hospices and infirmaries across medieval England.',
        desc: 'Christian hospitals • St Bartholomew’s • St Leonard’s York • care not cure • leper houses',
        connective: 'Offered clean bedding, warm broth, and spiritual comfort for the elderly and poor, though turning away contagious sufferers.',
        question: 'How did medieval Christian hospitals care for the sick?',
        level_4:
          'Over 1,100 Christian hospitals such as St Bartholomew’s and St Leonard’s offered warm beds, clean linen, wholesome food, and daily prayers—focused on care rather than medical cure—while separate lazar houses isolated lepers.',
        image: '/images/aqa_health_people/l03_b2_hotel_dieu_infirmary.jpg',
        image_alt: 'Archival plate of the medieval infirmary hall at Hôtel-Dieu showing rows of beds tended by nuns',
        caption:
          'Medieval infirmary ward where nuns provided rest, warmth, food, and prayer—focusing on care rather than surgical cure (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1,100+ English Hospitals by 1500',
        vss_html:
          'Medieval <strong>hospitals</strong> like St Bartholomew’s gave rest, food, and prayer—focused on care rather than cure.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Between 1000 and 1500, the Christian Church founded over 1,100 <strong>hospitals</strong> across England. Major institutions like <strong>St Bartholomew’s</strong> in London (founded 1123) and <strong>St Leonard’s</strong> in York held dozens of beds, though most were tiny twelve-bed hospices run by monks and nuns. Many served weary travellers, orphans, and frail elderly people rather than emergency accident victims.',
          '<span class="para-ref">[2.2]</span> Medieval hospitals offered "care, not cure." Few employed university physicians or surgeons. Instead, nuns washed linens frequently, brewed herbal soups, kept wards airy, and placed beds facing an altar so patients heard Mass seven times a day. To protect residents, hospitals turned away pregnant women, the mentally ill, and infectious sufferers—sending victims of leprosy to isolated <strong>leper houses</strong> outside town walls.',
        ],
      },
      {
        stage: 3,
        date: 'c1150–1500',
        title: 'Monastic Hygiene Systems & Clean Water',
        vss_heading: 'Monastic Hygiene Systems',
        tag: '💧 MONASTIC CLEANLINESS',
        actor: 'Benedictine & Cistercian Monks (Canterbury, Fountains, Rievaulx)',
        trigger: 'Monastic rules linking physical cleanliness to spiritual purity, backed by wealth and remote river sites.',
        desc: 'monasteries • monastic hygiene systems • Canterbury 1165 • conduits • settling tanks • lavatorium • rere-dorters',
        connective: 'Engineered Britain’s cleanest water supplies and flushing drains, proving medieval engineers could achieve high sanitation when funded.',
        question: 'Why were monastic hygiene systems so much cleaner than medieval towns?',
        level_4:
          'Monasteries were wealthy, isolated beside fast rivers, and followed strict rules linking cleanliness to godliness, building lead conduits, settling tanks, lavatorium wash-basins, and flushing rere-dorter latrines.',
        image: '/images/aqa_health_people/l03_b3_canterbury_waterworks_1165.jpg',
        image_alt: 'Twelfth-century illuminated architectural waterworks plan of Christ Church Priory Canterbury showing colour-coded freshwater pipes and drains',
        caption:
          'The 1165 Canterbury Priory waterworks plan mapping lead freshwater pipes, settling tanks, and separate sewage drains (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1165 Canterbury • Lead Pipes & Flushing Drains',
        vss_html:
          '<strong>Monasteries</strong> built advanced <strong>monastic hygiene systems</strong> with lead pipes, settling tanks, washrooms, and flushing latrines.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> While English towns struggled with filth, medieval <strong>monasteries</strong> achieved remarkable standards of public health. Monastic rules taught that cleanliness stood next to godliness, and wealthy abbeys owned vast farmland to pay skilled engineers. Most monasteries stood away from crowded cities beside fast-flowing rivers, allowing monks to separate clean drinking water upstream from dirty waste downstream.',
          '<span class="para-ref">[3.2]</span> Survivals like the 1165 waterworks plan of Christ Church Priory in Canterbury reveal sophisticated <strong>monastic hygiene systems</strong>. Lead pipes carried fresh spring water through settling tanks to filter out silt before reaching the kitchen, infirmary, and <strong>lavatorium</strong> wash-basins. Separate underground channels flushed sewage away from communal latrines called <strong>rere-dorters</strong>, while monastic herb gardens supplied fresh medicinal plants.',
        ],
      },
      {
        stage: 4,
        date: 'c1200–1500',
        title: 'Medieval Towns: Cesspits, Water & Rakers',
        vss_heading: 'Medieval Towns: Cesspits & Rakers',
        tag: '🏘️ URBAN SANITATION',
        actor: 'Townspeople, Butchers, Gong Farmers & Rakers',
        trigger: 'Rapid urban crowding, animal slaughter, and leaking cesspits contaminating local rivers and wells.',
        desc: 'towns • sanitation • water supplies • cesspits • rakers • gong farmers • butchers',
        connective: 'Exposed urban citizens to fouled water and rotting waste despite towns hiring workers to clear streets.',
        question: 'What sanitation problems did medieval towns face, and how did they respond?',
        level_4:
          'Medieval towns suffered from unpaved muddy streets, butchers’ offal, leaking cesspits beside drinking wells, and fouled rivers, though councils did build conduits and hire rakers and gong farmers.',
        image: '/images/aqa_health_people/l03_b4_medieval_town_shambles.jpg',
        image_alt: 'Photograph of narrow overhanging medieval timber-framed houses on The Shambles in York',
        caption:
          'Narrow overhanging timber houses on The Shambles in York—historically the medieval street of town butchers (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'THE MEDIEVAL TOWN SANITATION CYCLE',
          steps: [
            { label: 'Crowding', sub1: 'Butchers & tanners', sub2: 'Animal & human waste' },
            { label: 'Cesspits', sub1: 'Leaked into wells', sub2: 'Fouled town rivers' },
            { label: 'Rakers', sub1: 'Hired to clear mud', sub2: 'Too few & underpaid' },
          ],
        },
        vss_stat: 'Cesspits, Conduits & Rakers',
        vss_html:
          'Overcrowded <strong>towns</strong> battled leaking <strong>cesspits</strong> and dirty <strong>water supplies</strong>, relying on underfunded <strong>rakers</strong> and gong farmers.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Medieval <strong>towns</strong> were far dirtier than monasteries, though not completely neglected. As trade grew in London, York, and Bristol, timber houses packed tightly inside town walls. Animals roamed narrow lanes, butchers dumped blood and guts into gutters, and tanners poisoned streams with leather-making chemicals. Without understanding germs, residents judged danger only by bad smells.',
          '<span class="para-ref">[4.2]</span> Urban <strong>water supplies</strong> came from local rivers, shallow wells, or piped stone conduits. Yet human waste sat in stone-lined <strong>cesspits</strong> dug right beside wells, allowing sewage to seep invisibly into drinking water. Towns did make real efforts at sanitation. Councils built public privies over rivers, paid night-time <strong>gong farmers</strong> to empty cesspits, and hired <strong>rakers</strong> to cart street dung outside the walls.',
        ],
      },
      {
        stage: 5,
        date: '1349–1480',
        title: 'Limits of Town Councils & King’s Ordinances',
        vss_heading: 'Limits of Councils & Ordinances',
        tag: '⚖️ WEAK ENFORCEMENT',
        actor: 'Medieval Town Councils, Mayors & English Kings',
        trigger: 'Royal decrees and local by-laws trying to clean streets without taxes, police, or germ knowledge.',
        desc: 'town councils • king’s ordinances • 1388 Statute of Cambridge • fines • lack of money and enforcement',
        connective: 'Left medieval public health patchy because rulers lacked the money, inspectors, and scientific proof to enforce cleanliness permanently.',
        question: 'Why did medieval town councils and king’s ordinances achieve only limited success?',
        level_4:
          'Although town councils issued fines and king’s ordinances like the 1388 Statute of Cambridge banned dumping dung in rivers, low tax income, few officials, and ignorance of germs meant streets stayed filthy.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Why Urban Reforms Struggled',
          title: 'Four Limits Facing Medieval Town Councils & Royal Ordinances',
          default_index: 0,
          caption: 'Explore why repeated medieval clean-up laws failed to keep towns permanently hygienic.',
          steps: [
            {
              tab_label: '1. No Tax Funds',
              date: 'Low Budgets',
              badge: 'Money',
              color: '#b91c1c',
              title: 'Councils Could Not Afford Sewers',
              prose:
                'Medieval citizens resisted paying regular local taxes, leaving town councils unable to build expensive abbey-style lead pipes or employ enough rakers.',
            },
            {
              tab_label: '2. Weak Policing',
              date: 'Enforcement',
              badge: 'Officials',
              color: '#b45309',
              title: 'Too Few Inspectors to Catch Offenders',
              prose:
                'Royal orders like Edward III’s 1349 street-cleaning command and the 1388 Statute of Cambridge relied on unpaid local juries and small fines that tradesmen often ignored.',
            },
            {
              tab_label: '3. No Germ Theory',
              date: 'Miasma Only',
              badge: 'Knowledge',
              color: '#1d4ed8',
              title: 'Clear Water Looked Safe Even When Polluted',
              prose:
                'Because people blamed smells (miasma) rather than invisible microbes, officials ignored cesspits leaking clear-looking sewage underground into neighbourhood wells.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 30,
          statText: '1388',
          gaugeLabel: 'ACT',
          ringColor: '#b45309',
          fromTitle: 'COUNCILS & KING’S ORDINANCES',
          fromSub: '1349 Order & 1388 Statute of Cambridge',
          toTitle: 'LIMITED IMPACT',
          toSub: 'No tax base, few officials & no germ theory',
        },
        vss_stat: '1388 Statute • Weak Local Enforcement',
        vss_html:
          '<strong>Town councils</strong> and <strong>king’s ordinances</strong> on street cleanliness fined polluters, yet lacked taxes and officials for lasting change.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Medieval rulers did not ignore urban filth completely. Alarmed by stench and plague, <strong>town councils</strong> fined householders who threw chamber-pots from windows or left dung heaps outside doors. English monarchs also issued <strong>king’s ordinances</strong> on street cleanliness. In 1349 King Edward III ordered London’s Mayor to clear rotting refuse, and Parliament’s 1388 Statute of Cambridge fined anyone dumping animal guts into town rivers.',
          '<span class="para-ref">[5.2]</span> Even so, these measures achieved only patchy results. Without regular local taxation, councils lacked the wealth that monasteries enjoyed to build lead water pipes or pave muddy streets. With no permanent police force or sanitary inspectors, fines went unpaid once an epidemic passed. Above all, because medieval Britons blamed miasma rather than invisible germs, laws tackled bad smells while leaking cesspits kept poisoning drinking water.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Medallion Portrait of Franciscan Scholar Roger Bacon (c. 1219–1292)',
        type: 'image',
        image: '/images/aqa_health_people/l03_s1_roger_bacon.jpg',
        image_alt: 'Engraved medallion portrait of medieval English Franciscan friar and scholar Roger Bacon',
        caption:
          'Engraved portrait of English friar Roger Bacon, who was imprisoned by Church authorities after urging doctors to test ideas through observation (Wellcome Collection, CC BY 4.0).',
        provenance: 'Historical medallion engraving of Roger Bacon (c. 1219–1292), Wellcome Collection.',
        question_badge: 'Religion & Science',
        question: 'What does Roger Bacon’s career reveal about the relationship between the Christian Church and medieval science?',
        model_answer:
          'Roger Bacon shows both sides of Church influence: as a Franciscan monk he received an education through the Church, yet when he urged practical experimentation over ancient authority he was imprisoned, demonstrating how orthodoxy restricted medical progress.',
        context:
          'Bacon studied at Oxford and Paris and criticised medieval scholars for blindly repeating ancient Greek texts without testing them in nature.',
        discussion_prompt:
          'Why did medieval Church leaders view challenging ancient textbooks like Galen as dangerous to religious stability?',
      },
      {
        letter: 'B',
        title: 'Prior Wibert’s Monastic Water Tower at Canterbury Cathedral (c. 1160)',
        type: 'image',
        image: '/images/aqa_health_people/l03_s2_canterbury_water_tower.jpg',
        image_alt: 'Photograph of the stone Norman two-storey monastic water tower (lavatorium) standing beside Canterbury Cathedral cloisters',
        caption:
          'Surviving Norman monastic water tower (lavatorium) at Christ Church Priory, Canterbury, built around 1160 to supply piped fresh water (Public Domain).',
        provenance: 'Surviving architectural structure of Prior Wibert’s Water Tower, Canterbury Cathedral Precinct, built c. 1160.',
        question_badge: 'Architectural Evidence',
        question: 'How does Source B prove that medieval engineers possessed the skill to build clean water systems?',
        model_answer:
          'The surviving stone water tower at Canterbury proves medieval builders could pipe filtered spring water straight into washrooms and kitchens—meaning dirty English towns lacked funding and organisation rather than engineering ability.',
        context:
          'Monks at Canterbury washed their hands and faces inside this water tower before meals, dramatically lowering stomach infections compared with crowded cities.',
        discussion_prompt:
          'If medieval engineers could build Source B for monks in 1160, why did English towns still wait until the 1860s for proper sewers?',
      },
      {
        letter: 'C',
        title: 'Medieval Butchery & Meat Inspection Illumination (Tacuinum Sanitatis)',
        type: 'image',
        image: '/images/aqa_health_people/l03_s3_medieval_butchery_sanitation.jpg',
        image_alt: 'Illuminated medieval miniature showing butchers preparing and inspecting meat at an outdoor urban stall',
        caption:
          'Medieval town meat stall from the Tacuinum Sanitatis; councils frequently fined butchers who dumped animal blood and offal into streets (Public Domain).',
        provenance: 'Illuminated miniature from the Tacuinum Sanitatis health manual, late 14th century.',
        question_badge: 'Urban Trade & Filth',
        question: 'What public health challenge in medieval towns is highlighted by Source C?',
        model_answer:
          'Source C shows meat being slaughtered and sold directly in crowded streets, illustrating why animal blood, rotting offal, and dung constantly clogged medieval gutters and polluted rivers.',
        context:
          'London repeatedly ordered butchers to slaughter animals outside city walls or carry guts to designated river jetties, yet offenders kept breaking the rules.',
        discussion_prompt:
          'Why were medieval town councils reluctant to shut down polluting trades like butchers and tanners completely?',
      },
      {
        letter: 'D',
        title: 'Medieval Leper Ringing a Warning Hand-Bell (15th-Century Manuscript)',
        type: 'image',
        image: '/images/aqa_health_people/l03_s4_medieval_leper_bell.jpg',
        image_alt: 'Fifteenth-century illuminated manuscript showing a cloaked leper holding a warning bell outside a medieval town',
        caption:
          'Fifteenth-century English manuscript showing a sufferer of leprosy carrying a warning bell to alert townspeople (Public Domain).',
        provenance: 'Illuminated miniature from a 15th-century English Pontifical manuscript.',
        question_badge: 'Segregation & Fear',
        question: 'What does Source D reveal about how medieval society treated sufferers of contagious skin diseases?',
        model_answer:
          'Source D shows that people diagnosed with leprosy were forced to wear distinctive clothes, ring warning bells, and live apart in isolated lazar houses outside town walls because communities feared contagion and saw leprosy as divine punishment.',
        context:
          'Over 200 lazar (leper) houses were founded across medieval England, funded by charity yet strictly separating sufferers from healthy citizens.',
        discussion_prompt:
          'Was separating lepers into lazar houses motivated by medical understanding, Christian charity, or fear of sin?',
      },
      {
        letter: 'E',
        title: 'King Edward III’s Ordinance on London’s Filthy Streets (1349)',
        type: 'text',
        quote:
          'Because dung and other filth have accumulated in diverse places within our City of London, causing the air to become greatly corrupted and infected to the peril of our subjects dwelling there, we strictly command the Mayor and Sheriffs to cause the streets and lanes to be cleansed of all filth immediately, under heavy penalty.',
        provenance: 'Adapted from a Royal Writ (King’s Ordinance) issued by King Edward III to the Mayor of London, 1349.',
        question_badge: 'AQA Textual Utility',
        question: 'How useful is Source E to a historian studying medieval royal attitudes to public health?',
        model_answer:
          'Source E is useful because it shows King Edward III actively ordering London’s Mayor to clean filthy streets during the Black Death—proving kings did intervene—while the phrase "air... greatly corrupted" reveals their action rested on miasma theory rather than germs.',
        context:
          'Edward III issued this decree during the height of the 1349 plague, yet identical complaints in 1357 and 1388 show royal orders were rarely enforced for long.',
        discussion_prompt:
          'Why did Edward III link dirty streets to "corrupted air" rather than polluted drinking water in Source E?',
      },
    ],
    vocab: [
      { term: 'Monastic hygiene', definition: 'Advanced abbey sanitation systems including lead water conduits, settling tanks, lavatorium washrooms, and flushing latrines.' },
      { term: 'Rere-dorter', definition: 'A medieval monastery’s communal latrine block built over a diverted stream to flush sewage cleanly away.' },
      { term: 'Lavatorium', definition: 'The washing room inside a medieval monastery supplied with piped fresh water where monks washed before meals.' },
      { term: 'Cesspits', definition: 'Stone- or wood-lined pits dug under medieval town houses to hold human sewage, which frequently leaked into nearby wells.' },
      { term: 'Rakers', definition: 'Workers hired by medieval town councils to sweep street dung, mud, and rubbish into carts and dump it outside town walls.' },
      { term: 'Gong farmers', definition: 'Night-time labourers employed in medieval towns to dig out overflowing cesspits and carry away human waste.' },
      { term: 'Leper houses', definition: 'Isolated Christian hospices (lazar houses) built outside medieval towns to house and separate people suffering from leprosy.' },
      { term: 'King’s ordinances', definition: 'Royal commands, such as Edward III’s 1349 decree and the 1388 Statute of Cambridge, ordering towns to clean streets and rivers.' },
    ],
    vocab_cloze_text:
      'Medieval abbeys achieved impressive [Monastic hygiene] by piping filtered water to the [Lavatorium] and flushing sewage from the [Rere-dorter], while charitable [Leper houses] separated contagious patients. Crowded towns struggled with leaking [Cesspits] despite hiring [Rakers] and night-time [Gong farmers]. Even strict [King’s ordinances] like the 1388 Statute of Cambridge failed to enforce lasting cleanliness without taxes or germ knowledge.',
    quiz: [
      { stage: 1, q: 'How did medieval monasteries preserve ancient Greek and Arabic medical texts?', a: 'Monks copied manuscripts by hand in abbey libraries', options: ['Monks copied manuscripts by hand in abbey libraries', 'Monks printed pamphlets on steam presses', 'Monks banned all Greek books completely', 'Monks sent books to Parliament'], explanation: 'Before printing, monastic scriptoria preserved classical and Islamic books by copying them by hand.' },
      { stage: 1, q: 'Why did the medieval Christian Church restrict routine human dissection?', a: 'It taught bodies must stay intact for Judgement Day', options: ['It taught bodies must stay intact for Judgement Day', 'It feared spreading cholera germs', 'It wanted only barbers to dissect', 'It had already mapped the entire body'], explanation: 'Church teaching on resurrection and respect for Galen severely restricted human dissection.' },
      { stage: 1, q: 'Which English monk was imprisoned in the 1260s for urging independent medical experiments?', a: 'Roger Bacon', options: ['Roger Bacon', 'John of Arderne', 'Thomas Sydenham', 'William Harvey'], explanation: 'Church authorities imprisoned Franciscan friar Roger Bacon after he argued doctors should test ideas independently.' },
      { stage: 1, q: 'What positive educational institutions did the medieval Church help establish across Europe?', a: 'The earliest European universities', options: ['The earliest European universities', 'State NHS clinics', 'Local Boards of Health', 'Modern pharmaceutical laboratories'], explanation: 'The Church founded medieval universities such as Oxford, Cambridge, Paris, and Bologna.' },
      { stage: 2, q: 'Roughly how many Christian hospitals existed across England by 1500?', a: 'Over 1,100 hospitals', options: ['Over 1,100 hospitals', 'Fewer than twenty hospitals', 'Exactly 100 hospitals', 'Over 10,000 hospitals'], explanation: 'Between 1000 and 1500, religious orders and charities founded more than 1,100 English hospitals.' },
      { stage: 2, q: 'What two major medieval English hospitals were founded in London and York?', a: 'St Bartholomew’s and St Leonard’s', options: ['St Bartholomew’s and St Leonard’s', 'Guy’s and the Foundling Hospital', 'Park Hospital and East Grinstead', 'Scutari and St Thomas’s'], explanation: 'St Bartholomew’s in London (1123) and St Leonard’s in York were among England’s largest medieval hospitals.' },
      { stage: 2, q: 'What phrase best describes the main purpose of medieval Christian hospitals?', a: 'Care, not cure', options: ['Care, not cure', 'Surgery before prayer', 'Free vaccinations for all', 'Experimental drug testing'], explanation: 'Few medieval hospitals employed doctors; nuns offered clean linen, food, rest, and prayer.' },
      { stage: 2, q: 'Where were medieval sufferers of leprosy sent to live apart from healthy citizens?', a: 'Isolated leper houses outside town walls', options: ['Isolated leper houses outside town walls', 'University lecture halls', 'Royal palaces', 'Town council guildhalls'], explanation: 'Hospitals barred infectious sufferers, sending leprosy victims to isolated lazar or leper houses.' },
      { stage: 3, q: 'Which abbey’s surviving 1165 plan maps lead water pipes and separate sewage drains?', a: 'Christ Church Priory in Canterbury', options: ['Christ Church Priory in Canterbury', 'Westminster Palace in London', 'St George’s Hospital in London', 'Craiglockhart Hospital in Edinburgh'], explanation: 'The 1165 Canterbury Priory waterworks plan documents lead conduits, settling tanks, and drains.' },
      { stage: 3, q: 'What were the flushing communal latrines inside a medieval monastery called?', a: 'Rere-dorters', options: ['Rere-dorters', 'Cesspits', 'Conduits', 'Bimaristans'], explanation: 'Monasteries built rere-dorter latrine blocks over diverted streams to flush waste downstream.' },
      { stage: 3, q: 'What was the purpose of a monastery’s lavatorium?', a: 'Wash-basins supplied with piped fresh spring water', options: ['Wash-basins supplied with piped fresh spring water', 'A surgical operating theatre', 'A burial pit for plague victims', 'A market stall for town butchers'], explanation: 'Monks washed their hands and faces with piped spring water inside the lavatorium.' },
      { stage: 3, q: 'What three advantages helped monasteries stay far cleaner than medieval towns?', a: 'Wealthy abbeys, fast-flowing rivers, and monastic rules', options: ['Wealthy abbeys, fast-flowing rivers, and monastic rules', 'Microscopes, soap factories, and Parliament', 'Chlorine treatment, cars, and sewers', 'Free doctors, antibiotics, and X-rays'], explanation: 'Monasteries combined land wealth, uncrowded river locations, and religious rules valuing cleanliness.' },
      { stage: 4, q: 'Which two polluting medieval urban trades frequently dumped waste into streets and streams?', a: 'Butchers and tanners', options: ['Butchers and tanners', 'Bakers and weavers', 'Goldsmiths and scribes', 'Blacksmiths and tailors'], explanation: 'Butchers dumped blood and guts into gutters while tanners poured toxic chemicals into town streams.' },
      { stage: 4, q: 'Why did medieval town cesspits pose a hidden health danger?', a: 'Sewage seeped underground into nearby drinking wells', options: ['Sewage seeped underground into nearby drinking wells', 'They exploded from coal gas', 'They attracted locust swarms', 'They blocked monastery conduits'], explanation: 'Cesspits were dug close to shallow wells, allowing human waste to contaminate drinking water.' },
      { stage: 4, q: 'What was the job of medieval town rakers?', a: 'Carting street dung and rubbish outside town walls', options: ['Carting street dung and rubbish outside town walls', 'Inspecting urine flasks for physicians', 'Cutting hair and pulling teeth', 'Collecting national health taxes'], explanation: 'Town councils hired rakers to sweep up street muck and haul it outside the city walls.' },
      { stage: 4, q: 'Who emptied overflowing cesspits in medieval towns at night?', a: 'Gong farmers', options: ['Gong farmers', 'Apothecaries', 'Flagellants', 'Barbers'], explanation: 'Night-time gong farmers dug out full cesspits and transported waste to surrounding farmland.' },
      { stage: 5, q: 'What did King Edward III order the Mayor of London to do in 1349?', a: 'Clear rotting refuse from London’s streets', options: ['Clear rotting refuse from London’s streets', 'Build underground brick interceptor sewers', 'Open free hospitals for every citizen', 'Arrest every university physician'], explanation: 'Alarmed by stench and plague, Edward III’s 1349 royal ordinance ordered streets cleaned.' },
      { stage: 5, q: 'What landmark anti-pollution law did Parliament pass in 1388?', a: 'The Statute of Cambridge', options: ['The Statute of Cambridge', 'The Public Health Act', 'The Vaccination Act', 'The National Insurance Act'], explanation: 'The 1388 Statute of Cambridge fined anyone dumping animal guts or filth into town ditches and rivers.' },
      { stage: 5, q: 'Why could medieval town councils not build monastery-style lead water systems?', a: 'They lacked regular local tax funding', options: ['They lacked regular local tax funding', 'England had no lead mines', 'Kings forbade towns from using pipes', 'Towns had no nearby rivers'], explanation: 'Citizens resisted paying local taxes, leaving town councils far poorer than wealthy abbeys.' },
      { stage: 5, q: 'Why did medieval public health laws fail to stop waterborne diseases?', a: 'Officials blamed bad smells instead of invisible germs', options: ['Officials blamed bad smells instead of invisible germs', 'Councils never passed any clean-up laws', 'Rivers never ran through English towns', 'Monasteries stole all town water'], explanation: 'Because rulers believed in miasma rather than germs, laws targeted smells while polluted wells stayed open.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'E',
        question: 'How useful is Source E to a historian studying medieval public health? Explain your answer using Source E and your contextual knowledge. [8 marks]',
        tier_l1: 'Source E is useful because it shows London streets were full of dung and rubbish in 1349 and King Edward III told the Mayor to clean them up.',
        tier_l2: 'Source E is useful because it reveals both severe urban filth in London and royal willingness to issue clean-up ordinances in 1349. Its mention of "corrupted air" confirms medieval beliefs in miasma. From contextual knowledge, towns struggled with butchers’ offal and leaking cesspits, and Parliament later passed the 1388 Statute of Cambridge. As an official royal writ during the Black Death, it shows government concern, though it does not show whether the Mayor actually enforced the order or how much cleaner monasteries were.',
        tier_l4:
          '<p>Source E is highly useful to a historian studying medieval public health because it overturns the stereotype that medieval kings ignored urban filth while simultaneously revealing the scientific limits of their response. The content clearly describes dung and refuse piling up across London’s streets, confirming contextual knowledge of overcrowded medieval towns choked by butchers’ offal, roaming pigs, and overflowing cesspits. Crucially, Edward III blames this filth for making "the air... greatly corrupted and infected," giving direct proof that medieval authorities acted out of fear of <strong>miasma</strong> (bad smells) rather than any knowledge of waterborne germs leaking from cesspits into neighbourhood wells.</p><p>The provenance of Source E adds major analytical value. Issued as an official Royal Writ (King’s Ordinance) by Edward III to London’s Mayor and Sheriffs in 1349—at the devastating height of the Black Death—its purpose was to force urgent local action under threat of royal penalty. It demonstrates that English monarchs tried to intervene during emergencies, paving the way for the national <strong>1388 Statute of Cambridge</strong>. Yet its 1349 crisis context also reveals a limitation: royal orders were reactive and hard to sustain once epidemics eased, because medieval town councils lacked regular local taxes or permanent inspectors to police compliance. Nor does Source E reflect the much higher standards of <strong>monastic hygiene</strong> achieved at wealthy abbeys like Canterbury Priory with lead conduits and flushing rere-dorters.</p><p>Overall, Source E is very useful for showing both the genuine efforts and the ideological and financial limits of medieval urban public health.</p>',
      },
      q3: {
        question: 'Compare public health in medieval monasteries and medieval towns. In what ways were they similar? [8 marks]',
        tier_l1: 'Both medieval monasteries and medieval towns lacked knowledge of germs, believed miasma caused disease, and had to manage human waste near water supplies.',
        tier_l2: 'Firstly, public health in both monasteries and towns rested on the same pre-scientific ideas: both lacked knowledge of bacteria and believed bad smells (miasma) carried plague, while monks and civic leaders alike linked physical cleanliness with Christian morality. Secondly, both relied on nearby rivers and gravity-fed channels to remove waste rather than modern chemical treatment, meaning both communities remained vulnerable whenever plague epidemics struck medieval Britain.',
        tier_l4:
          '<p>One fundamental similarity between public health in medieval monasteries and medieval towns lay in their <strong>shared reliance on natural waterways and pre-scientific explanations of disease</strong>. Both Christ Church Priory in Canterbury (with its 1165 waterworks) and growing chartered towns like London and York operated centuries before Germ Theory, leaving both monasteries and town councils convinced that fouled air (<strong>miasma</strong>) and God’s judgement caused deadly epidemics. Equally, neither community possessed pressurised pumping engines or chemical disinfection; both depended heavily on gravity, stone drains, and adjacent rivers—whether diverted past a monastic <em>rere-dorter</em> or flowing beneath London Bridge—to flush away human sewage and household filth.</p><p>A second clear similarity lay in the <strong>influence of Christian ideas and practical rule-making</strong> on hygiene standards. Across medieval Britain, monastic founders and town aldermen alike connected clean living with spiritual order and moral duty. Abbey rules ordered monks to wash before meals at the <em>lavatorium</em> and separate sick brothers in infirmaries, while London mayors and Parliament (through King Edward III’s 1349 writ and the <strong>1388 Statute of Cambridge</strong>) likewise issued sanitary laws banning river dumping and commanding lepers and waste to be removed from streets. In the broader context of c1000–c1500, even though wealthy abbeys enforced those rules far more successfully than cash-strapped boroughs, both institutions worked within the same medieval scientific and religious horizons.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the single biggest reason medieval English towns stayed so much dirtier than monasteries?',
      corners: [
        { label: 'No Regular Taxes', text: 'Unlike wealthy abbeys, town councils could not tax citizens enough to build lead water pipes or hire many rakers.' },
        { label: 'Overcrowding & Trades', text: 'Packed timber lanes, butchers’ offal, and tanners overwhelmed narrow streets inside city walls.' },
        { label: 'No Germ Theory', text: 'Blaming smells (miasma) meant townspeople never realised clear well water was poisoned by leaking cesspits.' },
        { label: 'Weak Enforcement', text: 'Royal decrees like the 1388 Statute of Cambridge had no permanent inspectors to make citizens obey.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 4 (KT 1.4): The Black Death in Britain (1348–1350)
  // ==========================================================================
  {
    id: 'lesson_1_4',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.4',
    thematic_strand: 'Disease & Infection',
    title: 'KT 1.4: The Black Death in Britain (1348–1350): Beliefs, Treatments & Consequences',
    enquiry: 'Why were medieval Britons powerless to stop the Black Death, and how did it change society?',
    datesBadge: '1348–1350',
    topicLabel: 'Part 1 (KT1): Medicine Stands Still, c1000–c1500',
    specification_anchor:
      '1.4 The Black Death in Britain, 1348–1349: Beliefs about causes of the Black Death (God, planets, miasma, humours); Treatments, prevention attempts (flagellants, quarantine, herbal posies), and social/public health impact.',
    learning_objective:
      'Explain medieval beliefs about the causes of the Black Death (1348–1349), religious and medical treatments and prevention attempts, and its profound social, economic, and public health consequences.',
    banner_image: '/images/aqa_health_people/l04_banner_black_death_1348.jpg',
    banner_caption:
      'Historical scene of plague-stricken medieval city streets during the Black Death of 1348 (Wellcome Collection, CC BY 4.0).',
    bridges: ['Arrival & Buboes', 'Causes Blamed', 'Flagellants & Prayer', 'Cures & Prevention', 'Social Consequences'],
    stages: [
      {
        stage: 1,
        date: 'Jun 1348–1350',
        title: 'Arrival & Symptoms of the Black Death',
        vss_heading: 'Arrival & Symptoms (1348)',
        tag: '☠️ CATASTROPHE STRIKES',
        actor: 'Merchant Sailors & British Towns and Villages',
        trigger: 'Plague-carrying rats and fleas arriving on merchant ships at Melcombe Regis in June 1348.',
        desc: 'Black Death • Melcombe Regis • bubonic plague • pneumonic plague • buboes • around 40% killed',
        connective: 'Swept through crowded ports and rural villages alike within eighteen months, killing over a third of Britain’s population.',
        question: 'How did the Black Death reach Britain, and what symptoms terrified victims?',
        level_4:
          'Carried along trade routes to Melcombe Regis in Dorset in June 1348, the Black Death struck in bubonic form (painful swollen buboes) and airborne pneumonic form, killing victims within days.',
        image: '/images/aqa_health_people/l04_b1_toggenburg_buboes.jpg',
        image_alt: '1411 Toggenburg Bible illuminated miniature showing two bedridden medieval plague victims covered in dark swollen buboes',
        caption:
          'Illuminated miniature from the Toggenburg Bible (1411) showing plague victims covered in swollen boils and buboes (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Jun 1348 • Melcombe Regis, Dorset',
        vss_html:
          'The <strong>Black Death</strong> landed at Melcombe Regis in June 1348, striking victims with painful <strong>buboes</strong> and killing within days.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In June 1348, a trading ship from France docked at the Dorset port of Melcombe Regis carrying a terrifying cargo. Within weeks, the <strong>Black Death</strong> raced along roads and rivers through Bristol, London, and northern England, reaching Scotland and Wales by 1349. Unseen by medieval eyes, plague bacteria spread via fleas living on black rats—and through coughs in the even deadlier airborne pneumonic form.',
          '<span class="para-ref">[1.2]</span> Victims suffered agonising symptoms. High fevers, shivering, and vomiting were followed by dark, apple-sized swellings called <strong>buboes</strong> erupting in the armpits and groin. Black blotches appeared beneath the skin from internal bleeding. Most sufferers died within three to five days. In crowded cities and quiet farmsteads alike, churchyards overflowed into mass burial pits.',
        ],
      },
      {
        stage: 2,
        date: '1348–1349',
        title: 'Beliefs About Causes: God, Planets & Miasma',
        vss_heading: 'Causes: God, Planets & Miasma',
        tag: '🪐 FOUR BELIEFS',
        actor: 'Medieval Bishops, University Scholars & Townspeople',
        trigger: 'Total ignorance of bacteria forcing people to combine religious fear with astrology, miasma, and humours.',
        desc: 'God’s punishment • planets • 1345 alignment • miasma • Four Humours • scapegoats',
        connective: 'Prevented medieval Britons from targeting rats or fleas because every trusted theory pointed in the wrong direction.',
        question: 'What did medieval Britons believe caused the plague?',
        level_4:
          'Medieval Britons blamed the Black Death on God punishing human sin, a rare 1345 alignment of planets, poisonous miasma air, and unbalanced Four Humours—never suspecting fleas or bacteria.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: '1348 Cause Theories',
          title: 'Four Explanations Medieval Britons Blamed for the Black Death',
          default_index: 0,
          caption: 'Step through the four overlapping supernatural and natural beliefs of 1348–1349.',
          steps: [
            {
              tab_label: '1. God’s Wrath',
              date: 'Supernatural',
              badge: 'Most Widely Held',
              color: '#b91c1c',
              title: 'Divine Punishment for Wicked Sin',
              prose:
                'Archbishops and ordinary villagers believed an angry God had unleashed the pestilence to punish greed, swearing, gambling, and immoral living.',
            },
            {
              tab_label: '2. Planets',
              date: 'March 1345',
              badge: 'Astrology',
              color: '#7c3aed',
              title: 'Unusual Alignment of Mars, Jupiter & Saturn',
              prose:
                'Paris University scholars blamed a rare March 1345 conjunction of Saturn, Jupiter, and Mars for drawing poisonous vapours out of the earth.',
            },
            {
              tab_label: '3. Miasma',
              date: 'Bad Air',
              badge: 'Natural',
              color: '#047857',
              title: 'Poisonous Clouds of Foul-Smelling Air',
              prose:
                'Citizens blamed stinking miasma drifting from earthquakes, marshes, and filthy town dunghills for corrupting the air people breathed.',
            },
            {
              tab_label: '4. Humours',
              date: 'Galenic',
              badge: 'Physicians',
              color: '#b45309',
              title: 'Rotting Imbalance Inside the Body',
              prose:
                'University physicians argued foul air poisoned a victim’s Four Humours, creating toxic excess blood that swelled into dark buboes.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: '1348 BELIEFS ABOUT CAUSES',
          steps: [
            { label: 'God & Stars', sub1: 'Sin punished', sub2: '1345 planets' },
            { label: 'Miasma Air', sub1: 'Poisoned clouds', sub2: 'Filthy streets' },
            { label: 'Humours', sub1: 'Rotting blood', sub2: 'Zero germ idea' },
          ],
        },
        vss_stat: 'God, Planets, Miasma & Humours',
        vss_html:
          'Britons blamed <strong>God</strong>, a 1345 alignment of <strong>planets</strong>, foul <strong>miasma</strong>, and unbalanced <strong>humours</strong>—never fleas.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Terrified by death on an unimaginable scale, medieval Britons searched desperately for explanations. Above all, bishops and villagers blamed <strong>God</strong>, convinced that pride, greed, and sin had provoked divine punishment. University scholars also pointed to <strong>planets</strong>: professors in Paris blamed a rare alignment of Saturn, Jupiter, and Mars in March 1345 for corrupting the atmosphere.',
          '<span class="para-ref">[2.2]</span> Natural theories operated side by side with faith. Doctors blamed clouds of poisonous <strong>miasma</strong> blown from rotting rubbish, swamps, or distant earthquakes. Once breathed in, this bad air supposedly poisoned the patient’s <strong>humours</strong>, causing dark, corrupted blood to gather inside painful buboes. Across continental Europe, desperate fear even sparked cruel scapegoating against Jewish communities—though England had expelled its Jews in 1290.',
        ],
      },
      {
        stage: 3,
        date: '1348–1349',
        title: 'Supernatural Responses: Flagellants & Prayer',
        vss_heading: 'Flagellants, Prayer & Penance',
        tag: '⛪ PENANCE & PRAYER',
        actor: 'Flagellants, Parish Priests & Terrified Crowds',
        trigger: 'Desperate efforts to beg God for mercy through public suffering, fasting, and candlelit processions.',
        desc: 'flagellants • whipping • public processions • fasting • pilgrimage • charms',
        connective: 'Gathered thousands into crowded processions that accidentally helped airborne plague spread even faster.',
        question: 'How did medieval people use religious actions to stop the plague?',
        level_4:
          'Priests led fasting, prayers, and candlelit processions, people wore charms and lit huge church candles, and bands of flagellants marched from town to town whipping themselves to beg God’s forgiveness.',
        image: '/images/aqa_health_people/l04_b3_flagellants_1349.jpg',
        image_alt: '1349 medieval illuminated miniature of the Flagellants of Tournai marching barefoot and whipping their backs with knotted scourges',
        caption:
          'The Flagellants of Tournai (1349) marching barefoot and whipping themselves publicly to beg God to end the Black Death (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1349 • Public Whipping & Fasting',
        vss_html:
          'Desperate crowds held prayers and processions, while <strong>flagellants</strong> whipped themselves in streets to beg God for mercy.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Because most Britons believed God had sent the plague, religious responses dominated 1348 and 1349. Archbishops ordered nationwide fasting, special Masses, and solemn barefoot processions carrying relics through plague-struck towns. Families lit tall wax candles as tall as a sick child, recited protective prayers, and wore magical written charms hoping to turn away God’s anger.',
          '<span class="para-ref">[3.2]</span> The most extreme religious movement was the <strong>flagellants</strong>. Bands of men marched from town to town stripped to the waist, chanting hymns while whipping their own backs with leather scourges studded with iron spikes until blood poured down. By punishing their own bodies publicly, flagellants hoped God would spare the town. Ironically, huge crowds gathering to watch only spread airborne pneumonic plague faster.',
        ],
      },
      {
        stage: 4,
        date: '1348–1349',
        title: 'Treatments & Prevention: Posies & Quarantine',
        vss_heading: 'Posies, Buboes & Quarantine',
        tag: '🌿 CURES & QUARANTINE',
        actor: 'Physicians, Apothecaries & Town Officials',
        trigger: 'Doctors drained blood, lanced swollen buboes, and strapped live chickens onto sores while towns burned herbs and imposed forty-day quarantine.',
        desc: 'lancing buboes • bloodletting • herbal posies • sweet fires • quarantine • fleeing towns',
        connective: 'Quarantine and keeping strangers out slowed plague transmission, even though medical treatments like bleeding and buboes lancing failed.',
        question: 'What medical treatments and prevention attempts were used against the plague?',
        level_4:
          'Doctors tried bloodletting, lancing buboes, and strapping plucked chickens to sores, while prevention included carrying herbal posies, lighting sweet fires against miasma, and early quarantine of ships and sick houses.',
        image: '/images/aqa_health_people/l04_b4_plague_fumigation_bed.jpg',
        image_alt: 'Late medieval woodcut showing a physician inspecting a bedridden plague patient while attendants burn fumigation herbs',
        caption:
          'Physician attending a plague victim beside attendants burning herbs to drive away supposed miasma (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'pact',
          leftTitle: 'FAILED TREATMENTS',
          leftSub1: 'Lancing swollen buboes',
          leftSub2: 'Bleeding & plucked hens',
          rightTitle: 'PREVENTION TRIES',
          rightSub1: 'Herbal posies & fires',
          rightSub2: 'Early 40-day quarantine',
          bottomBadge: 'QUARANTINE WORKED PARTLY — EVEN WITHOUT KNOWING ABOUT GERMS',
        },
        vss_stat: 'Herbal Posies • 40-Day Quarantine',
        vss_html:
          'Cures failed—from lancing buboes to bleeding—while prevention used <strong>herbal posies</strong>, fires, and early <strong>quarantine</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Medical treatments proved painfully ineffective. Doctors drained blood to clear poisoned humours, lanced swollen buboes with knives, and smeared sores with butter, onion, and human dung. Desperate healers even strapped shaved live chickens onto buboes to draw out poison or prescribed crushed emeralds for wealthy nobles. Most bleeding and cutting simply accelerated infection and shock.',
          '<span class="para-ref">[4.2]</span> Prevention efforts focused heavily on blocking miasma and separating the sick. Citizens carried sweet-smelling <strong>herbal posies</strong> and pomanders stuffed with lavender, herbs, and vinegar, while towns lit smoky fires on street corners. Rich landowners fled into the countryside. Most practically of all, ports and councils introduced early <strong>quarantine</strong>—isolating incoming ships and shutting infected families indoors for forty days—which helped slow person-to-person spread.',
        ],
      },
      {
        stage: 5,
        date: '1349–1381',
        title: 'Social, Economic & Public Health Impact',
        vss_heading: 'Social & Public Health Impact',
        tag: '⚔️ AFTERMATH & CHANGE',
        actor: 'Surviving Peasants, Landlords & English Crown',
        trigger: 'Loss of around 40% of Britain’s population shattering feudal control and prompting clean-up orders.',
        desc: 'around 40% population loss • labour shortages • rising wages • 1351 Statute of Labourers • 1381 Peasants’ Revolt • street ordinances',
        connective: 'Shook England’s social order and sparked temporary royal clean-up rules, yet left Galenic medical theory completely intact.',
        question: 'What were the social, economic, and public health consequences of the Black Death?',
        level_4:
          'Killing around 40% of Britain’s population caused severe labour shortages, higher peasant wages, the 1351 Statute of Labourers, the 1381 Peasants’ Revolt, and temporary royal clean-up laws—yet medical beliefs barely changed.',
        image: '/images/aqa_health_people/l04_b5_tournai_burial_1349.jpg',
        image_alt: '1349 illuminated chronicle miniature showing citizens of Tournai burying stacks of wooden coffins during the Black Death',
        caption:
          'Citizens of Tournai burying wooden coffins in 1349—capturing the staggering scale of mortality across Europe (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 38,
          statText: 'around 40%',
          gaugeLabel: 'KILLED',
          ringColor: '#b91c1c',
          fromTitle: 'CATASTROPHIC DEATH TOLL',
          fromSub: '1.5m–2m dead across Britain',
          toTitle: 'SOCIAL UPHEAVAL',
          toSub: 'Higher wages, 1381 Revolt & street laws',
        },
        vss_stat: 'around 40% Dead • Wages Rose • 1381 Revolt',
        vss_html:
          'Killing around 40% sparked labour shortages, rising wages, the 1381 Peasants’ Revolt, and temporary public health orders.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By 1350 the Black Death had killed between thirty and forty per cent of Britain’s population—around one and a half to two million people. Whole villages stood abandoned, crops rotted in unharvested fields, and surviving farmworkers suddenly held rare bargaining power. Peasants demanded double wages and better food, weakening strict feudal serfdom despite Parliament passing the 1351 Statute of Labourers to freeze pay.',
          '<span class="para-ref">[5.2]</span> Resentment over frozen wages and war taxes helped ignite the <strong>Peasants’ Revolt of 1381</strong>. Meanwhile, public health saw brief royal action as Edward III and later Parliament passed street-cleaning ordinances—including the 1388 Statute of Cambridge—to fight supposed miasma. Yet in medical theory, the Black Death brought almost no breakthrough: bewildered survivors still blamed God, stars, and humours for another three hundred years.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Northern European Medieval Merchant Cog Ship (Archival Illustration)',
        type: 'image',
        image: '/images/aqa_health_people/l04_s1_merchant_cog_ship.jpg',
        image_alt: 'Medieval manuscript style image of a single-masted wooden merchant cog sailing vessel',
        caption:
          'Medieval wooden merchant cog—the type of trading vessel that carried plague-infected rats and fleas to Melcombe Regis in June 1348 (Public Domain).',
        provenance: 'Historical depiction of a 14th-century Northern European merchant cog trading ship.',
        question_badge: 'Trade & Spread',
        question: 'How does Source A help explain why the Black Death spread so rapidly into Britain in 1348?',
        model_answer:
          'Source A shows the busy maritime trading vessels linking continental ports with southern England, explaining how plague-bearing rats, fleas, and infected sailors landed at Melcombe Regis in June 1348 and spread rapidly along trade routes.',
        context:
          'Growing medieval trade connected Asia, the Mediterranean, France, and English ports—making communication and commerce unintended carriers of global pandemics.',
        discussion_prompt:
          'Why did coastal towns like Bristol and London suffer catastrophic outbreaks before remote highland villages?',
      },
      {
        letter: 'B',
        title: 'Henry Knighton’s Chronicle on the Black Death in England (1349)',
        type: 'text',
        quote:
          'In the same year there was a great mortality of men throughout the whole world. Scarcely anyone cared for riches or anything else. In Leicester, more than three hundred and eighty died in one parish alone. Sheep and cattle wandered straying through fields and corn with no one left to drive or herd them, and labourers became so proud and stubborn that they refused to serve except for double wages.',
        provenance: 'Adapted from the Chronicle of Henry Knighton, an Augustinian canon living at Leicester Abbey, written c. 1350–1390.',
        question_badge: 'AQA Textual Utility',
        question: 'How useful is Source B to a historian studying the impact of the Black Death on English society?',
        model_answer:
          'Source B is very useful because Knighton was a contemporary witness in Leicester recording both staggering local parish mortality (over 380 deaths) and the immediate economic shock of unharvested crops and surviving peasants demanding double wages.',
        context:
          'As a wealthy abbey canon and landowner, Knighton viewed peasants demanding higher wages with disapproval, calling them "proud and stubborn".',
        discussion_prompt:
          'How does Henry Knighton’s position as a monastery landowner shape the tone he uses to describe surviving labourers?',
      },
      {
        letter: 'C',
        title: 'St Sebastian Interceding for the Plague-Stricken (Josse Lieferinxe, 1497)',
        type: 'image',
        image: '/images/aqa_health_people/l04_s3_st_sebastian_plague.jpg',
        image_alt: 'Late medieval painting showing plague gravediggers lowering shrouded bodies into a pit while a demon and angel battle in the sky above',
        caption:
          'Josse Lieferinxe, St Sebastian Interceding for the Plague-Stricken (1497), showing mass plague burial beneath a heavenly battle between angel and demon (Public Domain).',
        provenance: 'Altarpiece panel painted by Josse Lieferinxe in Provence, 1497–1499 (Walters Art Museum / Public Domain).',
        question_badge: 'Supernatural & Reality',
        question: 'What two aspects of medieval plague experience are captured together in Source C?',
        model_answer:
          'Source C captures both the grim physical reality of mass burials—with even a gravedigger collapsing from plague—and the deep supernatural belief shown by Saint Sebastian praying in heaven to stop divine punishment.',
        context:
          'Medieval Christians prayed especially to Saint Sebastian and Saint Roch for protection during recurring waves of plague throughout the fourteenth and fifteenth centuries.',
        discussion_prompt:
          'Why did recurring plague outbreaks across the 1360s–1490s reinforce religious faith rather than destroy it?',
      },
      {
        letter: 'D',
        title: 'Medieval Lead Mortuary Crosses Excavated from English Plague Pits',
        type: 'image',
        image: '/images/aqa_health_people/l04_s4_plague_lead_crosses.jpg',
        image_alt: 'Archival photograph of small crudely cut medieval English lead burial crosses excavated from plague burial grounds',
        caption:
          'Simple lead mortuary crosses laid on the chests of hastily buried English Black Death victims (Wellcome Collection, CC BY 4.0).',
        provenance: 'Archaeological lead burial crosses from medieval English plague burial sites, Wellcome Collection.',
        question_badge: 'Archaeological Record',
        question: 'What do the simple lead crosses in Source D reveal about ordinary people’s experience of the Black Death?',
        model_answer:
          'The crude, mass-produced lead crosses show that even when churchyards overflowed into rushed mass burial pits, families still clung desperately to Christian burial rites to protect their loved ones’ souls.',
        context:
          'Archaeological excavations at East Smithfield in London reveal neatly dug emergency trenches holding hundreds of 1348–49 plague victims.',
        discussion_prompt:
          'How does archaeology like Source D add to what written monastery chronicles tell us about ordinary victims?',
      },
      {
        letter: 'E',
        title: 'Report of the Paris Medical Faculty on the Causes of the Plague (October 1348)',
        type: 'text',
        quote:
          'We say that the distant and first cause of this pestilence was and is the configuration of the heavens. On 20 March 1345 at one hour after noon there was a major conjunction of three planets in Aquarius. This alignment drew up evil vapours from the earth and water, corrupting the air we breathe into a deadly miasma.',
        provenance: 'Adapted from the official report prepared by the forty-nine medical professors of the University of Paris for King Philip VI of France, October 1348.',
        question_badge: 'Elite Medical Theory',
        question: 'Why does Source E help explain why medieval university doctors could not cure the Black Death?',
        model_answer:
          'Source E shows Europe’s top university professors blaming a 1345 planetary alignment and corrupted air (miasma), proving that even the most educated physicians had no idea rats, fleas, and bacteria caused the plague.',
        context:
          'King Philip VI commissioned Europe’s most prestigious medical faculty to explain the disaster, and their astrological-miasma verdict circulated widely across Britain.',
        discussion_prompt:
          'If Europe’s forty-nine top medical professors agreed on planets and miasma in 1348, why was it almost impossible for an ordinary English doctor to disagree?',
      },
    ],
    vocab: [
      { term: 'Black Death', definition: 'Catastrophic pandemic of bubonic and pneumonic plague that struck Britain in 1348–1350, killing around 40% of the population.' },
      { term: 'Buboes', definition: 'Painful, apple-sized dark swellings in the armpits and groin that marked bubonic plague infection.' },
      { term: 'Pneumonic plague', definition: 'Deadly airborne form of plague spread by coughing directly from person to person, killing almost every victim.' },
      { term: 'Flagellants', definition: 'Religious zealots who marched between towns whipping themselves publicly to beg God to end the Black Death.' },
      { term: 'Herbal posies', definition: 'Bundles of sweet-smelling flowers and herbs carried to the nose to block supposedly poisonous miasma air.' },
      { term: 'Quarantine', definition: 'Isolating ships, travellers, or infected households (often for forty days) to stop contagious disease spreading.' },
      { term: 'Statute of Labourers', definition: 'The 1351 royal law attempting to freeze peasant wages at pre-plague levels despite severe labour shortages.' },
      { term: 'Peasants’ Revolt', definition: 'The 1381 English uprising partly fuelled by post-plague anger over frozen wages, poll taxes, and feudal restrictions.' },
    ],
    vocab_cloze_text:
      'When the [Black Death] reached Britain in 1348, victims suffered painful [Buboes] or deadly airborne [Pneumonic plague]. Desperate [Flagellants] whipped themselves in public, while citizens carried [Herbal posies] against miasma and ports tried early [Quarantine]. Killing over a third of Britons, the plague triggered the 1351 [Statute of Labourers] and helped spark the 1381 [Peasants’ Revolt].',
    quiz: [
      { stage: 1, q: 'At which Dorset port did the Black Death first land in England in June 1348?', a: 'Melcombe Regis', options: ['Melcombe Regis', 'Sunderland', 'Dover', 'Liverpool'], explanation: 'A trading ship from France brought plague rats and fleas into Melcombe Regis in June 1348.' },
      { stage: 1, q: 'How did the bubonic form of the Black Death actually spread?', a: 'Via fleas living on black rats', options: ['Via fleas living on black rats', 'Through polluted tap water', 'Through planetary radiation', 'Through spoiled milk'], explanation: 'Unknown to medieval Britons, fleas living on black rats transmitted the bubonic plague bacterium.' },
      { stage: 1, q: 'What were the painful apple-sized swellings in the armpits and groin called?', a: 'Buboes', options: ['Buboes', 'Fistulas', 'Pustules', 'Clysters'], explanation: 'Dark, painful swellings called buboes erupted in victims’ armpits and groin during bubonic plague.' },
      { stage: 1, q: 'How did the even deadlier pneumonic form of plague spread between people?', a: 'Through coughs in the air', options: ['Through coughs in the air', 'Through dirty well water', 'Through unwashed surgical tools', 'Through infected beef'], explanation: 'Pneumonic plague infected the lungs and spread rapidly from person to person through coughing.' },
      { stage: 2, q: 'What supernatural cause did bishops and villagers blame most widely for the Black Death?', a: 'God punishing human sin', options: ['God punishing human sin', 'Angry Roman spirits', 'Witchcraft by doctors', 'Cursed monastery bells'], explanation: 'Most medieval Britons believed an angry God sent the plague to punish pride, greed, and sin.' },
      { stage: 2, q: 'What astrological event of March 1345 did Paris University professors blame?', a: 'An alignment of Saturn, Jupiter, and Mars', options: ['An alignment of Saturn, Jupiter, and Mars', 'A total solar eclipse over London', 'A bright falling comet', 'A full moon in December'], explanation: 'Paris professors blamed a rare March 1345 alignment of Saturn, Jupiter, and Mars for corrupting the air.' },
      { stage: 2, q: 'How did medieval doctors link miasma to the Four Humours during the plague?', a: 'Bad air supposedly poisoned a victim’s humours', options: ['Bad air supposedly poisoned a victim’s humours', 'Miasma froze phlegm into ice', 'Miasma dried out yellow bile completely', 'Miasma cured unbalanced blood'], explanation: 'Physicians argued foul miasma air corrupted the humours, causing toxic blood to collect in buboes.' },
      { stage: 2, q: 'Why did England not witness anti-Jewish massacres in 1348–1349 unlike continental Europe?', a: 'England had already expelled its Jews in 1290', options: ['England had already expelled its Jews in 1290', 'English kings protected Jewish quarters', 'No towns existed in England', 'English priests banned scapegoating'], explanation: 'While desperate mobs scapegoated Jewish communities across mainland Europe, England had expelled Jews in 1290.' },
      { stage: 3, q: 'Who marched from town to town whipping themselves publicly to beg God’s forgiveness?', a: 'Flagellants', options: ['Flagellants', 'Apothecaries', 'Rakers', 'Barber-surgeons'], explanation: 'Flagellants whipped their own backs with iron-studded scourges hoping public penance would stop the plague.' },
      { stage: 3, q: 'What religious measures did archbishops order across English parishes in 1348–1349?', a: 'Fasting, special Masses, and barefoot processions', options: ['Fasting, special Masses, and barefoot processions', 'Closing every parish church', 'Burning all medical books', 'Mandatory quarantines for monks'], explanation: 'Church leaders organised fasting, prayers, relic processions, and tall votive candles to ask God’s mercy.' },
      { stage: 3, q: 'Why did huge crowds watching flagellants accidentally make the plague worse?', a: 'Crowds helped airborne pneumonic plague spread faster', options: ['Crowds helped airborne pneumonic plague spread faster', 'Flagellants poisoned village wells', 'Whipping attracted swarms of rats', 'Processions blocked town sewers'], explanation: 'Packing thousands of onlookers tightly together spread cough-borne pneumonic plague rapidly.' },
      { stage: 3, q: 'What protective items did anxious families wear or light alongside prayers?', a: 'Written charms and tall wax candles', options: ['Written charms and tall wax candles', 'Rubber gloves and cotton masks', 'Lead badges and steel helmets', 'Silver spoons and iron rings'], explanation: 'People wore written protective charms and lit candles as tall as sick children hoping for divine mercy.' },
      { stage: 4, q: 'What ineffective Galenic treatments did doctors try on plague victims?', a: 'Bloodletting and lancing swollen buboes', options: ['Bloodletting and lancing swollen buboes', 'Carbolic acid sprays and ether', 'Penicillin and clean bandages', 'Vaccination with cowpox pus'], explanation: 'Doctors bled patients, lanced buboes, and applied poultices or live chickens, often speeding up death.' },
      { stage: 4, q: 'Why did medieval citizens carry sweet-smelling herbal posies and pomanders?', a: 'To block miasma using lavender and herbs', options: ['To block miasma using lavender and herbs', 'To repel fleas from their clothes', 'To flavour boiled drinking water', 'To signal they were licensed doctors'], explanation: 'Believing bad smells spread disease, people carried lavender and herb posies to ward off miasma.' },
      { stage: 4, q: 'What practical prevention measure isolated incoming ships and sick households for forty days?', a: 'Quarantine', options: ['Quarantine', 'Inoculation', 'Cauterisation', 'Purging'], explanation: 'Early quarantine kept potentially infectious ships and households separated for forty days.' },
      { stage: 4, q: 'What escape option was mainly available only to rich landowners during plague outbreaks?', a: 'They fled into the countryside', options: ['They fled into the countryside', 'Buying penicillin from apothecaries', 'Hiring private sewer builders', 'Receiving smallpox vaccination'], explanation: 'Wealthy nobles fled crowded towns for country estates, while poor workers had to remain behind.' },
      { stage: 5, q: 'What proportion of Britain’s population was killed by the Black Death by 1350?', a: 'Between thirty and forty per cent', options: ['Between thirty and forty per cent', 'Roughly five per cent', 'Over ninety per cent', 'Around ten per cent'], explanation: 'The Black Death killed around 40% of Britain’s people—around 1.5 to 2 million lives.' },
      { stage: 5, q: 'How did massive population loss immediately affect surviving English farmworkers?', a: 'Peasants demanded double wages and better food', options: ['Peasants demanded double wages and better food', 'Wages collapsed to almost nothing', 'All peasants moved into monasteries', 'Serfdom grew twice as strict everywhere'], explanation: 'With crops unharvested and workers scarce, surviving labourers demanded double wages and better conditions.' },
      { stage: 5, q: 'Which 1351 royal law tried to freeze peasant pay at pre-plague levels?', a: 'The Statute of Labourers', options: ['The Statute of Labourers', 'The Statute of Cambridge', 'The Public Health Act', 'The National Insurance Act'], explanation: 'Parliament passed the 1351 Statute of Labourers to cap wages, fuelling bitter resentment.' },
      { stage: 5, q: 'Which 1381 English uprising was partly sparked by post-plague anger over frozen wages?', a: 'The Peasants’ Revolt', options: ['The Peasants’ Revolt', 'The Pilgrimage of Grace', 'The Glorious Revolution', 'The Chartist Rising'], explanation: 'Anger over the Statute of Labourers and poll taxes helped ignite the 1381 Peasants’ Revolt.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'B',
        question: 'How useful is Source B to a historian studying the consequences of the Black Death in England? Explain your answer using Source B and your contextual knowledge. [8 marks]',
        tier_l1: 'Source B is useful because Henry Knighton says lots of people died in Leicester and workers asked for double wages.',
        tier_l2: 'Source B is useful because it gives eyewitness figures of over 380 deaths in a single Leicester parish and shows sheep and cattle wandering untended because of massive labour shortages. From contextual knowledge, around 40% of England died and Parliament passed the 1351 Statute of Labourers to stop wage rises. Because Knighton was a canon at wealthy Leicester Abbey, his bitter tone calling workers "proud and stubborn" reflects landlords’ anger rather than peasants’ perspective, which is itself useful evidence of social tension.',
        tier_l4:
          '<p>Source B is extremely useful to a historian studying the social and economic consequences of the Black Death because it captures both devastating local mortality and the sudden shift in class power. Henry Knighton records over 380 deaths in a single Leicester parish alongside untended sheep and cattle wandering through unharvested corn. From contextual knowledge, this matches wider England, where thirty to forty per cent of the population—roughly 1.5 to 2 million people—died between 1348 and 1350. Crucially, Knighton documents how acute labour shortages empowered surviving peasants to refuse work "except for double wages," directly explaining why fearful landowners pushed Parliament to pass the <strong>1351 Statute of Labourers</strong> and why rising class anger eventually exploded in the <strong>1381 Peasants’ Revolt</strong>.</p><p>The provenance of Source B adds deep historical insight. Written by an Augustinian canon living at wealthy Leicester Abbey, Knighton was a contemporary eyewitness in the Midlands, making his local detail authentic. Even his obvious bias—dismissing surviving peasants as "proud and stubborn"—increases the source’s utility by exposing the genuine shock and hostility of medieval landlords watching feudal control crack. At its date, however, Source B has clear limits: it represents an elite monastic landowner’s viewpoint rather than the struggles of grieving peasant families, and this extract focuses on rural disruption rather than royal public health ordinances such as Edward III’s 1349 street-cleaning writ or the 1388 Statute of Cambridge.</p><p>Overall, Source B is highly useful for proving how demographic catastrophe transformed English wages and class relations after 1349.</p>',
      },
      q4: {
        question: 'Has religion been the main factor in the development of medicine in Britain since c1000? Explain your answer with reference to religion and other factors. [16 marks + 4 SPaG]',
        tier_l1: 'Religion was very important in medieval medicine because the Church ran hospitals and copied books, but it also stopped people questioning Galen. Later science like Pasteur and government like the NHS were more important.',
        tier_l2: 'Religion shaped medieval medicine deeply by funding over 1,100 hospitals and preserving ancient manuscripts, while Islamic faith encouraged Rhazes and Avicenna. However, the Christian Church slowed progress by backing Galen and restricting dissection. Other factors later overtook religion: Individuals like Vesalius, Jenner, and Lister broke old theories; Science and Technology brought microscopes and Pasteur’s 1861 Germ Theory; and Government funding created the 1875 Public Health Act and 1948 NHS. Overall, religion dominated medieval medicine, but Science and Government drove modern breakthroughs.',
        tier_l4:
          '<p>Religion was undoubtedly a dominant factor shaping British medicine during the Middle Ages (c1000–c1500), yet across the entire millennium since c1000 it was neither consistently progressive nor the single main driver of modern medical transformation. In the medieval era, religion acted as a powerful double-edged force. Positively, Christian teachings on charity inspired the founding of over 1,100 English hospitals such as St Bartholomew’s (1123) and St Leonard’s, while monastic scriptoria preserved ancient texts and wealthy abbeys engineered clean lead water conduits and flushing <em>rere-dorters</em>. Across the Islamic world, religious duty similarly encouraged Baghdad’s <em>bimaristan</em> hospitals and scholars like Rhazes, Avicenna, and Abulcasis. Negatively, however, Christian orthodoxy held British medicine back for centuries: because Galen’s belief in one Creator suited Church doctrine, universities taught his flawed animal-based anatomy unchallenged, restricted human dissection, and imprisoned critics like Roger Bacon. During the 1348 Black Death, religious fatalism drove flagellants and prayer processions rather than scientific investigation.</p><p>From the Renaissance onwards, <strong>Science and Technology</strong>—closely partnered with <strong>Role of the Individual</strong>—overtook religion as the engine of breakthrough. Gutenberg’s printing press enabled Andreas Vesalius (1543) to circulate accurate human dissections and William Harvey (1628) to prove blood circulation, shattering Galenic authority. In the nineteenth century, improved microscopes allowed Louis Pasteur to prove <strong>Germ Theory (1861)</strong> and Robert Koch to isolate the microbes causing anthrax, tuberculosis, and cholera. Science directly unlocked practical breakthroughs: Joseph Lister applied Pasteur’s work to carbolic antiseptic surgery (1865), Paul Ehrlich created Salvarsan 606 (1909), and twentieth-century genetics, X-rays, and CT/MRI scanners transformed diagnosis. Crucially, individuals like Edward Jenner (1796) and James Simpson (1847) still had to overcome conservative religious opposition—including clergy objecting to cowpox vaccination and childbirth chloroform.</p><p>Even scientific breakthroughs, however, depended upon <strong>Government</strong> and <strong>War</strong> to deliver national impact. Scientific proof alone did not clean industrial slums: it took the 1858 Great Stink, the 1867 Reform Act, and Parliament’s compulsory <strong>1875 Public Health Act</strong> to end <em>laissez-faire</em> and fund Joseph Bazalgette’s London sewers. Likewise, while Alexander Fleming discovered penicillin by chance in 1928, it was the urgency of the Second World War and massive US government funding that allowed Howard Florey and Ernst Chain’s team to mass-produce 2.3 million doses for D-Day. Similarly, wartime social solidarity paved the way for the 1942 Beveridge Report and Aneurin Bevan’s <strong>National Health Service (1948)</strong>, giving every British citizen free access to modern science.</p><p>In conclusion, religion was the defining factor in medieval Britain—preserving learning and charity while freezing theory—but it has not been the main factor since c1000. Instead, <strong>Science and Technology</strong> produced the decisive breakthroughs in understanding and curing disease, while <strong>Government</strong> (often spurred by War and reforming individuals) proved the essential factor that turned laboratory discoveries into nationwide health for the British people.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the most significant consequence of the Black Death (1348–1350) for Britain?',
      corners: [
        { label: 'Wages & Peasant Power', text: 'Severe labour shortages shattered serfdom, raised wages, and sparked the 1381 Peasants’ Revolt.' },
        { label: 'Catastrophic Mortality', text: 'Losing around 40% of the population emptied whole villages and left deep trauma across generations.' },
        { label: 'Early Quarantine & Laws', text: 'Fear of miasma prompted 40-day quarantine and the 1388 Statute of Cambridge anti-pollution law.' },
        { label: 'Medical Continuity', text: 'Despite millions dying, Galenic humours, astrology, and religious blame survived untouched.' },
      ],
    },
  },
];

module.exports = { KT1_LESSONS };
