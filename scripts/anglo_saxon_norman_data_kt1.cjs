/**
 * Key Topic 1 Lesson Data (Lessons 1–4)
 * Pearson Edexcel GCSE (9–1) History Paper 2 Option B1: Anglo-Saxon and Norman England, c1060–88
 */

const KT1_LESSONS = [
  {
    id: 'lesson_1_1',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Government, Society & Economy',
    title: 'KT 1.1: Anglo-Saxon Society, Economy & the Earldoms, c1060',
    enquiry: 'How was Anglo-Saxon England governed, structured, and enriched around c1060?',
    datesBadge: 'c1060',
    topicLabel: 'Key Topic 1: Anglo-Saxon England and the Norman Conquest, 1060–66',
    specification_anchor:
      '1.1 Anglo-Saxon society: monarchy and government; earldoms, local government and the legal system; economy, towns, villages and the influence of the Church; social hierarchy.',
    learning_objective:
      'Analyse the hierarchy of Anglo-Saxon society, the power of the English monarchy, local shire government, the legal system, and the wealth of towns, villages, and the Church around c1060.',
    banner_image: '/images/anglo_saxon_norman/l01_banner_west_stow_village.jpg',
    banner_caption:
      'Reconstructed Anglo-Saxon timber and thatch village buildings at West Stow in Suffolk, reflecting rural settlement life across pre-Conquest England.',
    bridges: ['Royal Writs', 'Shire Reeves', 'Blood Price', 'Burh Mints', 'Parish Fear'],
    stages: [
      {
        stage: 1,
        date: 'c1060',
        title: 'Ranks of Anglo-Saxon Society',
        tag: '👥 SOCIAL HIERARCHY & WERGILD',
        actor: 'Earls, Thegns, Ceorls & Slaves',
        trigger: 'Five-Hide Land Threshold, allowing rich ceorls to rise into thegns.',
        desc: 'earls • thegns • ceorls • slaves',
        connective:
          'Bound two million people through lordship oaths while fixing every social rank with a legal blood-price.',
        question: 'How was Anglo-Saxon society organised from earls down to slaves?',
        level_4:
          'Around 1060, Anglo-Saxon society had clear ranks: powerful earls at the top, warrior thegns holding five hides of land, free ceorls and tied peasant farmers working the soil, and enslaved thralls at the bottom.',
        image: '/images/anglo_saxon_norman/l01_b1_saxon_ploughmen_ms.jpg',
        image_alt:
          'Facsimile of an Anglo-Saxon manuscript miniature showing two ploughmen driving a heavy wheeled plough pulled by yoked oxen',
        caption:
          'Anglo-Saxon manuscript facsimile showing peasant farmers driving an ox-plough across open village strips (Public Domain).',
        vss_stat: '4,000–5,000 Thegns & ~10% Enslaved Thralls',
        vss_html:
          'In c1060, the <strong>social system</strong> of <strong>Anglo-Saxon society</strong> ranked mighty <strong>earls</strong> above local warrior <strong>thegns</strong>, free <strong>ceorls</strong>, tied <strong>peasant farmers</strong>, and unfree <strong>slaves</strong>, yet rich ceorls could still climb upwards.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Around 1060, <strong>Anglo-Saxon society</strong> held roughly two million people within a clear, flexible <strong>social system</strong>. Below the king stood a handful of mighty <strong>earls</strong> who governed vast regions, followed by four to five thousand local warrior landholders called <strong>thegns</strong>. Each thegn held at least five hides of land, maintained a manor house, and owed armed service in war.',
          '<span class="para-ref">[1.2]</span> Most families worked the soil as <strong>peasant farmers</strong>, yet law codes drew sharp lines among them. Free <strong>ceorls</strong> farmed independent plots and could choose a new lord, whereas tied peasants worked three days each week on their lord’s estate. At the bottom, roughly one person in ten lived as unfree <strong>slaves</strong>. Even so, prosperous ceorls owning five hides could rise to become thegns.',
        ],
      },
      {
        stage: 2,
        date: '1042–1060',
        title: 'Power of the English Monarchy',
        tag: '👑 EDWARD, WITAN & ROYAL WRITS',
        actor: 'King Edward the Confessor & the Witan',
        trigger: 'Sealed Royal Writs & Silver Mints, projecting central royal commands.',
        desc: 'Edward the Confessor • Witan • writs • geld',
        connective:
          'Combined sacred kingship with nationwide silver coinage and land taxes, yet relied on great nobles to enforce royal will.',
        question: 'What gave the English monarchy such strong central power in 1060?',
        level_4:
          'Edward the Confessor held strong central powers over law-making, silver coins, geld land taxes, and the fyrd army, advised by leading nobles and bishops in the Witan.',
        image: '/images/anglo_saxon_norman/l01_b2_edward_sealed_writ.jpg',
        image_alt:
          'Surviving eleventh-century Old English parchment writ of King Edward the Confessor with its double-sided wax seal attached on a parchment strip',
        caption:
          'Sealed Old English royal writ issued by King Edward the Confessor in favour of Westminster Abbey, carrying his wax majesty seal (Public Domain).',
        vss_stat: '1 Royal Coinage & Nationwide Geld Tax',
        vss_html:
          'Under <strong>monarchy and government</strong>, the <strong>power of the English monarchy</strong> rested on law codes, silver pennies, geld taxes, sealed writs, and advice from earls and bishops inside the <strong>Witan</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> By 1060, England possessed unusually strong <strong>monarchy and government</strong>. Pious King <strong>Edward the Confessor</strong> was no battlefield warrior, yet the <strong>power of the English monarchy</strong> rested on four enviable strengths. Only the king issued national laws and controlled silver pennies across sixty royal mints. He alone levied the nationwide <strong>geld</strong> land tax and summoned the fyrd army.',
          '<span class="para-ref">[2.2]</span> Royal clerks sent short, wax-sealed parchment orders called <strong>writs</strong> into every shire within days. On major matters of war, rebellion, and royal succession, the king consulted the <strong>Witan</strong>, a council of leading earls, archbishops, and bishops. The Witan could not force a king’s hand. Even so, a wise ruler needed their consent so powerful nobles obeyed orders faithfully.',
        ],
      },
      {
        stage: 3,
        date: 'c1060',
        title: 'Earldoms & Local Shire Government',
        tag: '🏛️ EARLDOMS, SHIRES & SHERIFFS',
        actor: 'Great Earls & Shire Reeves',
        trigger: 'Third-Penny Court Share, rewarding earls alongside royal shire reeves.',
        desc: 'earldoms • shire reeve • hundreds • fyrd',
        connective:
          'Divided England into shires and hundreds where royal sheriffs balanced the vast regional wealth of the earls.',
        question: 'How did earldoms and shire reeves run local government across England?',
        level_4:
          'Great earls ruled huge earldoms like Wessex, Mercia, and Northumbria, while the king’s shire reeves ran local government across shires and hundreds to collect taxes and muster troops.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Governance Chain',
          title: 'Anglo-Saxon Local Government: From Earldom to Hundred (c1060)',
          default_index: 0,
          caption:
            'Select each tier to trace how King Edward balanced regional earls with royal officials across forty shires.',
          items: [
            {
              tab_label: '1. Great Earldoms',
              title: 'Regional Earls (Wessex, Mercia, Northumbria & East Anglia)',
              dates: 'Top Regional Governors',
              badge: 'Third Penny Share',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.2)',
              metrics: [
                { label: 'Military Duty', value: 'Led Elite Housecarls & Regional Fyrd' },
                { label: 'Financial Reward', value: 'Kept One-Third of Shire Court Fines' },
                { label: 'Political Risk', value: 'Could Rival a Weak King if United' },
              ],
              takeaway:
                'Created under King Cnut to defend England, great earls governed vast territories in the king’s name.',
            },
            {
              tab_label: '2. Shires & Sheriffs',
              title: 'Forty Shires & the King’s Shire Reeve (Sheriff)',
              dates: 'Direct Royal Agent',
              badge: 'Crown Revenue & Writs',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.2)',
              metrics: [
                { label: 'Tax Collection', value: 'Gathered Royal Demesne Rents & Geld' },
                { label: 'Royal Justice', value: 'Presided Twice Yearly at Shire Courts' },
                { label: 'Militia Muster', value: 'Called Out Select Fyrd (1 Man per 5 Hides)' },
              ],
              takeaway:
                'Unlike earls, shire reeves answered directly to the king, ensuring royal writs reached every county.',
            },
            {
              tab_label: '3. Hundreds & Tithings',
              title: 'Hundreds (Wapentakes in the North) & Village Tithings',
              dates: '100 Hides Per Hundred',
              badge: 'Monthly Local Courts',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              metrics: [
                { label: 'Hundred Court', value: 'Met Every Four Weeks Under a Bailiff' },
                { label: 'Tithing Group', value: 'Ten Men Aged 12+ Bound for Each Other' },
                { label: 'Self-Policing', value: 'Zero Paid Police; Neighbours Enforced Law' },
              ],
              takeaway:
                'Everyday order relied on monthly hundred courts and mutual neighbourhood responsibility.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l01_b2_edward_sealed_writ.jpg',
        vss_stat: '40 Shires & Monthly Hundred Courts',
        vss_html:
          'Regional <strong>earldoms</strong> such as Wessex, Mercia, and Northumbria worked alongside <strong>local government</strong> shires, where the king’s <strong>shire reeve</strong> collected geld taxes and ran courts across local hundreds.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Because no king could police every corner of the realm alone, England was divided into great <strong>earldoms</strong> including Wessex, Mercia, Northumbria, and East Anglia. Earls commanded elite household warriors called housecarls, judged major disputes, and kept the ‘third penny’, meaning one-third of shire court profits. Yet an ambitious earl who amassed too much land could dangerously rival royal authority.',
          '<span class="para-ref">[3.2]</span> Beneath the earldoms, <strong>local government</strong> worked through forty shires, each overseen by the king’s own official, the <strong>shire reeve</strong> or sheriff. Sheriffs collected royal rents and geld taxes, carried out royal writs, and mustered one armed fighter from every five hides for the select fyrd. Each shire split into <strong>hundreds</strong>—called wapentakes in the former Danelaw—whose courts met every month.',
        ],
      },
      {
        stage: 4,
        date: 'c1060',
        title: 'Blood Feud, Wergild & Ordeals',
        tag: '⚖️ TITHINGS, HUE & CRY & ORDEALS',
        actor: 'Tithing Men & Parish Priests',
        trigger: 'Fixed Wergild Tariffs, curbing destructive family blood feuds.',
        desc: 'tithings • hue and cry • wergild • ordeal',
        connective:
          'Replaced endless kin vengeance with cash compensation and communal policing across fortified burhs.',
        question: 'How did tithings, wergild, and ordeals enforce the legal system?',
        level_4:
          'With no police force, the legal system used ten-man tithings and the hue and cry to catch suspects, wergild compensation to prevent blood feuds, and church trials by ordeal when juries could not decide.',
        image: '/images/anglo_saxon_norman/l01_b4_wareham_burh_ramparts.jpg',
        image_alt:
          'High grassy Anglo-Saxon defensive earthwork rampart banks surrounding the fortified burh town of Wareham in Dorset',
        caption:
          'Surviving Anglo-Saxon earthwork ramparts enclosing the fortified burh at Wareham in Dorset, built to protect townsfolk, markets, and royal mints (CC BY-SA 2.0).',
        vss_stat: '1,200s Thegn Wergild vs 200s Ceorl Wergild',
        vss_html:
          'Without police, the <strong>legal system</strong> bound men aged twelve and over into ten-man <strong>tithings</strong>, raised the <strong>hue and cry</strong>, replaced <strong>blood feud</strong> killings with <strong>wergild</strong> fines, and used church ordeals.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Without a paid police force, the Anglo-Saxon <strong>legal system</strong> relied on collective community duty. Every free male aged twelve or over joined a <strong>tithing</strong> of ten neighbours who promised to bring any lawbreaker among them to court. When a crime occurred, witnesses shouted the <strong>hue and cry</strong>, requiring the whole village to drop tools and chase the suspect.',
          '<span class="para-ref">[4.2]</span> Older kin custom allowed a murdered person’s relatives to take vengeance through a violent <strong>blood feud</strong>. To preserve the king’s peace, royal law required killers to pay fixed <strong>wergild</strong> compensation directly to the victim’s kin. A thegn was worth 1,200 shillings, a ceorl 200 shillings, and a slave nothing. When oath-helpers could not settle guilt, priests oversaw <strong>trial by ordeal</strong>.',
        ],
      },
      {
        stage: 5,
        date: 'c1060',
        title: 'Economy, Burhs & Church Influence',
        tag: '🌾 SILVER ECONOMY & ENGLISH CHURCH',
        actor: 'Town Burgesses, Abbots & Rural Priests',
        trigger: 'Wool, Grain & Silver Trade, enriching England into a coveted prize.',
        desc: 'economy • towns and villages • burhs • Church',
        connective:
          'Made late Anglo-Saxon England one of Europe’s richest kingdoms—and a tempting target for foreign conquerors.',
        question: 'How did trade in towns and villages and the Church shape England?',
        level_4:
          'Farming villages and fortified burh towns made England’s economy rich through wool, grain, silver coins, and overseas trade, while bishops, monasteries, and local priests shaped daily beliefs.',
        image: '/images/anglo_saxon_norman/l01_b5_earls_barton_saxon_tower.jpg',
        image_alt:
          'Tenth-century Anglo-Saxon stone west tower of All Saints Church at Earls Barton in Northamptonshire showing distinctive pilaster-strip stonework and round-headed bell openings',
        caption:
          'Tenth-century Anglo-Saxon stone west tower of All Saints’ Church at Earls Barton, Northamptonshire, decorated with raised stone pilaster strips (CC BY-SA 2.0).',
        vss_stat: '~10% Living in Fortified Market Burhs',
        vss_html:
          'A thriving <strong>economy</strong> saw wool, grain, salt, and iron <strong>produced and traded</strong> across <strong>towns and villages</strong>, while the deep <strong>influence of the Church</strong> guided salvation, literacy, and royal anointing.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Behind royal strength lay a prosperous <strong>economy</strong> linking rural fields to bustling markets. Across six thousand villages, plough teams grew wheat, barley, and rye while sheep pastures supplied prized English wool. Roughly ten per cent of people lived in fortified <strong>burhs</strong> such as London, York, and Winchester. Goods <strong>produced and traded</strong> across <strong>towns and villages</strong> included cloth, wine, salt, and iron.',
          '<span class="para-ref">[5.2]</span> Equally powerful was the everyday <strong>influence of the Church</strong>. Bishops sat on the Witan holding vast estates, monasteries preserved Latin and Old English learning, and married local priests heard confessions. English Christians revered local saintly relics rather than new papal reforms in Rome. Foreign rivals soon claimed England’s wealthy Church needed discipline, making this rich island a glittering prize.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Silver Penny of King Edward the Confessor (c1050–53)',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l01_src_a_edward_silver_penny.jpg',
        image_alt:
          'High-resolution photograph of the obverse of a struck silver penny of King Edward the Confessor showing the crowned king in profile holding a sceptre',
        caption:
          'Silver penny of King Edward the Confessor struck at York (c1050–53, York Museums Trust, CC BY-SA 4.0).',
        provenance:
          'Struck silver penny of King Edward the Confessor, Expanding Cross issue, York Mint, c1050–53 (York Museums Trust, YORYM:2000.702).',
        question_badge: 'Historical Utility',
        question:
          'What can a historian learn from Source A about the power of the English monarchy around c1060?',
        model_answer:
          'Source A shows that Edward the Confessor enforced a single, high-grade royal silver currency stamped with his crowned image and sceptre even in northern York, proving strong central control over minting, trade, and geld taxation.',
        context:
          'Every few years royal officials recalled old coins and re-minted roughly nine million silver pennies using dies cut strictly in London.',
        discussion_prompt:
          'Why did recalling and re-striking every silver penny every few years strengthen both royal prestige and royal tax income?',
      },
      {
        letter: 'B',
        title: 'Source B: Secular Law Code of King Cnut Upheld Under Edward (c1020–60)',
        type: 'text',
        quote:
          'And it is our will that every free man who wishes to be entitled to clean oath and to wergild shall be brought into a hundred and into a tithing, if he is over twelve years old... And no one shall buy anything worth more than four pence, either livestock or other goods, unless he has the true witness of four men, whether within a burh or up in the country.',
        provenance:
          'Secular Law Code of King Cnut (II Cnut, clauses 20 & 24), reaffirmed across English shire courts during the reign of Edward the Confessor (c1042–66).',
        question_badge: 'Source Inference',
        question:
          'What can you infer from Source B about how Anglo-Saxon communities prevented crime and regulated trade?',
        model_answer:
          'Source B reveals that law enforcement and honest trade depended on strict neighbourhood supervision, requiring every male over twelve to join a tithing and every major purchase to take place before four trustworthy witnesses.',
        context:
          'At his accession, Edward the Confessor swore to uphold the respected ‘Law of Cnut’ across both English and Anglo-Danish shires.',
        discussion_prompt:
          'Why did insisting on four witnesses inside fortified burhs cut down cattle theft across rural shires?',
      },
      {
        letter: 'C',
        title: 'Source C: Opening Folio of the Anglo-Saxon Chronicle (Peterborough E-Text)',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l01_src_c_anglo_saxon_chronicle.jpg',
        image_alt:
          'Parchment manuscript folio written in Old English insular script with a large decorated green and red initial B opening the Peterborough Anglo-Saxon Chronicle',
        caption:
          'Opening Old English folio of the Peterborough Manuscript of the Anglo-Saxon Chronicle (Bodleian Library MS Laud Misc. 636, Public Domain).',
        provenance:
          'Monastic parchment manuscript written in Old English at Peterborough Abbey, copying eleventh-century English annals (Bodleian Library, Oxford, MS Laud Misc. 636, fol. 1r).',
        question_badge: 'Source Provenance',
        question:
          'Why is the monastic authorship of Source C significant when studying religion and literacy in Anglo-Saxon England?',
        model_answer:
          'Source C demonstrates that English monasteries served as the kingdom’s centres of historical memory and vernacular Old English literacy, giving churchmen immense influence over how kings and earls were recorded.',
        context:
          'Unlike continental chronicles written solely in Latin, Anglo-Saxon monks kept year-by-year annals in Old English across houses such as Abingdon, Worcester, and Peterborough.',
        discussion_prompt:
          'How might a monk writing inside a wealthy abbey judge earls differently from a warrior thegn?',
      },
      {
        letter: 'D',
        title: 'Source D: Voices from the Soil — The Ploughman in Ælfric’s Colloquy (c1000)',
        type: 'text',
        quote:
          'Oh, my lord, I work very hard. I go out at daybreak, driving the oxen to the field, and I yoke them to the plough; however stark the winter is, I dare not stay hidden at home for fear of my lord... I must plough a full acre or more every day. Yes, truly, it is heavy labour, because I am not free.',
        provenance:
          'Abbot Ælfric of Eynsham, Colloquy on the Occupations (c1000), a monastic classroom dialogue giving voice to everyday Anglo-Saxon workers and unfree labourers.',
        question_badge: 'Subaltern Perspective',
        question:
          'What does Source D reveal about the daily reality of unfree labourers at the base of Anglo-Saxon society?',
        model_answer:
          'Source D highlights that England’s agricultural wealth rested on gruelling physical labour by unfree workers and slaves who worked from dawn through freezing winters under constant fear of their lord’s punishment.',
        context:
          'Domesday figures suggest roughly ten per cent of England’s population in 1066 were enslaved thralls, especially across western shires and large estates.',
        discussion_prompt:
          'Why is it vital for historians to read sources like Ælfric’s Colloquy alongside royal writs and coins?',
      },
      {
        letter: 'E',
        title: 'Source E: Priests’ Prayer Before Trial by Hot Iron (11th-Century Pontifical)',
        type: 'text',
        quote:
          'O God, the just judge, strong and patient, bless this iron arranged for the examination of hidden truth. If this man is innocent of the crime laid against him, let his hand remain unharmed; but if he is guilty and dares to swear falsely, let Your righteous power declare it openly upon his flesh.',
        provenance:
          'Translated from an eleventh-century English liturgical pontifical for conducting the judicial ordeal inside a minster church.',
        question_badge: 'Cross-Referencing',
        question:
          'How does Source E illustrate the close overlap between the legal system and the influence of the Church?',
        model_answer:
          'Source E shows that when human witnesses could not establish guilt, royal courts relied directly on parish or minster priests to invoke God’s judgement, using fear of divine punishment to expose perjury.',
        context:
          'After carrying glowing iron three paces, the accused’s hand was bound for three days; a clean healing wound proved innocence, while festering infection proved guilt.',
        discussion_prompt:
          'Did Anglo-Saxons view trial by ordeal as superstition, or did fear of God push guilty suspects to confess beforehand?',
      },
    ],
    vocab: [
      {
        term: 'Witan',
        definition:
          'The king’s advisory council of leading earls, archbishops, and bishops consulted on war, law-making, and choosing the next monarch.',
      },
      {
        term: 'Thegns',
        definition:
          'Local Anglo-Saxon warrior landholders owning at least five hides of land who owed armed military service to the king.',
      },
      {
        term: 'Ceorls',
        definition:
          'Free Anglo-Saxon peasant farmers who worked land for a lord yet remained legally free to seek another lord.',
      },
      {
        term: 'Shire reeve',
        definition:
          'The king’s royal official (sheriff) in each shire responsible for collecting geld taxes, enforcing royal writs, and mustering the fyrd.',
      },
      {
        term: 'Tithings',
        definition:
          'Self-policing neighbourhood groups of ten free men aged twelve and over held jointly responsible for bringing each other to court.',
      },
      {
        term: 'Hue and cry',
        definition:
          'The legal duty requiring every villager within earshot of an alarm shout to stop work and pursue a suspected criminal.',
      },
      {
        term: 'Wergild',
        definition:
          'Fixed cash blood-price compensation paid by a killer to a victim’s family according to social rank to prevent blood feuds.',
      },
      {
        term: 'Burhs',
        definition:
          'Fortified Anglo-Saxon towns enclosed by earth ramparts and gates that protected royal mints and witnessed market trade.',
      },
    ],
    vocab_cloze_text:
      'Around 1060, King Edward consulted leading earls and bishops inside the [Witan] while sending sealed royal writs across forty shires. Local warrior [Thegns] held five hides of land above free [Ceorls] and unfree slaves. In each county, the royal [Shire reeve] collected geld taxes and oversaw local courts. Without police, ten-man [Tithings] enforced order and raised the [Hue and cry] after crimes, while fixed [Wergild] fines curbed family blood feuds and fortified [Burhs] sheltered royal silver mints.',
    do_now: [
      {
        stage: 1,
        question: 'Which ninth-century King of Wessex built fortified burh towns to defend southern England against Viking armies?',
        answer: 'King Alfred the Great',
        explanation: 'Alfred the Great (r. 871–899) organised the network of fortified burhs across Wessex.',
      },
      {
        stage: 2,
        question: 'What name was given to the northern and eastern shires of England settled under Scandinavian Viking custom?',
        answer: 'The Danelaw',
        explanation: 'Northern and eastern shires retained Anglo-Danish customs such as wapentakes instead of hundreds.',
      },
      {
        stage: 3,
        question: 'Which Danish king ruled England alongside Denmark and Norway between 1016 and 1035 and created the great earldoms?',
        answer: 'King Cnut',
        explanation: 'King Cnut divided England into four major earldoms—Wessex, Mercia, Northumbria, and East Anglia.',
      },
      {
        stage: 4,
        question: 'What was the main language spoken by ordinary townsfolk and villagers across England before 1066?',
        answer: 'Old English',
        explanation: 'Anglo-Saxon laws, royal writs, and monastic chronicles were written in vernacular Old English.',
      },
      {
        stage: 5,
        question: 'What branch of Christianity linked late Anglo-Saxon England spiritually to the Pope in Rome?',
        answer: 'Western Roman Catholic Christianity',
        explanation: 'Pre-Conquest England belonged to the Western Church headed spiritually by the Pope in Rome.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Roughly how many people lived in Anglo-Saxon England around c1060?', options: ['Around 500,000', 'Around two million', 'Around six million', 'Around ten million'], a: 'Around two million', explanation: 'Historians estimate England’s population in c1060 stood at roughly two million people.' },
      { stage: 1, q: 'How much land did a prosperous ceorl normally need to qualify as a warrior thegn?', options: ['One hide of land', 'Five hides of land', 'Twenty hides of land', 'One hundred hides of land'], a: 'Five hides of land', explanation: 'Holding five hides of tax-assessed land alongside a church and gated hall enabled social promotion to thegn.' },
      { stage: 1, q: 'What key legal freedom separated ceorls from tied peasant farmers and slaves?', options: ['Exemption from all church tithes', 'Freedom to leave one lord and serve another', 'Right to mint their own silver pennies', 'Automatic seat on the royal Witan'], a: 'Freedom to leave one lord and serve another', explanation: 'Ceorls owed rent or service for their land yet remained legally free to commend themselves to a different lord.' },
      { stage: 1, q: 'Roughly what proportion of Anglo-Saxon England’s population in c1060 lived as unfree slaves?', options: ['Around one per cent', 'Around ten per cent', 'Around forty per cent', 'Around seventy-five per cent'], a: 'Around ten per cent', explanation: 'Approximately ten per cent of people were enslaved thralls who owned no land and could be bought or sold.' },
      { stage: 2, q: 'Which monarch ruled England from 1042 until January 1066?', options: ['King Cnut', 'Edward the Confessor', 'Harald Hardrada', 'Edmund Ironside'], a: 'Edward the Confessor', explanation: 'Edward the Confessor reigned from 1042 to 5 January 1066 and was famed for deep religious piety.' },
      { stage: 2, q: 'What were the short, wax-sealed Old English parchment commands sent out by royal clerks?', options: ['Royal writs', 'Papal bulls', 'Pipe rolls', 'Forest charters'], a: 'Royal writs', explanation: 'Sealed royal writs carried the king’s direct instructions rapidly to earls, bishops, and shire reeves.' },
      { stage: 2, q: 'Who sat on the Witan to advise the Anglo-Saxon king on war and succession?', options: ['Elected village ceorls from every hundred', 'Leading earls, archbishops, and bishops', 'Foreign merchants from Flanders and Rome', 'Only members of the royal bloodline'], a: 'Leading earls, archbishops, and bishops', explanation: 'The Witan brought together the realm’s senior secular earls/thegns and senior churchmen.' },
      { stage: 2, q: 'What was the nationwide land tax originally raised to pay off Viking raiders and fund royal defence?', options: ['The third penny', 'The geld (Danegeld)', 'Murdrum fine', 'Feudal relief'], a: 'The geld (Danegeld)', explanation: 'Assessed in hides, the geld gave English kings Europe’s most effective direct land-tax system.' },
      { stage: 3, q: 'Which four great earldoms dominated late Anglo-Saxon politics around c1060?', options: ['Kent, Sussex, Cornwall, and Essex', 'Wessex, Mercia, Northumbria, and East Anglia', 'Chester, Shrewsbury, Hereford, and Durham', 'Surrey, Norfolk, Cumbria, and Devon'], a: 'Wessex, Mercia, Northumbria, and East Anglia', explanation: 'Wessex, Mercia, Northumbria, and East Anglia formed the four major regional earldoms.' },
      { stage: 3, q: 'What financial reward did an Anglo-Saxon earl receive from shire court revenues?', options: ['All royal mint profits', 'The third penny (one-third of court fines)', 'Complete exemption from military service', 'Half of all wool exports'], a: 'The third penny (one-third of court fines)', explanation: 'The king retained two-thirds of shire court profits while the regional earl kept the ‘third penny’.' },
      { stage: 3, q: 'Which royal official answered directly to the king inside each shire?', options: ['The shire reeve (sheriff)', 'The archdeacon', 'The tenant-in-chief', 'The forester'], a: 'The shire reeve (sheriff)', explanation: 'The shire reeve collected royal revenues, enforced writs, oversaw shire courts, and mustered the fyrd.' },
      { stage: 3, q: 'What were shires subdivided into across the northern Danelaw instead of hundreds?', options: ['Castleries', 'Wapentakes', 'Honours', 'Parishes'], a: 'Wapentakes', explanation: 'In former Viking-settled northern and eastern shires, local subdivisions equivalent to hundreds were called wapentakes.' },
      { stage: 4, q: 'At what age did every free Anglo-Saxon male have to join a ten-man tithing?', options: ['Age seven', 'Age twelve', 'Age sixteen', 'Age twenty-one'], a: 'Age twelve', explanation: 'Every free male aged twelve or older had to belong to a tithing of ten men.' },
      { stage: 4, q: 'What had to happen legally when a witness shouted the hue and cry?', options: ['Only royal housecarls could pursue the thief', 'Every villager within earshot had to join the chase', 'The suspect received automatic sanctuary for forty days', 'The earl paid compensation from his own pocket'], a: 'Every villager within earshot had to join the chase', explanation: 'Ignoring the hue and cry exposed the whole community to a heavy collective fine.' },
      { stage: 4, q: 'How did wergild payments compare between a warrior thegn and a free ceorl?', options: ['Both were worth 200 shillings', '1,200 shillings for a thegn versus 200 shillings for a ceorl', '100 shillings for a thegn versus 1,000 shillings for a ceorl', 'Slaves had the highest wergild of all'], a: '1,200 shillings for a thegn versus 200 shillings for a ceorl', explanation: 'A thegn’s wergild (1,200s) was six times higher than a free ceorl’s wergild (200s), reflecting social rank.' },
      { stage: 4, q: 'Under trial by hot iron, what indicated after three days that God judged the accused guilty?', options: ['If the iron failed to glow red in the fire', 'If the bandaged burn was infected and festering', 'If four neighbours refused to attend mass', 'If the iron weighed more than three pounds'], a: 'If the bandaged burn was infected and festering', explanation: 'Priests unwrapped the bandaged hand after three days; clean healing meant innocence, while festering meant guilt.' },
      { stage: 5, q: 'Roughly what share of England’s population around c1060 lived in fortified burh towns?', options: ['Around two per cent', 'Around ten per cent', 'Around thirty-five per cent', 'Around fifty per cent'], a: 'Around ten per cent', explanation: 'Roughly ten per cent of Anglo-Saxon England’s population lived in towns (burhs), unusually urbanised for northern Europe.' },
      { stage: 5, q: 'Why did royal law require major market sales to take place before witnesses inside a burh?', options: ['To prevent the sale of stolen livestock and goods', 'To ban foreign traders from Flanders and Normandy', 'To force peasants to use barter instead of coins', 'To reserve all wool for monasteries'], a: 'To prevent the sale of stolen livestock and goods', explanation: 'Witnessed trading inside fortified burhs stopped thieves selling stolen cattle secretly.' },
      { stage: 5, q: 'Which English raw export was already prized by cloth-weaving towns in Flanders around 1060?', options: ['Raw silk', 'English sheep’s wool', 'Olive oil', 'Timber masts'], a: 'English sheep’s wool', explanation: 'Fine English wool exported across the Channel to Flemish weavers generated rich silver inflows.' },
      { stage: 5, q: 'Why did reform-minded popes in Rome criticise many rural Anglo-Saxon parish priests?', options: ['They refused to conduct baptisms or burials', 'Many were married, poorly educated in Latin, or appointed by local thegns', 'They rejected saintly relics altogether', 'They demanded services be held in Norman French'], a: 'Many were married, poorly educated in Latin, or appointed by local thegns', explanation: 'Local thegns built estate churches and appointed married local priests, clashing with new Roman celibacy reforms.' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of Anglo-Saxon burhs around c1060. [4 marks]',
        feature1_model:
          'One feature of Anglo-Saxon burhs was their strong defensive fortification. Towns such as Wareham and Winchester were enclosed by high earthwork ramparts, ditches, and timber gates maintained by local inhabitants so residents could shelter safely during raids.',
        feature2_model:
          'A second feature of Anglo-Saxon burhs was their role as regulated centres of trade and royal minting. Royal law required major transactions over four pence to be witnessed inside a burh to prevent theft, while royal moneyers struck silver pennies there.',
      },
      q4b: {
        question: 'Explain why Anglo-Saxon communities were largely able to maintain law and order around c1060. [12 marks]',
        stimulus: ['Tithings and the hue and cry', 'Wergild'],
        tier_l1:
          'Anglo-Saxon villages kept order because everyone watched their neighbours in groups of ten men and had to chase criminals when people shouted. Also, families paid money called wergild instead of killing each other, and priests used hot iron tests in church.',
        tier_l2:
          'First, tithings and the hue and cry made every villager police their own community. Every free man aged twelve and over belonged to a ten-man tithing and faced fines if a member fled justice, while anyone hearing the hue and cry had to stop work and chase the suspect. Second, wergild prevented violent blood feuds by setting fixed cash fines paid to a victim’s family, such as 1,200 shillings for a thegn and 200 shillings for a ceorl.',
        tier_l4:
          '<p>First, collective neighbourhood responsibility through tithings and the hue and cry deterred crime without needing a paid police force. Every free male aged twelve or older had to join a ten-man tithing bound by oath to bring any offending member before the monthly hundred court. Whenever a crime was discovered, witnesses raised the hue and cry, legally compelling every villager within earshot to pursue the suspect or pay a heavy communal fine. Consequently, criminals could rarely hide among neighbours who shared direct financial liability.</p><p>Second, the system of wergild maintained the ‘king’s peace’ by replacing destructive family blood feuds with enforceable financial compensation. Under earlier custom, one killing triggered retaliatory murders across generations. By fixing clear cash tariffs—1,200 shillings for a thegn and 200 shillings for a free ceorl—royal law satisfied wounded family honour peacefully while reinforcing social hierarchy.</p><p>Finally, the deep religious authority of the English Church underpinned royal courts through oaths and trial by ordeal. Accused suspects relied on local oath-helpers who feared eternal damnation if they swore falsely on saintly relics. Where human evidence remained deadlocked, parish priests conducted trial by hot iron or boiling water, meaning sincere belief that God exposed guilt upon a festering hand pressured offenders into confession or compliance.</p>',
      },
    },
    four_corners: {
      prompt:
        'Which institution mattered most in holding Anglo-Saxon England together around c1060?',
      corners: [
        { label: 'Royal Bureaucracy', summary: 'Sealed writs, uniform silver mints, and nationwide geld taxes.' },
        { label: 'Great Earls & Sheriffs', summary: 'Regional military leadership balanced by direct royal shire reeves.' },
        { label: 'Community Tithings', summary: 'Ten-man mutual policing, the hue and cry, and wergild peace.' },
        { label: 'The English Church', summary: 'Sacred kingship, monastic literacy, oaths, and fear of divine ordeal.' },
      ],
    },
    standoff: {
      prompt: 'Was late Anglo-Saxon England around c1060 a strong, centralized state or dangerously dependent on over-mighty earls?',
      leftSide: {
        title: 'Strong Centralised Monarchy',
        points: [
          'Only the king minted silver coins, levied nationwide geld tax, and issued sealed writs across forty shires.',
          'Royal shire reeves answered directly to the Crown rather than to local earls.',
          'Ten-man tithings, burh trade rules, and wergild maintained order without standing garrisons.',
        ],
      },
      rightSide: {
        title: 'Fragile Balance With Great Earls',
        points: [
          'Without a standing royal army, the king relied on earls and their housecarls to crush rebellions.',
          'Earldoms such as Wessex and Mercia commanded vast estates and kept one-third of court fines.',
          'A pious or childless monarch risked being overshadowed by a single dominant noble family.',
        ],
      },
    },
  },
  {
    id: 'lesson_1_2',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Dynastic Politics & Succession',
    title: 'KT 1.2: The House of Godwin, Tostig’s Exile & the 1066 Succession Crisis',
    enquiry: 'Why did Godwin dominance and Tostig’s downfall plunge England into crisis by 5 January 1066?',
    datesBadge: '1053–5 Jan 1066',
    topicLabel: 'Key Topic 1: Anglo-Saxon England and the Norman Conquest, 1060–66',
    specification_anchor:
      '1.2 The last years of Edward the Confessor and the succession crisis: House of Godwin; Harold’s embassy to Normandy; rising against Tostig and exile; death of Edward on 5 January 1066.',
    learning_objective:
      'Explain the rise of the House of Godwin, evaluate Harold Godwinson’s 1064 embassy to Normandy and the 1065 rising against Tostig, and analyse why Edward’s death on 5 January 1066 sparked a succession crisis.',
    banner_image: '/images/anglo_saxon_norman/l02_banner_bayeux_harold_coronation.jpg',
    banner_caption:
      'Bayeux Tapestry Scenes 29–31 showing Harold Godwinson enthroned with orb and sceptre alongside Archbishop Stigand in January 1066 (Public Domain).',
    bridges: ['Godwin Wealth', 'Channel Wreck', 'Sacred Relics', 'York Revolt', 'Childless King'],
    stages: [
      {
        stage: 1,
        date: '1053–1063',
        title: 'Power of the House of Godwin',
        tag: '🛡️ EARL OF WESSEX & GODWIN WEALTH',
        actor: 'Harold Godwinson & the Godwin Brothers',
        trigger: '£7,500 Godwin Estates, outstripping the King’s own £6,000 land income.',
        desc: 'House of Godwin • Earl of Wessex • Gruffudd ap Llywelyn',
        connective:
          'Gave one noble family control of nearly every English earldom except Mercia, turning Harold into sub-regulus.',
        question: 'How did the House of Godwin grow stronger than King Edward by 1063?',
        level_4:
          'After succeeding his father as Earl of Wessex in 1053, Harold Godwinson and his brothers Tostig, Gyrth, and Leofwine controlled lands worth more than King Edward’s own estates and defeated Welsh ruler Gruffudd ap Llywelyn.',
        image: '/images/anglo_saxon_norman/l02_b1_west_stow_hall.jpg',
        image_alt:
          'Reconstructed high-gabled Anglo-Saxon timber lordly hall with steep thatched roof at West Stow in Suffolk',
        caption:
          'Reconstructed timber lordly hall at West Stow, illustrating the estate centres from which great Anglo-Saxon lords commanded loyal thegns (CC BY-SA 3.0).',
        vss_stat: '£7,500 Godwin Income vs £6,000 Crown Land',
        vss_html:
          'After <strong>Harold Godwinson</strong> succeeded as <strong>Earl of Wessex</strong> in 1053, the <strong>House of Godwin</strong> expanded the <strong>power of the Godwins</strong> across Northumbria and East Anglia, earning more land income than Edward himself.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Elevated originally by King Cnut, the <strong>House of Godwin</strong> dominated late Anglo-Saxon politics. Old Earl Godwin forced King Edward to restore his family from exile in 1052 and died next spring. His eldest surviving son <strong>Harold Godwinson</strong> succeeded as <strong>Earl of Wessex</strong> in 1053. Married already to Harold’s sister Edith, King Edward watched Godwin brothers gain earldoms across England.',
          '<span class="para-ref">[1.2]</span> By 1060, Tostig ruled Northumbria, Gyrth held East Anglia, and Leofwine governed the south-east Midlands. Only Mercia remained under rival Earl Aelfgar’s house. Together, the <strong>power of the Godwins</strong> yielded £7,500 a year from land compared with £6,000 for the Crown. When Harold crushed Welsh prince <strong>Gruffudd ap Llywelyn</strong> in 1063, chroniclers called him Edward’s deputy king, or <em>sub-regulus</em>.',
        ],
      },
      {
        stage: 2,
        date: '1064',
        title: 'Harold’s Embassy to Normandy',
        tag: '⛵ PONTHIEU CAPTURE & WILLIAM’S COURT',
        actor: 'Harold Godwinson & Count Guy of Ponthieu',
        trigger: 'Channel Storm Landing, delivering England’s premier earl into William’s hands.',
        desc: 'embassy to Normandy • Ponthieu • William of Normandy',
        connective:
          'Placed Harold under personal obligation to Duke William after William rescued him from Count Guy’s prison.',
        question: 'How did Harold Godwinson fall into William of Normandy’s hands in 1064?',
        level_4:
          'During his 1064 embassy to Normandy, storms blew Harold ashore in Ponthieu where Count Guy imprisoned him until Duke William of Normandy intervened and brought Harold to his court.',
        image: '/images/anglo_saxon_norman/l02_b2_bayeux_ponthieu_scene5.jpg',
        image_alt:
          'Bayeux Tapestry Scene 5 showing Harold Godwinson’s English ships sailing with full wind onto the lands of Count Guy of Ponthieu',
        caption:
          'Bayeux Tapestry Scene 5 recording Harold’s crossing onto the territory of Count Guy of Ponthieu in 1064 (Public Domain).',
        vss_stat: '1064 Channel Wreck & Rescue in Ponthieu',
        vss_html:
          'During <strong>Harold Godwinson</strong>’s 1064 <strong>embassy to Normandy</strong>, Channel winds drove his ship onto Ponthieu, allowing Duke <strong>William of Normandy</strong> to rescue him and place him in political debt.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> In 1064, <strong>Harold Godwinson</strong> set sail from Bosham on his fateful <strong>embassy to Normandy</strong>. Historians still debate why he went. English writers suggested he hoped to free two hostage kinsmen, his brother Wulfnoth and nephew Hakon, held since 1051. Norman chroniclers instead insisted elderly King Edward sent Harold to confirm an earlier promise naming <strong>William of Normandy</strong> his heir.',
          '<span class="para-ref">[2.2]</span> Fierce Channel winds blew Harold’s ship off course onto the coast of <strong>Ponthieu</strong>, where local ruler Count Guy seized him for ransom. Spotting a golden political opportunity, Duke William threatened Count Guy with force until Harold was handed over safely. Welcomed with lavish gifts at Rouen, England’s mightiest earl now stood squarely inside his rival’s court.',
        ],
      },
      {
        stage: 3,
        date: '1064',
        title: 'Breton Campaign & Sacred Oath',
        tag: '✋ BAYEUX RELICS & PROPAGANDA CLAIM',
        actor: 'Duke William & Earl Harold',
        trigger: 'Oath on Two Reliquaries, handing William a papal weapon of perjury.',
        desc: 'Dinan • Bayeux relics • oath of fealty',
        connective:
          'Allowed William to brand Harold an oath-breaker before the Pope whenever Edward the Confessor died.',
        question: 'Why did Harold’s 1064 oath in Normandy strengthen William’s claim?',
        level_4:
          'After campaigning beside William in Brittany and receiving Norman arms, Harold swore a solemn oath on holy relics at Bayeux to support William’s claim to England, which Normans later used to call Harold a perjurer.',
        image: '/images/anglo_saxon_norman/l02_b3_bayeux_dinan_campaign.jpg',
        image_alt:
          'Bayeux Tapestry Scene 19 showing Norman knights attacking the timber motte-and-bailey fortress at Dinan during the 1064 Brittany campaign',
        caption:
          'Bayeux Tapestry Scene 19 depicting Duke William’s campaign against Conan of Brittany at Dinan, during which Harold fought alongside Norman knights (Public Domain).',
        vss_stat: '2 Sacred Reliquaries & Papal Backing',
        vss_html:
          'After fighting beside William at Dinan in Brittany, Harold swore a sacred oath over holy relics at Bayeux—giving William vital religious propaganda when claiming England’s crown.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> During 1064 in Normandy, Harold rode beside Duke William on campaign against Duke Conan II of Brittany. He rescued Norman soldiers from quicksand near Mont-Saint-Michel and witnessed the siege of <strong>Dinan</strong>. In return, William gave Harold weapons and armour, which Normans viewed as a vassal knight accepting his lord.',
          '<span class="para-ref">[3.2]</span> Before leaving Normandy, Harold placed both hands across two chests of holy relics at <strong>Bayeux</strong>. There he swore a solemn oath to uphold William’s claim to England after Edward’s death. English defenders later argued that a forced promise carried no legal weight against the Witan. Yet across Christendom, breaking a relic-sworn oath meant damning perjury.',
        ],
      },
      {
        stage: 4,
        date: 'OCT–NOV 1065',
        title: 'Rising Against Tostig & Exile',
        tag: '🔥 YORK UPRISING & BROTHERLY SPLIT',
        actor: 'Tostig Godwinson, Morcar & Harold',
        trigger: 'Heavy Geld & Noble Murders, uniting Northumbria against Tostig.',
        desc: 'rising against Tostig • Morcar • exile • 1065',
        connective:
          'Turned Harold’s own brother into a bitter enemy seeking foreign invasion fleets in Flanders and Norway.',
        question: 'Why did the 1065 rising against Tostig end in his exile?',
        level_4:
          'Northumbrians rebelled against Tostig in October 1065 over heavy taxes, southern laws, Scottish raids, and murdered northern nobles; Harold refused to fight a civil war for him, forcing Tostig into angry exile.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Rebellion Anatomy',
          title: 'The Rising Against Tostig (October–November 1065)',
          default_index: 0,
          caption:
            'Explore why Northumbria rose up in 1065 and why Harold chose Morcar over his own brother.',
          items: [
            {
              tab_label: '1. Northern Anger',
              title: 'Why Northumbria Hated Earl Tostig (1055–65)',
              dates: 'Southern Outsider in the Danelaw',
              badge: 'Tax & Murder Grievances',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: 'Cultural Clash', value: 'Wessex Saxon Imposing Southern Laws on Danelaw' },
                { label: 'Abuse of Power', value: 'Heavy Geld Taxes & Seizing Church Lands' },
                { label: 'Final Spark', value: 'Assassination of Nobles Gospatric, Gamal & Ulf' },
              ],
              takeaway:
                'While failing to retaliate against King Malcolm III’s 1061 Scottish raid, Tostig murdered rival northern lords under safe-conduct.',
            },
            {
              tab_label: '2. York Seizure',
              title: '200 Rebels Seize York & Invite Morcar (Oct 1065)',
              dates: 'October 1065',
              badge: 'Mercian Alliance',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.2)',
              metrics: [
                { label: 'Rebel Action', value: 'Killed 200 of Tostig’s Housecarls & Took Treasury' },
                { label: 'Chosen Earl', value: 'Invited Morcar (Brother of Earl Edwin of Mercia)' },
                { label: 'March South', value: 'Armed Rebels Advanced to Northampton' },
              ],
              takeaway:
                'Uniting Northumbria with Edwin’s Mercia threatened to split England in half if Edward used force.',
            },
            {
              tab_label: '3. Harold’s Choice',
              title: 'Oxford Settlement & Tostig’s Exile (Nov 1065)',
              dates: '1 November 1065',
              badge: 'Fatal Family Breach',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.2)',
              metrics: [
                { label: 'King’s Wish', value: 'Furious Edward Ordered Army Raised' },
                { label: 'Harold’s Calculation', value: 'Avoided Civil War With Dying King on Throne' },
                { label: 'Outcome', value: 'Morcar Confirmed; Tostig Exiled to Flanders' },
              ],
              takeaway:
                'Tostig accused Harold of plotting the revolt to win northern backing for the crown, vowing bloody revenge.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l02_banner_bayeux_harold_coronation.jpg',
        vss_stat: 'Oct–Nov 1065: Morcar Installed & Tostig Exiled',
        vss_html:
          'In October 1065, the <strong>rising against Tostig</strong> erupted over heavy taxes and murdered northern nobles; Harold backed peace over civil war, driving furious Tostig into <strong>exile</strong> in Flanders.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> In October 1065, Godwin unity shattered during the <strong>rising against Tostig</strong> in Northumbria. As a southern Wessex Saxon ruling Anglo-Danish lords, Tostig spent months away at court and ignored Scottish raids. Worse still, he imposed steep geld taxes and had northern nobles Gospatric and Gamal murdered. Two hundred armed rebels seized York, slew Tostig’s guards, and invited Mercian noble <strong>Morcar</strong> to become earl.',
          '<span class="para-ref">[4.2]</span> Furious at this defiance, ailing King Edward ordered an army raised. Yet Harold met the rebels at Northampton and saw that civil war against Northumbria and Mercia would wreck England. Accepting rebel terms at Oxford, Edward confirmed Morcar and ordered Tostig’s <strong>exile</strong> by 1 November 1065. Convinced Harold had betrayed him for northern support, Tostig sailed to Flanders plotting revenge.',
        ],
      },
      {
        stage: 5,
        date: '5 JAN 1066',
        title: 'Death of Edward & Succession Crisis',
        tag: '⚰️ 5 JANUARY 1066 & CONTESTED CROWN',
        actor: 'Dying King Edward, Queen Edith & the Witan',
        trigger: 'Childless Deathbed Bequest, colliding with rival oaths and bloodlines.',
        desc: '5 January 1066 • death of Edward the Confessor • succession crisis',
        connective:
          'Following the death of Edward the Confessor without children, teenage Edgar Aethling was passed over as dying Edward commended Queen Edith and the kingdom to Harold.',
        question: 'Why did the death of Edward on 5 January 1066 cause a crisis?',
        level_4:
          'When childless Edward the Confessor died on 5 January 1066, Anglo-Saxon succession rules had no automatic first-born rule, pitting Edward’s deathbed bequest to Harold against Edgar Aethling, William, and Hardrada.',
        concept_widget: {
          type: 'spectrum_slider',
          eyebrow: 'Interactive Constitutional Dilemma',
          title: 'Succession Rules on 5 January 1066: Anglo-Saxon Custom vs Norman Custom',
          default_index: 0,
          stops: [
            {
              short_label: '1. Anglo-Saxon Custom',
              label: 'Novissima Verba (Deathbed Bequest) + Witan Election',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              summary:
                'Under English custom, a dying king’s final words before witnesses carried overriding weight, provided the Witan judged the candidate strong enough to defend the realm.',
              traits: [
                { category: 'Final Words', glyph: 'law', value: '5 Jan 1066: Entrusted Kingdom & Edith to Harold' },
                { category: 'Witan Priority', glyph: 'people', value: 'Proven Adult General Needed Against Invasions' },
                { category: 'Weakness of Edgar', glyph: 'leader', value: 'Teenaged Boy With Zero Following or Wealth' },
              ],
            },
            {
              short_label: '2. Norman Custom',
              label: 'Earlier Sworn Designation (1051 & 1064) Backed by Sacred Relics',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              summary:
                'Under Norman custom, a formal promise made in full health and confirmed by a vassal’s sacred oath on saints’ relics could never be cancelled on a deathbed.',
              traits: [
                { category: 'Prior Promise', glyph: 'church', value: '1051 Promise Renewed by 1064 Bayeux Oath' },
                { category: 'Papal Leverage', glyph: 'law', value: 'Branded Harold an Oath-Breaker & Usurper' },
                { category: 'Outcome', glyph: 'leader', value: 'No Peaceful Compromise Possible in 1066' },
              ],
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l02_src_b_edward_funeral_westminster.jpg',
        vss_stat: '5 January 1066: Zero Children & 4 Rivals',
        vss_html:
          'The <strong>death of Edward the Confessor</strong> on <strong>5 January 1066</strong> without children triggered an immediate <strong>succession crisis</strong> as English deathbed custom clashed head-on with Norman oath law.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Days after his rebuilt stone Westminster Abbey was consecrated at Christmas, a coma-weakened king rallied briefly. Following the <strong>death of Edward the Confessor</strong> on <strong>5 January 1066</strong>, England faced an immediate <strong>succession crisis</strong> because Edward and Queen Edith had no children. Under Anglo-Saxon custom, the crown did not pass automatically to the nearest blood relative if danger loomed.',
          '<span class="para-ref">[5.2]</span> Edward’s closest royal blood heir, fourteen-year-old great-nephew <strong>Edgar Aethling</strong>, possessed neither warriors nor estates. Witnessed by Queen Edith, Archbishop Stigand, and Robert FitzWimarc, dying Edward stretched out his hand to Harold. He commended Edith and the whole kingdom to Harold’s protection. As abbey bells tolled next morning, war clouds already gathered across two seas.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Bayeux Tapestry Scene 23 — Harold’s Oath on the Relics (c1070s)',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l02_src_a_bayeux_harold_oath.jpg',
        image_alt:
          'Bayeux Tapestry Scene 23 showing Harold Godwinson standing between two ornate reliquary altars touching both with outstretched hands while Duke William sits enthroned holding a sword',
        caption:
          'Bayeux Tapestry Scene 23: ‘Where Harold made an oath to Duke William’ (UBI HAROLD SACRAMENTUM FECIT WILLELMO DUCI, Public Domain).',
        provenance:
          'Embroidered linen frieze commissioned by Bishop Odo of Bayeux and stitched by Anglo-Saxon needleworkers in Kent, c1070s.',
        question_badge: 'Source Inference',
        question:
          'How does Source A visually emphasise the religious seriousness of Harold’s 1064 oath to Duke William?',
        model_answer:
          'Source A places Harold standing bareheaded between two sacred reliquary chests with both hands touching holy relics while an enthroned William points directly at him, visually framing any later breach as mortal sin against God and the saints.',
        context:
          'Commissioned by William’s half-brother Bishop Odo for Bayeux Cathedral, the tapestry justified the Conquest to Norman and English viewers alike.',
        discussion_prompt:
          'Why did Bishop Odo’s designers show Harold touching TWO reliquaries at the same time?',
      },
      {
        letter: 'B',
        title: 'Source B: Bayeux Tapestry Scene 26 — Funeral of Edward the Confessor (Jan 1066)',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l02_src_b_edward_funeral_westminster.jpg',
        image_alt:
          'Bayeux Tapestry Scene 26 showing pallbearers carrying King Edward’s shrouded bier toward newly completed Westminster Abbey beneath the Hand of God emerging from clouds',
        caption:
          'Bayeux Tapestry Scene 26 showing Edward the Confessor’s body carried into Westminster Abbey on 6 January 1066 while a workman fits the weathercock above (Public Domain).',
        provenance:
          'Bayeux Tapestry Scene 26 (HIC PORTATUR CORPUS EADWARDI REGIS AD ECCLESIAM SANCTI PETRI APOSTOLI), c1070s.',
        question_badge: 'Visual Sequencing',
        question:
          'Why did the designers of the Bayeux Tapestry place Edward’s funeral scene BEFORE his deathbed scene in reverse chronological order?',
        model_answer:
          'Placing the funeral before the deathbed scene drew viewers’ eyes straight from Edward’s dying conversation to Harold’s rapid coronation next door, subtly implying hurried opportunism while acknowledging that Edward did speak to Harold before dying.',
        context:
          'Westminster Abbey had been consecrated on 28 December 1065—still signified on the tapestry by the workman mounting the rooftop weathervane.',
        discussion_prompt:
          'What does the Hand of God reaching down from the clouds above Westminster Abbey suggest about Edward’s holiness?',
      },
      {
        letter: 'C',
        title: 'Source C: Vita Ædwardi Regis on Edward’s Deathbed Bequest (c1065–67)',
        type: 'text',
        quote:
          'Then the dying King turned to Harold and took his hand, saying: "I commend this woman [Queen Edith] with all the kingdom to your protection. Serve and honour her faithfully as your lady and sister, that she may not lose the rank due to her so long as she lives."',
        provenance:
          'Translated from the Vita Ædwardi Regis (The Life of King Edward who Rests at Westminster), commissioned by Queen Edith around 1065–67.',
        question_badge: 'Source Provenance',
        question:
          'Why is Source C particularly valuable—yet still open to interpretation—regarding what happened on 5 January 1066?',
        model_answer:
          'Source C was written contemporaneously for Queen Edith, an eyewitness beside Edward’s bed, confirming Edward entrusted the realm to Harold, yet its cautious phrasing ("to your protection") could mean either full kingship or temporary regency.',
        context:
          'In Anglo-Saxon custom, novissima verba (a dying person’s final witnessed bequest) overrode earlier promises.',
        discussion_prompt:
          'Why might Queen Edith’s biographer have used careful wording if finishing the text after Hastings in 1066–67?',
      },
      {
        letter: 'D',
        title: 'Source D: Anglo-Saxon Chronicle on the 1065 Rising Against Tostig',
        type: 'text',
        quote:
          'Soon after Michaelmas [October 1065] all the thegns in Yorkshire went to York and killed Earl Tostig’s housecarls—all that they could learn of—and seized his treasure; for they said he had robbed God first and stripped of life and land all those over whom he could wield power.',
        provenance:
          'Translated from the Anglo-Saxon Chronicle (C/D Manuscripts, entry for 1065), recording northern grievances against Earl Tostig.',
        question_badge: 'Causal Analysis',
        question:
          'According to Source D, why had Tostig lost the consent of Northumbrian thegns by October 1065?',
        model_answer:
          'Source D states that northern thegns accused Tostig of plundering church property ("robbed God first") and unlawfully killing and dispossessing local landowners, provoking unified armed resistance.',
        context:
          'Northern England guarded its lower geld assessments and Danelaw legal customs fiercely against interference from southern earls.',
        discussion_prompt:
          'Could Harold have kept Northumbria loyal in 1065 if he had marched north to restore Tostig by sword?',
      },
      {
        letter: 'E',
        title: 'Source E: William of Poitiers on Harold’s Oath in Normandy (c1071–77)',
        type: 'text',
        quote:
          'Harold swore of his own free will to William in clear words: that he would act as Duke William’s vicar at King Edward’s court, that he would strive with all his authority and wealth to secure the English monarchy for William after Edward’s death, and that he would hand over Dover Castle with a garrison.',
        provenance:
          'William of Poitiers, Gesta Guillelmi (Deeds of Duke William), written c1071–77 by Duke William’s Norman chaplain and former knight.',
        question_badge: 'Cross-Referencing',
        question:
          'Why must historians treat William of Poitiers’ account in Source E with caution when reconstructing the 1064 embassy?',
        model_answer:
          'As Duke William’s personal chaplain writing after 1066 to celebrate and legitimise the Conquest, Poitiers had a strong motive to insist Harold swore "of his own free will" and omit any hint that Harold could not leave Normandy until he complied.',
        context:
          'William of Poitiers sent copies of similar arguments to Pope Alexander II in 1066 to secure the papal banner.',
        discussion_prompt:
          'Compare Source C and Source E: why could both English and Norman followers genuinely believe God backed their leader?',
      },
    ],
    vocab: [
      {
        term: 'House of Godwin',
        definition:
          'The powerful Anglo-Saxon noble dynasty founded by Earl Godwin whose sons controlled Wessex, Northumbria, and East Anglia by 1060.',
      },
      {
        term: 'Sub-regulus',
        definition:
          'Latin title meaning ‘deputy king’ used by chroniclers to describe Harold Godwinson’s dominant military and political role under Edward.',
      },
      {
        term: 'Embassy',
        definition:
          'An official diplomatic mission sent to a foreign ruler, such as Harold Godwinson’s disputed 1064 journey to Normandy.',
      },
      {
        term: 'Relics',
        definition:
          'Sacred bones or possessions of Christian saints kept inside church altars upon which medieval oaths were sworn.',
      },
      {
        term: 'Perjury',
        definition:
          'The grave religious sin of breaking a solemn oath sworn before God upon holy relics.',
      },
      {
        term: 'Exile',
        definition:
          'Forced banishment from the kingdom, imposed on Tostig Godwinson in November 1065 after the Northumbrian rising.',
      },
      {
        term: 'Aethling',
        definition:
          'Old English title meaning a royal prince of the ruling bloodline eligible to be chosen as king, borne by young Edgar.',
      },
      {
        term: 'Novissima verba',
        definition:
          'Anglo-Saxon legal custom giving overriding authority to a dying ruler’s final witnessed deathbed bequest.',
      },
    ],
    vocab_cloze_text:
      'By 1060, the [House of Godwin] held richer estates than the Crown, making Earl Harold King Edward’s [Sub-regulus]. During his 1064 [Embassy] across the Channel, Harold swore an oath over holy [Relics] at Bayeux, letting Normans later accuse him of [Perjury]. In 1065, northern rebels forced Tostig into [Exile] in Flanders. When Edward died childless on 5 January 1066, teenage prince Edgar the [Aethling] was passed over as Harold claimed the throne through Edward’s [Novissima verba].',
    do_now: [
      {
        stage: 1,
        question: 'How many hides of land did a prosperous ceorl normally need to hold to become a warrior thegn?',
        answer: 'Five hides of land',
        explanation: 'From KT 1.1: Holding five hides of land with a gated hall and church enabled promotion to thegn.',
      },
      {
        stage: 2,
        question: 'What was the name of the advisory council of earls and bishops consulted by Anglo-Saxon kings?',
        answer: 'The Witan',
        explanation: 'From KT 1.1: The Witan advised the king on major affairs and confirmed royal successions.',
      },
      {
        stage: 3,
        question: 'Which royal official ran local shire courts, enforced writs, and collected geld taxes for the king?',
        answer: 'The shire reeve (sheriff)',
        explanation: 'From KT 1.1: Shire reeves represented direct royal authority across England’s forty shires.',
      },
      {
        stage: 4,
        question: 'What cash compensation system replaced violent family blood feuds under Anglo-Saxon law?',
        answer: 'Wergild',
        explanation: 'From KT 1.1: Wergild set fixed blood-price payments according to social rank (e.g. 1,200s for a thegn).',
      },
      {
        stage: 5,
        question: 'Roughly what percentage of late Anglo-Saxon England’s population lived in fortified burh towns?',
        answer: 'Around ten per cent',
        explanation: 'From KT 1.1: Around ten per cent lived in burhs where royal mints operated and witnessed trade took place.',
      },
    ],
    quiz: [
      { stage: 1, q: 'In what year did Harold Godwinson succeed his father as Earl of Wessex?', options: ['1042', '1053', '1063', '1065'], a: '1053', explanation: 'Earl Godwin died in April 1053 and Harold succeeded him as Earl of Wessex.' },
      { stage: 1, q: 'Which sister of Harold Godwinson was married to King Edward the Confessor?', options: ['Gytha', 'Queen Edith', 'Matilda', 'Ealdgyth'], a: 'Queen Edith', explanation: 'Edward the Confessor married Godwin’s daughter Edith in 1045, though the marriage remained childless.' },
      { stage: 1, q: 'How did the total annual land income of the Godwin family compare with King Edward’s royal estates around 1060?', options: ['Godwins £2,000 vs Crown £8,000', 'Godwins £7,500 vs Crown £6,000', 'Both earned £4,000 each', 'Godwins owned no land outside Kent'], a: 'Godwins £7,500 vs Crown £6,000', explanation: 'Godwin family lands generated roughly £7,500 a year, exceeding the Crown’s £6,000 estate income.' },
      { stage: 1, q: 'Which Welsh ruler did Harold and Tostig defeat in 1063, strengthening Harold’s military reputation?', options: ['Malcolm III', 'Gruffudd ap Llywelyn', 'Conan II', 'Bleddyn'], a: 'Gruffudd ap Llywelyn', explanation: 'Defeating Gruffudd ap Llywelyn in 1063 ended destructive Welsh border raids and enhanced Harold’s prestige.' },
      { stage: 2, q: 'In what year did Harold Godwinson undertake his controversial embassy to Normandy?', options: ['1051', '1058', '1064', '1066'], a: '1064', explanation: 'Harold sailed from Bosham on his embassy across the Channel in 1064.' },
      { stage: 2, q: 'Which local ruler seized Harold for ransom when Channel winds drove his ship ashore?', options: ['Count Baldwin of Flanders', 'Count Guy of Ponthieu', 'Duke Conan II of Brittany', 'King Philip I of France'], a: 'Count Guy of Ponthieu', explanation: 'Count Guy of Ponthieu imprisoned Harold at Beaurain until Duke William demanded his release.' },
      { stage: 2, q: 'According to later English accounts, why had Harold sailed across the Channel in 1064?', options: ['To negotiate the release of his hostage kinsmen Wulfnoth and Hakon', 'To offer Dover Castle to Normandy', 'To recruit Viking mercenaries', 'To attend the Pope’s synod in Rome'], a: 'To negotiate the release of his hostage kinsmen Wulfnoth and Hakon', explanation: 'English chronicler Eadmer wrote that Harold sought to free his brother Wulfnoth and nephew Hakon.' },
      { stage: 2, q: 'According to Norman chroniclers, why had King Edward sent Harold to Normandy in 1064?', options: ['To declare war on Brittany', 'To confirm Edward’s 1051 promise naming William heir to England', 'To buy stone for Westminster Abbey', 'To arrange Tostig’s marriage'], a: 'To confirm Edward’s 1051 promise naming William heir to England', explanation: 'William of Jumièges and William of Poitiers claimed Edward sent Harold to confirm William as successor.' },
      { stage: 3, q: 'Against which rival territory did Harold campaign alongside Duke William during 1064?', options: ['Flanders', 'Brittany', 'Anjou', 'Scotland'], a: 'Brittany', explanation: 'Harold fought alongside William against Duke Conan II of Brittany, including the siege of Dinan.' },
      { stage: 3, q: 'Upon what sacred objects did the Bayeux Tapestry show Harold swearing his oath to William?', options: ['A silver penny and a sword', 'Two reliquaries of saints’ relics', 'The Domesday Book', 'Edward’s royal seal'], a: 'Two reliquaries of saints’ relics', explanation: 'Scene 23 shows Harold standing between two reliquary chests touching both with outstretched hands.' },
      { stage: 3, q: 'Why was Harold’s 1064 oath so valuable to Duke William in 1066?', options: ['It legally abolished the English Witan', 'It enabled William to condemn Harold as an oath-breaker and win papal support', 'It gave William immediate control of York', 'It forced Harald Hardrada to ally with Normandy'], a: 'It enabled William to condemn Harold as an oath-breaker and win papal support', explanation: 'Accusing Harold of breaking an oath sworn on saints’ relics helped William win Pope Alexander II’s papal banner.' },
      { stage: 3, q: 'How did Harold’s English supporters argue that the 1064 oath did not bind England?', options: ['It was sworn under duress and could not override Edward’s final bequest or the Witan', 'William had never met Edward the Confessor', 'Relics were not recognised in English churches', 'Tostig had sworn the oath in Harold’s place'], a: 'It was sworn under duress and could not override Edward’s final bequest or the Witan', explanation: 'Under English custom, a forced promise abroad could not override novissima verba and Witan election.' },
      { stage: 4, q: 'When did the Northumbrian rising against Earl Tostig break out in York?', options: ['January 1063', 'May 1064', 'October 1065', 'September 1066'], a: 'October 1065', explanation: 'Rebel northern thegns marched into York in October 1065 while Tostig was hunting in Wiltshire with the King.' },
      { stage: 4, q: 'Which Mercian noble did the Northumbrian rebels invite to replace Tostig as their earl?', options: ['Gyrth', 'Morcar', 'Waltheof', 'Eadric'], a: 'Morcar', explanation: 'Rebels chose Morcar, younger brother of Earl Edwin of Mercia, uniting the two northern earldoms.' },
      { stage: 4, q: 'Which two grievances fuelled northern anger against Earl Tostig?', options: ['Banning Old English and building stone keeps', 'Heavy geld taxes and the assassination of northern nobles Gospatric and Gamal', 'Giving York to King Malcolm III of Scotland', 'Refusing to attend King Edward’s court'], a: 'Heavy geld taxes and the assassination of northern nobles Gospatric and Gamal', explanation: 'Tostig taxed Northumbria heavily, failed to punish Scottish raids, and had rival northern nobles murdered.' },
      { stage: 4, q: 'Where did Tostig flee in November 1065 after King Edward accepted rebel demands and exiled him?', options: ['Normandy', 'Flanders', 'Rome', 'Ireland'], a: 'Flanders', explanation: 'Tostig sailed to Flanders, ruled by his wife Judith’s brother-in-law/father Count Baldwin V.' },
      { stage: 5, q: 'On what exact date did King Edward the Confessor die?', options: ['28 December 1065', '5 January 1066', '20 September 1066', '14 October 1066'], a: '5 January 1066', explanation: 'Edward the Confessor died on 5 January 1066, triggering the succession crisis.' },
      { stage: 5, q: 'Which major royal church had been consecrated just days before Edward the Confessor’s death?', options: ['Canterbury Cathedral', 'Westminster Abbey', 'Durham Cathedral', 'Battle Abbey'], a: 'Westminster Abbey', explanation: 'Edward’s rebuilt Romanesque Westminster Abbey was consecrated on 28 December 1065.' },
      { stage: 5, q: 'Why did the Witan pass over Edward’s closest royal blood relative, Edgar Aethling, in January 1066?', options: ['Edgar lived permanently in Normandy', 'Edgar was an inexperienced teenager with no army or estates while invasion loomed', 'Edgar had joined Tostig’s revolt in York', 'Edgar was a monk under monastic vows'], a: 'Edgar was an inexperienced teenager with no army or estates while invasion loomed', explanation: 'Facing imminent foreign threats, the Witan needed a battle-tested adult general rather than a boy.' },
      { stage: 5, q: 'What did the Anglo-Saxon legal principle of novissima verba mean on 5 January 1066?', options: ['The eldest son must always inherit', 'A dying ruler’s final witnessed words carried decisive weight', 'The Pope chose disputed monarchs', 'Only earls born in Wessex could rule'], a: 'A dying ruler’s final witnessed words carried decisive weight', explanation: 'Novissima verba (‘last words’) treated Edward’s deathbed commendation to Harold as legally decisive.' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of the power of the House of Godwin by 1065. [4 marks]',
        feature1_model:
          'One feature of the power of the House of Godwin was its immense landed wealth across England’s earldoms. By 1060, Harold in Wessex alongside his brothers Tostig, Gyrth, and Leofwine controlled estates worth roughly £7,500 a year, exceeding King Edward’s own £6,000 royal land income.',
        feature2_model:
          'A second feature was the family’s military prestige and royal marriage alliance. Queen Edith was married to Edward the Confessor, while Harold’s 1063 victory over Welsh prince Gruffudd ap Llywelyn established him as Edward’s military deputy (sub-regulus).',
      },
      q4c: {
        question:
          '‘Tostig’s harsh rule was the main reason for the rising against him in 1065.’ How far do you agree? Explain your answer. [16 marks]',
        stimulus: ['Taxation in Northumbria', 'Harold Godwinson’s ambitions'],
        tier_l1:
          'I agree that Tostig’s harsh rule caused the 1065 rising because he taxed northern people heavily and killed local leaders. However, Tostig also came from the south so northerners disliked his customs, and Harold refused to fight for him because Harold wanted a peaceful kingdom before Edward died.',
        tier_l2:
          'Tostig’s harsh rule in Northumbria strongly provoked the October 1065 revolt. Unlike earlier northern earls, Tostig imposed steeper geld taxes, seized church properties, and ordered the murder of respected northern nobles Gospatric and Gamal even when they visited under safe-conduct. On the other hand, cultural differences and Scottish raids also mattered because Tostig was a Wessex outsider imposing southern Saxon laws on the Danelaw while failing to retaliate after Malcolm III raided in 1061. Finally, Harold Godwinson’s political calculation ensured the rising succeeded rather than being crushed.',
        tier_l4:
          '<p>Tostig’s oppressive, violent governance in Northumbria was unmistakably the primary trigger that sparked the October 1065 rising, though deep-seated Anglo-Danish regionalism created the explosive backdrop and Harold Godwinson’s succession calculations determined its triumphant outcome.</p><p>First, Tostig’s personal misrule united rival northern factions into open rebellion. Appointed in 1055, Tostig provoked resentment by levying heavy geld assessments despite Northumbria’s traditionally light tax burden and confiscating church estates, leading the Anglo-Saxon Chronicle to accuse him of robbing God. Worse still, in 1064–65 Tostig arranged the treacherous killings of leading northern nobles Gamal, Ulf, and Gospatric—breaking sacred bonds of lordly trust. Without such targeted tyranny, 200 Yorkshire thegns would not have marched into York in October 1065 to slaughter his housecarls.</p><p>Second, however, Tostig’s blunders only ignited rebellion so rapidly because he was an absentee southern Saxon outsider governing the proud Danelaw. Spending long periods hunting with King Edward in Wiltshire, Tostig imposed unfamiliar southern legal customs on Anglo-Danish wapentakes while failing to launch counter-raids when King Malcolm III of Scotland ravaged Northumberland in 1061. Northern lords therefore doubted both his cultural respect and his military competence.</p><p>Finally, Harold Godwinson’s ambitions did not cause the initial rising—despite Tostig’s furious accusation—but decisively shaped its success. Meeting Morcar and the armed rebels at Northampton, Harold recognised that waging civil war against united Northumbria and Mercia while Edward lay dying would shatter England’s defences and alienate the Witan. Overall, while Harold’s pragmatism turned revolt into Tostig’s exile, Tostig’s own heavy taxation, absentee neglect, and noble murders were the main reasons Northumbria rose up.</p>',
      },
    },
    four_corners: {
      prompt: 'Which event before 6 January 1066 did the greatest long-term damage to Harold Godwinson’s position?',
      corners: [
        { label: '1064 Normandy Oath', summary: 'Gave William sacred relic propaganda and Pope Alexander II’s banner.' },
        { label: 'Exiling Tostig (1065)', summary: 'Turned Harold’s own brother into an active recruiter of foreign fleets.' },
        { label: 'Morcar in Northumbria', summary: 'Placed northern defence in the hands of young Mercian earls.' },
        { label: 'Edward’s Late Bequest', summary: 'Left disputed deathbed words instead of a settled long-term heir.' },
      ],
    },
    standoff: {
      prompt: 'Did Harold Godwinson betray his brother Tostig in November 1065 out of selfish ambition or statesmanship?',
      leftSide: {
        title: 'Statesmanlike Necessity',
        points: [
          'Tostig had provoked Northumbria through heavy taxes, Scottish neglect, and noble assassinations.',
          'Fighting a winter civil war against Northumbria and Mercia would have crippled England as Edward lay dying.',
          'Confirming Morcar restored internal peace immediately across northern England.',
        ],
      },
      rightSide: {
        title: 'Calculated Dynastic Ambition',
        points: [
          'Tostig openly accused Harold of encouraging the rebels to remove a rival brother.',
          'Winning gratitude from Earls Edwin and Morcar secured vital Witan votes for Harold’s own coronation.',
          'Driving Tostig into angry exile created the exact northern invasion crisis that weakened Harold in September 1066.',
        ],
      },
    },
  },
  {
    id: 'lesson_1_3',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: '1066 Rival Claims & Northern Campaigns',
    title: 'KT 1.3: Rival Claimants, Gate Fulford & Stamford Bridge, 1066',
    enquiry: 'How did Harold survive two rival invasions in September 1066 yet leave southern England exposed?',
    datesBadge: 'Jan–25 Sept 1066',
    topicLabel: 'Key Topic 1: Anglo-Saxon England and the Norman Conquest, 1060–66',
    specification_anchor:
      '1.3 The rival claimants for the throne: Edgar Aethling, Harald Hardrada, William of Normandy and Harold Godwinson; coronation and reign; Gate Fulford (20 Sept) and Stamford Bridge (25 Sept 1066) and their significance.',
    learning_objective:
      'Compare the four rival claimants in January 1066, assess Harold’s coronation and southern defences, and evaluate the Battles of Gate Fulford (20 September) and Stamford Bridge (25 September 1066) and their significance.',
    banner_image: '/images/anglo_saxon_norman/l03_banner_bayeux_norman_fleet.jpg',
    banner_caption:
      'Bayeux Tapestry Scene 38 showing Duke William’s warhorses and knights crossing the English Channel toward Pevensey in late September 1066 (Public Domain).',
    bridges: ['Four Rivals', '8 Sept Disband', 'Fulford Marsh', '185-Mile Dash', 'Wind Shift'],
    stages: [
      {
        stage: 1,
        date: 'JAN 1066',
        title: 'Four Rival Claimants in 1066',
        tag: '👑 HAROLD, EDGAR, WILLIAM & HARDRADA',
        actor: 'Harold, Edgar Aethling, William & Hardrada',
        trigger: 'Four Competing Claims, pitting Witan election against blood, oaths, and Viking pacts.',
        desc: 'rival claimants • Edgar Aethling • Harald Hardrada • William of Normandy',
        connective:
          'Ensured that whoever took the crown in Westminster would face immediate twin invasions across the North Sea and Channel.',
        question: 'How strong were the four rival claimants for the throne in 1066?',
        level_4:
          'Four rival claimants competed in 1066: Harold Godwinson had Edward’s deathbed bequest and Witan backing, teenaged Edgar Aethling had royal blood, William of Normandy had 1051/1064 promises, and Harald Hardrada cited an old Viking pact.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Claimant Comparison',
          title: 'The Four Rival Claimants for the English Throne (January 1066)',
          default_index: 0,
          caption:
            'Compare bloodline, legal basis, and military strength across all four contenders in January 1066.',
          items: [
            {
              tab_label: '1. Harold Godwinson',
              title: 'Earl of Wessex & Sub-Regulus (Age ~44)',
              dates: 'Chosen by Witan • 6 Jan 1066',
              badge: 'Strongest Inside England',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.2)',
              metrics: [
                { label: 'Claim Basis', value: 'Edward’s 5 Jan Deathbed Words + Witan Election' },
                { label: 'Military Strength', value: 'Richest Earl + Veteran Housecarls + Fyrd' },
                { label: 'Vulnerability', value: 'Zero Royal Blood & 1064 Normandy Relic Oath' },
              ],
              takeaway:
                'On the spot at Westminster with proven command, Harold offered immediate defence.',
            },
            {
              tab_label: '2. Edgar Aethling',
              title: 'Grandson of King Edmund Ironside (Age ~14)',
              dates: 'Closest Royal Bloodline',
              badge: 'Passed Over for Youth',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.2)',
              metrics: [
                { label: 'Claim Basis', value: 'Direct Royal Wessex Bloodline (Title: Aethling)' },
                { label: 'Military Strength', value: 'Born in Hungary; Zero Estates or Retinue' },
                { label: 'Vulnerability', value: 'Too Young to Lead Armies Against William/Hardrada' },
              ],
              takeaway:
                'Legitimate by blood, yet the Witan could not risk a boy king facing foreign warlords.',
            },
            {
              tab_label: '3. William of Normandy',
              title: 'Duke of Normandy (Age ~38)',
              dates: 'Distant Cousin via Emma of Normandy',
              badge: 'Papal Banner Backing',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: 'Claim Basis', value: '1051 Promise by Edward + Harold’s 1064 Oath' },
                { label: 'Military Strength', value: 'Heavy Cavalry Knights + Papal Banner' },
                { label: 'Vulnerability', value: 'Required risky Channel Crossing With Horses' },
              ],
              takeaway:
                'Backed by Pope Alexander II, William recruited knights across Normandy, Brittany, and Flanders.',
            },
            {
              tab_label: '4. Harald Hardrada',
              title: 'King of Norway ("Hard-Ruler", Age ~50)',
              dates: 'Feared Former Varangian Commander',
              badge: '300-Ship Northern Fleet',
              color: '#7c3aed',
              bg_color: 'rgba(124,58,237,0.2)',
              metrics: [
                { label: 'Claim Basis', value: '1038 Pact Between Magnus of Norway & Harthacnut' },
                { label: 'Key Ally', value: 'Joined by Exiled Tostig & Northern Danelaw Links' },
                { label: 'Vulnerability', value: 'Weak Indirect Legal Claim Outside the North' },
              ],
              takeaway:
                'Hardrada saw Tostig’s invitation and England’s division as a chance to recreate Cnut’s empire.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/ki_harold_godwinson_penny.jpg',
        vss_stat: '4 Contenders: Harold, Edgar, William & Hardrada',
        vss_html:
          'Driven by competing <strong>motives</strong> and claims, four <strong>rival claimants</strong> contested 1066: <strong>Harold Godwinson</strong>, young prince <strong>Edgar Aethling</strong>, Duke <strong>William of Normandy</strong>, and Viking warlord <strong>Harald Hardrada</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Driven by sharp dynastic <strong>motives</strong>, four <strong>rival claimants</strong> contested England’s crown in January 1066. Inside Westminster, <strong>Harold Godwinson</strong> held Edward’s deathbed nomination, vast Wessex wealth, and proven military command despite lacking royal blood. Fourteen-year-old <strong>Edgar Aethling</strong> carried the purest royal bloodline as King Edmund Ironside’s grandson, yet possessed neither estates nor battle-hardened housecarls.',
          '<span class="para-ref">[1.2]</span> Overseas stood two formidable warriors. Across the Channel, Edward’s cousin <strong>William of Normandy</strong> invoked Edward’s 1051 promise and Harold’s 1064 relic oath, winning Pope Alexander II’s consecrated papal banner. Across the North Sea, Norwegian King <strong>Harald Hardrada</strong> claimed England through a 1038 Viking succession treaty between Magnus and Harthacnut. Exiled Tostig soon urged Hardrada to strike.',
        ],
      },
      {
        stage: 2,
        date: '6 JAN–8 SEPT 1066',
        title: 'Coronation & Southern Watch',
        tag: '☄️ WESTMINSTER CROWN & 8 SEPT DISBAND',
        actor: 'King Harold II & the Southern Fyrd',
        trigger: '8 September Supply Exhaustion, forcing Harold to send home the southern fyrd.',
        desc: 'coronation • reign as king • Isle of Wight • 8 September',
        connective:
          'Left the Sussex coast unguarded at the exact moment Hardrada sailed into Yorkshire and Channel winds shifted.',
        question: 'How did Harold secure his reign as king before September 1066?',
        level_4:
          'Crowned on 6 January 1066, Harold won northern loyalty at York, married Ealdgyth, and stationed a huge fleet and fyrd along the south coast until supplies ran out on 8 September.',
        image: '/images/anglo_saxon_norman/l03_b1_bayeux_halley_comet.jpg',
        image_alt:
          'Bayeux Tapestry Scenes 32–33 showing crowds pointing up in awe at Halley’s fiery comet while King Harold listens anxiously on his throne above ghostly ships',
        caption:
          'Bayeux Tapestry Scenes 32–33 showing Englishmen marvelling at Halley’s Comet in April 1066 while ghostly invasion ships appear beneath King Harold’s feet (Public Domain).',
        vss_stat: '4 Months on Coast Guard Until 8 Sept 1066',
        vss_html:
          'Following <strong>Harold Godwinson</strong>’s rapid <strong>coronation</strong> on 6 January, his early <strong>reign as king</strong> united York and guarded the south coast for four months until supplies ran out on 8 September.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Because the Witan was already gathered in London, <strong>Harold Godwinson</strong>’s <strong>coronation</strong> took place on 6 January 1066, right after Edward’s burial. Norman writers claimed disgraced Stigand crowned him, whereas English accounts named respected Archbishop Ealdred of York. Starting his <strong>reign as king</strong> briskly, Harold rode north to York with Bishop Wulfstan to win northern trust.',
          '<span class="para-ref">[2.2]</span> Harold sealed his alliance with Earls Edwin and Morcar by marrying their sister Ealdgyth. He returned south after Halley’s Comet blazed overhead in April and Tostig raided Kent and Lindsey. From May until September, Harold stationed a huge English fyrd and fleet along the south coast. Yet on 8 September, exhausted food supplies forced him to disband them.',
        ],
      },
      {
        stage: 3,
        date: '20 SEPT 1066',
        title: 'Battle of Gate Fulford',
        tag: '⚔️ 20 SEPT 1066 • YORK MARSHLAND DEFEAT',
        actor: 'Harald Hardrada, Tostig, Edwin & Morcar',
        trigger: 'Open-Field Marsh Trap, routing Edwin and Morcar’s outnumbered northern levies.',
        desc: 'Gate Fulford • 20 September 1066 • Edwin and Morcar',
        connective:
          'Forced York to surrender hostages and compelled King Harold to march 185 miles north at breakneck speed.',
        question: 'Why did Edwin and Morcar lose the Battle of Gate Fulford?',
        level_4:
          'At Gate Fulford on 20 September 1066, young Earls Edwin and Morcar fought outside York’s walls with marshland and the River Ouse trapping their flanks, allowing Hardrada’s veteran Vikings to crush their army.',
        image: '/images/anglo_saxon_norman/l03_b2_gokstad_viking_longship.jpg',
        image_alt:
          'Preserved ninth-century clinker-built oak Scandinavian Viking longship on display in Oslo showing its shallow draught hull',
        caption:
          'Clinker-built Scandinavian oak longship (Gokstad ship, Oslo), illustrating the shallow-draught warships that carried Hardrada’s army up the Humber and Ouse to Riccall (CC BY-SA 3.0).',
        vss_stat: '20 Sept 1066: Heavy Northern Losses Outside York',
        vss_html:
          'The grim <strong>outcome</strong> of the Battle of <strong>Gate Fulford</strong> on <strong>20 September 1066</strong> saw Hardrada and Tostig defeat young Earls Edwin and Morcar outside York.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Days after Harold stood down his southern fleet, Harald Hardrada sailed 300 warships and roughly 9,000 warriors to Yorkshire, joined by Tostig. Rowing up the Humber and River Ouse to Riccall, they marched toward York. Instead of sheltering behind York’s stout Roman walls to await Harold, young Earls <strong>Edwin and Morcar</strong> led 5,000 troops out to block the road.',
          '<span class="para-ref">[3.2]</span> At the Battle of <strong>Gate Fulford</strong> on <strong>20 September 1066</strong>, English positioning proved costly between the River Ouse and deep marshland. Morcar’s wing initially pushed Tostig back, yet Hardrada wheeled his elite banner guard inward. Hundreds of trapped Englishmen drowned in the marsh. As a bitter <strong>outcome</strong>, York surrendered hostages on 24 September.',
        ],
      },
      {
        stage: 4,
        date: '25 SEPT 1066',
        title: 'Battle of Stamford Bridge',
        tag: '🪓 25 SEPT 1066 • HARDRADA & TOSTIG SLAIN',
        actor: 'King Harold II vs Hardrada & Tostig',
        trigger: '185-Mile Five-Day March, catching Hardrada’s Vikings without their mail shirts.',
        desc: 'Stamford Bridge • 25 September 1066 • River Derwent',
        connective:
          'Ended the Scandinavian threat permanently, yet battered Harold’s finest housecarls 190 miles north of London.',
        question: 'How did Harold crush Hardrada and Tostig at Stamford Bridge?',
        level_4:
          'Marching 185 miles north in five days, Harold surprised Hardrada and Tostig at Stamford Bridge on 25 September 1066 while their mail shirts lay back on their ships, killing both leaders in a crushing victory.',
        image: '/images/anglo_saxon_norman/l03_b4_stamford_bridge_derwent.jpg',
        image_alt:
          'River Derwent crossing at Stamford Bridge in East Yorkshire lined by green riverbanks',
        caption:
          'The River Derwent crossing at Stamford Bridge east of York, where Harold’s rapid march surprised Hardrada and Tostig on 25 September 1066 (CC BY-SA 2.0).',
        vss_stat: '25 Sept 1066: Only 24 of 300 Ships Returned Home',
        vss_html:
          'Marching 185 miles in five days, Harold caught the Vikings unarmoured at <strong>Stamford Bridge</strong> on <strong>25 September 1066</strong>, slaying both Hardrada and Tostig.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Hearing news of Hardrada’s landing, King Harold gathered his housecarls and marched 185 miles north from London to Yorkshire in five days. He gathered shire levies along the Roman road. Expecting peaceful hostages on a warm morning at the Derwent, Hardrada and Tostig marched lightly armed. They left their heavy chainmail shirts and a third of their men back at Riccall.',
          '<span class="para-ref">[4.2]</span> Storming through York, Harold struck at the Battle of <strong>Stamford Bridge</strong> on <strong>25 September 1066</strong>. Even after a lone Viking warrior held the narrow wooden bridge briefly, English troops crossed and attacked Hardrada’s circular shield wall on the east bank. Hardrada fell with an arrow through his throat, Tostig was cut down beside him, and barely twenty-four Viking ships sailed home.',
        ],
      },
      {
        stage: 5,
        date: '27–28 SEPT 1066',
        title: 'Significance of the Northern Battles',
        tag: '🌬️ DEPLETED HOUSECARLS & PEVENSEY LANDING',
        actor: 'Exhausted Housecarls & Duke William',
        trigger: '27 September Channel Wind Shift, landing William unopposed while Harold lay in York.',
        desc: 'significance • housecarls • Pevensey • overconfidence',
        connective:
          'Turned Harold’s greatest northern triumph into a fatal strategic handicap before he ever reached Sussex.',
        question: 'Why were Gate Fulford and Stamford Bridge fatal for Harold later?',
        level_4:
          'Although Stamford Bridge destroyed the Viking threat, the northern battles weakened Edwin and Morcar’s levies, killed elite housecarls, left the south coast unguarded when William landed on 28 September, and bred fatal haste.',
        concept_widget: {
          type: 'spectrum_slider',
          eyebrow: 'Interactive Strategic Assessment',
          title: 'The Significance of Gate Fulford & Stamford Bridge (September 1066)',
          default_index: 0,
          caption: 'Compare Harold’s immediate northern victory against its costly impact on the Battle of Hastings.',
          stops: [
            {
              short_label: '1. Immediate Triumph',
              label: 'Total Destruction of the Scandinavian Invasion Threat',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.2)',
              summary:
                'Stamford Bridge proved the speed of Anglo-Saxon mobilisation and Harold’s decisive generalship, eliminating Europe’s most feared warrior and exiled Tostig in a single afternoon.',
              traits: [
                { category: 'Northern Security', glyph: 'leader', value: 'Hardrada & Tostig Killed; Truce Signed' },
                { category: 'Logistical Speed', glyph: 'law', value: '185 Miles Covered in Five Days' },
                { category: 'Prestige Boost', glyph: 'people', value: 'Proved Witan Chose an Able General' },
              ],
            },
            {
              short_label: '2. Fatal Cost for Oct 14',
              label: 'Exhausted Elite Troops, Unopposed Landing & Overconfident Rush',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              summary:
                'Fighting two bloody battles inside five days stripped England of northern reinforcements, thinned Harold’s veteran housecarls, and pulled the King 250 miles away from Sussex.',
              traits: [
                { category: 'Northern Losses', glyph: 'people', value: 'Edwin & Morcar’s Shattered Levies Stayed Behind' },
                { category: 'Channel Timing', glyph: 'church', value: '28 Sept: William Landed Unopposed at Pevensey' },
                { category: 'Tactical Trap', glyph: 'leader', value: 'Bred Overconfidence in Surprise Forced Marches' },
              ],
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/atlas/asn_atlas_era_1_1066_invasions_hastings.svg',
        vss_stat: '28 Sept 1066: William Lands 250 Miles South',
        vss_html:
          'The <strong>significance</strong> of both northern battles proved immense: shattered Mercian and Northumbrian levies stayed behind, elite housecarls fell, and William landed unopposed at Pevensey on 28 September.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Despite annihilating the Norwegian threat, the strategic <strong>significance</strong> of Gate Fulford and Stamford Bridge harmed Harold gravely. First, shattered northern levies under Earls Edwin and Morcar never marched south in time to fight beside him in Sussex. Second, fierce hand-to-hand combat on the Derwent killed or wounded scores of Harold’s irreplaceable professional housecarls and left survivors physically drained.',
          '<span class="para-ref">[5.2]</span> Worst of all, while Harold stood 250 miles north in Yorkshire, Channel winds swung south on 27 September. Next morning, 28 September, Duke William’s 700-ship fleet landed completely unopposed at <strong>Pevensey Bay</strong> without facing a single English warship. Flushed with the stunning success of his surprise forced march to Stamford Bridge, Harold immediately raced south again—gambling that speed would work twice.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Anglo-Saxon Chronicle (C-Text) on Stamford Bridge (25 Sept 1066)',
        type: 'text',
        quote:
          'Then Harold our King came upon the Norwegians unawares beyond the bridge, and they closed together there and continued fighting very fiercely until late in the day. And there was slain Harald Fairhair [Hardrada] King of Norway, and Earl Tostig, and a countless multitude of men... and the King granted peace to Olaf, the Norwegian king’s son, and they went to their ships with twenty-four vessels.',
        provenance:
          'Translated from the Anglo-Saxon Chronicle (Abingdon C-Manuscript, contemporary entry for 1066).',
        question_badge: 'Source Inference',
        question:
          'What can you infer from Source A about both the ferocity and the decisiveness of Stamford Bridge?',
        model_answer:
          'Source A shows that although Harold caught the Norwegians by surprise ("unawares"), combat lasted furiously until late afternoon before ending so decisively that both Hardrada and Tostig died and survivors needed only twenty-four ships.',
        context:
          'Even without mail shirts, Hardrada’s veteran warriors inflicted heavy casualties on Harold’s front-rank housecarls before collapsing.',
        discussion_prompt:
          'Why did a battle lasting "until late in the day" hurt Harold even though he won completely?',
      },
      {
        letter: 'B',
        title: 'Source B: Bayeux Tapestry Scene 35 — Building Duke William’s Fleet (1066)',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l03_src_b_bayeux_shipbuilding_scene35.jpg',
        image_alt:
          'Bayeux Tapestry Scene 35 showing woodcutters felling tall trees with axes and shipwrights planing planks and hammering clinker-built hulls after Duke William orders ships built',
        caption:
          'Bayeux Tapestry Scene 35: ‘Here Duke William ordered ships to be built’ (HIC WILLELM DUX IUSSIT NAVES EDIFICARE, Public Domain).',
        provenance:
          'Bayeux Tapestry Scene 35, embroidered linen frieze, c1070s.',
        question_badge: 'Historical Utility',
        question:
          'How useful is Source B for understanding the logistical scale of William of Normandy’s 1066 invasion preparations?',
        model_answer:
          'Source B is highly useful because it depicts the organised mobilisation of foresters, carpenters, and shipwrights building transport vessels capable of ferrying roughly 7,000 men and 2,000 warhorses across the Channel.',
        context:
          'William gathered around 700 ships and pre-cut timber castle kits at Dives-sur-Mer and Saint-Valery-sur-Somme during summer 1066.',
        discussion_prompt:
          'Why was transporting 2,000 warhorses across the Channel far harder than Hardrada’s Viking crossing?',
      },
      {
        letter: 'C',
        title: 'Source C: Evaluating Later Saga Memory — Snorri Sturluson’s Heimskringla (c1230)',
        type: 'text',
        quote:
          'Earl Tostig asked King Harold what offer he would make to his ally King Harald Sigurdsson [Hardrada] for his trouble. The rider answered: "Seven feet of English ground, or as much more as he is taller than other men!"',
        provenance:
          'Snorri Sturluson, Heimskringla (King Harald’s Saga, written in Iceland c1230—over 160 years after 1066).',
        question_badge: 'Source Provenance',
        question:
          'Why do historians treat famous speeches in Source C differently from the contemporary 1066 Anglo-Saxon Chronicle in Source A?',
        model_answer:
          'Written over 160 years later in Iceland for literary dramatic effect, Source C invents heroic battlefield dialogue—and mistakenly describes English cavalry charges—making it far less reliable on 1066 tactics than contemporary English annals.',
        context:
          'Comparing twelfth- and thirteenth-century sagas against contemporary 1066 chronicles teaches rigorous source provenance.',
        discussion_prompt:
          'Why did Icelandic saga writers in c1230 portray Hardrada’s last stand so heroically?',
      },
      {
        letter: 'D',
        title: 'Source D: John of Worcester on the Marsh Trap at Gate Fulford (c1120s)',
        type: 'text',
        quote:
          'The young earls Edwin and Morcar met the Norwegians with a large army before the city of York at Fulford... Yet after fighting bravely at the start, more Englishmen were drowned in the river and deep marshy ditch than were slain on the field.',
        provenance:
          'Translated from the Chronicle of John of Worcester (early twelfth century, drawing upon lost eleventh-century northern annals).',
        question_badge: 'Causal Analysis',
        question:
          'How does Source D help explain why Edwin and Morcar were unable to reinforce Harold three weeks later at Hastings?',
        model_answer:
          'Source D reveals that Edwin and Morcar’s northern levies suffered devastating losses trapped between the River Ouse and marshland on 20 September, leaving their surviving forces battered and reorganising far behind Harold’s march.',
        context:
          'Had Edwin and Morcar held York’s walls for five days until Harold arrived, their army would have remained intact.',
        discussion_prompt:
          'Why did Edwin and Morcar choose open battle at Fulford instead of retreating behind York’s walls?',
      },
      {
        letter: 'E',
        title: 'Source E: Reference Map — The 1066 Campaigns (Gate Fulford, Stamford Bridge & Hastings)',
        type: 'visual',
        image: '/images/anglo_saxon_norman/atlas/asn_atlas_era_1_1066_invasions_hastings.svg',
        image_alt:
          'Natural Earth GIS historical campaign map showing Hardrada’s Viking fleet to the Humber, Harold’s marches to Stamford Bridge and Hastings, and William’s crossing from Saint-Valery to Pevensey',
        caption:
          'Reference Map: Anglo-Saxon Earldoms, Hardrada’s Humber Landing, Stamford Bridge (25 Sept) & Hastings (14 Oct 1066).',
        provenance:
          'The History Revision Hub Cartographic Studio (Natural Earth 1:10m GIS vectors grounded in 1066 campaign chronology).',
        question_badge: 'Geographical Synthesis',
        question:
          'Using Reference Map Source E, explain how geography magnified the military challenge facing King Harold in autumn 1066.',
        model_answer:
          'Reference Map Source E shows England stretched across 375 miles of marching roads between Yorkshire and Sussex, forcing Harold to march 185 miles north to Stamford Bridge and 190 miles back south within three weeks while two separate seas exposed opposite coasts.',
        context:
          'No other eleventh-century European ruler had to defeat two major amphibious invasions at opposite ends of a kingdom inside three weeks.',
        discussion_prompt:
          'Looking at Reference Map Source E, should Harold have waited in London in early October for fresh shire levies?',
      },
    ],
    vocab: [
      {
        term: 'Rival claimants',
        definition:
          'The four contenders—Harold Godwinson, Edgar Aethling, William of Normandy, and Harald Hardrada—who disputed England’s crown in 1066.',
      },
      {
        term: 'Papal banner',
        definition:
          'The sacred flag blessed by Pope Alexander II and sent to Duke William in 1066, turning the Norman invasion into a holy enterprise.',
      },
      {
        term: 'Select fyrd',
        definition:
          'Trained shire militia fighters summoned at one warrior per five hides of land for fixed forty-day royal campaigns.',
      },
      {
        term: 'Housecarls',
        definition:
          'Full-time professional Anglo-Saxon warrior bodyguards clad in chainmail who fought on foot with two-handed Danish battle-axes.',
      },
      {
        term: 'Gate Fulford',
        definition:
          'Battle outside York on 20 September 1066 where Harald Hardrada and Tostig defeated young Earls Edwin and Morcar.',
      },
      {
        term: 'Stamford Bridge',
        definition:
          'Battle east of York on 25 September 1066 where Harold’s rapid forced march surprised and killed both Hardrada and Tostig.',
      },
      {
        term: 'Shield wall',
        definition:
          'Tight defensive infantry formation in which warriors overlapped round or kite shields shoulder-to-shoulder against enemy attacks.',
      },
      {
        term: 'Attrition',
        definition:
          'The steady wearing down of elite soldiers, supplies, and strength through repeated battles and exhausting marches.',
      },
    ],
    vocab_cloze_text:
      'In January 1066, four [Rival claimants] contested England’s throne while Pope Alexander II sent Duke William a consecrated [Papal banner]. After food shortages forced Harold to disband the southern [Select fyrd] on 8 September, Hardrada defeated Edwin and Morcar at [Gate Fulford] on 20 September. Marching north with his elite [Housecarls], Harold shattered the Viking [Shield wall] and slew Hardrada at [Stamford Bridge] on 25 September, yet severe [Attrition] weakened his army before Sussex.',
    do_now: [
      {
        stage: 1,
        question: 'In what year did Harold Godwinson become Earl of Wessex after his father’s death?',
        answer: '1053',
        explanation: 'From KT 1.2: Harold succeeded Earl Godwin as Earl of Wessex in spring 1053.',
      },
      {
        stage: 2,
        question: 'Which local French count seized Harold Godwinson when storms blew him ashore in 1064?',
        answer: 'Count Guy of Ponthieu',
        explanation: 'From KT 1.2: Count Guy of Ponthieu imprisoned Harold until Duke William secured his release.',
      },
      {
        stage: 3,
        question: 'Who did the Northumbrian rebels invite in October 1065 to replace Tostig as Earl of Northumbria?',
        answer: 'Morcar',
        explanation: 'From KT 1.2: Rebels invited Mercian noble Morcar, leading to Tostig’s exile in November 1065.',
      },
      {
        stage: 4,
        question: 'On what exact date did King Edward the Confessor die?',
        answer: '5 January 1066',
        explanation: 'From KT 1.2: Edward the Confessor died childless on 5 January 1066.',
      },
      {
        stage: 5,
        question: 'What was the blood-price wergild of an Anglo-Saxon warrior thegn?',
        answer: '1,200 shillings',
        explanation: 'From KT 1.1: A thegn’s wergild stood at 1,200 shillings compared with 200 shillings for a ceorl.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Which of the four 1066 claimants was the teenage grandson of King Edmund Ironside?', options: ['Harold Godwinson', 'Edgar Aethling', 'Harald Hardrada', 'Tostig Godwinson'], a: 'Edgar Aethling', explanation: 'Edgar Aethling (~14) held the direct royal Wessex bloodline.' },
      { stage: 1, q: 'Upon what basis did Norwegian King Harald Hardrada claim the English crown in 1066?', options: ['Edward’s 1051 promise in London', 'A 1038 succession pact between King Magnus of Norway and King Harthacnut', 'Marriage to Harold’s sister Edith', 'A grant from Pope Alexander II'], a: 'A 1038 succession pact between King Magnus of Norway and King Harthacnut', explanation: 'Hardrada claimed he inherited Magnus’s 1038 mutual-succession agreement with Danish-English King Harthacnut.' },
      { stage: 1, q: 'What religious symbol did Pope Alexander II send to bolster William of Normandy’s 1066 campaign?', options: ['St Edward’s Crown', 'A consecrated papal banner and ring', 'The Lindisfarne Gospels', 'Canterbury’s archiepiscopal pallium'], a: 'A consecrated papal banner and ring', explanation: 'The papal banner framed William’s invasion as a papally approved mission to punish perjury and reform the English Church.' },
      { stage: 1, q: 'Which exiled English noble joined Harald Hardrada to guide his invasion of Yorkshire?', options: ['Gyrth Godwinson', 'Tostig Godwinson', 'Earl Waltheof', 'Hereward the Wake'], a: 'Tostig Godwinson', explanation: 'Exiled former Earl of Northumbria Tostig allied with Hardrada in 1066.' },
      { stage: 2, q: 'Where was Harold Godwinson crowned King on 6 January 1066?', options: ['Winchester Cathedral', 'Westminster Abbey', 'Canterbury Cathedral', 'York Minster'], a: 'Westminster Abbey', explanation: 'Harold was crowned at newly consecrated Westminster Abbey on 6 January 1066.' },
      { stage: 2, q: 'Whose sister, Ealdgyth, did King Harold marry in early 1066 to cement northern loyalty?', options: ['Duke William’s sister', 'Earls Edwin and Morcar’s sister', 'King Malcolm III’s sister', 'Count Baldwin’s sister'], a: 'Earls Edwin and Morcar’s sister', explanation: 'Marrying Ealdgyth bound the powerful Mercian and Northumbrian earls to Harold’s new reign.' },
      { stage: 2, q: 'What astronomical event in April 1066 was seen across Europe as an omen of royal upheaval?', options: ['A total solar eclipse', 'Halley’s Comet', 'The Northern Lights over London', 'A meteor strike at Bosham'], a: 'Halley’s Comet', explanation: 'Halley’s Comet blazed across the night sky in April 1066, depicted on Bayeux Tapestry Scene 32.' },
      { stage: 2, q: 'Why did King Harold have to disband his southern fyrd and fleet on 8 September 1066?', options: ['A treaty had been signed with Normandy', 'Provisions had run out and men needed to bring in the autumn harvest', 'William’s fleet had been sunk in a storm', 'The Witan ordered him to invade Norway'], a: 'Provisions had run out and men needed to bring in the autumn harvest', explanation: 'After four months under arms, food supplies were exhausted and fyrd service limits had expired.' },
      { stage: 3, q: 'Roughly how many warships carried Harald Hardrada’s army to Yorkshire in September 1066?', options: ['Around 50 ships', 'Around 300 ships', 'Around 700 ships', 'Around 1,200 ships'], a: 'Around 300 ships', explanation: 'Hardrada sailed with roughly 300 longships carrying around 8,000–10,000 warriors.' },
      { stage: 3, q: 'On what date was the Battle of Gate Fulford fought outside York?', options: ['8 September 1066', '20 September 1066', '25 September 1066', '14 October 1066'], a: '20 September 1066', explanation: 'Gate Fulford took place two miles south of York on 20 September 1066.' },
      { stage: 3, q: 'Which two English earls commanded the defeated army at Gate Fulford?', options: ['Gyrth and Leofwine', 'Edwin and Morcar', 'Harold and Tostig', 'Waltheof and Ralph'], a: 'Edwin and Morcar', explanation: 'Young brother-earls Edwin of Mercia and Morcar of Northumbria fought outside York.' },
      { stage: 3, q: 'What terrain feature trapped fleeing English troops during the Battle of Gate Fulford?', options: ['Chalk sea cliffs', 'The River Ouse and deep waterlogged marshland', 'Dense pine forest', 'A Roman stone viaduct'], a: 'The River Ouse and deep waterlogged marshland', explanation: 'Pinned between the Ouse and a marshy ditch, hundreds of English soldiers drowned when their line broke.' },
      { stage: 4, q: 'Roughly how far did King Harold march from London to Yorkshire in five days?', options: ['Around 60 miles', 'Around 185 miles', 'Around 350 miles', 'Around 40 miles'], a: 'Around 185 miles', explanation: 'Harold’s army covered roughly 185 miles up Roman Ermine Street in five days.' },
      { stage: 4, q: 'On what date did Harold win the Battle of Stamford Bridge?', options: ['20 September 1066', '25 September 1066', '28 September 1066', '14 October 1066'], a: '25 September 1066', explanation: 'Stamford Bridge was fought east of York on 25 September 1066.' },
      { stage: 4, q: 'Why were Hardrada and Tostig’s Vikings vulnerable when Harold attacked at Stamford Bridge?', options: ['They had no shields or axes with them', 'They had left their chainmail shirts and a third of their men back at their ships', 'Their ships had drifted back to Norway', 'Tostig defected to Harold’s side'], a: 'They had left their chainmail shirts and a third of their men back at their ships', explanation: 'Expecting peaceful hostage handovers on a warm day, the Vikings had left their mail armour at Riccall.' },
      { stage: 4, q: 'How many of the 300 Norwegian ships were needed to carry the surviving Vikings home after Stamford Bridge?', options: ['24 ships', '120 ships', '200 ships', 'All 300 ships'], a: '24 ships', explanation: 'Chroniclers recorded that just twenty-four vessels sufficed to carry the survivors away under truce.' },
      { stage: 5, q: 'Where and when did William of Normandy’s invasion fleet land unopposed in southern England?', options: ['Dover on 20 September 1066', 'Pevensey Bay on 28 September 1066', 'Portsmouth on 5 October 1066', 'Bosham on 12 October 1066'], a: 'Pevensey Bay on 28 September 1066', explanation: 'After winds shifted on 27 September, William landed unopposed at Pevensey Bay on 28 September 1066.' },
      { stage: 5, q: 'Why had William’s fleet remained stuck in northern France throughout August and most of September?', options: ['Rebellion in Rouen', 'Unfavourable northerly winds across the English Channel', 'Waiting for Harald Hardrada’s permission', 'Lack of horses'], a: 'Unfavourable northerly winds across the English Channel', explanation: 'Adverse Channel winds pinned William’s fleet at Dives and Saint-Valery until 27 September—luckily after Harold disbanded his fleet.' },
      { stage: 5, q: 'Why did Earls Edwin and Morcar fail to fight alongside Harold at Hastings on 14 October?', options: ['They had been captured by Hardrada', 'Their northern levies were badly mauled at Gate Fulford and lagged behind Harold’s rapid march south', 'They had sailed to Flanders', 'Harold banned them from southern England'], a: 'Their northern levies were badly mauled at Gate Fulford and lagged behind Harold’s rapid march south', explanation: 'Heavy casualties at Gate Fulford and Harold’s refusal to wait in London meant northern troops never arrived at Senlac.' },
      { stage: 5, q: 'How did the manner of Harold’s triumph at Stamford Bridge negatively shape his decisions in October 1066?', options: ['He abandoned the shield wall tactic completely', 'Success through a rapid surprise forced march encouraged him to rush at William before gathering full levies', 'He dismissed his remaining housecarls', 'He gave command of his army to Edgar Aethling'], a: 'Success through a rapid surprise forced march encouraged him to rush at William before gathering full levies', explanation: 'Having crushed Hardrada through speed and surprise, Harold tried to repeat the tactic against William’s well-scouted cavalry.' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of Harald Hardrada’s claim and invasion of England in 1066. [4 marks]',
        feature1_model:
          'One feature was Hardrada’s dynastic claim rooted in Scandinavian treaties. As King of Norway, he claimed England through a 1038 agreement between his predecessor King Magnus and Anglo-Danish King Harthacnut promising that if either died childless, the other would inherit.',
        feature2_model:
          'A second feature was his large northern amphibious invasion allied with exiled Tostig Godwinson. Sailing roughly 300 longships up the Humber and River Ouse in September 1066, Hardrada defeated Edwin and Morcar at Gate Fulford before falling at Stamford Bridge.',
      },
      q4b: {
        question: 'Explain why the Battles of Gate Fulford and Stamford Bridge were significant for the Norman Conquest in 1066. [12 marks]',
        stimulus: ['Harold’s housecarls', 'The south coast'],
        tier_l1:
          'Gate Fulford and Stamford Bridge mattered a lot because Harold had to march all the way north to Yorkshire to fight the Vikings, leaving the south coast empty when William landed. Also, many of Harold’s best soldiers died or got tired before Hastings.',
        tier_l2:
          'First, fierce fighting in Yorkshire weakened Harold’s elite housecarls and northern earls. At Gate Fulford on 20 September, Edwin and Morcar lost hundreds of northern troops in the marshes, while breaking the Viking shield wall at Stamford Bridge on 25 September killed irreplaceable housecarls and exhausted survivors across 375 miles of marching. Second, marching north left the south coast unguarded after Harold disbanded the southern fyrd on 8 September, allowing William to land unopposed at Pevensey Bay on 28 September.',
        tier_l4:
          '<p>First, the Yorkshire battles inflicted severe military attrition on England’s finest fighting men just nineteen days before Hastings. At Gate Fulford on 20 September, Hardrada mauled the northern levies of Earls Edwin and Morcar so badly that neither earl fought beside Harold in Sussex. Five days later at Stamford Bridge, breaking Hardrada’s desperate shield wall cost King Harold scores of veteran chainmail-clad housecarls, while marching 185 miles north and 190 miles back south drained the physical stamina of his core retinue.</p><p>Second, the timing of the northern invasion stripped the south coast of defences at the decisive moment. Having already disbanded his southern fyrd and fleet on 8 September when provisions ran out, Harold stood 250 miles away in York when Channel winds shifted south on 27 September. Consequently, Duke William’s 700 ships landed 7,000 men and 2,000 warhorses completely unopposed at Pevensey Bay on 28 September, giving William vital days to build castles at Pevensey and Hastings.</p><p>Finally, the sheer brilliance of Stamford Bridge bred dangerous tactical overconfidence in Harold’s leadership. Having annihilated Hardrada by marching at breakneck speed to catch an enemy unprepared, Harold ignored advice from his brother Gyrth to wait in London for full shire levies and archers, rushing instead toward Sussex against an alert Duke William whose scouts prevented any repeat surprise.</p>',
      },
    },
    four_corners: {
      prompt: 'Which claimant in January 1066 possessed the most convincing overall case for the English crown?',
      corners: [
        { label: 'Harold Godwinson', summary: 'Edward’s final deathbed bequest, Witan election, and proven English defence.' },
        { label: 'William of Normandy', summary: 'Edward’s 1051 promise, Harold’s 1064 relic oath, and papal blessing.' },
        { label: 'Edgar Aethling', summary: 'The sole direct male descendant of the ancient Wessex royal bloodline.' },
        { label: 'Harald Hardrada', summary: 'Northern Danelaw ties and the 1038 Scandinavian royal succession treaty.' },
      ],
    },
    standoff: {
      prompt: 'Was Harold’s decision to march immediately north in September 1066 a triumph of generalship or a strategic trap?',
      leftSide: {
        title: 'Masterstroke of Decisive Command',
        points: [
          'Abandoning Yorkshire to Hardrada and Tostig would have shattered Harold’s royal credibility.',
          'Covering 185 miles in five days caught Europe’s deadliest Viking army without its mail armour.',
          'Eliminating Hardrada permanently ended two centuries of major Norwegian royal invasions.',
        ],
      },
      rightSide: {
        title: 'Costly Strategic Depletion',
        points: [
          'Pulled Harold and his elite housecarls 250 miles north just as Channel winds turned south.',
          'Allowed Duke William to land horses unopposed at Pevensey and fortify Sussex.',
          'Encouraged Harold to attempt a second reckless forced march without waiting for archers or Edwin and Morcar.',
        ],
      },
    },
  },
  {
    id: 'lesson_1_4',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.4',
    thematic_strand: 'Hastings & Conquest',
    title: 'KT 1.4: The Battle of Hastings — Troops, Tactics & the March on London, 1066',
    enquiry: 'Why did Duke William win the Battle of Hastings on 14 October 1066 and force England’s surrender?',
    datesBadge: '28 Sept–Dec 1066',
    topicLabel: 'Key Topic 1: Anglo-Saxon England and the Norman Conquest, 1060–66',
    specification_anchor:
      '1.4 The Battle of Hastings: the March on London and the Battle of Hastings (14 October 1066); reasons for William’s victory, including leadership skills, Norman and English troops and tactics.',
    learning_objective:
      'Compare Norman and English troops, evaluate tactics and the leadership skills of Harold and William during the Battle of Hastings (14 October 1066), and trace the March on London.',
    banner_image: '/images/anglo_saxon_norman/l04_banner_bayeux_scene50_charge.jpg',
    banner_caption:
      'Bayeux Tapestry Scene 50 showing scouts reporting the approach of Duke William’s army to King Harold before the clash at Senlac Hill on 14 October 1066 (Public Domain).',
    bridges: ['Wessex Scorched', 'Combined Arms', 'Helmet Raised', 'Feigned Flight', 'Ring of Fire'],
    stages: [
      {
        stage: 1,
        date: '28 SEPT–13 OCT 1066',
        title: 'Pevensey Raids & Harold’s Rush',
        tag: '🏰 PEVENSEY CASTLE & SUSSEX BAIT',
        actor: 'Duke William & King Harold II',
        trigger: 'Burning Wessex Villages, provoking Harold out of London before full levies arrived.',
        desc: 'Pevensey • Hastings castle • Gyrth • Caldbec Hill',
        connective:
          'Brought an under-strength, archer-light English army face-to-face with alert Norman scouts before Harold was ready.',
        question: 'Why did William burn Sussex and why did Harold rush from London?',
        level_4:
          'After building castles at Pevensey and Hastings, William burned Harold’s own Wessex lands to lure him into battle; ignoring Gyrth’s advice to wait in London, Harold rushed south and lost the element of surprise.',
        image: '/images/anglo_saxon_norman/l04_b1_pevensey_castle_keep.jpg',
        image_alt:
          'Massive Roman and Norman stone walls and bastion towers of Pevensey Castle in East Sussex',
        caption:
          'Roman Shore Fort and Norman keep walls at Pevensey Castle in Sussex, where William landed on 28 September 1066 and dug an immediate earthwork fortification (CC BY-SA 3.0).',
        vss_stat: '190 Miles South & Only 5 Days in London',
        vss_html:
          'Landing at Pevensey, William built castles and burned Wessex manors to provoke battle, tempting Harold to march from London after just five days before full levies and archers gathered.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Landing at <strong>Pevensey</strong> on 28 September, Duke William avoided marching inland where his supply line could be cut. Instead, his pioneers fortified Pevensey’s Roman walls, erected a timber castle at Hastings, and burned surrounding Sussex villages. Because Sussex lay inside Harold’s own earldom of Wessex, every torched manor challenged his honour as lord and king.',
          '<span class="para-ref">[1.2]</span> Reaching London after another 190-mile march south, Harold paused barely five days while shire levies arrived. His brother <strong>Gyrth</strong> urged him to wait in London for archers and fresh troops while starving William in Sussex. Confident he could trap William against the sea, Harold marched on 12 October toward <strong>Caldbec Hill</strong>, yet Norman scouts spotted him first.',
        ],
      },
      {
        stage: 2,
        date: '14 OCT 1066 • 9 AM',
        title: 'Norman and English Troops on Senlac',
        tag: '🛡️ SHIELD WALL VS COMBINED ARMS',
        actor: 'Saxon Housecarls vs Norman Knights & Archers',
        trigger: 'Uphill Senlac Ridge, neutralising William’s early cavalry and archer volleys.',
        desc: 'Norman and English troops • shield wall • knights • archers',
        connective:
          'Created a gruelling morning stalemate because English axes held the crest while Norman cavalry could not charge uphill cleanly.',
        question: 'How did Norman and English troops compare at the Battle of Hastings?',
        level_4:
          'Around 7,000 English foot soldiers—elite axe-wielding housecarls and fyrd levies—locked a dense shield wall atop Senlac Hill, facing 7,000 Norman, Breton, and Flemish archers, foot soldiers, and heavy cavalry knights.',
        image: '/images/anglo_saxon_norman/l04_b2_bayeux_infantry_cavalry_scene52.jpg',
        image_alt:
          'Bayeux Tapestry Scene 52 showing mail-clad Norman knights with kite shields and spears charging uphill against the tight Anglo-Saxon shield wall and a housecarl swinging a two-handed axe',
        caption:
          'Bayeux Tapestry Scene 52 showing Norman cavalry charging the dense Anglo-Saxon shield wall and a housecarl wielding a two-handed Danish battle-axe (Public Domain).',
        vss_stat: '~7,000 Foot Shield Wall vs ~2,000 Cavalry Knights',
        vss_html:
          'Comparing <strong>Norman and English troops</strong> on <strong>14 October 1066</strong>, Harold’s all-infantry shield wall of housecarls and fyrd faced William’s balanced archers, foot soldiers, and mounted knights.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Morning on <strong>14 October 1066</strong> opened the <strong>Battle of Hastings</strong> between two evenly sized armies of roughly 7,000 men. These <strong>Norman and English troops</strong> fought in contrasting styles. Denied surprise, Harold anchored an all-infantry <strong>shield wall</strong> atop steep Senlac Hill. Mail-clad housecarls swung two-handed Danish axes beside fyrd spearmen, though Harold fielded almost no archers.',
          '<span class="para-ref">[2.2]</span> Below the ridge, William arrayed Bretons on the left, Normans in the centre, and Franco-Flemish troops on the right. Each division stood in three rows: archers in front, armoured infantry second, and 2,000 mounted <strong>knights</strong> behind. Riding trained stallions with deep saddles and stirrups, knights wielded couched lances, yet uphill slopes blunted their opening charges.',
        ],
      },
      {
        stage: 3,
        date: '14 OCT 1066 • NOON',
        title: 'Breton Panic & William Unmasked',
        tag: '🪖 HELMET RAISED & ENCIRCLEMENT',
        actor: 'Duke William & Bishop Odo of Bayeux',
        trigger: 'Rumour of William’s Death, threatening total rout until William lifted his helmet.',
        desc: 'Breton rout • helmet lifted • fyrd pursuit',
        connective:
          'Revealed the fatal weakness of the English shield wall whenever ill-disciplined men chased retreating foes downhill.',
        question: 'How did William rescue his army when panic hit Senlac Hill?',
        level_4:
          'When Breton troops fled downhill and rumours spread that William was dead, William galloped out lifting his helmet to rally his men and surrounded the English fyrd soldiers who had chased them off the hill.',
        image: '/images/anglo_saxon_norman/l04_b4_bayeux_william_unmasks.jpg',
        image_alt:
          'Bayeux Tapestry Scene 55 showing Duke William tipping back his nasal helmet on horseback while Count Eustace points at his face beside Norman archers below',
        caption:
          'Bayeux Tapestry Scene 55: ‘Here is Duke William’ (HIC EST WILELM DUX), showing William lifting his nasal helmet to prove he was still alive (Public Domain).',
        vss_stat: 'Midday Turning Point: Helmet Raised & Fyrd Cut Down',
        vss_html:
          'When Breton troops broke and rumours cried William was dead, William raised his helmet to rally his knights and cut down English fyrd men who broke ranks downhill.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> For hours, Harold’s uphill shield wall on <strong>Senlac Hill</strong> held unbroken. Norman arrows flew harmlessly overhead or thudded into overlapping limewood shields, while two-handed axes cleaved horses and riders alike. Around midday, William’s <strong>Breton</strong> left wing recoiled down the slope into marshy ground. Terrifying cries spread along the line claiming Duke William himself had been slain.',
          '<span class="para-ref">[3.2]</span> Seeing fleeing enemies, English fyrd men broke out of the right-hand shield wall and raced downhill. Fighting on foot behind his banner, Harold could not gallop across to stop them. Alongside club-wielding Bishop Odo, William spurred forward and pushed back his iron <strong>nasal helmet</strong> shouting that he lived. His knights then wheeled round and slaughtered the isolated pursuers.',
        ],
      },
      {
        stage: 4,
        date: '14 OCT 1066 • DUSK',
        title: 'Feigned Retreats & Harold’s Death',
        tag: '🏹 FEIGNED FLIGHT & FALL OF HAROLD',
        actor: 'Norman Cavalry, Archers & King Harold',
        trigger: 'Deliberate Feigned Retreats & High Arrows, thinning and shattering the shield wall.',
        desc: 'leadership skills • tactics • feigned retreat • Harold killed',
        connective:
          'Combined cavalry mobility, archer volleys, and flexible command to break England’s leaderless army by nightfall.',
        question: 'How did tactics and leadership skills give William victory by dusk?',
        level_4:
          'William adapted with two deliberate feigned retreats that lured defenders off the ridge, combined high-arching arrow volleys with cavalry strikes, and broke the thinned shield wall at dusk when Harold, Gyrth, and Leofwine were all killed.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Battlefield Verdict',
          title: 'Four Reasons Why Duke William Won the Battle of Hastings (14 Oct 1066)',
          default_index: 0,
          caption:
            'Inspect how Norman tactics, leadership skills, troop mix, and autumn luck interacted on Senlac Hill.',
          items: [
            {
              tab_label: '1. Norman Tactics',
              title: 'Feigned Retreats & High-Angled Archer Volleys',
              dates: 'Afternoon Breakthrough',
              badge: 'Combined-Arms Skill',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              metrics: [
                { label: 'Feigned Flight', value: 'Twice Pretended Retreat to Lure Fyrd Off Crest' },
                { label: 'Arrow Plunge', value: 'High-Angled Volleys Forced Shields Overhead' },
                { label: 'Shock Charge', value: 'Knights Exploited Gaps Once Wall Thinned' },
              ],
              takeaway:
                'Only disciplined, stirrup-trained cavalry could fake panic at a gallop and wheel back on command.',
            },
            {
              tab_label: '2. Leadership Skills',
              title: 'William’s Mounted Command vs Harold’s Foot Command',
              dates: 'Strategic & Battlefield Contrast',
              badge: 'Command Mobility',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.2)',
              metrics: [
                { label: 'William’s Edge', value: '3 Horses Killed Under Him; Rallied Panic Unmasked' },
                { label: 'Harold’s Gamble', value: 'Rushed From London Before Full Levies/Archers' },
                { label: 'Foot Limitation', value: 'Pinned at Centre Banner; Could Not Halt Pursuits' },
              ],
              takeaway:
                'William improvised mid-battle on horseback, whereas Harold’s static defensive plan allowed zero recovery once thinned.',
            },
            {
              tab_label: '3. Luck & Attrition',
              title: 'Wind Timing, Yorkshire Losses & Godwin Deaths',
              dates: 'Sept–Oct 1066',
              badge: 'Chance Multiplier',
              color: '#7c3aed',
              bg_color: 'rgba(124,58,237,0.2)',
              metrics: [
                { label: 'Channel Weather', value: 'Delayed William Until Fyrd Disbanded & Harold Went North' },
                { label: '375-Mile Fatigue', value: 'Stamford Bridge Drained Elite Housecarls' },
                { label: 'Decapitation', value: 'Deaths of Gyrth, Leofwine & Harold Ended Resistance' },
              ],
              takeaway:
                'Luck gave William his opening, yet disciplined Norman tactics and leadership turned chance into victory.',
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l04_src_a_bayeux_harold_death.jpg',
        vss_stat: '2 Feigned Retreats & Death of King Harold at Dusk',
        vss_html:
          'Superior <strong>leadership skills</strong> and <strong>tactics</strong> clinched William’s <strong>victory</strong>: two deliberate feigned retreats and high-angled arrows thinned the line until Harold, Gyrth, and Leofwine fell.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Afternoon combat showcased contrasting <strong>leadership skills</strong> and <strong>tactics</strong> as causes of William’s <strong>victory</strong>. Turning panic into a trap, William ordered two deliberate <strong>feigned retreats</strong>. Norman horsemen charged, wheeled away as if beaten, and cut down pursuing defenders on level ground. With Gyrth and Leofwine slain, the shrinking shield wall contracted while archers lofted arrows high overhead.',
          '<span class="para-ref">[4.2]</span> Lifting shields overhead to block plunging arrows exposed English flanks to mounted lances and swords. As twilight fell after eight hours of carnage, a final Norman strike pierced Harold’s royal standard. Struck down amid fierce fighting, <strong>King Harold</strong> died beneath his fighting-man banner. Leaderless fyrd survivors fled into the dark Sussex woods.',
        ],
      },
      {
        stage: 5,
        date: 'OCT–DEC 1066',
        title: 'The March on London',
        tag: '🔥 ROMNEY, DOVER, WINCHESTER & BERKHAMSTED',
        actor: 'Duke William vs Edgar Aethling & the Witan',
        trigger: 'Scorched-Earth Encirclement, starving London’s political will without a costly siege.',
        desc: 'March on London • Dover • Winchester • Berkhamsted',
        connective:
          'Through the March on London via Dover, Winchester, and Wallingford, William isolated Edgar Aethling until the Witan submitted at Berkhamsted.',
        question: 'How did the March on London force the Witan to submit?',
        level_4:
          'When the Witan chose Edgar Aethling instead of surrendering immediately after Hastings, William conducted a destructive March on London via Dover, Canterbury, Winchester, and Wallingford until English leaders submitted at Berkhamsted.',
        concept_widget: {
          type: 'spectrum_slider',
          eyebrow: 'Interactive Campaign Trace',
          title: 'Why England Did Not Surrender Immediately on 15 October 1066',
          default_index: 0,
          stops: [
            {
              short_label: '1. London Defiance',
              label: 'Mid-October 1066: Witan Proclaims Young Edgar Aethling',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.2)',
              summary:
                'Expecting English envoys to surrender at Hastings, William waited in vain while Earls Edwin and Morcar, Stigand, and Ealdred rallied behind teenaged Edgar Aethling inside walled London.',
              traits: [
                { category: 'Walled Barrier', glyph: 'law', value: 'Fortified London Bridge Blocked Direct Assault' },
                { category: 'Army Sickness', glyph: 'people', value: 'Dysentery Struck William & Troops at Dover' },
                { category: 'Strategic Choice', glyph: 'leader', value: 'Encircle & Intimidate Rather Than Storm Walls' },
              ],
            },
            {
              short_label: '2. Ring of Terror',
              label: 'Nov–Dec 1066: Wide Scorched-Earth Loop to Berkhamsted',
              color: '#b91c1c',
              bg_color: 'rgba(185,28,28,0.2)',
              summary:
                'Securing Dover’s cliffs and Winchester’s royal treasury first, William burned Southwark, crossed the Thames at Wallingford, and ravaged manors north-west to Berkhamsted.',
              traits: [
                { category: 'Supply Lifeline', glyph: 'church', value: 'Captured Cinque Ports & Royal Treasury' },
                { category: 'Economic Pressure', glyph: 'people', value: 'Torched Farms Cut Food Reaching London' },
                { category: 'Final Outcome', glyph: 'leader', value: 'Dec 1066: Edgar, Earls & Bishops Submitted' },
              ],
            },
          ],
        },
        vss_img: '/images/anglo_saxon_norman/l04_src_d_battle_abbey_gatehouse.jpg',
        vss_stat: 'Oct–Dec 1066: Wide Scorched Loop to Berkhamsted',
        vss_html:
          'When London proclaimed Edgar Aethling, William launched the <strong>March on London</strong>, seizing Dover and Winchester while burning a wide arc through Wallingford to Berkhamsted until the earls submitted.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Victory at Hastings did not automatically make William king. Inside walled London, the <strong>Witan</strong> and Earls Edwin and Morcar proclaimed teenage <strong>Edgar Aethling</strong> ruler. Rather than storming fortified London Bridge directly, William began his calculated <strong>March on London</strong>. Despite dysentery in camp, he punished Romney, seized Dover and Canterbury, and secured England’s royal treasury at Winchester.',
          '<span class="para-ref">[5.2]</span> Burning Southwark opposite London Bridge, William looped west to cross the Thames at Wallingford, where Stigand submitted. His horsemen then torched estates north-east to <strong>Berkhamsted</strong>, cutting food supplies to London. Doubting a boy king could save their lands, Edgar Aethling, Edwin, Morcar, and Ealdred rode into William’s camp in December and bowed to their conqueror.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Bayeux Tapestry Scene 57 — The Death of King Harold (c1070s)',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l04_src_a_bayeux_harold_death.jpg',
        image_alt:
          'Bayeux Tapestry Scene 57 showing a mail-clad warrior gripping an arrow shaft at his face beside a mounted Norman knight hacking down a falling axe-bearer beneath the words HIC HAROLD REX INTERFECTUS EST',
        caption:
          'Bayeux Tapestry Scene 57: ‘Here King Harold is slain’ (HIC HAROLD REX INTERFECTUS EST, Public Domain).',
        provenance:
          'Bayeux Tapestry Scene 57, embroidered linen frieze commissioned by Bishop Odo of Bayeux, c1070s.',
        question_badge: 'Source Ambiguity',
        question:
          'Why do historians debate which figure in Source A represents King Harold at the moment of his death?',
        model_answer:
          'Source A shows two figures beneath the words HAROLD REX INTERFECTUS EST—one gripping an arrow near his eye and another being struck on the thigh by a mounted knight’s sword—representing either two stages of Harold’s death or a bodyguard beside him.',
        context:
          'Nineteenth-century restoration stitches lengthened the arrow shaft, adding to scholarly debate alongside the Carmen de Hastingae Proelio.',
        discussion_prompt:
          'Why might Norman moralists have loved the story of an arrow striking the eye of an alleged oath-breaker?',
      },
      {
        letter: 'B',
        title: 'Source B: William of Poitiers on the Feigned Retreats at Hastings (c1071–77)',
        type: 'text',
        quote:
          'Realising that the enemy host could not be overcome without great loss while they stood wedged so tightly together, the Normans and their allies wheeled their horses round and deliberately feigned flight. Remembered how flight had given them victory shortly before, they rejoiced when thousands darted out in pursuit, then turned abruptly to encircle and cut them down to the last man.',
        provenance:
          'William of Poitiers, Gesta Guillelmi, written c1071–77 by Duke William’s chaplain questioning veteran Norman knights.',
        question_badge: 'Historical Utility',
        question:
          'How useful is Source B for an enquiry into why Norman tactics overcame the Anglo-Saxon shield wall?',
        model_answer:
          'Source B is very useful because Poitiers interviewed Hastings veterans who explained how William converted an earlier accidental rout into deliberate feigned retreats to break open the dense uphill shield wall.',
        context:
          'Although Poitiers flatters William’s genius, Bretons and Normans regularly practised feigned cavalry retreats in eleventh-century French warfare.',
        discussion_prompt:
          'Why could mounted knights execute a feigned retreat far more safely than foot soldiers?',
      },
      {
        letter: 'C',
        title: 'Source C: Anglo-Saxon Chronicle (D-Text) on English Defeat at Hastings',
        type: 'text',
        quote:
          'Count William came from Normandy to Pevensey on Michaelmas Eve, and as soon as they were fit they built a castle at Hastings town. This was then told to King Harold, and he gathered a great force and came against him at the grey apple-tree; and William came against him unawares before his folk were fully marshalled... And the French held the place of slaughter, just as God granted them for the people’s sins.',
        provenance:
          'Translated from the Anglo-Saxon Chronicle (Worcester D-Manuscript, closely linked to Archbishop Ealdred of York).',
        question_badge: 'Perspective & Provenance',
        question:
          'What two explanations—one military and one religious—does the English monk in Source C give for Harold’s defeat?',
        model_answer:
          'Militarily, Source C notes that William caught Harold "before his folk were fully marshalled" after his rushed march; religiously, the monastic author interprets defeat as God’s judgement upon English sins.',
        context:
          'Notice how the English chronicler calls William "Count William" rather than lawful heir, yet bows to God’s mysterious providence.',
        discussion_prompt:
          'How does Source C support Gyrth’s warning that Harold rushed into Sussex too hastily?',
      },
      {
        letter: 'D',
        title: 'Source D: Battle Abbey Gatehouse on the Ridge of Senlac Hill, Sussex',
        type: 'visual',
        image: '/images/anglo_saxon_norman/l04_src_d_battle_abbey_gatehouse.jpg',
        image_alt:
          'Medieval stone abbey gatehouse of Battle Abbey standing at the crest of the town of Battle on Senlac Hill in East Sussex',
        caption:
          'Gatehouse of Battle Abbey in East Sussex, founded by King William on Senlac Hill with its high altar placed on the exact spot where King Harold fell (CC BY-SA 4.0).',
        provenance:
          'Benedictine abbey of St Martin of Battle, vowed by William in 1066–70 as public penance for the Christian bloodshed of Hastings.',
        question_badge: 'Material Culture',
        question:
          'What does William’s foundation of Battle Abbey on Senlac Hill reveal about Norman attitudes to warfare and religion?',
        model_answer:
          'Founding Battle Abbey directly over the spot where Harold fell proclaimed permanent Norman victory across Sussex while fulfilling papal penance so Benedictine monks prayed perpetually for souls slain in Christian battle.',
        context:
          'In 1070 papal legates issued penitential rules requiring every Norman warrior who killed or wounded an Englishman at Hastings to perform formal penance.',
        discussion_prompt:
          'Why did William insist the abbey’s high altar sit on the exact slope where Harold died despite lack of water on the ridge?',
      },
      {
        letter: 'E',
        title: 'Source E: Gytha’s Grief — Refusing Harold’s Weight in Gold (William of Poitiers)',
        type: 'text',
        quote:
          'Harold’s mother Gytha, overwhelmed by grief after losing three sons in one day’s battle, sent messengers offering Duke William the weight of Harold’s body in pure gold if she might bury him. Yet William refused, declaring it wrong that a man whose greed had caused so many unburied deaths should receive royal burial.',
        provenance:
          'Adapted from William of Poitiers, Gesta Guillelmi (c1071–77), recording Countess Gytha Thorkelsdóttir’s plea after 14 October 1066.',
        question_badge: 'Subaltern & Female Voice',
        question:
          'Why did Duke William refuse Countess Gytha’s offer of gold for King Harold’s body after Hastings?',
        model_answer:
          'Beyond punishing an alleged oath-breaker, William refused Gytha because allowing a royal burial shrine for Harold could have created a powerful martyr’s focal point for future Anglo-Saxon rebellion.',
        context:
          'Having lost Tostig at Stamford Bridge and Harold, Gyrth, and Leofwine at Hastings, Gytha retreated to Exeter where she led defiance in 1068.',
        discussion_prompt:
          'How did refusing Gytha a proper burial harden Godwin resistance in south-west England?',
      },
    ],
    vocab: [
      {
        term: 'Senlac Hill',
        definition:
          'The steep ridge six miles inland from Hastings where King Harold formed his defensive shield wall on 14 October 1066.',
      },
      {
        term: 'Danish battle-axe',
        definition:
          'Long-shafted, two-handed iron war-axe wielded by Anglo-Saxon housecarls capable of cleaving shields and horses’ necks.',
      },
      {
        term: 'Couched lance',
        definition:
          'Heavy ash spear tucked tightly beneath a mounted knight’s right arm to concentrate the full shock of a charging warhorse.',
      },
      {
        term: 'Feigned retreat',
        definition:
          'Deliberate Norman cavalry tactic of pretending to flee downhill to lure English defenders out of their tight shield wall.',
      },
      {
        term: 'Combined arms',
        definition:
          'Coordinated battlefield use of archers, armoured infantry, and mounted cavalry knights so each troop type exploited enemy weaknesses.',
      },
      {
        term: 'March on London',
        definition:
          'William’s destructive loop through Dover, Canterbury, Winchester, and Wallingford to Berkhamsted that forced London’s surrender.',
      },
      {
        term: 'Dysentery',
        definition:
          'Severe waterborne intestinal disease that struck Duke William and his army at Dover during autumn 1066.',
      },
      {
        term: 'Cinque Ports',
        definition:
          'Strategic south-east Channel harbours including Dover, Hastings, and Romney seized by William to guard his link to Normandy.',
      },
    ],
    vocab_cloze_text:
      'On 14 October 1066, Harold anchored his shield wall atop [Senlac Hill], where housecarls swung the two-handed [Danish battle-axe] against mounted knights charging with a [Couched lance]. Using disciplined [Combined arms], William ordered archers to shoot high while cavalry executed the [Feigned retreat] twice to thin English ranks. After Harold fell, William secured the [Cinque Ports], survived [Dysentery] at Dover, and completed his scorched-earth [March on London] to force submission at Berkhamsted.',
    do_now: [
      {
        stage: 1,
        question: 'On what date did Harald Hardrada and Tostig defeat Edwin and Morcar at the Battle of Gate Fulford?',
        answer: '20 September 1066',
        explanation: 'From KT 1.3: Gate Fulford was fought outside York on 20 September 1066.',
      },
      {
        stage: 2,
        question: 'On what date did King Harold defeat and kill Hardrada and Tostig at Stamford Bridge?',
        answer: '25 September 1066',
        explanation: 'From KT 1.3: Five days after Fulford, Harold won Stamford Bridge on 25 September 1066.',
      },
      {
        stage: 3,
        question: 'Why did Harold disband his southern coastal fyrd and fleet on 8 September 1066?',
        answer: 'Food supplies ran out and harvest service expired',
        explanation: 'From KT 1.3: Four months on watch exhausted provisions and forty-day fyrd obligations.',
      },
      {
        stage: 4,
        question: 'Who sent Duke William a consecrated papal banner to bless the 1066 Norman invasion?',
        answer: 'Pope Alexander II',
        explanation: 'From KT 1.3: Pope Alexander II backed William’s claim to punish perjury and reform the English Church.',
      },
      {
        stage: 5,
        question: 'Upon what sacred objects at Bayeux had Harold sworn his 1064 oath to Duke William?',
        answer: 'Two reliquaries of saints’ relics',
        explanation: 'From KT 1.2: Bayeux Tapestry Scene 23 shows Harold touching two reliquaries.',
      },
    ],
    quiz: [
      { stage: 1, q: 'Where did Duke William build an immediate timber castle after landing at Pevensey on 28 September 1066?', options: ['Winchester and Oxford', 'Pevensey and Hastings', 'York and Lincoln', 'Exeter and Bristol'], a: 'Pevensey and Hastings', explanation: 'William fortified Roman Pevensey and erected a prefabricated timber motte castle at Hastings.' },
      { stage: 1, q: 'Why did William order his soldiers to burn and pillage surrounding Sussex villages before 14 October?', options: ['He had run out of firewood for ship repairs', 'Sussex lay in Harold’s personal earldom of Wessex, provoking Harold into rapid open battle', 'He planned to sail immediately back to Rouen', 'Pope Alexander II ordered Sussex destroyed'], a: 'Sussex lay in Harold’s personal earldom of Wessex, provoking Harold into rapid open battle', explanation: 'Ravaging Harold’s own Wessex estates challenged his lordly honour and lured him toward Hastings.' },
      { stage: 1, q: 'What cautious strategy did Harold’s brother Gyrth urge when the army reached London in early October?', options: ['Wait in London for full shire levies and archers while starving William in Sussex', 'Surrender Kent to William peacefully', 'Sail the English fleet to burn Caen', 'Send Edgar Aethling to command alone'], a: 'Wait in London for full shire levies and archers while starving William in Sussex', explanation: 'Gyrth warned that Harold’s men were tired and short of archers, advising delay in London.' },
      { stage: 1, q: 'Roughly how long did Harold pause in London before marching south toward Sussex?', options: ['Barely five days', 'Three full weeks', 'Two months', 'Less than two hours'], a: 'Barely five days', explanation: 'Pausing roughly five days (c6–11 October), Harold marched south before northern or western levies arrived.' },
      { stage: 2, q: 'On what exact date was the Battle of Hastings fought?', options: ['20 September 1066', '25 September 1066', '14 October 1066', '25 December 1066'], a: '14 October 1066', explanation: 'The Battle of Hastings lasted from roughly 9 a.m. until dusk on Saturday 14 October 1066.' },
      { stage: 2, q: 'What major troop type was virtually absent from King Harold’s army on Senlac Hill?', options: ['Chainmail-clad housecarls', 'Shire fyrd infantry', 'Archers and mounted cavalry', 'Standard bearers'], a: 'Archers and mounted cavalry', explanation: 'Harold’s hasty march left him with virtually no archers and an all-infantry force fighting on foot.' },
      { stage: 2, q: 'Which three regional contingents made up Duke William’s invasion army at Hastings?', options: ['Bretons on the left, Normans in the centre, Franco-Flemish troops on the right', 'Scots, Danes, and Norwegians', 'Saxons, Welsh, and Irish', 'Lombards, Castilians, and Germans'], a: 'Bretons on the left, Normans in the centre, Franco-Flemish troops on the right', explanation: 'William recruited coalition forces from Brittany and Flanders/Boulogne alongside his central Norman knights.' },
      { stage: 2, q: 'Why did William’s archers and knights struggle to break the English line during the morning of 14 October?', options: ['Heavy rain snapped their bowstrings', 'Harold’s tight shield wall held the steep crest of Senlac Hill, blunting uphill charges', 'William refused to let cavalry attack before noon', 'English trenches were filled with water'], a: 'Harold’s tight shield wall held the steep crest of Senlac Hill, blunting uphill charges', explanation: 'Charging steep uphill ground robbed heavy horses of shock momentum while arrows flew overhead.' },
      { stage: 3, q: 'Which wing of William’s army panicked and fled down Senlac Hill around midday?', options: ['The Breton left wing', 'The Flemish right wing', 'William’s personal household guard', 'The Genoa crossbowmen'], a: 'The Breton left wing', explanation: 'Breton troops on William’s left wing broke down the slope, triggering rumours of William’s death.' },
      { stage: 3, q: 'How did Duke William halt the midday panic when rumours spread that he had been killed?', options: ['He sounded retreat back to Pevensey', 'He rode across his lines pushing back his nasal helmet so men could see his face', 'He sent Bishop Odo to negotiate a truce', 'He burned his own baggage camp'], a: 'He rode across his lines pushing back his nasal helmet so men could see his face', explanation: 'Depicted in Bayeux Scene 55, William lifted his helmet shouting that he lived and would conquer with God’s help.' },
      { stage: 3, q: 'What costly mistake did sections of the English fyrd make when the Bretons fled downhill?', options: ['They threw away their axes to loot Norman ships', 'They broke out of the shield wall to chase fleeing foes onto flat ground and were surrounded', 'They retreated toward Caldbec Hill prematurely', 'They shot arrows into their own front rank'], a: 'They broke out of the shield wall to chase fleeing foes onto flat ground and were surrounded', explanation: 'Breaking formation down the slope exposed isolated English foot soldiers to mounted encirclement.' },
      { stage: 3, q: 'Which half-brother of Duke William rode with a wooden club to rally terrified Norman boys and squires?', options: ['Robert of Mortain', 'Bishop Odo of Bayeux', 'Archbishop Lanfranc', 'William FitzOsbern'], a: 'Bishop Odo of Bayeux', explanation: 'Bayeux Tapestry Scene 54 shows Bishop Odo wielding a mace/club ("Hic Odo confortat pueros") to avoid shedding blood by sword.' },
      { stage: 4, q: 'How did William adapt his afternoon tactics after seeing what happened to pursuing English fyrd men?', options: ['He dismounted all his knights to fight on foot', 'He ordered two deliberate feigned cavalry retreats to lure more defenders off the ridge', 'He marched around Senlac toward London', 'He waited for nightfall to attack'], a: 'He ordered two deliberate feigned cavalry retreats to lure more defenders off the ridge', explanation: 'Deliberate feigned retreats repeatedly stripped away sections of Harold’s shield wall.' },
      { stage: 4, q: 'How did Norman archers change their shooting late in the afternoon to weaken the thinned shield wall?', options: ['They dipped arrows in pitch fire', 'They lofted high-angled volleys steep into the air to plunge onto English heads and faces', 'They dismounted from warhorses', 'They aimed solely at English banners'], a: 'They lofted high-angled volleys steep into the air to plunge onto English heads and faces', explanation: 'High-arching volleys forced defenders to raise shields overhead, exposing bodies to cavalry charges.' },
      { stage: 4, q: 'Which two brothers of King Harold were killed fighting on Senlac Hill, leaving the English army leaderless once Harold fell?', options: ['Tostig and Wulfnoth', 'Gyrth and Leofwine', 'Edwin and Morcar', 'Sweyn and Hakon'], a: 'Gyrth and Leofwine', explanation: 'Both Earl Gyrth and Earl Leofwine died defending the ridge, wiping out adult Godwin leadership.' },
      { stage: 4, q: 'Why did King Harold’s death at dusk cause immediate collapse across the surviving English army?', options: ['Only Harold knew the road back to London', 'Housecarls fought to the death around their fallen lord while leaderless fyrd levies scattered into the woods', 'Edwin and Morcar ordered immediate surrender', 'Norman ships landed behind Caldbec Hill'], a: 'Housecarls fought to the death around their fallen lord while leaderless fyrd levies scattered into the woods', explanation: 'Without Harold, Gyrth, or Leofwine, no royal commander remained on the field to rally survivors.' },
      { stage: 5, q: 'Who did the Witan in London initially proclaim king after hearing of Harold’s death at Hastings?', options: ['William of Normandy', 'Edgar Aethling', 'Earl Edwin of Mercia', 'Archbishop Stigand'], a: 'Edgar Aethling', explanation: 'Surviving English earls, bishops, and Londoners rallied briefly around fourteen-year-old Edgar Aethling.' },
      { stage: 5, q: 'Which strategic Channel port and royal treasury city did William secure first during his March on London?', options: ['Bristol and Gloucester', 'Dover and Winchester', 'Norwich and Ipswich', 'Exeter and Salisbury'], a: 'Dover and Winchester', explanation: 'Securing Dover protected Channel reinforcements while Winchester surrendered England’s royal treasury and Queen Edith.' },
      { stage: 5, q: 'Why did William loop west via Wallingford to Berkhamsted instead of storming London Bridge head-on?', options: ['London Bridge had collapsed in a flood', 'Burning a wide ring of manors cut London’s food supplies and intimidated the earls without costly street fighting', 'He wanted to crown himself at Oxford', 'Danish ships blocked the Thames estuary'], a: 'Burning a wide ring of manors cut London’s food supplies and intimidated the earls without costly street fighting', explanation: 'Scorched-earth encirclement isolated London and threatened nobles’ estates until they submitted.' },
      { stage: 5, q: 'Where did Edgar Aethling, Earls Edwin and Morcar, and Archbishop Ealdred formally submit to William in December 1066?', options: ['Canterbury', 'Berkhamsted', 'Pevensey', 'Stamford Bridge'], a: 'Berkhamsted', explanation: 'English leaders rode out to Berkhamsted in Hertfordshire in December 1066 to swear oaths and give hostages.' },
    ],
    exam_practice: {
      q4a: {
        question: 'Describe two features of William of Normandy’s campaign leading to the submission of the earls in 1066. [4 marks]',
        feature1_model:
          'One feature of William’s campaign to force submission was seizing strategic southern ports and the royal treasury before approaching the capital. William secured Dover and the Cinque Ports to protect his Channel supply line and took control of the royal treasury at Winchester.',
        feature2_model:
          'A second feature was systematic scorched-earth encirclement to intimidate London without a costly direct assault. Burning Southwark and ravaging manors via Wallingford to Berkhamsted cut supplies until Edgar Aethling, Edwin, Morcar, and Ealdred submitted.',
      },
      q4c: {
        question:
          '‘William’s superior leadership skills were the main reason for the Norman victory at the Battle of Hastings.’ How far do you agree? Explain your answer. [16 marks]',
        stimulus: ['The feigned retreat', 'Harold’s march north to Stamford Bridge'],
        tier_l1:
          'I agree that William’s leadership won Hastings because he lifted his helmet when his men panicked and used clever fake retreats to break the shield wall. However, Norman knights and archers were also stronger together, and Harold was unlucky having to march north to fight Hardrada first.',
        tier_l2:
          'William’s leadership skills played a decisive role before and during 14 October 1066. He kept his coalition army supplied across summer wind delays, burned Harold’s Wessex manors to force battle on favourable terms, and saved his army from midday rout by lifting his nasal helmet before ordering two deliberate feigned retreats. However, Norman troop composition also mattered because combining mounted knights with archers allowed high-angled volleys and flank encirclements against Harold’s all-infantry force. Finally, Harold’s march to Stamford Bridge exhausted his housecarls and encouraged him to rush south from London without waiting for archers or northern levies.',
        tier_l4:
          '<p>Duke William’s superior strategic and battlefield leadership was indeed the decisive factor in the Norman victory on 14 October 1066, because without his cool improvisation and tactical command neither Norman combined-arms troops nor autumn good fortune would have broken England’s stubborn shield wall.</p><p>First, William outmatched Harold in both pre-battle preparation and mid-battle crisis management. Having secured Pope Alexander II’s banner and transported 2,000 warhorses across the Channel to Pevensey, William deliberately ravaged Harold’s Wessex estates to provoke premature battle while Norman scouts prevented Harold repeating a Stamford Bridge surprise. Crucially, when the Breton left wing broke at midday and rumours spread that William was dead, William risked his life pushing back his helmet to rally his men, then converted accidental flight into two disciplined feigned retreats alongside high-angled afternoon arrow volleys. By contrast, Harold fought pinned on foot after rushing from London in five days against Gyrth’s advice.</p><p>Second, however, William’s commands only worked because Norman troop variety gave him flexible combined-arms options that Harold’s all-infantry force lacked. While chainmail-clad housecarls wielding two-handed Danish axes held steep Senlac Hill heroically against frontal charges, England fielded virtually no archers and zero cavalry. Once feigned retreats lured ill-disciplined fyrd levies onto flatter ground, stirrup-mounted Norman knights could wheel rapidly to slaughter them while plunging arrows forced remaining defenders to raise shields.</p><p>Finally, autumn chance and attrition from Gate Fulford and Stamford Bridge severely tilted the odds before the first arrow flew. Adverse Channel winds delayed William until after Harold disbanded the southern fyrd on 8 September and marched 185 miles north to crush Hardrada on 25 September—costing veteran housecarls and leaving Edwin and Morcar behind. Even so, Harold’s depleted shield wall still nearly held until dusk; ultimately, it was William’s superior leadership in halting midday panic and orchestrating feigned retreats that turned strategic luck into conquest.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the single decisive factor behind Duke William’s victory on 14 October 1066?',
      corners: [
        { label: 'William’s Leadership', summary: 'Sussex baiting, unmasking to halt panic, and tactical improvisation.' },
        { label: 'Combined-Arms Tactics', summary: 'Two feigned cavalry retreats paired with plunging archer volleys.' },
        { label: 'Harold’s Hasty Errors', summary: 'Rushing from London without archers or full levies, plus fyrd indiscipline.' },
        { label: 'Luck & Attrition', summary: '27 Sept wind shift, Stamford Bridge exhaustion, and Harold’s death.' },
      ],
    },
    standoff: {
      prompt: 'Did Duke William win the Battle of Hastings primarily through his own brilliance or through King Harold’s mistakes and bad luck?',
      leftSide: {
        title: 'William’s Tactical & Logistical Mastery',
        points: [
          'Transported 2,000 warhorses across the Channel and built instant castles at Pevensey and Hastings.',
          'Halted a potentially fatal midday rout personally by lifting his nasal helmet on horseback.',
          'Combined two disciplined feigned retreats with high-angled archery to dismantle the uphill shield wall.',
        ],
      },
      rightSide: {
        title: 'Harold’s Attrition, Bad Luck & Haste',
        points: [
          'Channel winds kept William in port until after Harold disbanded his fleet and fought Hardrada 250 miles north.',
          'Harold ignored Gyrth’s sound advice to wait in London for fresh shire levies and archers.',
          'Ill-disciplined fyrd men broke ranks downhill against orders, thinning the otherwise impregnable shield wall.',
        ],
      },
    },
  },
];

module.exports = { KT1_LESSONS };
