/**
 * Part 3 (KT3) Lesson Data (Lessons 9–12)
 * AQA GCSE (9–1) History Paper 2 Section B (8145/2B/A):
 * Norman England, c1066–c1100 — The Norman Church and monasticism
 */

const KT3_LESSONS = [
  // ==========================================================================
  // LESSON 9 (KT 3.1): Anglo-Saxon Church & Archbishop Lanfranc's Reforms
  // ==========================================================================
  {
    id: 'lesson_3_1',
    num: '09',
    ktNum: 3,
    prefix: 'KT 3.1',
    thematic_strand: 'Church, Papacy & Monasticism',
    title: 'KT 3.1: The Anglo-Saxon Church & Archbishop Lanfranc’s Reforms',
    enquiry: 'Why and how did Archbishop Lanfranc reform and Normanise the English Church after 1070?',
    datesBadge: '1066–1089',
    topicLabel: 'Part 3 (KT3): The Norman Church and monasticism',
    specification_anchor:
      '3.1 The Anglo-Saxon Church before 1066, Archbishop Stigand, and Normanisation of bishops and clergy; Archbishop Lanfranc’s Church reforms: councils and synods, Church courts, clerical celibacy, simony, pluralism, and nepotism.',
    learning_objective:
      'Examine the condition of the Anglo-Saxon Church before 1066, the replacement of Stigand and native bishops, and Archbishop Lanfranc’s moral and structural Church reforms.',
    banner_image: '/images/aqa_norman_england/l09_canterbury_cathedral.jpg',
    banner_caption:
      'Canterbury Cathedral in Kent, mother church of England rebuilt entirely in Norman stone under Archbishop Lanfranc after a devastating 1067 fire (CC BY-SA 4.0).',
    bridges: ['Saxon Church', 'Stigand Fall', 'Lanfranc Reforms', 'Synods & Courts', '1072 Primacy'],
    stages: [
      {
        stage: 1,
        date: 'Before 1066',
        title: 'The Late Anglo-Saxon Church & Norman Criticism',
        tag: '⛪ SAXON HERITAGE',
        actor: 'Anglo-Saxon Bishops, Parish Priests & Pope Alexander II',
        trigger: 'England’s pre-1066 Church blended sincere village piety with abuses that disgusted European reformers.',
        desc: 'Anglo-Saxon Church before 1066 • Stigand • pluralism • simony • married priests',
        connective:
          'Turned reform against simony, pluralism, nepotism, and married village priests into William’s promised 1066 mission.',
        question: 'What strengths and weaknesses marked the Anglo-Saxon Church before 1066?',
        level_4:
          'The Anglo-Saxon Church before 1066 produced rich vernacular art, parish devotion, and saints like Wulfstan, yet drew papal criticism because village priests married and Archbishop Stigand practised pluralism and simony.',
        image: '/images/aqa_norman_england/l09_earls_barton_saxon.jpg',
        image_alt: 'Tall eleventh-century Anglo-Saxon stone tower of All Saints Church, Earls Barton with vertical pilaster strips',
        caption:
          'Anglo-Saxon stone church tower at Earls Barton, Northamptonshire, showcasing native English craftsmanship before 1066 (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: 'Vibrant Parish Faith • Reform Critics',
        vss_html:
          'The <strong>Anglo-Saxon Church before 1066</strong> combined genuine local piety with clerical abuses that angered Rome and fuelled Norman reform.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Historians view the <strong>Anglo-Saxon Church before 1066</strong> with nuance. Far from dead, England boasted thriving stone parish churches, glorious illuminated Gospels, and devout native bishops like Wulfstan of Worcester. Ordinary English people attended Mass, baptised babies, and honoured local saints faithfully in their own language.',
          '<span class="para-ref">[1.2]</span> Yet continental Church reformers in Rome looked at England with alarm. Many rural English priests lived openly with wives and passed parish jobs to sons. Worse still, leading bishops ignored papal rules against <strong>simony</strong> (buying church offices), <strong>pluralism</strong> (holding multiple posts for cash), and <strong>nepotism</strong>. Reform became William’s promised mission in 1066.',
        ],
      },
      {
        stage: 2,
        date: '1070',
        title: 'Fall of Archbishop Stigand & Normanisation of Bishops',
        tag: '👑 CLERICAL TAKEOVER',
        actor: 'Archbishop Stigand, Papal Legates & William I',
        trigger: 'Once revolts ended in 1070, William brought papal legates to depose Stigand and replace Saxon bishops with Normans.',
        desc: 'Archbishop Stigand • Normanisation • bishops • clergy • 1070',
        connective:
          'Turned English bishoprics into loyal Norman strongholds enforcing both Church discipline and royal feudal power.',
        question: 'Why and how did William carry out the Normanisation of English bishops in 1070?',
        level_4:
          'In 1070 papal legates deposed corrupt Archbishop Stigand for pluralism and simony; William appointed Italian-Norman scholar Lanfranc to Canterbury and drove rapid Normanisation until almost all English bishops and senior clergy were Norman.',
        image: '/images/aqa_norman_england/ki_archbishop_stigand.jpg',
        image_alt: 'Bayeux Tapestry Scene 31 detail showing Archbishop Stigand holding a maniple beneath Latin caption STIGANT ARCHIEPISCOPUS',
        caption:
          'Bayeux Tapestry Scene 31: Archbishop Stigand beside King Harold’s throne—soon deposed by papal legates in 1070 for pluralism and uncanonical appointment (Public Domain).',
        vss_photo: true,
        vss_stat: '1070 Council • Only 1 Saxon Bishop Left by 1080',
        vss_html:
          'Deposing <strong>Archbishop Stigand</strong> in 1070 launched rapid <strong>Normanisation</strong> of <strong>bishops</strong> and senior <strong>clergy</strong> under royal patronage.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> For four cautious years after Hastings, King William allowed native bishops to keep their cathedrals. He even employed controversial <strong>Archbishop Stigand</strong>, who held Canterbury and rich Winchester simultaneously through <strong>pluralism</strong> while accepting his pallium from an unrecognised anti-pope. However, once northern rebels fell in 1070, William moved swiftly.',
          '<span class="para-ref">[2.2]</span> Inviting papal legates from Rome to Winchester in Easter 1070, William deposed Stigand and several English bishops. Rapid <strong>Normanisation</strong> transformed England’s Church leadership under incoming <strong>Archbishop Lanfranc</strong>. Whenever native <strong>bishops</strong> or senior <strong>clergy</strong> died or rebelled, Norman monks replaced them—until Wulfstan of Worcester stood as the sole English bishop by 1080.',
        ],
      },
      {
        stage: 3,
        date: '1070–1089',
        title: 'Archbishop Lanfranc’s Moral & Administrative Reforms',
        tag: '📜 LANFRANC’S REFORMS',
        actor: 'Archbishop Lanfranc of Canterbury',
        trigger: 'Appointed from Caen in 1070, Italian lawyer-monk Lanfranc rooted out clerical marriage, bribery, and corruption.',
        desc: 'Archbishop Lanfranc • Church reforms • clerical celibacy • simony • pluralism • nepotism',
        connective:
          'Aligned England cleanly with European Church standards while cementing loyal discipline across every parish.',
        question: 'What abuses did Archbishop Lanfranc attack through his Church reforms?',
        level_4:
          'Appointed in 1070, Archbishop Lanfranc led sweeping Church reforms banning simony, pluralism, and nepotism, enforcing strict clerical celibacy so priests could not marry, and reorganising Church courts and councils.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Lanfranc’s 1070–89 Church Blueprint',
          title: 'Four Pillars of Archbishop Lanfranc’s English Church Reforms',
          default_index: 0,
          caption: 'Tap through Lanfranc’s moral and structural overhaul of the English Church.',
          steps: [
            {
              tab_label: '1. Clean Offices',
              date: 'Simony & Pluralism',
              badge: 'Anti-Corruption',
              color: '#6d28d9',
              title: 'Banning Simony, Pluralism & Nepotism',
              prose:
                'Lanfranc forbade buying Church posts (simony), holding multiple dioceses at once (pluralism), or handing church wealth to family relatives (nepotism), demanding educated, moral bishops instead.',
              so_what: 'Lifted clerical standards and restored Pope Alexander II’s respect.',
            },
            {
              tab_label: '2. Clerical Celibacy',
              date: '1076 Compromise',
              badge: 'Parish Discipline',
              color: '#b45309',
              title: 'Enforcing Clerical Celibacy',
              prose:
                'Determined to stop priests bequeathing church land to children, Lanfranc banned all new priest marriages—though allowing older married village priests to keep existing wives at the 1076 Council of Winchester.',
              so_what: 'Balanced European reform ideals against practical village stability.',
            },
            {
              tab_label: '3. Synods & Church Courts',
              date: '1072–1076',
              badge: 'Independent Law',
              color: '#0369a1',
              title: 'Regular Synods & Separate Church Courts',
              prose:
                'Instead of bishops judging cases inside ordinary shire courts, Lanfranc created dedicated Church courts using Canon Law for moral crimes and clergy trials, guided by regular national councils and synods.',
              so_what: 'Separated spiritual justice from secular sheriffs while planting future crown clashes.',
            },
          ],
        },
        vss_stat: 'Anti-Simony • Celibacy • Canon Law',
        vss_html:
          '<strong>Archbishop Lanfranc’s Church reforms</strong> banned <strong>simony</strong>, <strong>pluralism</strong>, and <strong>nepotism</strong> while imposing <strong>clerical celibacy</strong>.',
        svgConfig: {
          type: 'flow',
          kicker: 'ARCHBISHOP LANFRANC’S REFORM PROGRAMME',
          steps: [
            { label: 'Purge Abuses', sub1: 'Ban simony & pluralism', sub2: 'End nepotism' },
            { label: 'Clerical Celibacy', sub1: 'No new married priests', sub2: '1076 Winchester rule' },
            { label: 'Church Structure', sub1: 'Synods & Church courts', sub2: 'Canterbury primacy' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[3.1]</span> To lead renewal, William summoned brilliant Italian scholar <strong>Archbishop Lanfranc</strong> from Caen’s abbey in 1070. Famous across Europe for sharp legal logic, Lanfranc launched sweeping <strong>Church reforms</strong>. He banned simony, pluralism, and nepotism outright, insisting bishops live cleanly inside their dioceses rather than treating cathedrals like family cash chests.',
          '<span class="para-ref">[3.2]</span> Just as boldly, Lanfranc championed strict <strong>clerical celibacy</strong> so priests devoted all care to God instead of raising heirs on parish land. Knowing hundreds of English village priests were already married, he struck a wise compromise in 1076. Existing rural married priests kept their wives for life, yet no future priest or cathedral canon could wed.',
        ],
      },
      {
        stage: 4,
        date: '1072–1076',
        title: 'Councils, Synods & Separate Church Courts',
        tag: '🏛️ SYNODS & COURTS',
        actor: 'Lanfranc, Bishops & Archdeacons',
        trigger: 'Lanfranc called regular councils and synods and split clergy trials out of local shire courts.',
        desc: 'councils and synods • Church courts • Canon Law • archdeacons',
        connective:
          'Gave England’s Church uniform discipline and independent law courts supervised from Canterbury.',
        question: 'Why were councils, synods, and separate Church courts important reforms?',
        level_4:
          'Regular national councils and synods enforced uniform reform rules across England, while separate Church courts removed clergy and moral offences (adultery, blasphemy, wills) from secular shire courts into Canon Law.',
        image: '/images/aqa_norman_england/l09_bayeux_odo_blessing.jpg',
        image_alt: 'Bayeux Tapestry Scene 43 showing tonsured Bishop Odo blessing Duke William’s table at Pevensey',
        caption:
          'Bayeux Tapestry Scene 43: Tonsured Bishop Odo blessing Duke William’s feast—highlighting how Norman prelates fused Church leadership with royal governance (Public Domain).',
        vss_photo: true,
        vss_stat: 'Separate Canon Law • National Synods',
        vss_html:
          'Lanfranc governed via national <strong>councils and synods</strong> and separated spiritual trials into dedicated <strong>Church courts</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Before 1066, English bishops seldom met together and sat beside earls inside ordinary shire courts. Lanfranc changed Church governance permanently by holding frequent national <strong>councils and synods</strong>. These assemblies of bishops and abbots issued binding rules on liturgy, clergy conduct, and fasting across every English diocese.',
          '<span class="para-ref">[4.2]</span> Equally historic, William’s 1072–76 decree removed spiritual cases from sheriffs into separate <strong>Church courts</strong> ruled by Roman Canon Law. Priests accused of crimes answered now to bishops and new archdeacons rather than local hundred courts, alongside layfolk charged with adultery, perjury, heresy, or disputed wills. This boosted Church independence while planting future crown disputes.',
        ],
      },
      {
        stage: 5,
        date: '1072–1089',
        title: 'Urban Sees & Canterbury Primacy Over York (1072)',
        tag: '📜 ACCORD OF WINCHESTER',
        actor: 'Lanfranc, Archbishop Thomas of York & William I',
        trigger: 'Lanfranc moved bishops out of sleepy villages into bustling towns and made York bow to Canterbury.',
        desc: 'Accord of Winchester • 1072 • urban sees • Canterbury primacy • Lanfranc',
        connective:
          'Centralised English Church authority in Canterbury while partnering smoothly with King William I until 1087.',
        question: 'How did moving bishoprics and the 1072 Accord strengthen Canterbury?',
        level_4:
          'Lanfranc moved rural bishoprics into fortified towns like Lincoln, Norwich, and Salisbury to tighten supervision, and won the 1072 Accord of Winchester forcing Archbishop Thomas of York to swear obedience to Canterbury.',
        image: '/images/aqa_norman_england/ki_archbishop_lanfranc.jpg',
        image_alt: 'Original 1072 Latin parchment charter of the Accord of Winchester bearing autograph crosses of William I, Queen Matilda, Lanfranc, and Thomas of York',
        caption:
          'Original 1072 Accord of Winchester parchment signed with autograph crosses by King William, Queen Matilda, Lanfranc, and Thomas of York confirming Canterbury’s primacy (Public Domain).',
        vss_photo: true,
        vss_stat: '1072 Accord • Sees Moved to Towns',
        vss_html:
          'Moving cathedrals into major boroughs and winning Canterbury’s primacy in the 1072 Accord locked <strong>Lanfranc’s</strong> Church firmly behind Norman order.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Under King Edward, several bishops sat inside sleepy rural villages like Dorchester, Elmham, or Sherborne—far from markets and sheriffs. From 1075 onward, Lanfranc shifted those cathedral seats straight into major fortified towns: Lincoln, Thetford (soon Norwich), Old Sarum (Salisbury), Chichester, and Chester. Putting cathedrals beside royal castles bound bishop and sheriff into twin pillars of urban authority.',
          '<span class="para-ref">[5.2]</span> Finally, Lanfranc crushed any northern clerical split. When Norman Archbishop Thomas of York claimed equal rank, Lanfranc produced ancient papal letters at the 1072 Accord of Winchester—persuading William that one united Church prevented northern rebellion. Thomas swore obedience to Canterbury, letting Lanfranc and William rule Church and Crown in remarkable harmony until 1087.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Norman North Transept Arches of Winchester Cathedral',
        type: 'image',
        image: '/images/aqa_norman_england/l10_winchester_transept.jpg',
        image_alt: 'Interior of Winchester Cathedral north transept showing massive round Norman stone arches and galleries',
        caption:
          'Winchester Cathedral’s untouched 1079 Norman north transept—site of Easter crown-wearings and the 1070–76 reform synods (CC BY-SA 2.0).',
        provenance: 'Original late eleventh-century Romanesque transept built by Norman Bishop Walkelin.',
        question_badge: 'Reform Seat',
        question: 'How does Source A reflect the close link between Lanfranc’s Church reforms and Norman kingship?',
        model_answer:
          'Source A shows the monumental Norman stone architecture raised at Winchester right beside William’s royal treasury—where Lanfranc held key reform councils in 1070, 1072, and 1076 in harmony with the king.',
        context:
          'Bishop Walkelin replaced Stigand at Winchester in 1070 and began rebuilding the huge cathedral in 1079.',
        discussion_prompt:
          'Why did William and Lanfranc choose Winchester and London repeatedly for national Church synods?',
      },
      {
        letter: 'B',
        title: 'Sealed Royal Writ of Edward the Confessor for Westminster',
        type: 'image',
        image: '/images/aqa_norman_england/l01_edward_sealed_writ.jpg',
        image_alt: 'Old English parchment royal writ bearing King Edward’s Great Seal',
        caption:
          'Pre-1066 English royal writ issued for Westminster Abbey, showing native literacy and royal-church ties before Normanisation (Public Domain).',
        provenance: 'Surviving mid-eleventh-century Anglo-Saxon writ in favour of Westminster Abbey.',
        question_badge: 'Pre-1066 Reality',
        question: 'How does Source B challenge Norman claims that the Anglo-Saxon Church was completely backward?',
        model_answer:
          'Source B demonstrates that pre-1066 English churchmen ran sophisticated written administration and royal patronage long before 1066, proving Norman charges of total Saxon decay were exaggerated.',
        context:
          'Monastic scholars before 1066 wrote fluently in both Old English and Latin, though married clergy and pluralism existed.',
        discussion_prompt:
          'Why did Normans stress Stigand’s flaws while playing down saintly Saxon bishops like Wulfstan?',
      },
      {
        letter: 'C',
        title: 'Decrees of Lanfranc’s Council of Winchester (1076)',
        type: 'text',
        quote:
          'It is decreed that no canon may have a wife. Such priests as live in castles and villages and have wives shall not be forced to put them away; yet those who have none are forbidden to marry, and bishops must ordain no man henceforth unless he professes clerical celibacy.',
        provenance:
          'Adapted from the surviving Latin canons of Archbishop Lanfranc’s Council of Winchester, April 1076.',
        question_badge: 'Reform Pragmatism',
        question: 'What does Source C reveal about how Lanfranc balanced strict Church law with practical realities?',
        model_answer:
          'Source C shows Lanfranc enforcing strict celibacy on cathedral canons and all newly ordained clergy while wisely sparing existing married village priests to avoid sudden chaos in English parishes.',
        context:
          'Gradually over a generation, celibacy took root as older married Saxon priests retired or passed away.',
        discussion_prompt:
          'Why would instantly sacking every married village priest in 1076 have backfired on Norman rule?',
      },
      {
        letter: 'D',
        title: 'The Accord of Winchester on Canterbury’s Primacy (1072)',
        type: 'text',
        quote:
          'By judgement of King William and the bishops, York must always remain subject to the Archbishop of Canterbury in all matters of Christian obedience, lest two rival archbishops tear the peace of the kingdom apart.',
        provenance:
          'Adapted from the official Latin record of the 1072 Accord of Winchester signed before King William I.',
        question_badge: 'Political & Church Unity',
        question: 'According to Source D, why did King William back Lanfranc so firmly against Archbishop Thomas of York?',
        model_answer:
          'Source D reveals that William saw Church unity under Canterbury as vital political security, fearing an independent Archbishop of York might crown northern rebels or ally with Scotland and Denmark.',
        context:
          'Only three years earlier in 1069, York had formed the epicentre of northern rebellion.',
        discussion_prompt:
          'How did keeping York subordinate to Canterbury help safeguard William’s throne?',
      },
      {
        letter: 'E',
        title: 'Bishop Wulfstan of Worcester Defends Old English Heritage (c1080)',
        type: 'text',
        quote:
          'Our old wooden church in Worcester was poor in carved stone beside your towering Norman arches, yet inside its humble walls devout English souls prayed humbly to God. I weep not for old stones, but that we pull down works of holy English saints.',
        provenance:
          'Adapted from William of Malmesbury’s Life of St Wulfstan (c1125), recording the last surviving Anglo-Saxon bishop.',
        question_badge: 'Anglo-Saxon Voice',
        question: 'What does Source E tell us about native English clergy’s mixed feelings toward Norman Church reforms?',
        model_answer:
          'Source E shows that devout English bishops like Wulfstan admired Norman skill yet mourned how rapid Normanisation swept away native English churches, saints’ shrines, and familiar heritage.',
        context:
          'Wulfstan kept his post because even Lanfranc respected his spotless personal holiness and pastoral care.',
        discussion_prompt:
          'Why did Normans dismiss many Anglo-Saxon saints at first before eventually adopting figures like Edward and Wulfstan?',
      },
    ],
    vocab: [
      { term: 'Archbishop Stigand', definition: 'Wealthy pre-1066 Archbishop of Canterbury deposed in 1070 for pluralism and uncanonical appointment.' },
      { term: 'Normanisation', definition: 'Systematic replacement of Anglo-Saxon bishops, abbots, and lords with Norman appointments.' },
      { term: 'Archbishop Lanfranc', definition: 'Brilliant Italian-Norman monk-lawyer appointed in 1070 who reformed English Church morals and structures.' },
      { term: 'Simony', definition: 'Corrupt practice of buying or selling sacred Church offices such as bishoprics for money.' },
      { term: 'Pluralism', definition: 'Holding two or more Church posts simultaneously to pocket extra incomes, as Stigand did.' },
      { term: 'Nepotism', definition: 'Favouring family relatives when handing out Church jobs, wealth, or lands.' },
      { term: 'Clerical celibacy', definition: 'Rule requiring priests and bishops to remain unmarried without passing church estates to children.' },
      { term: 'Church courts', definition: 'Separate tribunals created from 1072–76 where bishops judged clergy and moral sins under Canon Law.' },
    ],
    vocab_cloze_text:
      'In 1070 William deposed [Archbishop Stigand] and appointed [Archbishop Lanfranc] to oversee the [Normanisation] of England’s bishops. Lanfranc’s reforms outlawed [Simony], [Pluralism], and [Nepotism], enforced [Clerical celibacy] over time, and moved spiritual trials into dedicated [Church courts].',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'What happened to hundreds of English houses in York and Lincoln right after 1066?', answer: 'Cleared for urban castles', explanation: 'Urban motte-and-bailey forts demolished dense streets before towns bounced back.' },
        { stage: 2, question: 'Which English export surged to Flemish weaving cities under Norman rule?', answer: 'Raw sheep wool', explanation: 'Cross-Channel trade shifted south from Scandinavia toward Normandy and Flanders.' },
        { stage: 3, question: 'What privilege let town burgesses pay fixed cash rent without forced farm work?', answer: 'Burgage tenure', explanation: 'Cash rents and craft guilds made towns magnets of opportunity.' },
        { stage: 4, question: 'From which Norman city did King William invite Jewish financiers into English towns?', answer: 'Rouen', explanation: 'Jewish bankers supplied credit supporting castles, cathedrals, and commerce.' },
        { stage: 5, question: 'Which two languages replaced Old English in Norman royal courts and official writs?', answer: 'French and Latin', explanation: 'French ruled halls and courts while Latin dominated Church and treasury records.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'Why did continental Church reformers criticise many pre-1066 English village priests?', options: ['They married openly and passed parish jobs to sons', 'They spoke only French', 'They built huge stone cathedrals', 'They banned Sunday Mass'], a: 'They married openly and passed parish jobs to sons', explanation: 'Clerical marriage clashed sharply with Rome’s eleventh-century reform movement.' },
      { stage: 1, q: 'What corrupt Church abuse meant buying or selling sacred offices for money?', options: ['Simony', 'Burgage', 'Primogeniture', 'Ordeal'], a: 'Simony', explanation: 'Simony treated spiritual offices like marketable goods.' },
      { stage: 1, q: 'What abuse meant holding two or more bishoprics simultaneously to collect multiple incomes?', options: ['Pluralism', 'Celibacy', 'Forfeiture', 'Homage'], a: 'Pluralism', explanation: 'Stigand famously held both Canterbury and Winchester at once.' },
      { stage: 1, q: 'Which native English bishop was widely respected for personal devotion before and after 1066?', options: ['Wulfstan of Worcester', 'Bishop Odo', 'Ranulf Flambard', 'Roger of Montgomery'], a: 'Wulfstan of Worcester', explanation: 'Wulfstan survived 1070s Normanisation thanks to spotless piety and care.' },
      { stage: 2, q: 'In which year did papal legates depose Archbishop Stigand at Winchester?', options: ['1070', '1066', '1088', '1095'], a: '1070', explanation: 'Once rebellions faded, William invited Roman legates to purge English bishops in 1070.' },
      { stage: 2, q: 'Which native bishop remained the sole surviving Anglo-Saxon bishop by 1080?', options: ['Bishop Wulfstan of Worcester', 'Archbishop Stigand', 'Bishop Walkelin', 'Archbishop Anselm'], a: 'Bishop Wulfstan of Worcester', explanation: 'Normanisation replaced almost every Saxon bishop and abbot within a decade.' },
      { stage: 2, q: 'Why had Pope Alexander II already refused to recognise Archbishop Stigand before 1066?', options: ['Stigand practised pluralism and received his pallium from an anti-pope', 'Stigand led Viking fleets', 'Stigand could not read Latin', 'Stigand moved Canterbury to York'], a: 'Stigand practised pluralism and received his pallium from an anti-pope', explanation: 'Removing Stigand formed part of William’s 1066 agreement with Rome.' },
      { stage: 2, q: 'Who replaced Stigand as Archbishop of Canterbury in 1070?', options: ['Archbishop Lanfranc', 'Archbishop Anselm', 'Bishop Gundulf', 'Ranulf Flambard'], a: 'Archbishop Lanfranc', explanation: 'Italian scholar Lanfranc moved from Caen’s abbey to lead England’s Church.' },
      { stage: 3, q: 'What term describes handing lucrative Church jobs unfairly to family relatives?', options: ['Nepotism', 'Simony', 'Scutage', 'Murdrum'], a: 'Nepotism', explanation: 'Lanfranc banned nepotism alongside simony and pluralism.' },
      { stage: 3, q: 'What wise compromise did Lanfranc strike over married village priests in 1076?', options: ['Existing rural married priests kept wives, yet no new priests could marry', 'All priests were exiled to France', 'Every priest had to marry immediately', 'Only bishops could marry'], a: 'Existing rural married priests kept wives, yet no new priests could marry', explanation: 'Lanfranc balanced papal celibacy ideals against practical parish survival.' },
      { stage: 3, q: 'Why did Church reformers insist strictly on clerical celibacy?', options: ['So priests devoted themselves fully to God without passing church land to heirs', 'To shrink English towns', 'To raise Danegeld faster', 'Because castles banned families'], a: 'So priests devoted themselves fully to God without passing church land to heirs', explanation: 'Unmarried clergy protected Church estates from becoming private family inheritance.' },
      { stage: 3, q: 'Where had Archbishop Lanfranc previously served as abbot before coming to England?', options: ['Caen in Normandy', 'Cluny in Burgundy', 'Durham in Northumbria', 'Exeter in Devon'], a: 'Caen in Normandy', explanation: 'Lanfranc ran William’s flagship Saint-Étienne abbey at Caen.' },
      { stage: 4, q: 'What regular meetings of bishops and abbots did Lanfranc hold to enforce uniform reform rules?', options: ['Councils and synods', 'Domesday circuits', 'Quarter sessions', 'Guild feasts'], a: 'Councils and synods', explanation: 'National Church councils kept bishops disciplined across all dioceses.' },
      { stage: 4, q: 'Which separate courts did William and Lanfranc create in 1072–76 for spiritual and clergy cases?', options: ['Church courts', 'Forest courts', 'Sheriffs’ courts', 'Marcher courts'], a: 'Church courts', explanation: 'Dedicated Church courts judged clergy crimes, heresy, adultery, and wills under Canon Law.' },
      { stage: 4, q: 'Which new regional Church officials did Lanfranc expand to inspect parish priests closely?', options: ['Archdeacons', 'Housecarls', 'Reeves', 'Burgesses'], a: 'Archdeacons', explanation: 'Archdeacons and rural deans enforced reform rules across county parishes.' },
      { stage: 4, q: 'Why did creating separate Church courts later risk tension between Crown and Church?', options: ['Separate Church courts under Canon Law planted crown disputes', 'Priests stopped paying town tolls', 'Kings wanted to become abbots', 'Sheriffs banned Latin'], a: 'Separate Church courts under Canon Law planted crown disputes', explanation: 'Separate Church courts sharpened debates over royal versus papal authority.' },
      { stage: 5, q: 'Why did Lanfranc move bishoprics from villages like Elmham and Sherborne into towns like Norwich and Old Sarum?', options: ['To base bishops in larger fortified urban centres beside royal sheriffs', 'Because rural churches burned down in winter', 'To escape English peasants', 'To stay close to fishing ports only'], a: 'To base bishops in larger fortified urban centres beside royal sheriffs', explanation: 'Placing cathedrals inside major boroughs boosted supervision and royal prestige.' },
      { stage: 5, q: 'Which 1072 agreement forced Archbishop Thomas of York to swear obedience to Canterbury?', options: ['The Accord of Winchester', 'The Oath of Salisbury', 'The Council of Rockingham', 'The Treaty of Rouen'], a: 'The Accord of Winchester', explanation: 'Lanfranc secured Canterbury primacy so northern bishops stayed loyal to the Crown.' },
      { stage: 5, q: 'Why did King William strongly support Canterbury’s primacy over York in 1072?', options: ['One united Church prevented northern rebellion', 'William hated Yorkshire stone', 'Thomas of York spoke Old English', 'Winchester lacked space'], a: 'One united Church prevented northern rebellion', explanation: 'After 1069’s Yorkshire revolt, William needed northern bishops tightly supervised.' },
      { stage: 5, q: 'How smoothly did William I and Archbishop Lanfranc work together up to 1087?', options: ['In remarkable harmony across Church and Crown', 'In constant armed civil war', 'They never spoke after 1070', 'Lanfranc fled to Rome in 1072'], a: 'In remarkable harmony across Church and Crown', explanation: 'Mutual trust let Lanfranc govern England as regent while William defended Normandy.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about Archbishop Lanfranc’s reforms of the English Church? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern religious survey of Norman Britain (2019)',
          text: 'Lanfranc’s reforms succeeded only because the pre-1066 Anglo-Saxon Church was utterly corrupt and decayed. By swiftly sacking every English priest and bishop overnight, Lanfranc built an independent Church completely free from royal interference.',
        },
        tier_l1:
          'Interpretation A says the Saxon Church was utterly corrupt and Lanfranc sacked every English priest overnight. Actually Lanfranc let married village priests keep their wives in 1076 and worked closely with King William.',
        tier_l2:
          'Interpretation A is partly convincing because papal reformers criticised real abuses before 1066—such as Stigand’s pluralism and married clergy—and Lanfranc replaced native bishops almost completely by 1080 while banning simony and pluralism. However, calling the Saxon Church "utterly corrupt" ignores pious figures like Wulfstan, and Lanfranc compromised in 1076 while working in tight royal partnership with William I.',
        tier_l4:
          '<p>Interpretation A is convincing in recognising both genuine pre-1066 clerical weaknesses and the sweeping scale of Normanisation at the top of the Church. Before 1066, Archbishop Stigand’s uncanonical pluralism—holding Canterbury and Winchester simultaneously—alongside simony and married parish priests drew real papal hostility. Once northern revolts fell in 1070, King William and papal legates deposed Stigand and installed Italian scholar Archbishop Lanfranc, who replaced almost every Anglo-Saxon bishop with Normans by 1080 and outlawed simony, pluralism, and nepotism via national councils and synods.</p><p>However, Interpretation A’s claim that the Anglo-Saxon Church was "utterly corrupt" and that Lanfranc sacked every English priest overnight is unconvincing. Pre-1066 England possessed vibrant parish piety, fine vernacular Gospels, and saintly bishops such as Wulfstan of Worcester, whom Lanfranc kept in office. Far from purging every village priest instantly, Lanfranc’s 1076 Council of Winchester compromised pragmatically by letting existing married rural priests keep their wives while enforcing clerical celibacy strictly on all newly ordained clergy.</p><p>Finally, claiming Lanfranc built a Church "completely free from royal interference" misreads his partnership with William I. Even though Lanfranc created separate Church courts under Canon Law and won Canterbury primacy in 1072, William still chose every bishop, took feudal knight service from Church lands, and relied on Lanfranc as loyal royal regent—leaving royal-papal tension to erupt only later under William II and Anselm.</p>',
      },
      q2: {
        question: 'Explain what was important about Archbishop Lanfranc’s Church reforms for Norman England. [8 marks]',
        tier_l1:
          'Lanfranc’s reforms were important because he banned simony and pluralism, stopped new priests marrying, and built separate Church courts.',
        tier_l2:
          'Lanfranc’s reforms were morally important because banning simony, pluralism, nepotism, and new clerical marriages aligned England with European Church standards. Structurally, they were vital for Norman royal control because separate Church courts, national synods, urban cathedrals, and the 1072 Accord of Winchester united bishops firmly behind Canterbury and King William.',
        tier_l4:
          '<p>Archbishop Lanfranc’s reforms were deeply important morally and institutionally for bringing the English Church into step with continental European reform. Appointed in 1070 after Stigand’s deposition, Lanfranc used national councils and synods to root out simony, pluralism, and nepotism while introducing a realistic pathway to clerical celibacy at the 1076 Council of Winchester. Creating dedicated Church courts alongside new archdeacons separated spiritual trials—covering clergy, heresy, and marriage—from lay shire courts under Roman Canon Law.</p><p>Equally important, Lanfranc’s reorganisation strengthened Norman political control over conquered England. Moving isolated rural sees into bustling fortified towns such as Lincoln, Norwich, and Old Sarum planted Norman bishops directly beside royal castles and sheriffs. Furthermore, securing the 1072 Accord of Winchester forced York to accept Canterbury’s primacy, eliminating any chance of northern bishops backing Scottish or Danish rebellions.</p><p>Together, moral renewal satisfied Pope Alexander II while Normanisation of bishops forged an educated, loyal clerical leadership supporting William I cleanly until 1087.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which Norman rule changed leadership and organisation in the English Church between 1066 and 1089. [8 marks]',
        tier_l1:
          'First William kept Archbishop Stigand until 1070, when papal legates deposed him and Lanfranc became Archbishop. Then Lanfranc replaced Saxon bishops, banned simony and married priests, and moved cathedrals to towns.',
        tier_l2:
          'Between 1066 and 1070 William tolerated native bishops like Stigand until revolts ended. In 1070 papal legates deposed Stigand and appointed Lanfranc, driving rapid Normanisation of bishops while banning simony, pluralism, and new priest marriages. From 1072 to 1089, Lanfranc secured Canterbury primacy, established separate Church courts, and shifted rural sees into fortified towns.',
        tier_l4:
          '<p>During his first four years after 1066, King William I moved cautiously, tolerating controversial Archbishop Stigand and native English bishops while crushing military revolts. Once northern defiance collapsed in 1070, however, William invited papal legates to Winchester to depose Stigand for pluralism and uncanonical office, appointing gifted Caen scholar Lanfranc to Canterbury and accelerating rapid Normanisation until only Wulfstan of Worcester remained by 1080.</p><p>From 1070 onward, Archbishop Lanfranc transformed Church morals and administration through regular national councils and synods. His decrees outlawed simony, pluralism, and nepotism while curbing clerical marriage via the 1076 Winchester compromise requiring all new priests to profess celibacy.</p><p>Simultaneously, structural reforms reshaped English Church geography and law down to 1089. The 1072 Accord of Winchester subjected York to Canterbury’s primacy, separate Church courts removed clerical and moral cases from shire courts under archdeacons, and rural bishoprics shifted into major towns such as Lincoln and Norwich—creating a disciplined, French-led Church partnered with Norman kingship.</p>',
      },
    },
    four_corners: {
      prompt: 'Which of Archbishop Lanfranc’s reforms changed the English Church MOST deeply?',
      corners: [
        { label: 'Normanising All Bishops', summary: 'By 1080, French prelates replaced every Saxon bishop bar Wulfstan.' },
        { label: 'Separate Church Courts', summary: 'Removed clergy and moral crimes from shire courts into Canon Law.' },
        { label: 'Moral & Celibacy Laws', summary: 'Outlawed simony, pluralism, nepotism, and all new priest marriages.' },
        { label: 'Town Sees & 1072 Accord', summary: 'Moved cathedrals into boroughs and bound York under Canterbury.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 10 (KT 3.2): Cathedrals, Church Wealth, Architecture & Education
  // ==========================================================================
  {
    id: 'lesson_3_2',
    num: '10',
    ktNum: 3,
    prefix: 'KT 3.2',
    thematic_strand: 'Church, Papacy & Monasticism',
    title: 'KT 3.2: Cathedrals, Romanesque Architecture, Wealth & Education',
    enquiry: 'How did monumental Romanesque cathedrals, Church wealth, and education reinforce Norman rule?',
    datesBadge: '1070–c1100',
    topicLabel: 'Part 3 (KT3): The Norman Church and monasticism',
    specification_anchor:
      '3.2 The wealth and role of the Church, cathedral-building programmes, and Romanesque architecture; changes in diocesan administration, parish priests, and education under Norman rule.',
    learning_objective:
      'Explain the wealth and political role of the Church, cathedral-building programmes in Romanesque architecture, diocesan and parish administration, and educational changes.',
    banner_image: '/images/aqa_norman_england/l10_durham_cathedral_nave.jpg',
    banner_caption:
      'Towering stone nave of Durham Cathedral (begun 1093), showing massive incised cylindrical Romanesque piers and England’s earliest stone rib-vaulted ceiling (CC0).',
    bridges: ['Church Wealth', 'Cathedral Boom', 'Romanesque Style', 'Parish Network', 'Schools & Latin'],
    stages: [
      {
        stage: 1,
        date: '1066–c1100',
        title: 'The Wealth & Political Role of the Norman Church',
        tag: '💰 WEALTH & ROLE',
        actor: 'Prince-Bishops, Abbots & Parishioners',
        trigger: 'Owning a quarter of all English land, Norman bishops acted as rich feudal barons, royal advisers, and tax collectors.',
        desc: 'wealth and role of the Church • quarter of land • tithes • knight service',
        connective:
          'Made cathedrals and abbeys indispensable partners in royal government and military defence.',
        question: 'Why did the Church hold such huge wealth and political power under Norman rule?',
        level_4:
          'Controlling roughly a quarter of all English land in Domesday Book plus parish tithes and pious gifts, Norman bishops played a major political role—supplying royal knights, serving as judges and regents, and guarding frontiers like Durham.',
        image: '/images/aqa_norman_england/l10_winchester_transept.jpg',
        image_alt: 'Massive multi-storey round-arched stone arcade of Winchester Cathedral’s Norman north transept',
        caption:
          'Winchester Cathedral’s Norman north transept, paid for by one of England’s wealthiest bishoprics owing sixty royal knights (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: '~25% of English Land • Dual Role',
        vss_html:
          'Holding a quarter of England’s land, the <strong>wealth and role of the Church</strong> fused spiritual leadership with baronial knights and royal administration.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Studying the <strong>wealth</strong> and role of the Church reveals why Norman kings guarded bishoprics so jealously. According to the 1086 Domesday Book, monasteries and bishops owned roughly twenty-six per cent of England’s land—more than the king’s own private estates. Every parish villager also paid compulsory annual tithes (a tenth of all crops and livestock) plus burial and feast dues.',
          '<span class="para-ref">[1.2]</span> Because Norman bishops held vast fiefs directly from the Crown as tenants-in-chief, they performed huge political roles. Bishops like Lanfranc, Odo of Bayeux, and Durham’s Prince-Bishop served as regents, judges, royal chancellors, and castle builders. Supplying hundreds of knights made Church loyalty essential to stable <strong>Norman rule</strong>.',
        ],
      },
      {
        stage: 2,
        date: '1070–c1100',
        title: 'Monumental Cathedral-Building Programmes',
        tag: '🏗️ STONE SKYLINES',
        actor: 'Norman Bishops, Master Masons & Quarrymen',
        trigger: 'Within thirty years of Hastings, Normans tore down almost every major Anglo-Saxon cathedral to raise towering stone giants.',
        desc: 'cathedral-building programmes • Durham • Canterbury • Ely • Winchester',
        connective:
          'Broadcast to every conquered town that Norman God and Norman kingship stood unshakeable forever.',
        question: 'Why did Normans launch massive cathedral-building programmes across England?',
        level_4:
          'Norman cathedral-building programmes demolished smaller Saxon churches at Canterbury, Winchester, Ely, Durham, and Peterborough to erect giant stone landmarks celebrating God, intimidating English rebels, and showing off Normandy’s wealth.',
        image: '/images/aqa_norman_england/l10_ely_norman_towers.jpg',
        image_alt: 'West front stone towers of Ely Cathedral towering above trees in Cambridgeshire',
        caption:
          'Monumental stone western towers of Ely Cathedral, begun in the 1080s straight above the Fens where Hereward had defied Norman power (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: 'Nearly Every Cathedral Rebuilt • 1070–1100',
        vss_html:
          'Unprecedented <strong>cathedral-building programmes</strong> replaced modest Saxon minsters at Canterbury, Winchester, Ely, and Durham with soaring stone landmarks.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Between 1070 and c1100, England witnessed one of Europe’s fastest <strong>cathedral-building programmes</strong>. Newly appointed Norman bishops disliked smaller, darker Anglo-Saxon stone minsters. They swept away old churches at Canterbury, Winchester, Ely, Lincoln, Norwich, Peterborough, and Durham—replacing almost every English cathedral within one generation.',
          '<span class="para-ref">[2.2]</span> Raising these towering giants beside royal castles at Lincoln, Norwich, and Durham served both faith and conquest. Financed by rich English farmland and imported Barnack or Caen limestone, soaring bell towers announced God’s glory. They dwarfed wooden English cottages below, reminding townsfolk that heaven and stone architecture now spoke Norman.',
        ],
      },
      {
        stage: 3,
        date: '1070–c1100',
        title: 'Romanesque Architecture: Arches, Piers & Vaults',
        tag: '🏛️ ROMANESQUE STYLE',
        actor: 'Norman Master Masons & Stone Carvers',
        trigger: 'Copying ancient Roman grandeur, Norman builders raised thick walls, rounded arches, and chevron stonework.',
        desc: 'Romanesque architecture • rounded arches • cylindrical piers • groin vaults • Durham',
        connective:
          'Gave English churches an unmistakable heavy, symmetrical grandeur still towering over cities today.',
        question: 'What were the key physical features of Norman Romanesque architecture?',
        level_4:
          'Romanesque architecture combined vast cruciform floorplans with thick rubble-core walls, grand rounded semicircular arches, drum-like cylindrical piers, deep recessed doorways carved with chevron zigzags, and bold stone rib vaults at Durham.',
        image: '/images/aqa_norman_england/l10_peterborough_cathedral_nave.jpg',
        image_alt: 'Interior view of Peterborough Cathedral showing three tiers of massive round Romanesque stone arches and thick piers',
        caption:
          'Three-tiered Romanesque stone arcade inside Peterborough Cathedral, illustrating massive semicircular arches, thick piers, and symmetry (CC0).',
        vss_photo: true,
        vss_stat: 'Round Arches • Thick Piers • Chevron Carvings',
        vss_html:
          '<strong>Romanesque architecture</strong> fused massive thick walls, drum piers, carved chevron doorways, and bold rounded arches.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Norman masons built in continental <strong>Romanesque architecture</strong>, inspired by Roman arches and Normandy’s great Abbey of Saint-Étienne at Caen. Rather than pointed Gothic spires, Romanesque buildings featured massive stone walls pierced by narrow windows. Clean symmetrical three-storey interiors displayed unmistakable rounded semicircular arches towering row upon row.',
          '<span class="para-ref">[3.2]</span> Inside naves like Durham and Peterborough, enormous cylindrical piers supported heavy stone galleries and vaulted ceilings—Durham’s 1093 stone rib vault became an engineering marvel across Europe. Outside, deep stepped stone doorways glowed with geometric zigzags (chevron), diamond patterns, and carved beasts reminding illiterate villagers of heaven, judgement, and Norman might.',
        ],
      },
      {
        stage: 4,
        date: '1070–c1100',
        title: 'Diocesan Administration & Everyday Parish Priests',
        tag: '🗺️ DIOCESES & PARISHES',
        actor: 'Bishops, Archdeacons, Rural Deans & Parish Priests',
        trigger: 'Beneath cathedrals, bishops divided dioceses into archdeaconries and deaneries to keep rural parish priests in line.',
        desc: 'diocesan administration • parish priests • archdeacons • rural deans • Norman rule',
        connective:
          'Extended Church oversight straight down from cathedral thrones into every village altar and tithe barn.',
        question: 'How did diocesan administration and parish priests operate under Norman rule?',
        level_4:
          'Under Norman rule, diocesan administration tightened as bishops split dioceses into archdeaconries and rural deaneries to inspect parishes, while local parish priests remained mainly poorly paid English-born clergy serving village landowners.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Church Hierarchy & Daily Life',
          title: 'How Norman Diocesan Administration & Parish Priests Connected Top to Bottom',
          default_index: 0,
          caption: 'Tap through cathedral administration, local parish priests, and Norman schools.',
          steps: [
            {
              tab_label: '1. Diocesan Hierarchy',
              date: 'Tight Supervision',
              badge: 'Archdeacons & Deans',
              color: '#6d28d9',
              title: 'Archdeacons & Rural Deans in Diocesan Administration',
              prose:
                'Large English dioceses were divided into archdeaconries and smaller rural deaneries. Archdeacons rode out regularly to inspect church roofs, check books, enforce celibacy, and collect Church court fines.',
              so_what: 'Gave distant Norman bishops eyes and ears inside every remote village.',
            },
            {
              tab_label: '2. Parish Priests',
              date: 'Village Continuity',
              badge: 'English Lower Clergy',
              color: '#0369a1',
              title: 'Everyday Life of Village Parish Priests',
              prose:
                'While Norman lords rebuilt two thousand small village churches in stone, local parish priests stayed mainly English-born, poorly paid by the lord’s patron, and living much like neighbouring peasants.',
              so_what: 'Kept village worship familiar and English-spoken despite French bishops.',
            },
            {
              tab_label: '3. Cathedral Schools',
              date: 'Latin Education',
              badge: 'Growth of Learning',
              color: '#047857',
              title: 'Grammar & Cathedral Schools Under Norman Rule',
              prose:
                'Alongside abbey novices, Norman bishops expanded cathedral grammar schools in York, Canterbury, Lincoln, and London—teaching Latin, rhetoric, and Church law to train future royal clerks and priests.',
              so_what: 'Expanded literacy for boys entering Church or royal treasury service, though peasants stayed excluded.',
            },
          ],
        },
        vss_stat: 'Archdeacons • 2,000+ Village Churches',
        vss_html:
          'Tighter <strong>diocesan administration</strong> used archdeacons to inspect mostly English-born <strong>parish priests</strong> serving stone village churches.',
        svgConfig: {
          type: 'flow',
          kicker: 'NORMAN DIOCESAN CHAIN OF COMMAND',
          steps: [
            { label: 'Bishop in Town', sub1: 'Cathedral & synod', sub2: 'Enforces Canon Law' },
            { label: 'Archdeacons', sub1: 'Inspect parishes', sub2: 'Run local Church courts' },
            { label: 'Parish Priests', sub1: 'Mostly English-born', sub2: 'Lead village Mass & tithes' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Keeping order across huge English sees required tighter <strong>diocesan administration</strong> under <strong>Norman rule</strong>. Following Lanfranc’s reforms, every bishop split his diocese into regional archdeaconries supervised by trusted Norman archdeacons, subdivided further into smaller rural deaneries. Archdeacons toured parishes yearly inspecting altars, books, clerical behaviour, and Church court fines.',
          '<span class="para-ref">[4.2]</span> At ground level, village <strong>parish priests</strong> worked in the everyday world as <strong>secular clergy</strong>, unlike monks living by abbey vows as <strong>regular clergy</strong>. Appointed by the local manor lord and paid humbly from glebe strips and tithes, most remained native-born Englishmen sharing peasant hardships. Over two thousand village churches gained sturdy stone chancels and carved doorways.',
        ],
      },
      {
        stage: 5,
        date: '1070–c1100',
        title: 'Changes in Education & Cathedral Schools',
        tag: '📚 LATIN SCHOOLS',
        actor: 'Cathedral Masters, Scholars & Novice Clerks',
        trigger: 'French and Italian masters turned cathedral cloisters into Latin schools training bright youths for Church and Crown.',
        desc: 'education • cathedral schools • grammar • Latin • royal clerks',
        connective:
          'Replaced native Old English literary culture with continental Latin scholarship and church law.',
        question: 'How did education change under Norman rule?',
        level_4:
          'Education expanded inside urban cathedral and abbey schools led by continental scholars teaching Latin grammar, theology, and logic to train priests and royal clerks, while ending formal Old English school traditions.',
        image: '/images/aqa_norman_england/l10_portchester_priory.jpg',
        image_alt: 'Romanesque limestone archways and west doorway of twelfth-century St Mary’s Priory church at Portchester',
        caption:
          'St Mary’s Romanesque priory church inside Portchester Castle’s walls, combining carved Norman stonework with monastic prayer and learning (CC BY-SA 3.0).',
        vss_photo: true,
        vss_stat: 'Grammar Schools • Latin Scholarship',
        vss_html:
          'Under <strong>Norman rule</strong>, urban cathedral and abbey schools expanded <strong>education</strong> in Latin grammar and law while ending Old English schooling.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Sweeping <strong>changes in education</strong> accompanied the cathedral boom. Before 1066, English monasteries had produced fine Old English prose and poetry alongside Latin. Under Norman bishops trained in European hubs like Bec and Paris, Old English teaching faded rapidly in favour of international Latin grammar, rhetoric, and Canon Law.',
          '<span class="para-ref">[5.2]</span> Gifted continental masters expanded cathedral schools at Canterbury, York, Lincoln, Winchester, and Exeter alongside grammar schools inside booming boroughs. They taught male novices, priests’ sons, and bright town boys while aristocratic girls learned privately in nunneries or castles. These schools supplied literate clerks for royal writs, Domesday audits, and Church courts.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'St John’s Romanesque Chapel Inside the White Tower (c1080s)',
        type: 'image',
        image: '/images/aqa_norman_england/he_2028_st_johns_chapel.jpg',
        image_alt: 'Interior of St John’s Chapel in the White Tower showing smooth pale Caen limestone cylindrical piers and rounded arches',
        caption:
          'St John’s Chapel inside London’s White Tower, displaying classic Romanesque round arches, barrel vaulting, and massive stone piers inside a royal fortress (CC BY-SA 4.0).',
        provenance: 'Royal chapel inside the White Tower, London, begun around 1078.',
        question_badge: 'Royal Romanesque',
        question: 'How does Source A reflect the political as well as religious role of Romanesque architecture?',
        model_answer:
          'Source A proves Norman Romanesque architecture was embedded straight inside royal fortresses like the White Tower, visibly uniting divine blessing with Norman military kingship.',
        context:
          'Carved from pale imported Caen limestone, St John’s Chapel hosted royal prayers right beside the Council Chamber.',
        discussion_prompt:
          'Why did William I put an immaculate stone chapel inside his toughest London fortress?',
      },
      {
        letter: 'B',
        title: 'Abbaye-aux-Hommes (Saint-Étienne), Caen — Lanfranc & William’s Prototype',
        type: 'image',
        image: '/images/aqa_norman_england/l04_abbaye_aux_hommes_caen.jpg',
        image_alt: 'Archival architectural drawing of Abbaye-aux-Hommes in Caen with twin Romanesque west towers and spires',
        caption:
          'Abbaye-aux-Hommes (Saint-Étienne) at Caen in Normandy, where Lanfranc served as abbot and pioneered the twin-towered Romanesque style brought to England (Public Domain).',
        provenance: '11th-century Norman abbey church founded by Duke William in Caen, Normandy.',
        question_badge: 'Continental Prototype',
        question: 'What does Source B reveal about the inspiration behind England’s post-1070 cathedral-building programmes?',
        model_answer:
          'Source B reveals that Norman bishops copied continental prototypes like William and Lanfranc’s abbey at Caen—importing twin west towers, three-storey arcades, and stone vaults straight across the Channel.',
        context:
          'Canterbury Cathedral’s 1070s rebuild copied Saint-Étienne at Caen almost stone for stone.',
        discussion_prompt:
          'Why was building churches matching Normandy’s greatest abbeys a political statement inside conquered English cities?',
      },
      {
        letter: 'C',
        title: 'William of Malmesbury Describes the Cathedral Building Boom (c1125)',
        type: 'text',
        quote:
          'After the Normans came, the standard of religion revived everywhere; you might see churches rise in every village, and monasteries and great cathedrals soar up in towns in a new style of building—so that the whole realm seemed clad in a white garment of new churches.',
        provenance:
          'Adapted from Gesta Regum Anglorum by Anglo-Norman monk William of Malmesbury (c1125).',
        question_badge: 'Chronicler Assessment',
        question: 'Why does Source C praise Norman cathedral and village church rebuilding so warmly?',
        model_answer:
          'Source C reflects Anglo-Norman monastic pride in the sheer speed and gleaming Caen-stone scale of post-1070 rebuilding, seeing soaring Romanesque churches as visible proof of religious revival.',
        context:
          'Born to an English mother and Norman father, Malmesbury admired monumental Norman stonework even while valuing Saxon saints.',
        discussion_prompt:
          'How might an ordinary taxed English villager contributing tithes and cart-work view that "white garment of new churches"?',
      },
      {
        letter: 'D',
        title: 'Domesday Survey & Bishoprics’ Feudal Wealth (1086)',
        type: 'text',
        quote:
          'The Bishop of Winchester holds vast manors across Hampshire, Somerset, and Oxfordshire worth over seven hundred pounds a year, owing sixty armoured knights to the king’s muster; while the poor priest of our manor farms half a hide alongside the villagers.',
        provenance:
          'Adapted from 1086 Domesday Book entries comparing wealthy Norman bishoprics with rural parish priests.',
        question_badge: 'Church Inequality',
        question: 'What sharp contrast inside the Norman Church does Source D highlight?',
        model_answer:
          'Source D exposes the stark wealth gap between prince-bishops acting as rich feudal tenants-in-chief owing sixty knights and humble English-born parish priests farming tiny plots beside villagers.',
        context:
          'Bishops of Durham, Lincoln, and Winchester ranked among England’s richest magnates, whereas rural priests rarely learned advanced theology.',
        discussion_prompt:
          'Why did having such wealthy feudal bishops make kings eager to control who got appointed to every cathedral?',
      },
      {
        letter: 'E',
        title: 'Rules of a Norman Cathedral Grammar School (c1090s)',
        type: 'text',
        quote:
          'Our schoolmaster at Lincoln teaches bright lads from town and manor to speak and write true Latin grammar, chant psalms cleanly, and reckon accounts; no pupil may speak English inside the cloister, lest crude native speech spoil his clerkly tongue.',
        provenance:
          'Adapted from early Anglo-Norman cathedral school regulations and monastic novice treatises (c1090–1110).',
        question_badge: 'Education & Language',
        question: 'What does Source E reveal about both the strengths and limits of Norman education?',
        model_answer:
          'Source E shows cathedral schools raised rigorous Latin literacy and accounting standards for clerks and future priests, yet actively suppressed Old English and excluded peasant masses outside town elites.',
        context:
          'Most grammar schools remained attached to cathedrals or monasteries, training boys destined for clergy or royal writs.',
        discussion_prompt:
          'Who gained and who lost out when Norman cathedral schools banned Old English speech in classrooms?',
      },
    ],
    vocab: [
      { term: 'Tithes', definition: 'Compulsory Church tax requiring every parishioner to hand over one-tenth of yearly crops and animals.' },
      { term: 'Romanesque architecture', definition: 'Monumental Norman building style marked by thick stone walls, rounded semicircular arches, and drum piers.' },
      { term: 'Chevron carving', definition: 'Deep zigzag geometric pattern carved around Romanesque stone arches and church doorways.' },
      { term: 'Archdeacon', definition: 'Senior diocesan officer beneath the bishop who inspected parishes and ran local Church courts.' },
      { term: 'Parish priest', definition: 'Local village clergyman—usually English-born and modestly paid—who led Mass and baptisms.' },
      { term: 'Cathedral school', definition: 'Urban school run beside a cathedral teaching Latin grammar, singing, and Church law to boys.' },
      { term: 'Rib vault', definition: 'Advanced interlocking stone ceiling arch pioneered at Durham Cathedral around 1093.' },
      { term: 'Diocese', definition: 'Large geographical church province governed by a bishop from his town cathedral.' },
    ],
    vocab_cloze_text:
      'Holding a quarter of England plus parish [Tithes], bishops funded vast cathedrals in [Romanesque architecture] with [Chevron carving] and Durham’s stone [Rib vault]. Within each [Diocese], every [Archdeacon] supervised local [Parish priest] work while a urban [Cathedral school] taught Latin.',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'Which two moral abuses did Rome condemn inside the pre-1066 English Church?', answer: 'Simony and pluralism', explanation: 'Buying Church posts (simony) and holding multiple offices (pluralism) drew papal anger.' },
        { stage: 2, question: 'Who replaced deposed Archbishop Stigand at Canterbury in 1070?', answer: 'Archbishop Lanfranc', explanation: 'Lanfranc moved from Caen’s abbey to lead Norman Church reform.' },
        { stage: 3, question: 'What compromise did Lanfranc make over clerical celibacy in 1076?', answer: 'Existing rural married priests kept wives', explanation: 'Only newly ordained priests and cathedral canons were banned from marriage.' },
        { stage: 4, question: 'Why did Lanfranc create separate Church courts in 1072–76?', answer: 'To try clergy and moral sins under Canon Law', explanation: 'Bishops judged clergy and spiritual matters separately from shire courts.' },
        { stage: 5, question: 'Which 1072 agreement forced York to accept Canterbury’s primacy?', answer: 'The Accord of Winchester', explanation: 'King William backed Canterbury’s supremacy to keep northern bishops loyal.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'Roughly what proportion of all English land was owned by the Church in the 1086 Domesday Book?', options: ['Around twenty-six per cent (one quarter)', 'Two per cent', 'Seventy-five per cent', 'None'], a: 'Around twenty-six per cent (one quarter)', explanation: 'Bishops and monasteries held roughly a quarter of England’s wealth.' },
      { stage: 1, q: 'What annual compulsory tax did villagers pay to support their local church?', options: ['Tithes (one-tenth of produce)', 'Murdrum fine', 'Scutage', 'Feudal relief'], a: 'Tithes (one-tenth of produce)', explanation: 'Every household gave a tenth of yearly grain, wool, and lambs.' },
      { stage: 1, q: 'Which political roles did wealthy Norman bishops regularly perform for the king?', options: ['Regents, judges, royal chancellors, and knight suppliers', 'Peasant ploughmen', 'Ship carpenters only', 'Village bailiffs'], a: 'Regents, judges, royal chancellors, and knight suppliers', explanation: 'Because bishops held baronies as tenants-in-chief, they owed knights and royal service.' },
      { stage: 1, q: 'Why did King William guard bishopric appointments so carefully?', options: ['Bishops controlled huge wealth, knights, and border loyalty', 'Bishops led Danish fleets', 'Kings needed monks to farm forests', 'Bishops collected zero taxes'], a: 'Bishops controlled huge wealth, knights, and border loyalty', explanation: 'A disloyal bishop could raise castles and knights as Odo proved in 1088.' },
      { stage: 2, q: 'What happened to almost every major Anglo-Saxon cathedral between 1070 and c1100?', options: ['Swept away and replaced in stone within one generation', 'Turned into wooden barracks', 'Closed permanently by Lanfranc', 'Sold to Flemish weavers'], a: 'Swept away and replaced in stone within one generation', explanation: 'Canterbury, Winchester, Ely, Lincoln, and Durham rose on colossal Norman scales.' },
      { stage: 2, q: 'Why did Normans build towering new cathedrals right beside castles in cities like Lincoln and Durham?', options: ['To project Norman power alongside God’s glory', 'To save money on wooden fences', 'Because rural churches held zero stones', 'To hide royal silver underground'], a: 'To project Norman power alongside God’s glory', explanation: 'Castle and cathedral worked as twin monuments of Norman supremacy.' },
      { stage: 2, q: 'Which pale Normandy stone was often shipped across the Channel for fine cathedral trim?', options: ['Caen limestone', 'Scottish granite', 'Yorkshire coal', 'Devon clay'], a: 'Caen limestone', explanation: 'Smooth cream Caen stone and English Barnack limestone dressed arches and pillars.' },
      { stage: 2, q: 'Which cathedral begun in 1093 featured Europe’s earliest surviving monumental stone rib vaults?', options: ['Durham Cathedral', 'Exeter Abbey', 'Wareham Church', 'Battle Abbey'], a: 'Durham Cathedral', explanation: 'Durham’s massive incised cylindrical piers and rib vaults marked an engineering triumph.' },
      { stage: 3, q: 'What unmistakable arch shape defined Norman Romanesque architecture?', options: ['Rounded semicircular arches', 'Pointed Gothic arches', 'Flat steel beams', 'Wooden triangular roofs'], a: 'Rounded semicircular arches', explanation: 'Romanesque buildings copied classical Roman round arches on massive piers.' },
      { stage: 3, q: 'What bold carved zigzag decoration often framed Romanesque doorways and arches?', options: ['Chevron patterns', 'Greek columns', 'Tudor roses', 'Celtic crosses only'], a: 'Chevron patterns', explanation: 'Deep chevron zigzags and carved beasts showcased skilled Norman masonry.' },
      { stage: 3, q: 'How thick and sturdy were typical Norman Romanesque cathedral walls?', options: ['Massive rubble-core stone walls with narrow windows', 'Thin fragile glass walls', 'Wattle and daub frames', 'Brick curtains'], a: 'Massive rubble-core stone walls with narrow windows', explanation: 'Heavy stone walls carried immense roof weight before Gothic flying buttresses.' },
      { stage: 3, q: 'Which famous Normandy abbey at Caen served as prototype for Norman church design?', options: ['Saint-Étienne at Caen', 'Cluny Abbey', 'Westminster Hall', 'Lewes Priory'], a: 'Saint-Étienne at Caen', explanation: 'Lanfranc had led Saint-Étienne at Caen before becoming Archbishop of Canterbury.' },
      { stage: 4, q: 'How did Norman bishops subdivide large English dioceses for tighter supervision?', options: ['Into archdeaconries and rural deaneries', 'Into Forest zones', 'Into Viking ship districts', 'Into merchant guilds'], a: 'Into archdeaconries and rural deaneries', explanation: 'Archdeacons inspected parish buildings, books, and priests’ morals yearly.' },
      { stage: 4, q: 'What background did most rural parish priests share across England under Norman rule?', options: ['Native-born Englishmen sharing peasant hardships', 'Wealthy French dukes', 'Italian monks from Rome', 'Norman cavalry knights'], a: 'Native-born Englishmen sharing peasant hardships', explanation: 'While bishops turned French, local parish priests stayed mostly English.' },
      { stage: 4, q: 'Roughly how many humble wooden village churches were rebuilt in stone by Norman lords?', options: ['Over two thousand', 'Just twelve', 'Ten thousand castles', 'None'], a: 'Over two thousand', explanation: 'Local lords spent tithes and penance money raising durable stone village chancels.' },
      { stage: 4, q: 'Who normally appointed the local village parish priest on a manor?', options: ['The local manor lord', 'Pope Gregory VII', 'Peasant villeins by vote', 'Sheriff of Kent'], a: 'The local manor lord', explanation: 'Lords held advowson patronage to nominate village priests.' },
      { stage: 5, q: 'Which language replaced Old English across Norman cathedral and abbey classrooms?', options: ['Latin', 'Danish', 'Greek', 'Welsh'], a: 'Latin', explanation: 'Continental masters taught Latin grammar, theology, and Canon Law.' },
      { stage: 5, q: 'Where did urban grammar and cathedral schools flourish under Norman bishops?', options: ['Canterbury, York, Lincoln, and Winchester', 'Only rural forests', 'Inside peasant huts', 'Nowhere before 1200'], a: 'Canterbury, York, Lincoln, and Winchester', explanation: 'Cathedral cloisters trained literate boys for Church and royal clerkships.' },
      { stage: 5, q: 'Who mainly attended Norman cathedral and abbey schools?', options: ['Boys training as monks, priests, or royal clerks', 'All peasant boys and girls equally', 'Only older knights', 'Viking captives'], a: 'Boys training as monks, priests, or royal clerks', explanation: 'Rural peasant children stayed working in fields, while elite girls learned in nunneries.' },
      { stage: 5, q: 'Why did Norman rulers value expanding Latin cathedral schools?', options: ['Schools supplied literate clerks for royal writs, Domesday audits, and Church courts', 'Schools taught French cavalry tactics', 'Schools replaced sheep farming', 'Schools eliminated taxes'], a: 'Schools supplied literate clerks for royal writs, Domesday audits, and Church courts', explanation: 'Written administration depended on trained Latin scribes.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about the impact of Norman rule on English cathedrals, parish churches, and education? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern cultural history of medieval England (2020)',
          text: 'The Norman Conquest brought pure cultural destruction to England’s churches and schools. By demolishing ancient Saxon cathedrals and silencing Old English learning, Normans weakened religion and narrowed education.',
        },
        tier_l1:
          'Interpretation A says Normans destroyed Saxon churches and learning. They did knock down Saxon cathedrals and drop Old English teaching, but they built giant Romanesque cathedrals and cathedral schools.',
        tier_l2:
          'Interpretation A is partly convincing because Normans demolished older Saxon minsters and ended Old English literary traditions inside classrooms, replacing them with Latin and French. However, claiming it caused "pure destruction" and narrowed education is unconvincing because massive Romanesque cathedrals rose at Durham and Canterbury, over 2,000 village churches gained stone rebuilds, and cathedral grammar schools expanded Latin literacy.',
        tier_l4:
          '<p>Interpretation A is convincing in recognising the genuine cultural losses inflicted on Anglo-Saxon ecclesiastical heritage after 1070. Driven by rapid Normanisation, bishops swept away ancient Saxon minsters and shrines—moving Bishop Wulfstan of Worcester to tears—while replacing vibrant Old English prose, poetry, and classroom teaching entirely with Latin and Anglo-Norman French. Furthermore, vast cathedral wealth—roughly a quarter of England’s land plus compulsory tithes—financed elite buildings while leaving humble village parish priests nearly as poor as peasant neighbours.</p><p>Nevertheless, Interpretation A’s claim of "pure destruction" that weakened religion and narrowed education is largely unconvincing. Between 1070 and c1100, Norman cathedral-building programmes transformed towns with monumental Romanesque architecture—showcasing soaring rounded arches, thick cylindrical piers, carved chevron doorways, and Europe’s earliest stone rib vaults at Durham Cathedral (1093)—alongside over two thousand stone village church rebuilds.</p><p>Far from collapsing learning, Norman rule reshaped diocesan administration via active archdeacons and expanded urban cathedral schools at Canterbury, York, Lincoln, and Winchester. Though excluding rural peasants and Old English, these Latin grammar schools raised scholarly standards and trained capable clerks for Church courts and royal government—proving Norman impact blended cultural erasure with dynamic architectural and educational renewal.</p>',
      },
      q2: {
        question: 'Explain what was important about cathedral-building programmes and Romanesque architecture in Norman England. [8 marks]',
        tier_l1:
          'Cathedrals and Romanesque architecture were important because Normans built huge stone churches like Durham and Canterbury with round arches to show God’s power and Norman strength.',
        tier_l2:
          'Cathedral-building programmes were religiously important because soaring Romanesque stone churches at Durham, Canterbury, and Ely used round arches, thick piers, and rib vaults to glorify God. Politically, they were equally vital because monumental stone cathedrals beside castles visually demonstrated permanent Norman supremacy over conquered English towns.',
        tier_l4:
          '<p>Norman cathedral-building programmes were immensely important spiritually and culturally because they transformed English religious landscapes within a single generation. Dissatisfied with smaller Anglo-Saxon stone minsters, Norman bishops used roughly a quarter of England’s land wealth to demolish old cathedrals at Canterbury, Winchester, Ely, Lincoln, and Durham. Adopting continental Romanesque architecture—featuring symmetrical three-storey interiors, massive cylindrical piers, rounded semicircular arches, carved chevron doorways, and pioneering 1093 stone rib vaults at Durham—builders created awe-inspiring spaces designed to glorify God and showcase European Church renewal.</p><p>Equally important, these monumental stone buildings reinforced Norman political power and urban control. Shifting isolated rural bishoprics into bustling towns like Lincoln, Norwich, and Old Sarum planted giant cathedrals right beside royal castles. Towering brightly in imported Caen or Barnack limestone above modest timber Saxon cottages, Romanesque cathedrals stood as permanent propaganda reminding conquered English communities that both heavenly favour and earthly kingship belonged firmly to the Normans.</p><p>Thus, cathedral building fused genuine religious ambition with visible imperial dominance across every English region.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which Norman rule transformed Church wealth, buildings, and education between 1070 and c1100. [8 marks]',
        tier_l1:
          'Normans owned a quarter of English land and took tithes. They rebuilt almost every cathedral in Romanesque style like Durham and set up Latin cathedral schools.',
        tier_l2:
          'From 1070 onward, Norman bishops and abbeys held roughly 26% of English land and parish tithes, enabling vast cathedral-building programmes in Romanesque stone at Canterbury, Winchester, and Durham. Simultaneously, archdeacons tightened diocesan administration over English parish priests while Latin cathedral schools replaced Old English teaching.',
        tier_l4:
          '<p>Following the 1070 Normanisation of English bishoprics, new French-speaking prelates commanded extraordinary economic and political power. Domesday Book recorded the Church holding roughly twenty-six per cent of England’s land alongside parish tithes—allowing wealthy bishops like Lanfranc and Durham’s prince-bishops to serve as royal regents, judges, and suppliers of hundreds of feudal knights.</p><p>Equipped with this wealth, Norman bishops launched unprecedented cathedral-building programmes between 1070 and c1100. Replacing nearly every major Saxon church—and shifting rural sees into towns like Norwich and Lincoln—masons built vast Romanesque landmarks featuring rounded arches, drum piers, chevron doorways, and Durham’s 1093 rib-vaulted ceiling alongside over two thousand stone village parish rebuilds.</p><p>Simultaneously, daily Church organisation and education grew far more centralised. Archdeacons and rural deans inspected local English-born parish priests regularly, while continental masters replaced Old English classroom writing with Latin grammar and Canon Law inside expanding cathedral schools—binding Church buildings, law, and literacy tightly into Norman rule.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the BIGGEST reason Norman bishops rebuilt England’s cathedrals in monumental Romanesque stone?',
      corners: [
        { label: 'Displaying Norman Power', summary: 'Towering stone cathedrals beside castles awed conquered townsfolk.' },
        { label: 'Glorifying God & Reform', summary: 'Vast stone arches and vaults honoured God and continental standards.' },
        { label: 'Vast Church Wealth', summary: '26% of English land and annual tithes funded costly Caen stone and masons.' },
        { label: 'Urban Diocesan Control', summary: 'Moving sees into towns let bishops and archdeacons govern closely.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 11 (KT 3.3): Crown, Papacy, William II Rufus & Archbishop Anselm
  // ==========================================================================
  {
    id: 'lesson_3_3',
    num: '11',
    ktNum: 3,
    prefix: 'KT 3.3',
    thematic_strand: 'Church, Papacy & Monasticism',
    title: 'KT 3.3: Crown, Papacy, William II Rufus & Archbishop Anselm',
    enquiry: 'Why did harmonious Crown–Papacy partnership under William I collapse into fierce conflict under William II Rufus?',
    datesBadge: '1073–c1100',
    topicLabel: 'Part 3 (KT3): The Norman Church and monasticism',
    specification_anchor:
      '3.3 Relations with the Papacy under William I and William II (William Rufus), Ranulf Flambard, and royal exploitation of Church vacancies; Archbishop Anselm, the Council of Rockingham (1095), and the Investiture Controversy over royal power versus papal authority.',
    learning_objective:
      'Compare relations with the Papacy under William I and William II Rufus, including Ranulf Flambard’s exploitation of Church vacancies, Archbishop Anselm, the 1095 Council of Rockingham, and the Investiture Controversy.',
    banner_image: '/images/aqa_norman_england/l11_council_rockingham_king_bishops.jpg',
    banner_caption:
      'Rockingham Castle’s hilltop gatehouse in Northamptonshire, where William II Rufus confronted Archbishop Anselm over papal authority at the March 1095 Council of Rockingham (Public Domain).',
    bridges: ['Gregory VII Pact', 'Rufus & Flambard', 'Anselm 1093', 'Rockingham 1095', 'Investiture Clash'],
    stages: [
      {
        stage: 1,
        date: '1073–1087',
        title: 'William I & Pope Gregory VII: Firm Royal Boundaries',
        tag: '⚖️ CROWN & PAPACY',
        actor: 'King William I & Pope Gregory VII',
        trigger: 'Reforming Pope Gregory VII pushed for supreme Church power—yet respected William I while drawing firm lines.',
        desc: 'Relations with the Papacy • William I • Pope Gregory VII • royal power',
        connective:
          'Established clear royal control over English bishops and papal letters long before Rufus inherited the throne.',
        question: 'How did William I manage the Papacy while guarding royal power?',
        level_4:
          'William I kept warm Relations with the Papacy by backing Lanfranc’s moral reforms and paying Peter’s Pence, yet firmly rejected Pope Gregory VII’s demand for feudal homage and barred papal letters or excommunications without royal consent.',
        image: '/images/aqa_norman_england/l04_william_great_seal.jpg',
        image_alt: 'Wax Great Seal of King William I showing him enthroned holding sword and orb',
        caption:
          'Great Seal of William I, representing the royal sovereignty William guarded carefully even against reforming Pope Gregory VII (Public Domain).',
        vss_photo: true,
        vss_stat: '1080 Letter • Refused Feudal Homage',
        vss_html:
          '<strong>Relations with the Papacy</strong> stayed respectful under <strong>William I</strong>, who paid Peter’s Pence yet rejected papal homage and guarded <strong>royal power</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Under <strong>William I</strong>, <strong>Relations with the Papacy</strong> remained polite yet fiercely guarded. In 1073 assertive reformer Pope Gregory VII launched the Gregorian Reform—demanding popes outrank kings, ending lay appointment of bishops (lay investiture), and freeing the Church completely from royal taxes. In 1080 Gregory even demanded King William kneel as a feudal vassal of Rome.',
          '<span class="para-ref">[1.2]</span> William answered firmly without sparking war. He promised to pay England’s traditional tax, Peter’s Pence, yet refused homage flatly because past English kings never bowed to Rome. Furthermore, William enforced strict royal customs: no pope could be recognised, no papal letter read, and no English baron excommunicated without royal permission. Gregory yielded silently because William and Lanfranc delivered real moral reform.',
        ],
      },
      {
        stage: 2,
        date: '1087–1093',
        title: 'William II Rufus, Ranulf Flambard & Church Vacancies',
        tag: '💸 VACANCY EXPLOITATION',
        actor: 'William II Rufus & Ranulf Flambard',
        trigger: 'After Lanfranc died in 1089, William Rufus left Canterbury empty for four years to pocket its vast rents.',
        desc: 'William II • William Rufus • Ranulf Flambard • royal exploitation • Church vacancies',
        connective:
          'Turned royal-Church cooperation into angry financial extortion, shocking monks and provoking confrontation with Rome.',
        question: 'How did William II Rufus and Ranulf Flambard exploit the English Church?',
        level_4:
          'After Lanfranc died in 1089, William II (William Rufus) and minister Ranulf Flambard carried out ruthless royal exploitation of Church vacancies—leaving Canterbury and major abbeys empty for years to seize their rents and sell offices.',
        image: '/images/aqa_norman_england/ki_william_rufus.jpg',
        image_alt: 'Thirteenth-century illuminated manuscript portrait of King William II Rufus holding a model church by Matthew Paris',
        caption:
          'King William II Rufus depicted in Matthew Paris’s Historia Anglorum (c1250)—monastic chroniclers bitterly remembered his raids on vacant bishoprics (Public Domain).',
        vss_photo: true,
        vss_stat: '1089–1093 • Canterbury Left Empty',
        vss_html:
          'Under <strong>William II</strong> (<strong>William Rufus</strong>), clerk <strong>Ranulf Flambard</strong> drove harsh <strong>royal exploitation</strong> of <strong>Church vacancies</strong> for cash.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Harmony shattered after Archbishop Lanfranc died in May 1089. Unlike his pious father, irreverent <strong>William II</strong> (<strong>William Rufus</strong>) cared little for church reform or papal approval. Needing silver urgently for mercenaries and Normandy campaigns, Rufus teamed up with clever, unscrupulous clerk <strong>Ranulf Flambard</strong>—who treated England’s wealthy bishoprics and abbeys as royal milk cows.',
          '<span class="para-ref">[2.2]</span> Flambard perfected systematic <strong>royal exploitation</strong> of <strong>Church vacancies</strong>. Whenever a bishop or abbot died, Rufus left the post empty for months or years. Even in 1088, Rufus dragged rebel Bishop William of St Calais before a king’s secular court—rejecting clerical immunity long before Anselm arrived. Meanwhile royal bailiffs stripped manor profits into Winchester’s treasury, leaving Canterbury and wealthy houses like Durham exploited for cash.',
        ],
      },
      {
        stage: 3,
        date: '1093–1094',
        title: 'Anselm Becomes Reluctant Archbishop of Canterbury',
        tag: '🕊️ SCHOLAR VS KING',
        actor: 'Archbishop Anselm & William II Rufus',
        trigger: 'Terrified of dying during sudden 1093 sickness, Rufus forced gentle scholar Anselm onto Canterbury’s throne—then instantly regretted it.',
        desc: 'Archbishop Anselm • Bec Abbey • 1093 • papal authority • royal power',
        connective:
          'Paired an unyielding Gregorian reformer against an arrogant warrior king—making a clash inevitable.',
        question: 'Why did forcing Archbishop Anselm into Canterbury anger William II?',
        level_4:
          'Believing he was dying in 1093, Rufus forced reluctant Bec scholar Anselm to become Archbishop of Canterbury; once recovered, Rufus demanded huge bribes and barred Anselm from fetching his sacred pallium from Pope Urban II.',
        image: '/images/aqa_norman_england/ki_anselm_canterbury.jpg',
        image_alt: 'Historical engraved profile portrait of Archbishop Anselm of Canterbury wearing clerical robes beside a bound book',
        caption:
          'Archbishop Anselm of Canterbury (1033–1109), brilliant Italian theologian forced onto Canterbury’s throne in 1093 who defied Rufus over papal authority (Public Domain).',
        vss_photo: true,
        vss_stat: '1093 Sickness • "Wild Bull & Old Sheep"',
        vss_html:
          'Appointed during Rufus’s 1093 panic, gentle scholar <strong>Archbishop Anselm</strong> clashed immediately with royal greed and recognised Pope Urban II.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> In March 1093, King William II fell desperately ill at Gloucester. Fearing eternal damnation for robbing churches, Rufus vowed reform—forcing weeping Italian scholar <strong>Archbishop Anselm</strong> of Bec Abbey to take Canterbury as bishops jammed the pastoral staff into his fist. Anselm warned he was a weak old sheep yoked to an untamed young bull.',
          '<span class="para-ref">[3.2]</span> Immediately after recovering, Rufus snapped back to old ways. Furious when Anselm offered just five hundred pounds instead of a massive gift—and demanded Rufus fill empty abbeys and hold reform synods—the king rejected Anselm’s gift coldly. Worse, Anselm insisted on travelling to collect his archbishop’s woollen pallium directly from reform Pope Urban II, whom Rufus refused to recognise.',
        ],
      },
      {
        stage: 4,
        date: 'March 1095',
        title: 'The Council of Rockingham (1095): King vs Pope',
        tag: '⚔️ ROCKINGHAM 1095',
        actor: 'William II Rufus, Anselm & English Bishops',
        trigger: 'At Rockingham Castle in 1095, Rufus ordered English bishops to condemn Anselm—yet lay barons respected Anselm’s courage.',
        desc: 'Council of Rockingham • 1095 • royal power • papal authority • Urban II',
        connective:
          'Exposed a bitter rift between royal-dependent Norman bishops and an archbishop loyal first to Rome.',
        question: 'What happened at the 1095 Council of Rockingham, and what did it reveal?',
        level_4:
          'At the March 1095 Council of Rockingham, Anselm refused to renounce Pope Urban II without losing office, declaring bishops owed spiritual obedience to Rome while Rufus demanded absolute royal power—forcing a tense stalemate.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Church–State Clash (1093–1100)',
          title: 'Tracing the Clash Between William II Rufus and Archbishop Anselm',
          default_index: 0,
          caption: 'Tap through the three phases from 1093’s forced appointment to 1095 Rockingham and exile.',
          steps: [
            {
              tab_label: '1. Recovery & Row (1093–94)',
              date: 'Money & Reform',
              badge: 'Immediate Rift',
              color: '#b45309',
              title: 'Recovering Health & Rejecting Reform',
              prose:
                'Once Rufus recovered, he refused to return Canterbury’s stolen rents, mocked Anselm’s modest 500-pound gift, and forbade him seeking his archbishop’s pallium from Pope Urban II.',
              so_what: 'Showed Rufus viewed archbishoprics as taxable royal property.',
            },
            {
              tab_label: '2. Rockingham (1095)',
              date: 'Castle Confrontation',
              badge: 'Royal vs Papal',
              color: '#b91c1c',
              title: 'The Council of Rockingham (March 1095)',
              prose:
                'Before bishops and barons, Rufus demanded Anselm obey royal custom above Rome. Dependent Norman bishops urged Anselm to cave in—yet barons refused to condemn their primate, forcing Rufus into truce.',
              so_what: 'Proved even harsh Norman barons respected spiritual law against royal bullying.',
            },
            {
              tab_label: '3. Exile & Investiture',
              date: '1097–c1100',
              badge: 'Continental Stand',
              color: '#6d28d9',
              title: 'Exile, Rome & The Investiture Controversy',
              prose:
                'Rufus secretly got a papal legate to fetch Urban’s pallium, yet soon harried Anselm over poor knight quotas in Wales until Anselm sailed into exile (1097–1100)—absorbing Rome’s strict Investiture Controversy bans.',
              so_what: 'Set up bitter battles over lay investiture lasting past Rufus’s 1100 death.',
            },
          ],
        },
        vss_stat: 'March 1095 • Bishops Split vs Barons',
        vss_html:
          'At the <strong>Council of Rockingham</strong> (<strong>1095</strong>), Rufus and Anselm deadlocked over <strong>royal power</strong> versus <strong>papal authority</strong>.',
        svgConfig: {
          type: 'balance',
          kicker: '1095 COUNCIL OF ROCKINGHAM CLASH',
          leftTitle: 'KING WILLIAM II RUFUS',
          leftPoints: [
            'No pope named without king',
            'Royal custom rules bishops',
            'Seize vacant abbey rents',
          ],
          rightTitle: 'ARCHBISHOP ANSELM',
          rightPoints: [
            'Spiritual loyalty owes to Rome',
            'Only Pope gives the pallium',
            'Stop simony & hold synods',
          ],
        },
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Tensions boiled over at the <strong>Council of Rockingham</strong> in March <strong>1095</strong> over <strong>royal power</strong> versus <strong>papal authority</strong>. Summoning bishops and lay barons to his Northamptonshire castle, Rufus accused Anselm of treason for obeying Pope Urban II without consent. The king insisted subjects could recognise a pope only if he picked him first.',
          '<span class="para-ref">[4.2]</span> Calmly defending <strong>papal authority</strong>, Anselm replied he rendered taxes and land service to Caesar, yet owed spiritual obedience straight to St Peter’s successor in Rome. Surprisingly, while royal-appointed Norman bishops urged Anselm to submit, lay barons refused to strip an archbishop’s office—leaving Rufus furious and outmanoeuvred into an uneasy truce.',
        ],
      },
      {
        stage: 5,
        date: '1097–c1100',
        title: 'Anselm’s Exile & The Investiture Controversy',
        tag: '⚖️ INVESTITURE CLASH',
        actor: 'Anselm, Pope Urban II & King William II',
        trigger: 'Harried by Rufus over knight service in Wales, Anselm fled to Rome in 1097—returning after 1100 determined to ban royal investiture.',
        desc: 'Investiture Controversy • exile • Ranulf Flambard • 1097–1100',
        connective:
          'Turned a personal English quarrel into part of Europe’s widest struggle over whether kings or popes chose bishops.',
        question: 'How did Anselm’s exile spark Europe’s Investiture Controversy debate?',
        level_4:
          'Driven into exile in 1097 as Rufus rewarded Ranulf Flambard with Durham, Anselm attended papal councils condemning lay investiture (kings handing ring and staff to bishops), sparking the wider Investiture Controversy after 1100.',
        image: '/images/aqa_norman_england/l04_rufus_stone.jpg',
        image_alt: 'Memorial stone in the New Forest marking the death of William II Rufus in August 1100',
        caption:
          'The Rufus Stone in Hampshire’s New Forest—Rufus’s death in August 1100 ended his seizure of Canterbury revenues and allowed Anselm to return from exile (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: '1097–1100 Exile • Ring & Staff Debate',
        vss_html:
          'Exiled in 1097 while Rufus enriched Flambard, Anselm joined Rome’s <strong>Investiture Controversy</strong> challenging kings’ right to invest bishops.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Stalemate could not last. Though Rufus quietly recognised Urban II to obtain the pallium himself, he soon hauled Anselm into court claiming his Canterbury knights in Wales were poorly equipped. Tired of constant bullying and empty abbeys, Anselm sailed into voluntary exile in 1097. Rufus promptly reclaimed Canterbury’s income and rewarded Flambard with Durham in 1099.',
          '<span class="para-ref">[5.2]</span> Living in Rome and Lyons until c1100, Anselm joined Europe’s roaring <strong>Investiture Controversy</strong>. Papal councils strictly banned lay kings from "investing" new bishops with their sacred ring and staff or taking feudal homage from priests. When Rufus died in the New Forest in August 1100, Henry I recalled Anselm—yet bitter debate continued.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Silver Penny of William II Rufus Minting Royal Authority',
        type: 'image',
        image: '/images/aqa_norman_england/l04_william_rufus_penny.jpg',
        image_alt: 'Silver coin displaying crowned facing bust of King William II Rufus',
        caption:
          'Silver penny of William II Rufus, symbolising the royal treasury demands that drove Ranulf Flambard’s raids on Church vacancies (CC BY-SA 4.0).',
        provenance: 'Contemporary royal silver coin of King William II (1087–1100).',
        question_badge: 'Financial Motive',
        question: 'How does Source A connect to William II Rufus’s clash with the Norman Church?',
        model_answer:
          'Source A reflects Rufus’s constant demand for royal silver to pay mercenaries and Normandy campaigns, which drove him and Ranulf Flambard to keep Canterbury and abbeys vacant and squeeze Anselm for cash.',
        context:
          'In 1096 Anselm had to strip cathedral gold plate just to help Rufus raise 10,000 marks to lease Normandy.',
        discussion_prompt:
          'Was William II Rufus’s clash with Anselm driven mainly by money, or by principles of royal supremacy?',
      },
      {
        letter: 'B',
        title: 'Canterbury Cathedral: Anselm’s Contested Seat (1093–1100)',
        type: 'image',
        image: '/images/aqa_norman_england/l09_canterbury_cathedral.jpg',
        image_alt: 'Exterior view of Canterbury Cathedral stone nave and central tower in Kent',
        caption:
          'Canterbury Cathedral, England’s senior archbishopric—left empty for four years by Rufus (1089–93) and stripped of revenues again during Anselm’s 1097–1100 exile (CC BY-SA 4.0).',
        provenance: 'Primary seat of the Archbishops of Canterbury in Kent.',
        question_badge: 'Institutional Stakes',
        question: 'Why was control over Source B’s archbishopric such high political stakes for both king and Pope?',
        model_answer:
          'Source B housed England’s richest church estates, sixty royal knight fees, and the sole authority to crown English kings—meaning neither William II nor Pope Urban II could afford an enemy holding Canterbury.',
        context:
          'Whoever held Canterbury controlled synods, royal coronations, and vast Kentish revenues.',
        discussion_prompt:
          'Why did William I and William II guard royal control over Canterbury far more fiercely than smaller bishoprics?',
      },
      {
        letter: 'C',
        title: 'King William I’s Famous Three-Point Reply to Pope Gregory VII (1080)',
        type: 'text',
        quote:
          'Your legate Hubert bade me do fealty to you and your successors, and think better concerning the money my predecessors sent to Rome. One I agreed to; the other I did not agree to. I refused to do fealty, nor will I, because I never promised it, nor do I find my predecessors ever did it to yours.',
        provenance:
          'Adapted from King William I’s authentic 1080 Latin letter to Pope Gregory VII.',
        question_badge: 'Royal Independence',
        question: 'How does Source C explain why William I avoided the bitter conflict William II later suffered?',
        model_answer:
          'Source C shows William I kept cordial relations by honouring traditional cash gifts (Peter’s Pence) and backing moral reform, while drawing calm, consistent legal boundaries against papal interference.',
        context:
          'Gregory VII respected William’s honesty and moral standards so much he chose not to excommunicate England.',
        discussion_prompt:
          'Compare William I’s polite firmness in Source C with Rufus’s open bullying of Anselm at Rockingham.',
      },
      {
        letter: 'D',
        title: 'Eadmer Describes Anselm at the Council of Rockingham (March 1095)',
        type: 'text',
        quote:
          'In the things that are God’s I will render obedience to the Vicar of St Peter; in the things belonging to the earthly dignity of my Lord the King, I will render faithful counsel and help. The bishops urged Anselm to submit to the king’s will, yet the noble barons refused to condemn their father and archbishop.',
        provenance:
          'Adapted from Historia Novorum by Eadmer, Canterbury monk and Anselm’s eyewitness companion at Rockingham (1095).',
        question_badge: 'Eyewitness Account',
        question: 'What does Source D reveal about divided loyalties inside England at the 1095 Council of Rockingham?',
        model_answer:
          'Source D reveals that royal-appointed bishops feared Rufus enough to back royal supremacy, whereas lay Norman barons respected Anselm’s spiritual stand and refused to condemn him.',
        context:
          'Eadmer sat beside Anselm throughout the tense Rockingham debates and wrote England’s fullest account of his struggles.',
        discussion_prompt:
          'Why did Norman bishops side with King Rufus at Rockingham while lay barons stayed fairer to Anselm?',
      },
      {
        letter: 'E',
        title: 'The Anglo-Saxon Chronicle Condemns Ranulf Flambard’s Vacancies (1099–1100)',
        type: 'text',
        quote:
          'In his days all right fell down and all wrong rose up before God and before the world. God’s churches he humbled, and all the bishoprics and abbacies whose holders died he either sold for money or kept in his own hand and set to rent; for he would be the heir of every man, clerk and layman alike.',
        provenance:
          'Adapted from the Peterborough Chronicle (MS E) entry for 1100 describing William II Rufus and Ranulf Flambard.',
        question_badge: 'Monastic Indictment',
        question: 'What does Source E tell us about how Flambard’s policies affected the wider English Church?',
        model_answer:
          'Source E proves Ranulf Flambard’s vacancy policies shocked clergy by treating sacred abbeys and bishoprics like taxable inheritances—leaving posts empty or selling them for royal cash.',
        context:
          'When Henry I took power in August 1100, his first popular move was locking Flambard inside the White Tower.',
        discussion_prompt:
          'Why was Flambard’s exploitation of Church vacancies even harder for clergy to bear than William I’s stern control?',
      },
    ],
    vocab: [
      { term: 'Pope Gregory VII', definition: 'Assertive reforming Pope (1073–85) who challenged kings’ control over bishops while respecting William I.' },
      { term: 'Peter’s Pence', definition: 'Traditional annual English penny-per-hearth gift sent to the Pope in Rome, paid loyally by William I.' },
      { term: 'Church vacancies', definition: 'Keeping deceased bishops’ or abbots’ posts empty so the king could pocket their rich estate rents.' },
      { term: 'Ranulf Flambard', definition: 'William II Rufus’s financial minister who sold Church posts and squeezed vacant abbey incomes.' },
      { term: 'Archbishop Anselm', definition: 'Pious Italian scholar appointed Archbishop of Canterbury in 1093 who defied Rufus over papal authority.' },
      { term: 'Pallium', definition: 'Sacred white woollen band granted by the Pope confirming an archbishop’s spiritual authority.' },
      { term: 'Council of Rockingham', definition: 'Tense March 1095 assembly where Rufus and Anselm clashed over royal power versus papal authority.' },
      { term: 'Investiture Controversy', definition: 'European-wide conflict over whether kings or popes held the right to invest new bishops with ring and staff.' },
    ],
    vocab_cloze_text:
      'While William I paid [Peter’s Pence] and kept firm bounds with [Pope Gregory VII], William II and [Ranulf Flambard] profited from empty [Church vacancies]. Forced onto Canterbury in 1093, [Archbishop Anselm] sought his [Pallium] from Rome—sparking the 1095 [Council of Rockingham] and Europe’s [Investiture Controversy].',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'Roughly what proportion of English land did the Church own in the 1086 Domesday Book?', answer: 'Around one quarter (26%)', explanation: 'Bishops and abbeys formed giant feudal landowners owing knights and advice.' },
        { stage: 2, question: 'Why did Normans demolish almost every Anglo-Saxon cathedral between 1070 and 1100?', answer: 'To build monumental Norman stone cathedrals', explanation: 'Grand buildings at Canterbury, Durham, and Ely displayed faith and Norman power.' },
        { stage: 3, question: 'What arch shape and geometric doorway pattern characterised Romanesque architecture?', answer: 'Rounded arches and chevron zigzags', explanation: 'Heavy semicircular arches and thick cylindrical piers defined Romanesque design.' },
        { stage: 4, question: 'Which new regional Church officials inspected local English parish priests yearly?', answer: 'Archdeacons', explanation: 'Archdeacons enforced Lanfranc’s reforms inside county deaneries.' },
        { stage: 5, question: 'Which language replaced Old English across Norman cathedral school classrooms?', answer: 'Latin', explanation: 'Cathedral schools trained literate boys in Latin grammar and Canon Law.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'Which reforming Pope demanded in 1080 that King William I swear feudal homage to Rome?', options: ['Pope Gregory VII', 'Pope Urban II', 'Pope Innocent III', 'Pope Alexander II'], a: 'Pope Gregory VII', explanation: 'Gregory VII sought supreme papal authority over secular monarchs.' },
      { stage: 1, q: 'How did William I respond to Gregory VII’s 1080 demand for feudal homage?', options: ['He refused homage firmly while continuing Peter’s Pence', 'He knelt in Rome immediately', 'He banned Christianity in England', 'He sacked Archbishop Lanfranc'], a: 'He refused homage firmly while continuing Peter’s Pence', explanation: 'William rejected unprecedented papal vassalage while staying an orthodox reformer.' },
      { stage: 1, q: 'Which strict rules did William I enforce over papal letters and excommunications in England?', options: ['No pope recognised or papal letter read without royal permission', 'Any baron could read papal decrees freely', 'Sheriffs ignored all royal writs', 'Archdeacons elected popes'], a: 'No pope recognised or papal letter read without royal permission', explanation: 'Royal customs kept Crown supremacy intact over English bishops.' },
      { stage: 1, q: 'Why did Pope Gregory VII tolerate William I’s independence without launching war?', options: ['William and Lanfranc delivered genuine moral Church reforms', 'Normandy invaded Rome', 'England had zero wealth', 'Lanfranc resigned in 1075'], a: 'William and Lanfranc delivered genuine moral Church reforms', explanation: 'Pragmatic cooperation brought real progress against simony and married clergy.' },
      { stage: 2, q: 'After Archbishop Lanfranc died in 1089, how long did William II Rufus leave Canterbury empty?', options: ['Nearly four years', 'Two weeks', 'Twenty years', 'One month'], a: 'Nearly four years', explanation: 'Rufus kept Canterbury vacant until 1093 to pocket its vast revenues.' },
      { stage: 2, q: 'Who orchestrated William II Rufus’s exploitation of vacant bishoprics and abbeys?', options: ['Ranulf Flambard', 'Bishop Wulfstan', 'Earl Waltheof', 'Abbot Turold'], a: 'Ranulf Flambard', explanation: 'Flambard left posts empty or sold them to fund Rufus’s armies.' },
      { stage: 2, q: 'How did Rufus turn Church vacancies into royal cash?', options: ['Royal bailiffs collected abbey rents and taxed church tenants into Winchester’s treasury', 'Monks minted bronze statues', 'Peasants bought abbey roofs', 'Rome paid Rufus gold'], a: 'Royal bailiffs collected abbey rents and taxed church tenants into Winchester’s treasury', explanation: 'Leaving bishoprics empty functioned like perpetual feudal relief.' },
      { stage: 2, q: 'Which rich bishopric did Rufus grant to despised minister Ranulf Flambard in 1099?', options: ['Durham', 'Winchester', 'Canterbury', 'Exeter'], a: 'Durham', explanation: 'Flambard bought Durham for massive cash before Henry I jailed him in 1100.' },
      { stage: 3, q: 'What event frightened Rufus into appointing Anselm Archbishop of Canterbury in March 1093?', options: ['Falling desperately ill at Gloucester and fearing hell', 'Losing the Battle of Rochester', 'A Danish invasion at York', 'A papal crusade against London'], a: 'Falling desperately ill at Gloucester and fearing hell', explanation: 'Terrified of death, Rufus promised to mend Church abuses and named Anselm.' },
      { stage: 3, q: 'Where had Italian scholar Anselm served as abbot before becoming Archbishop of Canterbury?', options: ['Bec Abbey in Normandy', 'Caen', 'Cluny', 'Peterborough'], a: 'Bec Abbey in Normandy', explanation: 'Anselm succeeded Lanfranc as renowned scholar and abbot at Bec.' },
      { stage: 3, q: 'Why did Anselm compare himself and Rufus to "an old sheep yoked to an untamed young bull"?', options: ['Rufus robbed churches and rejected reform synods', 'They owned sheep farms in Kent', 'Anselm liked hunting boar', 'Rufus wanted to become a monk'], a: 'Rufus robbed churches and rejected reform synods', explanation: 'Once Rufus recovered health, harmony collapsed immediately.' },
      { stage: 3, q: 'What sacred woollen symbol did Anselm insist on collecting from Pope Urban II?', options: ['The archbishop’s pallium', 'The Great Seal', 'A golden sword', 'Domesday scrolls'], a: 'The archbishop’s pallium', explanation: 'Rufus claimed Anselm broke royal custom by recognising Urban II without royal approval.' },
      { stage: 4, q: 'Where did William II Rufus and Archbishop Anselm clash dramatically in March 1095?', options: ['Council of Rockingham', 'Accord of Winchester', 'Oath of Salisbury', 'Synod of Ely'], a: 'Council of Rockingham', explanation: 'Rockingham Castle hosted the dramatic showdown over royal power versus papal authority.' },
      { stage: 4, q: 'How did royal-appointed Norman bishops react toward Anselm at Rockingham in 1095?', options: ['They urged Anselm to submit to King William II', 'They crowned Anselm king', 'They sailed to Normandy with Odo', 'They excommunicated Rufus'], a: 'They urged Anselm to submit to King William II', explanation: 'Bishops owed their wealth and lands to royal patronage and feared Rufus.' },
      { stage: 4, q: 'Who surprisingly blocked Rufus from stripping Anselm’s office at Rockingham?', options: ['Lay Norman barons refusing to condemn their primate', 'Welsh rebels', 'Danish sailors', 'Flambard’s clerks'], a: 'Lay Norman barons refusing to condemn their primate', explanation: 'Barons respected Anselm’s spiritual integrity against naked royal coercion.' },
      { stage: 4, q: 'What core principle did Anselm declare at the 1095 Council of Rockingham?', options: ['Taxes to Caesar, yet spiritual obedience straight to Rome', 'Bishops should pay zero taxes ever', 'Monks should govern castles', 'Latin must replace French'], a: 'Taxes to Caesar, yet spiritual obedience straight to Rome', explanation: 'Anselm separated earthly feudal service from higher spiritual loyalty to Rome.' },
      { stage: 5, q: 'What drove Archbishop Anselm into voluntary exile in 1097 until 1100?', options: ['Constant bullying, empty abbeys, and poorly equipped Wales knights', 'Exeter citizens drove him out', 'Pope Urban II fired him', 'He retired to farm in Norfolk'], a: 'Constant bullying, empty abbeys, and poorly equipped Wales knights', explanation: 'Leaving England let Rufus seize Canterbury’s rents once more.' },
      { stage: 5, q: 'What central European dispute did Anselm embrace while exiled in Rome between 1097 and 1100?', options: ['The Investiture Controversy', 'The Harrying of the North', 'The Forest Law revolt', 'The Battle of Stamford Bridge'], a: 'The Investiture Controversy', explanation: 'Rome banned kings from investing bishops with ring and staff or taking clerical homage.' },
      { stage: 5, q: 'Which two sacred symbols did popes forbid kings from handing to new bishops during the Investiture Controversy?', options: ['Pastoral ring and staff', 'Crown and orb', 'Sword and shield', 'Domesday seal and writ'], a: 'Pastoral ring and staff', explanation: 'Ring and staff symbolised spiritual office conferred only by God and the Church.' },
      { stage: 5, q: 'Which 1100 event allowed Anselm to return swiftly from exile to Canterbury?', options: ['Rufus died in the New Forest in August 1100', 'Victory at Hastings', 'Burning of Caen Abbey', 'Odo’s 1088 surrender'], a: 'Rufus died in the New Forest in August 1100', explanation: 'New king Henry I immediately recalled Anselm and jailed Ranulf Flambard.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about relations between the Norman kings and the Papacy (1066–c1100)? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern political survey of medieval kingship (2021)',
          text: 'Conflict between English kings and the Papacy was unavoidable from 1066 onward. Both William I and William II Rufus treated the Church purely as a source of royal profit, sparking continuous hostility with Rome.',
        },
        tier_l1:
          'Interpretation A says William I and Rufus always fought the Pope for money. Actually William I worked well with Pope Gregory VII and Lanfranc, while Rufus and Flambard fought Anselm.',
        tier_l2:
          'Interpretation A is convincing about William II Rufus’s reign after 1089, when Ranulf Flambard exploited vacant bishoprics for cash and Rufus clashed bitterly with Anselm at the 1095 Council of Rockingham. However, claiming conflict was continuous from 1066 is unconvincing because William I fought under a papal banner, backed Lanfranc’s moral reforms, paid Peter’s Pence, and avoided clash with Gregory VII.',
        tier_l4:
          '<p>Interpretation A is strongly convincing regarding the sharp deterioration in Crown–Papacy relations under William II Rufus after 1089. Once Lanfranc died, Rufus abandoned his father’s reform alliance and teamed up with clerk Ranulf Flambard to squeeze the Church financially—keeping Canterbury vacant for nearly four years to pocket its rents and practising simony. Forced in 1093 illness to appoint pious Bec scholar Anselm, recovered Rufus demanded huge cash gifts, blocked reform synods, clashed fiercely over papal authority at the 1095 Council of Rockingham, and drove Anselm into 1097 exile.</p><p>However, Interpretation A’s claim that William I also treated the Church purely for profit and sparked continuous papal hostility from 1066 is thoroughly unconvincing. William I won Pope Alexander II’s consecrated banner in 1066 partly by promising genuine Church renewal. Once secure in 1070, William worked harmoniously with Archbishop Lanfranc—holding national councils, banning simony and pluralism, creating separate Church courts, and paying traditional Peter’s Pence faithfully.</p><p>Even when assertive Pope Gregory VII demanded feudal homage in 1080, William’s polite written refusal—paired with strict royal control over papal letters—avoided open conflict precisely because Rome respected his moral reform sincerity. Thus, Crown–Papacy conflict was not constant from 1066, erupting only when Rufus’s greed collided with Anselm and Rome’s Investiture decrees.</p>',
      },
      q2: {
        question: 'Explain what was important about the 1095 Council of Rockingham for Crown–Church relations. [8 marks]',
        tier_l1:
          'The Council of Rockingham was important because William Rufus and Anselm argued over Pope Urban II and Anselm refused to give up papal authority.',
        tier_l2:
          'The 1095 Council of Rockingham was important because Anselm openly defied King William II by placing spiritual obedience to Pope Urban II above royal customs, exposing a split between timid Norman bishops and supportive lay barons. It deepened the rift leading to Anselm’s 1097 exile and England’s wider Investiture Controversy.',
        tier_l4:
          '<p>The March 1095 Council of Rockingham was critically important because it brought the unspoken clash between royal power and rising papal authority into dramatic public view. Under William I, royal customs barring bishops from recognising popes without royal consent had worked smoothly alongside Lanfranc. By demanding to travel for his archbishop’s pallium from Pope Urban II—whom William II Rufus refused to acknowledge—Archbishop Anselm forced an unprecedented constitutional test at Rockingham Castle.</p><p>Equally important, Rockingham exposed deep divisions inside England’s ruling class. When Rufus accused Anselm of treason, Anselm calmly separated earthly royal dues from spiritual obedience owed solely to Rome. While royal-appointed Norman bishops urged Anselm to cave in to the king, lay Norman barons refused to condemn their primate—forcing fierce Rufus into a frustrating truce rather than instant dismissal.</p><p>Although Rufus temporarily manoeuvred to fetch Urban’s pallium himself, Rockingham’s unresolved clash over sovereignty hardened both sides—driving Anselm into 1097–1100 exile in Rome and pulling England directly into Europe’s bitter Investiture Controversy after 1100.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which relations between Norman kings and the Church changed between 1066 and c1100. [8 marks]',
        tier_l1:
          'William I and Lanfranc got along well, even when Gregory VII asked for homage in 1080. After Lanfranc died in 1089, William II and Ranulf Flambard robbed empty churches and clashed with Anselm at Rockingham.',
        tier_l2:
          'Between 1066 and 1087 William I maintained warm reform partnership with Lanfranc and Pope Gregory VII while firmly guarding royal boundaries. After Lanfranc’s 1089 death, however, William II Rufus and Ranulf Flambard exploited Church vacancies for cash, provoking fierce clashes with Archbishop Anselm at the 1095 Council of Rockingham and the 1097–1100 Investiture exile.',
        tier_l4:
          '<p>Between 1066 and 1087, relations between the Crown and Church ran on firm yet cooperative rails. Having sailed under Pope Alexander II’s banner, King William I partnered closely with Archbishop Lanfranc from 1070 to clean up simony and pluralism, establish Church courts, and pay Peter’s Pence. Even when reforming Pope Gregory VII demanded feudal homage in 1080, William’s polite refusal alongside genuine moral reform preserved peace with Rome.</p><p>Everything changed abruptly after Lanfranc died in May 1089. Needing silver for wars, King William II Rufus and finance minister Ranulf Flambard practised blatant royal exploitation of Church vacancies—leaving Canterbury empty nearly four years to confiscate rents. Though panicking illness in 1093 made Rufus force pious scholar Anselm into Canterbury, recovered Rufus immediately rejected reform synods and demanded money.</p><p>Conflict escalated sharply at the March 1095 Council of Rockingham when Anselm asserted Pope Urban II’s spiritual authority over royal customs. Harried again in 1097, Anselm fled into exile in Rome, embracing papal bans on royal investiture and turning Rufus’s greed into England’s full Investiture Controversy by c1100.</p>',
      },
    },
    four_corners: {
      prompt: 'Who bore the GREATEST blame for the Crown–Church breakdown under William II Rufus?',
      corners: [
        { label: 'William Rufus’s Greed', summary: 'Kept Canterbury empty four years, broke 1093 vows, and bullied Anselm.' },
        { label: 'Ranulf Flambard', summary: 'Designed systematic vacancy extortion and simony for royal war silver.' },
        { label: 'Roman Papal Claims', summary: 'Gregorian and Investiture decrees challenged ancient Norman royal customs.' },
        { label: 'Anselm’s Unbending Stand', summary: 'Refused royal compromise on Urban II and knight quotas like Lanfranc gave.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 12 (KT 3.4): Norman Monasticism, Cluniac Reform & Monastic Life
  // ==========================================================================
  {
    id: 'lesson_3_4',
    num: '12',
    ktNum: 3,
    prefix: 'KT 3.4',
    thematic_strand: 'Church, Papacy & Monasticism',
    title: 'KT 3.4: Norman Monasticism, Cluniac Orders & Monastic Life',
    enquiry: 'How did Norman rulers and monks transform English monasteries, learning, and Latin scholarship?',
    datesBadge: '1066–c1100',
    topicLabel: 'Part 3 (KT3): The Norman Church and monasticism',
    specification_anchor:
      '3.4 Monasticism: reform of English monasteries, replacement of Anglo-Saxon abbots, Benedictine houses, and Cluniac orders; Lanfranc’s Monastic Constitutions, monastic daily life, charity, learning, schools, and the shift to Latin usage.',
    learning_objective:
      'Explain the reform of English monasteries, replacement of Saxon abbots, growth of Benedictine and Cluniac orders, Lanfranc’s Monastic Constitutions, daily life, charity, schools, and Latin usage.',
    banner_image: '/images/aqa_norman_england/l12_cluny_abbey_monastic.jpg',
    banner_caption:
      'Romanesque octagonal bell tower rising above Cluny Abbey in Burgundy, France—mother house inspiring England’s Cluniac priories at Lewes and Castle Acre (CC BY-SA 3.0).',
    bridges: ['Saxon Abbots', 'Cluniac Wave', 'Lanfranc’s Rules', 'Daily Routine', 'Schools & Latin'],
    stages: [
      {
        stage: 1,
        date: '1066–1086',
        title: 'Reform of Monasteries & Replacement of Anglo-Saxon Abbots',
        tag: '🏛️ ABBEY TAKEOVER',
        actor: 'Norman Abbots, Glastonbury Monks & King William I',
        trigger: 'Because old English abbeys backed rebels like Hereward, Normans replaced Saxon abbots—sometimes amid bloodshed.',
        desc: 'Monasticism • reform of English monasteries • replacement of Anglo-Saxon abbots • Glastonbury',
        connective:
          'Purged rebel abbey sanctuaries while bringing strict continental discipline and new building waves.',
        question: 'Why did the reform of English monasteries trigger clashes with Anglo-Saxon monks?',
        level_4:
          'Norman reform of English monasteries drove a rapid replacement of Anglo-Saxon abbots after abbeys like Ely and Peterborough resisted conquest; clashes flared—notably at Glastonbury in 1083—when French abbots changed chants and strict routines.',
        image: '/images/aqa_norman_england/l04_crowland_abbey.jpg',
        image_alt: 'Weathered medieval limestone arches and nave walls of Crowland Abbey in Lincolnshire',
        caption:
          'Crowland Abbey ruins in the Fens—one of many ancient English Benedictine monasteries caught between Saxon resistance and Norman reform (CC BY-SA 4.0).',
        vss_photo: true,
        vss_stat: '35+ Abbots Replaced • 1083 Glastonbury Riot',
        vss_html:
          'Norman <strong>Monasticism</strong> drove the <strong>reform of English monasteries</strong> and <strong>replacement of Anglo-Saxon abbots</strong>—sparking resistance like Glastonbury (1083).',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before 1066, around sixty English monasteries followed loose Benedictine rules—and many had turned into centres of stubborn patriotism. Abbots fought at Hastings, sheltered Hereward at Ely, and guarded English relics. Determined on the <strong>reform of English monasteries</strong> and tighter royal loyalty, William and Lanfranc carried out a swift <strong>replacement of Anglo-Saxon abbots</strong>; by 1087 only three native abbots survived.',
          '<span class="para-ref">[1.2]</span> Bringing Norman monks from Caen or Bec into ancient English cloisters often sparked bitter resentment. At Glastonbury Abbey in 1083, fiery Norman Abbot Thurstan ordered English monks to abandon familiar Gregorian chant for harsher continental singing. When monks refused, Thurstan’s soldiers shot arrows from the gallery—killing three monks beside the altar before William banished him.',
        ],
      },
      {
        stage: 2,
        date: '1077–c1100',
        title: 'Growth of Benedictine Houses & Cluniac Orders',
        tag: '⛪ CLUNIAC REVIVAL',
        actor: 'William de Warenne, Gundrada & Cluniac Priors',
        trigger: 'Barons founded dozens of Benedictine houses and strict French Cluniac priories like Lewes and Castle Acre to pray for their souls.',
        desc: 'Benedictine houses • Cluniac orders • Lewes • Castle Acre Priory • Battle Abbey',
        connective:
          'Multiplied English monastic numbers dramatically while tying English priories straight to French mother abbeys.',
        question: 'Why did Benedictine houses and Cluniac orders expand rapidly after Hastings?',
        level_4:
          'Norman barons multiplied Benedictine houses—including Battle Abbey—and introduced strict Cluniac orders at Lewes (1077) and Castle Acre (c1089) to atone for conquest bloodshed, display wealth, and import pure Burgundian worship.',
        image: '/images/aqa_norman_england/he_2029_castle_acre_west_front.jpg',
        image_alt: 'Ornate tiered Romanesque blind arcading of Castle Acre Priory’s Barnack limestone West Front in Norfolk',
        caption:
          'Ornate Romanesque West Front of Castle Acre Priory, Norfolk (founded c1089 by the Warenne family), exemplifying grand Cluniac architecture in England (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: '60 -> 250+ Monasteries • Lewes & Castle Acre',
        vss_html:
          'Barons founded new <strong>Benedictine houses</strong> and French <strong>Cluniac orders</strong> (Lewes 1077, Castle Acre c1089) to pray for Norman souls.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Despite early clashes, Norman conquest triggered an extraordinary monastic revival—expanding England’s roughly sixty monasteries past two hundred and fifty houses. Haunted by guilt over Hastings bloodshed, king and barons sought prayers to save their souls from purgatory. They founded grand new <strong>Benedictine houses</strong> like Battle Abbey and turned cathedrals like Durham into monasteries.',
          '<span class="para-ref">[2.2]</span> Even more influential were new continental <strong>Cluniac orders</strong>. Inspired by Cluny Abbey in Burgundy—independent of local lords and famed for magnificent sung services—William de Warenne and Gundrada founded England’s first Cluniac priory at Lewes in 1077. Soon daughter houses rose, including Norfolk’s ornate Castle Acre Priory around 1089.',
        ],
      },
      {
        stage: 3,
        date: '1077–c1100',
        title: 'Lanfranc’s Monastic Constitutions & Strict Discipline',
        tag: '📜 CONSTITUTIONS',
        actor: 'Archbishop Lanfranc & Choir Monks',
        trigger: 'Lanfranc wrote a clear handbook governing every prayer hour, garment, and silent rule inside English abbeys.',
        desc: 'Lanfranc’s Monastic Constitutions • Rule of St Benedict • obedience • silence',
        connective:
          'Standardised Benedictine practice across England so Saxon laxness gave way to disciplined continental devotion.',
        question: 'What did Lanfranc’s Monastic Constitutions change inside English abbeys?',
        level_4:
          'Issued around 1077 from Canterbury, Lanfranc’s Monastic Constitutions imposed uniform Benedictine discipline—setting strict schedules of eight daily prayer services, vows of poverty, chastity, silence, and obedience to abbots.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Inside the Norman Cloister',
          title: 'How Lanfranc’s Monastic Constitutions Structured Monks’ Daily Lives',
          default_index: 0,
          caption: 'Tap through daily liturgy, vows, and community service inside reformed abbeys.',
          steps: [
            {
              tab_label: '1. Constitutions & Vows',
              date: 'Canterbury 1077',
              badge: 'Strict Rule',
              color: '#6d28d9',
              title: 'Lanfranc’s Monastic Constitutions',
              prose:
                'Drawing from Cluny and Bec customs, Lanfranc’s Monastic Constitutions laid down exact rules for election, clothing, silence in cloisters, and strict obedience—eliminating private money and worldly feasting.',
              so_what: 'Standardised English monastic life cleanly on French reform lines.',
            },
            {
              tab_label: '2. Eight Daily Services',
              date: '2am Till Dusk',
              badge: 'Opus Dei',
              color: '#0369a1',
              title: 'The Horarium: Prayer, Work & Simple Meals',
              prose:
                'Rising around 2 a.m. for Matins, monks attended eight daily Latin services (Opus Dei) separated by cloister reading, copying books, or manual work, eating silent meals of fish, bread, and herbs in the refectory.',
              so_what: 'Turned monasteries into disciplined prayer engines for noble patrons.',
            },
            {
              tab_label: '3. Charity & Infirmary',
              date: 'Social Care',
              badge: 'Alms & Healing',
              color: '#047857',
              title: 'Monastic Charity, Hospitals & Hospitality',
              prose:
                'Outside the strict cloister, almoners gave leftover bread and worn habits to local poor beggars at the abbey gate, infirmarians grew medicinal herbs for sick travellers, and guests found warm lodging.',
              so_what: 'Provided England’s only regular welfare, healthcare, and traveller shelter.',
            },
          ],
        },
        vss_stat: '8 Daily Services • Strict Vows',
        vss_html:
          '<strong>Lanfranc’s Monastic Constitutions</strong> enforced strict silence, poverty, obedience, and eight daily Latin services across reformed houses.',
        svgConfig: {
          type: 'flow',
          kicker: 'LANFRANC’S MONASTIC REFORM MODEL',
          steps: [
            { label: 'Strict Constitutions', sub1: 'Poverty & silence vows', sub2: 'No private property' },
            { label: 'Eight Prayer Hours', sub1: 'Matins at ~2 a.m.', sub2: 'Chanted in Latin' },
            { label: 'Gatehouse Charity', sub1: 'Bread alms & herbs', sub2: 'Infirmary & guests' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[3.1]</span> To restore discipline after decades of lax English custom, Archbishop Lanfranc wrote <strong>Lanfranc’s Monastic Constitutions</strong> around 1077 for Christ Church Canterbury, rapidly copied across English abbeys. Blending the Rule of St Benedict with strict Cluniac practice, his handbook demanded total poverty, chastity, cloister silence with hand signs, and unquestioning obedience.',
          '<span class="para-ref">[3.2]</span> Constitutions stripped away personal comforts Saxon monks once kept, banning private pocket money, hunting dogs, and rich meat feasts outside the sickbay. Even abbots were inspected closely—ending aristocratic abbey picnics while dedicating communities cleanly to liturgical worship and prayer.',
        ],
      },
      {
        stage: 4,
        date: 'c1070–c1100',
        title: 'Monastic Daily Life, Charity & Healthcare',
        tag: '🍞 PRAYER & CHARITY',
        actor: 'Monks, Nuns, Almoners & Village Poor',
        trigger: 'Monks lived rigid hours from 2 a.m. prayers to silent meals while running gatehouse charity and infirmaries for the poor.',
        desc: 'monastic daily life • charity • infirmary • hospitality • nuns',
        connective:
          'Anchored medieval communities by offering prayers for souls, herbal medicine, and daily food for beggars.',
        question: 'How did monastic daily life serve both spiritual devotion and local communities?',
        level_4:
          'Monastic daily life revolved around eight Latin prayer services from 2 a.m., silent meals, and manual labour—paired with vital community charity distributing gatehouse alms to the poor, nursing sick travellers, and hosting pilgrims.',
        image: '/images/aqa_norman_england/l12_medieval_scriptorium_monk.jpg',
        image_alt: 'Illuminated manuscript portrait of Canterbury monk Eadwine the Scribe seated writing with quill and knife',
        caption:
          'Christ Church Canterbury monk Eadwine at work in the scriptorium—highlighting quiet scholarly daily life inside reformed Norman abbeys (Public Domain).',
        vss_photo: true,
        vss_stat: '2 a.m. Matins • Alms & Infirmaries',
        vss_html:
          '<strong>Monastic daily life</strong> balanced eight daily prayer services with gatehouse <strong>charity</strong>, herb infirmaries, and shelter for weary travellers.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Rigid clocks governed <strong>monastic daily life</strong>. Awakened around 2 a.m. by abbey bells, hooded monks filed down night stairs for candlelit Matins—completing eight Latin prayer offices before nightfall. Between services, monks spoke via hand signs inside the cloister, ate silent refectory meals of bread, beans, cheese, and fish, and attended daily Chapter meetings where rule-breakers were disciplined.',
          '<span class="para-ref">[4.2]</span> Yet monasteries never cut themselves off entirely from suffering neighbours. Gatehouse almoners handed surplus bread, ale, and old woollen habits in daily <strong>charity</strong> to hungry villagers and widows. Monastic infirmaries tended sick brothers and travellers using herbal gardens—exemplified at Cluniac Castle Acre Priory—while nuns in reformed houses taught noble girls and aided local women.',
        ],
      },
      {
        stage: 5,
        date: '1070–c1100',
        title: 'Monastic Learning, Schools & Shift to Latin Usage',
        tag: '✒️ SCRIPTORIA & LATIN',
        actor: 'Monastic Scribes, Chroniclers & Pupils',
        trigger: 'Abbey scriptoria and monastic schools revived Europe-wide Latin scholarship while fading Old English writing.',
        desc: 'learning • schools • Latin usage • scriptoria • chronicles',
        connective:
          'Preserved England’s history in brilliant Latin chronicles while connecting English monasteries to European intellect.',
        question: 'How did Norman monasticism transform learning, schools, and Latin usage?',
        level_4:
          'Norman monasteries boosted learning and abbey schools across England by importing fine European libraries and training great chroniclers like Eadmer and William of Malmesbury, while shifting writing decisively into Latin usage over Old English.',
        image: '/images/aqa_norman_england/l10_portchester_priory.jpg',
        image_alt: 'Romanesque limestone archways and west portal of St Mary’s Norman Priory church at Portchester',
        caption:
          'Norman priory church at Portchester, reflecting the spread of Latin monastic prayer, schools, and Romanesque craft across England (CC BY-SA 3.0).',
        vss_photo: true,
        vss_stat: 'Latin Libraries • Eadmer & Orderic',
        vss_html:
          'Abbey scriptoria and monastic <strong>schools</strong> drove a surge in European <strong>learning</strong> and universal <strong>Latin usage</strong> across England.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Across scriptoria—warmed writing rooms where patient scribes copied manuscripts on calfskin vellum—Norman abbeys sparked a major burst of <strong>learning</strong>. Abbots imported classical works, Church fathers, and medicine texts straight from France and Italy. Rich libraries at Canterbury, Durham, and St Albans anchored abbey <strong>schools</strong> training oblates and future bishops.',
          '<span class="para-ref">[5.2]</span> Equally historic was the rapid shift to universal <strong>Latin usage</strong>. Apart from Peterborough Abbey, where English monks kept writing the Anglo-Saxon Chronicle until 1154, Old English monastic literature died back sharply. Instead, a brilliant generation of Anglo-Norman monks—such as Eadmer, Simeon of Durham, and Orderic Vitalis—wrote vivid Latin histories preserving both Norman feats and English memory.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Cloister Garth and Chapter House Remains at Castle Acre Priory',
        type: 'image',
        image: '/images/aqa_norman_england/he_2029_castle_acre_cloister.jpg',
        image_alt: 'Grassy square of Castle Acre Priory’s cloister garth surrounded by medieval flint and limestone monastery walls',
        caption:
          'Square cloister garth at Cluniac Castle Acre Priory, Norfolk, linking the church, chapter house, dormitory, and refectory (CC BY-SA 2.0).',
        provenance: '11th–12th century Cluniac monastic cloister ruins at Castle Acre, Norfolk.',
        question_badge: 'Monastic Layout',
        question: 'How does Source A reflect the strict structure of monastic daily life under Cluniac and Lanfranc’s rules?',
        model_answer:
          'Source A shows the self-contained square cloister connecting church, chapter house, and dining hall directly—physically enclosing monks in silent prayer, obedience, and separation from worldly distractions.',
        context:
          'Every Cluniac and Benedictine house across England followed this uniform cloister blueprint for tight daily discipline.',
        discussion_prompt:
          'Why did medieval monasteries place their cloister square tightly against the south wall of the church?',
      },
      {
        letter: 'B',
        title: 'Fourteenth-Century Gatehouse of Battle Abbey on Senlac Ridge',
        type: 'image',
        image: '/images/aqa_norman_england/he_2027_battle_abbey_gatehouse.jpg',
        image_alt: 'Crenellated stone gatehouse of Battle Abbey standing at the head of Battle town high street',
        caption:
          'Battle Abbey Gatehouse in East Sussex, marking the great Benedictine monastery King William founded as penance on the exact site of Harold’s death (CC BY-SA 2.0).',
        provenance: 'Later medieval gatehouse guarding William I’s 1067 Benedictine foundation at Battle.',
        question_badge: 'Penance & Patronage',
        question: 'What does Source B reveal about the motives behind founding new Benedictine monasteries after 1066?',
        model_answer:
          'Source B proves Norman rulers founded grand Benedictine abbeys like Battle directly over conquered battlefields to atone for killing fellow Christians while creating permanent shrines praying for royal souls.',
        context:
          'William brought monks from Marmoutier in France and freed Battle Abbey from local bishop control.',
        discussion_prompt:
          'Why did William I and his barons believe founding abbeys could save their souls after bloody conquest?',
      },
      {
        letter: 'C',
        title: 'The Anglo-Saxon Chronicle Records Abbot Thurstan’s Glastonbury Riot (1083)',
        type: 'text',
        quote:
          'In 1083 arose a grievous feud in Glastonbury between the French abbot Thurstan and his monks. Thurstan bade armed Frenchmen enter the chapter house; the terrified monks fled into the church and locked the doors, yet the soldiers climbed the upper gallery and shot arrows down upon the altar, slaying three monks and wounding eighteen.',
        provenance:
          'Adapted from the Peterborough Chronicle (MS E) entry for 1083.',
        question_badge: 'Clerical Resistance',
        question: 'What does Source C reveal about why the replacement of Anglo-Saxon abbots caused bitter resistance?',
        model_answer:
          'Source C proves that forcing French abbots, new chants, and armed retainers onto proud Anglo-Saxon monasteries provoked violent clashes—leaving native monks feeling attacked inside their own sacred churches.',
        context:
          'Even King William was horrified by bloodshed at the altar, sending Abbot Thurstan back to Normandy.',
        discussion_prompt:
          'Why did something seemingly small—changing liturgical music chants—spark such furious resistance at Glastonbury?',
      },
      {
        letter: 'D',
        title: 'Extracts from Archbishop Lanfranc’s Monastic Constitutions (c1077)',
        type: 'text',
        quote:
          'Let no monk own so much as a pin or coin without the abbot’s leave. In the cloister let strict silence be kept; let brothers speak only by clear hand signs. Every day the almoner shall seek out the sick, orphans, and pilgrims at the gate to share bread and comfort.',
        provenance:
          'Adapted from Decreta Lanfranci (Monastic Constitutions) compiled by Archbishop Lanfranc for Canterbury c1077.',
        question_badge: 'Cloister Discipline',
        question: 'What twin priorities for reformed English monks appear clearly in Source D?',
        model_answer:
          'Source D combines ruthless personal poverty and silent cloister discipline with active daily charity outside the gate, ensuring monks served both God internally and poor neighbours externally.',
        context:
          'Lanfranc listed dozens of silent sign-language gestures so monks could ask for bread, ink, or shoes without speaking.',
        discussion_prompt:
          'How did strict hand-sign silence help turn monasteries into disciplined scriptoria and schools?',
      },
      {
        letter: 'E',
        title: 'William de Warenne’s Charter for Lewes & Castle Acre Cluniacs',
        type: 'text',
        quote:
          'Having visited the holy abbey of Cluny in Burgundy with my wife Gundrada and witnessed their ceaseless devotion and charity, I grant lands and churches for Cluniac monks to settle at Lewes and Castle Acre, praying eternally for the souls of King William, my parents, and my heirs.',
        provenance:
          'Adapted from surviving Latin foundation charters of William de Warenne I and II (1077–c1089).',
        question_badge: 'Cluniac Patronage',
        question: 'According to Source E, why did Norman barons eagerly invite Cluniac monks to England?',
        model_answer:
          'Source E shows that barons like the Warennes admired Cluny’s pure reputation and ceaseless sung prayers, trusting disciplined French monks to pray effectively for their dynasty’s salvation.',
        context:
          'Cluniac houses remained strictly loyal daughter priories of Cluny in Burgundy, bypassing local interference.',
        discussion_prompt:
          'Why did having Cluny’s mother abbey sitting abroad in France later bother English kings during wars with France?',
      },
    ],
    vocab: [
      { term: 'Monasticism', definition: 'Religious way of life where monks or nuns lived apart inside abbeys under vows of poverty, chastity, and obedience.' },
      { term: 'Benedictine houses', definition: 'Monasteries following the sixth-century Rule of St Benedict, expanded across England under Norman lords.' },
      { term: 'Cluniac orders', definition: 'Strict Burgundian reform movement of Cluny Abbey founding ornate priories at Lewes (1077) and Castle Acre (c1089).' },
      { term: 'Monastic Constitutions', definition: 'Archbishop Lanfranc’s c1077 rulebook regulating daily prayer, silence, clothing, and obedience.' },
      { term: 'Chapter house', definition: 'Cloister meeting hall where monks gathered daily to hear rules, confess faults, and plan estate business.' },
      { term: 'Scriptorium', definition: 'Monastic writing room where patient monks copied Latin Bibles, chronicles, and classics on parchment.' },
      { term: 'Almoner', definition: 'Senior monk responsible for distributing daily food, clothing, and coins to poor villagers at the gate.' },
      { term: 'Latin usage', definition: 'Shift across Norman monasteries and schools to writing chronicles, charters, and prayers in Latin rather than Old English.' },
    ],
    vocab_cloze_text:
      'Norman [Monasticism] replaced Saxon abbots while expanding [Benedictine houses] and French [Cluniac orders]. Inside each abbey, [Monastic Constitutions] ruled daily discipline from the [Chapter house] to the [Scriptorium], while the [Almoner] gave gatehouse bread and widespread [Latin usage] reshaped English chronicles.',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'How did William I respond to Pope Gregory VII’s 1080 demand for feudal homage?', answer: 'He refused homage while keeping Peter’s Pence', explanation: 'William guarded royal authority while supporting Lanfranc’s moral reforms.' },
        { stage: 2, question: 'Who managed William II Rufus’s financial exploitation of vacant bishoprics?', answer: 'Ranulf Flambard', explanation: 'Flambard kept Canterbury empty nearly four years to collect royal rents.' },
        { stage: 3, question: 'Which scholar was forced to become Archbishop of Canterbury during Rufus’s 1093 illness?', answer: 'Archbishop Anselm', explanation: 'Once Rufus recovered, he clashed fiercely with Anselm over reform and Rome.' },
        { stage: 4, question: 'Where did Rufus and Anselm confront each other over papal authority in March 1095?', answer: 'Council of Rockingham', explanation: 'Lay Norman barons refused to condemn Anselm despite Rufus’s fury.' },
        { stage: 5, question: 'What European conflict over kings investing bishops with ring and staff did Anselm join in 1097?', answer: 'Investiture Controversy', explanation: 'Rome banned lay rulers from handing spiritual symbols to new bishops.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'By 1087, how many native Anglo-Saxon abbots still held office across England’s monasteries?', options: ['Only three', 'Over sixty', 'Forty-five', 'None'], a: 'Only three', explanation: 'Rapid replacement of Saxon abbots put loyal Norman leaders over almost every cloister.' },
      { stage: 1, q: 'Why did King William and Lanfranc replace most Anglo-Saxon abbots rapidly after 1070?', options: ['Patriotism at Hastings and Ely plus tighter royal loyalty', 'Saxon abbots wanted to invade France', 'Monasteries had zero land', 'Pope Gregory hated Benedictines'], a: 'Patriotism at Hastings and Ely plus tighter royal loyalty', explanation: 'Ely and Peterborough resistance convinced William abbeys needed French superiors.' },
      { stage: 1, q: 'What sparked the deadly 1083 riot at Glastonbury Abbey under Abbot Thurstan?', options: ['Enforcing harsh new continental singing chants with armed soldiers', 'Closing the abbey watermill', 'Converting the church into a castle', 'Burning Domesday scrolls'], a: 'Enforcing harsh new continental singing chants with armed soldiers', explanation: 'Thurstan’s soldiers shot arrows from the gallery, killing three Saxon monks.' },
      { stage: 1, q: 'How did King William punish Norman Abbot Thurstan after the 1083 Glastonbury bloodshed?', options: ['William banished him', 'He promoted him to Canterbury', 'He crowned him earl of Devon', 'He executed the surviving monks'], a: 'William banished him', explanation: 'Even William refused to tolerate violent slaughter inside a monastic altar.' },
      { stage: 2, q: 'Roughly how many monasteries did England grow to within decades after 1066 compared with sixty before?', options: ['Over two hundred and fifty', 'Around twenty', 'Five thousand', 'Eighty only'], a: 'Over two hundred and fifty', explanation: 'Norman royal and baronial patronage multiplied monastic foundations fourfold.' },
      { stage: 2, q: 'Where was England’s first Cluniac priory founded in 1077 by William de Warenne and Gundrada?', options: ['Lewes Priory in Sussex', 'Durham Cathedral', 'Exeter Abbey', 'Rochester Keep'], a: 'Lewes Priory in Sussex', explanation: 'Lewes soon birthed daughter houses including Norfolk’s Castle Acre Priory.' },
      { stage: 2, q: 'Which French mother abbey inspired Cluniac orders across England?', options: ['Cluny Abbey in Burgundy', 'Notre-Dame in Paris', 'Caen Castle', 'Rouen Harbour'], a: 'Cluny Abbey in Burgundy', explanation: 'Cluny prized glorious liturgical singing and direct obedience to its French abbot.' },
      { stage: 2, q: 'Why did Norman barons eagerly pour wealth into founding new Benedictine and Cluniac monasteries?', options: ['Prayers to save their souls from purgatory after bloodshed', 'To dodge paying Domesday surveys', 'Because knights lived inside priories', 'To abolish village farming'], a: 'Prayers to save their souls from purgatory after bloodshed', explanation: 'Endowing monks bought spiritual intercession while displaying family wealth.' },
      { stage: 3, q: 'Around what year did Archbishop Lanfranc issue his Monastic Constitutions from Canterbury?', options: ['Around 1077', '1066', '1099', '1088'], a: 'Around 1077', explanation: 'Lanfranc’s handbook unified English Benedictine discipline on French lines.' },
      { stage: 3, q: 'Which three core monastic vows did Lanfranc’s Constitutions enforce strictly?', options: ['Poverty, chastity, and obedience', 'Hunting, battle, and trade', 'Marriage, simony, and pluralism', 'Taxation, writs, and castles'], a: 'Poverty, chastity, and obedience', explanation: 'Monks surrendered private property, marriage, and personal independence.' },
      { stage: 3, q: 'What personal habits did Lanfranc’s Monastic Constitutions ban inside English abbeys?', options: ['Private coins, hunting dogs, and worldly meat feasts', 'Copying Latin Bibles', 'Growing medicinal herbs', 'Singing psalms in church'], a: 'Private coins, hunting dogs, and worldly meat feasts', explanation: 'Strict simplicity replaced looser pre-1066 Saxon abbey comforts.' },
      { stage: 3, q: 'How did monks communicate basic daily needs inside silent Norman cloisters?', options: ['Hand signs inside cloister silence', 'Writing Old English poems', 'Ringing handbells constantly', 'Shouting in French'], a: 'Hand signs inside cloister silence', explanation: 'Lanfranc codified dozens of silent gestures for tools, food, and books.' },
      { stage: 4, q: 'Around what early morning hour did bells summon monks down night stairs for Matins?', options: ['Around 2 a.m.', 'Noon', '9 p.m.', '7 a.m.'], a: 'Around 2 a.m.', explanation: 'Eight daily Latin services punctuated monks’ waking and sleeping hours.' },
      { stage: 4, q: 'Which monastic official handed daily leftover bread and old clothes to poor villagers at the gate?', options: ['The almoner', 'The sheriff', 'The reeve', 'The earl'], a: 'The almoner', explanation: 'Gatehouse almsgiving provided essential charity for widows and hungry poor.' },
      { stage: 4, q: 'How did monastic infirmaries help both sick monks and local travellers?', options: ['Tended sick brothers and travellers using herbal gardens', 'Using trial by hot iron', 'Charging 46-mark fines', 'Sending everyone to London'], a: 'Tended sick brothers and travellers using herbal gardens', explanation: 'Abbeys ran England’s main organised hospitals and traveller guest-houses.' },
      { stage: 4, q: 'In which daily abbey meeting were monks disciplined and monastic estates discussed?', options: ['Chapter meeting in the Chapter House', 'Shire court', 'Witan council', 'Forest trial'], a: 'Chapter meeting in the Chapter House', explanation: 'Monks heard a chapter of St Benedict’s Rule each morning before correcting faults.' },
      { stage: 5, q: 'What was an abbey scriptorium used for?', options: ['Copied manuscripts on calfskin vellum', 'Storing knight armour', 'Melting silver pennies', 'Stabling warhorses'], a: 'Copied manuscripts on calfskin vellum', explanation: 'Monastic scriptoria built brilliant cathedral and abbey libraries.' },
      { stage: 5, q: 'Which major English abbey famously kept writing the Anglo-Saxon Chronicle in Old English up to 1154?', options: ['Peterborough Abbey', 'Battle Abbey', 'Lewes Priory', 'Caen'], a: 'Peterborough Abbey', explanation: 'Peterborough preserved native Old English annals long after other cloisters switched to Latin.' },
      { stage: 5, q: 'Who were three leading Anglo-Norman monks who wrote celebrated Latin histories after 1070?', options: ['Eadmer, Simeon of Durham, and Orderic Vitalis', 'Harold, Hardrada, and Tostig', 'Flambard, Odo, and Mortain', 'Edwin, Morcar, and Hereward'], a: 'Eadmer, Simeon of Durham, and Orderic Vitalis', explanation: 'Mixed Anglo-Norman heritage produced remarkably vivid Latin historical writing.' },
      { stage: 5, q: 'How did Norman monasticism transform literacy and language across England by c1100?', options: ['Rich libraries, abbey schools, and universal Latin usage', 'Taught every peasant child French', 'Burned all European books', 'Replaced Latin with Norse'], a: 'Rich libraries, abbey schools, and universal Latin usage', explanation: 'Universal Latin usage tied English scholarship straight into Europe.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about the effects of Norman rule on English monasteries and monastic life? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern monastic history survey (2019)',
          text: 'Norman rule was disastrous for English monasticism. By violently forcing foreign French abbots onto ancient Saxon abbeys and banning Old English, the Normans crushed independent monastic life and weakened English learning.',
        },
        tier_l1:
          'Interpretation A says Normans ruined monasteries by forcing French abbots on them like at Glastonbury in 1083. Actually Normans founded loads of new Benedictine and Cluniac monasteries and boosted Latin learning.',
        tier_l2:
          'Interpretation A is convincing about early violence and cultural loss: Normans replaced all but three Saxon abbots by 1087, sparked bloodshed at Glastonbury in 1083 under Abbot Thurstan, and sidelined Old English prose. However, claiming it crushed monastic life and weakened learning is unconvincing because monasteries grew from 60 to over 250 under Cluniac revival, Lanfranc’s Constitutions raised discipline, and Latin chronicles by Eadmer and Orderic flourished.',
        tier_l4:
          '<p>Interpretation A is convincing in capturing the genuine shock and cultural erasure suffered by established Anglo-Saxon houses after 1066. Because English abbeys like Ely and Peterborough backed resistance, King William and Lanfranc carried out an uncompromising replacement of Anglo-Saxon abbots until just three native abbots survived by 1087. Forced liturgical changes provoked real trauma—most infamously Abbot Thurstan’s 1083 Glastonbury riot, when Norman soldiers shot three monks dead beside the altar—while Old English monastic prose faded almost everywhere outside Peterborough Abbey.</p><p>However, Interpretation A’s conclusion that Norman rule proved "disastrous" and weakened learning is largely unconvincing. In numbers and discipline, monasticism experienced dramatic growth: foundations leaped from roughly sixty houses in 1066 toward over two hundred and fifty across new Benedictine houses like Battle Abbey and continental Cluniac orders at Lewes (1077) and Castle Acre (c1089). Archbishop Lanfranc’s c1077 Monastic Constitutions tightened vows of poverty, silence, and obedience, restoring spiritual energy.</p><p>Similarly, rather than weakening English learning, Norman scriptoria imported European libraries and expanded abbey schools. Shifting to international Latin usage connected England to continental thought, inspiring brilliant Anglo-Norman historians like Eadmer, Simeon of Durham, and Orderic Vitalis alongside vital gatehouse charity and infirmary care. Thus, despite painful early coercion, Norman rule revitalised monastic life and scholarship.</p>',
      },
      q2: {
        question: 'Explain what was important about Cluniac orders and Lanfranc’s Monastic Constitutions for English monasticism. [8 marks]',
        tier_l1:
          'Cluniac orders and Lanfranc’s Constitutions were important because they built priories like Lewes and Castle Acre and made monks obey strict silent rules.',
        tier_l2:
          'Cluniac orders were important because barons like William de Warenne founded houses at Lewes (1077) and Castle Acre (c1089), bringing glorious liturgy and pure Burgundian obedience to England. Lanfranc’s Monastic Constitutions were equally vital because they standardised Benedictine vows of poverty, silence, and eight daily prayer services across English abbeys.',
        tier_l4:
          '<p>The arrival of continental Cluniac orders was hugely important because it sparked England’s post-1066 monastic revival and reshaped noble piety. Following William de Warenne and Gundrada’s 1077 foundation of Lewes Priory—the first English daughter house of Cluny Abbey in Burgundy—barons founded dozens of Cluniac priories including Castle Acre in Norfolk (c1089). Unlike older Saxon abbeys caught in local politics, Cluniac houses answered solely to the Abbot of Cluny, importing dazzling Romanesque architecture, nonstop sung liturgy, and pure devotion that satisfied barons seeking prayers for their souls.</p><p>Alongside Cluniac expansion, Archbishop Lanfranc’s c1077 Monastic Constitutions were vital for imposing consistent internal discipline across Benedictine houses. Replacing looser pre-1066 habits, Lanfranc’s handbook enforced strict poverty, chastity, cloister hand-sign silence, and eight daily Latin prayer hours starting around 2 a.m., banning private coins and worldly feasts.</p><p>Together, Cluniac ideals and Lanfranc’s Constitutions raised monastic standards, nourished Latin scriptoria and abbey schools, and embedded reformed European monasticism deeply into English life by c1100.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which monasteries and monastic life changed under Norman rule (c1066–c1100). [8 marks]',
        tier_l1:
          'Normans replaced almost all Saxon abbots, leading to a fight at Glastonbury in 1083. Then Lanfranc wrote Monastic Constitutions, barons built Cluniac priories, and monks wrote in Latin.',
        tier_l2:
          'Initially Normans purged native abbots—leaving only three by 1087 and triggering the 1083 Glastonbury riot—to crush abbey resistance. Soon, however, Lanfranc’s c1077 Monastic Constitutions tightened cloister vows and daily prayer routines, barons multiplied Benedictine and Cluniac houses like Lewes and Castle Acre, and abbey schools drove a shift toward universal Latin learning.',
        tier_l4:
          '<p>Immediately after 1066, Norman rulers viewed native Anglo-Saxon abbeys with suspicion because abbots had fought at Hastings and sheltered Hereward at Ely. Consequently, William I and Lanfranc conducted a sweeping replacement of Anglo-Saxon abbots until only three survived by 1087—causing fierce resentment that boiled into bloodshed in 1083 when Abbot Thurstan’s soldiers killed three protesting Glastonbury monks.</p><p>Once Norman superiors took charge, internal monastic daily life underwent rigorous reform. Around 1077, Lanfranc’s Monastic Constitutions enforced uniform Benedictine poverty, silent hand-signs, and eight daily Latin prayer services beginning at 2 a.m., alongside gatehouse alms and herb infirmaries. Simultaneously, baronial piety expanded England’s sixty monasteries toward over two hundred and fifty houses through new Benedictine foundations like Battle Abbey and French Cluniac orders at Lewes (1077) and Castle Acre (c1089).</p><p>By c1100, abbey scriptoria and schools had largely replaced Old English prose—outside Peterborough—with European Latin usage, leaving reformed monasteries larger, stricter, and deeply tied to continental learning.</p>',
      },
    },
    four_corners: {
      prompt: 'What changed MOST inside English monasteries between 1066 and c1100?',
      corners: [
        { label: 'French Abbots & Cluniacs', summary: 'All but 3 Saxon abbots vanished as Cluny-linked priories multiplied.' },
        { label: 'Lanfranc’s Constitutions', summary: 'Enforced strict poverty, hand-sign silence, and 8 daily prayer hours.' },
        { label: 'Latin Learning & Chronicles', summary: 'Abbey libraries and Latin histories replaced Old English writing.' },
        { label: 'Fourfold Abbey Growth', summary: 'Barons founded 200+ new houses like Battle and Castle Acre for salvation.' },
      ],
    },
  },
];

module.exports = { KT3_LESSONS };
