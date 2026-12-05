/**
 * Key Topic 1 Lesson Data (Lessons 1–4)
 * Pearson Edexcel GCSE (9–1) History Paper 2 Option B2: The reigns of King Richard I and King John, 1189–1216
 */

const KT1_LESSONS = [
  {
    id: 'lesson_1_1',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Feudal Order & Church Authority',
    title: 'KT 1.1: The Feudal System & Role of the Church, 1189–1216',
    enquiry: 'How did the feudal hierarchy and the medieval Church hold England together between 1189 and 1216?',
    datesBadge: '1189–1216',
    topicLabel: 'Key Topic 1: Life and government in England, 1189–1216',
    specification_anchor:
      '1.1 The feudal system: The feudal hierarchy and the nature of feudalism (landholding, homage, knight service, labour service); forfeiture • The role and influence of the Church.',
    learning_objective:
      'Explain how feudal landholding, homage, knight service, labour service, and forfeiture bound medieval society together, and evaluate the religious, economic, and political influence of the Church.',
    key_individual_id: 'hubert_walter',
    banner_image: '/images/richard_and_john/l01_banner_canterbury_cathedral_quire.jpg',
    banner_caption:
      'The stone Gothic choir of Canterbury Cathedral (built in the late 12th century), heart of ecclesiastical authority under Archbishops Baldwin, Hubert Walter, and Stephen Langton (CC BY-SA 3.0).',
    bridges: ['Feudal Pyramid', 'Oath of Homage', 'Knight & Labour', 'Forfeiture Law', 'Towering Church'],
    recto_graphic: {
      type: 'feudal_pyramid',
      title: 'Feudal Pyramid & Dual-Obligation Flow Matrix',
      subtitle: 'Connect each rank in the hierarchy to the land held and service owed.',
    },
    stages: [
      {
        stage: 1,
        date: '1189–1216',
        title: 'The Feudal Hierarchy & Homage',
        tag: '👑 TENANTS-IN-CHIEF & HOMAGE',
        actor: 'The King, Barons, Knights & Villeins',
        trigger: 'Personal Oath of Homage, binding every vassal directly to his lord in return for land.',
        desc: 'feudal hierarchy • nature of feudalism • landholding • homage',
        connective:
          'Turned every English estate into a personal loyalty contract tying nobles downwards to the monarch.',
        question: 'How did landholding and homage structure England’s feudal hierarchy?',
        level_4:
          'Under the feudal hierarchy, the king owned all English land and granted fiefs to roughly two hundred barons and bishops, who knelt bareheaded in homage to become loyal vassals.',
        image: '/images/richard_and_john/l01_b1_feudal_homage_ms.jpg',
        image_alt:
          'Medieval illuminated manuscript showing a crowned English monarch embracing and clasping hands in formal feudal homage',
        caption:
          'Fourteenth-century French illuminated manuscript depicting royal homage, illustrating the personal ceremonial bonds of medieval vassalage (Bibliothèque nationale de France, Public Domain).',
        vss_stat: '~200 Tenants-in-Chief • Sacred Vassal Oath',
        vss_html:
          'The <strong>feudal hierarchy</strong> and <strong>nature of feudalism</strong> rested on <strong>landholding</strong> and public acts of <strong>homage</strong>, tying barons downwards.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Beneath the soaring oak rafters of Westminster Hall, medieval power depended on earth and oaths. Every acre in England belonged in law to the Crown. To understand the <strong>nature of feudalism</strong>, imagine a strict <strong>feudal hierarchy</strong> shaped like a stone pyramid. At the summit stood the monarch, who kept roughly a fifth of all estates and granted huge blocks of <strong>landholding</strong> to around two hundred elite barons and senior bishops.',
          '<span class="para-ref">[1.2]</span> Nobody simply received land for free. Each great tenant-in-chief knelt unarmed and bareheaded before the king to perform <strong>homage</strong>. Placing his clasped hands between the king’s palms, the lord swore to be his ruler’s loyal vassal for life. In turn, those barons sub-divided portions of land among local knights and peasants, creating a chain of personal duty running down every shire.',
        ],
      },
      {
        stage: 2,
        date: '1189–1216',
        title: 'Knight Service & The Feudal Ladder',
        tag: '🛡️ MILITARY & SOCIAL OBLIGATION',
        actor: 'Tenants-in-Chief, Sub-Vassals & Knights',
        trigger: 'Sub-division of Estates, converting farmland into armed cavalry quotas.',
        desc: 'Tenants-in-chief • sub-tenants • castles • scutage option',
        connective:
          'Supplied the Crown with heavy cavalry or cash payments while giving barons local command.',
        question: 'Why did barons split their royal estates among local sub-tenants?',
        level_4:
          'Barons split their royal fiefs among roughly 5,000 mounted knights so they could raise heavy cavalry quotas owed to the king while governing distant shire manors efficiently.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Governance Guide',
          title: 'Four Tiers of Feudal Landholding & Obligation',
          default_index: 0,
          caption: 'Step down the ladder from Westminster Hall to an open-field village strip.',
          steps: [
            {
              tab_label: '1. The Crown',
              date: 'Ultimate Owner',
              badge: 'Apex of Realm',
              color: '#b45309',
              title: 'King Owns All Land & Grants Fiefs',
              prose:
                'Both Richard I and John claimed legal ownership over all England, rewarding loyal magnates with vast scattered estates while keeping royal castles and rich manors.',
            },
            {
              tab_label: '2. Barons & Bishops',
              date: 'Tenants-in-Chief',
              badge: '~200 Great Magnates',
              color: '#dc2626',
              title: 'Holding Great Honours Across Shires',
              prose:
                'Major barons and ecclesiastical prelates held estates across multiple counties in return for supplying fixed quotas of armed knights whenever the monarch summoned the feudal host.',
            },
            {
              tab_label: '3. Local Knights',
              date: 'Undertenants',
              badge: '~5,000 Landed Warriors',
              color: '#0284c7',
              title: 'Defending Castles & Serving Shires',
              prose:
                'Knights received smaller manor fiefs to pay for warhorses, mail armour, and lances, riding for forty days a year or presiding over manor courts at home.',
            },
            {
              tab_label: '4. Villeins & Freemen',
              date: 'Peasant Majority',
              badge: 'Over 85% of Population',
              color: '#059669',
              title: 'Farming Arable Strips for Protection',
              prose:
                'Peasants tilled their lord’s fields and ground grain at his mill in exchange for village strips, shelter, and protection against famine or local banditry.',
            },
          ],
        },
        vss_img: '/images/richard_and_john/kt1_cover_three_estates_ms.jpg',
        vss_stat: '~5,000 Knights’ Fees • 40 Days Duty',
        vss_html:
          'Great magnates granted manors to <strong>local knights</strong> to meet <strong>royal army quotas</strong> and manage rural estates across England.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Land meant military strength. When the monarch granted estates to a baron, he attached a precise quota of armed warriors, often thirty, fifty, or even a hundred knights. Because one lord could not ride in fifty saddles himself, barons carved up their estates into smaller manor holdings for local warriors. By 1189, England held roughly five thousand of these knight’s fees.',
          '<span class="para-ref">[2.2]</span> Receiving a manor enabled a knight to buy costly chainmail, steel helmets, shields, and heavy chargers. Yet by Richard I’s reign, monarchs increasingly preferred trained mercenaries over reluctant feudal levies. Consequently, lords sometimes sent cash payments in place of warriors, slowly turning personal military service into a financial bargain between Crown and nobility.',
        ],
      },
      {
        stage: 3,
        date: '1189–1216',
        title: 'Knight Service & Labour Service',
        tag: '⚔️ SERVICE IN CAMP & FIELD',
        actor: 'Knights, Villeins & Bailiffs',
        trigger: 'Reciprocal Duties of Forty-Day Warfare and Unpaid Manorial Boon-Work.',
        desc: 'knight service • forty days • labour service • boon-work',
        connective:
          'Funded every feudal estate by extracting unpaid ploughing and harvest days from village families.',
        question: 'What did knight service and peasant manor work require each year?',
        level_4:
          'Knight service required forty days of unpaid military duty or castle-guard each year, whereas peasant labour service meant unfree villeins worked two or three days weekly on the lord’s land.',
        image: '/images/richard_and_john/l01_b3_knight_service_armour_ms.jpg',
        image_alt:
          'Thirteenth-century illuminated Westminster Psalter folio showing a kneeling knight in blue chainmail hauberk holding a lance beside his warhorse',
        caption:
          'Kneeling knight from the thirteenth-century Westminster Psalter (BL Royal MS 2 A XXII, f.220r), illustrating the equipment funded by knight service (British Library Digital Collections, Public Domain).',
        vss_stat: '40 Days War Service • 2–3 Days Week-Work',
        vss_html:
          '<strong>Knight service</strong> demanded forty days of mounted combat or castle guard, while peasant <strong>labour service</strong> kept baronial estates profitable.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Beneath every feudal grant lay strict daily obligations. Under <strong>knight service</strong>, a mounted soldier owed forty days of unpaid combat a year when summoned. He could also perform castle-guard duty protecting royal fortresses like Dover and Windsor. Campaigns lasting beyond forty days forced the Crown to offer daily cash wages, straining royal coffers.',
          '<span class="para-ref">[3.2]</span> Knights could only afford horses and armour because village peasants performed gruelling <strong>labour service</strong>. Unfree villeins owed two or three days of unpaid week-work throughout the year, ploughing, hedging, and ditching the lord’s private land before tending their own strips. At harvest, bailiffs demanded extra boon-work days, forbidding villeins from leaving the manor without the lord’s paid permission.',
        ],
      },
      {
        stage: 4,
        date: '1189–1216',
        title: 'Forfeiture & Feudal Controls',
        tag: '⚖️ PENALTIES & CROWN LEVERAGE',
        actor: 'Royal Judges, Sheriffs & Rebel Barons',
        trigger: 'Right of Forfeiture, empowering kings to seize estates from disloyal vassals.',
        desc: 'forfeiture • wardships • marriages • feudal power',
        connective:
          'Kept ambitious earls in check so long as kings applied confiscation fairly and sparingly.',
        question: 'Why did forfeiture give kings powerful control over barons?',
        level_4:
          'Forfeiture allowed the king to strip lands, castles, and titles from any baron who betrayed his homage oath, deterring rebellion while rewarding loyal supporters with seized estates.',
        image: '/images/richard_and_john/kt1_cover_three_estates_ms.jpg',
        image_alt:
          'Thirteenth-century illuminated initial depicting the Three Orders of medieval society standing side by side: a tonsured cleric, an armed knight, and a peasant labourer leaning on a spade',
        caption:
          'Thirteenth-century manuscript miniature depicting those who pray, fight, and work under feudal hierarchy (British Library Sloane MS 2435, Public Domain).',
        vss_stat: 'Treason = Loss of Land • Royal Wardship',
        vss_html:
          '<strong>Forfeiture</strong> let the monarch confiscate rebels’ estates, backed by strict royal control over heiresses, reliefs, and under-age heirs.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> If a lord broke his solemn oath, the feudal contract carried a terrifying penalty: <strong>forfeiture</strong>. Any baron who rebelled against the king, refused a lawful summons, or betrayed a royal castle risked losing every acre he held back to the Crown. Kings seized estates cleanly under treason law and handed them immediately to loyal followers.',
          '<span class="para-ref">[4.2]</span> Forfeiture also strengthened kings between wars through lesser feudal controls. When a baron died leaving an underage son or unmarried widow, the monarch claimed custody of the estate, pocketing its profits and selling noble marriages to the highest bidder. When used fairly, feudal rules secured loyalty; when abused by a suspicious king, they bred furious baronial resentment.',
        ],
      },
      {
        stage: 5,
        date: '1189–1216',
        title: 'The Role & Influence of the Church',
        tag: '⛪ SPIRITUAL, LANDED & LITERATE POWER',
        actor: 'Archbishops, Bishops, Abbots & Parish Priests',
        trigger: 'Monastic Wealth and Literacy, making clergy indispensable royal ministers.',
        desc: 'role and influence • Church • bishops • monasteries • Heaven and Hell',
        connective:
          'Bound everyday parish life to royal administration, ensuring any quarrel between Crown and Pope shook the whole realm.',
        question: 'Why was the medieval Church so influential across English life and government?',
        level_4:
          'The Church controlled roughly one-fifth of England’s land, educated almost every royal clerk, shaped daily belief in Heaven and Hell, and answered ultimately to the Pope in Rome.',
        image: '/images/richard_and_john/l01_b5_monks_scriptorium_ms.jpg',
        image_alt:
          'Soaring stone arches and columns inside the ruined nave of medieval Cistercian Tintern Abbey',
        caption:
          'Stone nave piers of Cistercian Tintern Abbey, symbolising the vast wealth and architectural power of medieval monastic houses (Geograph 7608251, CC BY-SA 2.0).',
        vss_stat: '~20% of English Land • Dual Loyalty to Rome',
        vss_html:
          'The <strong>role</strong> and <strong>influence</strong> of the <strong>Church</strong> rested on spiritual salvation, huge monastic estates, royal administration, and obedience to Rome.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Beyond castles stood an even taller pillar of medieval life: the <strong>role</strong> and <strong>influence</strong> of the <strong>Church</strong>. From birth until burial, every English person feared Hell and sought salvation through parish priests, prayers, and pilgrimages. Monasteries and cathedrals owned around a fifth of England’s farmland, making bishops and abbots mighty feudal barons who owed knight service just like secular earls.',
          '<span class="para-ref">[5.2]</span> Clergy also staffed royal government because almost nobody outside the Church could read and write Latin. Archbishops such as <strong>Hubert Walter</strong> ran England’s treasury and courts as royal ministers. Yet churchmen ultimately owed obedience to the Pope in Rome, leaving an explosive fault-line whenever a king’s commands clashed with papal authority.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Silver Short Cross Penny Minted Under King Richard I (1189–99)',
        type: 'visual',
        image: '/images/richard_and_john/l01_src_a_richard_i_silver_penny.jpg',
        image_alt:
          'Hammered medieval silver Short Cross penny struck under Richard I still bearing the Latin obverse legend hENRICVS REX',
        caption:
          'Silver Short Cross penny struck during Richard I’s reign (Portable Antiquities Scheme FindID 613154, CC BY-SA 4.0).',
        provenance:
          'Genuine late-12th-century hammered silver Short Cross penny struck during Richard I’s reign, continuing his father’s inscription HENRICVS REX (Portable Antiquities Scheme, CC BY-SA 4.0).',
        question_badge: 'Source Inference',
        question:
          'What can you infer from Source A about continuity in English coinage and royal authority under Richard I?',
        model_answer:
          'Source A shows that Richard I kept his father’s familiar “Henry the King” silver coin design so merchants across England trusted the purity of royal money immediately after 1189.',
        context:
          'English silver pennies had to weigh accurately for overseas wool traders and local feudal rents, so Richard I and John both retained Henry II’s Short Cross design.',
        discussion_prompt:
          'Why did maintaining trusted coin weights matter even to barons and knights paying money instead of military service?',
      },
      {
        letter: 'B',
        title: 'Source B: Chronicler Jocelin of Brakelond on Peasant Labour Duties at Bury St Edmunds (c1198)',
        type: 'text',
        quote:
          'Abbot Samson summoned the men of his manors who owed carrying service and harvest work. Some grumbled openly at the heavy custom of reaping his wheat before their own, yet by court roll and witness he held each villein fast to ancient feudal custom.',
        provenance:
          'Adapted from Jocelin of Brakelond, Chronicle of the Abbey of Bury St Edmunds (written c1198–1202), recording how an English abbey enforced peasant labour duties.',
        question_badge: 'Workers’ Perspective',
        question:
          'What does Source B reveal about the dual role of great monasteries as both spiritual houses and strict feudal landlords?',
        model_answer:
          'Source B demonstrates that wealthy abbeys relied on strict manorial court rolls to force unfree villeins to harvest monastic grain ahead of their own family plots, blending spiritual status with tough feudal lordship.',
        context:
          'Abbot Samson was one of the largest monastic landlords in East Anglia and regularly led knights and collected rents across dozens of villages.',
        discussion_prompt:
          'Why might ordinary English villagers view their local abbey with both religious awe and economic frustration?',
      },
      {
        letter: 'C',
        title: 'Source C: Stone Steps Leading to Wells Cathedral Chapter House (Late Medieval Church Architecture)',
        type: 'visual',
        image: '/images/richard_and_john/l01_src_c_salisbury_chapter_house.jpg',
        image_alt:
          'Steep stone staircase worn down by centuries of clerical footsteps climbing to the medieval Chapter House of Wells Cathedral',
        caption:
          'Worn stone steps climbing to the Chapter House of Wells Cathedral in Somerset, where diocesan bishops and canons governed Church affairs (CC BY-SA 4.0).',
        provenance:
          'Stone staircase ascending to the Chapter House of Wells Cathedral, meeting hall of the Bishop and Cathedral Canons who governed Somerset parishes and Church courts (CC BY-SA 4.0).',
        question_badge: 'Material Culture',
        question:
          'Why does monumental stone architecture like Source C help explain the Church’s influence in medieval England?',
        model_answer:
          'Source C highlights the vast wealth and permanence of English cathedrals, whose bishops sat on royal councils while presiding over independent Church courts and rich diocese estates.',
        context:
          'Cathedral chapters held huge endowments of parish tithes and land while electing new bishops—a right that later ignited King John’s quarrel with Pope Innocent III.',
        discussion_prompt:
          'How did cathedral clergy exercise daily authority over ordinary laypeople as well as over nobles?',
      },
      {
        letter: 'D',
        title: 'Source D: Glanvill’s Treatise on the Ceremony of Homage and Fealty (c1188)',
        type: 'text',
        quote:
          'Homage ought to be performed in this form: the tenant must place both hands inside the hands of his lord and say: I become your man from this day forward for the tenement I hold of you, and will bear you faith in life and limb against all men, saving only faith owed to the King.',
        provenance:
          'Adapted from Tractatus de legibus et consuetudinibus regni Angliae (attributed to Chief Justiciar Ranulf de Glanvill, c1188), still the chief legal manual in Richard I’s reign.',
        question_badge: 'Legal Record',
        question:
          'What vital safeguard for the English king is included inside the wording of Source D?',
        model_answer:
          'Even when a knight swore homage to an earl or baron, Glanvill’s formula forced him to reserve higher loyalty “saving only faith owed to the King,” helping monarchs prevent barons raising private rebel armies.',
        context:
          'Unlike parts of France where sub-vassals obeyed only their immediate duke, English feudal law tied every freeman’s oath ultimately back to the Crown.',
        discussion_prompt:
          'Why could even this royal safeguard fail if barons believed a king was trampling upon traditional feudal law?',
      },
      {
        letter: 'E',
        title: 'Source E: Chronicle Account of Abbot Samson Standing Up to Royal Forfeiture Threats (1193)',
        type: 'text',
        quote:
          'When word came that the King was captive in Germany, Abbot Samson rose boldly before the barons, buckled on the service of his own knights to guard Windsor, and warned that he would rather face danger than see the abbey’s lands lost by cowardice.',
        provenance:
          'Adapted from Jocelin of Brakelond’s Chronicle (1193), showing how senior clergy operated directly as military barons in national crises.',
        question_badge: 'Provenance & Utility',
        question:
          'How does Source E illustrate the overlap between the Church and knight service in Richard I’s reign?',
        model_answer:
          'Source E reveals that abbots personally raised and commanded knights under royal knight service to protect English castles during John’s 1193 revolt, proving senior clergy acted as both spiritual leaders and feudal magnates.',
        context:
          'Church tenants-in-chief owed roughly a seventh of all English knight service to the king, making loyal bishops vital during crises.',
        discussion_prompt:
          'What dilemma would face a loyal abbot if the Pope ever ordered English bishops to defy their own anointed king?',
      },
    ],
    vocab: [
      { term: 'Feudal hierarchy', definition: 'The strict ranking of medieval society in which the king owned all land and granted estates downwards in return for loyalty and service.' },
      { term: 'Homage', definition: 'The solemn public ceremony where a vassal knelt bareheaded, placed clasped hands in his lord’s palms, and swore lifelong loyalty.' },
      { term: 'Tenants-in-chief', definition: 'The roughly two hundred elite barons, earls, bishops, and abbots who held huge fiefs directly from the monarch.' },
      { term: 'Knight service', definition: 'The feudal duty obliging landholders to provide armed knights for forty days a year or castle-guard duty.' },
      { term: 'Labour service', definition: 'Unpaid weekly and harvest agricultural work owed by unfree peasant villeins on their lord’s personal fields.' },
      { term: 'Villein', definition: 'An unfree peasant who farmed family strips of land in return for heavy labour duties and could not leave the manor without permission.' },
      { term: 'Forfeiture', definition: 'The Crown’s legal power to seize all lands and titles from any vassal who broke his oath through treason or rebellion.' },
      { term: 'Wardship', definition: 'The monarch’s right to control an underage noble heir’s estate and keep its profits until the heir reached adulthood.' },
      { term: 'Clergy', definition: 'Ordained servants of the medieval Church, including parish priests, monks, abbots, and bishops.' },
      { term: 'Church courts', definition: 'Special courts run by bishops that tried clergy and judged moral cases such as marriage, wills, and heresy.' },
    ],
    vocab_cloze_text:
      'English society rested on a strict [Feudal hierarchy] where [Tenants-in-chief] performed public [Homage] to hold royal estates. In exchange, lords supplied riders through [Knight service] while each unfree [Villein] owed unpaid [Labour service] on the manor. Disloyal barons risked total [Forfeiture] of their lands, while literate Clergy managed royal records and defended [Church courts].',
    do_now: [
      { stage: 1, question: 'Which dynasty ruled England and vast French lands across Normandy, Anjou, and Aquitaine before 1189?', answer: 'The Plantagenet (Angevin) dynasty under Henry II', explanation: 'Henry II built an empire stretching from Scotland to the Pyrenees before dying in July 1189.' },
      { stage: 2, question: 'What great 1086 survey recorded landownership, ploughs, and wealth across William I’s England?', answer: 'Domesday Book (1086)', explanation: 'Compiled in 1086, Domesday Book remained an authoritative royal record of English landholding.' },
      { stage: 3, question: 'Which Archbishop of Canterbury was murdered in 1170 after clashing with Henry II over Church courts?', answer: 'Archbishop Thomas Becket', explanation: 'Becket’s murder at Canterbury Cathedral turned him into Europe’s most famous saint and strengthened papal moral authority.' },
      { stage: 4, question: 'Why did barons build stone castles like Dover and Rochester across England after 1066?', answer: 'To control local populations, protect strategic crossings, and intimidate rebels', explanation: 'Thick stone keeps served as royal fortresses, courts, and supply bases.' },
      { stage: 5, question: 'Who acted as the supreme spiritual head of Western Christian Europe from Rome?', answer: 'The Pope', explanation: 'Every kingdom in twelfth-century Catholic Europe acknowledged the Pope as Christ’s vicar and supreme spiritual judge.' },
    ],
    quiz: [
      { stage: 1, q: 'Who legally owned every acre of land in England under the feudal hierarchy?', options: ['The Pope in Rome', 'The King of England', 'Town merchant guilds', 'The local parish priest'], a: 'The King of England', explanation: 'All feudal landholding flowed downward from the Crown.' },
      { stage: 1, q: 'Roughly how many elite barons and bishops held land directly from the king as tenants-in-chief?', options: ['Around 20', 'Around 200', 'Around 2,000', 'Around 20,000'], a: 'Around 200', explanation: 'Around two hundred barons and senior prelates held great honours directly from the monarch.' },
      { stage: 1, q: 'What did a kneeling baron physically do during the ceremony of homage?', options: ['Signed a Magna Carta roll in ink', 'Placed his clasped hands between the king’s palms and swore lifelong loyalty', 'Surrendered his sword to a village bailiff', 'Paid thirty silver pennies at Dover'], a: 'Placed his clasped hands between the king’s palms and swore lifelong loyalty', explanation: 'Homage sealed the sacred personal bond between vassal and lord.' },
      { stage: 1, q: 'Why did the Crown retain around one-fifth of English land directly?', options: ['To give away as town squares', 'To fund royal castles and household income from its own demesne', 'Because nobody wanted to farm forests', 'To obey monastic fasting rules'], a: 'To fund royal castles and household income from its own demesne', explanation: 'Keeping roughly a fifth of England ensured kings held immense independent wealth and strongholds.' },
      { stage: 2, q: 'Why did great tenants-in-chief divide their royal estates among local knights?', options: ['To supply fixed military quotas of warriors and govern distant manors', 'Because barons were forbidden from owning ploughs', 'To elect MPs for London', 'Because knights threatened to leave for Jerusalem'], a: 'To supply fixed military quotas of warriors and govern distant manors', explanation: 'Sub-tenants provided the knights owed to the king while running village estates.' },
      { stage: 2, q: 'Approximately how many knight’s fees existed across England around 1189?', options: ['Five hundred', 'Five thousand', 'Fifty thousand', 'Five hundred thousand'], a: 'Five thousand', explanation: 'Around 5,000 knight’s fees formed the backbone of England’s feudal army.' },
      { stage: 2, q: 'What shift was already occurring in military recruitment by Richard I’s reign?', options: ['Armies relied solely on peasant pitchforks', 'Monarchs increasingly preferred cash payments to hire trained mercenaries', 'Barons abolished armour and shields', 'Town guilds took over castle garrisons'], a: 'Monarchs increasingly preferred cash payments to hire trained mercenaries', explanation: 'Paid mercenaries fought year-round without counting forty-day feudal limits.' },
      { stage: 2, q: 'Which rank formed over eighty-five per cent of England’s population?', options: ['Barons', 'Knights', 'Peasants (villeins and freemen)', 'Bishops'], a: 'Peasants (villeins and freemen)', explanation: 'Over 85% of English people worked rural farmland.' },
      { stage: 3, q: 'How many days of unpaid military duty did knight service traditionally require each year?', options: ['Seven days', 'Fourteen days', 'Forty days', 'One hundred days'], a: 'Forty days', explanation: 'Feudal knight service capped unpaid campaign duty at forty days per year.' },
      { stage: 3, q: 'What had to happen if a king kept feudal knights on campaign past forty days?', options: ['He paid them daily wages', 'They became bishops automatically', 'They forfeited all their lands', 'The Pope paid for their horses'], a: 'He paid them daily wages', explanation: 'Extended warfare overseas forced the Crown to fund wages or mercenaries.' },
      { stage: 3, q: 'How did labour service support a knight’s military equipment?', options: ['Unfree villeins ploughed and harvested the lord’s fields without pay to generate manor income', 'Peasants forged steel swords inside parish churches', 'Bailiffs sold town charters to France', 'Knights hunted stags in royal forests'], a: 'Unfree villeins ploughed and harvested the lord’s fields without pay to generate manor income', explanation: 'Peasant week-work and harvest boon-work funded horses, armour, and households.' },
      { stage: 3, q: 'What restriction did an unfree villein face compared with a medieval knight?', options: ['He could not leave the manor or marry off a daughter without his lord’s paid permission', 'He could refuse to harvest grain', 'He owed forty days mounted war service', 'He could judge barons in Chancery'], a: 'He could not leave the manor or marry off a daughter without his lord’s paid permission', explanation: 'Villeins were legally tied to their lord’s manor.' },
      { stage: 4, q: 'What did the feudal penalty of forfeiture allow a king to do?', options: ['Excommunicate a whole county', 'Strip all lands, castles, and titles from a disloyal or rebellious baron', 'Double silver penny weights', 'Force monks to fight at Bouvines'], a: 'Strip all lands, castles, and titles from a disloyal or rebellious baron', explanation: 'Forfeiture deterred rebellion by returning rebels’ fiefs directly to the Crown.' },
      { stage: 4, q: 'What was royal wardship?', options: ['Guarding town gates at dusk', 'The king’s control of an underage noble heir’s estate and its profits', 'Sending bishops on crusade', 'Cutting village timber'], a: 'The king’s control of an underage noble heir’s estate and its profits', explanation: 'Wardships let kings enjoy estate income and sell noble marriage matches.' },
      { stage: 4, q: 'When did royal forfeiture and feudal controls threaten stability instead of strengthening it?', options: ['When nobles believed a monarch abused those powers arbitrarily for greed or revenge', 'When harvest weather was sunny', 'When priests preached on Sunday', 'When knights stayed in Normandy'], a: 'When nobles believed a monarch abused those powers arbitrarily for greed or revenge', explanation: 'Arbitrary use of forfeiture and wardship later turned barons against King John.' },
      { stage: 4, q: 'What safeguard did English feudal oaths like Glanvill’s include for the Crown?', options: ['Sub-tenants swore loyalty saving only higher allegiance to the king', 'Knights paid taxes directly to Rome', 'Barons were banned from holding two counties', 'Only freemen could swear oaths'], a: 'Sub-tenants swore loyalty saving only higher allegiance to the king', explanation: 'Reserving royal allegiance protected the monarch against baronial private wars.' },
      { stage: 5, q: 'Roughly what proportion of English land did the medieval Church own?', options: ['Around one-twentieth', 'Around one-fifth (20%)', 'Over eighty per cent', 'Zero land'], a: 'Around one-fifth (20%)', explanation: 'Monasteries and bishoprics controlled roughly twenty per cent of England’s agricultural estates.' },
      { stage: 5, q: 'Why did medieval kings rely heavily on clergy like Hubert Walter to run government?', options: ['Almost only trained churchmen could read and write Latin legal records', 'Clergy never paid any taxes', 'Barons refused to live in castles', 'Monks built warships in Dover'], a: 'Almost only trained churchmen could read and write Latin legal records', explanation: 'Literacy was concentrated among cathedral and monastic schools.' },
      { stage: 5, q: 'Why did the Church’s influence reach every humble English village?', options: ['Daily beliefs about Heaven, Hell, sacraments, and tithes bound parishes to priests', 'Parish priests raised mercenary armies', 'Every village housed an abbey scriptorium', 'Villagers read Latin Pipe Rolls'], a: 'Daily beliefs about Heaven, Hell, sacraments, and tithes bound parishes to priests', explanation: 'Salvation and everyday milestones—baptism, marriage, burial—depended on the Church.' },
      { stage: 5, q: 'What long-term danger lay inside the Church’s dual role in feudal government?', options: ['Bishops owed military duty to the king yet spiritual obedience to the Pope in Rome', 'Abbots wanted to abolish knight service', 'Parish churches banned Latin', 'Priests refused to hold land'], a: 'Bishops owed military duty to the king yet spiritual obedience to the Pope in Rome', explanation: 'Clashing royal and papal loyalties erupted during John’s 1205–13 dispute.' },
    ],
    tasks: {
      recto_focus: 'Feudal Hierarchy Flow Matrix & Paper 2B Q4(a) Two Features Drill',
      exam_focus: '4m Features (Q4a)',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two features of the English feudal system between 1189 and 1216. [4 marks]',
        feature1_model:
          'One feature of the feudal system was the personal ceremony of homage linking landholding to loyalty. Roughly two hundred great tenants-in-chief knelt bareheaded, placed their clasped hands inside the monarch’s palms, and swore lifelong fidelity in return for vast estates.',
        feature2_model:
          'A second feature was reciprocal service across every rank of the hierarchy. Knights owed forty days of unpaid military knight service or castle guard a year, while unfree village villeins performed weekly unpaid labour service on the lord’s land.',
      },
      q4b: {
        question: 'Explain why the medieval Church exercised great influence over life and government in England between 1189 and 1216. [12 marks]',
        stimulus: ['Ownership of land and feudal wealth', 'Spiritual authority over Heaven and Hell'],
        tier_l1:
          'The Church was powerful because it owned lots of land and people feared Hell. Priests taught villages about salvation and churchmen helped kings write documents.',
        tier_l2:
          'First, the Church held vast wealth, owning around one-fifth of English land through rich monasteries and bishoprics, making prelates great tenants-in-chief. Second, everyday religious belief gave priests deep spiritual power because people feared Hell and needed the sacraments for salvation. Finally, kings relied on educated clergy like Hubert Walter to run courts and finances.',
        tier_l4:
          '<p>First, the medieval Church commanded immense economic and feudal authority through its landholding. Monasteries and bishoprics controlled roughly one-fifth of all farmland in England, placing senior bishops and abbots among the kingdom’s two hundred wealthiest tenants-in-chief who summoned knights and ran manor courts across entire counties.</p><p>Second, the Church shaped every subject’s conscience through spiritual authority over Heaven, Hell, and the sacraments. From humble villeins to King Richard and King John, English people believed eternal salvation depended upon parish priests and papal grace, making excommunication or church closure a terrifying weapon.</p><p>Finally, beyond these two pillars, the Church dominated royal administration because almost all Latin literacy lay inside cathedral and monastic schools. Brilliant churchmen like Archbishop Hubert Walter served as Chief Justiciar and Chancellor, turning literate clergy into the indispensable civil servants of the Angevin state.</p>',
      },
    },
    four_corners: {
      prompt: 'Which element of medieval England mattered most in keeping order between 1189 and 1216?',
      corners: [
        { label: 'Oaths of Homage', summary: 'Personal face-to-face vows binding barons and knights directly to the king.' },
        { label: 'Forfeiture & Wardship', summary: 'Feudal penalties threatening rebels with instant loss of estates and titles.' },
        { label: 'Villein Labour Service', summary: 'Unpaid rural farmwork funding every knight’s horse, castle, and household.' },
        { label: 'The Church & Literacy', summary: 'One-fifth landownership, fear of Hell, and educated clergy running royal offices.' },
      ],
    },
    standoff: {
      prompt: 'Was the English feudal system built mainly on mutual cooperation or on royal coercion?',
      leftSide: {
        title: 'Mutual Cooperation & Duty',
        points: [
          'Homage created an honourable personal contract protecting land, inheritance, and widows.',
          'Villagers received arable strips, mill access, and defence in exchange for predictable labour days.',
          'Bishops and barons advised the monarch in Great Councils on law and warfare.',
        ],
      },
      rightSide: {
        title: 'Coercion & Fear of Loss',
        points: [
          'Unfree villeins were legally tied to their lord’s manor with harsh fines if they left.',
          'Forfeiture let the king strip castles and ancestral wealth from any baron who defied him.',
          'Royal wardship and marriage sales turned family grief into Crown profit.',
        ],
      },
    },
  },

  {
    id: 'lesson_1_2',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Monarchy, Legitimacy & Dynasty',
    title: 'KT 1.2: Kingship, Richard I & King John’s Succession, 1189–1203',
    enquiry: 'Why did Richard I command fierce loyalty despite his flaws, while King John’s disputed succession stained his rule?',
    datesBadge: '1189–1203',
    topicLabel: 'Key Topic 1: Life and government in England, 1189–1216',
    specification_anchor:
      '1.2 Kingship and succession: The nature of kingship (duties, rights, rituals) • Richard I as king (his claim to the throne, how power was secured, his character) • John as king (his claim to the throne, how power was secured and the murder of Prince Arthur, John’s character).',
    learning_objective:
      'Explain medieval expectations of kingship, compare Richard I’s and John’s claims and routes to power, and evaluate their contrasting characters alongside the murder of Prince Arthur.',
    key_individual_id: 'eleanor_of_aquitaine',
    banner_image: '/images/richard_and_john/l02_banner_winchester_cathedral_nave.jpg',
    banner_caption:
      'Norman stone transepts and crossing tower of Winchester Cathedral, where King Richard I staged a magnificent second crown-wearing ceremony in April 1194 to proclaim restored royal majesty (CC BY-SA 3.0).',
    bridges: ['Crown & Duties', '1189 Succession', 'Lionheart Style', '1199 Claim', 'Arthur’s Murder'],
    recto_graphic: {
      type: 'comparison_scale',
      title: '1189 vs 1199: Richard I & John’s Routes to the Throne',
      subtitle: 'Weigh each king’s claim, securing of power, and chivalric vs suspicious character.',
    },
    stages: [
      {
        stage: 1,
        date: 'Sept 1189',
        title: 'The Nature of Medieval Kingship',
        tag: '👑 DUTIES, RIGHTS & RITUALS',
        actor: 'Archbishop of Canterbury & New Monarch',
        trigger: 'Holy Anointing at Westminster, elevating a warrior lord into God’s chosen king.',
        desc: 'nature of kingship • duties • rights • rituals • coronation oath',
        connective:
          'Set strict moral tests: monarchs who ignored justice or lost lands risked seeming unworthy of God’s oil.',
        question: 'What duties, rights, and rituals defined medieval kingship?',
        level_4:
          'Medieval kingship carried sacred duties to defend England, protect the Church, and deliver fair law, royal rights to taxes and obedience, and Westminster coronation rituals of chrism anointing and crown-wearing.',
        image: '/images/richard_and_john/l02_b1_coronation_ritual_ms.jpg',
        image_alt:
          'Illuminated medieval manuscript miniature inscribed in red showing bishops placing a gold crown upon Richard I’s head during his 1189 coronation',
        caption:
          'Fourteenth-century French Chronicle miniature depicting bishops crowning King Richard I (“li rois richars fu coronez”), highlighting religious ceremony and royal legitimacy (Public Domain).',
        vss_stat: 'Anointed by Chrism • Justice & Defence',
        vss_html:
          'The <strong>nature</strong> of <strong>kingship</strong> joined royal <strong>rights</strong> and <strong>duties</strong> with sacred coronation <strong>rituals</strong> at Westminster Abbey.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Becoming king required far more than wearing gold. Every chronicler understood the sacred <strong>nature of kingship</strong> through clear <strong>duties</strong>, <strong>rights</strong>, and solemn <strong>rituals</strong>. In return for the right to levy taxes, summon barons, and command courts, a monarch carried three strict duties. He had to defend the kingdom in war, protect the Church, and deliver honest justice to every subject.',
          '<span class="para-ref">[1.2]</span> Those obligations came alive in the breathtaking Westminster coronation ritual. Bishops rubbed holy chrism oil onto the king’s head, chest, and palms before investing him with sword, ring, and crown. Standing before barons and crowd, he swore a threefold coronation oath to uphold peace, punish theft, and govern mercifully, making royal rule seem ordained by God himself.',
        ],
      },
      {
        stage: 2,
        date: '1189–1190',
        title: 'Richard I’s Claim & Route to Power',
        tag: '🦁 SECURED BY ELEANOR & OFFICES',
        actor: 'Richard I & Eleanor of Aquitaine',
        trigger: 'Eleanor of Aquitaine’s Swift Tour, releasing prisoners and securing magnate oaths.',
        desc: 'Richard I as king • claim to the throne • how power was secured',
        connective:
          'Gave thirty-two-year-old Richard an unchallenged coronation despite having fought his dying father.',
        question: 'How did Richard I press his claim and secure the throne in 1189?',
        level_4:
          'As Henry II’s eldest surviving son, Richard had an overwhelming hereditary claim and secured power rapidly when freed queen mother Eleanor toured England, freed political prisoners, and rewarded barons.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Succession Crisis Briefing',
          title: 'How Richard Secured England in Twelve Weeks (Summer 1189)',
          default_index: 0,
          caption: 'Follow the four swift moves that handed thirty-two-year-old Richard a peaceful crown.',
          steps: [
            {
              tab_label: '1. Undisputed Heir',
              date: 'July 1189',
              badge: 'Eldest Surviving Son',
              color: '#b45309',
              title: 'Henry II Dies at Chinon',
              prose:
                'With his elder brother Henry the Young King already dead (1183), Richard was Henry II’s eldest surviving son and undisputed heir to England, Normandy, and Anjou.',
            },
            {
              tab_label: '2. Eleanor’s Progress',
              date: 'July–Aug 1189',
              badge: 'Royal Mother Freed',
              color: '#dc2626',
              title: 'Eleanor of Aquitaine Holds the Realm',
              prose:
                'Released by Richard after years of captivity under Henry II, redoubtable sixty-seven-year-old Queen Eleanor rode across England taking barons’ loyalty oaths before Richard crossed the Channel.',
            },
            {
              tab_label: '3. Treasury & Allies',
              date: 'Aug 1189',
              badge: 'Strategic Generosity',
              color: '#0284c7',
              title: 'Buying Off Rivals with Lands & Castles',
              prose:
                'Richard charmed England by sealing Winchester’s treasury, showering half-brother Geoffrey with York’s archbishopric, and granting younger brother John vast English counties and rich estates.',
            },
            {
              tab_label: '4. Solemn Coronation',
              date: '3 Sept 1189',
              badge: 'Westminster Abbey',
              color: '#059669',
              title: 'Crowned Amid Splendour & Tragedy',
              prose:
                'Crowned in magnificent ceremony at Westminster, Richard confirmed baronial privileges before raising vast funds—selling offices for cash—to launch the Third Crusade.',
            },
          ],
        },
        vss_img: '/images/richard_and_john/ki_eleanor_aquitaine_effigy.jpg',
        vss_stat: 'Age 31 • 6 Counties Gifted to Prince John',
        vss_html:
          'Born Henry II’s eldest surviving son, <strong>Richard I</strong> secured his <strong>throne</strong> swiftly via <strong>Eleanor of Aquitaine</strong> and lavish grants to Prince John.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> When old Henry II died defeated at Chinon in July 1189, thirty-one-year-old Duke Richard held an unshakeable <strong>claim to the throne</strong>. Earlier elder brothers had already died, leaving Richard the eldest surviving son. Even though Richard had just rebelled alongside Philip II of France against his dying father, English barons recognised him immediately.',
          '<span class="para-ref">[2.2]</span> Moving briskly, Richard showed exactly how <strong>power was secured</strong>. He freed his formidable mother, <strong>Eleanor of Aquitaine</strong>, from sixteen years of house arrest and sent her to England to gather oaths of loyalty. He married off wealthy heiresses, kept loyal officials like William Marshal, and gifted younger brother John six rich counties before his Westminster coronation in September 1189.',
        ],
      },
      {
        stage: 3,
        date: '1189–1199',
        title: 'Richard I’s Character as King',
        tag: '⚔️ CHIVALRY, BRAVERY & NEGLECT',
        actor: 'King Richard I (“Coeur de Lion”)',
        trigger: 'Warrior Reputation, winning Europe’s awe while draining England of silver.',
        desc: 'Richard’s character • brave • ruthless • pious • England as cash cow',
        connective:
          'Left barons admiring his glory even though he visited England for barely six months in ten years.',
        question: 'Why did barons admire Richard’s character despite his ten-year absence?',
        level_4:
          'Barons admired Richard I because he was fearless in battle, generous to brave foes like William Marshal, devout, and decisive, forgiving his ruthless cruelty and using England mainly as a crusade treasury.',
        image: '/images/richard_and_john/l02_b3_richard_i_great_seal.jpg',
        image_alt:
          'Engraving of King Richard I’s First Great Seal depicting the crowned monarch enthroned beneath a crescent and star, wielding a drawn broadsword and orb',
        caption:
          'Engraving of King Richard I’s Great Seal (“RICARDUS DEI GRATIA REX”), pairing crescent and star with raised broadsword to project crusading kingship (Public Domain).',
        vss_stat: '6 Months in England • “Sell London”',
        vss_html:
          'Fearless, pious, and ruthless, <strong>Richard’s character</strong> thrilled chivalric knights even while he treated England mostly as a war chest.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Tall, red-gold haired, and fiercely proud, Richard embodied medieval knighthood’s brightest dream. His <strong>character</strong> combined explosive battlefield courage with genuine piety and cold strategic ruthlessness. He spared loyal William Marshal despite Marshal unhorsing him during his father’s war, yet ordered three thousand Muslim prisoners executed outside Acre when talks stalled.',
          '<span class="para-ref">[3.2]</span> To modern eyes, Richard might seem an absentee neglecter of his realm. He spent barely six months in England during a ten-year reign, joking he would sell London itself if only a rich enough buyer appeared. Yet twelfth-century nobles forgave crushing war taxes because Richard won unmatched glory abroad and held every Continental province firm.',
        ],
      },
      {
        stage: 4,
        date: '1199',
        title: 'King John’s Disputed Claim & Coup',
        tag: '📜 NORMAN CUSTOM VS BRETON NEPHEW',
        actor: 'King John, Arthur of Brittany & Hubert Walter',
        trigger: 'Rival Nephew Claim, dividing the Angevin lands between John and young Arthur.',
        desc: 'John as king • claim to the throne • secured power • Archbishop Walter',
        connective:
          'Split Anjou, Maine, and Touraine away from England and Normandy from day one of John’s rule.',
        question: 'Why was John’s claim to the throne weaker than his brother Richard’s?',
        level_4:
          'John faced a disputed claim in 1199 because his twelve-year-old nephew Prince Arthur—son of John’s late elder brother Geoffrey—had a stronger hereditary right in Anjou, forcing John to rely on Richard’s deathbed backing and English baronial choice.',
        image: '/images/richard_and_john/unit_cover_richard_john_ms.jpg',
        image_alt:
          'Illuminated thirteenth-century folio from Matthew Paris Historia Anglorum showing crowned Plantagenet monarchs Henry II, Richard I, John, and Henry III seated with church models',
        caption:
          'Thirteenth-century folio from Matthew Paris’s Historia Anglorum (BL Royal MS 14 C VII, f.9r) illustrating Henry II (top left), Richard I (top right), and John (bottom left) (British Library, Public Domain).',
        vss_stat: '1199 Crisis • John (Brother) vs Arthur (Nephew)',
        vss_html:
          'In 1199, <strong>John’s claim</strong> clashed with his young nephew <strong>Prince Arthur</strong>, leaving John dependent on Archbishop Hubert Walter and Eleanor of Aquitaine.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> When a crossbow bolt killed Richard outside Châlus in April 1199, no simple succession rule settled the Angevin crown. Unlike Richard, younger brother John held no clean <strong>claim to the throne</strong>. Their late middle brother Geoffrey had left a twelve-year-old son, <strong>Prince Arthur of Brittany</strong>, whom Anjou and French nobles claimed as rightful heir.',
          '<span class="para-ref">[4.2]</span> Once again, raw political speed decided how <strong>power was secured</strong>. Eighty-year-old Eleanor of Aquitaine rallied southern France for her sole surviving son John, while Richard’s deathbed bequest named John heir. In England, Archbishop Hubert Walter and William Marshal persuaded reluctant barons at Northampton to back experienced John over a Breton boy, crowning him at Westminster in May 1199.',
        ],
      },
      {
        stage: 5,
        date: '1202–1203',
        title: 'John’s Character & Murder of Arthur',
        tag: '🗝️ ROUEN TOWER & LASTING STAIN',
        actor: 'King John & Sixteen-Year-Old Prince Arthur',
        trigger: '1203 Disappearance of Arthur, convincing lords their king broke chivalric honour.',
        desc: 'murder of Prince Arthur • John’s character • cruel • suspicious',
        connective:
          'Permanently poisoned baronial trust across France and England before Philip II invaded Normandy.',
        question: 'How did the murder of Prince Arthur and John’s character damage his kingship?',
        level_4:
          'Although John was intelligent and hard-working in court routine, his petty, suspicious, and cruel character—confirmed by the 1203 murder of captured nephew Prince Arthur at Rouen—alienated nobles fatally.',
        image: '/images/richard_and_john/l02_b5_rouen_castle_tower.jpg',
        image_alt:
          'High limestone keep and drum tower of medieval Château de Falaise perched on a rocky outcrop in Normandy',
        caption:
          'Château de Falaise in Normandy, where sixteen-year-old Prince Arthur was first imprisoned after his 1202 capture before vanishing in John’s custody at Rouen (Public Domain).',
        vss_stat: 'April 1203 Disappearance • Chivalric Shock',
        vss_html:
          'Though diligent in court paperwork, <strong>John’s character</strong>—and the 1203 <strong>murder</strong> of <strong>Prince Arthur</strong>—stained him as untrustworthy and cruel.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> King John was neither lazy nor foolish. Unlike absent Richard, John’s <strong>character</strong> combined sharp intelligence, tireless love of law courts, and keen mastery of tax rolls. Yet beneath that energy lurked corrosive flaws: John was wildly moody, fiercely suspicious of great earls, petty in personal grudges, and terrifyingly cruel toward anyone he distrusted.',
          '<span class="para-ref">[5.2]</span> Those dark flaws crystallised in April 1203 after John captured his sixteen-year-old rival Arthur at Mirebeau. Locked first in Falaise and then Rouen, Arthur vanished completely from the world. Monastic chroniclers accused drunken John of stabbing his teenage nephew and dumping his body in the Seine. The <strong>murder of Prince Arthur</strong> disgusted Christendom, convincing French and Norman lords alike to abandon their king.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Medieval Drawing of Crowned King Richard I with Drawn Sword & Shield',
        type: 'visual',
        image: '/images/richard_and_john/l02_src_a_richard_i_portrait_bl.jpg',
        image_alt:
          'Early fourteenth-century painted British Library manuscript miniature of seated King Richard I holding a raised silver sword and three-lions shield',
        caption:
          'Seated portrait of King Richard I from the Brief Abridgement of the Chronicles of England (British Library, Public Domain).',
        provenance:
          'Early 14th-century English royal chronicle illumination depicting seated King Richard I gripping a drawn sword and Plantagenet three-lions shield (British Library, Public Domain).',
        question_badge: 'Source Inference',
        question: 'How does Source A visually express medieval ideals of Richard I’s kingship?',
        model_answer:
          'Source A presents Richard seated enthroned with his sword raised upright and three golden lions emblazoned across his shield, visualising both royal justice at home and invincible chivalric readiness for war.',
        context:
          'Although Richard I introduced England’s three-lions royal arms on his Second Great Seal in 1198, later English chroniclers remembered his image primarily as a fearless warrior.',
        discussion_prompt:
          'Why did medieval knights forgive harsh taxation under a sword-wielding king like Richard more readily than under John?',
      },
      {
        letter: 'B',
        title: 'Source B: Roger of Howden on Richard I’s Second Crown-Wearing at Winchester (April 1194)',
        type: 'text',
        quote:
          'On the seventeenth day of April, King Richard wore the golden crown in state at St Swithun’s Church in Winchester, led solemnly beneath a silk canopy by archbishops, earls, and barons, wiping clean the shame of his foreign captivity.',
        provenance:
          'Adapted from Roger of Howden’s Chronica (c1194–1201), written by a royal clerk who had accompanied Richard I abroad and worked closely in government.',
        question_badge: 'Source Purpose',
        question: 'Why did Richard I stage this elaborate ritual in Source B immediately after returning from German ransom captivity?',
        model_answer:
          'Richard staged this ceremonial crown-wearing in Winchester—England’s ancient treasury city—to publicly reassert his God-anointed authority and erase any humiliation from paying ransom and doing homage to Emperor Henry VI.',
        context:
          'No English king since the Norman Conquest had paid ransom or bowed before a foreign emperor, so Richard carefully choreographed this liturgical spectacle.',
        discussion_prompt:
          'Why did public rituals in cathedrals carry real political weight in an age without newspapers or television?',
      },
      {
        letter: 'C',
        title: 'Source C: Annals of Margam Abbey on the Disappearance of Prince Arthur (c1203–04)',
        type: 'text',
        quote:
          'On Thursday before Easter, after dinner, when King John was drunk and possessed by the devil, he slew Arthur with his own hand inside Rouen tower, tied a heavy stone to the boy’s body, and cast it into the River Seine, where a fisherman’s net later hauled him ashore.',
        provenance:
          'Written by monks at Margam Abbey, Glamorgan (Wales), shortly after Arthur’s April 1203 disappearance; William de Braose’s family stood close to court circles.',
        question_badge: 'Reliability & Provenance',
        question: 'Assess how reliable Source C is for a historian investigating what happened to Prince Arthur in April 1203.',
        model_answer:
          'Written near the time by monks connected with John’s former companion William de Braose, Source C shows genuine contemporary horror that John had Arthur murdered, though its melodramatic eyewitness claim of drunken royal stabbings reflects rumour rather than courtroom proof.',
        context:
          'Whether John killed Arthur personally, ordered his guards to drown him, or had him starved, John never produced Arthur alive to clear his name.',
        discussion_prompt:
          'Did it matter politically whether the rumour in Source C was strictly true once Norman and Breton barons believed it?',
      },
      {
        letter: 'D',
        title: 'Source D: Hubert Walter’s Speech to Reluctant Barons at Northampton (May 1199)',
        type: 'text',
        quote:
          'Know all men here assembled that no one can claim the kingdom unless chosen unanimously by the realm after invoking God’s grace, just as we now elect Count John—experienced in prudence and arms—rather than an untried child raised by French strangers.',
        provenance:
          'Summarised from Matthew Paris’s account of Archbishop Hubert Walter’s 1199 Northampton council speech defending John’s succession over Arthur.',
        question_badge: 'Historical Causation',
        question: 'How does Source D explain the way John secured the English crown despite Prince Arthur’s hereditary claim?',
        model_answer:
          'Hubert Walter appealed to older Anglo-Norman election traditions and argued that an experienced adult warrior like John was safer for England than twelve-year-old Arthur, who was backed by the French king.',
        context:
          'John faced widespread baronial suspicion in May 1199 because he had plotted against Richard back in 1193.',
        discussion_prompt:
          'Why might Hubert Walter’s claim that a king was “elected by the realm” later come back to haunt King John in 1215?',
      },
      {
        letter: 'E',
        title: 'Source E: Purbeck Marble Tomb Effigy of King John in Worcester Cathedral (c1225–30)',
        type: 'visual',
        image: '/images/richard_and_john/ki_king_john_effigy.jpg',
        image_alt:
          'Carved Purbeck marble effigy of crowned King John lying inside Worcester Cathedral choir with miniature bishops beside his head and a lion beneath his feet',
        caption:
          'Purbeck marble tomb effigy of King John inside Worcester Cathedral choir, England’s earliest surviving royal tomb effigy (Geograph 8207621, CC BY-SA 2.0).',
        provenance:
          'Sculpted Purbeck marble effigy above King John’s grave in Worcester Cathedral choir (flanked by carved figures of Saints Oswald and Wulfstan), c1225–30 (Geograph 8207621, CC BY-SA 2.0).',
        question_badge: 'Source Inference',
        question: 'What does John’s choice of burial site in Source E suggest about the contradictions in his character?',
        model_answer:
          'Choosing burial in Worcester Cathedral flanked by two revered English saints shows that despite quarrels with Rome and dark cruelties, John retained a genuine, anxious medieval piety seeking saintly protection for his soul.',
        context:
          'Monastic chroniclers after 1216 hated John for seizing church lands and losing Normandy, creating the dark portrait we inherit—yet Pipe Rolls also show John personally heard hundreds of poorer lawsuits.',
        discussion_prompt:
          'How does balancing Worcester’s pious effigy against Margam Abbey’s murder accusation help explain why historians debate John’s character?',
      },
    ],
    vocab: [
      { term: 'Anointing', definition: 'Rubbing sacred chrism oil onto a monarch’s head, chest, and hands at coronation to mark him as chosen by God.' },
      { term: 'Coronation oath', definition: 'Three solemn vows sworn by a medieval king to uphold Church peace, forbid theft, and judge with fairness and mercy.' },
      { term: 'Primogeniture', definition: 'The custom whereby a ruler’s eldest surviving son—or that son’s direct child—inherits family lands and titles.' },
      { term: 'Aquitaine', definition: 'Vast wealthy duchy in south-western France ruled by Queen Mother Eleanor and cherished by her favourite son Richard.' },
      { term: 'Prince Arthur', definition: 'Son of John’s deceased elder brother Geoffrey of Brittany, whose rival claim split Angevin loyalties in 1199–1203.' },
      { term: 'Chivalry', definition: 'The aristocratic medieval knightly code celebrating battlefield courage, generosity to defeated equals, piety, and honour.' },
      { term: 'Mercenaries', definition: 'Professional hired soldiers from Brabant, Flanders, or Wales paid daily cash wages to fight rather than serving out of feudal duty.' },
      { term: 'Legitimacy', definition: 'The accepted moral and legal right of a monarch to rule in the eyes of barons, bishops, and subjects.' },
      { term: 'Châlus', definition: 'Small French castle in Limousin where a crossbow bolt fatally wounded King Richard I in March–April 1199.' },
      { term: 'Rouen', definition: 'Capital city and fortress of Normandy where Prince Arthur vanished from King John’s custody in April 1203.' },
    ],
    vocab_cloze_text:
      'Sacred [Anointing] and the [Coronation oath] bound medieval kings to protect peace and justice. In 1189, Eleanor of Aquitaine secured Richard’s undisputed succession, and Richard’s fearless [Chivalry] charmed nobles even after his fatal wound at [Châlus]. By contrast, strict [Primogeniture] favoured young [Prince Arthur] in France over John in 1199. Arthur’s mysterious death at [Rouen] in 1203 forever scarred King John’s [Legitimacy].',
    do_now: [
      { stage: 1, question: 'What did a baron physically promise when kneeling to perform homage before the king?', answer: 'Lifelong personal loyalty as the king’s vassal in return for landholding', explanation: 'Homage bound every tenant-in-chief to serve the king faithfully (KT 1.1).' },
      { stage: 2, question: 'Roughly how many days a year of unpaid military service did feudal knight service require?', answer: 'Forty days a year', explanation: 'Forty days’ annual duty forced kings to pay wages or raise cash for long wars (KT 1.1).' },
      { stage: 3, question: 'What legal punishment stripped a rebellious baron of all his lands and castles?', answer: 'Forfeiture', explanation: 'Broken homage justified total confiscation back to the Crown (KT 1.1).' },
      { stage: 4, question: 'Roughly what proportion of English land was controlled by monasteries and bishoprics?', answer: 'Around one-fifth (20%)', explanation: 'Bishops and abbots stood among England’s greatest tenants-in-chief (KT 1.1).' },
      { stage: 5, question: 'Why could Archbishops such as Hubert Walter run royal treasuries so effectively?', answer: 'Trained clergy possessed rare mastery of written Latin and record-keeping', explanation: 'Few lay barons could read or audit formal Pipe Rolls (KT 1.1).' },
    ],
    quiz: [
      { stage: 1, q: 'Which three core duties did every medieval English king swear in his coronation oath?', options: ['Abolish knight service, close ports, and conquer Rome', 'Protect the Church and peace, punish crime, and deliver merciful justice', 'Grant London tax exemption and burn forests', 'Share royal lands equally with every peasant'], a: 'Protect the Church and peace, punish crime, and deliver merciful justice', explanation: 'Christian kingship balanced supreme authority with moral duties to God and realm.' },
      { stage: 1, q: 'Why was anointing with holy chrism oil central to the Westminster coronation ritual?', options: ['It signified that God personally consecrated the king above ordinary nobles', 'It proved the monarch could read Greek', 'It cancelled all previous feudal debts', 'It exempted barons from knight service'], a: 'It signified that God personally consecrated the king above ordinary nobles', explanation: 'Chrism anointing set kings apart as God’s earthly deputies.' },
      { stage: 1, q: 'Which royal rights gave English kings vast leverage over the realm?', options: ['Levying taxes, summoning hosts, controlling justice, and holding forfeiture', 'Minting only bronze coins', 'Appointing the Pope in Rome', 'Banning all town markets'], a: 'Levying taxes, summoning hosts, controlling justice, and holding forfeiture', explanation: 'Strong rights depended upon carrying out expected royal duties.' },
      { stage: 1, q: 'What risked undermining a king’s authority if he ignored his coronation duties?', options: ['Peers could regard him as a tyrant rather than God’s lawful ruler', 'The Pope automatically crowned a Frenchman', 'All silver coins melted', 'Knights became unfree villeins'], a: 'Peers could regard him as a tyrant rather than God’s lawful ruler', explanation: 'Breaking law or losing castles corroded a king’s moral legitimacy.' },
      { stage: 2, q: 'Why was Richard I’s claim to the English throne virtually unchallenged in July 1189?', options: ['He was Henry II’s eldest surviving son', 'He was born inside Canterbury Cathedral', 'He won an election by parish priests', 'Prince Arthur backed his claim'], a: 'He was Henry II’s eldest surviving son', explanation: 'Older brothers had predeceased Henry II, leaving Richard undisputed heir.' },
      { stage: 2, q: 'Who freed political prisoners and toured England in summer 1189 to secure baronial loyalty for Richard?', options: ['Empress Matilda', 'Queen Mother Eleanor of Aquitaine', 'Archbishop Stephen Langton', 'Nicola de la Haye'], a: 'Queen Mother Eleanor of Aquitaine', explanation: 'Released from confinement, energetic sixty-seven-year-old Eleanor secured England smoothly.' },
      { stage: 2, q: 'How did newly crowned Richard I try to keep his younger brother John loyal while preparing for crusade?', options: ['He exiled John to Scotland', 'He granted John six rich English counties and wealthy marriage lands', 'He made John Archbishop of Canterbury', 'He locked John inside Corfe Castle'], a: 'He granted John six rich English counties and wealthy marriage lands', explanation: 'Generous English estates left John almost an independent prince inside England.' },
      { stage: 2, q: 'How did Richard I rapidly raise vast sums of cash in 1189–90 before departing on crusade?', options: ['He sold royal offices, sheriffdoms, and town charters openly for cash', 'He dissolved every abbey in Yorkshire', 'He borrowed silver from Saladin', 'He introduced a 50% land tax'], a: 'He sold royal offices, sheriffdoms, and town charters openly for cash', explanation: 'Richard joked he would sell London itself if he could find a buyer.' },
      { stage: 3, q: 'How much of his ten-year reign (1189–99) did King Richard I physically spend in England?', options: ['Around nine years', 'Roughly half his reign', 'Barely six months in total', 'Zero days'], a: 'Barely six months in total', explanation: 'Richard visited England only twice briefly: for his 1189 coronation and 1194 post-ransom return.' },
      { stage: 3, q: 'Why did Richard I’s absence fail to turn barons against him as it might have done to a lesser ruler?', options: ['He won shining military glory abroad and ruled through gifted ministers like Hubert Walter', 'He cancelled all royal taxes for ten years', 'He handed Parliament permanent powers', 'Nobody noticed he was missing'], a: 'He won shining military glory abroad and ruled through gifted ministers like Hubert Walter', explanation: 'Heroic reputation plus strong administration kept England peaceful.' },
      { stage: 3, q: 'Which two sides of Richard’s character struck contemporaries most vividly?', options: ['Shy cowardice and silence', 'Daring chivalric generosity alongside ruthless cruelty in war', 'Total neglect of religion and love of farming', 'Refusal ever to lift a sword'], a: 'Daring chivalric generosity alongside ruthless cruelty in war', explanation: 'Richard spared William Marshal yet executed 3,000 Acre prisoners.' },
      { stage: 3, q: 'Why did William Marshal stay intensely loyal to Richard I despite fighting him earlier in 1189?', options: ['Richard admired Marshal’s bravery in unhorsing him and rewarded rather than punished him', 'Marshal was Richard’s twin brother', 'Richard paid him with Jerusalem', 'Marshal feared Prince Arthur'], a: 'Richard admired Marshal’s bravery in unhorsing him and rewarded rather than punished him', explanation: 'True chivalry won Marshal’s lifelong devotion to the Plantagenet crown.' },
      { stage: 4, q: 'Why was Prince Arthur of Brittany’s claim considered stronger than John’s in Anjou and France?', options: ['Arthur was the son of John’s older brother Geoffrey, following strict line of birth', 'Arthur was thirty-five years old and famous in Rome', 'Richard I named Arthur heir on his deathbed', 'Pope Innocent III crowned Arthur in Paris'], a: 'Arthur was the son of John’s older brother Geoffrey, following strict line of birth', explanation: 'Breton and Angevin custom favoured the elder brother’s son over a younger uncle.' },
      { stage: 4, q: 'Which two figures proved crucial in persuading barons to crown John in England and Aquitaine in 1199?', options: ['Eleanor of Aquitaine and Archbishop Hubert Walter', 'Saladin and Emperor Henry VI', 'Robert FitzWalter and Prince Louis', 'Benedict of York and Thomas Becket'], a: 'Eleanor of Aquitaine and Archbishop Hubert Walter', explanation: 'Eleanor held Aquitaine while Hubert Walter and William Marshal rallied barons in England.' },
      { stage: 4, q: 'What did Richard I do on his deathbed at Châlus that helped John’s 1199 succession?', options: ['He declared John heir and ordered loyal barons to swear fealty to him', 'He divided England equally between John and Philip II', 'He ordered Eleanor arrested', 'He abolished English kingship'], a: 'He declared John heir and ordered loyal barons to swear fealty to him', explanation: 'Dying Richard recognised adult soldier John over child Arthur.' },
      { stage: 4, q: 'How did the 1199 split over Arthur’s claim leave John vulnerable from day one?', options: ['King Philip II backed Arthur in Anjou, giving French nobles an excuse to fight John', 'English peasants refused to plough fields', 'Dover Castle closed its gates', 'Westminster Abbey burned down'], a: 'King Philip II backed Arthur in Anjou, giving French nobles an excuse to fight John', explanation: 'Philip II used Arthur’s claim to break apart John’s French inheritance.' },
      { stage: 5, q: 'Where did King John capture sixteen-year-old Prince Arthur in July 1202?', options: ['Battle of Arsuf', 'Siege of Mirebeau Castle', 'Lincoln Castle', 'Dürnstein Castle'], a: 'Siege of Mirebeau Castle', explanation: 'John raced overnight to rescue his mother Eleanor and captured Arthur at Mirebeau.' },
      { stage: 5, q: 'Where did chroniclers believe King John murdered Prince Arthur around April 1203?', options: ['Winchester', 'Rouen Tower beside the River Seine', 'Clifford’s Tower, York', 'Canterbury Cloister'], a: 'Rouen Tower beside the River Seine', explanation: 'Arthur vanished in custody at Rouen in April 1203, sparking horror across Europe.' },
      { stage: 5, q: 'Which positive administrative traits coexisted inside King John’s difficult character?', options: ['Sharp intelligence and hard-working engagement with law courts and tax rolls', 'Legendary battlefield victory across Jerusalem', 'Warm humility and generosity to all enemies', 'Complete indifference to written accounts'], a: 'Sharp intelligence and hard-working engagement with law courts and tax rolls', explanation: 'John was industrious and clever, yet ruined his gifts through cruelty and suspicion.' },
      { stage: 5, q: 'What fatal political price did John pay for Arthur’s 1203 murder?', options: ['Shocked barons in Normandy, Anjou, and England saw him as untrustworthy and abandoned him', 'Pope Innocent III awarded him Normandy', 'English wool doubled in value', 'William Marshal moved to Paris'], a: 'Shocked barons in Normandy, Anjou, and England saw him as untrustworthy and abandoned him', explanation: 'Murdering a royal nephew broke feudal and chivalric trust irreversibly.' },
    ],
    tasks: {
      recto_focus: '1189 vs 1199 Succession Weigh-Scale & Paper 2B Q4(b) Explain Why Essay',
      exam_focus: '12m Explain Why (Q4b)',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two features of medieval English kingship between 1189 and 1216. [4 marks]',
        feature1_model:
          'One feature was the sacred coronation ritual at Westminster Abbey. Archbishops anointed the new king with holy chrism oil before crowning him, marking him as God’s chosen ruler above secular earls.',
        feature2_model:
          'A second feature was the monarch’s threefold coronation oath of duty. Every king promised to protect the Church, deliver fair justice, and defend the realm from enemies in exchange for royal taxes and baronial loyalty.',
      },
      q4b: {
        question: 'Explain why King John faced far deeper distrust from English and French nobles than Richard I had done. [12 marks]',
        stimulus: ['The disputed succession of 1199 and Prince Arthur', 'Contrasting royal characters'],
        tier_l1:
          'Barons liked Richard because he was brave and won wars. They hated John because he killed Prince Arthur and had a bad personality.',
        tier_l2:
          'First, John’s claim in 1199 was disputed by Prince Arthur of Brittany, whereas Richard was Henry II’s clear eldest son. When John captured and murdered sixteen-year-old Arthur at Rouen in 1203, nobles felt disgusted. Second, Richard’s chivalric bravery charmed barons, while John’s suspicious, cruel character alienated them.',
        tier_l4:
          '<p>First, the bitter succession crisis of 1199 and the 1203 murder of Prince Arthur corroded John’s legitimacy from the outset. While Richard had risen peacefully in 1189 as Henry II’s eldest surviving son, John’s rival nephew Arthur held a strong claim in Anjou, allowing Philip II to sponsor rebellion. When John captured Arthur at Mirebeau and had him killed in custody at Rouen in April 1203, nobles across Europe saw John as a treacherous breaker of royal kinship.</p><p>Second, the two brothers possessed sharply contrasting characters measured against medieval chivalry. Richard dazzled aristocrats through fearless battlefield courage, courtly generosity to loyal rivals such as William Marshal, and military glory, causing nobles to excuse crushing war taxes. John, though hard-working at law courts, appeared suspicious, vindictive, and petty—keeping noble hostages and humiliating great families.</p><p>Finally, beyond personality and Arthur’s fate, Richard won loyal service from gifted ministers while keeping France at bay, whereas John’s military humiliation in 1204 exposed England directly. When John lost Normandy and taxed English estates relentlessly inside England itself, his flawed character became impossible for barons to forgive.</p>',
      },
    },
    four_corners: {
      prompt: 'Which factor damaged King John’s early kingship (1199–1204) most severely?',
      corners: [
        { label: 'Arthur’s Murder (1203)', summary: 'Killing his teenage captive nephew broke the chivalric code and shocked Europe.' },
        { label: 'Disputed 1199 Claim', summary: 'Normandy and Anjou split apart from day one, inviting Philip II’s intervention.' },
        { label: 'Suspicious Character', summary: 'John alienated proud barons through grudges, paranoia, and vindictive fines.' },
        { label: 'Richard’s Long Shadow', summary: 'Richard left empty coffers alongside an impossible warrior standard to match.' },
      ],
    },
    standoff: {
      prompt: 'Was Richard I a better king for England than King John?',
      leftSide: {
        title: 'Richard Won Glory & Held the Empire',
        points: [
          'Richard visited England barely six months, yet trusted brilliant Justiciars like Hubert Walter.',
          'His legendary bravery at Acre, Arsuf, and in Normandy kept Philip II from overrunning royal lands.',
          'Medieval nobles valued a victorious warrior far above an administrator who lost castles.',
        ],
      },
      rightSide: {
        title: 'Richard Bankrupted the Realm & Ignored Home',
        points: [
          'Richard openly sold English offices for cash and drained the realm with an enormous 1193–94 ransom.',
          'His neglect allowed John to inherit inflated war costs alongside fierce French pressure.',
          'John personally stayed in England hearing poor litigants’ lawsuits, unlike distant Richard.',
        ],
      },
    },
  },

  {
    id: 'lesson_1_3',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: 'Royal Government, Exchequer & Taxation',
    title: 'KT 1.3: Royal Government, Sheriffs & Crown Finances, 1189–1216',
    enquiry: 'How did Richard’s absence and John’s presence shape royal government and Crown revenues?',
    datesBadge: '1189–1216',
    topicLabel: 'Key Topic 1: Life and government in England, 1189–1216',
    specification_anchor:
      '1.3 Royal government and finances: How England was governed when Richard was absent, 1189–99, and during King John’s continued presence in England, 1199–1216 • Royal revenues: the royal demesne and the role of sheriffs in collecting revenues; feudal incidents; scutage; taxes on moveables and income in 1207.',
    learning_objective:
      'Compare Angevin administration during Richard I’s absence (1189–99) and John’s continuous presence (1199–1216), and explain every core lever of royal revenue through to the 1207 Thirteenth tax.',
    key_individual_id: 'geoffrey_fitz_peter',
    banner_image: '/images/richard_and_john/l03_banner_dover_castle_great_tower.jpg',
    banner_caption:
      'Massive square stone keep of Henry II’s Great Tower at Dover Castle, guarding England’s Channel communications and treasury lifeline between England and France (CC BY-SA 4.0).',
    bridges: ['Richard Absent', 'John Present', 'Demesne & Sheriffs', 'Incidents & Scutage', '1207 Thirteenth'],
    recto_graphic: {
      type: 'ledger_grid',
      title: 'The Angevin Exchequer & Royal Revenue Ledger',
      subtitle: 'Audit each Crown income stream, who collected it, and why barons hated its abuse.',
    },
    stages: [
      {
        stage: 1,
        date: '1189–1199',
        title: 'Governing England While Richard Was Absent',
        tag: '🏛️ JUSTICIARS & LONGCHAMP TO WALTER',
        actor: 'William Longchamp & Archbishop Hubert Walter',
        trigger: 'Hubert Walter’s Appointment (1193), uniting Chancellor, Justiciar, and Archbishop.',
        desc: 'Richard was absent, 1189–99 • Chief Justiciar • Hubert Walter • Geoffrey fitz Peter',
        connective:
          'Proved the English administrative machine ran smoothly on writs and courts without the king present.',
        question: 'How was England governed while Richard I stayed absent in 1189–99?',
        level_4:
          'When Richard was absent in 1189–99, England was governed smoothly by Chief Justiciars—especially Archbishop Hubert Walter from 1193 and Geoffrey fitz Peter from 1198—through royal writs, itinerant judges, and Exchequer Pipe Rolls.',
        image: '/images/richard_and_john/l03_b1_scarborough_castle_keep.jpg',
        image_alt:
          'Weathered stone rectangular keep and outer bailey ruins of Scarborough Castle perched on a Yorkshire headland',
        caption:
          'Scarborough Castle keep overlooking the North Sea—one of the key royal fortresses maintained by Crown sheriffs and Justiciars during Richard’s long absence (CC BY-SA 4.0).',
        vss_stat: '10-Year Absence • Run by Justiciars & Pipe Rolls',
        vss_html:
          'When <strong>Richard was absent, 1189–99</strong>, powerful Chief Justiciars like <strong>Hubert Walter</strong> governed England smoothly through courts and county sheriffs.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Ruling England while fighting thousands of miles away tested Angevin government to its limit. How was England governed when <strong>Richard was absent, 1189–99</strong>? Initially the king made an awkward mistake, trusting arrogant chancellor <strong>William Longchamp</strong> until Prince John and angered barons expelled him in 1191. England needed a far steadier statesman to survive.',
          '<span class="para-ref">[1.2]</span> Richard found that statesman in <strong>Archbishop Hubert Walter</strong>, appointed Chief Justiciar in 1193, followed by trained lawyer <strong>Geoffrey fitz Peter</strong> in 1198. Even without a monarch in Westminster, royal clerks sealed Latin writs, travelling judges heard shire cases, and coroners investigated local deaths. The Crown’s machine ran so reliably that England funded Richard’s wars and ransom without collapsing.',
        ],
      },
      {
        stage: 2,
        date: '1199–1216',
        title: 'Governing During John’s Presence',
        tag: '🐎 RESTLESS TRAVEL & PERSONAL SCRUTINY',
        actor: 'King John & Treasury Clerks',
        trigger: 'Loss of Normandy (1204), confining a restless king permanently inside England.',
        desc: 'King John’s continued presence • 1199–1216 • travelling court • direct interference',
        connective:
          'Brought royal judges closer to ordinary townsfolk yet forced English barons to endure John’s daily surveillance.',
        question: 'How did King John’s continued presence in England after 1204 alter rule?',
        level_4:
          'During King John’s continued presence in England (especially after 1204), he toured tirelessly across shires, heard lawsuits personally, audited sheriffs closely, and squeezed feudal dues without baronial breathing space.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Interactive Governance Guide',
          title: 'Two Contrasting Styles: Absent Richard vs Present John',
          default_index: 0,
          caption: 'Compare how distance insulated Richard I while relentless presence magnified hatred of John.',
          steps: [
            {
              tab_label: '1. Absent Authority (1189–99)',
              date: 'Delegated Trust',
              badge: 'Walter & Fitz Peter',
              color: '#0284c7',
              title: 'Strong Justiciars Shielded the Monarch',
              prose:
                'During Richard’s absence, barons blamed harsh taxes on royal ministers rather than the heroic crusader king himself, preserving reverence for the Crown.',
            },
            {
              tab_label: '2. Travel Inside England (1199–1216)',
              date: 'Restless Progresses',
              badge: '40+ Miles Per Day',
              color: '#b45309',
              title: 'King John Never Stayed Still',
              prose:
                'Especially after 1204, John travelled across England up to fifteen times a month, bringing court wagons, judges, and sharp-eyed royal clerks straight to baronial doorsteps.',
            },
            {
              tab_label: '3. Close Law Courts',
              date: 'King’s Bench',
              badge: 'Direct Royal Justice',
              color: '#059669',
              title: 'Accessible Courts for Lesser Landowners',
              prose:
                'John sat personally alongside judges, offering clear records (Charter, Patent, and Close Rolls) and fair hearings to knights who paid legal fees, yet alienating earls.',
            },
            {
              tab_label: '4. Unfiltered Resentment',
              date: 'Zero Buffer Left',
              badge: 'Personal Blame',
              color: '#dc2626',
              title: 'Every Grievance Landed Directly on John',
              prose:
                'Because John meddled in person with every sheriff account and noble marriage, angry barons could no longer blame bad advisers—they blamed the king himself.',
            },
          ],
        },
        vss_img: '/images/richard_and_john/atlas/rj_atlas_era_1_angevin_england_1189_1216.svg',
        vss_stat: '1204–16 Constant Presence • Royal Chancery Rolls',
        vss_html:
          'During <strong>King John’s continued presence</strong> in England, <strong>1199–1216</strong>, royal Chancery records expanded while barons hated his relentless personal interference.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Everything changed during <strong>King John’s continued presence in England, 1199–1216</strong>—above all once France conquered Normandy in 1204. Confined mainly to Britain, John rode relentlessly across counties at thirty miles a day. His clerks kept neat parchment copies of every royal letter on new Chancery Rolls, building a formidable paper trail of daily government.',
          '<span class="para-ref">[2.2]</span> Constant royal presence cut both ways. Knights and townsfolk welcomed a clever king who personally sat in court and improved common-law fairness. Great earls, however, felt suffocated. Watching John audit every account and dictate local bargains face-to-face left zero buffer between unpopular taxes and the monarch himself.',
        ],
      },
      {
        stage: 3,
        date: '1189–1216',
        title: 'The Royal Demesne & Role of Sheriffs',
        tag: '💰 CROWN LANDS & EXCHEQUER TALLIES',
        actor: 'Shire Sheriffs & Exchequer Barons',
        trigger: 'Twice-Yearly Exchequer Audits, counting county farms on chequered woollen cloths.',
        desc: 'royal revenues • royal demesne • sheriffs in collecting revenues',
        connective:
          'Allowed kings to boost ordinary rents by auctioning sheriffdoms to ruthless profit-seekers.',
        question: 'How did the royal demesne and sheriffs generate ordinary Crown revenues?',
        level_4:
          'Kings drew steady ordinary revenues from rents and profits on their own royal demesne estates alongside court fines, all collected twice yearly by county sheriffs who accounted on the Exchequer’s chequered cloth.',
        image: '/images/richard_and_john/l03_b3_pipe_roll_exchequer.jpg',
        image_alt:
          'Medieval wooden British Museum Exchequer tally stick with carved diagonal notches recording Crown revenue',
        caption:
          'Authentic wooden medieval Exchequer tally stick notched to record tax receipts cleanly before being split in two between sheriff and treasury (British Museum / Wikimedia Commons, CC BY-SA 3.0).',
        vss_stat: '~£10,000+ Demesne Rent • Auctioned Sheriffs',
        vss_html:
          '<strong>Royal revenues</strong> depended on rents from the <strong>royal demesne</strong> and tough county <strong>sheriffs</strong> collecting taxes and fines at the Exchequer.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Before summoning any extraordinary war tax, kings lived off regular <strong>royal revenues</strong> drawn from the <strong>royal demesne</strong>. These Crown lands included farms, royal forests, ports, and castles kept directly by the king. Villagers paid rents in silver and grain, while forest courts fined poachers heavily for touching royal deer or timber.',
          '<span class="para-ref">[3.2]</span> Central to collecting revenues stood the county <strong>sheriffs</strong>. Each Easter and Michaelmas, sheriffs brought leather coin bags to Westminster’s Exchequer, sliding counters across a chequered woollen cloth to balance their county farm and notch wooden tally sticks. Both Richard and John increasingly dismissed local gentlemen and sold sheriffdoms to greedy foreign captains, who squeezed villagers relentlessly to turn a profit.',
        ],
      },
      {
        stage: 4,
        date: '1189–1216',
        title: 'Feudal Incidents & Scutage',
        tag: '🛡️ RELIEFS, WARDSHIPS & SHIELD MONEY',
        actor: 'Exchequer Officials & Baronial Heirs',
        trigger: 'Skyrocketing Scutage Rates, turning traditional knight’s shield money into an annual tax.',
        desc: 'feudal incidents • scutage • relief • wardship • marriage',
        connective:
          'Caused barons to feel exploited whenever monarchs hiked reliefs and demanded scutage without actual war.',
        question: 'How did feudal incidents and scutage turn noble obligations into royal income?',
        level_4:
          'Kings tapped feudal incidents—charging reliefs on inheritance, profiting from wardships, and selling noble marriages—while demanding scutage cash instead of knights’ forty-day military service eleven times under John.',
        image: '/images/richard_and_john/l03_b4_john_short_cross_penny.jpg',
        image_alt:
          'Halved medieval silver Short Cross penny struck under King John clipped along the cross to act as a silver halfpenny',
        caption:
          'Halved silver Short Cross penny minted under King John, cut across the reverse cross to make small change for royal dues and market purchases (Portable Antiquities Scheme FindID 418869, CC BY-SA 2.0).',
        vss_stat: '11 Scutages Under John • Soaring Reliefs',
        vss_html:
          'Monarchs milked <strong>feudal incidents</strong>—reliefs, wardships, and heiress marriages—and levied heavy <strong>scutage</strong> cash payments instead of mounted knights.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Alongside demesne rents, medieval kings relied heavily on lucrative <strong>feudal incidents</strong>. Whenever a tenant-in-chief died, his son paid a stiff entry fee called a relief before inheriting family estates. Kings also seized profits from under-age heirs through wardship and sold widows’ and heiresses’ marriages for thousands of marks. John pushed reliefs from traditional modest sums to crushing penalties.',
          '<span class="para-ref">[4.2]</span> An even sharper weapon was <strong>scutage</strong>—literally ‘shield money’. Barons paid a cash rate per knight’s fee instead of marching in person so the king could hire professional mercenaries. Whereas earlier kings collected scutage modestly every few years, John demanded eleven brutal scutages in sixteen years, even charging barons when no army sailed abroad.',
        ],
      },
      {
        stage: 5,
        date: '1207',
        title: 'Taxes on Moveables & Income (1207)',
        tag: '📊 THE INNOVATIVE THIRTEENTH LEVY',
        actor: 'King John & Royal Tax Assessors',
        trigger: 'Oxford council approving the 1207 Thirteenth assessment across personal moveables and pay.',
        desc: 'taxes on moveables and income in 1207 • £60,000 yield • national assessment',
        connective:
          'Raised sixty thousand pounds nationwide while leaving English taxpayers bitter over broken campaign promises.',
        question: 'Why was the 1207 tax on moveables and income such a decisive breakthrough?',
        level_4:
          'Passed by a Great Council in January 1207 to reconquer Normandy, the Thirteenth tax assessed all moveables—cattle, grain, coin, and income—raising nearly £60,000 in England’s widest national levy.',
        image: '/images/richard_and_john/atlas/rj_atlas_era_1_angevin_england_1189_1216.svg',
        image_alt:
          'Historical GIS reference atlas of Angevin England 1189 to 1216 showing Westminster and Winchester Exchequer seats alongside northern and eastern counties',
        caption:
          'Reference Map: Royal Exchequer centres at Westminster and Winchester administering nationwide taxes across England’s shires (Original Hub Natural Earth Cartographic IP).',
        vss_stat: '~£60,000 Raised in 1207 • 1/13th of Goods',
        vss_html:
          'Approved at Oxford in <strong>1207</strong>, John’s extraordinary <strong>taxes on moveables and income</strong> raised sixty thousand pounds—fuelling bitterness when no campaign sailed.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> After losing Normandy, John needed cash on a wholly new scale beyond medieval land rents. Following Richard’s 1188 Saladin Tithe example, John persuaded an Oxford council to grant <strong>taxes on moveables</strong> and income in 1207. Every layman—baron, merchant, or villager—had to swear on oath the true value of his personal possessions and annual pay.',
          '<span class="para-ref">[5.2]</span> Royal assessors rode through hundreds and towns collecting one shilling for every thirteen shillings of cows, ploughs, cash, and stored grain. The 1207 Thirteenth raised a staggering sixty thousand pounds—dwarfing normal yearly revenue. Yet when John spent the fortune mainly on domestic security rather than invading France, English taxpayers swore never to forgive royal deceit.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Richard fitz Nigel’s Dialogue of the Exchequer on Counting Royal Money (c1179, In Use 1189–1216)',
        type: 'text',
        quote:
          'The Exchequer takes its name from a chequered oblong cloth spread on the table like a chessboard. Across its marked columns, calculators move small silver counters to show what each sheriff owes from Crown lands, fines, and forests, lest any penny vanish unrecorded.',
        provenance:
          'Adapted from Bishop Richard fitz Nigel, Dialogus de Scaccario (written for Henry II and consulted directly by Hubert Walter’s clerks throughout Richard I and John’s reigns).',
        question_badge: 'Administrative Insight',
        question: 'What does Source A reveal about the efficiency of England’s central treasury even while kings travelled abroad?',
        model_answer:
          'Source A demonstrates that the Westminster Exchequer relied on a clear, standardised visual counting system checked twice yearly against written Pipe Rolls, allowing royal clerks to track shire revenues reliably whether Richard I was on crusade or at home.',
        context:
          'Annual Pipe Rolls still survive cleanly from both Richard I’s and King John’s reigns, giving historians unmatched evidence of medieval taxation.',
        discussion_prompt:
          'Why did having an accurate Exchequer Pipe Roll become a double-edged sword for ordinary English barons under King John?',
      },
      {
        letter: 'B',
        title: 'Source B: Authentic Brown Wax Great Seal of King John Attached to Royal Parchment (1215)',
        type: 'visual',
        image: '/images/richard_and_john/l03_src_b_john_great_seal.jpg',
        image_alt:
          'Large circular brown beeswax Great Seal of King John mounted on twin parchment strips bearing a rider figure on horseback',
        caption:
          'King John’s brown beeswax Great Seal appended to a royal charter in June 1215 (British Library Add MS 4838, Public Domain).',
        provenance:
          'Surviving impression of King John’s Great Seal in dark beeswax attached to a 1215 royal document (British Library Add MS 4838, Public Domain).',
        question_badge: 'Material Culture',
        question: 'Why was possessing and protecting the royal Great Seal shown in Source B critical when kings ruled from afar?',
        model_answer:
          'A royal writ or land charter carried legal force anywhere in England only once stamped with the King’s Great Seal, meaning whichever Justiciar or Chancellor guarded that seal wielded real royal power during Richard I’s absence.',
        context:
          'When Richard I sailed on crusade, his chancellor carried the Great Seal inside England; on returning in 1194, Richard had a brand-new Great Seal engraved and charged lords fees to re-seal old charters!',
        discussion_prompt:
          'Why did forcing barons to pay to re-seal existing charters in 1194 create anger even among Richard’s supporters?',
      },
      {
        letter: 'C',
        title: 'Source C: Contemporary Pipe Roll Audit Showing John’s Soaring Feudal Relief Demands (1200–1211)',
        type: 'text',
        quote:
          'Nicholas de Stuteville accounts for ten thousand marks for having his brother’s barony of Cottingham. John de Lacy owes seven thousand marks within four years to enter his father’s lands as Constable of Chester, and shall forfeit his estates if a single payment falls short.',
        provenance:
          'Compiled from King John’s Chancery Fine Rolls and Exchequer Pipe Rolls (1205–1213), recording exact feudal relief debts charged to baronial heirs.',
        question_badge: 'Evidence Evaluation',
        question: 'How does Source C prove that feudal incidents became a major cause of anger against King John?',
        model_answer:
          'Whereas customary relief for a barony was around one hundred pounds, Source C proves John charged staggering sums of 7,000 to 10,000 marks (£4,666–£6,666), trapping noble families in impossible debts backed by the threat of forfeiture.',
        context:
          'King John’s own Fine Rolls recorded ‘proffers’ in gold, cash, and palfreys paid merely to gain royal favour or win simple justice.',
        discussion_prompt:
          'Why could barons legally challenge an unreasonable 10,000-mark relief even though the king technically had the right to charge a relief?',
      },
      {
        letter: 'D',
        title: 'Source D: Stone Ruins of Corfe Castle Keep, Dorset — King John’s Coastal Treasury Fortress',
        type: 'visual',
        image: '/images/richard_and_john/l03_src_d_corfe_castle_ruins.jpg',
        image_alt:
          'Tall shattered limestone keep of Corfe Castle standing atop a steep green Purbeck chalk hill against blue sky',
        caption:
          'Ruins of Corfe Castle Keep in Dorset, where King John guarded crown jewels, tax treasure, and political prisoners (Geograph 3098044, CC BY-SA 2.0).',
        provenance:
          'Photograph of Corfe Castle Keep atop Purbeck Hill, Dorset—modernised by King John with his Gloriette palace as a fortified southern treasury and state prison (Geograph 3098044, CC BY-SA 2.0).',
        question_badge: 'Site Provenance',
        question: 'Why did King John invest heavily in strongholds like Corfe Castle shown in Source D during his presence in England?',
        model_answer:
          'After 1204, Corfe Castle gave John a heavily fortified coastal treasury close to Channel ports where he safely locked away silver coin reserves, hostages from noble families, and captured knights.',
        context:
          'John spent over £1,300 transforming Corfe, making it notorious in chronicles as the prison where rebellious nobles’ families starved.',
        discussion_prompt:
          'How did keeping silver hoarded inside royal castles like Corfe fuel suspicion among barons paying heavy taxes?',
      },
      {
        letter: 'E',
        title: 'Source E: St Albans Chronicler on the Impact of the 1207 Thirteenth Tax',
        type: 'text',
        quote:
          'In the month of February, the King ordered a thirteenth part of every moveable good and rent from all laymen throughout England, and even demanded the same from priests’ goods. Thus Archbishop Geoffrey of York fled the kingdom rather than consent to such an unheard-of exaction.',
        provenance:
          'Adapted from Roger of Wendover, Flores Historiarum (St Albans Chronicle), assessing national reaction to the 1207 tax on moveables and income.',
        question_badge: 'Reliability & Tone',
        question: 'Why did the 1207 tax described in Source E provoke such outrage across clergy and laity alike?',
        model_answer:
          'Unlike traditional land taxes paid occasionally by earls, the 1207 Thirteenth invaded every household’s cattle, tools, and wages—and alienated John’s own half-brother Archbishop Geoffrey by threatening clergy incomes too.',
        context:
          'Clergy argued fiercely that Pope Innocent III alone could authorise taxes upon Church property, sparking royal-clerical clashes.',
        discussion_prompt:
          'Why did the 1207 Thirteenth succeed administratively in collecting £60,000 despite failing politically?',
      },
    ],
    vocab: [
      { term: 'Chief Justiciar', definition: 'The king’s deputy who governed England, led courts, and supervised finances whenever the monarch was abroad.' },
      { term: 'Hubert Walter', definition: 'Archbishop of Canterbury and Chief Justiciar (1193–98) who kept England orderly and raised Richard’s massive ransom.' },
      { term: 'Royal demesne', definition: 'Estates, royal forests, towns, and ports kept permanently under the king’s direct ownership for steady annual rent.' },
      { term: 'Exchequer', definition: 'The central royal financial office at Westminster where sheriffs settled county accounts twice a year on a chequered cloth.' },
      { term: 'Sheriff', definition: 'The senior royal officer in each shire responsible for collecting royal demesne rents, enforcing writs, and holding county courts.' },
      { term: 'Tally stick', definition: 'A notched hazelwood rod split lengthwise to give both sheriff and Exchequer matching receipts of paid taxes.' },
      { term: 'Feudal incidents', definition: 'Extra royal payments triggered by family events such as reliefs on inheritance, wardships, and selling heiress marriages.' },
      { term: 'Relief', definition: 'A traditional cash entry payment demanded from an heir before taking lawful possession of an inherited barony.' },
      { term: 'Scutage', definition: 'Literally “shield money”—cash paid per knight’s fee in place of personal military service, raised eleven times by John.' },
      { term: 'Taxes on moveables', definition: 'Revolutionary royal levies (like the 1207 Thirteenth) taking a fraction of all movable goods, crops, livestock, and annual income.' },
    ],
    vocab_cloze_text:
      'While Richard fought abroad, [Chief Justiciar] Hubert Walter relied on the Westminster [Exchequer] and notched wooden [Tally stick] receipts to audit every county [Sheriff]. Alongside rents from the [Royal demesne], kings levied harsh [Scutage] payments and inflated Feudal incidents like inheritance [Relief] fees. In 1207, John went further by imposing nationwide [Taxes on moveables] raising sixty thousand pounds.',
    do_now: [
      { stage: 1, question: 'Whose royal claim conflicted with John’s across Normandy and Anjou in 1199?', answer: 'Twelve-year-old Prince Arthur of Brittany', explanation: 'Arthur was son of John’s deceased elder brother Geoffrey (KT 1.2).' },
      { stage: 2, question: 'Which city in Normandy saw Prince Arthur vanish permanently from custody in April 1203?', answer: 'Rouen', explanation: 'Suspicion that John murdered Arthur at Rouen ruined noble loyalty (KT 1.2).' },
      { stage: 3, question: 'How much of his ten-year reign did King Richard I actually spend inside England?', answer: 'Barely six months', explanation: 'Crusade, captivity, and Normandy wars kept Richard abroad almost constantly (KT 1.2).' },
      { stage: 4, question: 'What solemn vow at coronation bound every medieval monarch to deliver peace and justice?', answer: 'The coronation oath', explanation: 'Anointing and the threefold oath defined Christian royal legitimacy (KT 1.2).' },
      { stage: 5, question: 'What penalty enabled a monarch to seize lands from a rebellious tenant-in-chief?', answer: 'Forfeiture', explanation: 'Broken homage justified confiscating rebel estates to the Crown (KT 1.1).' },
    ],
    quiz: [
      { stage: 1, q: 'Who governed England most successfully as Chief Justiciar during Richard’s later absence (1193–98)?', options: ['Archbishop Hubert Walter', 'Robert FitzWalter', 'Prince Arthur', 'Abbot Samson'], a: 'Archbishop Hubert Walter', explanation: 'Hubert Walter kept England stable while raising Richard’s ransom and Normandy war chests.' },
      { stage: 1, q: 'Why was William Longchamp driven out of England by barons and Prince John in 1191?', options: ['He refused to speak Latin', 'His arrogance and distrust of English earls sparked unified aristocratic backlash', 'He surrendered London to Saladin', 'He tried to abolish royal taxes'], a: 'His arrogance and distrust of English earls sparked unified aristocratic backlash', explanation: 'Longchamp alienated magnates, forcing Richard to send wiser ministers.' },
      { stage: 1, q: 'Which office kept England’s finances, writs, and judges running smoothly while Richard stayed abroad?', options: ['The Chief Justiciar, travelling justices, and Westminster Exchequer', 'Monthly elected peasant assemblies', 'A French garrison from Paris', 'Town weavers alone'], a: 'The Chief Justiciar, travelling justices, and Westminster Exchequer', explanation: 'Angevin legal and treasury routines did not need the king sitting in London daily.' },
      { stage: 1, q: 'Who replaced Hubert Walter as Chief Justiciar in 1198 and served John faithfully until 1213?', options: ['Geoffrey fitz Peter', 'William Longchamp', 'Stephen Langton', 'William de Braose'], a: 'Geoffrey fitz Peter', explanation: 'Geoffrey fitz Peter acted as an experienced legal brake on John until his death in 1213.' },
      { stage: 2, q: 'Why did King John spend nearly all of 1204–16 physically present inside England?', options: ['King Philip II conquered Normandy and his continental core lands in 1204', 'Richard I forbade him from ever sailing to France', 'England suffered a ten-year blizzard', 'Papal law confined him to Westminster'], a: 'King Philip II conquered Normandy and his continental core lands in 1204', explanation: 'Losing Normandy meant John lived and ruled chiefly inside England.' },
      { stage: 2, q: 'How did John’s constant presence affect royal record-keeping and law courts?', options: ['Chancery clerks launched permanent Charter, Patent, and Close Rolls and heard thousands of suits', 'All written rolls were burned', 'Sheriffs lost permission to hold courts', 'Justices stopped riding on circuit'], a: 'Chancery clerks launched permanent Charter, Patent, and Close Rolls and heard thousands of suits', explanation: 'John’s reign marked a great leap in surviving written government records.' },
      { stage: 2, q: 'Why did barons grow angrier under present King John than under absent Richard?', options: ['John personally intervened in shire audits, family marriages, and fines without any minister buffer', 'John stayed hidden in Dover Castle for ten years', 'Richard I returned 90% of taxes', 'John banned all royal tournaments'], a: 'John personally intervened in shire audits, family marriages, and fines without any minister buffer', explanation: 'Close scrutiny made great earls feel harassed and directly victimised by the king.' },
      { stage: 2, q: 'How often did John’s court move across England each month?', options: ['Once a year at Easter', 'Up to fifteen times a month covering dozens of miles daily', 'Only when London flooded', 'Never left Westminster Hall'], a: 'Up to fifteen times a month covering dozens of miles daily', explanation: 'Itinerant travel brought royal authority and heavy household hospitality costs to every region.' },
      { stage: 3, q: 'What formed the core of the king’s ordinary income under the royal demesne?', options: ['Rents and produce from estates, royal forests, ports, and castles kept directly by the Crown', 'Gifts from Jerusalem', 'Town church tithes', 'Loans from Venice alone'], a: 'Rents and produce from estates, royal forests, ports, and castles kept directly by the Crown', explanation: 'Kings owned roughly one-fifth of English land outright as royal demesne.' },
      { stage: 3, q: 'How did county sheriffs settle their shire revenue accounts twice a year at Westminster?', options: ['Across the Exchequer’s chequered counting cloth using counters and notched wooden tally sticks', 'By bringing sacks of wheat directly into the Abbey', 'Through Scottish banking guilds', 'Wait-listed until a king died'], a: 'Across the Exchequer’s chequered counting cloth using counters and notched wooden tally sticks', explanation: 'The Exchequer audited every sheriff’s county farm every Easter and Michaelmas.' },
      { stage: 3, q: 'Why did English barons complain bitterly about sheriffs appointed by Richard and John?', options: ['Kings auctioned sheriffdoms to greedy captains and mercenaries who squeezed shires for profit', 'Sheriffs gave away royal forests free', 'All sheriffs were illiterate peasants', 'Sheriffs refused to collect murder fines'], a: 'Kings auctioned sheriffdoms to greedy captains and mercenaries who squeezed shires for profit', explanation: 'Paying extra ‘increments’ to win office meant sheriffs extorted heavier fines locally.' },
      { stage: 3, q: 'What heavy fines could royal forest courts impose inside royal demesne woods?', options: ['Brutal cash penalties for hunting Crown deer or clearing forest trees', 'Free firewood for every village', 'Closing parish monasteries', 'Forcing sheriffs to move abroad'], a: 'Brutal cash penalties for hunting Crown deer or clearing forest trees', explanation: 'Forest Law protected deer and raised substantial revenue for the Crown.' },
      { stage: 4, q: 'Which three payments were classic medieval feudal incidents?', options: ['Reliefs on inheritance, wardship revenues, and selling heiress marriages', 'Salt tax, poll tax, and window tax', 'Guild dues, church tithes, and wool tolls', 'Ransom pennies, crusading crosses, and tallages'], a: 'Reliefs on inheritance, wardship revenues, and selling heiress marriages', explanation: 'Feudal incidents turned aristocratic family transitions into royal money.' },
      { stage: 4, q: 'What was scutage?', options: ['‘Shield money’ paid per knight’s fee in place of sending knights for forty days', 'A fine for damaging Rochester bridge', 'An ecclesiastical tax ordered by Rome', 'A gift paid at Westminster Abbey'], a: '‘Shield money’ paid per knight’s fee in place of sending knights for forty days', explanation: 'Scutage gave monarchs cash to hire trained mercenaries.' },
      { stage: 4, q: 'How many times did King John levy scutage across his seventeen-year reign?', options: ['Twice only', 'Four times', 'Eleven times—at soaring rates even when no army sailed', 'Thirty times'], a: 'Eleven times—at soaring rates even when no army sailed', explanation: 'John’s eleven scutages far exceeded traditional wartime emergency practice.' },
      { stage: 4, q: 'Why did charging reliefs of 7,000–10,000 marks enrage noble families under John?', options: ['It crushed heirs under lifelong Crown debt under threat of total forfeiture', 'Heirs wanted to pay in wool sacks instead', 'It forced knights to serve eighty days', 'Bishops abolished all reliefs'], a: 'It crushed heirs under lifelong Crown debt under threat of total forfeiture', explanation: 'Indebted barons faced political blackmail whenever John wanted obedience.' },
      { stage: 5, q: 'How did the 1207 tax differ fundamentally from older feudal land dues?', options: ['It assessed one-thirteenth of every layman’s personal moveables (goods, livestock, grain) and annual income', 'It taxed only French merchants in Calais', 'It applied strictly to knights’ armour', 'It excused merchants and peasants completely'], a: 'It assessed one-thirteenth of every layman’s personal moveables (goods, livestock, grain) and annual income', explanation: 'Evaluating movable goods and pay captured urban and commercial wealth across all shires.' },
      { stage: 5, q: 'Approximately how much silver did King John’s 1207 Thirteenth tax raise?', options: ['£4,000', '£15,000', 'Nearly £60,000', '£500,000'], a: 'Nearly £60,000', explanation: '£60,000 made the 1207 Thirteenth one of the largest cash taxes in English medieval history.' },
      { stage: 5, q: 'Why did Archbishop Geoffrey of York flee England over the 1207 levy?', options: ['John demanded payment from clergy incomes too, defying Church tax immunity', 'York flooded in February 1207', 'He wanted to join Philip II at Bouvines', 'London merchants arrested him'], a: 'John demanded payment from clergy incomes too, defying Church tax immunity', explanation: 'Taxing clerical goods directly without papal consent broke canon law.' },
      { stage: 5, q: 'Why did the 1207 Thirteenth worsen trust even though John won Great Council approval at Oxford?', options: ['John never led the promised expedition to recover Normandy after collecting the £60,000', 'Sheriffs lost all receipts in the Thames', 'Barons wanted a heavier Fourteenth rate instead', 'It financed Richard I’s ransom'], a: 'John never led the promised expedition to recover Normandy after collecting the £60,000', explanation: 'Taxpayers felt cheated when John stayed home and stockpiled silver in castles.' },
    ],
    tasks: {
      recto_focus: 'Exchequer Revenue Ledger & Paper 2B Q4(a) + Q4(b) Finance Drills',
      exam_focus: '4m Features + 12m Explain Why',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two features of how England was governed while King Richard I was absent, 1189–99. [4 marks]',
        feature1_model:
          'One feature was delegation to strong Chief Justiciars after Longchamp’s fall. From 1193, Archbishop Hubert Walter—followed by Geoffrey fitz Peter in 1198—exercised full royal authority through sealed writs and county courts.',
        feature2_model:
          'A second feature was the steady twice-yearly accounting of the Westminster Exchequer. Sheriffs answered before Treasury barons over Pipe Rolls and tally sticks, raising steady revenues and Richard’s ransom without England collapsing.',
      },
      q4b: {
        question: 'Explain why King John succeeded in raising huge royal revenues in England between 1199 and 1214. [12 marks]',
        stimulus: ['Royal demesne, sheriffs and feudal incidents', 'Taxes on moveables and income in 1207'],
        tier_l1:
          'John raised lots of money because his sheriffs collected rents from royal lands and taxed knights with scutage. In 1207 he introduced a new tax on people’s goods that raised £60,000.',
        tier_l2:
          'First, John squeezed ordinary revenues from his royal demesne and auctioned county sheriffdoms to men who enforced fines aggressively alongside ruthless feudal incidents and eleven scutages. Second, he innovated through the 1207 Thirteenth on moveables and income, collecting £60,000. Third, John’s constant presence after 1204 let him audit accounts personally.',
        tier_l4:
          '<p>First, King John extracted extraordinary sums by sharpening traditional demesne, sheriff, and feudal revenues. By dismissing gentlemen sheriffs and auctioning shire offices to profit-seeking captains, he boosted revenues from the royal demesne and forest courts, while imposing eleven soaring scutages and charging astronomical inheritance reliefs of up to 10,000 marks backed by forfeiture threats.</p><p>Second, John demonstrated remarkable administrative innovation through the 1207 Thirteenth tax on moveables and income. Rather than relying solely on outdated land assessments, sworn royal juries valued cattle, grain, tools, and wages across England, harvesting nearly £60,000 in a single campaign levy.</p><p>Finally, beyond these two financial engines, John’s constant personal presence inside England after the 1204 loss of Normandy allowed no debtor to hide. Touring counties ceaselessly alongside new Chancery Rolls, John personally tracked reliefs, wardships, and fines—raising unrivalled treasure at the steep cost of baronial hatred.</p>',
      },
    },
    four_corners: {
      prompt: 'Which aspect of Angevin government proved most significant for Crown strength between 1189 and 1214?',
      corners: [
        { label: 'Hubert Walter’s Justiciarship', summary: 'Kept courts, Pipe Rolls, and taxes running seamlessly while Richard spent 9 years away.' },
        { label: 'The Exchequer & Sheriffs', summary: 'Twice-yearly audits, tally sticks, and auctioned sheriffdoms extracted steady cash.' },
        { label: 'Feudal Incidents & Scutage', summary: 'Eleven scutages plus huge inheritance reliefs turned baronial duty into leverage.' },
        { label: 'The 1207 Thirteenth Tax', summary: 'Tapping personal moveables and income yielded an unprecedented £60,000.' },
      ],
    },
    standoff: {
      prompt: 'Was King John’s continuous presence in England after 1204 a strength or a disaster for royal government?',
      leftSide: {
        title: 'Administrative Strength & Efficiency',
        points: [
          'Launched permanent Charter, Patent, and Close Rolls preserving royal justice accurately.',
          'Allowed John to sit in court personally and extract a record £60,000 via the 1207 tax.',
          'Tightened sheriff accountability directly without relying on distant deputies.',
        ],
      },
      rightSide: {
        title: 'Political Disaster for Baronial Trust',
        points: [
          'Removed the buffer between royal tax greed and aristocratic resentment once Richard’s ministers passed.',
          'Constant royal travel burdened host counties and turned every relief dispute into a personal feud.',
          'Relentless personal surveillance forged the rebel coalition of 1215.',
        ],
      },
    },
  },

  {
    id: 'lesson_1_4',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.4',
    thematic_strand: 'Society, Urban Growth & Religious Persecution',
    title: 'KT 1.4: Countryside, Towns & Jews in Medieval England, 1189–1216',
    enquiry: 'How did rural life contrast with towns, and why did Jews face pogroms and royal exploitation?',
    datesBadge: '1189–1216',
    topicLabel: 'Key Topic 1: Life and government in England, 1189–1216',
    specification_anchor:
      '1.4 English society: Countryside (the nature of agriculture and peasant life) • Towns (life in towns, their role in the economy) • Jews in Medieval England (legal status, role in moneylending, antisemitism, the causes and extent of the pogroms of 1189–90, including at the coronation of Richard I, royal exploitation via taxes).',
    learning_objective:
      'Compare rural peasant agriculture with growing chartered towns, and explain the legal status, moneylending role, antisemitic pogroms of 1189–90, and Crown tax exploitation of English Jews.',
    key_individual_id: 'benedict_of_york',
    banner_image: '/images/richard_and_john/l04_banner_cliffords_tower_york.jpg',
    banner_caption:
      'Stone keep of Clifford’s Tower standing upon the motte of York Castle, site of the March 1190 massacre where roughly 150 Jewish residents perished inside the earlier wooden keep (CC BY-SA 4.0).',
    bridges: ['Rural Peasantry', 'Chartered Towns', 'Jewish Legal Status', '1189–90 Pogroms', 'Tallage Exploitation'],
    recto_graphic: {
      type: 'society_triangle',
      title: 'Tri-Sector English Society & 1189–90 York Pogrom Chain',
      subtitle: 'Contrast open-field villages with chartered towns and trace how debt + antisemitism triggered 1190 violence.',
    },
    stages: [
      {
        stage: 1,
        date: '1189–1216',
        title: 'The Countryside: Agriculture & Peasant Life',
        tag: '🌾 OPEN-FIELD ARABLE STRIPS & HARVEST',
        actor: 'Villeins, Freemen & Peasant Families',
        trigger: 'Three-Field Crop Rotation, anchoring seasonal village survival around wheat and oats.',
        desc: 'countryside • nature of agriculture • peasant life • open fields • hunger',
        connective:
          'Ensured rural families lived at the mercy of harvest weather, manor lords’ tolls, and royal taxes.',
        question: 'What shaped agriculture and peasant life in the English countryside?',
        level_4:
          'In the countryside, nine in ten English people lived in villages farming open arable strips under three-field rotation; unfree villeins worked their lord’s fields and endured smoky cottages, harvest famine risk, and strict manor tolls.',
        image: '/images/richard_and_john/l04_b1_medieval_ox_plough.jpg',
        image_alt:
          'Medieval manuscript detail showing a peasant guiding a wheeled wooden plough pulled by two oxen across ridged arable strips',
        caption:
          'Detail from Les Très Riches Heures showing a peasant guiding a wheeled ox-plough across ridged open-field strips while villagers prune and sow nearby (Public Domain).',
        vss_stat: '~90% Rural • 3-Field Strip Farming',
        vss_html:
          'Across the <strong>countryside</strong>, the <strong>nature of agriculture</strong> centred on oxen, open-field strips, and seasonal toil governing tough <strong>peasant life</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Nine out of ten English subjects lived in the <strong>countryside</strong>, waking with cockcrow inside timber cottages shared by smoky hearths and winter livestock. To understand the <strong>nature of agriculture</strong>, picture vast hedgeless open fields divided into narrow scattered strips around every village. Farmers rotated winter wheat, spring barley or oats, and rested fallow land each year so exhausted soil could recover.',
          '<span class="para-ref">[1.2]</span> Hardship framed ordinary <strong>peasant life</strong> from cradle to grave. Alongside ploughing the lord’s estate, villein families paid fees to grind flour at the manor watermill, bake inside his oven, or graze pigs in woods. One wet summer could wipe out village grain, forcing families onto meagre pottage stews of peas, beans, and coarse black rye bread.',
        ],
      },
      {
        stage: 2,
        date: '1189–1216',
        title: 'Towns & Their Role in the Economy',
        tag: '🏘️ GUILDS, MARKETS & ROYAL CHARTERS',
        actor: 'Burgesses, Craft Guilds & Wool Merchants',
        trigger: 'Purchased Royal Charters, freeing prosperous towns from local lords’ tolls.',
        desc: 'Towns • life in towns • role in the economy • guilds • charters • wool',
        connective:
          'Generated booming wool and tin customs that transformed ports into vital silver engines for the Crown.',
        question: 'How did life in towns differ from villages, and what was their economic role?',
        level_4:
          'Life in towns offered freedom through royal charters, crowded timber streets, and craft guilds setting prices and standards, while towns drove the English economy as trading hubs exporting raw wool to Flanders.',
        image: '/images/richard_and_john/l04_b2_luttrell_watermill.jpg',
        image_alt:
          'Fourteenth-century Luttrell Psalter marginal miniature showing a medieval timber-framed watermill with spinning waterwheel and woven fish traps',
        caption:
          'Medieval watermill marginal miniature from the Luttrell Psalter (BL Add MS 42130, f.181r), illustrating rural grain processing and water engineering (British Library, CC0 1.0).',
        vss_stat: 'Chartered Liberties • Guild Monopoly & Wool Exports',
        vss_html:
          '<strong>Life in towns</strong> revolved around bustling markets and craft guilds, giving <strong>towns</strong> a vital <strong>role in the economy</strong> via wool exports and Crown charters.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> By contrast, <strong>life in towns</strong> pulsed with trade, bustle, and newfound freedom. London, York, Norwich, Bristol, and Lincoln hummed with bakers, blacksmiths, tanners, and weavers leaning out over narrow cobbled alleys. By 1189, any unfree runaway villein who lived unclaimed inside a chartered town for a year and a day became free. Town air made you free.',
          '<span class="para-ref">[2.2]</span> Prosperity gave growing <strong>towns</strong> a mighty <strong>role in the economy</strong>. Merchant and craft guilds policed weights, set wages, and excluded outsiders, turning markets into engines of silver coin. Flemish looms craved fine English wool from Yorkshire and the Cotswolds. Richard I and John both sold dozens of town charters for hefty cash sums, swapping self-government rights for ready royal revenue.',
        ],
      },
      {
        stage: 3,
        date: '1189–1216',
        title: 'Jews in Medieval England: Legal Status & Loans',
        tag: '📜 ROYAL WARDS & CREDIT NETWORKS',
        actor: 'English Jewish Communities & Aaron of Lincoln’s Heirs',
        trigger: 'Church Usury Ban, leaving Christian knights reliant on Jewish lenders while Crown owned Jews.',
        desc: 'Jews in Medieval England • legal status • role in moneylending',
        connective:
          'Made Jewish financiers wealthy enough to fund abbeys and castles yet utterly dependent on fragile royal protection.',
        question: 'What were the legal status and moneylending role of Jews in Medieval England?',
        level_4:
          'Legally classified as the king’s direct property, Jews in Medieval England enjoyed royal protection and lived outside Church bans on Christian usury, allowing them to become vital moneylenders funding nobles, towns, and monastic building.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Legal & Economic Position',
          title: 'How Medieval Jewish Communities Were Positioned in Law & Finance',
          default_index: 0,
          caption: 'Follow how legal isolation, Church rules, and royal protection interacted.',
          steps: [
            {
              tab_label: '1. Legal Status',
              date: 'King’s Wards',
              badge: 'Direct Crown Property',
              color: '#6d28d9',
              title: 'Excluded from Feudal Homage Yet Protected by Crown',
              prose:
                'Because Jews could not swear Christian feudal oaths, they could not own normal farming fiefs or join town merchant guilds; law treated them and all their goods as the king’s personal property.',
            },
            {
              tab_label: '2. Why Moneylending?',
              date: 'Church Usury Ban',
              badge: 'Credit Monopoly',
              color: '#0284c7',
              title: 'Christian Law Forbade Interest on Loans',
              prose:
                'The Catholic Church denounced charging interest (usury) as mortal sin for Christians, turning Jewish financiers into vital bankers funding crusades, stone castles, and nine Cistercian abbeys.',
            },
            {
              tab_label: '3. Crown Backlash & Record',
              date: 'Exchequer of the Jews',
              badge: '1194 Registry',
              color: '#b45309',
              title: 'Every Jewish Bond Locked Inside Royal Chests',
              prose:
                'When a rich creditor like Aaron of Lincoln died (1186), the king seized his unpaid Christian debts directly—creating the 1194 Archa system storing copies of every loan in royal coffers.',
            },
          ],
        },
        vss_img: '/images/richard_and_john/l04_b3_jews_house_lincoln.jpg',
        vss_stat: 'Property of Crown • Archa Loan Registers',
        vss_html:
          'Classified in <strong>legal status</strong> as royal property, <strong>Jews in Medieval England</strong> filled a critical <strong>role in moneylending</strong> when Christians were barred from charging interest.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Living inside stone town houses across London, Lincoln, Norwich, and York sat roughly four thousand <strong>Jews in Medieval England</strong>. Their <strong>legal status</strong> set them sharply apart: barred from Christian guilds and feudal landholding, Jewish families belonged directly to the king. In return for royal protection inside royal castles when threatened, the monarch treated Jewish wealth as his private reserve.',
          '<span class="para-ref">[3.2]</span> Above all, law carved out their vital <strong>role in moneylending</strong>. Church rules forbade Christians from lending money at interest. Consequently, knights needing armour, abbots building stone choirs, and townsfolk seeking coin turned to brilliant Jewish creditors such as Aaron of Lincoln. Sadly, borrowing money often bred bitter hatred when indebted barons looked for excuses to wipe out their debts.',
        ],
      },
      {
        stage: 4,
        date: 'Sept 1189–March 1190',
        title: 'Antisemitism & the 1189–90 Pogroms',
        tag: '🕯️ CORONATION RIOT TO YORK MASSACRE',
        actor: 'Benedict of York, Jewish Martyrs & Indebted Rioters',
        trigger: 'Coronation Brawl + Crusade Zeal, igniting massacres across London, East Anglia, and York.',
        desc: 'antisemitism • causes and extent • pogroms of 1189–90 • coronation of Richard I',
        connective:
          'Culminated in the horrifying March 1190 tragedy at York when indebted nobles burned Jewish debt deeds after 150 deaths.',
        question: 'What caused the antisemitic pogroms of 1189–90, and how far did they spread?',
        level_4:
          'Religious antisemitism whipped up by Third Crusade preaching, combined with baronial hatred of Jewish debts, sparked deadly 1189–90 pogroms starting at Richard I’s London coronation and spreading to Lynn, Norwich, Stamford, Bury St Edmunds, and York, where 150 died inside Clifford’s Tower.',
        image: '/images/richard_and_john/l04_b3_jews_house_lincoln.jpg',
        image_alt:
          'Norman twelfth-century dressed limestone building on Steep Hill in Lincoln known traditionally as Jew’s House with arched doorway and carved stone window arches',
        caption:
          'Twelfth-century stone Jew’s House on Steep Hill in Lincoln, built when wealthy Jewish financiers constructed fireproof stone homes beside English royal castles (Wikimedia Commons, CC BY-SA 4.0).',
        vss_stat: 'Sept 1189 London • ~150 Dead at York (1190)',
        vss_html:
          'Fuelled by crusade <strong>antisemitism</strong> and heavy debts, the <strong>pogroms of 1189–90</strong> erupted at the <strong>coronation of Richard I</strong> and spread north to York.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Long-simmering <strong>antisemitism</strong> exploded violently across England as crusading armies gathered. Preachers falsely accused Jews of killing Christ, while indebted nobles longed to erase mortgage bonds. Outside the 3 September 1189 <strong>coronation of Richard I</strong> in Westminster, guards turned away Jewish elders like <strong>Benedict of York</strong>. An angry rumour claimed the king wanted Jews killed, and London crowds slaughtered thirty residents.',
          '<span class="para-ref">[4.2]</span> Worse followed once Richard crossed the Channel, revealing the grim causes and extent of the <strong>pogroms of 1189–90</strong>. Mob attacks swept King’s Lynn, Norwich, Stamford, and Bury St Edmunds. In March 1190, indebted Yorkshire knight Richard Malebisse attacked York’s community. Trapped inside York Castle’s wooden keep on Clifford’s Hill, around 150 Jewish men, women, and children died before rioters burned debt bonds in York Minster.',
        ],
      },
      {
        stage: 5,
        date: '1194–1216',
        title: 'Royal Exploitation via Taxes (1194–1216)',
        tag: '⛓️ ARCHAE & THE BRISTOL TALLAGE',
        actor: 'King John & Jewish Communities',
        trigger: '1210 Bristol Tallage, extorting 66,000 marks directly from every Jewish household.',
        desc: 'royal exploitation via taxes • Exchequer of the Jews • tallage • 1210 crisis',
        connective:
          'Left Jewish families trapped between popular hatred in towns and merciless cash extraction from the Crown.',
        question: 'How did monarchs financially exploit Jewish communities after 1194?',
        level_4:
          'Monarchs exploited Jews via special arbitrary tallage taxes—most notoriously King John’s 66,000-mark 1210 Bristol Tallage—and tracked every Jewish loan through locked local chests supervised by a dedicated Exchequer of the Jews.',
        image: '/images/richard_and_john/l04_b5_moyses_hall_bury.jpg',
        image_alt:
          'Twelfth-century flint-and-limestone medieval building known as Moyses Hall in Bury St Edmunds, scene of a 1190 pogrom',
        caption:
          'Medieval limestone facade of Moyse’s Hall in Bury St Edmunds—one of the eastern English towns struck by the spring 1190 anti-Jewish pogroms before royal expulsion from the town (Geograph, CC BY-SA 2.0).',
        vss_stat: '1194 Archae Registry • 66,000-Mark 1210 Tallage',
        vss_html:
          'After 1190, Crown officials tightly controlled credit via locked chests and inflicted brutal <strong>royal exploitation via taxes</strong>, culminating in John’s 1210 tallage.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Shocked less by moral horror than by losing burned royal debt records at York, Hubert Walter built a tight new system in 1194. Royal officers locked copies of all Jewish loans inside town chests called archae, creating a special <strong>Exchequer of the Jews</strong>. Because the Crown always taxed those recorded debts, safeguarding Jewish communities meant guarding the king’s own silver.',
          '<span class="para-ref">[5.2]</span> Under John, protection swiftly turned into merciless <strong>royal exploitation via taxes</strong>. Whenever royal finances ran low, John slapped sudden tallages exclusively onto Jewish families without Council consent. In 1210, John arrested England’s entire Jewish community at Bristol to extract an impossible 66,000-mark tallage. Royal gaolers tortured a stubborn Bristol merchant by pulling one tooth daily until he paid ten thousand marks.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Chronicler Richard of Devizes on the London Coronation Riot (September 1189)',
        type: 'text',
        quote:
          'Upon the solemn day of Richard’s coronation, the citizens fell furiously upon the Jews in London, plundering their stone dwellings and setting fire to roofs until dawn. Next morning the King hanged three ringleaders—not for harming the Jews, men whispered, but for robbing Christian neighbours’ homes beside them.',
        provenance:
          'Adapted from Richard of Devizes (a Benedictine monk of Winchester writing c1192–94), recording both the London riot and the King’s muted response.',
        question_badge: 'Attitudes & Purpose',
        question: 'What does Source A reveal about both popular antisemitism and Richard I’s attitude to punishing the 1189 rioters?',
        model_answer:
          'Source A exposes deep anti-Jewish prejudice among London crowds and even chroniclers themselves, while suggesting Richard I only half-heartedly punished rioters for public disorder and burned Christian property rather than defending his Jewish subjects.',
        context:
          'Benedict of York was forcibly baptised during the chaos before begging Richard I in person next day to let him return to Judaism; soon after, Richard sailed for France.',
        discussion_prompt:
          'Why did the King’s departure to France in December 1189 make Jewish communities in Norwich, Lincoln, and York dangerously vulnerable?',
      },
      {
        letter: 'B',
        title: 'Source B: Medieval Timber-Framed Merchants’ Street — The Shambles, York',
        type: 'visual',
        image: '/images/richard_and_john/l04_src_b_york_shambles_medieval.jpg',
        image_alt:
          'Narrow medieval street in York with overhanging timber-framed shop fronts jutting out above cobbles',
        caption:
          'Medieval overhanging timber-framed shops along The Shambles in York, illustrating crowded urban streets and merchant shops (CC BY-SA 3.0).',
        provenance:
          'Architectural preservation of York’s medieval butcher and merchant street (The Shambles), showing tightly packed timber shops jutting above narrow lanes (CC BY-SA 3.0).',
        question_badge: 'Source Inference',
        question: 'What can you infer from Source B about life in medieval towns and their role in the economy?',
        model_answer:
          'Overhanging timber upper storeys maximise scarce urban plot space above bustling ground-floor shops, illustrating how densely packed medieval craft and market streets generated thriving local commerce and tax revenues.',
        context:
          'Major English cities like York also suffered deadly fires easily when thatched timber roofs pressed close together above street-level workshops.',
        discussion_prompt:
          'Why could medieval towns simultaneously offer escaped peasants economic freedom yet remain vulnerable to fire, plague, and mob riots?',
      },
      {
        letter: 'C',
        title: 'Source C: Twelfth-Century Stone House Traditionally Known as “Aaron the Jew’s House”, Lincoln',
        type: 'visual',
        image: '/images/richard_and_john/l04_src_c_aaron_lincoln_charter_site.jpg',
        image_alt:
          'Twelfth-century dressed limestone building on Steep Hill in Lincoln with carved arched doorway and Romanesque twin window',
        caption:
          'Twelfth-century Norman stone town house on Steep Hill in Lincoln, reflecting elite urban stone architecture during the age of financier Aaron of Lincoln (Geograph 5166335, CC BY-SA 2.0).',
        provenance:
          'Limestone 12th-century merchant house on Steep Hill, Lincoln (historically linked in local tradition to leading English financier Aaron of Lincoln, d. 1186) (Geograph 5166335, CC BY-SA 2.0).',
        question_badge: 'Material Evidence',
        question: 'Why did wealthy Jewish financiers in towns like Lincoln build expensive fireproof stone homes like Source C?',
        model_answer:
          'Dressed limestone walls with upper living quarters and locked ground floors protected precious silver coin, parchment loan bonds, and families against both urban fires and sudden antisemitic mob attacks.',
        context:
          'When Aaron of Lincoln died in 1186, his unpaid loan portfolio was so massive that Henry II set up a special ‘Aaron’s Exchequer’ still collecting debts under Richard I.',
        discussion_prompt:
          'How did the visual wealth of stone homes ironically increase local jealousy among impoverished knights and townsfolk?',
      },
      {
        letter: 'D',
        title: 'Source D: Jewish Chronicle Account by Rabbi Ephraim of Bonn on the York Massacre (March 1190)',
        type: 'text',
        quote:
          'On the Great Sabbath before Passover, wicked debtors surrounded the tower of York where the holy community had fled. Seeing no rescue from earth, Rabbi Yom Tov taught that God had given life and they should return their souls to Him rather than yield to forced conversion or cruel swords; thus one hundred and fifty sanctified the Name.',
        provenance:
          'Adapted from Ephraim of Bonn’s contemporary Hebrew martyr narrative Sefer Zekhirah (Book of Remembrance, 1190s), preserving the Jewish community’s own perspective on Clifford’s Tower.',
        question_badge: 'Minority Perspective',
        question: 'How does Source D deepen our understanding of the victims’ motives and courage during the March 1190 York pogrom?',
        model_answer:
          'Writing from Jewish testimony, Ephraim of Bonn shows that besieged families inside York Castle chose Kiddush Hashem—dying in fidelity to their faith—when faced with hopeless betrayal by indebted Yorkshire attackers and collapsed royal protection.',
        context:
          'Only a handful of survivors emerged next morning promising baptism; Richard Malebisse’s armed gang broke their word and killed them anyway before burning loan records.',
        discussion_prompt:
          'Why is reading Rabbi Ephraim of Bonn alongside English monastic chroniclers essential for understanding the 1190 tragedy fairly?',
      },
      {
        letter: 'E',
        title: 'Source E: Chronicler Roger of Wendover on King John’s 1210 Bristol Tallage',
        type: 'text',
        quote:
          'John ordered all the Jews of England of both sexes to be arrested and thrown into prison until they redeemed themselves at the king’s pleasure; from one Jew of Bristol who refused to pay ten thousand marks, he ordered one molar tooth torn out daily until on the eighth day the man yielded up his silver.',
        provenance:
          'Adapted from Roger of Wendover, Flores Historiarum (St Albans, c1230s), describing John’s 1210 arrest and extortion of England’s Jewish communities.',
        question_badge: 'Crown Exploitation',
        question: 'What does Source E demonstrate about the vulnerability of English Jews under King John’s legal ownership?',
        model_answer:
          'Source E shows that being legally the king’s property offered no real safety under an aggressive monarch: because John needed no Council vote to tax Jews, he could imprison families and extort 66,000 marks by outright coercion.',
        context:
          'Exact 1210 Pipe Rolls confirm huge cash tallage quotas forced out of surviving communities across London, Lincoln, Northampton, and Bristol.',
        discussion_prompt:
          'Compare 1190 (baronial/mob violence) with 1210 (royal tax exploitation): which threat proved harder for English Jews to escape?',
      },
    ],
    vocab: [
      { term: 'Open-field system', definition: 'Medieval village farming in which peasants worked scattered unfenced strips across two or three shared arable fields.' },
      { term: 'Fallow', definition: 'One of three village fields left unplanted each year so exhausted soil could naturally regain nutrients.' },
      { term: 'Charter', definition: 'A costly parchment grant bought from the king or baron giving a town self-government, market rights, and guild freedom.' },
      { term: 'Guild', definition: 'A town association of merchants or skilled craftsmen controlling trade quality, prices, and apprenticeships.' },
      { term: 'Usury', definition: 'Lending money at interest—forbidden to medieval Christians by the Catholic Church, leaving credit markets to Jewish lenders.' },
      { term: 'Antisemitism', definition: 'Religious, economic, and social hostility, false accusations, and prejudice directed against Jewish people.' },
      { term: 'Pogrom', definition: 'An organised, violent mob attack targeting Jewish communities, burning homes, destroying records, and killing residents.' },
      { term: 'Benedict of York', definition: 'Leading York Jewish elder injured in the September 1189 Westminster coronation riot whose escape briefly exposed royal leniency.' },
      { term: 'Archa', definition: 'Locked local town chest instituted by Hubert Walter in 1194 to store official copies of every Jewish loan bond.' },
      { term: 'Tallage', definition: 'An arbitrary direct tax levied without baronial consent upon royal demesne towns and especially upon England’s Jewish communities.' },
    ],
    vocab_cloze_text:
      'While rural villages rotated crops using a rested [Fallow] year in the [Open-field system], growing towns bought a royal [Charter] and policed prices through craft [Guild] halls. Because Church rules barred Christians from [Usury], Jewish financiers provided credit tracked inside a locked [Archa] chest. Sadly, medieval [Antisemitism] erupted during the 1189–90 [Pogrom] wave involving Benedict of York, before John inflicted brutal Tallage taxes in 1210.',
    do_now: [
      { stage: 1, question: 'What cash levy did kings collect eleven times under John in place of personal knight service?', answer: 'Scutage (shield money)', explanation: 'Barons paid per knight’s fee instead of riding on campaign (KT 1.3).' },
      { stage: 2, question: 'Which extraordinary 1207 tax assessed freemen’s goods, livestock, and wages across England?', answer: 'The 1207 Thirteenth (tax on moveables and income)', explanation: 'It yielded nearly £60,000 for Crown coffers (KT 1.3).' },
      { stage: 3, question: 'What wooden device notched and split at the Exchequer gave sheriffs verified tax receipts?', answer: 'A tally stick', explanation: 'Both sheriff and treasury held matching halves of the notched wood (KT 1.3).' },
      { stage: 4, question: 'Which teenage nephew of King John vanished in custody at Rouen in April 1203?', answer: 'Prince Arthur of Brittany', explanation: 'His presumed murder destroyed John’s reputation among barons (KT 1.2).' },
      { stage: 5, question: 'Which Chief Justiciar governed England cleanly during Richard I’s absence between 1193 and 1198?', answer: 'Archbishop Hubert Walter', explanation: 'Walter stabilised England and organised Richard’s ransom (KT 1.3).' },
    ],
    quiz: [
      { stage: 1, q: 'Roughly what share of England’s population lived and worked in the countryside between 1189 and 1216?', options: ['Around one-quarter', 'Half', 'Roughly ninety per cent (9 in 10)', 'Less than ten per cent'], a: 'Roughly ninety per cent (9 in 10)', explanation: 'Medieval England was overwhelmingly rural and agricultural.' },
      { stage: 1, q: 'Why did medieval farmers leave one arable open field fallow each year?', options: ['So exhausted soil could recover fertility naturally while livestock manured stubble', 'Because knights fought battles there', 'To satisfy Forest Law', 'Because kings banned planting wheat every year'], a: 'So exhausted soil could recover fertility naturally while livestock manured stubble', explanation: 'Three-field crop rotation prevented rapid soil exhaustion.' },
      { stage: 1, q: 'What basic food formed the daily meal of most medieval English rural peasants?', options: ['Roast venison and white wheaten loaves', 'Pottage stews of peas and beans with coarse black rye bread', 'Imported spices and sugar', 'Fresh Mediterranean figs'], a: 'Pottage stews of peas and beans with coarse black rye bread', explanation: 'Lords reserved white wheat bread and venison while peasants ate dark rye, oats, and vegetables.' },
      { stage: 1, q: 'Which estate fees pinched unfree rural villeins beyond regular farming labour?', options: ['Charges to grind flour at the lord’s watermill, bake in his oven, or pay marriage fines', 'Taxes on city guild halls', 'Naval ship-building fees', 'Crusade indulgences'], a: 'Charges to grind flour at the lord’s watermill, bake in his oven, or pay marriage fines', explanation: 'Manorial monopolies trapped village families into paying constant small dues.' },
      { stage: 2, q: 'How could a runaway unfree peasant legally win personal freedom in medieval England?', options: ['By living unclaimed inside a chartered town for one year and one day', 'By paying one silver penny to a monk', 'By planting oak trees', 'By sailing across the Severn'], a: 'By living unclaimed inside a chartered town for one year and one day', explanation: 'Royal town charters broke manorial serfdom after a year and a day.' },
      { stage: 2, q: 'What key institution regulated craft quality, wages, and fair prices inside towns?', options: ['Merchant and craft guilds', 'Forest courts', 'Vatican cardinals', 'County sheriffs’ knights'], a: 'Merchant and craft guilds', explanation: 'Guilds protected members from outside competition and upheld standards.' },
      { stage: 2, q: 'Which English raw commodity drove booming international trade through towns like Boston and London?', options: ['Raw English wool exported mainly to cloth weavers in Flanders', 'Mediterranean olive oil', 'Timber from Normandy', 'Silver mines in York'], a: 'Raw English wool exported mainly to cloth weavers in Flanders', explanation: 'Sheep grazing enriched both towns and Cistercian monasteries.' },
      { stage: 2, q: 'Why did Richard I and King John eagerly grant new royal charters to English towns?', options: ['Town merchants paid large cash sums for self-rule rights, boosting Crown funds quickly', 'Kings hated owning towns', 'Pope Innocent III demanded it', 'Castles were closing down'], a: 'Town merchants paid large cash sums for self-rule rights, boosting Crown funds quickly', explanation: 'Selling town charters turned commercial growth straight into royal cash.' },
      { stage: 3, q: 'What was the exact legal status of Jews in Medieval England?', options: ['Independent noble barons', 'Wards and direct property belonging to the Crown, excluded from Christian guilds', 'Members of Parliament', 'Vassals of the Pope'], a: 'Wards and direct property belonging to the Crown, excluded from Christian guilds', explanation: 'Being the king’s property offered protection only so long as the king enforced it.' },
      { stage: 3, q: 'Why did Jews come to play a major role in medieval English moneylending?', options: ['Christian Church law banned Christians from charging interest (usury) and barred Jews from owning farming estates', 'Jews refused to speak French', 'Kings abolished English silver coins', 'Town guilds forced them out of wool fairs'], a: 'Christian Church law banned Christians from charging interest (usury) and barred Jews from owning farming estates', explanation: 'Church usury bans left money credit open primarily to Jewish financiers.' },
      { stage: 3, q: 'Who was Aaron of Lincoln (d. 1186)?', options: ['England’s wealthiest Jewish financier whose loans helped fund monasteries and cathedrals before the Crown seized his debts', 'Mayor of Dover Castle', 'Archbishop of York in 1190', 'A Norman general at Bouvines'], a: 'England’s wealthiest Jewish financier whose loans helped fund monasteries and cathedrals before the Crown seized his debts', explanation: 'Aaron’s colossal estate took Henry II and Richard I years to collect.' },
      { stage: 3, q: 'What happened to an unpaid Christian debt whenever a Jewish lender died?', options: ['It passed directly to the Crown as owner of Jewish estates', 'It was cancelled automatically', 'The Pope burnt it in Rome', 'Town guilds collected it'], a: 'It passed directly to the Crown as owner of Jewish estates', explanation: 'Monarchs inherited unpaid Jewish bonds and chased debtors ruthlessly.' },
      { stage: 4, q: 'Where did the 1189–90 anti-Jewish pogroms first ignite?', options: ['At the September 1189 Westminster coronation of King Richard I in London', 'Inside Oxford University in 1207', 'At Runnymede meadow in 1215', 'On ships off Acre in 1191'], a: 'At the September 1189 Westminster coronation of King Richard I in London', explanation: 'Rumours outside Richard’s Westminster banquet triggered London riots.' },
      { stage: 4, q: 'What twin motives drove the 1189–90 pogroms across eastern England?', options: ['Crusading religious antisemitism plus indebted nobles and townsmen hoping to wipe out loan bonds', 'Famine in Normandy and flood damage', 'Dispute over Magna Carta', 'A war between York and Scotland'], a: 'Crusading religious antisemitism plus indebted nobles and townsmen hoping to wipe out loan bonds', explanation: 'Crusade zeal fused with financial debt hatred—seen clearly when York rioters burned bonds.' },
      { stage: 4, q: 'How far did the 1189–90 anti-Jewish pogroms spread beyond London?', options: ['To King’s Lynn, Norwich, Stamford, Bury St Edmunds, and York (March 1190)', 'Nowhere outside Westminster Abbey', 'Only across Dover docks', 'To Lincoln alone'], a: 'To King’s Lynn, Norwich, Stamford, Bury St Edmunds, and York (March 1190)', explanation: 'Once Richard left England, violence flared across eastern market towns.' },
      { stage: 4, q: 'Roughly how many Jewish victims perished at York in March 1190?', options: ['Ten people', 'Around one hundred and fifty men, women, and children', 'Three thousand people', 'Zero victims'], a: 'Around one hundred and fifty men, women, and children', explanation: 'Besieged inside York Castle’s wooden keep, 150 perished before mobs burned debt bonds.' },
      { stage: 5, q: 'Why did Hubert Walter establish town Archa chests and the Exchequer of the Jews in 1194?', options: ['To keep duplicate copies of all Jewish loan deeds safely under Crown eye so burned bonds never cost the king taxes again', 'To banish all barons from London', 'To print Hebrew Bibles', 'To outlaw wool markets'], a: 'To keep duplicate copies of all Jewish loan deeds safely under Crown eye so burned bonds never cost the king taxes again', explanation: 'Archae ensured royal clerks always knew how much Jewish communities could be taxed.' },
      { stage: 5, q: 'What kind of tax did monarchs like John repeatedly impose solely on English Jews?', options: ['Unvoted arbitrary tallage levies', 'Weekly grain boon-work', 'Forty-day knight service', 'Parish church tithes'], a: 'Unvoted arbitrary tallage levies', explanation: 'Because Jews were Crown wards, kings could demand sudden tallages at will.' },
      { stage: 5, q: 'How much did King John attempt to extort from English Jews in the notorious 1210 Bristol Tallage?', options: ['£500', '66,000 marks (£44,000)', '300 pennies', '£1,000,000'], a: '66,000 marks (£44,000)', explanation: 'The crushing 1210 tallage ruined dozens of English Jewish families.' },
      { stage: 5, q: 'How did the position of Jews in England change between 1189 and 1216?', options: ['Mob pogroms of 1189–90 gave way to crushing Crown financial exploitation under John by 1210', 'They gained full seats in baronial councils', 'They converted all English towns', 'They left England in 1192 forever'], a: 'Mob pogroms of 1189–90 gave way to crushing Crown financial exploitation under John by 1210', explanation: 'Jews faced mob terror when kings were weak and ruinous taxes when John was desperate for silver.' },
    ],
    tasks: {
      recto_focus: 'Tri-Sector Society Triangle, York 1190 Causal Chain & Paper 2B Q4(b)',
      exam_focus: '12m Explain Why (Q4b)',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two features of peasant life in the English countryside between 1189 and 1216. [4 marks]',
        feature1_model:
          'One feature was farming scattered village strips under the open-field system. Using three-field crop rotation—winter wheat, spring barley, and rested fallow—villagers worked together with wooden ploughs pulled by oxen.',
        feature2_model:
          'A second feature was unfree villeins performing heavy labour service and estate monopolies. Peasants worked unpaid days on the lord’s fields and paid fines to grind flour at the manor watermill or bake in his oven.',
      },
      q4b: {
        question: 'Explain why antisemitic pogroms broke out across England between 1189 and 1190. [12 marks]',
        stimulus: ['Crusading zeal and the coronation of Richard I (1189)', 'Debt and the role of Jews in moneylending'],
        tier_l1:
          'Pogroms happened because Christians hated Jews when going on the Third Crusade, starting at Richard’s coronation in 1189. Also knights hated owing money to Jewish moneylenders and killed Jews at York in 1190.',
        tier_l2:
          'First, religious antisemitism surged during preparations for the Third Crusade and erupted at Richard I’s September 1189 coronation riot in London. Second, Jewish legal exclusion forced them into moneylending, sparking deadly hostility among indebted knights like Richard Malebisse at York. Third, Richard I’s departure overseas removed royal protection.',
        tier_l4:
          '<p>First, intense religious antisemitism whipped up by Third Crusade preaching ignited violence at the September 1189 coronation of Richard I. Preachers denounced non-Christians as enemies of Christ right before warriors sailed for Jerusalem; when Westminster guards barred Jewish leaders such as Benedict of York from Richard’s coronation feast, false rumours spread that the king wished Jews slain, killing thirty in London.</p><p>Second, the legal isolation of Jews inside moneylending created explosive financial resentment. Excluded from feudal landholding and Christian guilds, Jewish creditors lent essential silver to barons and monasteries at interest; once Richard departed for France, heavily indebted local landowners like Richard Malebisse led the March 1190 siege of York Castle specifically so rioters could burn mortgage debt records inside York Minster.</p><p>Finally, beyond faith and debt, the collapse of active royal protection between Richard’s departure and Hubert Walter’s 1194 reforms left eastern market towns exposed. Local sheriffs failed to defend communities in Lynn, Norwich, Stamford, and Bury St Edmunds once rioters believed an absent crusader king would not punish them.</p>',
      },
    },
    four_corners: {
      prompt: 'Which factor played the largest part in causing the 1189–90 anti-Jewish pogroms in England?',
      corners: [
        { label: 'Crusading Religious Hatred', summary: 'Sermons against enemies of Christ inflamed crowds preparing to sail to Jerusalem.' },
        { label: 'Baronial Debt Relief', summary: 'Indebted knights like Malebisse used riots as a cynical weapon to burn loan deeds.' },
        { label: 'Richard I’s Absence', summary: 'Violence spread across eastern towns once the king departed England in December 1189.' },
        { label: 'Isolated Legal Status', summary: 'Exclusion from guilds and agriculture forced Jews visibly into unpopular moneylending.' },
      ],
    },
    standoff: {
      prompt: 'Historiographical Debate: Were Jews in England (1189–1216) protected by their legal status as Crown property, or dangerously exploited by it?',
      leftSide: {
        title: 'Protected Crown Wards (Pre-1189 & 1194 Reform)',
        points: [
          'Without royal charters and castle refuge, Jews could never have traded safely inside England.',
          'Richard ordered London rioters hanged in 1189 and protected Benedict of York’s return to Judaism.',
          'Hubert Walter’s 1194 Archae system gave Jewish loans state-backed legal enforcement.',
        ],
      },
      rightSide: {
        title: 'Trapped and Exploited Royal Victims',
        points: [
          'Crown ownership banned Jews from owning farmland or joining guilds, forcing them into resented moneylending.',
          'Richard sailed abroad almost immediately after 1189, leaving York unprotected when 150 died.',
          'Once debt chests were locked, King John abused royal ownership via brutal 1210 Bristol tallages.',
        ],
      },
    },
  },
];

module.exports = { KT1_LESSONS };
