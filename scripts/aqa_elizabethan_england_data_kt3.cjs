/**
 * Part 3 (KT3) Lesson Data (Lessons 9–12)
 * AQA GCSE (9–1) History Paper 2 Section B (8145/2B/C):
 * Elizabethan England, c1568–1603 — Troubles at Home and Abroad
 */

const KT3_LESSONS = [
  // ==========================================================================
  // LESSON 9 (KT 3.1): Religious Matters, Catholic Plots & Missionary Threat
  // ==========================================================================
  {
    id: 'lesson_3_1',
    num: '09',
    ktNum: 3,
    prefix: 'KT 3.1',
    thematic_strand: 'Religion, Loyalty & Persecution',
    title: 'KT 3.1: Religious Matters: The Middle Way, Jesuits & Catholic Threat',
    enquiry: 'How serious a threat did English and foreign Catholics pose to Elizabeth I?',
    datesBadge: '1559–1588',
    topicLabel: 'Part 3 (KT3): Troubles at Home and Abroad',
    specification_anchor:
      '3.1 Religious matters: the question of religion, English Catholicism and Protestantism; the Northern Rebellion; Elizabeth’s excommunication; the missionaries; Catholic plots and the threat to the Elizabethan settlement.',
    learning_objective:
      'Evaluate how far Elizabeth I’s Middle Way religious settlement survived Catholic resistance from the 1569 Northern Rebellion, the 1570 Papal Bull, Jesuit missionaries like Edmund Campion, and strict recusancy laws.',
    banner_image: '/images/aqa_elizabethan_england/l09_banner_coronation_1559.jpg',
    banner_caption:
      'Coronation procession engraving of Queen Elizabeth I in January 1559, shortly before Parliament enacted her Protestant Middle Way religious settlement (Public Domain).',
    bridges: ['Middle Way 1559', 'Northern Rebellion 1569', 'Papal Bull 1570', 'Jesuit Missionaries', 'Recusancy & Survival'],
    stages: [
      {
        stage: 1,
        date: '1559–1568',
        title: 'Elizabeth’s ‘Middle Way’ Religious Settlement',
        tag: '⛪ MIDDLE WAY 1559',
        actor: 'Queen Elizabeth I, Archbishop Matthew Parker & Parishioners',
        trigger: 'Elizabeth designed a Protestant Church keeping bishops, music, and robes to avoid civil war.',
        desc: 'religious matters • Middle Way • Act of Supremacy • Act of Uniformity',
        connective:
          'Won quiet outward conformity from most ordinary subjects during Elizabeth’s crucial first decade.',
        question: 'How did Elizabeth I’s ‘Middle Way’ seek to settle religious matters in 1559?',
        level_4:
          'Through the 1559 Acts of Supremacy and Uniformity, Elizabeth crafted a Protestant ‘Middle Way’ naming her Supreme Governor, restoring an English Prayer Book, and keeping bishops and fine robes so moderate Catholics and Protestants could worship together.',
        image: '/images/aqa_elizabethan_england/l09_bishops_bible_frontispiece.jpg',
        image_alt:
          '1568 engraved frontispiece of the English Bishops’ Bible displaying Queen Elizabeth I crowned beneath Justice and Mercy',
        caption:
          'Frontispiece to the 1568 Bishops’ Bible, celebrating Elizabeth I as Supreme Governor uniting Protestant truth with orderly church tradition (Public Domain).',
        vss_photo: true,
        vss_stat: '1559 Acts • Supreme Governor',
        vss_html:
          'In 1559 Elizabeth settled <strong>religious matters</strong> via a Protestant <strong>Middle Way</strong>, keeping traditional bishops and church robes while restoring English worship.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Inheriting a realm bruised by rapid religious switches under Edward VI and Catholic Mary I, Elizabeth searched for compromise over sharp <strong>religious matters</strong>. Her 1559 <strong>Act of Supremacy</strong> named her "Supreme Governor" of the Church of England. Choosing "Governor" rather than "Head" helped uneasy Catholics and Protestants accept a female church ruler.',
          '<span class="para-ref">[1.2]</span> Alongside it, the <strong>Act of Uniformity</strong> required weekly attendance at services using an English Prayer Book, or a one-shilling fine. Yet this Protestant <strong>Middle Way</strong> kept traditional cathedrals, choirs, organs, bishops, and priest robes. In the 1560s, most English Catholics conformed quietly at parish church while praying secretly at home.',
        ],
      },
      {
        stage: 2,
        date: 'Nov–Dec 1569',
        title: 'The Northern Rebellion (1569) & Durham Cathedral',
        tag: '⚔️ NORTHERN REBELLION',
        actor: 'Earls of Northumberland & Westmorland, & Royal Forces',
        trigger: 'Mary Queen of Scots’s arrival and fading northern influence pushed Catholic earls into open revolt.',
        desc: 'Northern Rebellion 1569 • Earl of Northumberland • Earl of Westmorland • Durham Cathedral',
        connective:
          'Proved northern armed Catholic rising lacked broad national backing yet rattled Protestant councillors badly.',
        question: 'Why did the 1569 Northern Rebellion break out, and why did it fail?',
        level_4:
          'Triggered by loss of northern court patronage, resentment of Protestant bishops, and plots to marry Mary Queen of Scots to Norfolk, the 1569 Northern Rebellion celebrated Mass in Durham Cathedral before collapsing against loyal royal troops.',
        image: '/images/aqa_elizabethan_england/l09_durham_cathedral.jpg',
        image_alt:
          'Massive Romanesque stone nave and tower of Durham Cathedral rising high above the River Wear',
        caption:
          'Durham Cathedral, seized by Catholic rebels in November 1569 who tore up the English Prayer Book and restored Latin Mass before royal troops arrived (CC BY-SA 4.0).',
        vss_photo: true,
        vss_stat: 'Nov 1569 • 450 Rebels Executed',
        vss_html:
          'Northern earls launched the <strong>Northern Rebellion (1569)</strong> by celebrating Latin Mass in <strong>Durham Cathedral</strong>, but fled when southern Catholics stayed loyal to Elizabeth.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Early religious quiet cracked in November 1569 when the Catholic Earls of Northumberland and Westmorland sparked the <strong>Northern Rebellion</strong>. Angry at losing border influence—and stirred by schemes to wed Mary, Queen of Scots to Norfolk—four thousand horsemen marched into <strong>Durham Cathedral</strong>. Rebels tore down Protestant tables, burned English Bibles, and celebrated forbidden Latin Mass.',
          '<span class="para-ref">[2.2]</span> Yet the rising swiftly fizzled out. Expected Spanish troops never landed, loyal royal forces marched north, and southern Catholics stayed faithful to Elizabeth. The earls fled across the Scottish border after reaching Bramham Moor. To deter future northern treason, Elizabeth ordered roughly four hundred and fifty rebel villagers hanged.',
        ],
      },
      {
        stage: 3,
        date: '1570',
        title: 'Elizabeth’s Excommunication: The 1570 Papal Bull',
        tag: '📜 PAPAL BULL 1570',
        actor: 'Pope Pius V, John Felton & Privy Council',
        trigger: 'Pope Pius V declared Elizabeth an illegal heretic and ordered English Catholics to disobey her.',
        desc: 'excommunication • Papal Bull 1570 • Regnans in Excelsis • treason',
        connective:
          'Turned loyal English Catholics overnight into suspected traitors in the eyes of Privy Councillors.',
        question: 'How did Pope Pius V’s 1570 Papal Bull change the position of English Catholics?',
        level_4:
          'Pope Pius V’s 1570 Papal Bull Regnans in Excelsis excommunicated Elizabeth and absolved Catholics from obeying her laws, transforming private religious faith into suspected political treason.',
        image: '/images/aqa_elizabethan_england/l09_regnans_in_excelsis_1570.jpg',
        image_alt:
          'Printed 1570 Latin broadsheet of Pope Pius V’s papal bull Regnans in Excelsis bearing papal coat of arms and keys of Saint Peter',
        caption:
          'Original 1570 printed text of Pope Pius V’s Regnans in Excelsis, excommunicating Queen Elizabeth I and commanding Catholic subjects to withdraw obedience (Public Domain).',
        vss_photo: true,
        vss_stat: '1570 Bull • Obedience Torn',
        vss_html:
          'Pope Pius V’s 1570 <strong>Papal Bull</strong> declared Elizabeth’s <strong>excommunication</strong>, forcing ordinary English Catholics to choose between Pope and Queen.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Too late to save the northern earls, <strong>Pope Pius V</strong> dealt religious peace a harsh blow in February 1570. His Latin decree <strong>Regnans in Excelsis</strong> pronounced Elizabeth’s <strong>excommunication</strong>, calling her a pretended queen. The Papal Bull commanded English Catholics never to obey her laws, threatening her supporters with excommunication too.',
          '<span class="para-ref">[3.2]</span> When lawyer John Felton nailed the decree onto the Bishop of London’s gate, Whitehall reacted furiously. Felton was executed for treason, and 1571 laws made bringing papal decrees into England high treason. Sadly for peaceful believers, Rome’s order made councillors view every English Catholic as a suspected assassin.',
        ],
      },
      {
        stage: 4,
        date: '1574–1585',
        title: 'Seminary Priests & Jesuit Missionaries: Edmund Campion',
        tag: '✝️ JESUITS & CAMPION',
        actor: 'William Allen, Edmund Campion & Gentry Hiding Houses',
        trigger: 'Young English priests trained in Europe slipped ashore to keep Catholicism alive inside secret gentry chapels.',
        desc: 'missionaries • Douai seminary • Jesuits • Edmund Campion • priest holes',
        connective:
          'Kept devout Catholic gentry loyal to Rome despite fierce royal hunts and public trials.',
        question: 'Why did Douai priests and Jesuits like Campion alarm the government?',
        level_4:
          'From 1574 seminary priests trained by William Allen at Douai and Jesuits like Edmund Campion (1580) toured gentry houses using hidden priest holes, terrifying councillors even though Campion insisted his mission was purely spiritual.',
        image: '/images/aqa_elizabethan_england/ki_edmund_campion.jpg',
        image_alt:
          'Historic devotional portrait of English Jesuit missionary Edmund Campion in black priestly cassock holding a martyr’s palm',
        caption:
          'Jesuit missionary Edmund Campion, secretly smuggled into England in 1580 to preach to hidden Catholic families before his capture and execution in 1581 (Public Domain).',
        vss_photo: true,
        vss_stat: '1574 Douai • 1580 Jesuits',
        vss_html:
          'Trained abroad at Douai, daring <strong>missionaries</strong> led by Jesuit <strong>Edmund Campion</strong> entered England in 1580, preaching inside secret gentry houses.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Elizabeth’s council hoped aged Catholic priests would die off, letting English Catholicism fade quietly. Instead, exiled scholar <strong>William Allen</strong> opened a seminary at Douai in 1568. From 1574, fearless young priests slipped across the Channel disguised as merchants. Sympathetic gentry sheltered them inside clever carpenter Nicholas Owen’s secret wall "priest holes".',
          '<span class="para-ref">[4.2]</span> Tensions jumped in 1580 when Europe’s papal order, the <strong>Jesuits</strong>, arrived led by former Oxford scholar <strong>Edmund Campion</strong>. Although Campion’s famous letter insisted he sought souls rather than treason, Walsingham’s spies tracked him across Berkshire in 1581. Brutally racked in the Tower and tried on treason charges, Campion was executed at Tyburn in December 1581.',
        ],
      },
      {
        stage: 5,
        date: '1581–1603',
        title: 'Recusancy Fines, Repression & Divided Catholic Loyalties',
        tag: '⚖️ RECUSANCY & LOYALTY',
        actor: 'Recusant Families, Margaret Clitherow & Parish Searchers',
        trigger: 'Crushing £20 fines and the 1585 Priests Act broke open recusant networks yet most Catholics stayed loyal.',
        desc: 'recusancy laws • £20 monthly fine • Priests Act 1585 • Catholic threat',
        connective:
          'Proved relentless state pressure crippled public Catholic worship while loyalist Catholics rejected foreign invasion.',
        question: 'How effectively did recusancy laws break open Catholic resistance by 1600?',
        level_4:
          'Parliament crushed Catholic numbers via £20 monthly recusancy fines (1581) and the 1585 Priests Act making Catholic priesthood treason, leaving less than two per cent practising openly while most Catholics stayed loyal in 1588.',
        vss_img: '/images/aqa_elizabethan_england/l09_banner_coronation_1559.jpg',
        vss_stat: '£20/Month Fine • <2% Recusants',
        vss_html:
          'Harsh <strong>recusancy laws</strong>—including £20 monthly fines and the 1585 Priests Act—weakened militant threats while most English Catholics stayed loyal to their Queen.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Escalating Anti-Catholic Laws',
          title: 'How Parliament Tightened the Screw (1571–1593)',
          default_index: 0,
          caption: 'Tap each law to trace how penalties rose after Pius V’s 1570 Bull and the Jesuit mission.',
          steps: [
            {
              tab_label: '1. 1581 Act of Persuasion',
              date: '£20 Monthly Fine',
              badge: 'Financial Ruin',
              color: '#b45309',
              title: 'Multiplying Absence Fines Twentyfold',
              prose:
                'Parliament raised weekly Sunday absence fines from one shilling to twenty pounds per month—twenty times a farm worker’s yearly pay—and made converting to Rome high treason.',
              so_what: 'Forced poor believers to attend Anglican church outwardly as "church papists".',
            },
            {
              tab_label: '2. 1585 Priests Act',
              date: 'Automatic Treason',
              badge: 'Lethal Crackdown',
              color: '#991b1b',
              title: 'Ordained Priests Treated as Traitors',
              prose:
                'Any Catholic priest ordained abroad since 1559 was ordered out within forty days; staying became automatic treason, while sheltering priests like York butcher’s wife Margaret Clitherow meant death.',
              so_what: 'Over 180 priests and lay helpers died under Elizabeth’s anti-Catholic statutes.',
            },
            {
              tab_label: '3. 1593 Five Mile Act',
              date: 'House Confinement',
              badge: 'Total Containment',
              color: '#1e3a8a',
              title: 'Confining Recusants Near Home Parishes',
              prose:
                'Convicted Catholic recusants were forbidden to travel more than five miles from their registered home without JP licence, preventing national conspiracy meetings.',
              so_what: 'By 1603 less than two per cent of English people were strict open recusants.',
            },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Shocked by plots and Jesuit preaching, Parliament escalated pressure through stricter <strong>recusancy laws</strong>. In 1581, fines for missing Anglican church leaped from a shilling weekly to twenty pounds per month. The 1585 Priests Act made simply being an overseas priest in England high treason. Even lay helpers faced execution, like York wife <strong>Margaret Clitherow</strong> pressed to death in 1586.',
          '<span class="para-ref">[5.2]</span> Added to a 1593 law confining recusants within five miles of home, repression broke open political resistance. By 1600 under two per cent risked strict recusancy, while many attended parish church outwardly as "church papists". Crucially, when Spain’s Armada arrived in 1588, overwhelming majorities of English Catholics backed Queen Elizabeth loyally.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'From Elizabeth’s Injunctions on the 1559 Religious Settlement',
        type: 'text',
        quote:
          'Her Majesty charges all clergy and subjects to lay aside bitter nicknames of heretic or papist, to use the common English Prayer Book soberly, and keep traditional decent church robes and quiet order.',
        provenance:
          'Adapted from the Royal Injunctions accompanying the 1559 Act of Uniformity.',
        question_badge: 'Settlement Intentions',
        question: 'How does Source A reflect Elizabeth I’s Middle Way approach to religious matters?',
        model_answer:
          'Source A shows Elizabeth deliberately calming religious hatred by banning insults, mandating one shared English Prayer Book, yet preserving traditional church robes and order so moderate Protestants and Catholics could conform.',
        context:
          'Elizabeth famously refused to "make windows into men’s souls" so long as subjects attended parish church outwardly.',
        discussion_prompt:
          'Why did Elizabeth work so hard to avoid upsetting either moderate Catholics or returning Protestants in 1559?',
      },
      {
        letter: 'B',
        title: 'Portrait of Pope Pius V, Issuer of Regnans in Excelsis (1570)',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l09_pope_pius_v.jpg',
        image_alt:
          'Sixteenth-century Italian portrait showing Pope Pius V in scarlet velvet mozzetta cap and white beard, sternly facing right',
        caption:
          'Portrait of Pope Pius V, whose 1570 excommunication bull Regnans in Excelsis ordered English Catholics not to obey Queen Elizabeth I (Public Domain).',
        provenance: 'Contemporary Renaissance portrait of Pope Pius V (reigned 1566–1572).',
        question_badge: 'Papal Challenge',
        question: 'Why did Pope Pius V’s actions turn English religious tensions into a political emergency after 1570?',
        model_answer:
          'By excommunicating Elizabeth and ordering Catholics to disobey her laws, Pope Pius V forced English Catholics into an impossible loyalty clash, making Burghley and Parliament treat Catholic worship as potential treason.',
        context:
          'Pius V did not consult France or Spain beforehand, accidentally endangering peaceful English Catholics without sending real military rescue.',
        discussion_prompt:
          'Did the 1570 Papal Bull actually strengthen or weaken Catholicism inside England?',
      },
      {
        letter: 'C',
        title: 'Jesuit Missionary Edmund Campion’s Declaration ("Campion’s Brag", 1580)',
        type: 'text',
        quote:
          'My charge is of free cost to preach the Gospel, to minister the Sacraments, and to instruct the simple; I have no mind to deal in matters of state or Princes’ crowns, nor will I ever meddle with treason.',
        provenance:
          'Adapted from Edmund Campion’s Challenge to the Privy Council, circulated secretly in late 1580.',
        question_badge: 'Missionary Motive',
        question: 'How does Source C complicate Privy Council claims that all Jesuits were Spanish traitors?',
        model_answer:
          'Source C shows Campion insisting his mission was strictly spiritual—preaching and giving Catholic sacraments rather than plotting rebellion—challenging government propaganda used to justify his 1581 execution.',
        context:
          'Even after brutal Tower torture, Campion amazed London spectators by praying for Elizabeth on the Tyburn scaffold.',
        discussion_prompt:
          'Why did Walsingham refuse to trust promises like Source C once Pope Pius V’s 1570 Bull existed?',
      },
      {
        letter: 'D',
        title: 'Portrait of Cardinal William Allen, Founder of Douai Seminary',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l09_cardinal_william_allen.jpg',
        image_alt:
          'Oil portrait of Cardinal William Allen wearing scarlet cardinal robes and cap, holding an open Latin book',
        caption:
          'Cardinal William Allen, English Catholic exile who founded Douai seminary in 1568 to train missionary priests and later backed Spain’s Armada enterprise (Public Domain).',
        provenance: '16th-century portrait after a contemporary likeness of Cardinal William Allen (1532–1594).',
        question_badge: 'Exile Threat',
        question: 'Compare Source C with Source D: why did Walsingham link Douai missionaries to foreign invasion?',
        model_answer:
          'While Campion (Source C) disavowed politics, exiled seminary founder William Allen (Source D) openly urged Catholic powers like Spain to invade England and even drafted a proclamation welcoming the 1588 Armada.',
        context:
          'Between 1574 and 1603 over four hundred seminary priests trained by Allen entered England secretly.',
        discussion_prompt:
          'How did Cardinal Allen’s political support for Spain hurt peaceful Catholics living inside England?',
      },
      {
        letter: 'E',
        title: 'York Butcher’s Wife Margaret Clitherow at Her Trial (March 1586)',
        type: 'text',
        quote:
          'I know no offence whereof I should confess myself guilty; I have broken no law of God in sheltering lawful priests of Christ, nor will I enter a plea that puts my own children and servants in witness to shed my blood.',
        provenance:
          'Adapted from contemporary trial recollections of Margaret Clitherow, pressed to death at York Ouse Bridge, 25 March 1586.',
        question_badge: 'Women & Resistance',
        question: 'What does Source E reveal about the courage and impact of Elizabeth’s 1585 Priests Act on ordinary families?',
        model_answer:
          'Source E shows that the 1585 Priests Act reached ordinary merchant wives like Margaret Clitherow, who risked horrific execution rather than force her own children to testify against hidden Catholic priests.',
        context:
          'Clitherow ran a secret upstairs Mass room in York’s Shambles while her husband remained outwardly conforming Anglican.',
        discussion_prompt:
          'Why do ordinary non-elite voices like Clitherow’s matter alongside noble rebellions when studying Elizabethan religion?',
      },
    ],
    vocab: [
      { term: 'Middle Way', definition: 'Elizabeth’s 1559 compromise settlement combining Protestant theology with traditional bishops and robes.' },
      { term: 'Northern Rebellion', definition: 'Failed November 1569 Catholic uprising led by the Earls of Northumberland and Westmorland at Durham Cathedral.' },
      { term: 'Excommunication', definition: 'Official expulsion from the Catholic Church—pronounced on Elizabeth by Pope Pius V’s 1570 Papal Bull.' },
      { term: 'Douai seminary', definition: 'Catholic college founded in 1568 by William Allen in the Netherlands to train English missionary priests.' },
      { term: 'Jesuits', definition: 'Militant Catholic missionary order sent into England from 1580 under Edmund Campion and Robert Persons.' },
      { term: 'Edmund Campion', definition: 'Charismatic Jesuit priest captured in 1581 and executed at Tyburn despite claiming purely spiritual aims.' },
      { term: 'Recusancy', definition: 'Refusal to attend Sunday Anglican parish services, fined £20 per month from 1581.' },
      { term: 'Priest hole', definition: 'Clever secret chamber built inside Catholic manor walls (often by Nicholas Owen) to hide hunted priests.' },
    ],
    vocab_cloze_text:
      'Elizabeth’s 1559 [Middle Way] faced armed defiance in the 1569 [Northern Rebellion] before Pope Pius V declared her [Excommunication] in 1570. Trained at [Douai seminary], [Jesuits] like [Edmund Campion] hid inside a secret manor [Priest hole] until crushing £20 [Recusancy] fines reduced militant resistance.',
    quiz: [
      { stage: 1, q: 'What title did Elizabeth I take in her 1559 Act of Supremacy instead of "Supreme Head"?', options: ['Supreme Governor of the Church of England', 'Archbishop of London', 'Catholic Defender', 'Holy Vicar'], a: 'Supreme Governor of the Church of England', explanation: 'Supreme Governor eased objections from Catholics and Protestants against female Church leadership.' },
      { stage: 1, q: 'Why is Elizabeth’s 1559 religious settlement often called the ‘Middle Way’?', options: ['It blended Protestant English services with traditional bishops, cathedrals, and robes', 'It stayed completely loyal to Rome', 'It banned all churches across England', 'It let each county pick its own king'], a: 'It blended Protestant English services with traditional bishops, cathedrals, and robes', explanation: 'Keeping familiar visual order encouraged moderate Catholics and Protestants to conform quietly.' },
      { stage: 1, q: 'How much was the initial 1559 fine for missing weekly parish church?', options: ['A one-shilling fine', 'Twenty pounds per week', 'Death by hanging', 'Zero penalty'], a: 'A one-shilling fine', explanation: 'One shilling hurt ordinary labourers yet rich Catholic gentry initially paid easily.' },
      { stage: 1, q: 'How did most English Catholics respond to Elizabeth’s settlement in the 1560s?', options: ['Conformed quietly at parish church while praying at home', 'Pope Pius V praised Elizabeth in 1560', 'Latin Mass was made compulsory', 'Puritans abolished the Prayer Book'], a: 'Conformed quietly at parish church while praying at home', explanation: 'Early enforcement was gentle before plots hardened royal policy.' },
      { stage: 2, q: 'Which two northern nobles led the November 1569 Northern Rebellion?', options: ['Earls of Northumberland and Westmorland', 'Earl of Leicester and Lord Burghley', 'Earls of Essex and Salisbury', 'John Hawkins and Francis Drake'], a: 'Earls of Northumberland and Westmorland', explanation: 'Percy and Neville resented lost northern influence and southern Protestant bishops.' },
      { stage: 2, q: 'Which famous cathedral did rebels seize in November 1569 to celebrate Latin Mass?', options: ['Durham Cathedral', 'Canterbury Cathedral', 'St Paul’s Cathedral', 'Norwich Cathedral'], a: 'Durham Cathedral', explanation: 'Rebels tore up English Prayer Books and restored traditional Catholic stone altars.' },
      { stage: 2, q: 'Why did the 1569 Northern Rebellion collapse quickly?', options: ['Southern Catholics stayed loyal, Spanish troops never landed, and royal armies approached', 'Rebels ran out of Latin books', 'Queen Elizabeth converted to Catholicism', 'Parliament abolished Yorkshire taxes'], a: 'Southern Catholics stayed loyal, Spanish troops never landed, and royal armies approached', explanation: 'Lack of national backing doomed the northern rising to flight and 450 hangings.' },
      { stage: 2, q: 'Who was the powerful noble arrested because plotters planned to marry him to Mary, Queen of Scots?', options: ['Duke of Norfolk', 'Sir Christopher Hatton', 'Sir Walter Raleigh', 'John Whitgift'], a: 'Duke of Norfolk', explanation: 'England’s premier peer Thomas Howard was briefly pardoned before his 1572 Ridolfi execution.' },
      { stage: 3, q: 'Which Pope issued the 1570 Bull Regnans in Excelsis excommunicating Queen Elizabeth I?', options: ['Pope Pius V', 'Pope Paul III', 'Pope Clement VIII', 'Cardinal Pole'], a: 'Pope Pius V', explanation: 'Pius V hoped excommunication would spark a widespread Catholic rising against Elizabeth.' },
      { stage: 3, q: 'What dangerous command did the 1570 Papal Bull give English Catholic subjects?', options: ['Commanded English Catholics never to obey her laws', 'They must move immediately to Rome', 'They must donate money to Drake’s voyages', 'They must vote for Puritan MPs'], a: 'Commanded English Catholics never to obey her laws', explanation: 'Torn between conscience and patriotism, Catholics suddenly looked like traitors to councillors.' },
      { stage: 3, q: 'What happened to lawyer John Felton after he nailed the 1570 Papal Bull onto the Bishop of London’s gate?', options: ['He was executed for high treason', 'He became Lord Chancellor', 'He was fined one shilling', 'He escaped to Douai'], a: 'He was executed for high treason', explanation: 'Felton’s arrest triggered harsh new 1571 Treason Acts.' },
      { stage: 3, q: 'How did Parliament respond immediately to the 1570 Papal Bull in 1571?', options: ['Made calling Elizabeth a heretic or importing papal decrees high treason', 'Legalised Latin Mass nationwide', 'Ended the Act of Supremacy', 'Closed Oxford University'], a: 'Made calling Elizabeth a heretic or importing papal decrees high treason', explanation: 'Religion and national treason became permanently linked after 1570.' },
      { stage: 4, q: 'Where did exiled English scholar William Allen open a college in 1568 to train English priests?', options: ['Douai (in the Spanish Netherlands)', 'Madrid', 'Edinburgh', 'Geneva'], a: 'Douai (in the Spanish Netherlands)', explanation: 'From 1574 young Douai priests crossed the Channel secretly to serve Catholic gentry.' },
      { stage: 4, q: 'In which year did famous Jesuit missionary Edmund Campion arrive in England?', options: ['1559', '1569', '1580', '1588'], a: '1580', explanation: 'Campion and Robert Persons launched the first official Jesuit mission to England in 1580.' },
      { stage: 4, q: 'How did Nicholas Owen help English Catholic gentry protect hunted priests?', options: ['Sheltered them inside clever secret wall priest holes', 'Forged Anglican passports in Seville', 'Led armed militias around Whitehall', 'Rebuilt Durham Cathedral'], a: 'Sheltered them inside clever secret wall priest holes', explanation: 'Clever carpentry saved scores of missionary priests from Elizabethan searchers.' },
      { stage: 4, q: 'What happened to Edmund Campion after his capture in Berkshire in July 1581?', options: ['Tortured in the Tower and executed at Tyburn for treason', 'Appointed Archbishop of York', 'Fined twenty pounds and freed', 'Deported to Roanoke Island'], a: 'Tortured in the Tower and executed at Tyburn for treason', explanation: 'Despite insisting his mission was strictly spiritual, Campion died a Catholic martyr.' },
      { stage: 5, q: 'How sharply did the 1581 Recusancy Act raise the monthly fine for missing Anglican church?', options: ['From 4 shillings a month up to £20 a month', 'Down to one penny yearly', 'Up to five shillings yearly', 'No fine was collected'], a: 'From 4 shillings a month up to £20 a month', explanation: '£20 per month threatened to bankrupt even wealthy country landowners.' },
      { stage: 5, q: 'What did the harsh 1585 Priests Act declare?', options: ['Simply being an overseas priest in England high treason', 'All Catholic gentry must serve in the navy', 'Jesuits could preach openly in Norwich', 'Church bells must ring hourly'], a: 'Simply being an overseas priest in England high treason', explanation: 'Over 180 priests and lay helpers including Margaret Clitherow died under this law.' },
      { stage: 5, q: 'Who were "church papists" in later Elizabethan parishes?', options: ['Many who attended parish church outwardly', 'Puritan MPs inside Parliament', 'Spanish sailors shipwrecked in Kent', 'Bishops serving Lord Burghley'], a: 'Many who attended parish church outwardly', explanation: 'Financial ruin pushed most Catholics into outward conformity by the 1590s.' },
      { stage: 5, q: 'How did the vast majority of English Catholics act during the 1588 Spanish Armada?', options: ['Overwhelming majorities backed Queen Elizabeth loyally', 'They seized Durham Cathedral again', 'They opened London’s gates to Parma', 'They sailed away to Douai'], a: 'Overwhelming majorities backed Queen Elizabeth loyally', explanation: 'English patriotism proved stronger than papal appeals for Spanish conquest.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about the threat English Catholics posed to Queen Elizabeth I? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a study of Reformation England (2018)',
          text: 'From 1569 until Elizabeth’s death, English Catholics formed a united underground army eager to kill the Queen. The 1570 Papal Bull turned every Catholic household into an active Spanish outpost, and only mass hangings prevented civil war.',
        },
        tier_l1:
          'Interpretation A says all English Catholics wanted to kill Elizabeth and join Spain. That is too strong because most Catholics did not join the Northern Rebellion and stayed loyal against the 1588 Spanish Armada.',
        tier_l2:
          'Interpretation A is convincing in noting real shocks like the 1569 Northern Rebellion, Pope Pius V’s 1570 Papal Bull declaring excommunication, and foreign missionary pressure from Jesuits after 1580. However, it exaggerates because English Catholics were deeply divided: southern families refused to join the 1569 rising, Jesuit Edmund Campion rejected treason, and most loyalist Catholics backed Elizabeth in 1588.',
        tier_l4:
          '<p>Interpretation A is convincing in capturing the genuine security alarm felt by Elizabeth’s Privy Council after 1568. In 1569, Catholic earls seized Durham Cathedral in the Northern Rebellion; in 1570, Pope Pius V issued <em>Regnans in Excelsis</em> commanding Catholic subjects to withdraw obedience; and from 1574–80, Douai seminary priests and Jesuits such as Edmund Campion toured gentry priest holes while exiled Cardinal Allen urged foreign intervention. These pressures genuinely triggered brutal statutes—£20 monthly recusancy fines (1581) and the 1585 Priests Act.</p><p>However, Interpretation A seriously overstates Catholic unity and disloyalty by describing a "united underground army." Southern English Catholics largely ignored the 1569 Northern Rebellion, starving it into defeat. Even missionaries split sharply: while foreign plots involved tiny circles around Mary Queen of Scots, Campion insisted on the scaffold that he prayed for his Queen and refused treason. Facing £20 fines and the 1593 Five Mile Act, fewer than two per cent remained open recusants, while most became quiet "church papists" who rallied loyally behind Elizabeth when Spain’s Armada arrived in 1588.</p>',
      },
      q2: {
        question: 'Explain what was important about the 1570 Papal Bull and Catholic missionaries for Elizabethan England. [8 marks]',
        tier_l1:
          'The 1570 Papal Bull was important because the Pope told Catholics not to obey Elizabeth, and Jesuit missionaries like Edmund Campion came to preach secretly, making Elizabeth pass harsh laws.',
        tier_l2:
          'Pope Pius V’s 1570 Papal Bull was crucial because excommunicating Elizabeth turned Catholic faith into suspected treason, triggering 1571 anti-papal laws. Subsequent Douai and Jesuit missionaries like Edmund Campion kept Catholicism alive in gentry priest holes, prompting crushing £20 recusancy fines (1581) and the 1585 Priests Act.',
        tier_l4:
          '<p>Pope Pius V’s February 1570 Papal Bull <em>Regnans in Excelsis</em> permanently poisoned relations between Elizabeth’s government and English Catholics. During the 1560s, Elizabeth’s Middle Way had encouraged quiet outward conformity and tolerance. By pronouncing Elizabeth’s excommunication and absolving Catholics from obeying royal laws, Rome placed loyal Catholic subjects in an impossible dilemma and convinced William Cecil and Walsingham that every practising Catholic posed a security risk—prompting immediate 1571 Treason Acts.</p><p>Building on that crisis, Douai seminary priests from 1574 and Jesuit missionaries led by Edmund Campion in 1580 kept Catholic belief vibrant inside secret gentry priest holes just when ministers hoped old priests would die out. Although Campion claimed purely spiritual aims, exiled founders like William Allen backed Spanish invasion, causing Parliament to enact £20 monthly recusancy fines (1581) and the deadly 1585 Priests Act—making Catholic priesthood itself treason and executing over 180 priests and lay protectors including Margaret Clitherow.</p>',
      },
      q3: {
        question: 'Write an account of how Elizabeth I’s government dealt with the Catholic challenge between 1559 and 1593. [8 marks]',
        tier_l1:
          'First Elizabeth passed a mild Middle Way in 1559. When northern earls rebelled in 1569 she defeated them, and after the 1570 Papal Bull and Edmund Campion arrived, Parliament charged £20 recusancy fines in 1581 and passed the 1585 Priests Act.',
        tier_l2:
          'Beginning with a mild 1559 Middle Way settlement charging one shilling per absence, policy hardened dramatically after the 1569 Northern Rebellion and 1570 Papal Bull. Facing Douai priests and 1580 Jesuits like Edmund Campion, Parliament enacted £20 monthly recusancy fines (1581), made priesthood treason (1585), and confined recusants within five miles (1593).',
        tier_l4:
          '<p>Government policy toward Catholics escalated steadily from careful compromise in 1559 into ruthless legal containment by 1593. Initially, Elizabeth’s Middle Way Acts of Supremacy and Uniformity fined Sunday absence just one shilling while retaining bishops and vestments to win quiet compliance. That calm shattered with the 1569 Northern Rebellion—crushed with 450 rebel executions—and Pope Pius V’s 1570 Papal Bull, which declared Elizabeth excommunicated and spurred Parliament’s 1571 Treason Act banning papal decrees.</p><p>When young seminary priests from Douai (1574) and Jesuits led by Edmund Campion (1580) revitalised secret manor worship inside priest holes, Walsingham’s spies arrested Campion for Tyburn execution in 1581 while Parliament lifted recusancy fines twentyfold to £20 a month. Amid escalating Spanish war dangers, the 1585 Priests Act made overseas-ordained priesthood high treason, followed by the 1593 Five Mile Act restricting recusants’ movement—successfully confining open Catholicism to under two per cent of England.</p>',
      },
    },
    four_corners: {
      prompt: 'How serious was the internal Catholic threat to Elizabeth I between 1569 and 1588?',
      corners: [
        { label: 'Very Serious', summary: 'Northern Rebellion, Pius V’s Bull & Jesuit missions needed constant spies and £20 fines.' },
        { label: 'Dangerous Only Abroad', summary: 'Domestic Catholics rarely rebelled unless linked to Mary Stuart or Spanish troops.' },
        { label: 'Quickly Contained', summary: 'Most Catholics conformed outwardly and rejected Spain when the 1588 Armada sailed.' },
        { label: 'Exaggerated by Panic', summary: 'Peaceful believers like Campion & Clitherow were treated as political assassins.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 10 (KT 3.2): The Puritan Challenge, Prophesyings & Limits
  // ==========================================================================
  {
    id: 'lesson_3_2',
    num: '10',
    ktNum: 3,
    prefix: 'KT 3.2',
    thematic_strand: 'Religion, Conformity & Dissent',
    title: 'KT 3.2: The Puritan Challenge: Grindal, Whitgift & Limits of Dissent',
    enquiry: 'Why did Elizabeth I clash with Puritans—and why did the Puritan challenge fail to change her Church?',
    datesBadge: '1563–1603',
    topicLabel: 'Part 3 (KT3): Troubles at Home and Abroad',
    specification_anchor:
      '3.1 Religious matters: the question of religion, English Catholicism and Protestantism; Puritanism and the Elizabethan settlement.',
    learning_objective:
      'Explain Puritan beliefs and clashes over vestments and prophesyings under Archbishops Parker, Grindal, and Whitgift, and evaluate why the Puritan threat remained limited.',
    banner_image: '/images/aqa_elizabethan_england/l10_banner_reformation_1566.jpg',
    banner_caption:
      '16th-century European print illustrating plain Reformed Protestant preaching and scripture teaching—ideals English Puritans wanted inside Elizabeth’s Church (Public Domain).',
    bridges: ['Puritan Beliefs', 'Vestments Battle', 'Grindal & Prophesyings', 'Whitgift Crackdown', 'Limits of Threat'],
    stages: [
      {
        stage: 1,
        date: '1559–1568',
        title: 'Puritan Beliefs & Demands',
        tag: '📖 PURITAN BELIEFS',
        actor: 'Geneva Exiles, Moderate Puritans & Presbyterians',
        trigger: 'Returning Protestants praised Elizabeth’s throne yet thought her 1559 Church stayed "halfly reformed".',
        desc: 'Puritans • Geneva • bishops • crucifixes • Presbyterian',
        connective:
          'Pushed godly clergy and sympathetic MPs to campaign tirelessly for plainer worship inside the English Church.',
        question: 'What did Puritans dislike inside Elizabeth’s Church?',
        level_4:
          'Inspired by John Calvin’s Geneva, Puritans opposed ‘popish’ surplice robes, bishops, wedding rings, and stained glass as unscriptural leftovers, though moderate Puritans stayed inside the Church while Presbyterians wanted elders to replace bishops.',
        image: '/images/aqa_elizabethan_england/l10_john_calvin_portrait.jpg',
        image_alt:
          'Sixteenth-century oil portrait of Protestant theologian John Calvin wearing fur-lined scholar gown and black cap, hand resting on open scripture',
        caption:
          'Reformed leader John Calvin of Geneva, whose plain Bible-centred churches inspired English Puritans returning from exile in 1559 (Public Domain).',
        vss_photo: true,
        vss_stat: '1559 Exiles • Plain Bible Focus',
        vss_html:
          'Inspired by <strong>John Calvin</strong> in Geneva, strict <strong>Puritans</strong> wanted to cleanse Elizabeth’s Church of Catholic-style robes, organ music, and powerful <strong>bishops</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> While Catholics wished Elizabeth’s Church were less Protestant, zealous <strong>Puritans</strong> insisted it had stopped halfway. Many had fled Mary I’s burnings to Geneva under Swiss reformer <strong>John Calvin</strong>. Returning exiles wanted to "purify" worship strictly by scripture. Saints’ holidays, organ music, kneeling at communion, and silver chapel crucifixes looked dangerously Catholic.',
          '<span class="para-ref">[1.2]</span> Yet Puritans did not speak with one voice. Most were respectful moderates—like Privy Councillors Walsingham and Leicester—accepting Elizabeth as Supreme Governor while urging plainer services. Stricter <strong>Presbyterians</strong> led by Thomas Cartwright demanded replacing bishops with elected elders. Only a tiny Separatist fringe talked about walking outside the parish Church completely.',
        ],
      },
      {
        stage: 2,
        date: '1563–1572',
        title: 'Early Clashes: Vestments Controversy & Matthew Parker',
        tag: '🧥 VESTMENTS ROW',
        actor: 'Archbishop Matthew Parker, London Clergy & MPs',
        trigger: 'Thirty-seven London clergy refused to wear plain white surplice robes, sparking public suspensions.',
        desc: 'vestments • Matthew Parker • Book of Advertisements • Parliament',
        connective:
          'Revealed Elizabeth’s iron determination not to bend her 1559 settlement for either priests or MPs.',
        question: 'Why did Archbishop Matthew Parker clash with Puritans over vestments?',
        level_4:
          'When Puritan ministers refused wearing white surplices as ‘popish rags’, Elizabeth ordered moderate Archbishop Matthew Parker to enforce uniform dress in his 1566 Book of Advertisements, suspending 37 London clergy.',
        image: '/images/aqa_elizabethan_england/ki_matthew_parker.jpg',
        image_alt:
          'Sixteenth-century oil portrait of Archbishop of Canterbury Matthew Parker seated beside books in white linen rochet and black episcopal robe',
        caption:
          'Archbishop Matthew Parker, Elizabeth’s moderate first Archbishop of Canterbury tasked with enforcing her Prayer Book and vestments rules against Puritan protests (Public Domain).',
        vss_photo: true,
        vss_stat: '1566 Book of Advertisements • 37 Sacked',
        vss_html:
          'When clergy refused Catholic-style white surplice <strong>vestments</strong>, Archbishop <strong>Matthew Parker</strong> backed the Queen’s 1566 uniform rules, sacking 37 London ministers.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Early trouble erupted over clerical dress, or <strong>vestments</strong>. Elizabeth insisted priests wear clean white surplices and square caps to command parish respect. Convinced surplices smelled of Rome, many Puritan clergy preached in plain black gowns instead. Elizabeth quickly ordered Archbishop of Canterbury <strong>Matthew Parker</strong> to restore strict order.',
          '<span class="para-ref">[2.2]</span> In 1566 Parker published his <em>Book of Advertisements</em> setting clear rules on robes and communion. When London’s ministers viewed a model priest wearing the required attire, thirty-seven refused to submit and lost their parishes. Worse still, Puritan MPs tried changing the Prayer Book in 1571. Elizabeth swiftly silenced them to guard her royal Church control.',
        ],
      },
      {
        stage: 3,
        date: '1576–1583',
        title: 'Prophesyings & the Suspension of Archbishop Grindal',
        tag: '🗣️ PROPHESYINGS & GRINDAL',
        actor: 'Archbishop Edmund Grindal & Elizabeth I',
        trigger: 'Grindal defended clergy Bible-preaching meetings against Elizabeth’s direct order to ban them.',
        desc: 'prophesyings • Edmund Grindal • preaching • suspended 1577',
        connective:
          'Stopped Canterbury discipline for six years while showing how furiously Elizabeth defended her royal authority.',
        question: 'Why did Elizabeth suspend Archbishop Edmund Grindal over prophesyings?',
        level_4:
          'Elizabeth feared clergy ‘prophesyings’ stirred unlicensed radicalism, whereas Archbishop Edmund Grindal saw them as vital training to raise poor parish preaching standards and bravely refused to ban them—prompting Elizabeth to suspend him until his death.',
        image: '/images/aqa_elizabethan_england/l10_archbishop_edmund_grindal.jpg',
        image_alt:
          'Historic oil portrait of Archbishop Edmund Grindal in black and white Anglican bishop robes with bearded thoughtful expression',
        caption:
          'Archbishop Edmund Grindal, placed under house arrest in 1577 after writing to Queen Elizabeth refusing to suppress popular clergy Bible meetings called prophesyings (Public Domain).',
        vss_photo: true,
        vss_stat: '1576–77 • Archbishop Suspended',
        vss_html:
          'Seeing clergy Bible-training meetings called <strong>prophesyings</strong> as dangerous gossip, Elizabeth clashed with Archbishop <strong>Edmund Grindal</strong> and suspended him for six years.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> When Parker died in 1575, Elizabeth chose evangelical <strong>Edmund Grindal</strong> as Archbishop, hoping to lift parish preaching standards safely. Instead, a bitter clash exploded over <strong>prophesyings</strong>. These day-long regional meetings let town clergy practise sermons and discuss Bible verses, helping train poorly educated village vicars.',
          '<span class="para-ref">[3.2]</span> Elizabeth loathed unlicensed gatherings, fearing prophesyings bred criticism of monarchy and bishops, and ordered Grindal to ban them in 1576. In a brave letter, Grindal reminded his Queen that God’s Word overruled earthly kings and refused. Furious at defiance from her chief bishop, Elizabeth suspended Grindal under house arrest until his death in 1583.',
        ],
      },
      {
        stage: 4,
        date: '1583–1593',
        title: 'Archbishop John Whitgift’s Crackdown & Three Articles',
        tag: '⚖️ WHITGIFT’S ARTICLES',
        actor: 'Archbishop John Whitgift, Court of High Commission & Clergy',
        trigger: 'Elizabeth chose iron-fisted disciplinarian John Whitgift to crush Presbyterian networks cleanly.',
        desc: 'John Whitgift • Three Articles • Court of High Commission • Presbyterianism',
        connective:
          'Forced hundreds of doubtful clergy to sign full obedience or lose their parish income permanently.',
        question: 'How did Archbishop John Whitgift crush Presbyterians after 1583?',
        level_4:
          'Backed warmly by Elizabeth, Archbishop John Whitgift banned unlicensed preaching, forced clergy to swear his Three Articles supporting royal supremacy and the Prayer Book, and used the Court of High Commission to eject roughly 300 refusers.',
        image: '/images/aqa_elizabethan_england/l10_archbishop_john_whitgift.jpg',
        image_alt:
          'Sixteenth-century painted portrait of Archbishop John Whitgift holding a closed book, wearing crisp ruff and episcopal scarlet-black gown',
        caption:
          'Archbishop John Whitgift, whose 1583 Three Articles and Court of High Commission dismantled underground Puritan Presbyterian cells across southern England (Public Domain).',
        vss_photo: true,
        vss_stat: '1583 Three Articles • ~300 Suspended',
        vss_html:
          'Appointed in 1583, Elizabeth’s loyal "little black husband" <strong>John Whitgift</strong> forced ministers to sign his strict <strong>Three Articles</strong> or face dismissal.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Learning from Grindal’s defiance, Elizabeth appointed hardline scholar <strong>John Whitgift</strong> in 1583, fondly calling him her "little black husband". Whitgift banned unauthorised preaching exercises immediately and issued his strict <strong>Three Articles</strong>. Every minister had to swear agreement with royal supremacy, every word of the Prayer Book, and all Thirty-Nine Articles of faith.',
          '<span class="para-ref">[4.2]</span> Three to four hundred ministers initially balked at swearing the Prayer Book held "nothing contrary to God’s Word". Even Burghley warned against sounding like the Spanish Inquisition. Supported solidly by Elizabeth, Whitgift expanded the <strong>Court of High Commission</strong>. Interrogating suspects under oath cleanly broke underground Presbyterian networks across the Midlands.',
        ],
      },
      {
        stage: 5,
        date: '1588–1603',
        title: 'Separatists, Marprelate Tracts & Limits of the Puritan Threat',
        tag: '🛡️ LIMITS OF THREAT',
        actor: 'Robert Browne, Henry Barrow & Loyal English Puritans',
        trigger: 'Mocking secret tracts alienated ordinary folk while most Puritans valued Elizabeth over Catholic heirs.',
        desc: 'limits of Puritan threat • Separatists • Marprelate Tracts • Armada loyalty',
        connective:
          'Left Elizabeth’s 1559 settlement intact until her death while extreme Separatists went underground or abroad.',
        question: 'Why did Puritans fail to topple Elizabeth’s settlement by 1593?',
        level_4:
          'The Puritan threat remained limited because Puritans split between moderates and radical Separatists, mocking Marprelate Tracts (1588–89) backfired in public opinion, Leicester and Walsingham died (1588–90), and most Puritans stayed loyal against Spain.',
        vss_img: '/images/aqa_elizabethan_england/l10_banner_reformation_1566.jpg',
        vss_stat: 'Divided Ranks • 1593 Sedition Act',
        vss_html:
          'Internal splits, unpopular <strong>Marprelate Tracts</strong>, deaths of noble protectors, and Whitgift’s crackdowns revealed the clear <strong>limits</strong> of the Puritan challenge.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Why Puritanism Stalled',
          title: 'Four Reasons Elizabeth’s Middle Way Survived the Puritan Challenge',
          default_index: 0,
          caption: 'Tap each factor explaining why Puritans never forced Elizabeth to abolish bishops or rewrite her Prayer Book.',
          steps: [
            {
              tab_label: '1. Internal Divisions',
              date: 'Moderates vs Radicals',
              badge: 'Lack of Unity',
              color: '#0369a1',
              title: 'Moderates Feared Breaking the National Church',
              prose:
                'Most Puritans were loyal parish clergy and MPs who wanted gentle reform from within—never joining extremists like Thomas Cartwright or radical Brownist Separatists breaking away.',
              so_what: 'Moderate gentlemen refused to support defiance that looked like civil disorder.',
            },
            {
              tab_label: '2. Marprelate Backfire',
              date: '1588–1589',
              badge: 'Public Shock',
              color: '#b45309',
              title: 'Satirical Illegal Presses Outraged Respectable Allies',
              prose:
                'Anonymous secret "Martin Marprelate" pamphlets mocked Anglican bishops as foolish clowns right during 1588–89 Armada unity, horrifying sober Puritan gentlemen who hated vulgar mockery.',
              so_what: 'Gave Whitgift public excuse to smash secret presses and jail leaders.',
            },
            {
              tab_label: '3. Death of Court Allies',
              date: '1588–1590',
              badge: 'Lost Protectors',
              color: '#991b1b',
              title: 'Leicester, Mildmay and Walsingham Passed Away',
              prose:
                'When Robert Dudley (1588) and Francis Walsingham (1590) died alongside Walter Mildmay, Puritans lost their strongest shields inside Elizabeth’s Privy Council against Whitgift.',
              so_what: 'Parliament’s 1593 Act against Seditious Sectaries executed Separatists Henry Barrow and John Greenwood.',
            },
            {
              tab_label: '4. Fear of Catholic Rivals',
              date: 'Greater Danger',
              badge: 'Shared Loyalty',
              color: '#047857',
              title: 'Elizabeth Remained Protestantism’s Best Shield',
              prose:
                'Even frustrated Puritans knew Catholic Mary Queen of Scots or Spanish Philip II would burn them as heretics—making loyal support for Elizabeth essential during European crises.',
              so_what: 'Puritans waited peacefully until 1603 hoping James VI might listen instead.',
            },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By 1590, clear <strong>limits</strong> confined the Puritan challenge. Extreme <strong>Separatists</strong>—first Robert Browne and later Henry Barrow and John Greenwood—left parishes to build independent congregations. Secret 1588–89 "Martin Marprelate" tracts mocked Anglican bishops coarsely. Sober Puritan MPs recoiled in disgust at such vulgar attacks during wartime Armada tension.',
          '<span class="para-ref">[5.2]</span> When Robert Dudley (1588) and Walsingham (1590) died, radicals lost vital Council shields. Parliament’s 1593 Act against Seditious Sectaries drove hundreds into Dutch exile and executed Barrow and Greenwood. Overall, Puritans failed to topple Elizabeth’s settlement because overwhelming majorities hated anarchy and valued Elizabeth’s protection against Catholic Spain.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Woodcut Depicting Hugh Latimer Preaching Before King Edward VI',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l10_latimer_preaching_woodcut.jpg',
        image_alt:
          'Sixteenth-century Foxe’s Book of Martyrs woodcut showing Protestant preacher Hugh Latimer lecturing earnestly from an outdoor wooden pulpit before seated crowds and nobles',
        caption:
          'Woodcut from John Foxe’s Actes and Monuments (1563) celebrating vigorous public Bible preaching—the ideal Elizabethan Puritans valued above robes and ritual (Public Domain).',
        provenance: 'Printed woodcut in John Foxe’s Actes and Monuments (London, 1563).',
        question_badge: 'Religious Tradition',
        question: 'How does Source A explain why preaching mattered so deeply to Elizabethan Puritans?',
        model_answer:
          'Source A captures the English Protestant tradition championed in Foxe’s Book of Martyrs where plain, attentive crowds listen closely to live Bible preaching rather than Latin ceremonies or fancy vestments.',
        context:
          'Foxe’s Book of Martyrs sat chained beside English Bibles in cathedral churches, reminding Protestants of Mary I’s burnings.',
        discussion_prompt:
          'Why did Elizabeth distrust enthusiastic mass preaching meetings like prophesyings even though she was a Protestant queen?',
      },
      {
        letter: 'B',
        title: 'Archbishop Edmund Grindal Refuses Elizabeth’s Order Against Prophesyings (1576)',
        type: 'text',
        quote:
          'I cannot with safe conscience send out commands for suppressing these learned preaching exercises; remember, Madam, you are a mortal creature, and in God’s causes His Word must rule over earthly majesty.',
        provenance:
          'Adapted from Archbishop Edmund Grindal’s personal letter to Queen Elizabeth I, 8 December 1576.',
        question_badge: 'Church vs Crown',
        question: 'Why does Source B show how sharply prophesyings challenged Elizabeth I’s royal authority?',
        model_answer:
          'Source B shows even her own Archbishop of Canterbury telling Elizabeth directly that God’s Word overruled royal commands, explaining why she saw prophesyings as dangerous defiance and suspended Grindal.',
        context:
          'Only Grindal’s high reputation saved him from full dismissal, though Elizabeth blocked him from governance until 1583.',
        discussion_prompt:
          'Was Grindal bravely defending poor parish education or foolishly undermining his Queen’s religious peace?',
      },
      {
        letter: 'C',
        title: 'Archbishop John Whitgift’s Three Articles Imposed on All Clergy (1583)',
        type: 'text',
        quote:
          'First, that Her Majesty holds supreme power over all persons in causes ecclesiastical; second, that the Book of Common Prayer contains nothing contrary to God’s Word; third, that the Thirty-Nine Articles are wholly agreeable to scripture.',
        provenance:
          'Adapted from Archbishop John Whitgift’s Three Articles issued to clergy, October 1583.',
        question_badge: 'State Enforcement',
        question: 'Why did signing Source C defeat the Presbyterian campaign inside the Church?',
        model_answer:
          'Source C forced ministers to swear explicitly that the Prayer Book and royal control over bishops agreed fully with the Bible—exposing and ejecting stubborn Presbyterians who refused to compromise.',
        context:
          'Whitgift followed up with a twenty-four-question High Commission oath forcing clergy to testify against fellow radicals.',
        discussion_prompt:
          'Why did even Protestant Lord Burghley criticise Whitgift’s interrogation methods in 1584?',
      },
      {
        letter: 'D',
        title: 'Separatist Leader Henry Barrow Defends Independent Congregations (1593)',
        type: 'text',
        quote:
          'A true Church is a gathered company of faithful Christians separated from false worldly parishes; no prince nor archbishop has Christ’s warrant to force invented prayers or popish courts upon believers’ consciences.',
        provenance:
          'Adapted from examination records and prison writings of Separatist Henry Barrow before his 1593 execution.',
        question_badge: 'Radical Dissent',
        question: 'How do Henry Barrow’s views in Source D differ from moderate Puritans like Grindal?',
        model_answer:
          'While moderates worked inside parish churches hoping to improve preaching and reform robes, Separatist Barrow argued the whole national parish system was false and demanded Christians break away completely.',
        context:
          'Unlike moderate Puritans, Barrow and John Greenwood were hanged at Tyburn in April 1593 under sedition laws.',
        discussion_prompt:
          'Why did mainstream Puritans distance themselves sharply from Separatists like Barrow?',
      },
      {
        letter: 'E',
        title: 'Petition of Loyal Warwickshire Puritan Ministers (1584)',
        type: 'text',
        quote:
          'We pray daily for Her Highness’s long life against all Romish assassins and Spanish enemies; only spare us tender consciences from swearing every ceremony of the Prayer Book is faultless, while we preach peace and obedience in every village.',
        provenance:
          'Adapted from surviving county ministerial petitions sent to Privy Councillors against Whitgift’s 1583 subscription drive.',
        question_badge: 'Limits of Challenge',
        question: 'How does Source E explain why Puritans never became a revolutionary threat like Catholic rebels?',
        model_answer:
          'Source E proves most Puritans deeply respected Elizabeth’s life and opposed Catholic threats, seeking gentle conscience exemptions inside parish peace rather than political revolt or foreign alliance.',
        context:
          'Backed quietly by Burghley and Leicester, many ministers reached local compromises allowing preaching while keeping order.',
        discussion_prompt:
          'Which proved a harder test for Elizabeth’s 1559 settlement overall: Catholic plots or Puritan reform demands?',
      },
    ],
    vocab: [
      { term: 'Puritans', definition: 'Strict English Protestants wishing to purify Elizabeth’s Church of lingering Catholic robes, organs, and ceremonies.' },
      { term: 'Presbyterians', definition: 'Stricter Puritans (led by Thomas Cartwright) wanting elected elders to replace Queen-appointed bishops.' },
      { term: 'Vestments', definition: 'Traditional clerical robes such as white linen surplices demanded by Elizabeth and hated as Catholic relics by Puritans.' },
      { term: 'Matthew Parker', definition: 'Elizabeth’s moderate first Archbishop of Canterbury who enforced uniform clerical robes in 1566.' },
      { term: 'Prophesyings', definition: 'Clergy Bible-discussion and sermon-training meetings defended by Grindal and banned by Elizabeth in 1576.' },
      { term: 'Edmund Grindal', definition: 'Archbishop of Canterbury suspended from 1577 to 1583 after refusing Elizabeth’s order to ban prophesyings.' },
      { term: 'John Whitgift', definition: 'Hardline Archbishop (1583–1604) whose Three Articles and High Commission broke Presbyterian networks.' },
      { term: 'Separatists', definition: 'Tiny radical Protestant minority (such as Brownists and Barrowists) rejecting the national Church entirely.' },
    ],
    vocab_cloze_text:
      'Wanting plain Geneva worship, [Puritans] clashed first with Archbishop [Matthew Parker] over white [Vestments]. Next, Archbishop [Edmund Grindal] lost his office defending clergy [Prophesyings], before stern [John Whitgift] crushed radical [Presbyterians] and tiny [Separatists] churches with his 1583 Three Articles.',
    quiz: [
      { stage: 1, q: 'Where had many leading English Puritans spent Mary I’s reign in Protestant exile?', options: ['Geneva and Frankfurt', 'Madrid and Lisbon', 'Rome and Naples', 'Durham and York'], a: 'Geneva and Frankfurt', explanation: 'Experiencing John Calvin’s plain Bible-centred church in Geneva inspired English Puritan demands.' },
      { stage: 1, q: 'Which features of Elizabeth’s 1559 Church angered Puritans most?', options: ['Saints’ holidays, organ music, kneeling, and chapel crucifixes', 'Using the English Bible', 'Refusing to accept Pope Pius V', 'Banning Latin parish Mass'], a: 'Saints’ holidays, organ music, kneeling, and chapel crucifixes', explanation: 'Puritans saw unscriptural ceremonial traditions as dangerous leftovers of Roman Catholicism.' },
      { stage: 1, q: 'What did strict Presbyterians led by Thomas Cartwright demand?', options: ['Replacing bishops with elected elders', 'Sunday church attendance', 'Latin grammar schools', 'English Prayer altogether'], a: 'Replacing bishops with elected elders', explanation: 'Presbyterians preferred elected elders instead of bishops, threatening royal control.' },
      { stage: 1, q: 'How did most moderate English Puritans act under Elizabeth’s rule?', options: ['Accepted Elizabeth as Supreme Governor while urging plainer services', 'Allied with King Philip II', 'Plotted to crown Mary Stuart', 'Left England in 1559'], a: 'Accepted Elizabeth as Supreme Governor while urging plainer services', explanation: 'Moderates like Leicester and Walsingham worked loyally inside Elizabeth’s system.' },
      { stage: 2, q: 'What caused the 1560s Vestments Controversy?', options: ['Puritan clergy refused to wear the white linen surplice robes required by royal rules', 'Puritans wanted golden robes embroidered with pearls', 'Bishops refused to wear square caps', 'Spain banned woollen cloth exports'], a: 'Puritan clergy refused to wear the white linen surplice robes required by royal rules', explanation: 'Puritans saw white surplices as Catholic clerical badges rather than plain preaching dress.' },
      { stage: 2, q: 'Which document did Archbishop Matthew Parker publish in 1566 enforcing clerical robes?', options: ['Book of Advertisements', 'Three Articles', 'Regnans in Excelsis', 'Golden Speech'], a: 'Book of Advertisements', explanation: 'Parker’s 1566 Book of Advertisements led to 37 London ministers losing their livings.' },
      { stage: 2, q: 'How many London clergy refused Matthew Parker’s robes rule and were suspended in 1566?', options: ['Three', 'Thirty-seven', 'Three thousand', 'Zero'], a: 'Thirty-seven', explanation: 'Only 37 held out firmly, though several took quiet chaplain roles in gentry homes.' },
      { stage: 2, q: 'How did Elizabeth treat Puritan MPs who tried changing the Prayer Book in 1571?', options: ['Elizabeth swiftly silenced them to guard her royal control', 'Passed every Puritan reform willingly', 'Resigned as Supreme Governor', 'Arrested Archbishop Parker'], a: 'Elizabeth swiftly silenced them to guard her royal control', explanation: 'Church governance belonged strictly to Elizabeth’s personal crown prerogative.' },
      { stage: 3, q: 'What were Elizabethan clergy ‘prophesyings’?', options: ['Regional meetings where ministers practised sermons and discussed Bible passages', 'Fortune-telling fairs outside London', 'Secret Jesuit plots in Durham', 'Crown naval inspections'], a: 'Regional meetings where ministers practised sermons and discussed Bible passages', explanation: 'Evangelical bishops valued prophesyings to improve poor parish preaching quality.' },
      { stage: 3, q: 'Why did Queen Elizabeth order prophesyings banned in 1576?', options: ['She feared noisy gatherings bred dangerous Puritan criticism of bishops and monarchy', 'Poor harvests interrupted road travel', 'Puritans charged entry pennies', 'Philip II threatened invasion over sermons'], a: 'She feared noisy gatherings bred dangerous Puritan criticism of bishops and monarchy', explanation: 'Elizabeth preferred silent parish obedience to lively public religious debate.' },
      { stage: 3, q: 'How did Archbishop Edmund Grindal respond when Elizabeth commanded him to stop prophesyings?', options: ['He bravely refused in a personal letter citing safe conscience and God’s Word', 'He sacked all Puritan clergy within one week', 'He fled to Geneva permanently', 'He joined the Northern Rebellion'], a: 'He bravely refused in a personal letter citing safe conscience and God’s Word', explanation: 'Grindal’s courageous stand led Elizabeth to suspend him from office.' },
      { stage: 3, q: 'What punishment did Elizabeth impose on Archbishop Grindal in 1577?', options: ['Suspended him from his official duties under house arrest until his death in 1583', 'Executed him at Tyburn', 'Fined him £20 a month', 'Exiled him to Roanoke'], a: 'Suspended him from his official duties under house arrest until his death in 1583', explanation: 'Even the Archbishop of Canterbury could not disobey Elizabeth’s personal command.' },
      { stage: 4, q: 'Who succeeded Grindal as hardline Archbishop of Canterbury in 1583?', options: ['John Whitgift', 'William Allen', 'Matthew Parker', 'Robert Cecil'], a: 'John Whitgift', explanation: 'Elizabeth nicknamed loyal disciplinarian Whitgift her "little black husband".' },
      { stage: 4, q: 'What did Archbishop Whitgift’s 1583 Three Articles require every clergyman to swear?', options: ['Full support for royal supremacy, the Prayer Book, and the Thirty-Nine Articles', 'Loyalty to Pope Pius V', 'Abolition of English bishops', 'Obedience to Puritan elders'], a: 'Full support for royal supremacy, the Prayer Book, and the Thirty-Nine Articles', explanation: 'Signing blocked Presbyterian criticism cleanly inside parish pulpits.' },
      { stage: 4, q: 'Roughly how many ministers initially hesitated under Whitgift’s Three Articles?', options: ['Three to four hundred ministers', 'Only 5', 'Over 10,000', 'None'], a: 'Three to four hundred ministers', explanation: 'Whitgift’s Court of High Commission rooted out uncompromising Presbyterian cells.' },
      { stage: 4, q: 'Why did Privy Councillor Lord Burghley briefly criticise Whitgift’s High Commission interrogations?', options: ['Warned against sounding like the Spanish Inquisition', 'He wanted even harsher executions', 'Burghley converted to Rome', 'Whitgift threatened Hardwick Hall'], a: 'Warned against sounding like the Spanish Inquisition', explanation: 'Moderate ministers worried Whitgift alienated otherwise loyal Protestant pastors.' },
      { stage: 5, q: 'Who were the ‘Separatists’ (like Robert Browne and Henry Barrow)?', options: ['Radicals who left parishes to build independent congregations', 'Puritan Privy Councillors in Whitehall', 'Moderate bishops defending prophesyings', 'Catholic recusants in York'], a: 'Radicals who left parishes to build independent congregations', explanation: 'Separatists rejected state parish churches completely, alarming Queen and magistrates alike.' },
      { stage: 5, q: 'Why did the illegal 1588–89 "Martin Marprelate" tracts actually weaken Puritan support?', options: ['Their vulgar mocking of bishops disgusted respectable Puritan gentry during Armada unity', 'They praised Philip II openly', 'Nobody could read English', 'Elizabeth secretly paid for them'], a: 'Their vulgar mocking of bishops disgusted respectable Puritan gentry during Armada unity', explanation: 'Satirical mudslinging cost Puritans sympathy and justified Whitgift’s press hunt.' },
      { stage: 5, q: 'Which deaths between 1588 and 1590 robbed Puritans of their strongest court protectors?', options: ['Robert Dudley (Earl of Leicester) and Sir Francis Walsingham', 'John Hawkins and Francis Drake', 'William Shakespeare and James Burbage', 'Edmund Campion and Mary Stuart'], a: 'Robert Dudley (Earl of Leicester) and Sir Francis Walsingham', explanation: 'With Leicester and Walsingham gone, Whitgift faced little Council resistance.' },
      { stage: 5, q: 'What happened under Parliament’s 1593 Act against Seditious Sectaries?', options: ['Drove hundreds into Dutch exile and executed Barrow and Greenwood', 'All Puritans gained free seats in the Lords', 'Bishops were abolished across England', 'Grammar schools closed'], a: 'Drove hundreds into Dutch exile and executed Barrow and Greenwood', explanation: 'Separatist leaders Barrow and Greenwood were executed in 1593 while remaining radicals fled to Holland.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about the threat Puritanism posed to Elizabeth I? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from an ecclesiastical history of Tudor England (2016)',
          text: 'Puritanism was a relentless revolutionary force that threatened to overthrow Queen Elizabeth I’s Crown just as much as Catholic plots did. From Archbishop Grindal’s open rebellion to the Marprelate presses, unified Puritan radicals kept Elizabeth’s Church on the brink of collapse.',
        },
        tier_l1:
          'Interpretation A says Puritans nearly overthrew Elizabeth like Catholic plots. That is wrong because most Puritans were loyal, did not plot to kill her, and John Whitgift stopped them.',
        tier_l2:
          'Interpretation A is convincing about sharp tensions over vestments, Archbishop Grindal’s 1577 suspension over prophesyings, and radical Presbyterian and Separatist challenges. However, it exaggerates because Puritans were never unified—moderates opposed Separatists and vulgar Marprelate Tracts—and Whitgift’s 1583 Three Articles plus the 1593 Act cleanly contained dissent without threatening Elizabeth’s throne.',
        tier_l4:
          '<p>Interpretation A is convincing in noting genuine friction between Puritan reformers and Elizabeth’s 1559 religious settlement. Early disputes over white surplice vestments saw Matthew Parker suspend thirty-seven London clergy in 1566; MPs like Peter Wentworth challenged royal Church control in Parliament; and Archbishop Edmund Grindal suffered six-year suspension after bravely defending clergy prophesyings in 1576. Radical Presbyterians and Separatists genuinely sought to dismantle royal bishops and parish rule.</p><p>However, Interpretation A seriously exaggerates in claiming unified Puritan revolutionaries put Elizabeth’s Crown "on the brink of collapse." Unlike Catholic plotters backed by Pope Pius V and Spanish armies, loyal Puritans prayed for Elizabeth’s safety against Rome and refused armed rebellion. Puritans also split deeply: moderate gentry disgusted by the 1588–89 Marprelate Tracts refused to back radical Separatists like Henry Barrow. Once court allies Leicester (1588) and Walsingham (1590) died, Archbishop John Whitgift’s 1583 Three Articles, High Commission oaths, and the 1593 Act against Seditious Sectaries cleanly crushed Presbyterian organisation and contained dissent without destabilising Elizabeth’s reign.</p>',
      },
      q2: {
        question: 'Explain what was important about Archbishop John Whitgift in preserving Elizabeth I’s Church settlement. [8 marks]',
        tier_l1:
          'John Whitgift was important because he became Archbishop in 1583, made priests sign his Three Articles, and stopped Puritans and Separatists from changing the Church.',
        tier_l2:
          'Archbishop John Whitgift was important first because his 1583 Three Articles forced hundreds of clergy to accept the Prayer Book and royal supremacy or lose parish posts. Second, backed solidly by Elizabeth after the deaths of Leicester and Walsingham, his High Commission courts and the 1593 Act dismantled Presbyterian networks cleanly.',
        tier_l4:
          '<p>Archbishop John Whitgift’s appointment in 1583 was decisive because it replaced Archbishop Grindal’s years of paralysis with iron-willed discipline backed wholeheartedly by Queen Elizabeth. Issuing his strict Three Articles immediately upon taking office, Whitgift compelled every parish clergyman to swear total conformity to Elizabeth’s royal supremacy, the Book of Common Prayer, and the Thirty-Nine Articles. By suspending between three and four hundred reluctant ministers unless they yielded, he stripped radical reformers of safe official pulpits.</p><p>Just as important, Whitgift deployed the expanded Court of High Commission to interrogate suspected clergy under oath, dismantling secret Presbyterian networks in Midland counties despite Lord Burghley’s unease. Following the 1588–89 Marprelate Tracts backlash and the deaths of Puritan Council patrons Leicester and Walsingham, Whitgift steered Parliament’s 1593 Act against Seditious Sectaries—crushing Separatism and ensuring Elizabeth’s 1559 Middle Way survived completely intact until 1603.</p>',
      },
      q3: {
        question: 'Write an account of how the Puritan challenge developed and declined during Elizabeth I’s reign. [8 marks]',
        tier_l1:
          'First Puritans objected to vestments under Matthew Parker in 1566. Then Elizabeth suspended Archbishop Grindal in 1577 over prophesyings. Finally Archbishop Whitgift used his Three Articles in 1583 and the 1593 Act to shut down the threat.',
        tier_l2:
          'Puritans returning from Geneva pushed beyond Elizabeth’s 1559 settlement in the 1566 Vestments Controversy and 1570s Parliament debates, peaking when Grindal defied the ban on prophesyings (1577). From 1583, Archbishop Whitgift’s Three Articles, backlash against the 1588–89 Marprelate Tracts, deaths of court patrons, and the 1593 Act contained Puritan resistance.',
        tier_l4:
          '<p>The Puritan challenge grew from early ceremonial protests into bold theological pressure before facing decisive containment after 1583. Returning from Calvin’s Geneva hoping to purify Elizabeth’s 1559 Middle Way, clergy clashed with Archbishop Matthew Parker over white surplices in 1566 while Puritan MPs demanded Prayer Book reform in 1571. Pressure reached the summit of the Church in 1576–77 when Archbishop Edmund Grindal bravely defended clergy prophesyings as essential preaching training—prompting Elizabeth to suspend him for six years while underground Presbyterian ideas spread.</p><p>Yet Elizabeth’s 1583 appointment of John Whitgift reversed Puritan momentum permanently. Requiring obedience to his Three Articles via High Commission courts broke Presbyterian cells across counties. When vulgar 1588–89 Marprelate pamphlets alienated moderate Puritan gentry—and patrons Leicester and Walsingham died by 1590—Parliament’s 1593 Act executed Separatist leaders and ensured Elizabeth’s Church survived unchallenged until 1603.</p>',
      },
    },
    four_corners: {
      prompt: 'What BEST explains why Elizabeth I’s Church survived the Puritan challenge intact?',
      corners: [
        { label: 'Whitgift’s Crackdown', summary: 'Three Articles & High Commission broke Presbyterian networks cleanly from 1583.' },
        { label: 'Puritan Loyalty & Splits', summary: 'Most Puritans rejected treason, split from Separatists & feared Catholic rule more.' },
        { label: 'Queen’s Iron Will', summary: 'Suspending Grindal & blocking MPs showed Elizabeth never yielded on royal control.' },
        { label: 'Loss of Allies & Tracts', summary: 'Marprelate Tracts disgusted allies just as Leicester & Walsingham died (1588–90).' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 11 (KT 3.3): Mary, Queen of Scots, Plots & Execution (1568–1587)
  // ==========================================================================
  {
    id: 'lesson_3_3',
    num: '11',
    ktNum: 3,
    prefix: 'KT 3.3',
    thematic_strand: 'Dynastic Survival, Intelligence & Justice',
    title: 'KT 3.3: Mary, Queen of Scots: Arrival, Plots, Walsingham & Execution',
    enquiry: 'Why was Mary, Queen of Scots such a deadly danger to Elizabeth I—and why did it take 19 years to execute her?',
    datesBadge: '1568–1587',
    topicLabel: 'Part 3 (KT3): Troubles at Home and Abroad',
    specification_anchor:
      '3.2 Foreign and domestic troubles: Mary Queen of Scots: background, Elizabeth and Parliament’s treatment of Mary; the challenge posed by Mary; plots; execution and its impact.',
    learning_objective:
      'Trace Mary, Queen of Scots’s 1568 arrival, Elizabeth’s nineteen-year dilemma, the Ridolfi, Throckmorton, and Babington plots uncovered by Walsingham, and the domestic and foreign impact of Mary’s 1587 execution.',
    banner_image: '/images/aqa_elizabethan_england/l11_banner_lochleven_castle.jpg',
    banner_caption:
      'Island ruins of Lochleven Castle in Scotland, where Scottish nobles imprisoned Mary, Queen of Scots in 1567 before her dramatic boat escape across to England (CC BY-SA 3.0).',
    bridges: ['1568 Arrival & Dilemma', 'Ridolfi 1571', 'Throckmorton 1583', 'Walsingham & Babington', 'Fotheringhay 1587'],
    stages: [
      {
        stage: 1,
        date: '1568',
        title: 'Mary’s Arrival in England & Elizabeth’s Terrible Dilemma',
        tag: '👑 ARRIVAL & DILEMMA',
        actor: 'Mary, Queen of Scots, Elizabeth I & Parliament',
        trigger: 'Fleeing Scottish rebels into England in 1568 left Elizabeth guarding a Catholic cousin with a strong throne claim.',
        desc: 'Mary Queen of Scots • background • 1568 arrival • Elizabeth and Parliament’s treatment',
        connective:
          'Turned Elizabeth’s nearest anointed cousin into an inescapable magnet for every Catholic rebellion.',
        question: 'Why did Mary, Queen of Scots’s 1568 arrival worry Parliament?',
        level_4:
          'Fleeing Scottish imprisonment in May 1568, Catholic Mary Queen of Scots had a strong blood claim as Henry VII’s great-granddaughter, leaving Elizabeth caught between MPs demanding execution and her own refusal to kill an anointed queen.',
        image: '/images/aqa_elizabethan_england/ki_mary_queen_of_scots.jpg',
        image_alt:
          'Sheffield-period oil portrait of Mary, Queen of Scots dressed in dignified black widow gown with white ruff and golden crucifix',
        caption:
          'Mary, Queen of Scots during her nineteen years of English house arrest; a fellow anointed queen whose Catholic throne claim destabilised Elizabethan politics (Public Domain).',
        vss_photo: true,
        vss_stat: '16 May 1568 • 19 Years Captive',
        vss_html:
          'Mary’s dramatic <strong>background</strong> and strong <strong>dynastic</strong> blood claim in 1568 forced <strong>Elizabeth and Parliament</strong> into a tense deadlock.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> <strong>Mary, Queen of Scots</strong> carried a dramatic <strong>background</strong> before crossing into England in May 1568. Crowned Scottish queen as a baby, she was also Henry VII’s great-granddaughter. This strong <strong>dynastic</strong> claim made her Elizabeth’s closest blood heir. After her husband Lord Darnley’s murder and Scottish rebellion, Mary escaped Lochleven Castle seeking Elizabeth’s help.',
          '<span class="para-ref">[1.2]</span> Her arrival caused a sharp clash between <strong>Elizabeth and Parliament</strong> over her custody. Returning Mary to Scotland risked French troops, while keeping her inside England placed a Catholic rival queen inside Tudor gates. MPs demanded Mary’s execution immediately. Instead, Elizabeth refused to execute an anointed queen and confined her in Midlands castles for nineteen years.',
        ],
      },
      {
        stage: 2,
        date: '1571',
        title: 'The Ridolfi Plot (1571) & Execution of Norfolk',
        tag: '🕵️ RIDOLFI PLOT 1571',
        actor: 'Roberto Ridolfi, Duke of Norfolk & Philip II',
        trigger: 'Italian banker Ridolfi carried secret letters linking Mary Stuart, English peers, Spain, and the Pope.',
        desc: 'Ridolfi Plot 1571 • Duke of Norfolk • Alva’s army • Parliament anger',
        connective:
          'Cost England’s highest duke his head while Elizabeth stubbornly spared Mary herself once again.',
        question: 'What did the 1571 Ridolfi Plot plan for Elizabeth and Mary?',
        level_4:
          'Banker Roberto Ridolfi plotted to assassinate Elizabeth, land 6,000 Spanish troops from the Netherlands, and crown Mary Stuart beside England’s Duke of Norfolk, costing Norfolk his head while Elizabeth spared Mary.',
        image: '/images/aqa_elizabethan_england/l11_duke_of_norfolk.jpg',
        image_alt:
          'Sixteenth-century portrait of Thomas Howard, 4th Duke of Norfolk in black velvet and Order of the Garter chain',
        caption:
          'Thomas Howard, 4th Duke of Norfolk, England’s richest nobleman, executed in 1572 for conspiring in the Spanish-backed Ridolfi Plot to marry Mary Stuart (Public Domain).',
        vss_photo: true,
        vss_stat: '1571 Ridolfi Plot • Norfolk Executed',
        vss_html:
          'The 1571 <strong>Ridolfi Plot</strong> aimed to invade with Spanish troops and wed <strong>Mary, Queen of Scots</strong> to the <strong>Duke of Norfolk</strong>, forcing Norfolk’s execution.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Just as MPs feared, captive Mary soon became the centre of deadly <strong>plots</strong>. In 1571 Florentine banker <strong>Roberto Ridolfi</strong> carried coded plans approved by Mary, Rome, and Madrid. Six thousand Spanish troops from the Netherlands would invade Essex and assassinate Elizabeth. Plotters planned to crown Mary wedded to England’s premier nobleman, the Duke of Norfolk.',
          '<span class="para-ref">[2.2]</span> Burghley’s agents caught coded letters in Dover and tortured Norfolk’s secretaries until the plot crumbled. Outraged MPs in the 1572 Parliament demanded Elizabeth execute both Norfolk and Mary immediately. Elizabeth signed Norfolk’s death warrant in June 1572. Yet she vetoed Parliament’s bill against Mary, refusing again to spill royal blood.',
        ],
      },
      {
        stage: 3,
        date: '1583–1585',
        title: 'The Throckmorton Plot (1583) & Bond of Association',
        tag: '🗡️ THROCKMORTON 1583',
        actor: 'Francis Throckmorton, French Duke of Guise & Privy Council',
        trigger: 'Spies exposed French invasion plans via Sussex, prompting ministers to swear vengeance if Elizabeth died.',
        desc: 'Throckmorton Plot 1583 • Duke of Guise • Spanish Ambassador Mendoza • Bond of Association',
        connective:
          'Closed legal loopholes so Mary could now lose her own head even if assassins acted without her signature.',
        question: 'How did the 1583 Throckmorton Plot lead to Parliament’s Bond of Association?',
        level_4:
          'Francis Throckmorton linked Mary Stuart with a planned French Guise invasion funded by Spain in 1583, shocking ministers into passing the 1584 Bond of Association making anyone profiting from Elizabeth’s murder liable to execution.',
        image: '/images/aqa_elizabethan_england/l11_francis_throckmorton.jpg',
        image_alt:
          'Tudor oil portrait of young Catholic gentleman conspirator Francis Throckmorton in dark cloak and collar',
        caption:
          'Sir Francis Throckmorton, tortured and executed in 1584 after Walsingham exposed his role linking Mary Stuart to French and Spanish invasion plans (Public Domain).',
        vss_photo: true,
        vss_stat: '1583 Plot • 1584 Bond of Association',
        vss_html:
          'Exposing the 1583 <strong>Throckmorton Plot</strong> triggered England’s 1584 <strong>Bond of Association</strong>, closing the shield that had protected Mary Stuart from execution.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Tensions jumped again in 1583 when Walsingham’s spies placed young Catholic gentleman <strong>Francis Throckmorton</strong> under six months’ secret watch. Under Rack interrogation, Throckmorton confessed acting as courier between Mary Stuart, Mary’s French cousin the Duke of Guise, and Spanish Ambassador Bernardino de Mendoza. Guise’s French Catholic army planned to land in Sussex, ignite an English Catholic rising, free Mary, and topple Elizabeth.',
          '<span class="para-ref">[3.2]</span> Throckmorton was executed and Mendoza angrily expelled from England. Worse followed in 1584 when an assassin murdered Dutch Protestant leader William of Orange with a pistol. Terrified Elizabeth stood next, Burghley and Walsingham crafted the <strong>Bond of Association</strong>—turned into Act of Parliament in 1585. Under it, anyone on whose behalf a plot aimed at Elizabeth’s life would automatically forfeit all throne claims and face death if her involvement was proved.',
        ],
      },
      {
        stage: 4,
        date: '1586',
        title: 'Walsingham’s Trap & the Babington Plot (1586)',
        tag: '🔓 BABINGTON CIPHER',
        actor: 'Sir Francis Walsingham, Thomas Phelippes & Anthony Babington',
        trigger: 'Double agents smuggled Mary’s letters in Chartley beer barrels straight to Walsingham’s codebreakers.',
        desc: 'Babington Plot 1586 • Walsingham • Chartley Hall • beer barrels • coded postscript',
        connective:
          'Gave Elizabeth unmistakable written proof in Mary’s own words approving Elizabeth’s murder.',
        question: 'How did Sir Francis Walsingham use the 1586 Babington Plot to seal Mary’s fate?',
        level_4:
          'Walsingham ran a beer-barrel letter sting at Chartley Hall so master cryptographer Thomas Phelippes could read all Mary’s mail, capturing her coded approval of Anthony Babington’s 1586 plot to rescue Mary and murder Elizabeth.',
        image: '/images/aqa_elizabethan_england/l11_babington_cipher.jpg',
        image_alt:
          'Original 1586 archival sheet showing Mary Queen of Scots’s intricate geometric substitution cipher alphabet and cryptographer Thomas Phelippes’s gallows note',
        caption:
          'Mary, Queen of Scots’s 1586 Babington cipher sheet decoded by Walsingham’s cryptographer Thomas Phelippes, with a small gallows doodle confirming guilt (Public Domain).',
        vss_photo: true,
        vss_stat: 'Beer Barrels • Decoded July 1586',
        vss_html:
          'At Chartley Hall, <strong>Walsingham’s spy network</strong> intercepted secret beer-barrel mail so Phelippes trapped Mary endorsing the 1586 <strong>Babington Plot</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Determined to catch Mary beyond doubt, spymaster <strong>Sir Francis Walsingham</strong> put his European <strong>spy network</strong> to work around Chartley Hall in 1586. Double agent Gilbert Gifford smuggled Mary’s mail inside hollow corks tucked into weekly <strong>beer barrels</strong>. Every barrel stopped at Walsingham’s house where master decoder Thomas Phelippes copied every secret cipher.',
          '<span class="para-ref">[4.2]</span> Soon gentleman <strong>Anthony Babington</strong> wrote Mary describing six plotters ready to free her and kill Elizabeth. On 17 July 1586, Mary replied in code approving Babington’s plan and asking details about "the six gentlemen". Phelippes sketched a tiny gallows onto the decoded sheet. Tortured conspirators confessed everything, leaving Elizabeth with signed proof of treason.',
        ],
      },
      {
        stage: 5,
        date: '1586–1587',
        title: 'Trial, Execution at Fotheringhay (1587) & Impact',
        tag: '🪓 FOTHERINGHAY 1587',
        actor: 'Elizabeth I, Mary Stuart, William Davison & Philip II',
        trigger: 'Mary died boldly in crimson velvet at Fotheringhay, removing England’s Catholic rival while accelerating Spanish Armada war.',
        desc: 'execution 1587 • Fotheringhay Castle • impact • Catholic threat • Spain',
        connective:
          'Eliminated every domestic English Catholic figurehead while handing Philip II final religious excuse for the 1588 Armada.',
        question: 'What was the political impact of Mary’s 1587 execution?',
        level_4:
          'Tried at Fotheringhay Castle under the 1585 Act, Mary was beheaded on 8 February 1587; her execution permanently ended domestic Catholic replacement plots—as Philip II lacked an English heir—while pushing Scotland and Spain into brief fury before the 1588 Armada.',
        image: '/images/aqa_elizabethan_england/l11_fotheringhay_execution_1587.jpg',
        image_alt:
          'Contemporary pen-and-ink narrative drawing showing Queen Mary of Scots kneeling on the scaffold inside Fotheringhay Hall as officials watch',
        caption:
          'Rare contemporary sketch of Mary, Queen of Scots’s execution inside Fotheringhay Castle Great Hall on 8 February 1587, watched by Privy Council witnesses (Public Domain).',
        vss_photo: true,
        vss_stat: '8 Feb 1587 • End of Domestic Plots',
        vss_html:
          'After Mary’s <strong>trial</strong> and <strong>execution (1587)</strong> at <strong>Fotheringhay Castle</strong>, domestic plots faded—even as Spain prepared the Armada.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Put on <strong>trial</strong> at <strong>Fotheringhay Castle</strong> in October 1586, Mary denied English courts held power over a foreign queen, yet commissioners found her guilty. Still Elizabeth stalled until signing the warrant on 1 February 1587, which Burghley and William Davison rushed north. On <strong>8 February 1587</strong>, Mary stepped onto Fotheringhay’s scaffold in crimson robes and was beheaded.',
          '<span class="para-ref">[5.2]</span> Learning the news, Elizabeth wept furiously and jailed clerk Davison to prove clean hands abroad. Yet the <strong>impact</strong> helped security at home. Because Mary willed her claim to foreign Philip II rather than Scottish James VI, English Catholics lost any native figurehead. James VI kept peaceful neutrality, while horrified Philip II launched the 1588 Armada.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Elizabeth Explains Her Hesitation Over Executing Mary (1586)',
        type: 'text',
        quote:
          'We princes are set on stages in sight of all the world; should I strike off the head of my own blood kinswoman and anointed sister queen, every king in Europe will whisper against English justice.',
        provenance:
          'Adapted from Queen Elizabeth I’s recorded speeches to parliamentary delegates pleading for Mary’s death, November 1586.',
        question_badge: 'Royal Mindset',
        question: 'Why does Source A explain why Elizabeth waited nineteen years before executing Mary, Queen of Scots?',
        model_answer:
          'Source A proves Elizabeth feared setting a dangerous precedent that monarchs could legally be put to death, worried deeply about international scandal across Europe’s courts, and hesitated to kill her own royal cousin.',
        context:
          'Parliament pleaded repeatedly in 1572 and 1586 for "answer without answer" while Elizabeth tried to stay clear of direct regicide.',
        discussion_prompt:
          'Did Elizabeth’s reluctance show weak indecisiveness or wise political caution about protecting monarchy itself?',
      },
      {
        letter: 'B',
        title: 'Portrait of Young Catholic Conspirator Anthony Babington',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l11_anthony_babington.jpg',
        image_alt:
          'Portrait illustration of wealthy young Derbyshire gentleman Anthony Babington in trimmed beard, stiff lace ruff, and slashed doublet',
        caption:
          'Anthony Babington (1561–1586), wealthy Derbyshire Catholic gentleman drawn into Walsingham’s 1586 entrapment web over rescuing Mary Stuart (Public Domain).',
        provenance: 'Engraved portrait after an authentic 16th-century miniature of Anthony Babington.',
        question_badge: 'Conspirators’ Profile',
        question: 'What does Babington’s background remind historians about who supported the 1571–86 plots?',
        model_answer:
          'Babington’s wealth and gentleman status show that plots centred on small romantic circles of younger Catholic gentry rather than mass rebellions of ordinary English parishioners.',
        context:
          'Babington had actually served briefly as a teenage page in Mary’s household at Sheffield Manor years earlier.',
        discussion_prompt:
          'Why could small gentry conspiracies like Babington’s be far more dangerous to a monarch than noisy popular riots?',
      },
      {
        letter: 'C',
        title: 'Mary, Queen of Scots’s Decoded Postscript to Anthony Babington (17 July 1586)',
        type: 'text',
        quote:
          'Affairs being thus prepared, let the six gentlemen be set to work so I may be delivered cleanly from this prison at the instant their design takes effect.',
        provenance:
          'Adapted from Thomas Phelippes’s official decipher of Mary Stuart’s July 1586 letter intercepted by Walsingham.',
        question_badge: 'Forensic Evidence',
        question: 'How useful is Source C as evidence of Mary’s guilt in 1586—and what caution should historians apply?',
        model_answer:
          'Source C is crucial trial evidence because it appears to show Mary directly coordinating with "the six gentlemen" assigned to kill Elizabeth, though some historians note Walsingham’s decoder Phelippes added an entrapment postscript asking for their names.',
        context:
          'Mary’s captured secretaries Nau and Curle confirmed under oath in London that she dictated the main letter itself.',
        discussion_prompt:
          'Did Walsingham’s secret beer-barrel sting cross the line from catching treason to encouraging it?',
      },
      {
        letter: 'D',
        title: 'Mary, Queen of Scots Defends Herself at Fotheringhay Trial (October 1586)',
        type: 'text',
        quote:
          'I came into England seeking aid promised by my good sister, and have been kept close prisoner these nineteen years. I am no subject of yours, nor born under your laws, being an absolute anointed Queen.',
        provenance:
          'Adapted from eyewitness trial notes of Mary Stuart’s opening defence before commissioners at Fotheringhay, 14 October 1586.',
        question_badge: 'Royal Counter-Voice',
        question: 'What legal argument does Mary raise in Source D against the English court trying her?',
        model_answer:
          'Mary argues that because she was an independent foreign queen who came seeking sanctuary rather than an English subject living freely under Tudor law, English judges held no legal right to put her on trial.',
        context:
          'Allowed no defence lawyer or access to her captured private papers, Mary still held thirty-six noble judges off balance for two days.',
        discussion_prompt:
          'Why did Burghley’s 1585 Act make Mary’s claim of royal immunity legally irrelevant inside England?',
      },
      {
        letter: 'E',
        title: 'Portrait of Elizabeth’s Spymaster, Sir Francis Walsingham',
        type: 'image',
        image: '/images/aqa_elizabethan_england/ki_walsingham.jpg',
        image_alt:
          'John de Critz portrait of Sir Francis Walsingham in dark skullcap and furred black gown with watchful expression',
        caption:
          'Sir Francis Walsingham (c1532–1590), whose European network of double agents and cryptographers cracked both Throckmorton and Babington plots (Public Domain).',
        provenance: 'Studio of John de Critz portrait of Sir Francis Walsingham, c1587 (National Portrait Gallery).',
        question_badge: 'Intelligence Statecraft',
        question: 'How does Source E symbolise the main reason Mary’s plots all failed between 1571 and 1587?',
        model_answer:
          'Walsingham’s intelligence apparatus placed double agents inside foreign embassies and gentry conspiracies while using codebreakers like Phelippes to intercept Mary’s letters years before any assassin reached Elizabeth.',
        context:
          'Walsingham spent thousands of pounds of his own money funding spies across Paris, Antwerp, Rome, and Madrid.',
        discussion_prompt:
          'Could Elizabeth have survived the 1580s without Walsingham’s intelligence service?',
      },
    ],
    vocab: [
      { term: 'Mary, Queen of Scots', definition: 'Elizabeth’s Catholic cousin and strong throne claimant imprisoned in England from 1568 until execution in 1587.' },
      { term: 'Ridolfi Plot', definition: '1571 conspiracy by Italian banker Roberto Ridolfi to land Spanish troops, murder Elizabeth, and wed Mary to Norfolk.' },
      { term: 'Throckmorton Plot', definition: '1583 plot uncovered by Walsingham linking Francis Throckmorton, French Duke of Guise, and Spanish Ambassador Mendoza.' },
      { term: 'Bond of Association', definition: '1584–85 loyalty pact and law stating any rival claimant on whose behalf a murder plot occurred lost life and title.' },
      { term: 'Babington Plot', definition: '1586 plot trapped via Walsingham’s beer-barrel letter sting proving Mary backed Anthony Babington’s plan to kill Elizabeth.' },
      { term: 'Thomas Phelippes', definition: 'Walsingham’s brilliant cryptographer who cracked Mary’s ciphers and added a tiny gallows symbol to decoded proof.' },
      { term: 'Fotheringhay Castle', definition: 'Northamptonshire fortress where Mary Stuart was tried in October 1586 and beheaded on 8 February 1587.' },
      { term: 'William Davison', definition: 'Privy Council clerk scapegoated and jailed by Elizabeth after Burghley rushed Mary’s signed warrant north.' },
    ],
    vocab_cloze_text:
      'Guarded since 1568, Catholic claimant [Mary, Queen of Scots] drew plots from the 1571 [Ridolfi Plot] to the 1583 [Throckmorton Plot], prompting Parliament’s [Bond of Association]. When decoder [Thomas Phelippes] cracked the 1586 [Babington Plot], Mary died at [Fotheringhay Castle] while Elizabeth blamed clerk [William Davison].',
    quiz: [
      { stage: 1, q: 'Why did many European Catholics consider Mary, Queen of Scots England’s rightful heir?', options: ['She was Henry VII’s great-granddaughter and Catholic, unlike Henry VIII’s "illegitimate" daughter Elizabeth', 'Parliament elected Mary in 1559', 'Mary conquered Dover in 1568', 'Elizabeth named Mary heir in her will'], a: 'She was Henry VII’s great-granddaughter and Catholic, unlike Henry VIII’s "illegitimate" daughter Elizabeth', explanation: 'Catholic Europe refused to accept Henry VIII’s annulment making Elizabeth his lawful Protestant heir.' },
      { stage: 1, q: 'In which year did Mary, Queen of Scots flee Scottish imprisonment into England?', options: ['1558', '1568', '1576', '1587'], a: '1568', explanation: 'Escaping Lochleven Castle, Mary crossed the Solway Firth seeking Elizabeth’s protection in May 1568.' },
      { stage: 1, q: 'How did Parliament’s desired treatment of Mary differ sharply from Queen Elizabeth’s?', options: ['MPs urged quick execution while Elizabeth refused to execute a fellow anointed queen', 'MPs wanted to crown Mary immediately', 'Elizabeth wanted Mary freed in France', 'Parliament demanded Mary move to Whitehall'], a: 'MPs urged quick execution while Elizabeth refused to execute a fellow anointed queen', explanation: 'Elizabeth protected divine monarchy and refused to spill royal blood for nineteen years.' },
      { stage: 1, q: 'How did Elizabeth solve the problem immediately after Mary arrived in 1568?', options: ['Confined her in Midlands castles for nineteen years', 'Handed her straight to Philip II', 'Executed her at Fotheringhay in 1569', 'Restored her to Edinburgh by force'], a: 'Confined her in Midlands castles for nineteen years', explanation: 'Guarded away from London and coast, Mary stayed trapped for nineteen years.' },
      { stage: 2, q: 'Who carried European letters linking Spanish troops, Pope Pius V, and the Duke of Norfolk in 1571?', options: ['Florentine banker Roberto Ridolfi', 'Merchant Anthony Babington', 'Archbishop Matthew Parker', 'Shipwright Matthew Baker'], a: 'Florentine banker Roberto Ridolfi', explanation: 'Ridolfi’s banking travels allowed secret communications between England, Rome, and Madrid.' },
      { stage: 2, q: 'What was the main plan of the 1571 Ridolfi Plot?', options: ['Spanish troops from the Netherlands would invade, assassinate Elizabeth, and marry Mary to Norfolk', 'Protestants would invade Rome', 'Puritans would burn Hardwick Hall', 'Elizabeth would marry Philip II'], a: 'Spanish troops from the Netherlands would invade, assassinate Elizabeth, and marry Mary to Norfolk', explanation: 'The plot combined foreign Spanish invasion with England’s top noble title.' },
      { stage: 2, q: 'What happened after Burghley’s men exposed the Ridolfi Plot?', options: ['The Duke of Norfolk was executed in 1572, while Elizabeth once again spared Mary', 'Both Mary and Norfolk were pardoned', 'Spain invaded Plymouth in 1572', 'Norfolk fled to Virginia'], a: 'The Duke of Norfolk was executed in 1572, while Elizabeth once again spared Mary', explanation: 'Elizabeth signed her cousin Norfolk’s death warrant yet blocked MPs from executing Mary.' },
      { stage: 2, q: 'Why did the 1571 Ridolfi Plot alarm Protestant MPs even though it failed?', options: ['Linked Spanish invasion plans with England’s premier nobleman Norfolk', 'It destroyed London Bridge', 'It cut off Antwerp wool ships', 'It ended Parliament forever'], a: 'Linked Spanish invasion plans with England’s premier nobleman Norfolk', explanation: 'England’s top Protestant MPs now viewed Mary as a permanent threat.' },
      { stage: 3, q: 'Which foreign Catholic army planned to land in Sussex under the 1583 Throckmorton Plot?', options: ['A French army led by Mary’s cousin, the Duke of Guise', 'A Scottish clan army', 'An Ottoman fleet', 'Dutch rebels from Antwerp'], a: 'A French army led by Mary’s cousin, the Duke of Guise', explanation: 'Funded by Spain and the Pope, French forces hoped to link with English rebels.' },
      { stage: 3, q: 'How did the 1583 Throckmorton Plot damage Spanish-English relations directly?', options: ['Walsingham expelled Spanish Ambassador Mendoza from London after proving his plot links', 'Elizabeth gifted Dover Castle to Philip II', 'Drake lost the Golden Hind', 'Pope Pius V pardoned Elizabeth'], a: 'Walsingham expelled Spanish Ambassador Mendoza from London after proving his plot links', explanation: 'Expelling Spain’s ambassador closed formal diplomacy just before open 1585 war.' },
      { stage: 3, q: 'Which shocking 1584 assassination overseas terrified Elizabeth’s Privy Council?', options: ['The murder of Protestant Dutch leader William of Orange', 'The death of Lord Burghley', 'The execution of Henry Barrow', 'The burning of Calais'], a: 'The murder of Protestant Dutch leader William of Orange', explanation: 'If Catholic gunmen could murder guarded William of Orange, Elizabeth looked acutely vulnerable.' },
      { stage: 3, q: 'What crucial legal change did Parliament’s 1584–85 Bond of Association enact?', options: ['Anyone on whose behalf a plot aimed at Elizabeth faced death', 'Pardoned all Catholic prisoners', 'Abolished secret beer deliveries', 'Named Anthony Babington Lord Treasurer'], a: 'Anyone on whose behalf a plot aimed at Elizabeth faced death', explanation: 'This Act finally stripped away the royal shield protecting Mary from English treason trials.' },
      { stage: 4, q: 'How did Walsingham secretly read Mary’s letters at Chartley Hall in 1586?', options: ['Gilbert Gifford smuggled mail in beer barrels to Thomas Phelippes', 'Carrier pigeons landed at Whitehall', 'Mary sent plain uncoded English scrolls', 'Guards stole Mary’s diaries nightly'], a: 'Gilbert Gifford smuggled mail in beer barrels to Thomas Phelippes', explanation: 'Thinking the brewer was safe, Mary poured all her private conspiracies through Walsingham’s desk.' },
      { stage: 4, q: 'Who was the rich gentleman leading the 1586 plot to rescue Mary and kill Elizabeth?', options: ['Anthony Babington', 'Christopher Hatton', 'Robert Devereux', 'Edmund Grindal'], a: 'Anthony Babington', explanation: 'Babington outlined "the six gentlemen" chosen for the assassination directly to Mary.' },
      { stage: 4, q: 'What decisive evidence did Mary send on 17 July 1586 that doomed her?', options: ['Replied in code approving Babington’s plan', 'A formal letter declaring war on Scotland', 'Gold coins to Admiral Howard', 'A signature on the 1601 Poor Law'], a: 'Replied in code approving Babington’s plan', explanation: 'Phelippes decoded her consent and added a miniature gallows mark beside it.' },
      { stage: 4, q: 'Why did Walsingham allow the Babington Plot to run briefly before arresting the plotters?', options: ['Until Phelippes decoded Mary’s sheet, leaving signed proof of treason', 'He forgot Babington’s London address', 'Elizabeth ordered him to help Babington', 'Chartley ran out of beer'], a: 'Until Phelippes decoded Mary’s sheet, leaving signed proof of treason', explanation: 'Only clear written consent could persuade hesitant Elizabeth to let Mary face trial.' },
      { stage: 5, q: 'At which Northamptonshire castle was Mary, Queen of Scots tried and executed in 1586–87?', options: ['Fotheringhay Castle', 'Kenilworth Castle', 'Hampton Court', 'Hardwick Hall'], a: 'Fotheringhay Castle', explanation: 'Found guilty in October 1586, Mary died inside Fotheringhay’s Great Hall on 8 February 1587.' },
      { stage: 5, q: 'How did Elizabeth attempt to dodge European blame immediately after Mary’s execution on 8 February 1587?', options: ['Claimed Burghley and clerk William Davison sent the signed warrant without her permission', 'Declared a three-day street festival', 'Invaded Scotland the next morning', 'Blamed Francis Drake for forged seals'], a: 'Claimed Burghley and clerk William Davison sent the signed warrant without her permission', explanation: 'Jailing poor clerk Davison let Elizabeth convince Catholic kings she never wanted regicide.' },
      { stage: 5, q: 'Why did Scotland’s King James VI NOT go to war over his mother’s execution in 1587?', options: ['James VI kept peaceful neutrality', 'He hated Spain far more than his mother', 'Scottish ships were burned at Calais', 'Parliament arrested him in Edinburgh'], a: 'James VI kept peaceful neutrality', explanation: 'Protestant James VI protested politely yet guarded his peaceful English succession in 1603.' },
      { stage: 5, q: 'What was the main long-term impact of Mary’s execution at home and in Spain?', options: ['English Catholics lost any native figurehead while Philip II launched the Armada', 'Made England Catholic again', 'Sparked a northern rebellion in Norwich', 'Prevented the Spanish Armada completely'], a: 'English Catholics lost any native figurehead while Philip II launched the Armada', explanation: 'Mary willed her claim to foreign Philip II, calming home plots while triggering Spain’s 1588 fleet.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about why Mary, Queen of Scots was executed in 1587? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a biographical history of Tudor queens (2019)',
          text: 'Queen Elizabeth I always planned to execute her rival Mary Stuart from the moment Mary entered England in 1568. Jealous of Mary’s beauty and strong blood claim, Elizabeth only pretended to hesitate while Parliament happily carried out her secret wish in 1587.',
        },
        tier_l1:
          'Interpretation A says Elizabeth always wanted to kill Mary since 1568. That is untrue because Elizabeth kept Mary alive for nineteen years, refused to kill her after the Ridolfi Plot, and panicked and jailed clerk Davison in 1587.',
        tier_l2:
          'Interpretation A is partly convincing in recognising that Mary posed a massive dynastic danger as a Catholic claimant since 1568, pushing Parliament and Privy Councillors to demand her death. However, it is unconvincing about Elizabeth wanting Mary dead all along: Elizabeth stalled execution for nineteen years out of horror at regicide, blocked bills after the 1571 Ridolfi Plot, and acted only after Walsingham trapped Mary in writing in the 1586 Babington Plot.',
        tier_l4:
          '<p>Interpretation A is convincing only in recognising the severe dynastic peril Mary brought with her in May 1568 and the fierce pressure Elizabeth’s Parliament exerted for her death. Because Catholic Europe considered Henry VII’s great-granddaughter Mary a more legitimate heir than Elizabeth, captive Mary naturally magnetised the 1569 Northern Rebellion and foreign invasion schemes—convincing Privy Councillors and MPs by 1572 and 1586 that Elizabeth could never be safe while Mary lived.</p><p>However, Interpretation A is deeply unconvincing in claiming Elizabeth "always planned" Mary’s execution and merely "pretended to hesitate." Elizabeth waited nineteen long years despite furious pressure because she feared murdering an anointed queen would undermine divine monarchy everywhere and trigger French or Scottish war. After the 1571 Ridolfi Plot, Elizabeth allowed Norfolk’s execution yet firmly vetoed Parliament’s bill against Mary. Even after the 1583 Throckmorton Plot forced the 1584–85 Bond of Association—and Walsingham’s beer-barrel trap uncovered Mary’s own coded consent in the 1586 Babington Plot—Elizabeth agonised for four months before Burghley rushed the signed warrant to Fotheringhay, causing her to weep and jail clerk William Davison.</p>',
      },
      q2: {
        question: 'Explain what was important about Mary, Queen of Scots’s execution in 1587 for Elizabeth I. [8 marks]',
        tier_l1:
          'Mary’s execution in 1587 was important because she could not lead any more Catholic plots against Elizabeth, though King Philip II of Spain grew very angry and launched the Armada.',
        tier_l2:
          'Mary’s 1587 execution was important at home because ending her life destroyed native Catholic plotters’ hopes of crowning a British Catholic queen, especially as she willed her claim to foreign Philip II. Abroad, despite outrage from Rome, Scotland’s James VI stayed quiet while King Philip II used Mary’s martyrdom as final religious justification for the 1588 Armada.',
        tier_l4:
          '<p>Domestically, Mary’s execution at Fotheringhay Castle on 8 February 1587 proved hugely stabilising for Elizabeth’s security. For nineteen years, every major Catholic conspiracy—the 1569 Northern Rebellion, 1571 Ridolfi Plot, 1583 Throckmorton Plot, and 1586 Babington Plot—revolved around replacing Protestant Elizabeth with her legitimate Catholic cousin. By removing Mary, Walsingham eliminated the sole figurehead English Catholics might willingly fight to crown. Crucially, because Mary bequeathed her English claim to foreign King Philip II of Spain rather than her Protestant son James VI, native Catholic nobles saw little desire to invite foreign conquest.</p><p>Internationally, the execution carried sharp diplomatic impact that Elizabeth carefully managed. By blaming clerk William Davison for dispatching the warrant early, Elizabeth gave Catholic kings polite cover. Most critically, Mary’s Protestant son James VI chose English cash pensions and peaceful succession over war in Scotland. Conversely, Pope Sixtus V and Philip II treated Mary’s red-velvet death as Catholic martyrdom—giving Spain final crusading momentum to launch the 1588 Armada.</p>',
      },
      q3: {
        question: 'Write an account of how plots involving Mary, Queen of Scots developed between 1568 and 1587. [8 marks]',
        tier_l1:
          'Mary fled to England in 1568 and triggered plots like the 1571 Ridolfi Plot and 1583 Throckmorton Plot. Finally Walsingham caught her in beer barrels in the 1586 Babington Plot, and she was executed at Fotheringhay in 1587.',
        tier_l2:
          'Mary’s 1568 arrival immediately turned her into a Catholic rival, escalating from the 1571 Ridolfi Plot (Duke of Norfolk) to the 1583 Throckmorton Plot (French Duke of Guise and Mendoza), prompting the 1584–85 Bond of Association. When Walsingham’s beer-barrel codebreakers trapped Mary endorsing Elizabeth’s murder in the 1586 Babington Plot, trial and 1587 Fotheringhay execution followed.',
        tier_l4:
          '<p>Between 1568 and 1587, conspiracies centred on Mary, Queen of Scots escalated steadily in foreign reach until spymaster Francis Walsingham dismantled them. Fleeing Scotland in May 1568, Catholic claimant Mary was held under Midlands guard while Elizabeth refused MPs’ execution calls. Within three years, the 1571 Ridolfi Plot combined Spanish invasion plans with Norfolk’s marriage scheme, costing Norfolk his life. Tensions sharpened further in 1583 when Francis Throckmorton coordinated French Guise invasion hopes with Spanish Ambassador Mendoza, leading terrified ministers after William of Orange’s murder to enact the 1584–85 Bond of Association removing Mary’s legal shield.</p><p>The decisive trap snapped shut in 1586 at Chartley Hall. Using double agent Gilbert Gifford’s beer-barrel smuggling sting and cryptographer Thomas Phelippes, Walsingham let Anthony Babington write proposing six assassins—catching Mary’s coded approval in July. Found guilty at Fotheringhay in October 1586, Mary died on 8 February 1587, ending domestic Catholic replacement plots while cementing Spain’s Armada crusade.</p>',
      },
    },
    four_corners: {
      prompt: 'Which factor mattered MOST in bringing about Mary, Queen of Scots’s 1587 execution?',
      corners: [
        { label: 'Walsingham & Phelippes', summary: 'Beer-barrel sting & deciphered Babington letter gave undeniable legal proof.' },
        { label: '1584 Bond of Association', summary: 'Removed Mary’s legal royal protection so treason law could finally bite.' },
        { label: 'Throckmorton & Spain', summary: 'Escalating foreign invasion fears after 1583 convinced councillors Mary must die.' },
        { label: 'Mary’s Own Letters', summary: 'Agreeing in July 1586 to Babington’s six assassins sealed her own trial fate.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 12 (KT 3.4): Conflict with Spain & the Spanish Armada (1585–1588)
  // ==========================================================================
  {
    id: 'lesson_3_4',
    num: '12',
    ktNum: 3,
    prefix: 'KT 3.4',
    thematic_strand: 'War, Naval Strategy & National Identity',
    title: 'KT 3.4: Conflict with Spain & the Spanish Armada (1585–1588)',
    enquiry: 'Why did war break out with Spain—and how did England defeat Philip II’s 1588 Armada?',
    datesBadge: '1585–1588',
    topicLabel: 'Part 3 (KT3): Troubles at Home and Abroad',
    specification_anchor:
      '3.2 Foreign and domestic troubles: conflict with Spain: reasons; events; naval warfare, including tactics and technology; the defeat of the Spanish Armada.',
    learning_objective:
      'Explain why Anglo-Spanish rivalry turned into open war in 1585, trace the 1587 Cadiz raid and 1588 Armada campaign from Plymouth to Gravelines, and evaluate the tactics, technology, leadership, and weather behind English victory.',
    banner_image: '/images/aqa_elizabethan_england/l12_banner_spanish_armada.jpg',
    banner_caption:
      'Famous 16th-century English oil painting depicting English warships breaking the Spanish Armada off Gravelines beside raging fire-ships and storm winds (Public Domain).',
    bridges: ['Road to War 1585', 'Armada Plan & Cadiz', 'Crescent & Fireships', 'Gravelines & Storms', 'Reasons & Significance'],
    stages: [
      {
        stage: 1,
        date: '1568–1585',
        title: 'Reasons for Conflict: Trade, Religion & the Netherlands',
        tag: '⚔️ ROAD TO WAR 1585',
        actor: 'King Philip II, William of Orange & Robert Dudley',
        trigger: 'Privateering, Catholic plots, and England’s 1585 Treaty of Nonsuch backing Dutch rebels sparked open war.',
        desc: 'conflict with Spain • reasons • Treaty of Nonsuch 1585 • Netherlands',
        connective:
          'Convinced Catholic Philip II that conquering England was the only way to save his Spanish Netherlands empire.',
        question: 'Why did cold hostility between England and Spain turn into open war in 1585?',
        level_4:
          'Conflict with Spain grew from Hawkins and Drake’s New World raids, Protestant-Catholic rivalry, and Spain’s backing of Mary Stuart, boiling over when England signed the 1585 Treaty of Nonsuch sending Leicester’s army to aid Dutch rebels.',
        image: '/images/aqa_elizabethan_england/l12_siege_of_antwerp_1585.jpg',
        image_alt:
          'Sixteenth-century engraving of the 1585 Spanish Siege of Antwerp showing Parma’s fortified pontoon bridge spanning the River Scheldt',
        caption:
          'Spanish Duke of Parma’s 1585 capture of Protestant Antwerp; England feared an unchallenged Spain just across the North Sea would invade Kent next (Public Domain).',
        vss_photo: true,
        vss_stat: '1585 Treaty of Nonsuch • 7,000 Troops',
        vss_html:
          'Trade rivalry, <strong>religion</strong>, European <strong>politics</strong>, and Spanish victories forced Elizabeth’s 1585 <strong>Netherlands intervention</strong> under the <strong>Treaty of Nonsuch</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Long-running <strong>conflict with Spain</strong> grew from three interlocking rivalries over religion, trade, and European <strong>politics</strong>. English mariners shattered Spain’s American monopoly and raided silver fleets, while Elizabeth seized Spanish pay-gold in 1568. Devout King <strong>Philip II</strong> hated heretic England persecuting priests and backing Dutch rebels.',
          '<span class="para-ref">[1.2]</span> The final trigger lay directly across the North Sea in the <strong>Netherlands</strong>. After Spanish commander Parma captured Protestant Antwerp in 1585, England panicked that Spanish armies opposite Kent would invade next. In August 1585 Elizabeth launched open military <strong>intervention</strong>, signing the <strong>Treaty of Nonsuch</strong> to send Robert Dudley with seven thousand troops.',
        ],
      },
      {
        stage: 2,
        date: '1587–July 1588',
        title: 'Philip II’s Invasion Plan & Drake’s Cadiz Raid (1587)',
        tag: '🔥 CADIZ & TACTICS',
        actor: 'Francis Drake, Duke of Medina Sidonia & Duke of Parma',
        trigger: 'Drake burned thirty Spanish warships and priceless barrel wood at Cadiz, delaying Spain’s huge fleet a year.',
        desc: 'Cadiz 1587 • Singeing the King’s Beard • Medina Sidonia • race-built galleons',
        connective:
          'Sabotaged Spain’s food barrels and forced cautious, seasick Medina Sidonia into flawed Channel command.',
        question: 'How did Drake’s 1587 Cadiz raid and ship design aid England?',
        level_4:
          'Drake’s 1587 raid on Cadiz destroyed 30 ships and seasoned barrel staves, delaying the Armada by a year and causing food to rot—leaving seasick Medina Sidonia’s heavy Spanish galleons facing sleek English race-built warships.',
        image: '/images/aqa_elizabethan_england/l12_drake_cadiz_1587.jpg',
        image_alt:
          'Historical painting depicting English warships firing broadsides inside Spanish Cadiz harbour during Francis Drake’s 1587 surprise attack',
        caption:
          'Francis Drake’s daring April 1587 strike on Cadiz harbour ("singeing the King of Spain’s beard"), destroying ships and vital timber for water casks (Public Domain).',
        vss_photo: true,
        vss_stat: '1587 Cadiz • 130 Spanish Ships',
        vss_html:
          '<strong>Drake’s raids</strong> at <strong>Cadiz (1587)</strong> ruined barrel timber, testing Spanish <strong>leadership</strong>, <strong>warfare</strong>, and slow galleons against nimble <strong>English race-built galleons</strong>.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Outraged by Mary Stuart’s execution, Philip II ordered a massive 130-ship <strong>Spanish Armada</strong> up the Channel to embark Parma’s twenty-seven thousand Antwerp soldiers for Kent. Yet in April 1587 Francis <strong>Drake’s raids</strong> struck <strong>Cadiz</strong> harbour. Burning thirty warships "singed the King of Spain’s beard" and delayed invasion for a full year.',
          '<span class="para-ref">[2.2]</span> Worse still, Drake destroyed heaps of seasoned oak barrel timber ashore, leaving 1588 Spanish water casks green and rotten. Seasick aristocrat <strong>Medina Sidonia</strong> inherited shaky naval <strong>leadership</strong> when Spain’s top admiral died. His tall boarding Spanish galleons now faced nimble <strong>English race-built galleons</strong> built by Matthew Baker for fast <strong>naval warfare</strong>.',
        ],
      },
      {
        stage: 3,
        date: 'July–7 Aug 1588',
        title: 'Channel Crescent Formation & the Calais Fireships',
        tag: '🚢 FIRESHIPS AT CALAIS',
        actor: 'Lord Charles Howard, Drake & Spanish Crescent Fleet',
        trigger: 'Tight Spanish crescent discipline repelled Channel gunfire until midnight English fireships scattered them at Calais.',
        desc: 'Channel crescent formation • Calais fireships • Lord Howard • Dunkirk delay',
        connective:
          'Broke Spain’s unbreakable defensive shell cleanly without boarding a single ship.',
        question: 'Why were the 1588 Calais fireships the turning point against Spain?',
        level_4:
          'Sailing in an unbreakable Channel crescent formation for a week, Spanish ships reached Calais safely until English admirals sent eight blazing fireships into their crowded anchorage on 7 August 1588, forcing captains to cut anchor cables and scatter.',
        image: '/images/aqa_elizabethan_england/armada_phase2_calais_fireships.svg',
        image_alt:
          'Natural Earth cartographic battle diagram illustrating the August 1588 Calais fireships breaking the anchored Spanish Armada crescent away from Parma’s Dunkirk army',
        caption:
          'Natural Earth tactical map showing the 7 August 1588 midnight fireship strike off Calais breaking Spanish formation before Parma’s army could embark (Public Domain / Hub Cartography).',
        vss_photo: true,
        vss_stat: '29 July–7 Aug • 8 Fireships',
        vss_html:
          'Over the <strong>course</strong> of July–August, Spain’s <strong>Channel crescent</strong> held past Plymouth until eight midnight <strong>Calais fireships</strong> broke ranks.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Sighted off Cornwall on 29 July 1588 while warning beacons flared inland, Medina Sidonia arranged his fleet into an awesome <strong>Channel crescent formation</strong>. Heavy front-line ships shielded transports cleanly along the <strong>course</strong> up past Plymouth and Portland. For one exhausting week, Howard and Drake fired rapidly yet sank only two Spanish stragglers while powder ran low.',
          '<span class="para-ref">[3.2]</span> Anchoring off Calais on 6 August, disaster struck Spain: Parma’s flat barges lay trapped behind Dutch gunboats without a deep port. On midnight of <strong>7 August 1588</strong>, English commanders packed eight old ships with tar and loaded guns. Floating blazing downwind, those <strong>Calais fireships</strong> panicked Spanish captains into hacking anchor cables and scattering blindly north.',
        ],
      },
      {
        stage: 4,
        date: '8 Aug–Sept 1588',
        title: 'Battle of Gravelines, Tilbury Speech & Atlantic Storms',
        tag: '⛈️ GRAVELINES & STORMS',
        actor: 'English Squadron, Queen Elizabeth at Tilbury & North Sea Gales',
        trigger: 'English broadsides smashed scattered Spanish ships off Gravelines before fierce gales wrecked survivors round Ireland.',
        desc: 'Battle of Gravelines • Tilbury speech • naval warfare • Atlantic storms',
        connective:
          'Turned tactical English blockade into crushing strategic ruin across treacherous Scottish and Irish rocks.',
        question: 'How did Gravelines and Atlantic storms defeat Spain in 1588?',
        level_4:
          'At the Battle of Gravelines (8 August 1588), agile English ships battered isolated Spanish galleons with rapid broadsides; while Elizabeth rallied troops at Tilbury, gales forced the retreating Armada round Scotland and Ireland, sinking nearly half the fleet.',
        image: '/images/aqa_elizabethan_england/l12_gravelines_broadsides.jpg',
        image_alt:
          'Seventeenth-century naval painting showing English galleons firing close-range broadsides into tall Spanish Armada hulls at the Battle of Gravelines',
        caption:
          'Detail of English long-range race-built warships unloading rapid broadsides at close range into scattered Spanish vessels during the Battle of Gravelines, 8 August 1588 (Public Domain).',
        vss_photo: true,
        vss_stat: '8 Aug Gravelines • ~60 Ships Lost',
        vss_html:
          'While Elizabeth rallied land troops with her <strong>Tilbury speech</strong>, rapid broadsides at the <strong>Battle of Gravelines</strong> and fierce Atlantic <strong>storms</strong> shattered Spain’s fleet.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> At dawn on <strong>8 August 1588</strong>, Howard and Drake attacked scattered Spanish hulls at the <strong>Battle of Gravelines</strong>. Closing to pistol range without risking boarding, English four-wheeled cannons reloaded three times faster than Spanish two-wheeled carts. Broadsides shattered hulls and drove Spain northeast, while Elizabeth rallied troops at <strong>Tilbury</strong> declaring she held "the heart and stomach of a king".',
          '<span class="para-ref">[4.2]</span> Blocking gales forced starving Spanish crews northward round stormy Scotland and jagged western Ireland. With anchors cut at Calais and inaccurate sea charts, Atlantic storms battered leaking hulls open. Dozens of ships smashed onto Irish rocks. Only around sixty-seven battered vessels ever limped home into Spain.',
        ],
      },
      {
        stage: 5,
        date: '1588–1604',
        title: 'Why England Won & Significance of Victory',
        tag: '🏆 VICTORY & IMPACT',
        actor: 'Queen Elizabeth I, English Sailors & Protestant Europe',
        trigger: 'Technology, Spanish planning errors, fireships, and weather united to save Protestant England from conquest.',
        desc: 'defeat of the Spanish Armada • English victory • significance • 1588 thanksgiving',
        connective:
          'Made Elizabeth an immortal Protestant hero even though sea war with Spain dragged quietly on past 1603.',
        question: 'Why did England defeat the Spanish Armada, and what was the significance of 1588?',
        level_4:
          'English victory stemmed from agile race-built galleons, superior four-wheeled gun carriages, fireships at Calais, flawed Spanish rendezvous plans, and Atlantic storms—boosting English Protestant pride even though war with Spain lasted until 1604.',
        vss_img: '/images/aqa_elizabethan_england/l12_banner_spanish_armada.jpg',
        vss_stat: 'Tactics + Tech + Storms • 1588 Pride',
        vss_html:
          'Superior naval <strong>tactics and technology</strong>, Spanish errors, and gales won an <strong>English victory</strong> with lasting <strong>political</strong> and religious <strong>significance</strong>.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Causal Weigh-Up (1588)',
          title: 'Four Combined Reasons Behind the Defeat of the Spanish Armada',
          default_index: 0,
          caption: 'Tap each factor to weigh human skill against Spanish mistakes and weather.',
          steps: [
            {
              tab_label: '1. English Tactics & Ships',
              date: 'Speed & Rapid Fire',
              badge: 'Naval Innovation',
              color: '#0369a1',
              title: 'Race-Built Galleons and 4-Wheeled Gun Carriages',
              prose:
                'Lower, nimbler ships outmanoeuvred tall Spanish transports, staying just outside grappling-hook reach while compact four-wheeled guns reloaded quickly—sending eight fireships to split the crescent cleanly.',
              so_what: 'English captains controlled distance, speed, and wind advantage throughout.',
            },
            {
              tab_label: '2. Spanish Planning Flaws',
              date: 'Parma Rendezvous Error',
              badge: 'Command Breakdown',
              color: '#b45309',
              title: 'Impossible Communication and Cadiz Sabotage',
              prose:
                'Philip II required ships from Lisbon to link smoothly with unready flat-bottomed Dunkirk barges blockaded by Dutch rebels without a deep Channel port, after Drake had already wrecked barrels at Cadiz.',
              so_what: 'Even without English guns, Parma and Medina Sidonia struggled to meet.',
            },
            {
              tab_label: '3. Storms & Geography',
              date: 'He Blew With His Winds',
              badge: 'Weather Ruin',
              color: '#1e3a8a',
              title: 'Atlantic Gales and Missing Anchors',
              prose:
                'Cutting anchors at Calais doomed leaking vessels to smash against unmarked Scottish and Irish reefs once fierce late-summer Atlantic gales pinned the fleet northward.',
              so_what: 'More Spanish ships were destroyed by storms than by English cannonballs.',
            },
            {
              tab_label: '4. Significance of 1588',
              date: 'Myth vs Reality',
              badge: 'Gloriana Legend',
              color: '#047857',
              title: 'Protestant Survival Yet Ongoing 16-Year War',
              prose:
                'St Paul’s victory parades and Armada medals turned Elizabeth into God’s chosen Protestant champion while proving England’s maritime strength—yet Philip rebuilt ships and war dragged expensively on until 1604.',
              so_what: 'Armada victory saved England’s independence without knocking Spain out.',
            },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> English triumph in 1588 united superior <strong>tactics and technology</strong> with Spanish errors and fierce weather. Baker’s fast warships, compact four-wheeled guns, Cadiz sabotage, and Calais fireships broke Spain’s crescent before Gravelines broadsides crippled hulls. Meanwhile, Philip II’s rigid Dunkirk plan lacked a safe port before northern storms wrecked half his Armada.',
          '<span class="para-ref">[5.2]</span> The <strong>significance</strong> of the <strong>defeat of the Spanish Armada</strong> carried immense <strong>political</strong> and religious weight. Elizabeth rode to St Paul’s giving thanks that "God blew with His winds". Victory cemented Protestant national pride and boosted overseas sea confidence. Yet Philip rebuilt ships, keeping costly English warfare alive until 1604.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'King Philip II’s Secret Instructions to Medina Sidonia (1 April 1588)',
        type: 'text',
        quote:
          'You shall sail directly along the English Channel without turning aside to fight unless provoked, until you anchor safely off Cape Margate or Dunkirk and escort my nephew the Duke of Parma’s army across to Kent.',
        provenance:
          'Adapted from King Philip II’s royal battle orders issued to the Duke of Medina Sidonia, April 1588.',
        question_badge: 'Spanish Strategy',
        question: 'How does Source A reveal a major weakness inside Spain’s 1588 Armada plan?',
        model_answer:
          'Source A proves Medina Sidonia was strictly forbidden to capture an English Channel port like Plymouth first and tied rigidly to meeting Parma’s blockaded Dunkirk army, leaving Spain nowhere safe to shelter once scattered.',
        context:
          'Medina Sidonia warned Philip honestly beforehand that his ships lacked deep-water rendezvous harbours and good provisions.',
        discussion_prompt:
          'Why do historians blame Philip II’s micro-management from El Escorial more than Admiral Medina Sidonia himself?',
      },
      {
        letter: 'B',
        title: 'Queen Elizabeth I Reviewing Land Troops at Tilbury Camp (August 1588)',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l12_elizabeth_tilbury_speech.jpg',
        image_alt:
          'Historic painting showing Queen Elizabeth I in gleaming steel breastplate mounted on a white horse addressing armed troops at Tilbury camp beside River Thames flags',
        caption:
          'Painting depicting Queen Elizabeth I reviewing English soldiers at Tilbury in Essex, August 1588, where she delivered her immortal defiance speech (Public Domain).',
        provenance: '19th-century historical artwork capturing Elizabeth’s documented 9 August 1588 visit to Tilbury Fort.',
        question_badge: 'Royal Propaganda',
        question: 'Why was Elizabeth’s visit to Tilbury (Source B) vital for English morale even though Gravelines had already occurred?',
        model_answer:
          'Although storms were already driving Spain north, news travelled slowly and England still feared Parma landing from Dunkirk, so Elizabeth’s visible courage in steel breastplate united nobles, Protestants, and hesitant Catholics behind her crown.',
        context:
          'Standing at Tilbury, Elizabeth declared: "I know I have the body of a weak and feeble woman; but I have the heart and stomach of a king."',
        discussion_prompt:
          'Why did Elizabeth later keep an edited painting of Tilbury and her Armada Portrait on proud public display?',
      },
      {
        letter: 'C',
        title: 'Eyewitness Account from the Spanish Flagship Off Gravelines & Scotland (August 1588)',
        type: 'text',
        quote:
          'Our biscuit is turned to dust and worms, our water casks stink black since Cadiz, and English shot hammers our hulls faster than two guns to our one; now fierce northern gales drive half-sinking ships onto cruel Irish stones.',
        provenance:
          'Adapted from Medina Sidonia’s logs and Spanish Armada survivors’ accounts recorded by Captain Francisco de Cuéllar, autumn 1588.',
        question_badge: 'Defeated Eyewitness',
        question: 'How does Source C help historians weigh the different causes of Spain’s defeat?',
        model_answer:
          'Source C weaves together Cadiz-damaged rotting supplies, faster English broadside reloading at Gravelines, and brutal northern Atlantic storms—confirming English skill and weather worked together to destroy the Armada.',
        context:
          'Shipwrecked Captain Francisco de Cuéllar survived seven months hiding across western Ireland before reaching Spain via Scotland.',
        discussion_prompt:
          'Why is a survivor’s view from the losing Spanish side essential when testing proud English victory legends?',
      },
      {
        letter: 'D',
        title: 'John Pine Engraving Showing the Armada’s Tight Crescent Formation',
        type: 'image',
        image: '/images/aqa_elizabethan_england/l12_pine_armada_crescent.jpg',
        image_alt:
          'Eighteenth-century tapestry engraving by John Pine mapping the English fleet pursuing the tight curved crescent formation of Spanish Armada galleons up the Channel',
        caption:
          'John Pine’s 1739 engraving preserving the destroyed 1590s House of Lords Armada Tapestries, illustrating Spain’s formidable Channel crescent before Calais (Public Domain).',
        provenance: 'Engraving by John Pine (1739) from Hendrick Vroom’s 1590s Elizabethan tapestry designs.',
        question_badge: 'Tactical Map Evidence',
        question: 'How does Source D contradict myths that English ships crushed the Armada easily in the Channel?',
        model_answer:
          'Source D clearly illustrates how tight and disciplined the Spanish defensive crescent remained along the southern coast, explaining why English fleets failed to break or sink the formation until deploying Calais fireships.',
        context:
          'Lord Admiral Howard originally commissioned these huge woven tapestries after 1588 to commemorate English captains.',
        discussion_prompt:
          'Why does Source D prove the Calais fireship strike was so essential on 7 August?',
      },
      {
        letter: 'E',
        title: 'Lord Admiral Charles Howard Writes Urgently from the English Fleet (7 August 1588)',
        type: 'text',
        quote:
          'We have chased them past Dover in good order, yet powder and great shot grow miserably scant aboard half our fleet; send immediate supply boats, for tonight we must try desperate fire upon their anchorage at Calais.',
        provenance:
          'Adapted from Lord Admiral Howard of Effingham’s urgent dispatches to Sir Francis Walsingham, early August 1588.',
        question_badge: 'Command Pressure',
        question: 'What surprising English weakness is revealed in Source E despite national celebrations afterwards?',
        model_answer:
          'Source E exposes how dangerously close England’s fleet came to running out of gunpowder and cannonballs before Calais—forcing Howard and Drake into their risky midnight fireship gamble out of desperation as much as brilliance.',
        context:
          'Many hungry English sailors actually died of typhus and food poisoning aboard port ships weeks after the victory parades.',
        discussion_prompt:
          'How do frontline dispatches like Source E overturn simple textbook claims that Elizabeth’s victory was inevitable?',
      },
    ],
    vocab: [
      { term: 'Treaty of Nonsuch', definition: 'August 1585 pact committing England to send 7,000 soldiers under Robert Dudley to defend Dutch Protestants against Spain.' },
      { term: 'Cadiz raid', definition: 'Francis Drake’s April 1587 surprise attack ("singeing the King’s beard") burning 30 ships and barrel timber.' },
      { term: 'Medina Sidonia', definition: 'Cautious, seasick Spanish Duke chosen by Philip II to lead the 130-ship 1588 Armada toward Dunkirk.' },
      { term: 'Channel crescent', definition: 'Tight defensive half-moon fleet formation keeping heavy Spanish warships guarding slow troop transports.' },
      { term: 'Calais fireships', definition: 'Eight blazing unmanned English hulks floated into Spain’s anchorage on 7 August 1588, forcing captains to cut anchors.' },
      { term: 'Battle of Gravelines', definition: 'Decisive 8 August 1588 sea battle where faster English four-wheeled guns hammered scattered Spanish ships.' },
      { term: 'Tilbury speech', definition: 'Queen Elizabeth’s stirring August 1588 address rallying English land soldiers against threatened Spanish invasion.' },
      { term: 'Lord Charles Howard', definition: 'Calm, effective Lord High Admiral commanding England’s 1588 Armada fleet alongside Francis Drake.' },
    ],
    vocab_cloze_text:
      'Triggered by the 1585 [Treaty of Nonsuch], conflict saw Drake’s 1587 [Cadiz raid] delay Duke [Medina Sidonia]. Commanded by [Lord Charles Howard], England faced Spain’s tight [Channel crescent] until midnight [Calais fireships] opened the [Battle of Gravelines]—crowned by Elizabeth’s famous [Tilbury speech].',
    quiz: [
      { stage: 1, q: 'Which August 1585 English treaty led King Philip II to regard England as openly at war with Spain?', options: ['Treaty of Nonsuch (backing Dutch Protestant rebels with troops)', 'Act of Uniformity', 'Bond of Association', '1601 Poor Law'], a: 'Treaty of Nonsuch (backing Dutch Protestant rebels with troops)', explanation: 'Sending Leicester with 7,000 English soldiers directly challenged Spanish rule in the Netherlands.' },
      { stage: 1, q: 'Who was the Spanish commander whose 1585 capture of Antwerp alarmed Elizabeth into intervening?', options: ['Duke of Parma', 'Duke of Norfolk', 'Earl of Leicester', 'Admiral Hawkins'], a: 'Duke of Parma', explanation: 'If Parma crushed Dutch Protestants, Spanish troops could easily cross from Antwerp toward Kent.' },
      { stage: 1, q: 'Which long-running maritime actions angered King Philip II before 1585?', options: ['English mariners shattered Spain’s monopoly and raided silver fleets', 'Building Hardwick Hall', 'The 1566 Vestments Controversy', 'Founding Oxford colleges'], a: 'English mariners shattered Spain’s monopoly and raided silver fleets', explanation: 'Treasure raids plus seizing Spanish gold convinced Philip England could not be appeased.' },
      { stage: 1, q: 'Why did King Philip II resent Elizabeth’s religious policies inside England?', options: ['England persecuted priests while backing Dutch rebels', 'Suspension of Archbishop Grindal', 'Opening of the Globe Theatre', 'Norwich Census of the Poor'], a: 'England persecuted priests while backing Dutch rebels', explanation: 'Catholic Philip II saw Elizabeth threatening Catholicism at home and in Flanders.' },
      { stage: 2, q: 'What did Francis Drake destroy during his April 1587 raid on Cadiz ("singeing the King’s beard")?', options: ['Thirty Spanish ships and heaps of seasoned barrel timber', 'Parma’s army inside Antwerp', 'Medina Sidonia’s Palace in Madrid', 'Twenty English galleons'], a: 'Thirty Spanish ships and heaps of seasoned barrel timber', explanation: 'Burning seasoned oak barrel staves crippled Spanish water and food storage in 1588.' },
      { stage: 2, q: 'Why did Spanish food and drinking water go rotten so rapidly aboard the 1588 Armada?', options: ['Destroyed seasoned barrel timber left water casks green and rotten', 'Drake poisoned Calais harbour', 'Spanish sailors threw wine overboard', 'Atlantic ice froze every cask'], a: 'Destroyed seasoned barrel timber left water casks green and rotten', explanation: 'Green barrel wood leaked and spoiled provisions weeks into the voyage.' },
      { stage: 2, q: 'How did Spanish warship tactics differ sharply from English tactics in 1588?', options: ['Tall boarding Spanish galleons faced nimble English race-built galleons', 'Spain used submarines', 'England tried boarding tall Spanish decks with pikes', 'Neither fleet carried artillery'], a: 'Tall boarding Spanish galleons faced nimble English race-built galleons', explanation: 'Speedy English race-built galleons stayed upwind outside Spanish boarding reach.' },
      { stage: 2, q: 'Why did Matthew Baker design low, swift English race-built galleons?', options: ['For fast naval warfare against tall boarding galleons', 'They fired steam shells', 'Spanish cannons used wooden balls', 'English crews had ten times more sailors'], a: 'For fast naval warfare against tall boarding galleons', explanation: 'Nimble hulls and faster broadsides outmatched cumbersome Spanish transports.' },
      { stage: 3, q: 'Why did the Spanish Channel crescent prove tough to break between Plymouth and Portland?', options: ['Heavy front-line ships shielded transports along the course', 'English beacons failed to warn Plymouth', 'Queen Elizabeth forbade Howard to fire guns', 'Only ten English ships existed'], a: 'Heavy front-line ships shielded transports along the course', explanation: 'Sticking tightly together protected lagging Spanish vessels until Calais.' },
      { stage: 3, q: 'Which English commander fired alongside Drake from Plymouth past Portland before Calais?', options: ['Lord Howard', 'Earl of Essex', 'Sir Christopher Hatton', 'Archbishop Whitgift'], a: 'Lord Howard', explanation: 'Howard united English captains into disciplined Channel squadrons.' },
      { stage: 3, q: 'What prevented Parma’s soldiers from boarding the Armada off Calais on 6 August?', options: ['Flat barges lay trapped behind Dutch gunboats without a deep port', 'Parma marched south to Paris instead', 'Elizabeth arrested Parma in Kent', 'The barges caught fire at Lisbon'], a: 'Flat barges lay trapped behind Dutch gunboats without a deep port', explanation: 'Philip II’s rigid plan broke down on impossible North Sea tidal geography.' },
      { stage: 3, q: 'What decisive stroke broke the Spanish crescent at midnight on 7 August 1588?', options: ['Eight blazing English fireships floated downwind into crowded Calais anchorage', 'A secret Dutch spy cut every Spanish sail', 'Queen Elizabeth led cavalry onto Dover beach', 'A volcano erupted near Dunkirk'], a: 'Eight blazing English fireships floated downwind into crowded Calais anchorage', explanation: 'Fearing Antwerp-style floating bombs, Spanish captains chopped cables and scattered north.' },
      { stage: 4, q: 'On which exact date did England’s fleet shatter Spain’s scattered ships at the Battle of Gravelines?', options: ['8 August 1588', '7 July 1587', '30 November 1601', '8 February 1587'], a: '8 August 1588', explanation: 'At dawn on 8 August, fast English squadrons battered isolated Spanish galleons for nine hours.' },
      { stage: 4, q: 'Where did Queen Elizabeth I review English land soldiers declaring she had "the heart and stomach of a king"?', options: ['Tilbury Camp (Essex)', 'Hardwick Hall', 'Kenilworth Castle', 'York Guildhall'], a: 'Tilbury Camp (Essex)', explanation: 'Elizabeth’s 9 August 1588 speech became an immortal rallying cry against invasion.' },
      { stage: 4, q: 'Why could the beaten Armada not turn south back down the Channel after Gravelines?', options: ['Blocking gales forced crews northward round Scotland and Ireland', 'London Bridge barred the sea', 'Medina Sidonia planned to conquer Norway', 'Scottish rebels invited them to Edinburgh'], a: 'Blocking gales forced crews northward round Scotland and Ireland', explanation: 'Wind direction trapped Spanish hulls on a brutal journey round Scotland and Ireland.' },
      { stage: 4, q: 'Why did so many surviving Spanish ships smash onto Irish rocks during retreat?', options: ['Anchors cut at Calais and inaccurate charts left hulls battering storms', 'English cannons fired from Donegal hills', 'Spanish sailors mutinied in Cork', 'Icebergs filled the North Sea'], a: 'Anchors cut at Calais and inaccurate charts left hulls battering storms', explanation: 'Lost anchors and fierce autumn Atlantic gales wrecked dozens more vessels than English guns.' },
      { stage: 5, q: 'Roughly how many of Spain’s 130 Armada vessels failed to make it home safely?', options: ['Around half (roughly 60–65 ships lost)', 'All 130 sank at Plymouth', 'Only 2 ships sank', 'Zero ships were lost'], a: 'Around half (roughly 60–65 ships lost)', explanation: 'At least half the fleet perished along with 15,000–20,000 Spanish sailors and soldiers.' },
      { stage: 5, q: 'What did Queen Elizabeth proclaim at St Paul’s after the Armada victory?', options: ['That God blew with His winds', 'That Drake discovered Nova Albion', 'That Elizabeth defeated Parliament', 'That Spain surrendered Lisbon'], a: 'That God blew with His winds', explanation: 'Protestants saw divine protection over England inside the 1588 gales.' },
      { stage: 5, q: 'Did the 1588 Armada victory immediately end the Anglo-Spanish war?', options: ['No—costly warfare remained alive until 1604', 'Yes—Philip II abdicated in September 1588', 'Yes—Spain handed Peru to England', 'No—Spain conquered Kent in 1589'], a: 'No—costly warfare remained alive until 1604', explanation: 'Spain rebuilt faster treasure fleets, straining late Elizabethan taxes through the 1590s.' },
      { stage: 5, q: 'Which balanced verdict best explains England’s 1588 victory?', options: ['Superior tactics, fast warships, Calais fireships, Spanish errors, and storms combined', 'Storms alone sank every ship before Howard sailed', 'Spain ran out of bullets on Day 1 at Lisbon', 'Land militia won a pitched battle at Kent'], a: 'Superior tactics, fast warships, Calais fireships, Spanish errors, and storms combined', explanation: 'Human technology and tactics worked alongside Spanish strategic errors and fatal storms.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about why the Spanish Armada was defeated in 1588? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a European naval history essay (2017)',
          text: 'The English navy had very little to do with defeating Spain’s 1588 Armada. England’s captains ran out of gunpowder without sinking Spain’s crescent fleet, and only violent Atlantic gales off Scotland and Ireland rescued Queen Elizabeth from inevitable Spanish conquest.',
        },
        tier_l1:
          'Interpretation A says English ships did nothing and storms beat the Armada. That is wrong because Drake raided Cadiz in 1587, English fireships scattered Spain at Calais, and English cannons battered them at Gravelines.',
        tier_l2:
          'Interpretation A is partly convincing about Atlantic storms destroying dozens of ships round Scotland and Ireland, and English shortages of gunpowder off Calais. However, it seriously understates English naval brilliance: Drake’s 1587 Cadiz raid ruined Spanish water barrels, nimble race-built galleons and Calais fireships broke the crescent before rapid four-wheeled English guns crippled Spanish hulls at Gravelines.',
        tier_l4:
          '<p>Interpretation A is convincing in pointing out genuine limits to English gunfire in the Channel and the devastating toll exacted by North Sea weather. Because Spanish captains maintained an unbroken seven-mile Channel crescent for a whole week—losing just two stragglers while Howard and Drake ran desperately short of gunpowder—storms round Scotland and Ireland undeniably sank far more Spanish ships than English artillery alone.</p><p>However, Interpretation A goes completely too far in claiming the English navy had "very little to do" with victory. First, Francis Drake’s April 1587 raid on Cadiz burned thirty vessels and seasoned barrel timber, forcing Spain to sail with green leaky casks and rotted rations. Second, it was Howard and Drake’s midnight 7 August Calais fireship attack that panicked captains into chopping priceless anchors, scattering the crescent before Parma’s blockaded Dunkirk barges could embark. Third, at the 8 August Battle of Gravelines, fast Matthew Baker race-built galleons using rapid four-wheeled cannon carriages hammered damaged Spanish hulls northward into lethal autumn storms with no anchors left to survive.</p>',
      },
      q2: {
        question: 'Explain what was important about naval tactics and technology in the defeat of the Spanish Armada (1588). [8 marks]',
        tier_l1:
          'English tactics and technology were important because race-built galleons were faster than Spanish ships, their four-wheeled guns reloaded quicker at Gravelines, and fireships scared Spain out of Calais.',
        tier_l2:
          'Superior English technology—Matthew Baker’s swift race-built galleons and compact four-wheeled gun carriages—let Howard and Drake dodge Spanish boarding while firing rapid broadsides at Gravelines. Tactically, sending eight blazing fireships at Calais broke Spain’s tight Channel crescent and forced captains to cut anchors before storm retreat.',
        tier_l4:
          '<p>English naval technology proved decisive because it matched England’s defensive strategy while neutering Spain’s strengths. Redesigned by master shipwright Matthew Baker, sleek race-built galleons rode lower in the water with longer keels than Spain’s towering Mediterranean troop carriers. That agility let Lord Admiral Howard and Francis Drake stay comfortably upwind outside Spanish grappling reach throughout the Channel pursuit. Inside gun decks, compact four-wheeled naval carriages recoiled cleanly for fast reloading—allowing English crews at the 8 August Battle of Gravelines to shatter Spanish steering and hulls with vastly higher broadside fire rates.</p><p>Equally important were daring tactical decisions turning stalemate into collapse. Seeing Channel gunfire fail to crack Spain’s tight seven-mile crescent, Howard and Drake launched eight tar-packed fireships into crowded Calais anchorage on 7 August. Rather than risking explosions, Spanish captains chopped their vital anchors—delivering bruised, anchorless hulls into Gravelines’ broadsides and fatal Scottish storms.</p>',
      },
      q3: {
        question: 'Write an account of the causes and events of the Spanish Armada campaign (1585–1588). [8 marks]',
        tier_l1:
          'War broke out after the 1585 Treaty of Nonsuch. Drake raided Cadiz in 1587, then in 1588 Spain sailed up the Channel in a crescent until Calais fireships, the Battle of Gravelines, and storms destroyed half the fleet.',
        tier_l2:
          'Anglo-Spanish tension over privateering, religion, and the 1585 Treaty of Nonsuch backing Dutch rebels escalated after Mary Stuart’s 1587 execution and Drake’s 1587 Cadiz raid. In July–August 1588, Medina Sidonia’s Channel crescent reached Calais before eight English fireships, Gravelines broadsides, and Atlantic storms wrecked roughly sixty ships.',
        tier_l4:
          '<p>Long-building rivalry over Drake’s piracy, Catholic plotting, and Protestant survival erupted into open war when Elizabeth signed the August 1585 Treaty of Nonsuch sending Leicester’s soldiers to defend Dutch rebels against Philip II. Enraged further by Mary, Queen of Scots’s 1587 execution, Philip assembled 130 warships to ferry Parma’s Antwerp army across from Flanders—despite Francis Drake disrupting barrel supplies at Cadiz in April 1587.</p><p>Entering the Channel in late July 1588, Medina Sidonia’s tight seven-mile crescent withstood a week of Plymouth running gunfire until anchoring off Calais on 6 August, where Dutch blockades stranded Parma’s barges. At midnight on 7 August, Howard and Drake floated eight blazing fireships into Spain’s anchorage, forcing terrified captains to slash anchor cables. Next morning’s rapid English broadsides at Gravelines crippled fleeing vessels northward into fierce Scottish and Irish gales, destroying roughly half the Armada while sealing Elizabeth’s Protestant prestige.</p>',
      },
    },
    four_corners: {
      prompt: 'Which single cause explains MOST of England’s 1588 victory over the Spanish Armada?',
      corners: [
        { label: 'Calais Fireships', summary: 'Broke Spain’s unbreakable crescent & robbed ships of essential survival anchors.' },
        { label: 'English Ships & Guns', summary: 'Race-built galleons & 4-wheeled carriages outmanoeuvred & outshot Gravelines.' },
        { label: 'Philip’s Bad Plan', summary: 'No deep port, Cadiz barrel damage & impossible Dunkirk rendezvous with Parma.' },
        { label: 'North Sea Storms', summary: 'Atlantic gales smashed leaking anchorless galleons onto Scottish & Irish rocks.' },
      ],
    },
  },
];

module.exports = { KT3_LESSONS };
