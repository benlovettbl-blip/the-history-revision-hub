/**
 * Part 2 (KT2) Lesson Data (Lessons 5–8)
 * AQA GCSE (9–1) History Paper 2 Section A (8145/2A/A):
 * Britain: Health and the People, c1000 to the Present Day
 * Part Two: The Beginnings of Change, c1500–c1800
 */

const KT2_LESSONS = [
  // ==========================================================================
  // LESSON 5 (KT 2.1): Challenging Galen: Vesalius, Ambroise Paré & William Harvey
  // ==========================================================================
  {
    id: 'lesson_2_1',
    num: '05',
    ktNum: 2,
    prefix: 'KT 2.1',
    thematic_strand: 'Surgery & Anatomy',
    title: 'KT 2.1: Challenging Galen: Vesalius, Ambroise Paré & William Harvey’s Circulation of Blood',
    enquiry: 'Why did Renaissance breakthroughs transform medical knowledge faster than everyday medical cures?',
    datesBadge: 'c1500–1660',
    topicLabel: 'Part 2 (KT2): The Beginnings of Change, c1500–c1800',
    specification_anchor:
      '2.1 The impact of the Renaissance on Britain: Challenge to medical authority in anatomy, physiology, and surgery: Andreas Vesalius, Ambroise Paré, and William Harvey; Role of the printing press, Royal Society, and scientific method in spreading ideas.',
    learning_objective:
      'Explain how the printing press, Royal Society, scientific method, Andreas Vesalius, Ambroise Paré, and William Harvey challenged Galenic authority in anatomy, surgery, and physiology.',
    banner_image: '/images/aqa_health_people/l05_banner_vesalius_dissection.jpg',
    banner_caption:
      'Andreas Vesalius conducting a hands-on human dissection beside an open anatomical text (Public Domain).',
    bridges: ['Print & Royal Society', 'Vesalius’s Anatomy', 'Paré’s Surgery', 'Harvey’s Blood', 'Limits of Change'],
    stages: [
      {
        stage: 1,
        date: 'c1450–1660',
        title: 'Renaissance, Print & the Royal Society',
        vss_heading: 'Print, Method & Royal Society',
        tag: '🖨️ SCIENTIFIC METHOD',
        actor: 'Johannes Gutenberg, Artists & the Royal Society (1660)',
        trigger: 'Movable-type printing and experimental science weakening Church control over medical learning.',
        desc: 'Renaissance • printing press • Royal Society • scientific method • Nullius in verba • microscopes',
        connective: 'Allowed accurate anatomical drawings and experimental results to circulate cheaply across Europe and Britain.',
        question: 'How did the printing press and Royal Society encourage new medical ideas?',
        level_4:
          'The printing press spread accurate, cheap medical books and diagrams beyond Church control, while the Royal Society (1660) promoted the scientific method—testing claims through experiments and publishing Philosophical Transactions.',
        image: '/images/aqa_health_people/l05_b1_printing_press.jpg',
        image_alt: 'Renaissance printing workshop showing typesetters, inkers, and wooden screw printing presses producing illustrated books',
        caption:
          'A Renaissance printing house producing illustrated books rapidly and accurately—breaking monastic control over copying (Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'HOW COMMUNICATION SPARKED CHALLENGE',
          steps: [
            { label: 'Print Press', sub1: 'Cheap exact copies', sub2: 'Clear diagrams' },
            { label: 'Test Ideas', sub1: 'Scientific method', sub2: 'Challenge Galen' },
            { label: 'Royal Soc.', sub1: 'Founded 1660', sub2: 'Shared journals' },
          ],
        },
        vss_stat: '1440s Press • 1660 Royal Society',
        vss_html:
          'The <strong>printing press</strong>, <strong>scientific method</strong>, and <strong>Royal Society</strong> spread accurate ideas and experimental science.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> From around 1500, the European <strong>Renaissance</strong> ("rebirth") encouraged scholars to question ancient authority rather than copy it blindly. Johannes Gutenberg’s <strong>printing press</strong> transformed communication. Instead of monks copying manuscripts slowly by hand with errors, printers reproduced thousands of cheap, identical books filled with sharp anatomical woodcuts—completely outside Church control.',
          '<span class="para-ref">[1.2]</span> Alongside printing came the <strong>scientific method</strong>: observing nature directly, running repeatable experiments, and testing theories against evidence. In London, King Charles II granted a royal charter to the <strong>Royal Society</strong> in 1660 under the motto <em>Nullius in verba</em> ("take nobody’s word for it"). Its journal, <em>Philosophical Transactions</em>, shared microscope discoveries like Robert Hooke’s <em>Micrographia</em> across Britain.',
        ],
      },
      {
        stage: 2,
        date: '1543',
        title: 'Andreas Vesalius & the Anatomical Revolution',
        vss_heading: 'Vesalius: Human Anatomy (1543)',
        tag: '🦴 ANATOMY REBUILT',
        actor: 'Andreas Vesalius (1514–1564)',
        trigger: 'Hands-on human dissections in Padua exposing over 300 errors in Galen’s animal-based books.',
        desc: 'Andreas Vesalius • anatomy • human dissection • Fabric of the Human Body (1543) • 300 errors in Galen',
        connective: 'Proved doctors had to inspect real human bodies with their own eyes instead of trusting ancient textbooks.',
        question: 'How did Andreas Vesalius challenge Galen’s ideas about human anatomy?',
        level_4:
          'Andreas Vesalius dissected executed criminals himself at Padua and published On the Fabric of the Human Body (1543), proving Galen wrong on the jawbone, breastbone, and heart septum.',
        image: '/images/aqa_health_people/l05_b2_vesalius_muscle_man.jpg',
        image_alt: '1543 woodcut anatomical plate from Andreas Vesalius De Humani Corporis Fabrica showing a standing human figure displaying dissected muscles',
        caption:
          'Detailed muscle-man woodcut from Andreas Vesalius’s On the Fabric of the Human Body (1543), drawn directly from human dissection (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'photo',
        vss_stat: '1543 • 300+ Galenic Errors Exposed',
        vss_html:
          '<strong>Andreas Vesalius</strong> challenged medical authority via human dissection, publishing <em>The Fabric of the Human Body</em> (1543).',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> The first dramatic blow against Galenic authority came in <strong>anatomy</strong>. At the University of Padua in Italy, young Belgian professor <strong>Andreas Vesalius</strong> climbed down from the lecturer’s throne to dissect executed criminals with his own hands. Unlike medieval professors, Vesalius trusted his eyes above Galen’s pages and hired talented Renaissance artists to sketch every bone, tendon, and organ accurately.',
          '<span class="para-ref">[2.2]</span> In 1543 Vesalius published <em>On the Fabric of the Human Body</em> (<em>De Humani Corporis Fabrica</em>). His printed diagrams exposed over three hundred mistakes Galen had made by dissecting pigs and apes. Vesalius proved the human jawbone was one bone (not two), the breastbone had three parts (not seven), and the heart’s dividing wall contained no invisible holes. Copied in England by Thomas Geminus, his book reshaped anatomical teaching.',
        ],
      },
      {
        stage: 3,
        date: '1536–1575',
        title: 'Ambroise Paré & Battlefield Surgery',
        vss_heading: 'Ambroise Paré’s Battlefield Surgery',
        tag: '⚔️ SURGICAL BREAKTHROUGH',
        actor: 'Ambroise Paré (1510–1590)',
        trigger: 'Chance shortage of boiling oil at the 1536 Siege of Turin inspiring gentle wound care and silk ligatures.',
        desc: 'Ambroise Paré • surgery • chance • soothing ointment • silk ligatures • prosthetic limbs • Works on Surgery',
        connective: 'Replaced agonising boiling oil and red-hot irons with silk threads and gentle ointments, though dirty hands still risked infection.',
        question: 'How did war and chance help Ambroise Paré transform surgery?',
        level_4:
          'During war in 1536, Ambroise Paré ran out of boiling oil by chance and used a soothing ointment of egg yolk, rose oil, and turpentine that healed soldiers far better, later replacing cautery with silk ligatures.',
        image: '/images/aqa_health_people/l05_b3_ambroise_pare.jpg',
        image_alt: 'Sixteenth-century engraved portrait of French Renaissance surgeon Ambroise Pare framed with Latin motto Labor Improbus Omnia Vincit',
        caption:
          'Engraved portrait of French army surgeon Ambroise Paré aged 45, whose battlefield discoveries transformed Renaissance surgery (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'WAR + CHANCE IN PARÉ’S SURGERY',
          steps: [
            { label: '1536 War', sub1: 'Boiling oil ran out', sub2: 'Chance shortage' },
            { label: 'Ointment', sub1: 'Egg yolk & rose oil', sub2: 'Wounds healed fast' },
            { label: 'Ligatures', sub1: 'Silk tied arteries', sub2: 'Ended hot cautery' },
          ],
        },
        vss_stat: '1536 Turin • Ointment & Silk Ligatures',
        vss_html:
          'By war and chance, <strong>Ambroise Paré</strong> replaced boiling oil with soothing ointment and used silk ligatures instead of red-hot irons.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> While Vesalius rebuilt anatomy, French army surgeon <strong>Ambroise Paré</strong> transformed practical <strong>surgery</strong> through war and chance. Surgeons traditionally poured boiling elderberry oil into gunshot wounds to burn out supposed poison. During the 1536 siege of Turin, Paré ran out of boiling oil and improvised a soothing ointment of egg yolks, oil of roses, and turpentine. Expecting disaster, he found those soldiers rested calmly without swollen wounds the next morning.',
          '<span class="para-ref">[3.2]</span> Paré swore never to burn gunshot victims again. He also replaced agonising red-hot cauterisation after amputations by tying off bleeding blood vessels with <strong>silk ligatures</strong>, and designed mechanical prosthetic limbs for wounded veterans. Translated into English, Paré’s <em>Works on Surgery</em> (1575) spread across Britain—though ligatures were slow on battlefields and unwashed silk threads could still carry deadly germs into wounds.',
        ],
      },
      {
        stage: 4,
        date: '1628',
        title: 'William Harvey & Blood Circulation',
        vss_heading: 'William Harvey: Blood Circulation',
        tag: '❤️ PHYSIOLOGY PROVEN',
        actor: 'William Harvey (1578–1657)',
        trigger: 'Careful measurements and experiments on hearts and veins proving blood circulates in one closed loop.',
        desc: 'William Harvey • physiology • De Motu Cordis (1628) • heart as a pump • valves in veins • disproved Galen',
        connective: 'Shattered Galen’s theory of how the living body worked, proving blood was pumped endlessly rather than burnt up.',
        question: 'How did William Harvey prove that blood circulates around the body?',
        level_4:
          'William Harvey studied Padua’s vein valves, dissected cold-blooded animals, calculated how much blood the heart pumped, and proved in De Motu Cordis (1628) that the heart pumps one continuous supply of blood in a closed loop.',
        image: '/images/aqa_health_people/l05_b4_harvey_circulation.jpg',
        image_alt: 'Historical oil painting showing Dr William Harvey demonstrating the circulation of blood on a deer heart to King Charles I',
        caption:
          'Dr William Harvey demonstrating his physiological heart experiments to his royal patron King Charles I (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1628 • One-Way Heart Pump Proven',
        vss_html:
          '<strong>William Harvey</strong> proved in 1628 that the heart pumps one continuous supply of blood around the body, smashing Galen’s <strong>physiology</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> English physician <strong>William Harvey</strong> completed the attack on Galenic <strong>physiology</strong>—the study of how living organs work. Harvey trained at Padua under Girolamo Fabricius, who spotted tiny valves inside veins. Returning to London, he served as royal doctor to the Stuart kings. Galen had claimed the liver constantly made fresh blood that the body burned up like fuel.',
          '<span class="para-ref">[4.2]</span> Harvey tested Galen using the scientific method. Inspired by mechanical water pumps, he observed slow-beating hearts in cold-blooded lizards and pushed thin rods down human veins to prove valves let blood flow only towards the heart. Measuring the heart’s output proved the liver could never make that much blood. In 1628 Harvey published <em>De Motu Cordis</em>, proving the heart pumped one fixed blood supply continuously around a closed circuit.',
        ],
      },
      {
        stage: 5,
        date: '1543–1700',
        title: 'Limits of Renaissance Change on Everyday Care',
        vss_heading: 'Limits of Renaissance Breakthroughs',
        tag: '⚖️ SHORT-TERM LIMITS',
        actor: 'Conservative Physicians, Patients & Marcello Malpighi',
        trigger: 'Stubborn loyalty to humoral medicine and weak microscopes preventing immediate everyday cures.',
        desc: 'slow acceptance • lost patients • bloodletting continued • Malpighi capillaries (1661) • groundwork for change',
        connective: 'Meant ordinary sick Britons felt little immediate benefit in the 1600s, even though science had broken Galen’s monopoly forever.',
        question: 'Why did Vesalius, Paré, and Harvey have limited immediate impact on cures?',
        level_4:
          'Conservative physicians mocked Harvey and patients left him, doctors still lacked germ theory or anaesthetics and kept prescribing bloodletting, and capillaries remained unseen until Malpighi’s microscope in 1661.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Short-Term vs Long-Term Impact',
          title: 'Why Renaissance Discoveries Changed Textbooks Faster Than Sickrooms',
          default_index: 0,
          caption: 'Compare the immediate limits of 1543–1660 with the long-term revolution these pioneers unlocked.',
          steps: [
            {
              tab_label: '1. Conservative Doctors',
              date: 'Opposition',
              badge: 'Tradition',
              color: '#b91c1c',
              title: 'Older Physicians Defended Galen Fiercely',
              prose:
                'Many doctors called Harvey "crack-brained" and his private practice shrank because patients feared a physician who rejected ancient remedies; medical schools took fifty years to teach circulation.',
            },
            {
              tab_label: '2. Missing Tools',
              date: 'No Microscopes',
              badge: 'Technology',
              color: '#b45309',
              title: 'Harvey Could Not Yet See Capillaries',
              prose:
                'Harvey predicted tiny links joined arteries and veins, yet lenses were too weak to prove it until Italian scientist Marcello Malpighi spotted capillaries in 1661.',
            },
            {
              tab_label: '3. Everyday Treatment',
              date: 'Continuity',
              badge: 'Long-Term Foundation',
              color: '#047857',
              title: 'Still No Cure for Infection — Yet Galen Was Broken',
              prose:
                'Knowing blood circulated did not stop infection or explain germs, so bloodletting continued. Yet breaking blind trust in Galen made every future breakthrough possible.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          kicker: 'RENAISSANCE IMPACT: THEORY VS CURE',
          leftTitle: 'HUGE BREAKTHROUGH',
          leftPoints: ['Galen proved wrong', 'Human dissection norm', 'Scientific method born'],
          rightTitle: 'IMMEDIATE LIMITS',
          rightPoints: ['Bloodletting continued', 'Still no germ theory', 'Slow acceptance by doctors'],
        },
        vss_stat: 'Theory Transformed • Cures Lagged Behind',
        vss_html:
          'Conservative doctors resisted change and bloodletting continued, yet breaking Galen laid the foundation for modern medical science.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Despite these brilliant discoveries, ordinary sick Britons saw surprisingly little immediate improvement in everyday treatment. Conservative doctors attacked Harvey as "crack-brained," and frightened patients stopped hiring him. Even after Harvey’s death, universities took decades to drop Galenic textbooks. Because microscopes were still too weak, Harvey could not even prove how arteries joined veins until Italian scientist Marcello Malpighi spotted tiny <strong>capillaries</strong> in 1661.',
          '<span class="para-ref">[5.2]</span> Above all, better anatomy and blood circulation did not explain what caused infectious diseases. Doctors still blamed unbalanced humours and bad air, so bloodletting and purging remained routine—indeed, royal physicians bled dying King Charles II in 1685. Yet in the long term, Vesalius, Paré, and Harvey changed history forever: they shattered blind obedience to ancient books and proved observation and experiment were the keys to progress.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Title Page Frontispiece of Vesalius’s De Humani Corporis Fabrica (1543)',
        type: 'image',
        image: '/images/aqa_health_people/l05_s1_vesalius_fabrica_frontispiece.jpg',
        image_alt: '1543 woodcut frontispiece showing Andreas Vesalius standing beside a dissected human corpse surrounded by crowds of watching scholars inside an anatomical theatre',
        caption:
          'Frontispiece of Andreas Vesalius’s De Humani Corporis Fabrica (Basel, 1543), placing Vesalius himself at the dissecting table surrounded by eager students (Public Domain).',
        provenance: 'Woodcut title page printed in Basel, 1543, for Andreas Vesalius’s On the Fabric of the Human Body.',
        question_badge: 'AQA Visual Utility',
        question: 'How useful is Source A to a historian studying how Renaissance anatomy broke away from medieval teaching?',
        model_answer:
          'Source A is highly useful because it deliberately shows Vesalius cutting the human body with his own hands while crowds of students lean in closely, visually contrasting Renaissance direct observation with medieval professors who sat aloof reading Galen.',
        context:
          'Vesalius carefully supervised the artists who carved this frontispiece to advertise his bold break from centuries of hands-off university lecturing.',
        discussion_prompt:
          'Why did Vesalius include a dog and a monkey near the bottom corners of Source A while dissecting a human body at the centre?',
      },
      {
        letter: 'B',
        title: 'Ambroise Paré’s Mechanical Iron Arm & Leather Writing Hand (1575)',
        type: 'image',
        image: '/images/aqa_health_people/l05_s2_pare_prosthetic_hand.jpg',
        image_alt: 'Sixteenth-century French woodcut plates from Ambroise Pare Works showing a spring-loaded mechanical iron arm and a leather prosthetic hand holding a quill pen',
        caption:
          'Ambroise Paré’s published designs for a spring-driven iron arm and leather prosthetic hand holding a quill pen (Les Oeuvres, 1575; Wellcome Collection, CC BY 4.0).',
        provenance: 'Illustrated surgical treatise Les Oeuvres by Ambroise Paré, Paris, 1575 (translated into English in 1634).',
        question_badge: 'Surgical Innovation',
        question: 'What does Source B reveal about the range and ingenuity of Ambroise Paré’s surgical work?',
        model_answer:
          'Source B shows Paré going far beyond emergency amputation to engineer spring-loaded artificial arms and writing hands for wounded soldiers, proving Renaissance battlefield surgery inspired remarkable practical ingenuity.',
        context:
          'Working alongside locksmiths and armourers, Paré designed mechanical limbs that could bend elbows and hold weapons or pens for injured veterans.',
        discussion_prompt:
          'How did gunpowder warfare in the 1500s force surgeons like Paré to invent solutions medieval barber-surgeons had never needed?',
      },
      {
        letter: 'C',
        title: 'William Harvey’s Forearm Vein Ligature & Valve Experiment (1628)',
        type: 'image',
        image: '/images/aqa_health_people/l05_s3_harvey_valves_diagram.jpg',
        image_alt: '1628 engraved anatomical plate from William Harvey De Motu Cordis showing four diagrams of a tied human forearm with swollen veins and fingertip pressure testing valve flow',
        caption:
          'Engraved plate from William Harvey’s De Motu Cordis (1628) demonstrating step-by-step how anyone can prove vein valves allow one-way blood flow (Public Domain).',
        provenance: 'Copperplate engraving published in William Harvey, Exercitatio Anatomica de Motu Cordis et Sanguinis in Animalibus, Frankfurt, 1628.',
        question_badge: 'Scientific Method',
        question: 'How does Source C demonstrate William Harvey’s use of the scientific method?',
        model_answer:
          'Source C illustrates a simple, repeatable four-step experiment pressing a finger along a tied forearm vein so any reader could see blood stopped by one-way valves and verify circulation directly for themselves.',
        context:
          'Because Harvey’s experiment worked on any living human arm without special equipment, critics found it harder and harder to deny his evidence.',
        discussion_prompt:
          'Why was publishing a clear diagram like Source C inside a printed book so much more persuasive than writing a long speech?',
      },
      {
        letter: 'D',
        title: 'Microscopic Engraving of a Flea from Robert Hooke’s Micrographia (1665)',
        type: 'image',
        image: '/images/aqa_health_people/l05_s4_hooke_micrographia_flea.jpg',
        image_alt: '1665 unfolded copperplate engraving from Robert Hooke Micrographia showing a magnified flea in extraordinary microscopic detail',
        caption:
          'Robert Hooke’s stunning magnified engraving of a flea from Micrographia (1665), backed by the Royal Society (Wellcome Collection, CC BY 4.0).',
        provenance: 'Copperplate engraving published by the Royal Society in Robert Hooke, Micrographia, London, 1665.',
        question_badge: 'Science & Technology',
        question: 'What does Source D suggest about how technology and the Royal Society changed seventeenth-century science?',
        model_answer:
          'Source D reveals how compound microscopes and Royal Society printing allowed British scientists to reveal invisible tiny structures for the first time, laying the technological groundwork for later microbiology.',
        context:
          'Samuel Pepys stayed up until two in the morning reading Hooke’s Micrographia, calling it the most ingenious book he had ever read—though nobody yet knew fleas carried plague bacteria.',
        discussion_prompt:
          'Why is it ironic that Robert Hooke published this giant picture of a flea in 1665—the exact year of the Great Plague of London?',
      },
      {
        letter: 'E',
        title: 'Ambroise Paré Recalls Running Out of Boiling Oil at Turin (1536)',
        type: 'text',
        quote:
          'At last my oil ran short, and I was forced instead to apply a digestive made of the yolks of eggs, oil of roses, and turpentine. That night I could not sleep easily, fearing I would find the wounded men dead from poison. Yet rising very early to visit them, beyond my hope I found those treated with my ointment felt little pain and had neither inflammation nor swelling.',
        provenance: 'Adapted from Ambroise Paré’s autobiographical surgical account, Apologie and Treatise, recalling the Siege of Turin (1536), published 1585.',
        question_badge: 'Role of Chance',
        question: 'What does Source E reveal about the roles of chance and observation in Renaissance medical progress?',
        model_answer:
          'Source E shows that chance forced Paré to abandon boiling oil when supplies ran out, yet it was his careful bedside observation the next morning—and courage to reject standard medical textbooks—that turned luck into lasting surgical progress.',
        context:
          'Paré’s honest account shows how deeply terrified Renaissance surgeons initially felt when departing from accepted medical rules.',
        discussion_prompt:
          'Would chance alone have changed Renaissance surgery without Paré’s personal observation and the printing press?',
      },
    ],
    vocab: [
      { term: 'Renaissance', definition: 'The European cultural "rebirth" from c1500 that encouraged questioning ancient authorities through observation and experiment.' },
      { term: 'Printing press', definition: 'Gutenberg’s movable-type invention that reproduced accurate, affordable medical books and diagrams rapidly across Europe.' },
      { term: 'Royal Society', definition: 'British scientific society founded in London in 1660 (motto: Nullius in verba) to promote experiments and share discoveries.' },
      { term: 'Scientific method', definition: 'Investigating nature through direct observation, repeatable experiments, and measurement rather than blind trust in old books.' },
      { term: 'Andreas Vesalius', definition: 'Renaissance anatomist whose 1543 human-dissection book On the Fabric of the Human Body exposed over 300 Galenic errors.' },
      { term: 'Ambroise Paré', definition: 'French army surgeon who replaced boiling oil with soothing ointment (1536), used silk ligatures instead of cautery, and designed prosthetics.' },
      { term: 'William Harvey', definition: 'English physician who published De Motu Cordis (1628), proving the heart pumps one continuous supply of blood around the body.' },
      { term: 'Ligatures', definition: 'Silk threads tied tightly around severed arteries and veins to stop bleeding instead of burning wounds with hot irons.' },
    ],
    vocab_cloze_text:
      'During the [Renaissance], the [Printing press] and London’s [Royal Society] championed the [Scientific method] over blind obedience to Galen. [Andreas Vesalius] rebuilt human anatomy in 1543, [Ambroise Paré] replaced red-hot irons with silk [Ligatures], and [William Harvey] proved in 1628 that the heart pumps blood in one continuous circuit.',
    quiz: [
      { stage: 1, q: 'How did Johannes Gutenberg’s printing press transform medical communication?', a: 'It reproduced cheap, identical books with accurate diagrams', options: ['It reproduced cheap, identical books with accurate diagrams', 'It gave monasteries total control over books', 'It translated every book into Latin only', 'It banned anatomical woodcuts completely'], explanation: 'Printing spread accurate diagrams cheaply across Europe outside Church scriptoria.' },
      { stage: 1, q: 'In which year did King Charles II grant a royal charter to the Royal Society in London?', a: '1660', options: ['1660', '1543', '1628', '1796'], explanation: 'The Royal Society received its charter in 1660 to champion experimental science.' },
      { stage: 1, q: 'What did the Royal Society’s Latin motto Nullius in verba mean?', a: 'Take nobody’s word for it', options: ['Take nobody’s word for it', 'Always obey Galen first', 'Pray before every operation', 'Clean water cures all'], explanation: 'Nullius in verba urged scientists to test claims through direct experiments rather than authority.' },
      { stage: 1, q: 'What was the name of the Royal Society’s journal that shared new scientific experiments?', a: 'Philosophical Transactions', options: ['Philosophical Transactions', 'The Lancet', 'Canon of Medicine', 'Practica'], explanation: 'Philosophical Transactions circulated experimental results and microscope discoveries across Europe.' },
      { stage: 2, q: 'At which Italian university did Andreas Vesalius conduct hands-on human dissections?', a: 'The University of Padua', options: ['The University of Padua', 'Oxford University', 'Glasgow Infirmary', 'Paris University'], explanation: 'At Padua, Vesalius climbed down from the lectern to dissect executed criminals himself.' },
      { stage: 2, q: 'In what year did Andreas Vesalius publish On the Fabric of the Human Body?', a: '1543', options: ['1543', '1628', '1536', '1665'], explanation: 'Vesalius published De Humani Corporis Fabrica in 1543, transforming anatomical study.' },
      { stage: 2, q: 'Roughly how many mistakes in Galen’s animal-based anatomy did Vesalius expose?', a: 'Over three hundred mistakes', options: ['Over three hundred mistakes', 'Only two minor errors', 'Exactly twelve errors', 'Zero errors at all'], explanation: 'Vesalius exposed over 300 errors caused by Galen dissecting pigs and apes instead of humans.' },
      { stage: 2, q: 'Which bone did Vesalius prove consisted of one single bone in humans rather than two?', a: 'The human jawbone', options: ['The human jawbone', 'The collarbone', 'The kneecap', 'The thigh bone'], explanation: 'Vesalius showed the human jawbone was one bone and the breastbone had three parts, not seven.' },
      { stage: 3, q: 'What chance event happened to French army surgeon Ambroise Paré at Turin in 1536?', a: 'He ran out of boiling elderberry oil', options: ['He ran out of boiling elderberry oil', 'He discovered a mould on a dish', 'He met William Harvey in London', 'He found chloroform in a cellar'], explanation: 'Running out of boiling oil forced Paré to improvise a soothing ointment for gunshot wounds.' },
      { stage: 3, q: 'What ingredients did Ambroise Paré mix into his soothing battlefield ointment?', a: 'Egg yolks, oil of roses, and turpentine', options: ['Egg yolks, oil of roses, and turpentine', 'Carbolic acid and boiled water', 'Honey, garlic, and willow bark', 'Opium, hemlock, and vinegar'], explanation: 'Paré’s ointment of egg yolks, rose oil, and turpentine healed soldiers far more gently than boiling oil.' },
      { stage: 3, q: 'What did Ambroise Paré use to tie off bleeding blood vessels instead of red-hot irons?', a: 'Silk ligatures', options: ['Silk ligatures', 'Carbolic bandages', 'Iron clamps', 'Chloroform sponges'], explanation: 'Paré replaced agonising cauterisation with silk ligatures tied around severed blood vessels.' },
      { stage: 3, q: 'What was one major danger with Ambroise Paré’s silk ligatures in the 1500s?', a: 'Unwashed silk threads could carry deadly germs into wounds', options: ['Unwashed silk threads could carry deadly germs into wounds', 'Silk melted instantly in cold air', 'Silk stopped the heart pumping', 'Soldiers refused all pain relief'], explanation: 'Without germ theory, dirty hands and unsterilised silk threads could still cause fatal wound infections.' },
      { stage: 4, q: 'What had ancient Roman physician Galen wrongly claimed about how blood worked?', a: 'The liver constantly made new blood that was burned up', options: ['The liver constantly made new blood that was burned up', 'The lungs pumped blood in a circle', 'White blood cells killed germs', 'Blood stayed frozen inside bones'], explanation: 'Galen taught that the liver continuously produced fresh blood consumed as bodily fuel.' },
      { stage: 4, q: 'In what year did William Harvey publish De Motu Cordis proving blood circulation?', a: '1628', options: ['1628', '1543', '1665', '1796'], explanation: 'Harvey published De Motu Cordis in 1628, proving the heart pumped one fixed blood supply.' },
      { stage: 4, q: 'What tiny structures inside veins proved blood could flow only one way towards the heart?', a: 'Valves inside veins', options: ['Valves inside veins', 'Microscopic bacteria', 'Muscular rings', 'Bone marrow tubes'], explanation: 'Pushing thin rods down veins proved valves let blood travel strictly one way towards the heart.' },
      { stage: 4, q: 'Which mechanical Renaissance device inspired William Harvey’s understanding of the heart?', a: 'Mechanical water pumps', options: ['Mechanical water pumps', 'Steam locomotives', 'Printing presses', 'Electric batteries'], explanation: 'Watching mechanical fire-fighting water pumps helped Harvey realise the heart acted as a one-way pump.' },
      { stage: 5, q: 'How did many conservative doctors initially react to William Harvey’s 1628 discovery?', a: 'They attacked him as crack-brained and patients stopped hiring him', options: ['They attacked him as crack-brained and patients stopped hiring him', 'They banned bloodletting overnight', 'They immediately built aseptic wards', 'They made him Prime Minister'], explanation: 'Traditional doctors ridiculed Harvey and fearful patients left him; schools took decades to accept circulation.' },
      { stage: 5, q: 'Which Italian scientist finally used a microscope in 1661 to spot the capillaries Harvey predicted?', a: 'Marcello Malpighi', options: ['Marcello Malpighi', 'Andreas Vesalius', 'Ambroise Paré', 'Louis Pasteur'], explanation: 'Weak lenses stopped Harvey seeing capillaries until Marcello Malpighi observed them in 1661.' },
      { stage: 5, q: 'Why did everyday treatments like bloodletting continue even after Harvey proved circulation?', a: 'Doctors still did not know what caused infectious diseases', options: ['Doctors still did not know what caused infectious diseases', 'Harvey secretly promoted bloodletting', 'Printing presses broke down in 1650', 'Parliament banned new medicines'], explanation: 'Understanding blood circulation did not explain germs or infection, so humoral treatments persisted.' },
      { stage: 5, q: 'Why were Vesalius, Paré, and Harvey still a vital turning point in the long term?', a: 'They shattered blind obedience to Galen through experiment', options: ['They shattered blind obedience to Galen through experiment', 'They wiped out the Great Plague', 'They discovered antibiotics in 1660', 'They created the National Health Service'], explanation: 'Breaking uncritical loyalty to ancient textbooks opened the door to scientific medicine.' },
    ],
    exam_practice: {
      q2: {
        question: 'Explain the significance of William Harvey’s work in the development of medicine in Britain. [8 marks]',
        tier_l1: 'William Harvey discovered that the heart pumps blood around the body in 1628. This proved Galen was wrong about the liver making blood.',
        tier_l2: 'In the short term, William Harvey’s 1628 book De Motu Cordis shattered Galen’s 1,400-year-old physiology by proving the heart pumped one fixed blood supply through one-way vein valves, though conservative doctors mocked him and everyday bloodletting continued. In the long term, Harvey’s experimental scientific method became the model for British medicine and later made life-saving blood transfusions and heart surgery possible.',
        tier_l4:
          '<p>William Harvey’s work was hugely significant in British medicine, even though its immediate impact on everyday patient survival was limited compared with its revolutionary long-term legacy. In the short term, Harvey delivered the decisive blow against ancient <strong>Galenic physiology</strong>. By dissecting cold-blooded animals, measuring blood volume pumped by the heart, and demonstrating one-way valves inside forearm veins in <em>De Motu Cordis</em> (1628), he proved the heart operated as a mechanical pump circulating one continuous blood supply. This directly disproved Galen’s fourteen-century claim that the liver constantly manufactured fresh blood. Crucially, however, Harvey’s immediate clinical impact remained restricted: conservative physicians ridiculed him as "crack-brained," his private practice shrank, microscopes were too weak to reveal capillaries until Marcello Malpighi saw them in 1661, and doctors kept prescribing bloodletting because they still lacked Germ Theory.</p><p>Across later centuries, Harvey’s significance grew enormously in two major ways. First, his rigorous <strong>scientific method</strong>—testing claims through measurement, repeatable forearm experiments, and mathematical calculation rather than quoting ancient authority—inspired the <strong>Royal Society (1660)</strong> and eighteenth-century scientific surgeons like John Hunter. Second, understanding blood circulation laid the indispensable foundation for modern surgery and emergency care. Without knowing how arteries, veins, and a closed circulatory system functioned, Karl Landsteiner’s blood groups (1901), Oswald Robertson’s WWI stored blood banks (1917), and Christiaan Barnard’s heart transplants (1967) would have been impossible. Thus Harvey’s significance shifted from a controversial theoretical challenge in 1628 into a cornerstone of modern medicine.</p>',
      },
      q3: {
        question: 'Explain two ways in which Renaissance surgery under Ambroise Paré and medieval surgery were different. [8 marks]',
        tier_l1: 'Ambroise Paré used gentle ointment and silk thread instead of boiling oil and hot irons, which medieval barber-surgeons used.',
        tier_l2: 'Firstly, wound care differed sharply: medieval barber-surgeons routinely poured boiling oil into wounds and pressed red-hot irons onto flesh in cauterisation, whereas Ambroise Paré used a soothing ointment of egg yolks, rose oil, and turpentine (1536) and tied bleeding arteries with silk ligatures. Secondly, communication and innovation differed: medieval surgery passed down slowly through local apprenticeships and hand-copied books, whereas Paré printed his illustrated Works on Surgery (1575) with designs for mechanical prosthetics that spread rapidly across Europe and Britain.',
        tier_l4:
          '<p>One major difference between medieval surgery and Renaissance surgery under <strong>Ambroise Paré</strong> lay in their methods for controlling wound pain and bleeding. In the Middle Ages, apprentice-trained barber-surgeons had few ways to stop arterial haemorrhage after amputations other than pressing red-hot irons onto torn flesh in agonising <strong>cauterisation</strong>, and later poured boiling elderberry oil into gunshot wounds to burn out supposed poison—causing terrible shock and tissue damage. By contrast, when Paré ran out of boiling oil by chance at the 1536 Siege of Turin, he improvised a soothing ointment of egg yolks, rose oil, and turpentine and observed that his patients healed calmly without swelling. He went further by tying severed blood vessels with <strong>silk ligatures</strong> rather than burning stumps, although in the broader context of the 1500s unwashed silk threads could still introduce fatal infection before Germ Theory.</p><p>A second significant difference lay in <strong>prosthetic rehabilitation and printed communication</strong>. Medieval surgeons such as John of Arderne achieved isolated breakthroughs in hand-copied manuscripts like <em>Practica</em> (1376), which reached only small numbers of readers. In the Renaissance context of gunpowder warfare and Gutenberg’s <strong>printing press</strong>, Paré collaborated with armourers to engineer spring-loaded artificial arms and leather writing hands for mutilated veterans and published his illustrated <em>Works on Surgery</em> (1575). Printed translations carried Paré’s techniques rapidly to English surgeons, spreading practical experimentation far faster than medieval apprenticeships ever allowed.</p>',
      },
    },
    four_corners: {
      prompt: 'Which Renaissance pioneer made the biggest contribution to breaking ancient Galenic authority?',
      corners: [
        { label: 'Andreas Vesalius', text: 'Proved over 300 errors in Galen’s anatomy through real human dissections and stunning 1543 woodcuts.' },
        { label: 'Ambroise Paré', text: 'Actually reduced patient agony on the battlefield with soothing ointment, silk ligatures, and prosthetics.' },
        { label: 'William Harvey', text: 'Used repeatable experiments and calculation in 1628 to prove the heart pumps blood in a closed loop.' },
        { label: 'The Printing Press & Royal Society', text: 'Without printed diagrams and scientific journals, none of these individuals’ ideas could spread widely.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 6 (KT 2.2): Great Plague of 1665, Quackery & Voluntary Hospitals (Thomas Coram)
  // ==========================================================================
  {
    id: 'lesson_2_2',
    num: '06',
    ktNum: 2,
    prefix: 'KT 2.2',
    thematic_strand: 'Disease & Infection',
    title: 'KT 2.2: Dealing with Disease: Great Plague of 1665, Quackery & Voluntary Hospitals (Thomas Coram)',
    enquiry: 'How much had everyday medical treatments and hospitals really changed between 1348 and the 1750s?',
    datesBadge: 'c1500–1760',
    topicLabel: 'Part 2 (KT2): The Beginnings of Change, c1500–c1800',
    specification_anchor:
      '2.2 Dealing with disease & hospitals: Traditional and new methods of treatments; quackery and patent medicines; The Great Plague of London (1665): beliefs about causes, plague doctors, and Lord Mayor’s orders; Founding of voluntary hospitals (e.g. Guy’s, Foundling Hospital).',
    learning_objective:
      'Compare traditional and new treatments, quackery, and the Great Plague of London (1665) with the 1348 Black Death, and explain how 18th-century voluntary hospitals such as Guy’s and Thomas Coram’s Foundling Hospital changed care.',
    banner_image: '/images/aqa_health_people/l06_banner_great_plague_1665.jpg',
    banner_caption:
      'Historical engraving of London streets during the Great Plague of 1665, showing stricken citizens and panic (Wellcome Collection, CC BY 4.0).',
    bridges: ['New Plants & Sydenham', 'Quackery & Patents', '1665 Great Plague', 'Lord Mayor’s Orders', 'Voluntary Hospitals'],
    stages: [
      {
        stage: 1,
        date: '1500–1750',
        title: 'Traditional vs New Treatments & Sydenham',
        vss_heading: 'New Remedies & Thomas Sydenham',
        tag: '🌿 OLD VS NEW CURES',
        actor: 'Thomas Sydenham ("The English Hippocrates") & Explorers',
        trigger: 'Global voyages bringing New World plants alongside bedside observation challenging humoral theory.',
        desc: 'traditional and new methods • cinchona bark • tobacco • Thomas Sydenham • bedside observation • cool therapy',
        connective: 'Added genuine imported cures like quinine bark to British pharmacies even while humours remained widespread.',
        question: 'How did new remedies and Thomas Sydenham begin to change treatment in the 1600s?',
        level_4:
          'While bloodletting continued, global trade brought new remedies like Peruvian cinchona bark for malaria, and Thomas Sydenham championed bedside observation, iron for anaemia, and cool therapy instead of heavy bleeding.',
        image: '/images/aqa_health_people/l06_b1_cinchona_bark.jpg',
        image_alt: 'Archival specimen photograph of Peruvian cinchona bark used to treat malaria fevers',
        caption:
          'Peruvian cinchona bark imported from South America in the 1600s—containing natural quinine that genuinely cured malaria fevers (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'pact',
          leftTitle: 'TRADITIONAL METHODS',
          leftSub1: 'Bleeding & purging kept',
          leftSub2: 'Herbal household books',
          rightTitle: 'NEW 1600s METHODS',
          rightSub1: 'Cinchona bark (malaria)',
          rightSub2: 'Sydenham’s observation',
          bottomBadge: 'SYDENHAM CLASSIFIED SEPARATE DISEASES INSTEAD OF BLAMING HUMOURS',
        },
        vss_stat: 'Cinchona Bark • "English Hippocrates"',
        vss_html:
          '<strong>Traditional and new methods</strong> mixed: bleeding continued, while cinchona bark and Thomas Sydenham’s bedside care improved treatment.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Between 1500 and 1750, British sickrooms blended <strong>traditional and new methods</strong> of treatment. Ordinary families still relied on bleeding, purging, and printed English herbals like Nicholas Culpeper’s <em>Complete Herbal</em> (1653). Yet overseas exploration brought dramatic new substances from the Americas and Asia. Traders imported rhubarb, ipecacuanha for dysentery, tobacco for plague, and <strong>cinchona bark</strong> from Peru, which genuinely cured malaria fevers.',
          '<span class="para-ref">[1.2]</span> London doctor <strong>Thomas Sydenham</strong> (1624–1689), nicknamed the "English Hippocrates," pushed everyday medicine forward by ignoring dusty books and watching patients closely. He proved scarlet fever and measles were separate diseases, prescribed iron pills for anaemia, and replaced hot suffocating rooms with fresh air and "cool therapy" for smallpox patients.',
        ],
      },
      {
        stage: 2,
        date: '1650–1790',
        title: 'Quackery & Patent Medicines',
        vss_heading: 'Quackery & Patent Medicines',
        tag: '🧪 CURE-ALL FRAUDS',
        actor: 'Travelling Quacks & Patent Medicine Sellers',
        trigger: 'Growing towns, cheap newspaper adverts, and zero medical regulation creating a boom in fake cures.',
        desc: 'quackery • patent medicines • Daffy’s Elixir • Dr James’s Fever Powder • newspaper adverts • alcohol and opium',
        connective: 'Exploited desperate sick Britons with sugary, alcoholic cure-alls because licensed physicians remained rare and expensive.',
        question: 'Why did quackery and patent medicines flourish in 17th- and 18th-century Britain?',
        level_4:
          'With licensed doctors expensive and no laws regulating drugs, travelling quacks used newspapers and showmanship to sell patent medicines like Daffy’s Elixir laced with alcohol or opium that numbed pain without curing disease.',
        image: '/images/aqa_health_people/l06_b2_jan_steen_quack.jpg',
        image_alt: 'Seventeenth-century oil painting The Quack by Jan Steen showing a theatrical charlatan performing in a town square surrounded by amused and gullible onlookers',
        caption:
          'Jan Steen, The Quack (c. 1650–1660), mocking travelling charlatans who sold fake cure-alls to crowds in busy market squares (Public Domain).',
        vss_mode: 'photo',
        vss_stat: 'Zero Regulation • Alcohol & Opium Cure-Alls',
        vss_html:
          'With few laws and booming newspapers, <strong>quackery</strong> thrived by selling unregulated <strong>patent medicines</strong> laced with alcohol or opium.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> As British cities expanded, a colourful and dangerous trade boomed: <strong>quackery</strong>. "Quacks" were untrained travelling salesmen who set up stages at market fairs, dressed in flamboyant coats, and promised instant miracle cures for every illness from gout to baldness. Because qualified physicians charged high fees and no law banned fake drugs, desperate poor and middle-class shoppers eagerly bought their bottles.',
          '<span class="para-ref">[2.2]</span> Rapidly growing newspapers packed their back pages with ads for branded <strong>patent medicines</strong> such as <em>Daffy’s Elixir</em>, <em>Turlington’s Balsam</em>, and <em>Dr James’s Fever Powder</em>. Most contained cheap coloured water, strong alcohol, or addictive opium. Although opium numbed aches temporarily so buyers believed the bottle worked, toxic ingredients like mercury and antimony frequently poisoned patients instead of curing them.',
        ],
      },
      {
        stage: 3,
        date: '1665',
        title: 'The Great Plague of London (1665)',
        vss_heading: 'Great Plague & Plague Doctors (1665)',
        tag: '🐦 BEAK MASKS & MIASMA',
        actor: 'London Citizens, Plague Doctors & Parish Clerks',
        trigger: 'Catastrophic return of bubonic plague killing around 100,000 Londoners while beliefs barely changed since 1348.',
        desc: 'Great Plague of London (1665) • 100,000 dead • Bills of Mortality • plague doctors • beak masks • continuity with 1348',
        connective: 'Exposed how little medical understanding of epidemic causes had progressed in three centuries since the Black Death.',
        question: 'What did the Great Plague of 1665 reveal about continuity in beliefs since 1348?',
        level_4:
          'Killing up to 100,000 Londoners, the 1665 Great Plague revealed strong continuity with 1348: people still blamed God, planets, and miasma, and hired plague doctors wearing herb-stuffed beak masks while still missing fleas.',
        image: '/images/aqa_health_people/l06_b3_plague_doctor_beak.jpg',
        image_alt: '1656 copperplate engraving of Dr Schnabel von Rom showing a seventeenth-century plague doctor in waxed leather coat, glass goggles, long cane, and herb-stuffed beak mask',
        caption:
          'Engraving of a seventeenth-century plague doctor wearing waxed leather robes, glass eye lenses, and a long beak mask stuffed with sweet herbs to block miasma (Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1665 • Up to 100,000 Londoners Dead',
        vss_html:
          'In the <strong>Great Plague of London (1665)</strong>, people still blamed miasma and God, hiring <strong>plague doctors</strong> in herb-stuffed beak masks.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> In the scorching summer of 1665, the <strong>Great Plague of London</strong> killed between 70,000 and 100,000 people—almost a quarter of the capital’s population. Weekly printed <strong>Bills of Mortality</strong> tallied the rising horror parish by parish, peaking at over 7,000 deaths in a single September week. King Charles II and wealthy citizens fled into the countryside, leaving poor workers trapped inside crowded parishes.',
          '<span class="para-ref">[3.2]</span> Beliefs about the cause showed striking continuity with 1348. People still blamed God’s wrath, unusual comets, unbalanced humours, and above all <strong>miasma</strong>. Cities hired special <strong>plague doctors</strong> in waxed leather coats, boots, and long beak masks stuffed with sweet herbs to filter bad air. They poked patients with wooden canes. Though waxed coats accidentally repelled some rat fleas, doctors still knew nothing about germs.',
        ],
      },
      {
        stage: 4,
        date: '1665',
        title: 'The Lord Mayor’s Orders & Strict Quarantine',
        vss_heading: 'Lord Mayor’s Orders (1665)',
        tag: '🚪 QUARANTINE & CONTROL',
        actor: 'Lord Mayor of London, Searchers & Watchmen',
        trigger: 'Stronger local government intervention trying to contain contagion and sweep away miasma.',
        desc: 'Lord Mayor’s orders • red crosses • watchmen • searchers • banning plays • killing dogs and cats • street fires',
        connective: 'Showed much tougher local government action than 1348, even though killing cats and dogs accidentally helped plague rats thrive.',
        question: 'How did London’s 1665 Lord Mayor’s orders go further than 1348 rules?',
        level_4:
          'The Lord Mayor’s orders enforced strict 40-day house quarantine marked by red crosses and armed watchmen, employed female searchers of the dead, banned theatres and funerals, burned street fires, and culled stray animals.',
        image: '/images/aqa_health_people/l06_b4_bill_of_mortality_1665.jpg',
        image_alt: 'Original 1665 printed London General Bill of Mortality listing annual deaths by cause including 68,596 plague deaths',
        caption:
          'The 1665 London General Bill of Mortality listing 68,596 recorded plague deaths—compiled by parish searchers under city orders (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: '1665 LORD MAYOR’S ORDERS IN ACTION',
          steps: [
            { label: 'Inspect', sub1: 'Female searchers', sub2: 'Report plague deaths' },
            { label: 'Lock In', sub1: 'Red cross on door', sub2: '40-day watchmen' },
            { label: 'Clear Air', sub1: 'Ban crowds & plays', sub2: 'Burn fires; cull pets' },
          ],
        },
        vss_stat: '40-Day Lock-Ins • 40,000 Dogs Killed',
        vss_html:
          'The <strong>Lord Mayor’s orders</strong> imposed red-cross quarantine, watchmen, crowd bans, and animal culls—far tougher than 1348.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> While medical beliefs barely moved since 1348, local government organisation in 1665 proved far stricter. London’s <strong>Lord Mayor’s orders</strong> appointed elderly women called "searchers" to inspect corpses and report plague cases. Infected homes were nailed shut for forty days and guarded by armed watchmen. Officials painted doors with a foot-tall red cross and the plea <em>"Lord have mercy upon us."</em>',
          '<span class="para-ref">[4.2]</span> City leaders banned theatres, fairs, and large daytime funerals to stop crowds spreading contagion. They also ordered streets swept daily and lit smoky coal fires on corners to clear miasma. Tragically, believing animals spread foul air, officials slaughtered roughly 40,000 dogs and 200,000 cats—unwittingly wiping out the predators that hunted plague-carrying rats. Still, tighter quarantine marked a clear shift towards stronger civic responsibility.',
        ],
      },
      {
        stage: 5,
        date: '1720–1760',
        title: 'Voluntary Hospitals: Guy’s & Foundling Hospital',
        vss_heading: 'Voluntary Hospitals & Coram',
        tag: '🏥 CURING THE SICK',
        actor: 'Wealthy Philanthropists, Thomas Guy & Captain Thomas Coram',
        trigger: 'Enlightenment charity rebuilding Britain’s hospital network after Henry VIII’s closure of monasteries.',
        desc: 'voluntary hospitals • Guy’s Hospital (1724) • Thomas Coram • Foundling Hospital (1741) • treating and curing • training doctors',
        connective: 'Transformed British hospitals from medieval prayer hospices into medical centres dedicated to curing patients and training doctors.',
        question: 'How did eighteenth-century voluntary hospitals change British healthcare?',
        level_4:
          'Funded by wealthy donors, voluntary hospitals like Guy’s (1724) and Thomas Coram’s Foundling Hospital (1741) replaced closed monastic hospices, employed doctors to cure the sick, and became teaching centres.',
        image: '/images/aqa_health_people/l06_b5_foundling_hospital_coram.jpg',
        image_alt: 'Eighteenth-century architectural engraving titled A View of the Foundling Hospital showing Thomas Coram large brick London hospital courtyard',
        caption:
          'Eighteenth-century engraving of Thomas Coram’s Foundling Hospital in London (opened 1741), caring for abandoned infants and children (Wellcome Collection, Public Domain).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          kicker: 'MEDIEVAL VS 18TH-CENTURY HOSPITALS',
          leftTitle: 'MEDIEVAL (PRE-1540)',
          leftPoints: ['Run by monks & nuns', 'Care & prayer, not cure', 'Closed by Henry VIII'],
          rightTitle: 'VOLUNTARY (1700s)',
          rightPoints: ['Funded by rich donors', 'Employed real doctors', 'Trained student medics'],
        },
        vss_stat: 'Guy’s (1724) • Coram’s Foundling (1741)',
        vss_html:
          '18th-century <strong>voluntary hospitals</strong> like <strong>Guy’s</strong> and Thomas Coram’s <strong>Foundling Hospital</strong> shifted focus from prayer to medical cure.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> When King Henry VIII closed England’s monasteries in the 1530s, almost every medieval hospital vanished overnight, leaving only five London hospitals surviving by royal charter. During the 1700s, however, wealthy merchants and Enlightenment philanthropists launched a wave of new <strong>voluntary hospitals</strong> funded by private subscriptions. London gained Westminster (1720), <strong>Guy’s Hospital</strong> (1724), St George’s (1733), and the London Hospital (1740), while provincial cities like Bristol and Edinburgh followed.',
          '<span class="para-ref">[5.2]</span> In 1741, retired sea captain <strong>Thomas Coram</strong> opened London’s famous <strong>Foundling Hospital</strong> to rescue abandoned babies left dying on streets, giving them nursing, food, and schooling. Unlike medieval infirmaries offering prayer alone, voluntary hospitals employed doctors and surgeons to treat and cure the deserving poor. They also became vital medical schools where students observed hundreds of real cases on hospital wards.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Multi-Scene Illustrated Broadside of the Great Plague of London (1665)',
        type: 'image',
        image: '/images/aqa_health_people/l06_s1_great_plague_broadside.jpg',
        image_alt: '1665 English broadside engraving divided into nine scenes showing Londoners fleeing by boat and cart, coffins carried through streets, and mass burials',
        caption:
          'Contemporary 1665 London broadside showing citizens fleeing the capital, dead carts rolling at night, and mass plague burials (Public Domain).',
        provenance: 'Printed broadside sheet ("Lord Have Mercy Upon Us"), London, 1665.',
        question_badge: 'AQA Visual Utility',
        question: 'How useful is Source A to a historian studying Londoners’ responses to the Great Plague of 1665?',
        model_answer:
          'Source A is highly useful because its nine contemporary panels show rich families fleeing by coach and riverboat while night dead carts and mass trenches dealt with poor victims trapped inside the city under the Lord Mayor’s orders.',
        context:
          'Printed broadsides sold cheaply on London streets in 1665 to warn readers of rising parish mortality and advertise prayers and herbal remedies.',
        discussion_prompt:
          'How does Source A reveal the stark divide between rich and poor Londoners during the 1665 outbreak?',
      },
      {
        letter: 'B',
        title: 'Samuel Pepys Describes the Great Plague in His Diary (June–August 1665)',
        type: 'text',
        quote:
          '7 June 1665: This day, much against my will, I did in Drury Lane see two or three houses marked with a red cross upon the doors, and "Lord have mercy upon us" writ there—which was a sad sight to me, being the first of the kind that ever I saw. It put me into an ill conception of myself and my smell, so that I was forced to buy some roll-tobacco to smell and chew.',
        provenance: 'Adapted from the private shorthand diary of naval administrator Samuel Pepys, London, 7 June 1665.',
        question_badge: 'Eyewitness Diary',
        question: 'What does Source B reveal about both civic action and everyday beliefs during the Great Plague?',
        model_answer:
          'Pepys confirms that the Lord Mayor’s orders enforcing red-cross house quarantine were already visible in Drury Lane by June 1665, while his immediate purchase of tobacco to smell and chew proves educated Londoners still feared miasma.',
        context:
          'Because Pepys wrote his diary in secret shorthand for himself alone, his unguarded fears give rare, candid insight into everyday seventeenth-century attitudes.',
        discussion_prompt:
          'Why is a private shorthand diary like Source B differently useful from an official Lord Mayor’s decree?',
      },
      {
        letter: 'C',
        title: 'Plague Victims Lifted onto a Night-Time Dead Cart (Historical Engraving)',
        type: 'image',
        image: '/images/aqa_health_people/l06_s3_plague_dead_cart_1665.jpg',
        image_alt: 'Engraving showing hooded bearers lifting shrouded plague corpses onto a horse-drawn dead cart by torchlight in a dark London street',
        caption:
          'Engraving illustrating night-time dead carts collecting shrouded plague victims under London’s 1665 burial regulations (Wellcome Collection, CC BY 4.0).',
        provenance: 'Historical engraving depicting London’s 1665 plague dead carts (after George Cruikshank / Wellcome Collection).',
        question_badge: 'Civic Regulation',
        question: 'Why did the Lord Mayor’s orders insist on night-time burials like the scene shown in Source C?',
        model_answer:
          'Under the 1665 orders, corpses were collected at night and buried in deep lime-lined pits without daytime funeral crowds to stop mourners gathering and breathing supposed plague miasma.',
        context:
          'Although officials acted to prevent bad air, banning large crowded funerals accidentally reduced airborne and close-contact transmission.',
        discussion_prompt:
          'What limitation must a historian note when using an illustration made later rather than in 1665 itself?',
      },
      {
        letter: 'D',
        title: 'Entrance Courtyard of Guy’s Voluntary Hospital, Southwark (1799 Engraving)',
        type: 'image',
        image: '/images/aqa_health_people/l06_s4_guys_hospital_1725.jpg',
        image_alt: '1799 engraving titled Entrance into that most noble Public Charity Guy Hospital showing porters carrying a sick patient through iron gates into a grand courtyard',
        caption:
          'Engraving of Guy’s Hospital, Southwark (founded 1724 by bookseller Thomas Guy), showing two men carrying an injured patient through the gates (Wellcome Collection, CC BY 4.0).',
        provenance: 'Engraving by W. Woolnoth after Elmes depicting Guy’s Hospital, Southwark, London, 1799.',
        question_badge: 'Hospital Revolution',
        question: 'What does Source D reveal about the purpose and funding of eighteenth-century voluntary hospitals?',
        model_answer:
          'The caption calling Guy’s a "noble Public Charity and admirable Medical Establishment" and the scene of a sick patient being carried inside show that wealthy private donors funded grand hospitals specifically to provide medical treatment rather than just monastic shelter.',
        context:
          'Merchant Thomas Guy left over £200,000 in his will to found Guy’s Hospital in 1724, expanding London’s hospital beds dramatically.',
        discussion_prompt:
          'Who still struggled to gain admission to voluntary hospitals like Guy’s even after they opened in the 1700s?',
      },
      {
        letter: 'E',
        title: 'Oil Portrait of Dr Thomas Sydenham (Mary Beale, c. 1688)',
        type: 'image',
        image: '/images/aqa_health_people/l06_s5_thomas_sydenham.jpg',
        image_alt: 'Seventeenth-century oil portrait of English physician Dr Thomas Sydenham wearing long curled hair and dark clerical collar',
        caption:
          'Oil portrait of Dr Thomas Sydenham (1624–1689) by Mary Beale—the London physician who championed bedside observation over book theory (Public Domain).',
        provenance: 'Oil portrait painted by English artist Mary Beale, c. 1688 (Royal College of Physicians / Public Domain).',
        question_badge: 'Clinical Medicine',
        question: 'Why did later doctors nickname Thomas Sydenham "the English Hippocrates"?',
        model_answer:
          'Like Hippocrates, Sydenham urged doctors to leave bookish theory behind, observe real symptoms carefully at the bedside, classify distinct illnesses such as scarlet fever, and use gentle natural care like cool therapy and cinchona bark.',
        context:
          'Sydenham worked closely with philosopher John Locke and transformed English clinical diagnosis during the late seventeenth century.',
        discussion_prompt:
          'How did Sydenham’s bedside methods contrast with the showmanship of seventeenth-century quacks?',
      },
    ],
    vocab: [
      { term: 'Cinchona bark', definition: 'Peruvian tree bark imported during the 1600s containing natural quinine, providing an effective new cure for malaria.' },
      { term: 'Thomas Sydenham', definition: 'Seventeenth-century London doctor ("the English Hippocrates") who championed bedside observation, iron for anaemia, and cool therapy.' },
      { term: 'Quackery', definition: 'The unregulated sale of fake or exaggerated miracle cures by untrained travelling salesmen at markets and via newspapers.' },
      { term: 'Patent medicines', definition: 'Branded commercial cure-alls like Daffy’s Elixir often laced with alcohol or opium that numbed pain without curing disease.' },
      { term: 'Plague doctors', definition: 'Civic doctors hired during 1600s outbreaks who wore waxed coats and herb-stuffed beak masks to keep away miasma.' },
      { term: 'Lord Mayor’s orders', definition: 'Strict 1665 London rules imposing 40-day red-cross house quarantine, watchmen, crowd bans, street fires, and animal culls.' },
      { term: 'Voluntary hospitals', definition: 'Eighteenth-century hospitals such as Guy’s (1724) funded by wealthy private subscribers to cure sick patients and train doctors.' },
      { term: 'Foundling Hospital', definition: 'London charity hospital opened by Captain Thomas Coram in 1741 to rescue, nurse, and educate abandoned babies.' },
    ],
    vocab_cloze_text:
      'While [Thomas Sydenham] promoted bedside care and imported [Cinchona bark], unregulated [Quackery] sold alcoholic [Patent medicines] to desperate buyers. During the 1665 Great Plague, [Plague doctors] wore beak masks while the [Lord Mayor’s orders] enforced strict house quarantine. By the 1700s, [Voluntary hospitals] such as Guy’s and Thomas Coram’s [Foundling Hospital] shifted British care towards curing patients.',
    quiz: [
      { stage: 1, q: 'Which New World plant imported from Peru genuinely cured malaria fevers in the 1600s?', a: 'Cinchona bark', options: ['Cinchona bark', 'Tobacco leaf', 'Willow bark', 'Rose oil'], explanation: 'Cinchona bark contained natural quinine and offered an effective imported cure for malaria.' },
      { stage: 1, q: 'Which London physician became known as "the English Hippocrates" for championing bedside observation?', a: 'Thomas Sydenham', options: ['Thomas Sydenham', 'Andreas Vesalius', 'John Hunter', 'Edwin Chadwick'], explanation: 'Thomas Sydenham urged doctors to watch symptoms closely rather than rely blindly on old books.' },
      { stage: 1, q: 'What treatment did Thomas Sydenham introduce for smallpox instead of hot stuffy sickrooms?', a: 'Fresh air and cool therapy', options: ['Fresh air and cool therapy', 'Cowpox vaccination', 'Carbolic steam spray', 'Heavy daily bloodletting'], explanation: 'Sydenham prescribed fresh air, light blankets, and cool therapy alongside iron pills for anaemia.' },
      { stage: 1, q: 'Which 1653 English herbal book helped ordinary families use traditional plant remedies at home?', a: 'Nicholas Culpeper’s Complete Herbal', options: ['Nicholas Culpeper’s Complete Herbal', 'Avicenna’s Canon of Medicine', 'Darwin’s Origin of Species', 'Beveridge’s Social Insurance'], explanation: 'Culpeper’s affordable English herbal blended traditional remedies with astrology for ordinary households.' },
      { stage: 2, q: 'Who were "quacks" in seventeenth- and eighteenth-century Britain?', a: 'Untrained salesmen hawking fake miracle cures', options: ['Untrained salesmen hawking fake miracle cures', 'University professors at Oxford', 'Licensed monastic herbalists', 'Government sanitary inspectors'], explanation: 'Quacks dressed flamboyantly at fairs and in newspapers to sell unregulated miracle cure-alls.' },
      { stage: 2, q: 'Which branded cure-all was one of Britain’s most famous eighteenth-century patent medicines?', a: 'Daffy’s Elixir', options: ['Daffy’s Elixir', 'Salvarsan 606', 'Penicillin G', 'Prontosil'], explanation: 'Daffy’s Elixir and Dr James’s Fever Powder were widely advertised commercial patent medicines.' },
      { stage: 2, q: 'Why did many buyers mistakenly believe patent medicines actually worked?', a: 'Alcohol or opium numbed their pain temporarily', options: ['Alcohol or opium numbed their pain temporarily', 'They contained real antibiotics', 'Doctors tested them with microscopes', 'Parliament checked every ingredient'], explanation: 'Strong alcohol and opium dulled aches briefly even while toxic mercury or antimony harmed patients.' },
      { stage: 2, q: 'What new communication medium helped patent medicines reach thousands of buyers across Britain?', a: 'Rapidly growing newspapers', options: ['Rapidly growing newspapers', 'Radio broadcasts', 'NHS leaflets', 'Telegrams'], explanation: 'Expanding commercial newspapers packed their pages with bold advertisements for patent cures.' },
      { stage: 3, q: 'Roughly how many Londoners died during the Great Plague of 1665?', a: 'Between 70,000 and 100,000 people', options: ['Between 70,000 and 100,000 people', 'Around 5,000 people', 'Over 500,000 people', 'Fewer than 1,000 people'], explanation: 'The 1665 Great Plague killed almost a quarter of London’s population—70,000 to 100,000 people.' },
      { stage: 3, q: 'What weekly printed sheets tallied London’s rising plague deaths parish by parish in 1665?', a: 'The Bills of Mortality', options: ['The Bills of Mortality', 'The Sanitary Reports', 'The Domesday Books', 'The Philosophical Transactions'], explanation: 'Weekly printed Bills of Mortality tracked deaths across London’s parishes, peaking above 7,000 a week.' },
      { stage: 3, q: 'Why did seventeenth-century plague doctors stuff sweet herbs and vinegar inside beak masks?', a: 'To filter out supposedly poisonous miasma air', options: ['To filter out supposedly poisonous miasma air', 'To stop invisible bacteria entering lungs', 'To hide their identity from watchmen', 'To carry chloroform for patients'], explanation: 'Plague doctors believed sweet smells blocked foul miasma, though waxed coats accidentally repelled fleas.' },
      { stage: 3, q: 'What did the Great Plague of 1665 prove about beliefs on causes since the 1348 Black Death?', a: 'Strong continuity—people still blamed God, planets, and miasma', options: ['Strong continuity—people still blamed God, planets, and miasma', 'Doctors now understood bacteria and fleas', 'Religion had disappeared from medicine', 'Everyone blamed polluted drinking pumps'], explanation: 'Despite Renaissance anatomy, beliefs about plague causes had barely shifted since 1348.' },
      { stage: 4, q: 'What words were painted beside a foot-tall red cross on quarantined London doors in 1665?', a: 'Lord have mercy upon us', options: ['Lord have mercy upon us', 'Clean water saves lives', 'Beware of rats and fleas', 'Free doctor inside'], explanation: 'Under the Lord Mayor’s orders, infected homes were locked for forty days with red crosses and watchmen.' },
      { stage: 4, q: 'What job did elderly women called "searchers" perform under London’s 1665 orders?', a: 'Inspecting corpses to report plague deaths', options: ['Inspecting corpses to report plague deaths', 'Performing amputations in hospitals', 'Emptying cesspits at night', 'Vaccinating infants with cowpox'], explanation: 'Parish searchers inspected bodies so clerks could compile weekly Bills of Mortality and lock up infected homes.' },
      { stage: 4, q: 'Why did the Lord Mayor’s order to kill 40,000 dogs and 200,000 cats backfire tragically?', a: 'It wiped out predators that hunted plague-carrying rats', options: ['It wiped out predators that hunted plague-carrying rats', 'It stopped horses pulling water carts', 'It angered the Royal Society', 'It caused a famine in London'], explanation: 'Killing stray cats and dogs removed natural rat predators, allowing plague fleas to multiply.' },
      { stage: 4, q: 'What public gatherings did London’s 1665 Lord Mayor’s orders ban to limit contagion?', a: 'Theatres, fairs, and large daytime funerals', options: ['Theatres, fairs, and large daytime funerals', 'Only parish church services', 'All food markets permanently', 'Parliamentary elections'], explanation: 'Banning plays, fairs, and crowded funerals showed far tighter civic organisation than in 1348.' },
      { stage: 5, q: 'Why had almost all medieval English hospitals disappeared during the 1530s?', a: 'King Henry VIII closed England’s monasteries', options: ['King Henry VIII closed England’s monasteries', 'The Great Fire burned every town', 'The Black Death emptied them permanently', 'Doctors abolished all nursing'], explanation: 'Henry VIII’s Dissolution of the Monasteries closed over a thousand monastic hospices overnight.' },
      { stage: 5, q: 'How were eighteenth-century voluntary hospitals such as Guy’s (1724) funded?', a: 'By wealthy private philanthropists and subscribers', options: ['By wealthy private philanthropists and subscribers', 'By National Insurance taxes', 'By the medieval Christian Church', 'By the NHS central budget'], explanation: 'Rich merchants and subscribers funded voluntary hospitals like Westminster, Guy’s, and St George’s.' },
      { stage: 5, q: 'Who opened London’s Foundling Hospital in 1741 to rescue abandoned babies?', a: 'Captain Thomas Coram', options: ['Captain Thomas Coram', 'Dr John Hunter', 'Dr Edward Jenner', 'Sir Joseph Bazalgette'], explanation: 'Retired sea captain Thomas Coram campaigned for years to open the Foundling Hospital in 1741.' },
      { stage: 5, q: 'How did the purpose of eighteenth-century voluntary hospitals differ from medieval infirmaries?', a: 'They employed doctors to cure patients and train students', options: ['They employed doctors to cure patients and train students', 'They offered only daily prayer without doctors', 'They treated only wealthy royalty', 'They banned all surgery on wards'], explanation: 'Voluntary hospitals shifted from monastic shelter towards medical treatment, curing the poor, and ward teaching.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'A',
        question: 'How useful is Source A to a historian studying responses to the Great Plague of London in 1665? Explain your answer using Source A and your contextual knowledge. [8 marks]',
        tier_l1: 'Source A is useful because it shows people running away from London in 1665 and carts carrying dead bodies to burial pits.',
        tier_l2: 'Source A is useful because its nine panels show wealthy Londoners fleeing by boat and coach while night dead carts and mass burials handled soaring mortality. From contextual knowledge, between 70,000 and 100,000 died in 1665 and the Lord Mayor enforced 40-day red-cross house quarantine, watchmen, and bans on theatres. Printed as a London broadside in 1665, it captures authentic panic at the exact time, though it does not explain miasma beliefs, plague doctors in beak masks, or the fatal killing of dogs and cats.',
        tier_l4:
          '<p>Source A is very useful to a historian studying responses to the Great Plague of London (1665) because its nine contemporary panels capture both the social divide in escape and the organised civic emergency inside the city. The scenes show wealthy citizens fleeing London by horse-drawn coach and riverboat, matching contextual knowledge that King Charles II and rich families evacuated to the countryside while poor workers stayed trapped in crowded parishes. Other panels illustrate shrouded corpses piled onto night-time dead carts and buried in mass trenches, reflecting the staggering death toll of 70,000 to 100,000 Londoners recorded in the weekly <strong>Bills of Mortality</strong> and the strict burial rules imposed under the <strong>Lord Mayor’s orders</strong> (which banned large daytime funerals and plays).</p><p>The provenance of Source A adds strong value. Printed as a cheap public broadside in London in 1665 itself, its purpose was to inform terrified citizens, warn against sin ("Lord Have Mercy Upon Us"), and document the unfolding crisis as it happened. Its religious heading confirms strong continuity with 1348 beliefs that God punished sin through plague. At its 1665 date, however, Source A is selective: dramatic street scenes do not reveal private beliefs in <strong>miasma</strong>, the herb-stuffed beak masks worn by <strong>plague doctors</strong>, the 40-day red-cross house lock-ins enforced by watchmen, or the counterproductive slaughter of 40,000 dogs and 200,000 cats that let plague rats multiply.</p><p>Overall, Source A is highly useful visual evidence of panic, flight, and civic crisis management in 1665, best read alongside eyewitness diaries like Samuel Pepys and the Lord Mayor’s printed regulations.</p>',
      },
      q3: {
        question: 'Explain two ways in which reactions to the Black Death (1348–1349) and the Great Plague of London (1665) were similar or different. [8 marks]',
        tier_l1: 'In both 1348 and 1665 people blamed God and bad smells. However, in 1665 the Lord Mayor made much stricter rules with red crosses and watchmen.',
        tier_l2: 'One major similarity was beliefs about causes: in both 1348 and 1665 people blamed God’s wrath, unusual skies/planets, and foul miasma air—using sweet herbs, tobacco, and street fires without ever realising fleas on rats spread bacteria. One major difference was local government organisation: medieval councils lacked officials and money to sustain quarantine, whereas London’s 1665 Lord Mayor’s orders systematically employed female searchers, published weekly Bills of Mortality, locked infected homes for forty days under armed watchmen, and banned plays and crowds.',
        tier_l4:
          '<p>One striking <strong>similarity</strong> between reactions to the Black Death (1348–1349) and the Great Plague of London (1665) was continuity in medical beliefs about causes and personal prevention. Despite three centuries separating the outbreaks—and Renaissance breakthroughs by Vesalius and Harvey—neither era understood germs, rats, or fleas. In 1348 bishops blamed God punishing sin, Paris professors cited a 1345 alignment of planets, and citizens carried herbal posies against poisonous <strong>miasma</strong>. In 1665 Londoners still prayed "Lord have mercy upon us," blamed comets, burned smoky street fires, chewed tobacco (as Samuel Pepys noted), and hired <strong>plague doctors</strong> in herb-stuffed beak masks to filter bad air. In the broader context of pre-microbiology medicine, both epidemics show how little understanding of infectious disease had progressed.</p><p>However, one major <strong>difference</strong> lay in the scale and organisation of <strong>local government intervention</strong>. During the 1348–1349 Black Death, King Edward III issued clean-up writs and ports tried basic quarantine, yet medieval town councils lacked funds, records, and officials to enforce lasting controls—while religious flagellants marched freely through towns spreading pneumonic plague. By 1665, urban civic government was far more organised: London’s <strong>Lord Mayor’s orders</strong> appointed female "searchers" to tally parish deaths in printed weekly <strong>Bills of Mortality</strong>, nailed infected homes shut for forty days with painted red crosses and armed watchmen, banned theatres and daytime funerals, and ordered daily street sweeping. Even though misguided measures like killing 40,000 dogs and 200,000 cats backfired, 1665 marked a clear shift towards stronger municipal authority.</p>',
      },
    },
    four_corners: {
      prompt: 'Which development between 1500 and 1760 made the biggest real difference to ordinary patients’ lives?',
      corners: [
        { label: 'Voluntary Hospitals', text: 'Guy’s (1724) and Coram’s Foundling Hospital (1741) rebuilt care around curing the sick and training doctors.' },
        { label: 'Stricter Civic Quarantine', text: 'The 1665 Lord Mayor’s orders showed local government taking organised responsibility during epidemics.' },
        { label: 'New Imported Remedies', text: 'Cinchona bark for malaria and Sydenham’s cool therapy offered genuine relief beyond bleeding.' },
        { label: 'Very Little Changed Yet', text: 'Quackery thrived, bloodletting continued, and 100,000 still died helplessly in the 1665 Great Plague.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 7 (KT 2.3): Scientific Surgery: John Hunter & Changing Medical Training
  // ==========================================================================
  {
    id: 'lesson_2_3',
    num: '07',
    ktNum: 2,
    prefix: 'KT 2.3',
    thematic_strand: 'Surgery & Anatomy',
    title: 'KT 2.3: Scientific Surgery & Enlightenment Practice: John Hunter & Changing Medical Training',
    enquiry: 'How did John Hunter turn eighteenth-century surgery from a rough craft into a respected science?',
    datesBadge: 'c1745–c1800',
    topicLabel: 'Part 2 (KT2): The Beginnings of Change, c1500–c1800',
    specification_anchor:
      '2.3 Growth of hospitals and John Hunter: Changes to the training and status of surgeons and physicians; Work of John Hunter: scientific surgery, anatomical collections, and training British surgeons.',
    learning_objective:
      'Explain how medical training and status changed in the 1700s, evaluate John Hunter’s scientific surgery, anatomical collections, and training of British surgeons, and assess the limits of 18th-century surgery.',
    banner_image: '/images/aqa_health_people/l07_banner_barber_surgeons.jpg',
    banner_caption:
      'Hans Holbein’s painting of Henry VIII granting a charter to the Barber-Surgeons—before surgeons split away in 1745 to become an independent profession (Public Domain).',
    bridges: ['Rising Status', 'John Hunter’s Science', 'Anatomical Museum', 'Training Surgeons', '18th-Century Limits'],
    stages: [
      {
        stage: 1,
        date: '1745–1800',
        title: 'Rising Status & Training of Surgeons',
        vss_heading: 'Rising Status of Surgeons (1745)',
        tag: '🎓 PROFESSIONAL SHIFT',
        actor: 'Company of Surgeons (1745), Physicians & Hospital Schools',
        trigger: 'Surgeons breaking away from barbers and training directly on busy voluntary hospital wards.',
        desc: 'training and status • surgeons and physicians • 1745 Company of Surgeons • Royal College of Surgeons (1800) • hospital wards',
        connective: 'Raised British surgery from a low manual trade into an examined medical profession linked to voluntary hospitals.',
        question: 'How did the training and status of surgeons and physicians change in the 1700s?',
        level_4:
          'In 1745 surgeons split from barbers to form the Company of Surgeons (later Royal College of Surgeons, 1800), requiring hospital ward training and formal exams, while Edinburgh and London hospitals modernised medical study.',
        image: '/images/aqa_health_people/l07_b1_rcp_warwick_lane.jpg',
        image_alt: 'Eighteenth-century engraving of the courtyard of the Royal College of Physicians at Warwick Lane in London',
        caption:
          'The Royal College of Physicians in Warwick Lane, London—long guarding elite physician status while surgeons fought for recognition in the 1700s (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'SURGERY BECOMES A PROFESSION',
          steps: [
            { label: '1745 Split', sub1: 'Left the barbers', sub2: 'Company of Surgeons' },
            { label: 'Ward Study', sub1: 'Voluntary hospitals', sub2: 'Edinburgh & London' },
            { label: '1800 Royal', sub1: 'Royal College', sub2: 'Exams & licences' },
          ],
        },
        vss_stat: '1745 Split • 1800 Royal College',
        vss_html:
          'The <strong>training and status of surgeons and physicians</strong> rose after the 1745 split from barbers and hospital ward teaching.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> During the eighteenth century, major changes reshaped the training and status of <strong>surgeons</strong> and <strong>physicians</strong>. For centuries, university-educated physicians at London’s Royal College of Physicians had looked down on surgeons as lowly craftsmen linked to hairdressers. In 1745, ambitious London surgeons finally broke away from barbers to form the independent <strong>Company of Surgeons</strong>. It won a royal charter as the Royal College of Surgeons in 1800.',
          '<span class="para-ref">[1.2]</span> Practical training improved dramatically too. Instead of relying solely on Latin lectures, medical students walked the wards of new voluntary hospitals like Guy’s, St Bartholomew’s, and St George’s, watching operations and studying real anatomy. The University of Edinburgh became Europe’s premier medical school, training practical British doctors who valued clinical evidence over ancient dogma.',
        ],
      },
      {
        stage: 2,
        date: '1748–1785',
        title: 'John Hunter’s Scientific Surgery',
        vss_heading: 'John Hunter’s Scientific Surgery',
        tag: '🔬 "DON’T THINK, TRY"',
        actor: 'John Hunter (1728–1793)',
        trigger: 'Applying Enlightenment experimentation to anatomy, battlefield wounds, and conservative limb-saving operations.',
        desc: 'John Hunter • scientific surgery • Seven Years’ War • 1785 aneurysm operation • experimental method',
        connective: 'Proved careful anatomical experiments could save patients’ limbs instead of relying on hasty amputations.',
        question: 'How did John Hunter pioneer scientific surgery in eighteenth-century Britain?',
        level_4:
          'Scottish pioneer John Hunter applied experiments to battlefield wounds and anatomy, famously proving in 1785 that tying an artery above a knee aneurysm saved a coachman’s leg without risky amputation.',
        image: '/images/aqa_health_people/l07_b2_john_hunter_portrait.jpg',
        image_alt: 'Oil portrait of Scottish surgeon John Hunter seated beside anatomical books, a human skull, specimen jar, and skeleton',
        caption:
          'Portrait of John Hunter (1728–1793) after Sir Joshua Reynolds, surrounded by the anatomical drawings and specimens that defined his scientific surgery (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'photo',
        vss_stat: '1785 • Saved Leg Without Amputation',
        vss_html:
          '<strong>John Hunter</strong> pioneered <strong>scientific surgery</strong>, saving a coachman’s leg in 1785 through anatomical experiment rather than amputation.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> No individual did more to transform British surgery into an evidence-based science than Scottish anatomist <strong>John Hunter</strong> (1728–1793). Moving to London in 1748 to assist his brother William’s anatomy school, Hunter dissected hundreds of corpses and later served as an army surgeon during the Seven Years’ War. There he studied gunshot wounds closely, advising surgeons not to probe deep bullets aggressively when leaving them undisturbed healed better.',
          '<span class="para-ref">[2.2]</span> Hunter championed <strong>scientific surgery</strong>—testing every theory carefully before cutting. In 1785, a coachman arrived with a swollen knee artery (popliteal aneurysm) that normally meant amputation. Hunter remembered deer-antler experiments proving smaller side vessels could reroute blood. He tied off the main thigh artery instead; the man walked out cured six weeks later. Hunter’s daring self-experiments even tested venereal diseases directly.',
        ],
      },
      {
        stage: 3,
        date: '1760–1793',
        title: 'Hunter’s Anatomical Collections & Cadavers',
        vss_heading: 'Hunter’s 14,000-Specimen Museum',
        tag: '🏛️ ANATOMICAL MUSEUM',
        actor: 'John Hunter, Dissection Students & "Resurrection Men"',
        trigger: 'Collecting thousands of preserved specimens to compare healthy and diseased tissues across species.',
        desc: 'anatomical collections • 14,000 specimens • Hunterian Museum • comparative anatomy • resurrection men',
        connective: 'Created Britain’s greatest anatomical research archive while exposing the grim shortage of legal corpses for dissection.',
        question: 'Why were Hunter’s collections valuable, and how did schools get bodies?',
        level_4:
          'Hunter built an anatomical collection of nearly 14,000 human and animal specimens to teach pathology and surgery, though strict limits on legal corpses forced London anatomy schools to buy bodies from grave-robbing resurrection men.',
        image: '/images/aqa_health_people/l07_b3_hunterian_museum.jpg',
        image_alt: 'Nineteenth-century engraving of the Hunterian Museum at the Royal College of Surgeons lined with galleries of specimen jars and giant skeletons',
        caption:
          'The Hunterian Museum at the Royal College of Surgeons, housing the vast anatomical collections assembled by John Hunter (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'photo',
        vss_stat: '14,000 Preserved Specimens',
        vss_html:
          'Hunter built <strong>anatomical collections</strong> of 14,000 specimens to study disease, though corpse shortages fuelled grave-robbing "resurrection men."',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> To unlock how disease altered the body, Hunter spent his fortune building extraordinary <strong>anatomical collections</strong> at his Leicester Square home. By his death in 1793, he had preserved nearly 14,000 human and animal specimens. His archive included diseased hearts, cancerous bones, whales, crocodiles, and the skeleton of Charles Byrne, the "Irish Giant." Parliament later bought his museum for the Royal College of Surgeons.',
          '<span class="para-ref">[3.2]</span> Hands-on dissection was vital for Hunter’s students, yet British law only allowed executed murderers’ bodies to be dissected—far too few for London’s growing schools. Consequently, anatomists paid illegal grave-robbers nicknamed <strong>"resurrection men"</strong> to dig up fresh corpses at night. Public horror at body-snatching eventually led Parliament to pass the 1832 Anatomy Act allowing unclaimed workhouse bodies to be used legally.',
        ],
      },
      {
        stage: 4,
        date: '1768–1800',
        title: 'Training a Generation of British Surgeons',
        vss_heading: 'Training British Surgeons',
        tag: '👨‍🏫 MENTOR & AUTHOR',
        actor: 'John Hunter, St George’s Hospital & Edward Jenner',
        trigger: 'Teaching hundreds of surgical pupils through direct observation, lectures, and influential English books.',
        desc: 'training British surgeons • St George’s Hospital • "Don’t think, try" • Edward Jenner • published books',
        connective: 'Passed Hunter’s experimental spirit straight to Britain’s next generation of surgical and medical pioneers.',
        question: 'How did Hunter influence the training of future British surgeons?',
        level_4:
          'As surgeon to King George III and teacher at St George’s Hospital, Hunter trained hundreds of British surgeons—including Edward Jenner—urging "Don’t think, try" and publishing influential books on wounds, teeth, and blood.',
        image: '/images/aqa_health_people/l07_b4_anatomical_theatre.jpg',
        image_alt: 'Architectural view of concentric tiered wooden galleries inside an early modern anatomical theatre used to teach surgical students',
        caption:
          'Tiered anatomical teaching theatre—illustrating how direct observation of dissection became central to training surgeons (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'JOHN HUNTER’S LASTING TEACHING LEGACY',
          steps: [
            { label: 'Hospital', sub1: 'St George’s wards', sub2: 'Hundreds of pupils' },
            { label: 'Motto', sub1: '"Don’t think, try"', sub2: 'Test every claim' },
            { label: 'Disciples', sub1: 'Edward Jenner', sub2: 'Raised UK standards' },
          ],
        },
        vss_stat: 'Surgeon to King • Mentored Edward Jenner',
        vss_html:
          'Hunter transformed <strong>training British surgeons</strong> at St George’s Hospital, mentoring Edward Jenner with his motto "Don’t think, try."',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Beyond his own operations, Hunter transformed <strong>training British surgeons</strong>. He was elected to the Royal Society in 1767 and appointed surgeon at St George’s Hospital in 1768, later serving King George III. Hunter lectured to hundreds of eager British and American students. He insisted surgeons learn normal anatomy thoroughly before touching a living patient.',
          '<span class="para-ref">[4.2]</span> Hunter’s favourite advice to his most famous pupil, country doctor <strong>Edward Jenner</strong>, summed up the Enlightenment spirit: <em>"Why think? Why not try the experiment?"</em> Hunter also published groundbreaking English books on teeth, inflammation, blood, and gunshot wounds. By proving surgery demanded scientific intellect as well as steady hands, Hunter permanently lifted British surgeons alongside physicians.',
        ],
      },
      {
        stage: 5,
        date: '1750–1800',
        title: 'Limits of 18th-Century Surgery & Exclusion',
        vss_heading: 'Limits of 18th-Century Surgery',
        tag: '⚠️ REMAINING BARRIERS',
        actor: 'Patients, Midwives & Male Man-Midwives',
        trigger: 'Continued absence of anaesthetics and antiseptics alongside formal medical colleges excluding women.',
        desc: 'no anaesthetics • no germ theory • high infection mortality • speed over precision • exclusion of women and midwives',
        connective: 'Left operations terrifyingly painful and deadly from infection until the great Victorian surgical revolution of the 1840s–1860s.',
        question: 'What limits still held back 18th-century surgery despite Hunter’s work?',
        level_4:
          'Without anaesthetics or germ theory, operations remained agonisingly fast races against shock and infection, while male colleges excluded women and man-midwives pushed traditional female midwives aside.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Weighing Progress by 1800',
          title: 'How Far Had Surgery Actually Advanced by the Year 1800?',
          default_index: 0,
          caption: 'Balance John Hunter’s scientific breakthroughs against the three unsolved killers that remained in 1800.',
          steps: [
            {
              tab_label: '1. Pain & Speed',
              date: 'No Anaesthetic',
              badge: 'Barrier 1',
              color: '#b91c1c',
              title: 'Patients Remained Wide Awake on the Table',
              prose:
                'With only brandy or opium available, patients screamed and struggled while assistants held them down, forcing surgeons to amputate limbs in under two minutes.',
            },
            {
              tab_label: '2. Silent Infection',
              date: 'No Antiseptics',
              badge: 'Barrier 2',
              color: '#b45309',
              title: 'Dirty Frock Coats Carried Deadly Germs',
              prose:
                'Surgeons wore blood-stiffened coats as badges of experience and reused unwashed knives, meaning nearly half of hospital amputation patients died of gangrene or sepsis.',
            },
            {
              tab_label: '3. Women Excluded',
              date: 'Gender Barrier',
              badge: 'Social Limit',
              color: '#7c3aed',
              title: 'Male Colleges Squeezed Out Female Healers',
              prose:
                'As medical guilds professionalised in the 1700s, women were barred from surgical licences and wealthy families increasingly hired male "man-midwives" with forceps instead of female midwives.',
            },
          ],
        },
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 48,
          statText: '1800',
          gaugeLabel: 'LIMITS',
          ringColor: '#b91c1c',
          fromTitle: 'SCIENTIFIC FOUNDATIONS LAID',
          fromSub: 'Better anatomy, training & status',
          toTitle: '3 KILLERS UNSOLVED',
          toSub: 'Pain, blood loss & deadly infection',
        },
        vss_stat: 'Still No Anaesthetics or Antiseptics',
        vss_html:
          'Despite Hunter’s science, 18th-century surgery lacked anaesthetics and germ knowledge, while male colleges shut out female healers.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Even with Hunter’s brilliance, eighteenth-century surgery faced brutal limits. Surgeons still had no safe <strong>anaesthetics</strong> to stop agony, so patients had to be strapped down while surgeons raced to finish amputations in seconds before shock killed them. Equally deadly, nobody understood germs: surgeons wore old blood-encrusted coats proudly and wiped knives on rags, leaving up to half of hospital surgery patients dying from post-operative infection.',
          '<span class="para-ref">[5.2]</span> Professionalisation also carried a social cost. As the Company of Surgeons and medical schools raised entry rules, women were formally barred from medical qualifications. Even in childbirth, wealthy families began hiring male "man-midwives" armed with steel forceps, pushing experienced female midwives out of lucrative practice. Surgery now had scientific ambition—yet awaited nineteenth-century breakthroughs to become truly safe.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'John Hunter’s Letter to His Former Pupil Edward Jenner (2 August 1775)',
        type: 'text',
        quote:
          'I thank you for your experiment on the hedgehog; but why do you ask me a question by way of solving it? I think your solution is just; but why think? Why not try the experiment? Repeat all the experiments upon a hedgehog as soon as you receive this, and they will give you the solution.',
        provenance: 'Adapted from a private letter written by John Hunter in London to his former student Edward Jenner in Gloucestershire, 2 August 1775.',
        question_badge: 'AQA Textual Utility',
        question: 'How useful is Source A to a historian studying John Hunter’s approach to training British surgeons?',
        model_answer:
          'Source A is exceptionally useful because Hunter’s famous words "why think? Why not try the experiment?" reveal directly how he trained pupils like Edward Jenner to test nature through repeatable observation rather than guesswork.',
        context:
          'Jenner had lived and studied with John Hunter in London from 1770 to 1773, and the two exchanged scientific letters for twenty years until Hunter’s death.',
        discussion_prompt:
          'How did Hunter’s mentoring style in Source A directly help Edward Jenner later prove cowpox vaccination in 1796?',
      },
      {
        letter: 'B',
        title: 'Engraving of "The Resurrectionists" (Wellcome Collection)',
        type: 'image',
        image: '/images/aqa_health_people/l07_s3_resurrection_men.jpg',
        image_alt: 'Archival ink engraving depicting two furtive eighteenth-century grave-robbers known as resurrection men waiting beside a wall',
        caption:
          'Historical engraving depicting "The Resurrectionists"—grave-robbers who supplied illegal fresh corpses to London anatomy schools (Wellcome Collection, CC BY 4.0).',
        provenance: 'Archival illustration of eighteenth-century resurrection men preserved in the Wellcome Collection.',
        question_badge: 'Dark Side of Anatomy',
        question: 'What problem facing eighteenth-century medical training is illustrated by Source B?',
        model_answer:
          'Source B highlights how booming London anatomy schools like John Hunter’s created intense demand for human corpses that far exceeded the legal supply of executed murderers, fuelling an illegal black market of grave-robbers.',
        context:
          'Ordinary families feared their loved ones’ graves would be raided by resurrection men, sometimes paying guards or placing iron "mortsafe" cages over fresh graves.',
        discussion_prompt:
          'Why did British anatomists feel forced to deal with resurrection men before the 1832 Anatomy Act?',
      },
      {
        letter: 'C',
        title: 'Account of John Hunter’s 1785 Popliteal Aneurysm Operation',
        type: 'text',
        quote:
          'A coachman came into St George’s Hospital with a large swelling behind his knee. Other surgeons declared the leg must be amputated above the thigh at once. Mr Hunter instead cut cleanly into the thigh and tied the main artery above the swelling, trusting smaller vessels to nourish the lower leg. Within six weeks the swelling shrank and the patient walked out with both legs whole.',
        provenance: 'Adapted from a contemporary surgical case report by Hunter’s assistant Everard Home describing the December 1785 operation at St George’s Hospital.',
        question_badge: 'Scientific Surgery',
        question: 'How does Source C prove that John Hunter’s scientific method saved lives and limbs?',
        model_answer:
          'Source C contrasts standard surgeons’ rush to amputate with Hunter’s calm, evidence-based decision to tie the thigh artery—drawn from his earlier anatomical experiments—saving both the coachman’s leg and his livelihood.',
        context:
          'Before anaesthetics and antiseptics, a thigh amputation killed roughly half of patients and left survivors unable to work as coachmen.',
        discussion_prompt:
          'Why might Everard Home, as Hunter’s own brother-in-law and assistant, present Hunter’s achievement especially favourably in Source C?',
      },
      {
        letter: 'D',
        title: 'Midwife Elizabeth Nihell Criticises Male "Man-Midwives" (1760)',
        type: 'text',
        quote:
          'These new men-midwives boast loudly of their steel instruments and fashionable learning, frightening honest mothers into abandoning experienced women who have safely delivered children for generations. Too often their clumsy iron forceps injure both infant and mother where patience and gentle hands alone were needed.',
        provenance: 'Adapted from Elizabeth Nihell, A Treatise on the Art of Midwifery, published in London, 1760.',
        question_badge: 'Unheard Voices',
        question: 'What does Source D reveal about how eighteenth-century medical changes affected female practitioners?',
        model_answer:
          'Source D shows experienced London midwife Elizabeth Nihell fighting back as male practitioners used formal training and fashionable forceps to take childbirth work away from women, arguing male intervention was not always safer.',
        context:
          'Elizabeth Nihell trained for two years at Paris’s famous Hôtel-Dieu maternity hospital and was one of the few eighteenth-century women able to publish a medical treatise in defence of female midwives.',
        discussion_prompt:
          'Why does pairing Source D with Source C give a more balanced picture of eighteenth-century medical progress?',
      },
      {
        letter: 'E',
        title: 'Mahogany Surgical Amputation Instrument Case (Archival Artefact)',
        type: 'image',
        image: '/images/aqa_health_people/l07_b5_surgical_instruments_case.jpg',
        image_alt: 'Open velvet-lined mahogany wooden surgical case containing bone saws, amputation knives, and metal tourniquets',
        caption:
          'Velvet-lined mahogany surgical amputation kit containing steel bone saws and knives—kept in absorbent cloth cases before sterilisation existed (Wellcome Collection, CC BY 4.0).',
        provenance: 'Surviving wooden and velvet-lined British surgical amputation set preserved in the Wellcome Collection.',
        question_badge: 'Limits of Hygiene',
        question: 'What can a historian deduce from the velvet lining and wooden handles of Source E?',
        model_answer:
          'While the finely crafted steel saws show high surgical skill, the porous wooden handles and plush velvet lining could never be boiled or sterilised, revealing why deadly bacteria clung to surgical tools before the late 1800s.',
        context:
          'Surgeons prized ornate ivory- and wood-handled instrument boxes as symbols of gentlemanly status, completely unaware they harboured lethal microbes.',
        discussion_prompt:
          'How would a surgical kit from 1900 look physically different from Source E?',
      },
    ],
    vocab: [
      { term: 'Company of Surgeons', definition: 'Independent professional guild formed in 1745 when London surgeons broke away from barbers; became the Royal College of Surgeons in 1800.' },
      { term: 'John Hunter', definition: 'Scottish Enlightenment anatomist and surgeon (1728–1793) who pioneered scientific surgery, built a 14,000-specimen museum, and trained Edward Jenner.' },
      { term: 'Scientific surgery', definition: 'Basing operations on careful anatomical knowledge, observation, and repeatable experiments rather than guesswork or habit.' },
      { term: 'Popliteal aneurysm', definition: 'A dangerous swelling of the artery behind the knee which John Hunter cured in 1785 by tying the thigh artery instead of amputating.' },
      { term: 'Hunterian Museum', definition: 'John Hunter’s extraordinary collection of nearly 14,000 human and animal specimens bought by Parliament for the Royal College of Surgeons.' },
      { term: 'Resurrection men', definition: 'Illegal eighteenth- and early nineteenth-century grave-robbers who dug up fresh corpses to sell to anatomy schools.' },
      { term: 'Anatomy Act', definition: 'The 1832 law allowing unclaimed workhouse bodies to be legally used for medical dissection, ending body-snatching.' },
      { term: 'Man-midwives', definition: 'Eighteenth-century male doctors using forceps who increasingly displaced traditional female midwives among wealthy families.' },
    ],
    vocab_cloze_text:
      'After breaking from barbers in 1745 to form the [Company of Surgeons], [John Hunter] pioneered [Scientific surgery] by curing a coachman’s [Popliteal aneurysm] without amputation. To build his [Hunterian Museum], London schools bought corpses from illegal [Resurrection men] until the 1832 [Anatomy Act], while formal colleges favoured [Man-midwives] over experienced female healers.',
    quiz: [
      { stage: 1, q: 'In what year did London surgeons split away from barbers to form the Company of Surgeons?', a: '1745', options: ['1745', '1665', '1800', '1847'], explanation: 'London surgeons broke from barbers in 1745 and won a royal charter as the Royal College of Surgeons in 1800.' },
      { stage: 1, q: 'What title did the Company of Surgeons receive by royal charter in 1800?', a: 'The Royal College of Surgeons', options: ['The Royal College of Surgeons', 'The British Medical Association', 'The Royal Society', 'The General Medical Council'], explanation: 'Becoming the Royal College of Surgeons in 1800 marked surgeons’ new professional status.' },
      { stage: 1, q: 'Where did eighteenth-century medical students gain vital practical clinical experience?', a: 'Walking the wards of new voluntary hospitals', options: ['Walking the wards of new voluntary hospitals', 'Inside medieval monasteries', 'Only by reading Galen in Latin', 'Working as apothecary apprentices alone'], explanation: 'Voluntary hospitals like Guy’s and St George’s let students watch real operations and patients.' },
      { stage: 1, q: 'Which British university became Europe’s premier practical medical school in the 1700s?', a: 'The University of Edinburgh', options: ['The University of Edinburgh', 'Padua University', 'Oxford University', 'Cambridge University'], explanation: 'Edinburgh led Europe in clinical hospital teaching and practical anatomy during the 1700s.' },
      { stage: 2, q: 'During which conflict did John Hunter gain crucial experience treating gunshot wounds?', a: 'The Seven Years’ War', options: ['The Seven Years’ War', 'The First World War', 'The Hundred Years’ War', 'The Boer War'], explanation: 'Serving as an army surgeon in the Seven Years’ War taught Hunter that probing deep bullets often did harm.' },
      { stage: 2, q: 'What condition behind a coachman’s knee did John Hunter famously cure in 1785?', a: 'A popliteal aneurysm', options: ['A popliteal aneurysm', 'Smallpox', 'Cholera', 'An anal fistula'], explanation: 'Hunter tied the main thigh artery above the aneurysm so smaller vessels fed the leg, saving it.' },
      { stage: 2, q: 'What animal observation helped John Hunter realise smaller vessels could reroute blood?', a: 'Experiments on growing deer antlers', options: ['Experiments on growing deer antlers', 'Dissecting medieval pigs', 'Watching frogs under microscopes', 'Injecting rabbits with mould'], explanation: 'Hunter’s experiments on deer antlers showed side blood vessels expanded when a main vessel was tied.' },
      { stage: 2, q: 'What risky surgical operation did Hunter’s 1785 breakthrough allow the coachman to avoid?', a: 'Amputation above the thigh', options: ['Amputation above the thigh', 'Trepanning the skull', 'Bloodletting with leeches', 'Cauterisation with boiling oil'], explanation: 'Avoiding thigh amputation saved both the coachman’s life and his ability to walk and earn wages.' },
      { stage: 3, q: 'Roughly how many human and animal specimens did John Hunter preserve in his collection?', a: 'Nearly 14,000 specimens', options: ['Nearly 14,000 specimens', 'Around 200 specimens', 'Exactly 1,000 specimens', 'Over 500,000 specimens'], explanation: 'Hunter’s Leicester Square collection held nearly 14,000 specimens, later bought for the Hunterian Museum.' },
      { stage: 3, q: 'Who were the "resurrection men" hired by eighteenth-century London anatomy schools?', a: 'Illegal grave-robbers supplying fresh corpses', options: ['Illegal grave-robbers supplying fresh corpses', 'Hospital watchmen guarding plague doors', 'Qualified university professors', 'Travelling sellers of patent pills'], explanation: 'Because only executed murderers could legally be dissected, schools bought dug-up bodies from resurrection men.' },
      { stage: 3, q: 'Which 1832 law finally ended grave-robbing by letting unclaimed workhouse bodies be dissected?', a: 'The Anatomy Act', options: ['The Anatomy Act', 'The Public Health Act', 'The Vaccination Act', 'The Poor Law'], explanation: 'Parliament’s 1832 Anatomy Act provided a legal supply of corpses for medical schools.' },
      { stage: 3, q: 'Which institution bought John Hunter’s 14,000-specimen museum after his death in 1793?', a: 'Parliament, for the Royal College of Surgeons', options: ['Parliament, for the Royal College of Surgeons', 'The Christian Church', 'The East India Company', 'Oxford University alone'], explanation: 'Parliament purchased Hunter’s collection to form the Hunterian Museum at the Royal College of Surgeons.' },
      { stage: 4, q: 'At which London voluntary hospital did John Hunter serve as surgeon and teacher from 1768?', a: 'St George’s Hospital', options: ['St George’s Hospital', 'Park Hospital', 'Scutari Hospital', 'Queen’s Hospital Sidcup'], explanation: 'Hunter taught hundreds of surgical pupils at St George’s Hospital alongside serving King George III.' },
      { stage: 4, q: 'What famous advice did John Hunter write to his former pupil Edward Jenner?', a: 'Why think? Why not try the experiment?', options: ['Why think? Why not try the experiment?', 'Never doubt Galen’s books', 'Speed is everything in surgery', 'Clean air cures all fevers'], explanation: 'Hunter’s motto "Don’t think, try" captured Enlightenment experimental science.' },
      { stage: 4, q: 'Who was John Hunter’s most famous British medical pupil?', a: 'Edward Jenner', options: ['Edward Jenner', 'William Harvey', 'Joseph Lister', 'Alexander Fleming'], explanation: 'Edward Jenner lived and studied with Hunter in London before inventing smallpox vaccination in 1796.' },
      { stage: 4, q: 'Which topics did John Hunter publish influential English medical books on?', a: 'Teeth, inflammation, blood, and gunshot wounds', options: ['Teeth, inflammation, blood, and gunshot wounds', 'Cholera pumps and sewers', 'Penicillin and X-rays', 'Astrology and urine wheels'], explanation: 'Hunter’s English-language surgical books raised scientific standards across Britain and America.' },
      { stage: 5, q: 'Why did eighteenth-century surgeons still have to amputate limbs in under two minutes?', a: 'They had no safe anaesthetics to stop pain and shock', options: ['They had no safe anaesthetics to stop pain and shock', 'Hospitals ran out of candles quickly', 'Royal rules timed every cut', 'Patients refused to lie still on purpose'], explanation: 'Without anaesthetics, speed was the only way to limit agony and lethal surgical shock.' },
      { stage: 5, q: 'Why did up to half of hospital surgery patients still die after operations in the 1700s?', a: 'Dirty coats and unwashed knives caused deadly infection', options: ['Dirty coats and unwashed knives caused deadly infection', 'Surgeons forgot human anatomy', 'Hospitals lacked beds', 'Patients refused herbal food'], explanation: 'Without Germ Theory or antiseptics, blood-encrusted frock coats and dirty instruments spread sepsis.' },
      { stage: 5, q: 'How did professionalisation in the 1700s affect female healers and midwives?', a: 'Women were barred from medical colleges and squeezed out', options: ['Women were barred from medical colleges and squeezed out', 'Women became half of all Royal College surgeons', 'Parliament paid female midwives salaries', 'Women opened Oxford medical schools'], explanation: 'Formal male guilds shut women out of qualifications while male man-midwives took wealthy births.' },
      { stage: 5, q: 'What steel instrument did eighteenth-century "man-midwives" use to deliver babies?', a: 'Steel forceps', options: ['Steel forceps', 'Thomas splints', 'Carbolic sprays', 'Chloroform inhalers'], explanation: 'Male accoucheurs used steel obstetric forceps, criticised by experienced female midwives like Elizabeth Nihell.' },
    ],
    exam_practice: {
      q2: {
        question: 'Explain the significance of John Hunter in the development of British surgery. [8 marks]',
        tier_l1: 'John Hunter was important because he saved a man’s leg in 1785 without cutting it off, collected 14,000 specimens, and taught Edward Jenner.',
        tier_l2: 'In the short term, John Hunter promoted scientific surgery through careful experimentation—saving a coachman’s leg from a popliteal aneurysm in 1785 and proving surgeons should not probe deep gunshot wounds—while building a 14,000-specimen anatomical museum. In the long term, Hunter trained hundreds of British surgeons at St George’s Hospital (including Edward Jenner) with his motto "Don’t think, try," transforming surgery from a rough trade into a respected scientific profession, even though pain and infection stayed unsolved until the 1800s.',
        tier_l4:
          '<p>John Hunter was hugely significant in turning British surgery from an apprentice-run craft into a respected scientific profession, with an impact that deepened from his own lifetime into the nineteenth century. In the short term (1748–1793), Hunter replaced surgical habit with the <strong>scientific method</strong>. Drawing on battlefield experience in the Seven Years’ War and hundreds of dissections, he demonstrated that careful observation could save limbs and lives. Most famously, in 1785 he cured a coachman’s popliteal aneurysm by tying the main thigh artery rather than performing a deadly amputation—applying knowledge gained from animal experiments on deer antlers. Simultaneously, he assembled nearly 14,000 preserved specimens in his Leicester Square museum, giving British doctors an unprecedented comparative library of healthy and diseased anatomy. Even so, his immediate impact on survival had clear limits: without anaesthetics or antiseptics, up to half of hospital surgery patients still died of shock and infection.</p><p>In the longer term, Hunter’s greatest significance lay in institutional status and education. Following the 1745 split from barbers, Hunter’s election to the Royal Society, appointment as Surgeon to King George III, and published English treatises on blood, teeth, and gunshot wounds proved surgery required scientific intellect—paving the way for the <strong>Royal College of Surgeons (1800)</strong> and Parliament buying his Hunterian Museum. Crucially, at St George’s Hospital he trained hundreds of British and American surgeons, urging pupils like <strong>Edward Jenner</strong>: "Why think? Why not try the experiment?" That experimental mindset directly inspired Jenner’s 1796 smallpox vaccine and the nineteenth-century surgical revolution of Simpson and Lister.</p>',
      },
      q1: {
        sourceRef: 'A',
        question: 'How useful is Source A to a historian studying changes in eighteenth-century medical thinking? Explain your answer using Source A and your contextual knowledge. [8 marks]',
        tier_l1: 'Source A is useful because John Hunter tells Edward Jenner to stop just thinking and try the experiment instead.',
        tier_l2: 'Source A is useful because John Hunter urges Edward Jenner to test his ideas directly by repeating experiments on hedgehogs rather than guessing, illustrating the Enlightenment scientific method. From contextual knowledge, Hunter trained hundreds of surgeons at St George’s Hospital and used experiments to cure an aneurysm in 1785, while Jenner applied this experimental spirit to cowpox vaccination in 1796. As a genuine private letter from 1775, it gives candid insight into Hunter’s teaching, though it does not show how widespread quackery or dirty surgical habits still remained.',
        tier_l4:
          '<p>Source A is highly useful to a historian studying changes in eighteenth-century medical thinking because its content captures the very essence of the Enlightenment <strong>scientific method</strong> replacing blind reliance on ancient books. Writing about biological observations on hedgehogs, John Hunter challenges his former pupil: "why think? Why not try the experiment?" and urges him to "repeat all the experiments" to find proof. From contextual knowledge, this exact mindset defined Hunter’s <strong>scientific surgery</strong>—seen when he used anatomical experiments to tie a coachman’s thigh artery in 1785 rather than amputating—and directly inspired <strong>Edward Jenner</strong> to conduct his famous 1796 cowpox vaccination trials on James Phipps and twenty-three further cases before publishing in 1798.</p><p>The provenance of Source A makes it especially trustworthy. Written as a private, informal letter in August 1775 from Hunter in London to his trusted ex-student Jenner in Gloucestershire—never intended for public self-promotion—it offers unguarded evidence that experimental testing was a genuine daily habit among Britain’s leading scientific network, not mere rhetoric. However, at its 1775 date, Source A reflects only an elite scientific vanguard linked to the Royal Society and London’s voluntary hospitals. It does not reveal the continuing realities of eighteenth-century medicine for ordinary Britons: booming unregulated <strong>quackery</strong>, painful operations without anaesthetics, high hospital infection rates, or the exclusion of experienced female healers from male surgical colleges.</p><p>Overall, Source A is extraordinarily useful for illuminating the experimental spirit driving eighteenth-century scientific progress, provided historians balance it against slower everyday clinical realities.</p>',
      },
    },
    four_corners: {
      prompt: 'What was John Hunter’s single greatest legacy to British medicine?',
      corners: [
        { label: 'Scientific Surgery', text: 'Proving in 1785 that anatomical experiments could save limbs instead of rushing into deadly amputations.' },
        { label: 'Mentoring Pioneers', text: 'Training hundreds of British surgeons—above all Edward Jenner—with his rule "Don’t think, try."' },
        { label: 'The Hunterian Museum', text: 'Preserving 14,000 human and animal specimens so generations of doctors could study real disease.' },
        { label: 'Raising Surgical Status', text: 'Helping elevate surgeons from barber-craftsmen into the respected Royal College of Surgeons (1800).' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 8 (KT 2.4): Prevention of Disease: Edward Jenner & Smallpox Vaccination
  // ==========================================================================
  {
    id: 'lesson_2_4',
    num: '08',
    ktNum: 2,
    prefix: 'KT 2.4',
    thematic_strand: 'Disease & Infection',
    title: 'KT 2.4: Prevention of Disease: Edward Jenner, Smallpox Vaccination & Public Opposition',
    enquiry: 'Why did Edward Jenner’s smallpox vaccine face fierce opposition before transforming global health?',
    datesBadge: '1717–1871',
    topicLabel: 'Part 2 (KT2): The Beginnings of Change, c1500–c1800',
    specification_anchor:
      '2.4 Prevention of disease: Smallpox inoculation (Lady Mary Wortley Montagu) and Edward Jenner’s 1796 cowpox vaccination; Opposition to vaccination, Royal Jennerian Society, and the 1853 compulsory Vaccination Act.',
    learning_objective:
      'Explain the shift from Lady Mary Wortley Montagu’s smallpox inoculation to Edward Jenner’s 1796 cowpox vaccination, evaluate opposition to vaccination, and explain the impact of the Royal Jennerian Society and the 1853 compulsory Vaccination Act.',
    banner_image: '/images/aqa_health_people/l08_banner_jenner_vaccination.jpg',
    banner_caption:
      'Painting by Ernest Board depicting Dr Edward Jenner vaccinating eight-year-old James Phipps with cowpox in May 1796 (Wellcome Collection, CC BY 4.0).',
    bridges: ['Montagu’s Inoculation', 'Jenner’s 1796 Trial', 'Fierce Opposition', 'Royal Jennerian Soc.', '1853 Compulsory Act'],
    stages: [
      {
        stage: 1,
        date: '1717–1790',
        title: 'Smallpox & Lady Mary Wortley Montagu',
        vss_heading: 'Smallpox & Montagu’s Inoculation',
        tag: '🌍 OTTOMAN INOCULATION',
        actor: 'Lady Mary Wortley Montagu (1689–1762) & Inoculators',
        trigger: 'Terrifying smallpox epidemics prompting British adoption of Turkish variolation (inoculation).',
        desc: 'smallpox • inoculation • Lady Mary Wortley Montagu • Constantinople (1717) • live smallpox risks',
        connective: 'Introduced Britain’s first real preventative protection against smallpox, yet remained costly and dangerously unpredictable.',
        question: 'How did Lady Mary Montagu bring inoculation to Britain, and why was it risky?',
        level_4:
          'Having survived smallpox herself, Lady Mary Wortley Montagu witnessed Turkish variolation in 1717 and brought smallpox inoculation to London in 1721, yet scratching live smallpox pus into arms could still kill patients or spark fresh outbreaks.',
        image: '/images/aqa_health_people/l08_b1_lady_mary_montagu.jpg',
        image_alt: 'Stipple engraving portrait of aristocrat and writer Lady Mary Wortley Montagu',
        caption:
          'Lady Mary Wortley Montagu (1689–1762), who brought smallpox inoculation from Ottoman Turkey to Britain in 1721 (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'balance',
          kicker: 'SMALLPOX INOCULATION (VARIOLATION)',
          leftTitle: 'MAJOR BREAKTHROUGH',
          leftPoints: ['Brought from Turkey 1717', 'Protected rich families', 'First smallpox defence'],
          rightTitle: 'SERIOUS DANGERS',
          rightPoints: ['Used live smallpox pus', '1 in 50 died from dose', 'Could start epidemics'],
        },
        vss_stat: '30% Fatality • 1721 London Trial',
        vss_html:
          '<strong>Lady Mary Wortley Montagu</strong> brought Turkish <strong>smallpox inoculation</strong> to Britain in 1721, though live pus remained dangerous.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In eighteenth-century Britain, <strong>smallpox</strong> was the most feared killer of all. Sweeping across rich palaces and poor slums alike, it killed roughly thirty per cent of victims and left survivors blind or scarred for life. Scarred herself, aristocratic writer <strong>Lady Mary Wortley Montagu</strong> visited Constantinople in 1717. There she watched elderly Turkish women protect children through <strong>smallpox inoculation</strong> (variolation), scratching mild smallpox pus into healthy arms.',
          '<span class="para-ref">[1.2]</span> Returning to London during the 1721 outbreak, Montagu had her own daughter inoculated before sceptical royal doctors. Soon wealthy families—including the royal family—adopted inoculation, and practitioners like Thomas Dimsdale made fortunes. Yet inoculation remained expensive and perilous: because it used live smallpox, around one in fifty patients died, and isolated patients could accidentally trigger full-blown village epidemics.',
        ],
      },
      {
        stage: 2,
        date: '14 May 1796',
        title: 'Edward Jenner’s 1796 Cowpox Vaccination',
        vss_heading: 'Edward Jenner’s 1796 Vaccination',
        tag: '🐄 WORLD’S FIRST VACCINE',
        actor: 'Dr Edward Jenner, Sarah Nelmes & James Phipps',
        trigger: 'Testing country folklore through Hunter’s experimental method to prove mild cowpox prevented deadly smallpox.',
        desc: 'Edward Jenner • 1796 cowpox vaccination • Sarah Nelmes • James Phipps • Inquiry (1798) • vacca',
        connective: 'Created the world’s first safe vaccine using mild cowpox rather than live smallpox, opening a new era in disease prevention.',
        question: 'How did Edward Jenner discover and test cowpox vaccination in 1796?',
        level_4:
          'In May 1796, Gloucestershire doctor Edward Jenner infected eight-year-old James Phipps with cowpox pus from milkmaid Sarah Nelmes, then proved six weeks later that live smallpox could no longer infect him, publishing his Inquiry in 1798.',
        image: '/images/aqa_health_people/l08_b2_sarah_nelmes_cowpox.jpg',
        image_alt: '1798 hand-coloured engraving from Edward Jenner Inquiry showing cowpox pustules on the hand of Gloucestershire milkmaid Sarah Nelmes',
        caption:
          'Plate from Edward Jenner’s 1798 Inquiry depicting cowpox blisters on the hand of milkmaid Sarah Nelmes, source of the 1796 vaccination matter (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'photo',
        vss_stat: '14 May 1796 • 23 Verified Cases',
        vss_html:
          '<strong>Edward Jenner</strong> tested <strong>1796 cowpox vaccination</strong> on James Phipps using Sarah Nelmes’s cowpox, proving safe immunity.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Gloucestershire country doctor <strong>Edward Jenner</strong>—trained in London by John Hunter—noticed local folklore claiming milkmaids who caught harmless cowpox from cows never caught deadly smallpox. Remembering Hunter’s rule to test ideas carefully, Jenner ran a bold experiment on 14 May 1796. He took mild cowpox pus from blisters on milkmaid <strong>Sarah Nelmes’s</strong> hand and scratched it into the arm of eight-year-old <strong>James Phipps</strong>.',
          '<span class="para-ref">[2.2]</span> Phipps developed a mild fever and quickly recovered. Six weeks later, Jenner deliberately exposed Phipps to live smallpox pus—and repeated the test months later. The boy never caught smallpox. After testing twenty-three more cases (including his own baby son), Jenner published his findings in 1798, coining the word <strong>"vaccination"</strong> from <em>vacca</em>, the Latin word for cow.',
        ],
      },
      {
        stage: 3,
        date: '1798–1820',
        title: 'Opposition to Vaccination: Doctors & Fear',
        vss_heading: 'Opposition to Jenner’s Vaccine',
        tag: '😠 FIERCE BACKLASH',
        actor: 'Inoculators, Conservative Doctors, Clergy & James Gillray',
        trigger: 'Financial self-interest, religious disgust at animal matter, and Jenner’s inability to explain how immunity worked.',
        desc: 'opposition to vaccination • inoculators’ profits • Royal Society doubts • Gillray 1802 cartoon • no germ theory',
        connective: 'Delayed rapid adoption across Britain because Jenner had proved vaccination worked without knowing the scientific reason why.',
        question: 'Why did Jenner’s cowpox vaccination face such fierce opposition?',
        level_4:
          'Opposition came from inoculators fearing lost income, clergy calling animal pus ungodly, cartoons like Gillray’s (1802) mocking cow-sprouting victims, poor storage ruining samples, and the Royal Society doubting Jenner because he could not explain how it worked.',
        image: '/images/aqa_health_people/l08_b3_gillray_cow_pock_1802.jpg',
        image_alt: '1802 satirical hand-coloured etching by James Gillray titled The Cow-Pock showing Dr Edward Jenner vaccinating terrified patients from whom miniature cows sprout',
        caption:
          'James Gillray, "The Cow-Pock—or—the Wonderful Effects of the New Inoculation!" (1802), lampooning public fears of injecting animal matter (Wellcome Collection, Public Domain).',
        vss_mode: 'photo',
        vss_stat: '1802 Gillray Cartoon • No Germ Proof Yet',
        vss_html:
          '<strong>Opposition to vaccination</strong> came from profit-protecting inoculators, religious fears, Gillray’s satire, and Jenner’s inability to explain how it worked.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Despite its brilliance, Jenner’s breakthrough met intense <strong>opposition to vaccination</strong>. First, London’s wealthy smallpox inoculators launched bitter attacks because cheap cowpox threatened to wipe out their lucrative businesses. Second, religious critics protested that injecting animal disease into God’s human creation was unnatural and sinful. In 1802, satirist <strong>James Gillray</strong> captured public terror in a famous cartoon showing vaccinated patients sprouting tiny cows from their arms and noses.',
          '<span class="para-ref">[3.2]</span> Scientific doubts ran deep too. The prestigious Royal Society initially refused to publish Jenner’s paper because he was a mere country doctor who could not explain <em>why</em> cowpox stopped smallpox. Microbes remained undiscovered for another sixty years. Worse still, early doctors occasionally mixed up cowpox with live smallpox or used dirty lancets, causing accidental deaths that fuelled public distrust.',
        ],
      },
      {
        stage: 4,
        date: '1802–1840',
        title: 'Parliament & the Royal Jennerian Society',
        vss_heading: 'Royal Jennerian Society (1803)',
        tag: '🏛️ STATE BACKING',
        actor: 'Parliament, Royal Jennerian Society & European Monarchs',
        trigger: 'Clear proof of falling smallpox deaths persuading Parliament and charities to back free vaccination.',
        desc: 'Parliamentary grants (£10,000 & £20,000) • Royal Jennerian Society (1803) • 1840 Vaccination Act • inoculation banned',
        connective: 'Marked Britain’s first major government intervention funding preventative medicine for ordinary citizens.',
        question: 'How did the Royal Jennerian Society and Parliament help vaccination spread?',
        level_4:
          'Parliament awarded Jenner £30,000 in grants, the Royal Jennerian Society (1803) vaccinated 12,000 Londoners in eighteen months, Napoleon vaccinated his army, and the 1840 Vaccination Act banned risky inoculation and funded free vaccines.',
        image: '/images/aqa_health_people/l08_b4_vaccination_dispensary.jpg',
        image_alt: 'Nineteenth-century French chromolithograph showing Dr Edward Jenner vaccinating children at a busy public vaccination dispensary',
        caption:
          'Nineteenth-century print celebrating public vaccination clinics modelled on London’s Royal Jennerian Society (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'flow',
          kicker: 'FROM COUNTRY TRIAL TO NATIONAL POLICY',
          steps: [
            { label: '1802–07', sub1: 'Parliament grants', sub2: '£30,000 to Jenner' },
            { label: '1803 Soc.', sub1: 'Royal Jennerian', sub2: '12,000 vaccinated' },
            { label: '1840 Act', sub1: 'Inoculation banned', sub2: 'Free infant doses' },
          ],
        },
        vss_stat: '£30,000 Grants • 1840 Free Act',
        vss_html:
          'Parliament’s £30,000 grants, the <strong>Royal Jennerian Society</strong> (1803), and the 1840 Act turned vaccination into free public policy.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Over time, undeniable results won over powerful allies. Impressed by plummeting smallpox rates, Parliament granted Jenner £10,000 in 1802 and a further £20,000 in 1807 to open a national clinic. In 1803, royal patrons and London doctors launched the <strong>Royal Jennerian Society</strong> to vaccinate poor families free. Within eighteen months it vaccinated over 12,000 people and slashed London smallpox deaths by two-thirds.',
          '<span class="para-ref">[4.2]</span> Abroad, Emperor Napoleon vaccinated the entire French army in 1805 and Spain shipped cowpox across the Atlantic. Back in Britain, a deadly smallpox epidemic in 1837–1840 finally pushed Parliament to act decisively. The <strong>1840 Vaccination Act</strong> outlawed dangerous smallpox inoculation completely and provided free cowpox vaccinations for infants through local Poor Law unions.',
        ],
      },
      {
        stage: 5,
        date: '1853–1980',
        title: '1853 Compulsory Act & Global Legacy',
        vss_heading: '1853 Compulsory Act & Legacy',
        tag: '⚖️ COMPULSORY HEALTH',
        actor: 'British Parliament, Anti-Vaccination League & WHO',
        trigger: 'Making infant vaccination legally compulsory despite fierce protests over personal liberty.',
        desc: '1853 compulsory Vaccination Act • fines • Anti-Vaccination League • 1871 enforcement • WHO eradication (1980)',
        connective: 'Proved government enforcement could defeat a historic killer—and inspired Pasteur’s nineteenth-century vaccines.',
        question: 'Why was the 1853 compulsory Vaccination Act a major public health turning point?',
        level_4:
          'The 1853 compulsory Vaccination Act made infant vaccination mandatory for the first time, breaking laissez-faire; despite Anti-Vaccination League protests, stricter 1871 enforcement slashed UK deaths and launched global eradication (1980).',
        image: '/images/aqa_health_people/l08_b5_compulsory_vaccination_calf.jpg',
        image_alt: '1882 Illustrated London News wood engraving showing doctors taking fresh cowpox lymph from a calf to vaccinate infants safely',
        caption:
          'Taking fresh cowpox lymph directly from a calf in London (1882) to supply safe, uncontaminated vaccines under British public health law (Wellcome Collection, CC BY 4.0).',
        vss_mode: 'caviglioli_svg',
        svgConfig: {
          type: 'gauge',
          percent: 95,
          statText: '1853',
          gaugeLabel: 'LAW',
          ringColor: '#047857',
          fromTitle: 'COMPULSORY INFANT VACCINE',
          fromSub: '1853 Act + 1871 strict enforcement',
          toTitle: 'SMALLPOX DEFEATED',
          toSub: 'UK deaths plunged; eradicated 1980',
        },
        vss_stat: '1853 Compulsory • Eradicated Globally 1980',
        vss_html:
          'The <strong>1853 compulsory Vaccination Act</strong> broke laissez-faire, slashed British smallpox deaths, and launched the path to global eradication.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Many parents still avoided free clinics, so Parliament passed the <strong>1853 compulsory Vaccination Act</strong>. It legally required every British infant to be vaccinated against smallpox or face fines. It was an early crack in Victorian <em>laissez-faire</em>—forcing citizens to accept medical intervention for the common good. Angry campaigners formed the Anti-Vaccination League, protesting that the state had no right to invade family liberty.',
          '<span class="para-ref">[5.2]</span> Initially local officials rarely enforced fines until the 1871 Vaccination Act appointed dedicated Vaccination Officers. Once enforced rigorously, British smallpox deaths plummeted dramatically. Jenner’s vaccine remained a one-off triumph until Louis Pasteur’s Germ Theory finally explained immunity in the 1870s. Yet Jenner’s discovery ultimately enabled the World Health Organization to declare smallpox completely eradicated worldwide in 1980.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Lady Mary Wortley Montagu Describes Turkish Inoculation (1 April 1717)',
        type: 'text',
        quote:
          'The small-pox, so fatal and so general amongst us, is here entirely harmless by the invention of ingrafting. There is a set of old women who make it their business to perform the operation every autumn. They open a vein with a large needle and put into it as much venom as can lie upon the head of her needle. Thousands undergo this operation every year, and there is no example of any one that has died in it.',
        provenance: 'Adapted from a letter written by Lady Mary Wortley Montagu from Adrianople (Ottoman Empire) to her friend Sarah Chiswell in England, 1 April 1717.',
        question_badge: 'Cultural Exchange',
        question: 'How does Source A show the importance of international communication in tackling smallpox?',
        model_answer:
          'Source A shows Lady Mary Wortley Montagu observing experienced Ottoman women safely practising variolation in Turkey and writing eagerly to England, demonstrating how overseas travel and letters brought Britain its first protection against smallpox.',
        context:
          'Montagu’s glowing letter slightly overstated safety—later British inoculations still killed around 1 in 50—yet her determination persuaded London doctors to trial variolation in 1721.',
        discussion_prompt:
          'Why were male British physicians initially reluctant to trust a procedure learned from "a set of old women" in the Ottoman Empire?',
      },
      {
        letter: 'B',
        title: 'First-Edition Title Page of Edward Jenner’s 1798 Inquiry',
        type: 'image',
        image: '/images/aqa_health_people/l08_s2_jenner_1798_inquiry.jpg',
        image_alt: '1798 printed title page of Edward Jenner An Inquiry into the Causes and Effects of the Variolae Vaccinae known by the name of the Cow Pox',
        caption:
          'Title page of Edward Jenner’s self-published 1798 book An Inquiry into the Causes and Effects of the Variolae Vaccinae (Wellcome Collection, CC BY 4.0).',
        provenance: 'Title page of Dr Edward Jenner’s medical pamphlet printed in London, 1798.',
        question_badge: 'Communication & Print',
        question: 'Why did Edward Jenner publish Source B privately in 1798 instead of in the Royal Society’s journal?',
        model_answer:
          'Because the Royal Society initially rejected his paper due to scepticism and lack of a scientific explanation for how cowpox worked, Jenner paid to print his own short, illustrated English book so doctors and the public could read his twenty-three cases directly.',
        context:
          'Within five years, Jenner’s 1798 pamphlet was translated into French, German, Spanish, and Italian, accelerating vaccination across Europe.',
        discussion_prompt:
          'How did print communication help Jenner overcome opposition from elite London medical societies?',
      },
      {
        letter: 'C',
        title: 'Satirical Print: Jenner & Colleagues Driving Away Three Anti-Vaccinators (1808)',
        type: 'image',
        image: '/images/aqa_health_people/l08_s3_antivax_satire.jpg',
        image_alt: '1808 British hand-coloured satirical engraving by Isaac Cruikshank showing Edward Jenner and two colleagues standing over corpses while driving away three fleeing anti-vaccination doctors',
        caption:
          'Isaac Cruikshank’s 1808 print "Vaccination against Small-Pox", showing Jenner and two allies defeating rival anti-vaccination inoculators (Wellcome Collection, Public Domain).',
        provenance: 'Hand-coloured satirical etching by Isaac Cruikshank, London, 1808.',
        question_badge: 'AQA Visual Utility',
        question: 'How useful is Source C to a historian studying the debate over vaccination in early nineteenth-century Britain?',
        model_answer:
          'Source C is very useful because it shows that satirical prints did not only mock Jenner (like Gillray in 1802); by 1808 supporters were publicly attacking profit-driven inoculators as enemies of progress while Jenner’s medical reputation grew.',
        context:
          'By 1808 Parliament had awarded Jenner £30,000 in grants and the Royal Jennerian Society had dramatically lowered London smallpox deaths.',
        discussion_prompt:
          'Compare Source C (1808) with James Gillray’s 1802 Cow-Pock cartoon: how had public debate shifted in just six years?',
      },
      {
        letter: 'D',
        title: 'Petition Against the Compulsory Vaccination Acts (Leicester, 1885)',
        type: 'text',
        quote:
          'We, working parents of Leicester, protest solemnly against the cruel fines and prison sentences laid upon honest citizens who refuse to let state officials cut their healthy infants’ arms. We cherish our children’s lives as dearly as any politician in Westminster, and demand freedom of conscience rather than medical tyranny.',
        provenance: 'Adapted from a public rally resolution of the Leicester Anti-Vaccination League protesting compulsory Vaccination Acts, March 1885.',
        question_badge: 'Public Liberty vs State',
        question: 'Why did thousands of working-class parents in towns like Leicester oppose compulsory vaccination?',
        model_answer:
          'Source D reveals that many ordinary parents resented heavy fines and imprisonment as "medical tyranny" invading family freedom—especially when poorly sterilised lancets or contaminated arm-to-arm lymph sometimes caused real infections.',
        context:
          'Over 100,000 protesters marched in Leicester in March 1885, eventually forcing Parliament in 1898 to add a "conscientious objector" clause.',
        discussion_prompt:
          'Should governments force citizens to accept life-saving vaccines, or protect individual freedom of choice?',
      },
      {
        letter: 'E',
        title: 'Dr William Woodville Reports Early Vaccination Results in London (1799)',
        type: 'text',
        quote:
          'At the Smallpox and Inoculation Hospital in St Pancras, I have inoculated over five hundred patients with cowpox matter. Yet several patients developed severe smallpox-like rashes—not because cowpox itself failed, I later discovered, but because my hospital wards were already saturated with live smallpox cases that accidentally contaminated my lancets.',
        provenance: 'Adapted from Dr William Woodville’s clinical observations at London’s Smallpox Hospital, 1799.',
        question_badge: 'Experimental Limits',
        question: 'How does Source E explain why early vaccination trials sometimes frightened the British public?',
        model_answer:
          'Source E shows that even well-meaning London doctors accidentally contaminated cowpox matter with live smallpox inside crowded wards, causing severe rashes and deaths that gave Jenner’s critics ammunition.',
        context:
          'Jenner had to write urgently to Woodville explaining that contaminated lancets—not cowpox—caused the rashes, proving how hard vaccination was to standardise before Germ Theory.',
        discussion_prompt:
          'Why was Jenner’s discovery of vaccination almost impossible to copy for other diseases like cholera or TB in 1799?',
      },
    ],
    vocab: [
      { term: 'Smallpox', definition: 'Deadly viral disease that killed around 30% of eighteenth-century victims and scarred or blinded survivors.' },
      { term: 'Inoculation', definition: 'Scratching live pus from a mild smallpox sore into a healthy arm (variolation) to build immunity; effective yet risky.' },
      { term: 'Lady Mary Wortley Montagu', definition: 'British aristocrat who observed Turkish variolation in 1717 and introduced smallpox inoculation to London in 1721.' },
      { term: 'Edward Jenner', definition: 'Gloucestershire doctor (1749–1823) who proved cowpox vaccination prevented smallpox on James Phipps in 1796.' },
      { term: 'Vaccination', definition: 'Infecting a person with harmless cowpox (from Latin vacca, cow) to create safe lifelong immunity against deadly smallpox.' },
      { term: 'Royal Jennerian Society', definition: 'Charity founded in London in 1803 that vaccinated over 12,000 poor citizens in eighteen months, slashing smallpox deaths.' },
      { term: 'Compulsory Vaccination Act', definition: 'The 1853 law legally requiring all British infants to be vaccinated against smallpox, breaking Victorian laissez-faire.' },
      { term: 'Anti-Vaccination League', definition: 'Victorian protest movement opposing compulsory vaccination fines as state interference in personal and parental liberty.' },
    ],
    vocab_cloze_text:
      'Before 1796, [Lady Mary Wortley Montagu] brought Turkish [Inoculation] to fight deadly [Smallpox], yet live pus remained risky. In 1796, [Edward Jenner] pioneered safe cowpox [Vaccination]. Supported by London’s [Royal Jennerian Society], Parliament passed the 1853 [Compulsory Vaccination Act], sparking protests from the [Anti-Vaccination League] before smallpox deaths plunged.',
    quiz: [
      { stage: 1, q: 'Roughly what percentage of eighteenth-century victims did smallpox kill?', a: 'Roughly thirty per cent', options: ['Roughly thirty per cent', 'Only two per cent', 'Ninety-five per cent', 'Under five per cent'], explanation: 'Smallpox killed around 30% of sufferers and left survivors severely scarred or blinded.' },
      { stage: 1, q: 'Where did Lady Mary Wortley Montagu witness smallpox inoculation in 1717?', a: 'Constantinople', options: ['Constantinople', 'Padua in Italy', 'Paris in France', 'Edinburgh in Scotland'], explanation: 'Montagu watched elderly Turkish women safely performing variolation in Constantinople and brought it to London in 1721.' },
      { stage: 1, q: 'Why was eighteenth-century smallpox inoculation still dangerous?', a: 'It used live smallpox, killing about 1 in 50 patients', options: ['It used live smallpox, killing about 1 in 50 patients', 'It used cowpox that never worked', 'It required major leg surgery', 'It contained toxic mercury'], explanation: 'Because variolation used live smallpox pus, patients could die or spark fresh village epidemics.' },
      { stage: 1, q: 'In what year did Lady Mary Wortley Montagu have her daughter inoculated before London doctors?', a: '1721', options: ['1721', '1796', '1665', '1840'], explanation: 'Montagu proved inoculation publicly in London during the 1721 smallpox outbreak.' },
      { stage: 2, q: 'From which Gloucestershire milkmaid did Edward Jenner take cowpox pus on 14 May 1796?', a: 'Sarah Nelmes', options: ['Sarah Nelmes', 'Hannah Greener', 'Elizabeth Nihell', 'Mary Seacole'], explanation: 'Jenner collected mild cowpox matter from blisters on milkmaid Sarah Nelmes’s hand.' },
      { stage: 2, q: 'Who was the eight-year-old boy Edward Jenner vaccinated against smallpox in May 1796?', a: 'James Phipps', options: ['James Phipps', 'Jamie Greenlees', 'Albert Alexander', 'Thomas Coram'], explanation: 'Jenner infected James Phipps with cowpox, then proved six weeks later that live smallpox could not harm him.' },
      { stage: 2, q: 'From which Latin word did Edward Jenner coin the term "vaccination"?', a: 'Vacca, the Latin word for cow', options: ['Vacca, the Latin word for cow', 'Vena, the Latin word for vein', 'Virus, the Latin word for poison', 'Vita, the Latin word for life'], explanation: 'Jenner named his discovery vaccination after vacca (cow) in his 1798 Inquiry.' },
      { stage: 2, q: 'How many additional test cases did Edward Jenner check before publishing his 1798 Inquiry?', a: 'Twenty-three more cases', options: ['Twenty-three more cases', 'Only James Phipps alone', 'Two hundred soldiers', 'Five hundred mice'], explanation: 'Following John Hunter’s experimental method, Jenner verified 23 further cases including his own baby son.' },
      { stage: 3, q: 'Why did established London smallpox inoculators attack Edward Jenner fiercely?', a: 'Cheap cowpox threatened their profitable businesses', options: ['Cheap cowpox threatened their profitable businesses', 'They already had a better vaccine', 'They wanted free state healthcare', 'They supported the Royal Jennerian Society'], explanation: 'Inoculators earned huge fees from wealthy families and feared losing their livelihood.' },
      { stage: 3, q: 'Which famous 1802 cartoonist mocked vaccination by drawing patients sprouting tiny cows?', a: 'James Gillray', options: ['James Gillray', 'John Leech', 'Hans Holbein', 'Jan Steen'], explanation: 'James Gillray’s 1802 Cow-Pock cartoon captured religious and popular fears of animal matter.' },
      { stage: 3, q: 'Why did the Royal Society initially refuse to publish Edward Jenner’s findings?', a: 'Jenner could not scientifically explain why cowpox worked', options: ['Jenner could not scientifically explain why cowpox worked', 'Jenner refused to write in English', 'Smallpox had already vanished', 'The king banned cowpox experiments'], explanation: 'With Germ Theory sixty years away, Jenner proved vaccination worked without knowing how immunity functioned.' },
      { stage: 3, q: 'What practical mistake by early vaccinators caused accidental deaths and public distrust?', a: 'Mixing cowpox with live smallpox or using dirty lancets', options: ['Mixing cowpox with live smallpox or using dirty lancets', 'Using boiling oil on infants', 'Testing vaccines on frogs', 'Refusing to charge rich fees'], explanation: 'Contaminated lancets inside smallpox hospitals accidentally spread live smallpox.' },
      { stage: 4, q: 'How much total grant money did Parliament award Edward Jenner between 1802 and 1807?', a: '£30,000 in Parliamentary grants', options: ['£30,000 in Parliamentary grants', '£500 total', 'Nothing at all', '£1 million'], explanation: 'Parliament awarded Jenner £10,000 in 1802 and £20,000 in 1807 to open a national vaccination clinic.' },
      { stage: 4, q: 'How many Londoners did the Royal Jennerian Society (1803) vaccinate in its first eighteen months?', a: 'Over 12,000 people', options: ['Over 12,000 people', 'Around 200 people', 'Over one million people', 'Exactly 500 people'], explanation: 'The Royal Jennerian Society vaccinated 12,000 people free in 18 months, cutting London smallpox deaths by two-thirds.' },
      { stage: 4, q: 'Which European ruler ordered his entire army vaccinated against smallpox in 1805?', a: 'Emperor Napoleon', options: ['Emperor Napoleon', 'King Henry VIII', 'Kaiser Wilhelm II', 'King Edward III'], explanation: 'Napoleon vaccinated the French army in 1805 while Spain carried cowpox across the Atlantic.' },
      { stage: 4, q: 'What two major steps did Britain’s 1840 Vaccination Act take?', a: 'Banned smallpox inoculation and funded free infant vaccination', options: ['Banned smallpox inoculation and funded free infant vaccination', 'Fined all parents immediately', 'Closed voluntary hospitals', 'Made doctors join the NHS'], explanation: 'Following an 1837–40 epidemic, the 1840 Act outlawed risky variolation and made vaccination free for babies.' },
      { stage: 5, q: 'What did Britain’s 1853 compulsory Vaccination Act legally require for the first time?', a: 'Every British infant had to be vaccinated against smallpox', options: ['Every British infant had to be vaccinated against smallpox', 'Only soldiers had to be vaccinated', 'Only rich families could buy vaccines', 'Doctors had to use carbolic acid'], explanation: 'The 1853 Act made infant vaccination compulsory under threat of fines, cracking Victorian laissez-faire.' },
      { stage: 5, q: 'Which protest group opposed the compulsory Vaccination Acts as interference in family liberty?', a: 'The Anti-Vaccination League', options: ['The Anti-Vaccination League', 'The British Medical Association', 'The Dirty Party', 'The Royal Society'], explanation: 'Protesters in the Anti-Vaccination League objected to state fines and prison terms for refusing vaccination.' },
      { stage: 5, q: 'Which 1871 law made compulsory vaccination genuinely effective across Britain?', a: 'The 1871 Vaccination Act appointing Vaccination Officers', options: ['The 1871 Vaccination Act appointing Vaccination Officers', 'The 1875 Public Health Act', 'The 1832 Anatomy Act', 'The 1911 National Insurance Act'], explanation: 'Appointing paid Vaccination Officers in 1871 enforced the 1853 law rigorously and slashed UK deaths.' },
      { stage: 5, q: 'In what year did the World Health Organization declare smallpox completely eradicated worldwide?', a: '1980', options: ['1980', '1853', '1948', '1918'], explanation: 'Edward Jenner’s 1796 breakthrough ultimately led to global smallpox eradication in 1980.' },
    ],
    exam_practice: {
      q1: {
        sourceRef: 'C',
        question: 'How useful is Source C to a historian studying public reactions to Edward Jenner’s vaccination in the early 1800s? Explain your answer using Source C and your contextual knowledge. [8 marks]',
        tier_l1: 'Source C is useful because it shows Edward Jenner chasing away three doctors who did not like his smallpox vaccine.',
        tier_l2: 'Source C is useful because it shows Edward Jenner and his colleagues triumphantly driving away three rival anti-vaccination doctors, demonstrating that opposition came fiercely from medical rivals as well as the public. From contextual knowledge, smallpox inoculators attacked Jenner to protect their profitable trade, while Gillray’s 1802 cartoon mocked cowpox fears. As a pro-Jenner satirical etching from 1808, its exaggerations show shifting public opinion after Parliament’s £30,000 grants and the Royal Jennerian Society’s success, though it exaggerates victory because opposition lasted beyond 1853.',
        tier_l4:
          '<p>Source C is highly useful to a historian studying public reactions to vaccination because it reveals both the fierce medical rivalry Jenner faced and how British opinion had started swinging in his favour by 1808. Visually, the print depicts <strong>Edward Jenner</strong> and two allies forcefully chasing away three panicked anti-vaccination doctors while corpses of smallpox victims lie underfoot—symbolising the claim that opponents were literally costing lives. From contextual knowledge, this accurately reflects how established London <strong>smallpox inoculators</strong> led bitter campaigns against cheap cowpox vaccination to protect their lucrative fees, alongside religious critics and early satirists like <strong>James Gillray</strong> (whose 1802 Cow-Pock cartoon showed patients sprouting cows).</p><p>The provenance of Source C is crucial to evaluating its utility. Published as a satirical etching by Isaac Cruikshank in London in 1808, it was never meant to be "just funny": its deliberate political and social purpose was to champion Jenner and ridicule conservative medical opponents as greedy and dangerous. Its 1808 date matches a real turning point: Parliament had awarded Jenner £30,000 in grants (1802 and 1807), and the <strong>Royal Jennerian Society</strong> (1803) had vaccinated over 12,000 Londoners in eighteen months, slashing capital deaths by two-thirds. Yet as a partisan 1808 print, Source C has clear limits: by portraying anti-vaccinators in total retreat, it understates how deeply public suspicion endured—because Jenner still could not explain how immunity worked before Germ Theory, and mass working-class opposition later erupted against the <strong>1853 compulsory Vaccination Act</strong>.</p><p>Overall, Source C is very useful for showing that by 1808 Jenner enjoyed powerful public champions countering earlier satire, provided historians recognise its pro-vaccination bias.</p>',
      },
      q4: {
        question: 'Has the role of the individual been the main factor in the prevention and treatment of disease in Britain since c1000? Explain your answer with reference to the role of the individual and other factors. [16 marks + 4 SPaG]',
        tier_l1: 'Individuals like Vesalius, Jenner, Pasteur, and Fleming made huge discoveries in medicine. However, government laws like the NHS and wars like WWII were also very important.',
        tier_l2: 'Individuals were crucial across every era: John of Arderne in medieval surgery, Vesalius, Paré, Harvey, and Edward Jenner (1796 smallpox vaccine) in the Renaissance/1700s, and Simpson, Lister, Pasteur, Koch, and Fleming in modern medicine. Yet individuals could never succeed alone. Science and Technology provided printing, microscopes, and CT/MRI scanners; Government funded Jenner (£30,000), passed the 1853 Vaccination Act, 1875 Public Health Act, and 1948 NHS; and War accelerated Paré’s surgery, WWI blood banks, and WWII penicillin mass production. Overall, individuals sparked breakthroughs, while Science and Government turned them into national progress.',
        tier_l4:
          '<p>The <strong>Role of the Individual</strong> has repeatedly provided the creative spark behind Britain’s greatest medical breakthroughs since c1000, yet individuals could rarely transform national health without <strong>Science and Technology</strong>, <strong>Government</strong>, and <strong>War</strong> enabling and scaling their work. Across every era, determined individuals challenged stagnant dogma. In the Middle Ages, Islamic pioneers like Rhazes and English surgeon John of Arderne trusted bedside experience over blind authority. During the Renaissance and eighteenth century, Andreas Vesalius (1543), William Harvey (1628), and John Hunter (1785) shattered Galenic mistakes through direct dissection and experiment. Above all, country doctor <strong>Edward Jenner</strong> proved cowpox vaccination in 1796 despite fierce ridicule, while nineteenth-century individuals—John Snow (1854), James Simpson (1847), Joseph Lister (1865), Louis Pasteur (1861), and Robert Koch (1876–83)—revolutionised disease prevention and surgery. In the twentieth century, Alexander Fleming spotted penicillin (1928) and Aneurin Bevan drove through the NHS (1948).</p><p>Nevertheless, individual genius repeatedly hit a wall until <strong>Science and Technology</strong> supplied vital tools and explanations. Harvey could not see blood capillaries until stronger microscopes arrived in 1661. Jenner’s 1796 vaccine remained a lucky one-off for eighty years because he had no idea microbes existed; only after microscope improvements enabled Pasteur’s <strong>Germ Theory (1861)</strong> and Koch’s agar plates and chemical stains could scientists develop systematic vaccines, Paul Ehrlich’s Salvarsan 606 (1909), and modern genetic screening, radiotherapy, and CT/MRI scanners. Without scientific technology, even brilliant individuals worked partially blind.</p><p>Equally decisive, <strong>Government</strong> and <strong>War</strong> turned laboratory breakthroughs into everyday survival for millions. Jenner’s vaccine only slashed British deaths after Parliament granted £30,000, banned inoculation (1840), and passed the <strong>1853 compulsory Vaccination Act</strong>. John Snow’s 1854 Soho map was ignored until the 1858 Great Stink, 1867 Reform Act, and compulsory <strong>1875 Public Health Act</strong> ended <em>laissez-faire</em> and funded Joseph Bazalgette’s London sewers. Likewise, Fleming’s 1928 mould sat unused for a decade until the urgency of the Second World War led the US government to invest millions so Howard Florey and Ernst Chain’s team could mass-produce penicillin for D-Day—while wartime solidarity paved the way for the 1942 Beveridge Report and Britain’s free <strong>NHS (1948)</strong>.</p><p>In conclusion, the Role of the Individual has been essential as the catalyst that questions orthodoxy and makes initial discoveries—from Jenner to Pasteur and Bevan—but it has not been the sole main factor since c1000. Rather, medical progress in Britain depended on an interlocking chain in which <strong>Individuals</strong> harnessed <strong>Science and Technology</strong>, while <strong>Government</strong> (often jolted by <strong>War</strong>) provided the funding and compulsory laws needed to protect the entire population.</p>',
      },
    },
    four_corners: {
      prompt: 'Which factor mattered most in turning smallpox vaccination from a country experiment into a national triumph?',
      corners: [
        { label: 'Individual Genius', text: 'Edward Jenner’s careful 1796 experiment and 23 test cases proved cowpox worked safely.' },
        { label: 'Government Laws & Funding', text: '£30,000 grants, the 1840 ban on inoculation, and the 1853/1871 compulsory Acts made deaths plummet.' },
        { label: 'Communication & Print', text: 'Jenner’s self-published 1798 Inquiry and the Royal Jennerian Society spread proof across Europe.' },
        { label: 'Global Trade & Pioneers', text: 'Lady Mary Wortley Montagu’s 1717–21 Turkish inoculation broke the ground Jenner built upon.' },
      ],
    },
  },
];

module.exports = { KT2_LESSONS };
