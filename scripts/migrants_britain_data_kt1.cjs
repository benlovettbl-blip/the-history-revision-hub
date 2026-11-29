/**
 * Key Topic 1 Lesson Data (Lessons 1–4): c800–c1500 — Migration in Medieval England
 * Pearson Edexcel GCSE (9–1) History Paper 1 Option 13 (1HI0/13):
 * Migrants in Britain, c800–present and Notting Hill, c1948–c1970
 */

const KT1_LESSONS = [
  {
    id: 'lesson_1_1',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Government, Conquest & Settlement',
    title: 'KT 1.1: Vikings & Normans — Conquest, Landownership & Settlement, c800–c1100',
    enquiry: 'Why did Vikings and Normans migrate to medieval England, and how did their patterns of settlement differ?',
    datesBadge: 'c800–c1100',
    topicLabel: 'Era 1 (c800–c1500): Migration in Medieval England',
    specification_anchor:
      '1.1 The context for migration: causes of migration and patterns of settlement (Vikings and Normans); context of English society: landownership and the growth of towns; opportunities for migrants; the role of the monarchy.',
    learning_objective:
      'Explain the causes of migration and contrasting patterns of settlement of Vikings and Normans between c800 and c1100, linking fertile landownership, silver trade, and royal power.',
    banner_image: '/images/migrants_britain/l01_banner_gokstad_viking_ship.jpg',
    banner_caption:
      'Carved wooden spiral prow of the late-ninth-century Gokstad Viking ship in Oslo, illustrating the shallow-draught clinker vessels that carried Scandinavian raiders and settlers to England (CC BY 2.0).',
    bridges: ['865 Great Army', '878 Danelaw', '1066 Conquest', '95% Land Shift', 'Two Blueprints'],
    stages: [
      {
        stage: 1,
        date: 'c793–865',
        title: 'Fertile Soil, Silver & the Great Heathen Army',
        tag: '⛵ CAUSES OF VIKING MIGRATION',
        actor: 'Scandinavian Mariners & Farmers',
        trigger: 'Scandinavian Land Hunger & English Silver, turning summer raids into conquest.',
        desc: 'Vikings • causes of migration • 865 Great Heathen Army • silver',
        connective:
          'Turned seasonal coastal raiding into permanent family farming across eastern and northern England.',
        question: 'Why did Vikings move from coastal raids to settling in England after 865?',
        level_4:
          'Overcrowded fjords in Norway and Denmark pushed young Scandinavians overseas, while England’s rich farmland, unguarded monasteries, and silver coins drew the Great Heathen Army to invade and settle from 865.',
        image: '/images/migrants_britain/l01_b1_cnut_silver_penny_obv.jpg',
        image_alt:
          'Obverse of an eleventh-century struck silver penny of Anglo-Danish King Cnut showing the king in profile',
        caption:
          'Struck silver penny of Anglo-Danish King Cnut (1035–36), reflecting the silver wealth that attracted Scandinavian warriors and rulers to England (Portable Antiquities Scheme, CC BY-SA 2.0).',
        vss_stat: '865 Great Heathen Army Lands in East Anglia',
        vss_html:
          'Economic <strong>causes of migration</strong> drew <strong>Vikings</strong> to England’s mild climate, silver mints, and rich soil, shifting from coastal raids after 793 to full settlement under the 865 Great Heathen Army.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Long before royal charters invited foreign bankers, oak longships slid up England’s tidal rivers in search of land and silver. Across medieval Europe, economic opportunity and conquest stood among the main <strong>causes of migration</strong> to Britain. Steep mountains in Norway and sandy soils in Denmark left growing families short of good ploughland, pushing Scandinavian <strong>Vikings</strong> across the North Sea after the Lindisfarne raid of 793.',
          '<span class="para-ref">[1.2]</span> Within the wider <strong>context of English society</strong>, mild winters, sheep pastures, and silver coins offered tempting <strong>opportunities for migrants</strong>. What began as summer plunder changed forever in 865 when the <strong>Great Heathen Army</strong> landed in East Anglia under Halfdan and Ivar. Instead of sailing home with monastery treasure, thousands of warriors wintered in England to conquer kingdoms and farm the soil.',
        ],
      },
      {
        stage: 2,
        date: '878–1042',
        title: 'Patterns of Settlement Across the Danelaw',
        tag: '🌾 DANELAW VILLAGES & TOWNS',
        actor: 'King Alfred, Guthrum & Danish Farmers',
        trigger: '878 Treaty of Wedmore, establishing Anglo-Scandinavian custom across eastern England.',
        desc: 'patterns of settlement • Danelaw • Five Boroughs • King Cnut',
        connective:
          'Planted tens of thousands of Scandinavian farmers, craftworkers, and traders across eastern shires and burhs.',
        question: 'What patterns of settlement shaped the Danelaw after the 878 peace?',
        level_4:
          'After King Alfred defeated Guthrum in 878, Danish families settled densely across northern and eastern England in the Danelaw, founding `-by` and `-thorpe` villages and boosting trade in the Five Boroughs.',
        image: '/images/migrants_britain/l01_b2_bayeux_montfaucon_plate.jpg',
        image_alt:
          'Eighteenth-century copperplate engraving of the Bayeux Tapestry showing shallow-draught clinker-built ships landing horses and men on a shelving beach',
        caption:
          'Eighteenth-century engraving by Bernard de Montfaucon after the Bayeux Tapestry showing clinker-built cross-Channel vessels derived from Scandinavian shipbuilding traditions (Public Domain).',
        vss_stat: '1,500+ Scandinavian `-by` & `-thorpe` Place-Names',
        vss_html:
          'Distinctive <strong>patterns of settlement</strong> across the <strong>Danelaw</strong> after 878 mixed Danish peasant farmers and traders into eastern villages and the <strong>growth of towns</strong> such as Lincoln, Stamford, and York.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Defeated by King Alfred of Wessex in 878, Danish leader Guthrum accepted Christian baptism and agreed a boundary running from London toward Chester. North and east of this line lay the <strong>Danelaw</strong>, where Scandinavian law and custom prevailed across fifteen shires. Here <strong>patterns of settlement</strong> involved broad peasant migration, as soldiers shared out ploughland and sent home for wives and children.',
          '<span class="para-ref">[2.2]</span> Over 1,500 surviving place-names ending in `-by`, such as Grimsby, and `-thorpe`, meaning outlying farm, map where newcomers cleared fields alongside English neighbours. Scandinavian merchants also accelerated the <strong>growth of towns</strong> across the fortified <strong>Five Boroughs</strong> of Lincoln, Nottingham, Derby, Leicester, and Stamford. In 1016, Danish King Cnut united England inside a peaceful North Sea empire.',
        ],
      },
      {
        stage: 3,
        date: '1066',
        title: 'Duke William’s Invasion & Elite Conquest',
        tag: '⚔️ 1066 NORMAN CONQUEST',
        actor: 'Duke William of Normandy & Papal Allies',
        trigger: '5 January 1066 Succession Crisis, bringing 7,000 French invaders to Hastings.',
        desc: 'Normans • role of the monarchy • Hastings 1066 • papal banner',
        connective:
          'Replaced Anglo-Saxon kingship at the top with a French-speaking military elite backed by Rome.',
        question: 'How did the 1066 succession crisis bring Normans to conquer England?',
        level_4:
          'When Edward the Confessor died childless in January 1066, Duke William of Normandy claimed the English crown with papal support, defeated Harold II at Hastings, and brought thousands of northern French nobles and knights to rule England.',
        image: '/images/migrants_britain/l01_b3_bayeux_norman_knights_hastings.jpg',
        image_alt:
          'Bayeux Tapestry Scene 52 showing Norman mailed knights on warhorses charging the locked Anglo-Saxon foot shield wall at the Battle of Hastings',
        caption:
          'Bayeux Tapestry Scene 52 (c1070s): Mounted Norman knights charging the Anglo-Saxon shield wall at Hastings on 14 October 1066 (Musée de la Tapisserie de Bayeux, Public Domain).',
        vss_stat: '~7,000 Troops & 10,000–20,000 French Settlers',
        vss_html:
          'A disputed crown highlighted the <strong>role of the monarchy</strong> in 1066, as Duke William led <strong>Normans</strong>, Bretons, and Flemings to win Hastings under a papal banner within <strong>Christendom</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Forty years later, a very different wave of migrants crossed the English Channel from northern France. When childless King Edward the Confessor died in January 1066, the central <strong>role of the monarchy</strong> sparked a succession crisis. Duke William of Normandy claimed Edward had promised him the throne and argued that Earl Harold Godwinson had broken a sacred oath.',
          '<span class="para-ref">[3.2]</span> Because England stood as part of Catholic <strong>Christendom</strong>, William won Pope Alexander II’s consecrated banner by promising to reform the English Church. That papal blessing helped recruit 7,000 <strong>Normans</strong>, Bretons, and Flemings with promises of English estates. On 14 October 1066, William’s knights defeated and killed King Harold at <strong>Hastings</strong>, opening England to an elite military takeover.',
        ],
      },
      {
        stage: 4,
        date: '1066–1086',
        title: 'Feudal Landownership, Castles & Urban French Quarters',
        tag: '🏰 LANDOWNERSHIP & DOMESDAY',
        actor: 'King William I & 190 Tenants-in-Chief',
        trigger: 'Post-1068 Rebel Forfeitures, transferring 95% of English soil to Norman lords.',
        desc: 'landownership • Domesday Book • castles • French boroughs',
        connective:
          'Concentrated almost all English wealth in fewer than two hundred Norman barons and prelates.',
        question: 'How did Norman rule transform landownership across England by 1086?',
        level_4:
          'Unlike mass Viking peasant farming, fewer than 20,000 Norman migrants seized ninety-five per cent of English landownership by 1086, ruling through 500 castles, feudal knight service, and separate French quarters in county towns.',
        image: '/images/migrants_britain/l01_b4_white_tower_thames.jpg',
        image_alt:
          'Stone keep of William the Conqueror’s White Tower rising behind the riverside curtain wall of the Tower of London beside the River Thames',
        caption:
          'The White Tower at the Tower of London, begun in Caen limestone under William I in the late 1070s to project royal power over England’s largest trading port (CC BY-SA 3.0).',
        vss_stat: '95% of Land Transferred in 1086 Domesday Book',
        vss_html:
          'Unlike rural Danish villages, Norman settlement revolutionised elite <strong>landownership</strong>: by the 1086 Domesday Book, 190 French barons and bishops ruled two million English subjects from 500 castles.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Whereas Scandinavian settlers had farmed beside English villagers, only ten to twenty thousand French newcomers settled among two million English subjects. Yet this tiny minority revolutionised <strong>landownership</strong> across the kingdom. After crushing English rebellions between 1068 and 1071, King William confiscated over 4,000 Anglo-Saxon estates and granted conditional feudal fiefs to roughly 190 loyal <strong>tenants-in-chief</strong>.',
          '<span class="para-ref">[4.2]</span> By the 1086 <strong>Domesday Book</strong> survey, barely five per cent of English land remained in native hands. Norman lords ruled from 500 earth-and-timber or stone <strong>castles</strong>, while French merchants and stone-masons clustered in new ‘French boroughs’ beside castles at Norwich, Nottingham, and Shrewsbury. Ordinary English peasants continued ploughing the same strips under demanding new French-speaking masters.',
        ],
      },
      {
        stage: 5,
        date: 'c1070–c1150',
        title: 'Two Contrasting Blueprints of Medieval Migration',
        tag: '⚖️ VIKING VS NORMAN PATTERNS',
        actor: 'Anglo-Danish Villagers & Anglo-Norman Lords',
        trigger: 'Cross-Channel Trade & Intermarriage, gradually blending conquered and migrant cultures.',
        desc: 'assimilation • French elite • cross-Channel trade • towns',
        connective:
          'Linked England tightly to both Scandinavia and continental Europe, creating new demand for skilled urban migrants.',
        question: 'In what ways did Norman settlement differ from earlier Viking settlement?',
        level_4:
          'Vikings settled broadly across one regional zone—the northern and eastern Danelaw—as farmers and townsfolk who blended quickly, whereas Normans formed a tiny nationwide ruling class controlling castles, cathedrals, and feudal land.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Comparative Lens',
          title: 'Two Medieval Invasions Compared: Vikings (c800–1066) vs Normans (1066–c1150)',
          default_index: 0,
          caption:
            'Select each strand to compare causes, numbers, geography, and social rank for Paper 1 Question 3 and Question 4.',
          items: [
            {
              tab_label: '1. Vikings (c800–1066)',
              title: 'Broad Regional Farming & Trading Settlement',
              dates: 'Great Army 865 • Danelaw 878',
              badge: 'Peasant & Merchant Mix',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.18)',
              metrics: [
                { label: 'Geography', value: 'Concentrated in Northern & Eastern Danelaw' },
                { label: 'Social Profile', value: 'Tens of Thousands of Farmers, Craftsmen & Traders' },
                { label: 'Integration', value: 'Rapid Christian Conversion & Old Norse/English Blend' },
              ],
              takeaway:
                'Vikings reshaped everyday village names, markets, and dialect across eastern England from the bottom up.',
            },
            {
              tab_label: '2. Normans (1066+)',
              title: 'Nationwide Feudal & Church Elite Takeover',
              dates: 'Hastings 1066 • Domesday 1086',
              badge: 'Top-Down Aristocracy',
              color: '#991b1b',
              bg_color: 'rgba(153,27,27,0.18)',
              metrics: [
                { label: 'Geography', value: 'Spread Across Every English Shire & Border March' },
                { label: 'Social Profile', value: '~10,000–20,000 Barons, Knights, Prelates & Burgesses' },
                { label: 'Integration', value: 'French Court & Latin Law Above English Peasantry' },
              ],
              takeaway:
                'Normans replaced 95% of landowners and rebuilt England’s castles and cathedrals from the top down.',
            },
          ],
        },
        vss_img: '/images/migrants_britain/atlas/mb_atlas_era_1_2_medieval_early_modern.svg',
        vss_stat: 'Regional Peasant Danelaw vs Nationwide Feudal Elite',
        vss_html:
          'Comparing <strong>Vikings</strong> and <strong>Normans</strong> reveals sharp contrasts in <strong>patterns of settlement</strong>: regional peasant farming in the Danelaw versus nationwide elite control of castles, cathedrals, and trade.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Placed side by side, Viking and Norman arrivals reveal how conquest could produce strikingly different outcomes. Scandinavian migrants settled mainly across northern and eastern shires, where farmers, smiths, and traders worked their own plots and blended Old Norse words into everyday English speech. Within two generations, shared Christian parish life blurred old boundaries between Dane and Saxon.',
          '<span class="para-ref">[5.2]</span> By contrast, <strong>Normans</strong> imposed a small ruling aristocracy across every English shire at once, separating French-speaking castle halls and Latin royal courts from English-speaking villages. Even so, cross-Channel rule pulled England away from Scandinavia toward France, Flanders, and Italy. Ambitious Norman kings now needed cash, stone-masons, and wool merchants—inviting fresh waves of peaceful European migrants ashore.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Silver Penny Struck for Viking King Cnut of Jorvik (c895–903)',
        type: 'visual',
        image: '/images/migrants_britain/l01_src_a_york_cnut_penny_rev.jpg',
        image_alt:
          'High-resolution photograph of the reverse of a late-ninth-century silver penny struck in Viking York showing a Christian patriarchal cross and Latin lettering',
        caption:
          'Silver penny of Viking King Cnut of York (c895–903), bearing a Christian cross and Latin inscription (York Museums Trust, CC BY-SA 4.0).',
        provenance:
          'Silver penny minted in Viking-ruled York (Jorvik) around c895–903 for Scandinavian ruler Cnut, excavated in the Cuerdale Hoard (York Museums Trust, YORYM:2000.594).',
        question_badge: 'Source Inference',
        question:
          'What can a historian infer from Source A about how quickly Viking rulers adapted to English society?',
        model_answer:
          'Source A suggests Viking rulers in York rapidly adopted Christian symbols, Latin script, and regulated silver coinage rather than relying solely on plunder, helping them trade smoothly across England and Christian Europe.',
        context:
          'Within thirty years of seizing York in 866, Scandinavian kings cooperated with the Archbishop of York to mint high-purity Christian coins.',
        discussion_prompt:
          'Why would stamping a Christian cross and Latin letters onto silver coins help a former pagan raider govern English townsfolk?',
      },
      {
        letter: 'B',
        title: 'Source B: The Anglo-Saxon Chronicle Records Viking Ploughing (876)',
        type: 'text',
        quote:
          'And that year [876] Halfdan shared out the land of the Northumbrians, and from that time they proceeded to plough and to support themselves.',
        provenance:
          'Entry for the year 876 in the Anglo-Saxon Chronicle, compiled by West Saxon monastic scribes during the reign of King Alfred (late ninth century).',
        question_badge: 'Turning Point Evidence',
        question:
          'Why is this brief entry in Source B treated by historians as a vital turning point in medieval migration?',
        model_answer:
          'Source B pinpoints the moment in 876 when Halfdan’s Great Heathen Army stopped living off mobile raiding and divided Northumbrian estates to farm permanently, creating settled Anglo-Scandinavian communities.',
        context:
          'Similar land divisions followed across Mercia in 877 and East Anglia under Guthrum in 879–80.',
        discussion_prompt:
          'How might a West Saxon monk writing for King Alfred view Danes ploughing English fields differently from the settlers themselves?',
      },
      {
        letter: 'C',
        title: 'Source C: Conquered English Voices in the Peterborough Chronicle (1087)',
        type: 'text',
        quote:
          'Castles King William caused to be made, and poor men to be greatly oppressed... He gave away every man’s land as heavily as he could. Truly in his time people had much distress and very many sorrows.',
        provenance:
          'Obituary of King William I written in Old English by an English monk at Peterborough Abbey in the Anglo-Saxon Chronicle (E-text, c1087).',
        question_badge: 'Community Voice',
        question:
          'What does Source C reveal about how ordinary English people experienced Norman migration and rule?',
        model_answer:
          'Source C shows that conquered English communities experienced the Norman arrival as harsh top-down oppression, marked by forced unpaid labour building castles and widespread confiscation of native lands.',
        context:
          'Unlike French court chroniclers who praised William’s peace, Peterborough monks preserved conquered English grievances in their own language.',
        discussion_prompt:
          'Why did castles provoke far fiercer resentment among English townsfolk than earlier Anglo-Saxon town walls?',
      },
      {
        letter: 'D',
        title: 'Source D: Great Domesday Book Latin Survey Entry for Surrey (1086)',
        type: 'visual',
        image: '/images/migrants_britain/l01_src_d_great_domesday_folio.jpg',
        image_alt:
          'Printed facsimile of a 1086 Great Domesday Book Latin entry recording Archbishop Lanfranc holding Croydon manor with hides, ploughs, villeins, and cash values',
        caption:
          'Great Domesday Book entry (1086) recording Italian-Norman Archbishop Lanfranc’s manor of Croydon in Surrey (The National Archives E 31/2, OGL / Public Domain).',
        provenance:
          'Latin survey entry from Great Domesday Book (1086) for Wallington Hundred in Surrey, compiled on the orders of King William I (The National Archives, E 31/2).',
        question_badge: 'Historical Utility',
        question:
          'How useful is Source D for investigating the impact of Norman migration on landownership?',
        model_answer:
          'Source D is highly useful because it records in precise legal Latin how foreign prelates like Archbishop Lanfranc and Norman knights like Ralph held English manors, ploughs, and peasant rents by 1086.',
        context:
          'Commissioners recorded landholders in 1066 alongside 1086 across 13,418 settlements, proving a ninety-five per cent elite land transfer.',
        discussion_prompt:
          'Why did English villagers nickname William’s Latin land survey ‘Domesday’, after God’s Last Judgement?',
      },
      {
        letter: 'E',
        title: 'Source E: King William I’s Charter to the Citizens of London (1067)',
        type: 'text',
        quote:
          'William the King greets William the Bishop and Gosfrith the Portreeve, and all the burgesses within London, French and English, friendly. And I let you know that I will that both of you be worthy of all the laws that you were worthy of in King Edward’s day.',
        provenance:
          'Royal writ-charter issued in Old English by King William I to the Bishop, Portreeve, and citizens of London shortly after his coronation (1067, London Metropolitan Archives).',
        question_badge: 'Official Authority',
        question:
          'Why did King William address both ‘French and English’ burgesses in Source E in 1067?',
        model_answer:
          'Addressing both French and English townsfolk in Old English shows that French merchants were already settling in London alongside English citizens, and that William protected urban trade privileges to keep London loyal and tax-paying.',
        context:
          'London’s wealth from North Sea and Channel commerce made royal cooperation with its merchant elite essential.',
        discussion_prompt:
          'How does William’s friendly tone toward London traders in Source E contrast with the Peterborough monk’s verdict in Source C?',
      },
    ],
    vocab: [
      {
        term: 'Great Heathen Army',
        definition:
          'Large Scandinavian coalition force that landed in East Anglia in 865 to conquer land and settle permanently in England rather than merely raiding.',
      },
      {
        term: 'Danelaw',
        definition:
          'Region of northern and eastern England agreed after 878 where Danish settlers, Scandinavian legal customs, and Old Norse place-names prevailed.',
      },
      {
        term: 'Five Boroughs',
        definition:
          'Fortified Anglo-Scandinavian trading towns of Lincoln, Nottingham, Derby, Leicester, and Stamford that drove urban growth in the Danelaw.',
      },
      {
        term: 'Christendom',
        definition:
          'Medieval community of western Christian kingdoms looking spiritually to the Pope in Rome, linking England to European churchmen and crusades.',
      },
      {
        term: 'Tenants-in-chief',
        definition:
          'Around 190 senior Norman barons, bishops, and abbots who held vast English estates directly from King William I in return for knight service.',
      },
      {
        term: 'Landownership',
        definition:
          'Legal control of estates and manors—shared broadly among Danelaw farmers after 878, then concentrated ninety-five per cent in Norman hands by 1086.',
      },
      {
        term: 'Domesday Book',
        definition:
          'Comprehensive 1086 royal survey recording manors, taxes, and landholders across England, sealing the Norman takeover of English soil.',
      },
      {
        term: 'Assimilation',
        definition:
          'Gradual process by which migrant newcomers adopt or blend language, religion, and daily customs with the existing local population.',
      },
    ],
    vocab_cloze_text:
      'In 865 the [Great Heathen Army] shifted Scandinavian migration from coastal plunder to permanent conquest. Under the 878 peace, Danish farmers settled across the [Danelaw] and expanded trade inside the [Five Boroughs], speeding everyday [Assimilation] with English neighbours. By contrast, backed by papal authority within [Christendom], Duke William’s 1066 triumph transformed elite [Landownership] from the top down. Roughly 190 French [Tenants-in-chief] controlled castles and manors recorded in the 1086 [Domesday Book].',
    do_now: [
      {
        q: 'Which empire ruled southern and central Britain from AD 43 until around AD 410, building walled towns such as Londinium and Eboracum (York)?',
        a: 'The Roman Empire.',
      },
      {
        q: 'Which Germanic peoples migrated across the North Sea in the fifth and sixth centuries to form kingdoms such as Wessex, Mercia, and Northumbria?',
        a: 'The Angles, Saxons, and Jutes (Anglo-Saxons).',
      },
      {
        q: 'Why were coastal Christian monasteries wealthy targets for seaborne raiders in early medieval Britain?',
        a: 'They held silver chalices, gold reliquaries, Coins, and stores of grain while remaining unfortified.',
      },
      {
        q: 'Which narrow sea separates south-east England from northern France and Flanders?',
        a: 'The English Channel.',
      },
      {
        q: 'Which century covers the years from AD 800 to AD 899?',
        a: 'The ninth century.',
      },
    ],
    quiz: [
      {
        stage: 1,
        q: 'In which year did the Viking raid on Lindisfarne monastery mark the start of major Scandinavian attacks on Britain?',
        options: ['AD 597', 'AD 793', 'AD 865', 'AD 1016'],
        a: 'AD 793',
        explanation: 'The sack of Lindisfarne in 793 opened decades of seasonal coastal raiding before full conquest began in 865.',
      },
      {
        stage: 1,
        q: 'What pushed many young Scandinavians to leave Norway and Denmark during the ninth century?',
        options: [
          'Shortage of fertile ploughland amid steep fjords and sandy soils',
          'Religious persecution by the Pope in Rome',
          'Collapse of the transatlantic sugar trade',
          'Royal expulsion edicts signed in Paris',
        ],
        a: 'Shortage of fertile ploughland amid steep fjords and sandy soils',
        explanation: 'Growing populations and limited arable land pushed younger sons overseas toward England’s rich fields and silver.',
      },
      {
        stage: 1,
        q: 'Why was the landing of the Great Heathen Army in East Anglia in 865 a major turning point?',
        options: [
          'Vikings stayed over winter to conquer kingdoms and settle rather than just raiding',
          'It ended all Scandinavian presence in Britain',
          'It introduced the printing press to Westminster',
          'It established the Hanseatic Steelyard in London',
        ],
        a: 'Vikings stayed over winter to conquer kingdoms and settle rather than just raiding',
        explanation: 'Led by Halfdan and Ivar, the 865 army wintered in England to seize Northumbria, East Anglia, and eastern Mercia.',
      },
      {
        stage: 1,
        q: 'Which economic feature of Anglo-Saxon England particularly attracted Viking warriors and traders?',
        options: [
          'Fertile farmland, thriving sheep pastures, and high-grade silver coinage',
          'Deep coal mines and steam railways',
          'Large overseas cotton plantations',
          'Paper banknotes printed by the Bank of England',
        ],
        a: 'Fertile farmland, thriving sheep pastures, and high-grade silver coinage',
        explanation: 'Mild winters, productive agriculture, and abundant silver pennies offered rich rewards.',
      },
      {
        stage: 2,
        q: 'Which West Saxon king defeated Danish leader Guthrum in 878 and agreed the Danelaw boundary?',
        options: ['King Offa', 'King Alfred', 'King Edward the Confessor', 'King Harold II'],
        a: 'King Alfred',
        explanation: 'Following victory at Edington in 878, King Alfred agreed peace with baptised Guthrum, defining the Danelaw.',
      },
      {
        stage: 2,
        q: 'What do over 1,500 English village names ending in `-by` and `-thorpe` prove about Viking migration?',
        options: [
          'Broad rural settlement by Scandinavian farming families across northern and eastern shires',
          'Complete depopulation of eastern England after 900',
          'Exclusive settlement inside royal stone castles',
          'Migration limited solely to southern Kent and Cornwall',
        ],
        a: 'Broad rural settlement by Scandinavian farming families across northern and eastern shires',
        explanation: 'Old Norse `-by` (farm/village) and `-thorpe` (outlying hamlet) map dense peasant settlement across the Danelaw.',
      },
      {
        stage: 2,
        q: 'Which five fortified Danelaw towns were known collectively as the Five Boroughs?',
        options: [
          'Lincoln, Nottingham, Derby, Leicester, and Stamford',
          'London, Winchester, Canterbury, Dover, and Sandwich',
          'Bristol, Exeter, Chester, Hereford, and Shrewsbury',
          'Oxford, Cambridge, Norwich, Ipswich, and Colchester',
        ],
        a: 'Lincoln, Nottingham, Derby, Leicester, and Stamford',
        explanation: 'The Five Boroughs became thriving Anglo-Scandinavian craft and market centres across the East Midlands.',
      },
      {
        stage: 2,
        q: 'Who became ruler of all England in 1016, uniting England, Denmark, and Norway in a North Sea empire?',
        options: ['Halfdan', 'King Cnut', 'Duke William', 'Archbishop Lanfranc'],
        a: 'King Cnut',
        explanation: 'Cnut ruled England peacefully from 1016 to 1035 while upholding English laws and Christian churches.',
      },
      {
        stage: 3,
        q: 'Whose childless death in January 1066 triggered the succession crisis that brought the Normans to England?',
        options: ['King Alfred', 'King Cnut', 'King Edward the Confessor', 'King Henry I'],
        a: 'King Edward the Confessor',
        explanation: 'Edward the Confessor’s death on 5 January 1066 pitted Harold Godwinson against Duke William of Normandy.',
      },
      {
        stage: 3,
        q: 'How did England’s position within Catholic Christendom assist Duke William’s 1066 invasion?',
        options: [
          'Pope Alexander II blessed the invasion with a papal banner, helping recruit French knights',
          'The Pope ordered English earls to surrender without fighting',
          'Monasteries paid wages to Viking mercenaries',
          'Rome banned stone castle building across Normandy',
        ],
        a: 'Pope Alexander II blessed the invasion with a papal banner, helping recruit French knights',
        explanation: 'Promising Church reform won papal backing, attracting Breton, Flemish, and Norman warriors with hopes of land.',
      },
      {
        stage: 3,
        q: 'Beside Normans, which other continental European groups joined William’s 1066 invasion force and settled?',
        options: [
          'Bretons and Flemings',
          'Hanseatic Prussians and Russians',
          'Ottoman Turks and Greeks',
          'Palatine Germans and Huguenots',
        ],
        a: 'Bretons and Flemings',
        explanation: 'Breton and Flemish knights and soldiers fought at Hastings and received estates across England.',
      },
      {
        stage: 3,
        q: 'On what date did Duke William’s army defeat and kill King Harold II at the Battle of Hastings?',
        options: ['14 October 1066', '25 December 1086', '18 July 1290', '14 June 1381'],
        a: '14 October 1066',
        explanation: 'Victory at Hastings on 14 October 1066 enabled William’s coronation and Norman elite migration.',
      },
      {
        stage: 4,
        q: 'Roughly how many French-speaking migrants settled in England after 1066 among two million English subjects?',
        options: ['10,000 to 20,000', '250,000 to 300,000', 'Over one million', 'Fewer than 200 individuals'],
        a: '10,000 to 20,000',
        explanation: 'Normans formed a tiny minority of around 10,000–20,000 nobles, knights, churchmen, and burgesses.',
      },
      {
        stage: 4,
        q: 'According to the 1086 Domesday Book, what proportion of English land remained in Anglo-Saxon hands?',
        options: ['Barely 5 per cent', 'Around 50 per cent', 'Roughly 75 per cent', 'Nearly 95 per cent'],
        a: 'Barely 5 per cent',
        explanation: 'Confiscations after 1066–71 transferred around 95 per cent of land to roughly 190 Norman barons and prelates.',
      },
      {
        stage: 4,
        q: 'Where did many French merchants and craftworkers settle inside English county towns after 1066?',
        options: [
          'In distinct French boroughs laid out alongside new royal castles',
          'Inside isolated moorland monasteries',
          'Exclusively inside the port of Dover',
          'Only inside rural `-thorpe` hamlets',
        ],
        a: 'In distinct French boroughs laid out alongside new royal castles',
        explanation: 'Towns such as Norwich, Nottingham, and Shrewsbury gained French boroughs enjoying French legal customs.',
      },
      {
        stage: 4,
        q: 'Approximately how many castles were built across England under Norman rule to secure control?',
        options: ['Around 500', 'Exactly 12', 'Around 5,000', 'None outside London'],
        a: 'Around 500',
        explanation: 'Roughly 500 earth-and-timber and stone castles projected Norman lordship across every shire.',
      },
      {
        stage: 5,
        q: 'What was the main geographical difference between Viking and Norman patterns of settlement?',
        options: [
          'Vikings concentrated in the northern and eastern Danelaw, while Normans took control across every shire',
          'Vikings settled only in Cornwall, while Normans settled only in Yorkshire',
          'Both groups settled exclusively inside London’s city walls',
          'Normans avoided all walled towns and ports',
        ],
        a: 'Vikings concentrated in the northern and eastern Danelaw, while Normans took control across every shire',
        explanation: 'Viking settlement was regional and heavy at village level; Norman settlement was nationwide but elite.',
      },
      {
        stage: 5,
        q: 'How did the Norman Conquest alter England’s main overseas trading and political links?',
        options: [
          'It pivoted England away from Scandinavia toward France, Flanders, and continental Christendom',
          'It cut off all cross-Channel trade for three hundred years',
          'It united England permanently with Norway and Iceland',
          'It shifted English trade directly to West Africa and India',
        ],
        a: 'It pivoted England away from Scandinavia toward France, Flanders, and continental Christendom',
        explanation: 'Cross-Channel Anglo-Norman rule tied England closely to French, Flemish, and Italian trade and finance.',
      },
      {
        stage: 5,
        q: 'Which language did the new Norman ruling elite use for royal law records such as Domesday Book after 1070?',
        options: ['Latin', 'Old Norse', 'Yiddish', 'Welsh'],
        a: 'Latin',
        explanation: 'Norman clerks replaced Old English royal documents with Latin while nobles spoke Anglo-Norman French.',
      },
      {
        stage: 5,
        q: 'Why did Viking settlers assimilate faster with ordinary villagers than early Norman barons did?',
        options: [
          'Vikings farmed side by side with English villagers, converted to Christianity, and spoke related Germanic dialects',
          'Viking warriors were forbidden to own ploughs or livestock',
          'Norman barons immediately abandoned castles to become village blacksmiths',
          'King Alfred outlawed the English language in 878',
        ],
        a: 'Vikings farmed side by side with English villagers, converted to Christianity, and spoke related Germanic dialects',
        explanation: 'Shared village farming and mutually intelligible speech sped Anglo-Danish assimilation.',
      },
    ],
    exam_practice: {
      q3: {
        question:
          'Explain one way in which the pattern of Viking settlement (c800–1066) was different from the pattern of Norman settlement after 1066.',
        model:
          'One major difference was the social rank and geographical spread of the settlers. Between 865 and the tenth century, tens of thousands of Viking migrants settled regionally across the northern and eastern Danelaw as ordinary peasant farmers, craftworkers, and traders in `-by` villages and the Five Boroughs. By contrast, after 1066 only 10,000 to 20,000 French-speaking Normans migrated, yet they took control across every shire of England from the top down as an elite ruling class owning 95 per cent of land and 500 castles.',
        tier_2m:
          'One difference was that Vikings settled in the Danelaw as farmers, whereas the Normans took over the whole country as rich lords in castles.',
      },
      q4: {
        question: 'Explain why Vikings and Normans migrated to England in the period c800–c1100.',
        stimulus: ['fertile farmland and silver wealth', 'disputed succession to the English monarchy (1066)'],
        tier_l1:
          'Vikings and Normans came to England because England was rich with good farms and silver coins. Also, when the king died in 1066 with no children, Duke William invaded to become king and give land to his knights.',
        tier_l2:
          'First, economic wealth pulled Scandinavian Vikings to England. Norway’s steep fjords and Denmark’s sandy soil left families short of farmland, whereas England had rich soil, mild winters, and silver pennies, encouraging the Great Heathen Army in 865 to conquer land in the Danelaw. Second, the disputed succession of January 1066 brought the Normans: after childless Edward the Confessor died, Duke William claimed the crown and promised English estates to 7,000 French warriors at Hastings.',
        tier_l4:
          '<p>First, powerful economic push-and-pull factors drove Scandinavian Vikings from seasonal raiding into permanent migration after 865. Population growth across Norway’s narrow fjords and Denmark’s sandy plains left younger sons short of arable ploughland. By contrast, Anglo-Saxon England possessed fertile lowland fields, thriving sheep pastures, and sixty mints striking high-purity silver pennies—persuading the Great Heathen Army of 865 and later families across the Danelaw to divide estates and farm permanently.</p><p>Second, dynastic ambition and the central role of the English monarchy triggered Norman migration in 1066. When Edward the Confessor died childless on 5 January 1066 and the Witan crowned Harold Godwinson, Duke William of Normandy invaded to enforce Edward’s alleged 1051 promise and Harold’s 1064 oath, recruiting 7,000 Norman, Breton, and Flemish warriors with pledges of rich forfeited English manors.</p><p>Finally, England’s position within Catholic Christendom and thriving urban trade drew churchmen and town burgesses alongside warriors. Pope Alexander II’s papal banner turned William’s invasion into a sanctioned mission to reform English bishoprics, bringing continental monks like Lanfranc alongside French merchants and masons who settled in London and new castle boroughs.</p>',
      },
    },
    four_corners: {
      prompt: 'Which factor mattered most in drawing Viking and Norman migrants to England between c800 and c1100?',
      corners: [
        {
          label: 'Fertile Land & Farming',
          summary: 'Rich lowland ploughland pulled land-hungry Scandinavian families to farm across the Danelaw and enriched Norman manors.',
        },
        {
          label: 'Silver & Urban Trade',
          summary: 'Regulated silver mints, river ports, and growing burhs rewarded Scandinavian traders and French town burgesses.',
        },
        {
          label: 'Royal Succession & Power',
          summary: 'Capturing England’s centralised crown in 1016 (Cnut) and 1066 (William) delivered nationwide tax and land rewards.',
        },
        {
          label: 'Religion & Christendom',
          summary: 'Pope Alexander II’s 1066 papal banner legitimised Norman conquest and brought continental bishops and monks.',
        },
      ],
    },
    standoff: {
      prompt: 'Which group changed medieval England more deeply: Danelaw Vikings or post-1066 Normans?',
      leftSide: {
        title: 'Danelaw Vikings Reshaped Everyday Life',
        points: [
          'Planted over 1,500 `-by` and `-thorpe` farming settlements and transformed northern and eastern English speech.',
          'Accelerated urban craft production and overseas trade across York and the Five Boroughs from the ground up.',
        ],
      },
      rightSide: {
        title: 'Normans Revolutionised Power Nationwide',
        points: [
          'Transferred 95% of English landownership to ~190 French tenants-in-chief and raised 500 castles across every shire.',
          'Replaced the native Church hierarchy, introduced feudal knight service, and pivoted England toward continental Europe.',
        ],
      },
    },
  },

  {
    id: 'lesson_1_2',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Royal Finance, Wool Trade & Craftsmanship',
    title: 'KT 1.1: Royal Finance, Jewish Communities & European Wool Traders, c1070–c1500',
    enquiry: 'Why did medieval kings invite Jewish financiers, Flemish weavers, Lombard bankers, and Hanseatic merchants to England?',
    datesBadge: 'c1070–c1500',
    topicLabel: 'Era 1 (c800–c1500): Migration in Medieval England',
    specification_anchor:
      '1.1 Causes of migration and patterns of settlement (Jews and other European traders and craftsmen); wool industry; opportunities for migrants; the role of the monarchy (including the need for royal finance); England as a part of Christendom.',
    learning_objective:
      'Explain how the need for royal finance, the booming English wool industry, and England’s links across Christendom drew Jewish communities and skilled European traders and craftsmen.',
    banner_image: '/images/migrants_britain/l02_banner_jews_house_lincoln.jpg',
    banner_caption:
      'Twelfth-century Norman stone ‘Jew’s House’ on Steep Hill in Lincoln, built in one of medieval England’s most prosperous urban centres of royal finance and wool commerce (CC BY-SA 4.0).',
    bridges: ['1070 Rouen Invite', 'Wool Boom', 'Flemish Looms', 'Lombard Credit', 'Christendom Ties'],
    stages: [
      {
        stage: 1,
        date: 'c1070–1250',
        title: 'Usury Bans & the Need for Royal Finance',
        tag: '👑 ROYAL FINANCE & ROUEN JEWS',
        actor: 'William I, Aaron of Lincoln & Licoricia of Winchester',
        trigger: '1070 Royal Invitation from Rouen, supplying cash loans for stone castles and cathedrals.',
        desc: 'Jews • need for royal finance • Rouen • Licoricia of Winchester',
        connective:
          'Funded royal castles, cathedrals, and wars while placing Jewish families under direct Crown ownership.',
        question: 'Why did William I invite Jewish families from Rouen after 1070?',
        level_4:
          'Because Church law forbade Christians from lending money at interest, William I invited Jewish financiers from Rouen around 1070 to meet the monarchy’s urgent need for royal finance to build stone castles and cathedrals.',
        image: '/images/migrants_britain/l02_b1_medieval_sheep_shearing.jpg',
        image_alt:
          'Early sixteenth-century Flemish illuminated manuscript miniature by Simon Bening showing workers shearing sheep in a green pasture beside farm buildings',
        caption:
          'Illuminated calendar miniature by Simon Bening showing seasonal sheep-shearing—the rural backbone of medieval England’s export wealth and credit markets (Public Domain).',
        vss_stat: 'c1070 Rouen Invitation & ~5,000 English Jews by 1200',
        vss_html:
          'Driven by the <strong>need for royal finance</strong> when Church law banned Christian interest loans, William I invited <strong>Jews</strong> from Rouen in c1070; financiers like Aaron of Lincoln and Licoricia of Winchester funded major royal projects.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Building stone keeps and fighting continental wars cost Norman kings far more silver than annual land taxes yielded immediately. Yet Catholic Church law strictly forbade Christians from charging interest on loans, a sin condemned as <strong>usury</strong>. Faced with a constant <strong>need for royal finance</strong>, King William I invited French-speaking <strong>Jews</strong> from Rouen in Normandy to settle in London around 1070.',
          '<span class="para-ref">[1.2]</span> By 1200 around 5,000 Jewish residents lived across twenty cathedral and castle cities including Lincoln, York, Norwich, Oxford, and Winchester. Leading financiers such as <strong>Aaron of Lincoln</strong> helped fund nine Cistercian abbeys and Lincoln Cathedral, while businesswoman <strong>Licoricia of Winchester</strong> lent thousands of pounds to King Henry III for Westminster Abbey. Legally, however, every Jew remained a direct royal possession whom kings could tax at will.',
        ],
      },
      {
        stage: 2,
        date: 'c1100–1370',
        title: 'England’s Wool Industry & Flemish Craftsmen',
        tag: '🧶 WOOL INDUSTRY & FLEMISH WEAVERS',
        actor: 'King Edward III & John Kempe of Flanders',
        trigger: '1331 & 1337 Royal Letters of Protection, luring skilled Flemish weavers to England.',
        desc: 'wool industry • European traders • craftsmen • Edward III',
        connective:
          'Turned England from an exporter of raw fleeces into a leading producer of finished woollen cloth.',
        question: 'How did the wool industry attract Flemish craftsmen under Edward III?',
        level_4:
          'Rather than exporting raw English wool to Flanders and buying back expensive cloth, King Edward III issued royal protections in the 1330s inviting Flemish master weavers like John Kempe to train apprentices in Norfolk, Kent, and York.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Interactive Economic Engine',
          title: 'Four Migrant Pillars of Medieval England’s Economy (c1070–c1500)',
          default_index: 0,
          caption:
            'Explore why medieval monarchs granted charters and protections to four distinct European migrant groups.',
          items: [
            {
              tab_label: '1. Jewish Financiers',
              title: 'Rouen & Urban Jewish Communities (c1070–1290)',
              dates: 'London, Lincoln, York & Winchester',
              badge: 'Royal Cash & Tallages',
              color: '#6d28d9',
              bg_color: 'rgba(109,40,217,0.18)',
              metrics: [
                { label: 'Royal Need', value: 'Christian Usury Ban Blocked Interest Loans' },
                { label: 'Key Figures', value: 'Aaron of Lincoln & Licoricia of Winchester' },
                { label: 'Vulnerability', value: 'Taxed by Royal Tallage & Expelled in 1290' },
              ],
              takeaway:
                'Supplied essential credit for castles, abbeys, and wars until Italian bankers offered kings an alternative.',
            },
            {
              tab_label: '2. Flemish Weavers',
              title: 'Low Countries Textile Masters & Brickmakers',
              dates: '1100s Pembrokeshire • 1331+ Edward III',
              badge: 'Finished Cloth Boom',
              color: '#047857',
              bg_color: 'rgba(4,120,87,0.18)',
              metrics: [
                { label: 'Push Factors', value: 'Guild Conflict, Floods & Hundred Years’ War' },
                { label: 'Royal Pull', value: 'Edward III’s 1331 Letter to Master John Kempe' },
                { label: 'Economic Shift', value: 'Raw Fleece Exports → Finished English Cloth' },
              ],
              takeaway:
                'Flemish looms in Norwich, Colchester, London, and York multiplied English cloth exports tenfold.',
            },
            {
              tab_label: '3. Lombard Bankers',
              title: 'Northern Italian Merchant-Banking Families',
              dates: '1220s–1400s • Lombard Street',
              badge: 'Papal & Crown Loans',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.18)',
              metrics: [
                { label: 'Leading Houses', value: 'Riccardi of Lucca, Frescobaldi & Bardi of Florence' },
                { label: 'Clever Loophole', value: 'Charged ‘Admin Gifts’ & Exchange Fees, Not Usury' },
                { label: 'Security', value: 'Collected English Wool Customs Directly for Repayment' },
              ],
              takeaway:
                'Replaced taxed Jewish communities as royal lenders to Edward I and Edward III, naming Lombard Street.',
            },
            {
              tab_label: '4. Hanseatic League',
              title: 'German Merchant Guilds at the London Steelyard',
              dates: '1281–1474 Treaty of Utrecht',
              badge: 'Baltic Trade Hub',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.18)',
              metrics: [
                { label: 'Imports', value: 'Baltic Timber, Pitch, Furs, Wax, Iron & Herring' },
                { label: 'Exports', value: 'Finished English Woollen Cloth at Low Duty' },
                { label: 'Base', value: 'Walled Thames-Side Steelyard & Boston/Lynn Depots' },
              ],
              takeaway:
                'Connected east-coast English ports to Cologne, Lübeck, and Danzig under royal trade charters.',
            },
          ],
        },
        vss_img: '/images/migrants_britain/l02_banner_jews_house_lincoln.jpg',
        vss_stat: '1331 Protection for Flemish Weaver John Kempe',
        vss_html:
          'England’s <strong>wool industry</strong> created rich <strong>opportunities for migrants</strong> as Edward III invited Flemish <strong>craftsmen</strong> and <strong>European traders</strong> in the 1330s to weave fine finished cloth in English towns.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> By the thirteenth century, England’s finest sheep pastures made the <strong>wool industry</strong> the engine of national wealth. Millions of raw English fleeces were shipped across the North Sea to Bruges, Ghent, and Ypres, where skilled <strong>Flemish weavers</strong> turned them into luxury cloth sold back to England at steep prices. Political unrest and floods in Flanders pushed textile workers to look abroad.',
          '<span class="para-ref">[2.2]</span> Shrewd King <strong>Edward III</strong> saw how migrant <strong>craftsmen</strong> could keep cloth profits inside England and swell royal customs duties. In 1331 he granted personal royal protection to Flemish master weaver <strong>John Kempe</strong>, followed in 1337 by a general law welcoming foreign clothworkers with tax breaks. Hundreds of Flemish and Brabant families settled in Norwich, Colchester, London, and York, transforming English textile manufacturing.',
        ],
      },
      {
        stage: 3,
        date: 'c1250–1400',
        title: 'Lombard Merchant-Bankers & Royal Credit',
        tag: '🏦 LOMBARD STREET BANKERS',
        actor: 'Riccardi of Lucca, Frescobaldi & Bardi Families',
        trigger: 'Papal Tax Transfers & Wool Customs Pledges, drawing Italian banking houses to London.',
        desc: 'Lombard bankers • Edward I • Lombard Street • customs',
        connective:
          'Gave English kings deep international credit lines backed by wool taxes—making Jewish lenders expendable in royal eyes.',
        question: 'How did Italian Lombard bankers replace Jewish lenders in royal finance?',
        level_4:
          'Wealthy Christian banking families from Lucca and Florence settled along London’s Lombard Street, avoiding usury bans through currency fees and lending vast sums to Edward I and Edward III in exchange for English wool customs.',
        image: '/images/migrants_britain/l02_b3_holbein_steelyard_merchant.jpg',
        image_alt:
          'Oil portrait by Hans Holbein the Younger showing bearded merchant Hans of Antwerp in dark fur-trimmed robes counting coins beside a sealed letter and ledger',
        caption:
          'Hans Holbein the Younger, Portrait of a Merchant of the London Steelyard (‘Hans of Antwerp’, 1532), illustrating continental merchant-financier life in London (Public Domain).',
        vss_stat: '£100,000+ Lent by Lucca & Florence Banking Houses',
        vss_html:
          'Italian <strong>Lombard</strong> merchant-bankers such as the Riccardi and Bardi settled on Lombard Street, bypassing usury bans via exchange fees to fund Edward I’s Welsh castles and Edward III’s French wars.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> By the 1270s heavy royal tallage taxes had drained England’s Jewish communities, so King <strong>Edward I</strong> turned to wealthy Christian merchant-bankers from northern Italian cities such as Lucca, Siena, and Florence. Known collectively in London as <strong>Lombards</strong>, families including the <strong>Riccardi</strong>, Frescobaldi, and Bardi arrived initially to send English church taxes to the Pope.',
          '<span class="para-ref">[3.2]</span> Because Lombards were Christians, they sidestepped Church usury bans by charging late-payment ‘penalties’, currency-exchange fees, or ‘gifts’ rather than open interest. Edward I granted them control of England’s lucrative wool customs duties as security for £100,000 in loans to build his Welsh stone castles. Granted land by Edward II on <strong>Lombard Street</strong>, Italian financiers permanently stamped their name on London’s banking district.',
        ],
      },
      {
        stage: 4,
        date: '1281–1474',
        title: 'German Hanseatic Merchants at the Steelyard',
        tag: '⚓ HANSEATIC LEAGUE & STEELYARD',
        actor: 'Hanseatic Merchants of Cologne, Lübeck & Danzig',
        trigger: '1303 Carta Mercatoria & 1474 Treaty of Utrecht, securing low-tax Thames wharf rights.',
        desc: 'Hanseatic League • Steelyard • Carta Mercatoria • Baltic trade',
        connective:
          'Linked London, Boston, and King’s Lynn directly to North Sea and Baltic timber, fur, and cloth markets.',
        question: 'What privileges helped Hanseatic merchants thrive at the London Steelyard?',
        level_4:
          'German merchants of the Hanseatic League lived inside a walled, self-governing Thames compound called the Steelyard, enjoying royal charters like the 1303 Carta Mercatoria and lower cloth export duties than rival merchants.',
        image: '/images/migrants_britain/l02_b4_london_steelyard_engraving.jpg',
        image_alt:
          'Historical engraving after Matthäus Merian showing the gabled Thames-side warehouses, wharves, and ships of the German Hanseatic Steelyard in London',
        caption:
          'Historical engraving after Matthäus Merian depicting the walled riverside compound of the German Hanseatic Steelyard (Stahlhof) on the north bank of the Thames in London (Public Domain).',
        vss_stat: 'Walled Thames Steelyard & East-Coast Kontors',
        vss_html:
          'German <strong>European traders</strong> of the <strong>Hanseatic League</strong> operated from London’s walled Thames-side <strong>Steelyard</strong>, importing Baltic timber, furs, and herring under royal low-tariff charters.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Alongside Italian bankers, German <strong>European traders</strong> belonging to the powerful <strong>Hanseatic League</strong> linked England to Cologne, Hamburg, Lübeck, and Danzig. From their walled, self-governing compound on the north bank of the Thames called the <strong>Steelyard</strong>—as well as east-coast depots in Boston, Hull, and King’s Lynn—Hanseatic ships imported Baltic ship-timber, pitch, iron, wax, furs, and salted herring.',
          '<span class="para-ref">[4.2]</span> English kings prized Hanseatic loans and naval supplies. Edward I’s 1303 <strong>Carta Mercatoria</strong> guaranteed foreign merchants safe passage, speedy justice before mixed juries, and freedom from local town tolls in return for royal customs. After backing King Edward IV during the Wars of the Roses, the League won the 1474 Treaty of Utrecht, giving them ownership of the Steelyard and lower cloth export duties than Englishmen.',
        ],
      },
      {
        stage: 5,
        date: 'c1070–1500',
        title: 'England Inside Catholic Christendom',
        tag: '⛪ ENGLAND AS PART OF CHRISTENDOM',
        actor: 'Continental Monks, Scholars & Cosmati Artisans',
        trigger: 'Shared Latin Faith & Monastic Orders, circulating clerics and master builders across borders.',
        desc: 'England as a part of Christendom • monasteries • Cosmati • artisans',
        connective:
          'Wove medieval England into a shared continental web of Latin scholarship, gothic architecture, and trade.',
        question: 'How did England as a part of Christendom encourage European migration?',
        level_4:
          'Because England belonged to Catholic Christendom, Latin-speaking Italian, French, and Flemish bishops, Cistercian monks, Oxford scholars, and Roman Cosmati mosaic craftsmen moved smoothly to enrich churches, universities, and sheep estates.',
        image: '/images/migrants_britain/l02_src_d_westminster_abbey.jpg',
        image_alt:
          'Thirteenth-century glazed medieval floor tiles decorated with heraldic beasts inside the Chapter House of Westminster Abbey',
        caption:
          'Thirteenth-century decorated floor tiles in the Chapter House of Westminster Abbey, built under Henry III alongside continental stone-masons and Roman mosaic masters (CC BY-SA 2.0).',
        vss_stat: '100+ Alien Priories & Continental Abbey Networks',
        vss_html:
          'Standing with <strong>England as a part of Christendom</strong> brought French Cistercian monks, Italian scholars, Dutch beer-brewers, and Roman mosaic artisans to cathedrals, universities, and growing market towns.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Underlying much medieval movement was <strong>England as a part of Christendom</strong>, united by Pope, Latin liturgy, and international religious orders. Italian-born archbishops Lanfranc and Anselm led Canterbury, while French Cluniac and Cistercian monks founded over a hundred ‘alien priories’ and vast Yorkshire wool abbeys such as Rievaulx and Fountains. Scholars crossed freely between Paris, Bologna, and Oxford.',
          '<span class="para-ref">[5.2]</span> Shared Christian culture also brought specialist artisans: Henry III hired Roman <strong>Cosmati</strong> marble-workers to lay the glittering shrine pavement at Westminster Abbey, while Dutch beer-brewers, Flemish brickmakers, and German armourers settled in thriving ports. By 1500, royal finance, wool, and faith had drawn migrants into almost every major town—yet royal favour never guaranteed lasting safety from popular anger.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: King Edward III’s Letter of Protection to John Kempe (1331)',
        type: 'text',
        quote:
          'Know that whereas John Kempe of Flanders, weaver of woollen cloths, has come to dwell within our realm of England to exercise his craft and to instruct and inform those of our people who wish to learn therefrom, we have taken the said John, his men, servants, and apprentices under our special protection... And we promise the same protection to all other weavers, fullers, and dyers from overseas who come for the same cause.',
        provenance:
          'Royal Letter Patent issued by King Edward III at Lincoln on 22 July 1331 (Calendar of Patent Rolls, The National Archives, C 66).',
        question_badge: 'Official Authority',
        question:
          'What does Source A show about the role of the monarchy in encouraging skilled medieval migration?',
        model_answer:
          'Source A proves that Edward III actively recruited skilled Flemish weavers, fullers, and dyers with royal safe-conducts so they would train English apprentices and build a profitable domestic cloth industry.',
        context:
          'Export taxes on finished woollen cloth soon overtook raw wool duties as a pillar of Crown income.',
        discussion_prompt:
          'Why might local English weavers’ guilds in London feel threatened by the royal promise made in Source A?',
      },
      {
        letter: 'B',
        title: 'Source B: Clifford’s Tower on the Royal Castle Mound at York',
        type: 'visual',
        image: '/images/migrants_britain/l02_src_b_cliffords_tower_york.jpg',
        image_alt:
          'Thirteenth-century stone keep of Clifford’s Tower standing atop the steep grassy royal castle motte in York',
        caption:
          'Clifford’s Tower in York, rebuilt in stone under Henry III on the royal castle mound where York’s Jewish community sought royal refuge in March 1190 (Public Domain).',
        provenance:
          'Thirteenth-century quatrefoil stone keep of Clifford’s Tower at York Castle, standing on the site of the timber royal keep burned during the anti-Jewish massacre of 16 March 1190.',
        question_badge: 'Historical Utility',
        question:
          'What does the history of the site in Source B reveal about the limits of royal protection for medieval Jewish communities?',
        model_answer:
          'Source B highlights a tragic contradiction: although Jewish families lived as protected royal subjects who fled into the king’s castle at York in March 1190, indebted local nobles and crusading mobs still besieged the tower, killing around 150 people.',
        context:
          'After 1194, royal officials created locked chests (archae) in six cities to protect Jewish loan bonds for the Crown’s own financial benefit.',
        discussion_prompt:
          'Why did medieval kings guard written Jewish loan records so carefully after attacks like York in 1190?',
      },
      {
        letter: 'C',
        title: 'Source C: Royal Grant Rewarding Licoricia of Winchester’s Finance (1250s)',
        type: 'text',
        quote:
          'The King to the keepers of the works at Westminster, greeting. Know that Licoricia, Jewess of Winchester, has paid into our wardrobe two thousand five hundred marks [over £1,660] towards the new shrine and church of the Blessed Edward at Westminster, wherefore we command you to receive the said gold without delay.',
        provenance:
          'Adapted from Close and Fine Rolls of King Henry III (1250s, The National Archives), recording payments and tallages from Licoricia of Winchester.',
        question_badge: 'Migrant Perspective',
        question:
          'What can you learn from Source C about the economic significance and status of Jewish women in thirteenth-century England?',
        model_answer:
          'Source C demonstrates that widowed Jewish businesswomen like Licoricia of Winchester managed vast independent fortunes and dealt directly with King Henry III’s court, personally helping finance landmarks such as Westminster Abbey.',
        context:
          'Widowed twice and once imprisoned in the Tower until settling her husband’s estate tax, Licoricia ran loans across southern England from Winchester.',
        discussion_prompt:
          'How does Licoricia’s career challenge stereotypes that medieval migrant business was conducted solely by men?',
      },
      {
        letter: 'D',
        title: 'Source D: Reference Map — Medieval & Early Modern Migration Routes (c800–c1700)',
        type: 'visual',
        image: '/images/migrants_britain/atlas/mb_atlas_era_1_2_medieval_early_modern.svg',
        image_alt:
          'Cartographic reference map showing Viking Danelaw, Rouen-to-England Norman and Jewish routes, Flemish Low Countries cloth routes, and London Steelyard',
        caption:
          'Reference Map: Scandinavian Danelaw, Norman and Rouen links, Lincoln, Norwich, and London’s Steelyard (The History Revision Hub / Natural Earth Public Domain).',
        provenance:
          'Cartographic Reference Map compiled from Natural Earth 1:10m vectors mapping medieval and early modern migration corridors into England.',
        question_badge: 'Geographic Context',
        question:
          'Using Source D and your own knowledge, why did east-coast and Thames ports dominate medieval European trader settlement?',
        model_answer:
          'Source D shows that London, Norwich, Lincoln, Boston, and York faced directly across the narrow North Sea and Channel toward Flanders, Rouen, and Baltic Hanseatic ports, minimising sea-voyage times for wool and timber ships.',
        context:
          'Before paved roads, water transport via the Thames, Humber, Ouse, and Wash was far cheaper and safer than overland carts.',
        discussion_prompt:
          'Why did western towns like Bristol and Liverpool grow faster as migrant hubs only after Atlantic trade opened in later centuries?',
      },
      {
        letter: 'E',
        title: 'Source E: King Edward I’s Carta Mercatoria Protecting Foreign Traders (1303)',
        type: 'text',
        quote:
          'The merchants of Germany, France, Spain, Portugal, Lombardy, Tuscany, Flanders, and Brabant may safely and securely come with their merchandise into our cities, boroughs, and market towns... And in all pleas touching such merchants, half of the inquest jury shall consist of foreign merchants if they be present in that town.',
        provenance:
          'Royal Charter of King Edward I (Carta Mercatoria, 1 February 1303, The National Archives), granting legal and trading rights to overseas merchants in return for new customs duties.',
        question_badge: 'Source Inference',
        question:
          'Why was the mixed-jury promise in Source E so valuable to Lombard, Flemish, and Hanseatic merchants?',
        model_answer:
          'Guaranteeing that half the courtroom jury would be fellow foreign merchants protected overseas traders against biased local English guildsmen in commercial disputes, making England a safer place to invest and trade.',
        context:
          'Local London citizens resented Carta Mercatoria because it let foreigners sell wholesale without paying city guild fees.',
        discussion_prompt:
          'Why did medieval monarchs so often side with wealthy foreign merchants against native town guilds?',
      },
    ],
    vocab: [
      {
        term: 'Usury',
        definition:
          'Lending money at interest—forbidden to medieval Christians by Catholic Church law, creating a royal need for non-Christian or Italian credit.',
      },
      {
        term: 'Royal finance',
        definition:
          'Cash loans, customs duties, and special taxes needed by medieval monarchs to pay for castles, cathedrals, court splendour, and wars.',
      },
      {
        term: 'Tallage',
        definition:
          'Arbitrary royal tax levied at will by medieval English kings upon Jewish communities and royal towns.',
      },
      {
        term: 'Wool industry',
        definition:
          'Medieval England’s dominant export trade, shifting in the fourteenth century from shipping raw fleeces to weaving finished woollen cloth.',
      },
      {
        term: 'Flemish weavers',
        definition:
          'Skilled textile masters and craftworkers from Flanders invited under royal protection by Edward III in the 1330s to boost English cloth-making.',
      },
      {
        term: 'Lombard bankers',
        definition:
          'Northern Italian Christian merchant-banking families such as the Riccardi and Bardi who lent vast sums to English kings from Lombard Street.',
      },
      {
        term: 'Hanseatic League',
        definition:
          'Powerful confederation of northern German trading cities whose merchants operated from London’s walled Thames-side Steelyard.',
      },
      {
        term: 'Carta Mercatoria',
        definition:
          'King Edward I’s 1303 royal charter granting foreign merchants safe passage, wholesale rights, and mixed-jury trials in return for customs duties.',
      },
    ],
    vocab_cloze_text:
      'Because Church rules condemned Christian [Usury], William I invited Jewish families from Rouen in c1070 to supply [Royal finance], though later kings squeezed them through heavy [Tallage] demands. By the 1270s Italian [Lombard bankers] offered alternative credit secured against England’s booming [Wool industry]. In the 1330s Edward III protected [Flemish weavers] to manufacture finished cloth at home, while German merchants of the [Hanseatic League] traded from the Thames Steelyard under charters such as the 1303 [Carta Mercatoria].',
    do_now: [
      {
        q: 'In which year did the Great Heathen Army land in East Anglia to begin permanent Viking conquest and settlement?',
        a: 'AD 865.',
      },
      {
        q: 'What name was given to the region of northern and eastern England governed under Scandinavian custom after 878?',
        a: 'The Danelaw.',
      },
      {
        q: 'What do English village names ending in `-by` and `-thorpe` indicate?',
        a: 'Rural settlement by Scandinavian Viking farming families.',
      },
      {
        q: 'According to the 1086 Domesday Book, roughly what percentage of English land had passed to Norman lords and prelates?',
        a: 'Around 95 per cent (leaving barely 5 per cent in Anglo-Saxon hands).',
      },
      {
        q: 'Approximately how many castles did the Normans build across England to enforce control?',
        a: 'Around 500 castles.',
      },
    ],
    quiz: [
      {
        stage: 1,
        q: 'Why could medieval Christian merchants not openly charge interest on cash loans to the Crown?',
        options: [
          'Catholic Church law condemned lending at interest as the sin of usury',
          'Silver coins were outlawed across England until 1350',
          'Magna Carta banned all royal borrowing',
          'Only Hanseatic sailors were permitted to own gold',
        ],
        a: 'Catholic Church law condemned lending at interest as the sin of usury',
        explanation: 'Canon law banned Christian usury, prompting William I to invite Jewish financiers from Rouen.',
      },
      {
        stage: 1,
        q: 'From which Norman city did King William I invite Jewish families to settle in London around 1070?',
        options: ['Rouen', 'Bruges', 'Lübeck', 'Florence'],
        a: 'Rouen',
        explanation: 'French-speaking Jewish families crossed from William’s ducal capital at Rouen around 1070.',
      },
      {
        stage: 1,
        q: 'Which thirteenth-century businesswoman in Winchester lent thousands of pounds to King Henry III toward Westminster Abbey?',
        options: ['Licoricia of Winchester', 'Anna Maria Garthwaite', 'Mary Seacole', 'Claudia Jones'],
        a: 'Licoricia of Winchester',
        explanation: 'Licoricia of Winchester was one of medieval England’s leading financiers, funding royal works at Westminster.',
      },
      {
        stage: 1,
        q: 'What legal status placed medieval England’s Jewish communities completely at the mercy of royal taxation?',
        options: [
          'They were classed as direct possessions of the Crown rather than feudal vassals',
          'They sat as earls inside the House of Lords',
          'They owned the walled London Steelyard tax-free',
          'They answered solely to Hanseatic aldermen',
        ],
        a: 'They were classed as direct possessions of the Crown rather than feudal vassals',
        explanation: 'Royal protection came with direct royal ownership, letting kings levy arbitrary tallage taxes.',
      },
      {
        stage: 2,
        q: 'Before the 1330s, where was most raw English wool shipped to be woven into high-quality cloth?',
        options: ['Flanders (Bruges, Ghent, and Ypres)', 'Norway and Iceland', 'West Africa', 'Tsarist Russia'],
        a: 'Flanders (Bruges, Ghent, and Ypres)',
        explanation: 'Flemish textile cities bought raw English fleeces and sold finished cloth back at high profit.',
      },
      {
        stage: 2,
        q: 'Which Flemish master weaver received personal royal protection from King Edward III in 1331?',
        options: ['John Kempe', 'Cornelius Vermuyden', 'John Blanke', 'Hans Holbein'],
        a: 'John Kempe',
        explanation: 'Edward III’s 1331 letter protected John Kempe of Flanders and invited weavers, fullers, and dyers.',
      },
      {
        stage: 2,
        q: 'Why was Edward III eager to attract skilled Flemish clothworkers to England in 1331 and 1337?',
        options: [
          'To manufacture high-value finished cloth inside England and boost jobs and royal customs revenue',
          'To replace all sheep pastures with vineyards',
          'To crew warships against Viking longships',
          'To collect papal taxes in Rome',
        ],
        a: 'To manufacture high-value finished cloth inside England and boost jobs and royal customs revenue',
        explanation: 'Domestic cloth weaving multiplied export value and royal customs income.',
      },
      {
        stage: 2,
        q: 'In which English towns and regions did fourteenth-century Flemish and Brabant weavers settle in notable numbers?',
        options: [
          'Norwich, Colchester, London, and York',
          'Cardiff, Swansea, and Newport',
          'Liverpool, Belfast, and Dublin',
          'Notting Hill and Brixton',
        ],
        a: 'Norwich, Colchester, London, and York',
        explanation: 'East Anglia, Essex, London, and Yorkshire became thriving centres of migrant-boosted cloth production.',
      },
      {
        stage: 3,
        q: 'Where did medieval England’s Lombard merchant-bankers originate?',
        options: [
          'Northern Italian cities such as Lucca, Siena, and Florence',
          'Northern Norway and Denmark',
          'Rural Ireland and Wales',
          'Baltic ports in Poland',
        ],
        a: 'Northern Italian cities such as Lucca, Siena, and Florence',
        explanation: 'Families such as the Riccardi of Lucca and Bardi and Frescobaldi of Florence were known as Lombards.',
      },
      {
        stage: 3,
        q: 'How did Christian Lombard bankers sidestep the Catholic Church’s ban on usury?',
        options: [
          'By charging administrative gifts, late penalties, and currency-exchange fees instead of open interest',
          'By converting to paganism upon reaching Dover',
          'By lending grain instead of silver or gold',
          'By refusing ever to lend money to monarchs',
        ],
        a: 'By charging administrative gifts, late penalties, and currency-exchange fees instead of open interest',
        explanation: 'Exchange fees and ‘gifts’ gave Italian banking houses a lawful way to profit from royal loans.',
      },
      {
        stage: 3,
        q: 'What valuable royal revenue stream did Edward I hand to the Riccardi of Lucca as security for loans?',
        options: [
          'Collection of English wool customs duties at major ports',
          'Fines from Anglo-Saxon tithing courts',
          'Profits from Notting Hill housing rents',
          'Shares in the East India Company',
        ],
        a: 'Collection of English wool customs duties at major ports',
        explanation: 'Pledging wool customs guaranteed repayment for over £100,000 lent toward Edward I’s Welsh wars and castles.',
      },
      {
        stage: 3,
        q: 'Which famous City of London street still bears the name of medieval Italian merchant-bankers?',
        options: ['Lombard Street', 'Brick Lane', 'Portobello Road', 'All Saints Road'],
        a: 'Lombard Street',
        explanation: 'Granted land by Edward II, Italian financiers made Lombard Street synonymous with London banking.',
      },
      {
        stage: 4,
        q: 'What was the London Steelyard (Stahlhof)?',
        options: [
          'The walled, self-governing Thames-side headquarters of German Hanseatic League merchants',
          'A royal iron foundry inside Windsor Castle',
          'A Viking shipyard on the River Ouse in York',
          'AHuguenot silk market in Spitalfields',
        ],
        a: 'The walled, self-governing Thames-side headquarters of German Hanseatic League merchants',
        explanation: 'Located on the north bank of the Thames, the Steelyard had its own wharves, warehouses, guildhall, and council.',
      },
      {
        stage: 4,
        q: 'Which goods did Hanseatic merchants import into eastern English ports such as Boston, Hull, and London?',
        options: [
          'Baltic ship-timber, pitch, furs, beeswax, iron, and salted herring',
          'Caribbean sugar, rum, and raw cotton',
          'Chinese tea and Indian calico',
          'Australian wool and frozen lamb',
        ],
        a: 'Baltic ship-timber, pitch, furs, beeswax, iron, and salted herring',
        explanation: 'North Sea and Baltic raw materials were vital for English shipbuilding, church candles, and winter food.',
      },
      {
        stage: 4,
        q: 'What legal guarantee did Edward I’s 1303 Carta Mercatoria give foreign merchants in English town courts?',
        options: [
          'Mixed juries in which half the jurors were fellow foreign merchants',
          'Immunity from all murder laws',
          'Automatic seats in the House of Commons',
          'Ownership of all English parish churches',
        ],
        a: 'Mixed juries in which half the jurors were fellow foreign merchants',
        explanation: 'Half-alien juries (‘de medietate linguae’) protected overseas merchants against local bias.',
      },
      {
        stage: 4,
        q: 'Which 1474 treaty confirmed Hanseatic ownership of the Steelyard and preferential low cloth duties under Edward IV?',
        options: [
          'Treaty of Utrecht',
          'Treaty of Wedmore',
          'Edict of Nantes',
          'British Nationality Act',
        ],
        a: 'Treaty of Utrecht',
        explanation: 'Rewarding Hanseatic support in the Wars of the Roses, the 1474 Treaty of Utrecht cemented Steelyard privileges.',
      },
      {
        stage: 5,
        q: 'Which two Italian-born churchmen served successively as Archbishops of Canterbury after 1070?',
        options: [
          'Lanfranc and Anselm',
          'Harold and Tostig',
          'Kempe and Vermuyden',
          'Bardi and Riccardi',
        ],
        a: 'Lanfranc and Anselm',
        explanation: 'Both Lanfranc and Anselm were born in northern Italy and educated at Bec in Normandy before leading the English Church.',
      },
      {
        stage: 5,
        q: 'How did French monastic orders such as the Cistercians contribute directly to England’s medieval economy?',
        options: [
          'They established vast sheep-farming abbeys like Rievaulx and Fountains that drove wool exports',
          'They operated steamships out of Liverpool',
          'They minted gold guineas for the Royal African Company',
          'They ran tailoring sweatshops in Whitechapel',
        ],
        a: 'They established vast sheep-farming abbeys like Rievaulx and Fountains that drove wool exports',
        explanation: 'Continental Cistercian monks turned upland Yorkshire and Welsh valleys into powerhouse wool estates.',
      },
      {
        stage: 5,
        q: 'Which specialist Italian artisans did King Henry III hire to lay the mosaic pavement before the shrine in Westminster Abbey?',
        options: ['Roman Cosmati marble-workers', 'Venetian glass-blowers', 'Genoese crossbowmen', 'Sicilian silk-dyers'],
        a: 'Roman Cosmati marble-workers',
        explanation: 'Roman Cosmati craftsmen created Westminster Abbey’s inlaid porphyry and glass pavement in 1268.',
      },
      {
        stage: 5,
        q: 'Which everyday drink was introduced to late-medieval London and southern ports largely by Dutch and German migrants?',
        options: ['Hopped beer', 'Jamaican ginger beer', 'Indian Darjeeling tea', 'Sparkling champagne'],
        a: 'Hopped beer',
        explanation: 'Low Countries and German brewers introduced hopped beer, which kept fresh far longer than traditional English unhopped ale.',
      },
    ],
    exam_practice: {
      q3: {
        question:
          'Explain one way in which the reasons why monarchs welcomed Jewish migrants (c1070–1200) were similar to the reasons why monarchs welcomed Lombard and Hanseatic merchants (c1270–1500).',
        model:
          'One clear similarity was the monarchy’s urgent need for royal finance and customs income. Around 1070, King William I invited Jewish financiers from Rouen because Christian usury bans prevented English subjects from lending cash at interest to fund castles and cathedrals. Similarly, between the 1270s and 1474 Kings Edward I, Edward III, and Edward IV granted charters to Italian Lombard bankers and German Hanseatic Steelyard merchants so the Crown could borrow large war loans and collect higher wool and cloth customs duties.',
        tier_2m:
          'One similarity was that English kings welcomed both Jewish migrants and later Lombard and Hanseatic merchants because the king needed money and loans for wars and castles.',
      },
      q4: {
        question:
          'Explain why European traders, bankers, and craftsmen migrated to England in the period c1070–c1500.',
        stimulus: ['the need for royal finance', 'the English wool industry'],
        tier_l1:
          'European traders, bankers, and craftsmen came to England because kings invited them to lend money for wars and castles. They also came because England had lots of sheep wool, so Flemish weavers could make cloth and earn good money.',
        tier_l2:
          'First, the monarchy’s need for royal finance pulled both Jewish communities and Italian Lombard bankers to England. Because Catholic usury laws barred Christians from interest lending, William I invited Rouen Jews in c1070, and later Edward I used Lombard families like the Riccardi on Lombard Street to fund castles. Second, England’s booming wool industry attracted Flemish weavers like John Kempe in 1331 under Edward III’s royal protection, alongside Hanseatic traders at the London Steelyard.',
        tier_l4:
          '<p>First, the English Crown’s constant need for royal finance prompted kings to invite and charter specialist foreign financiers. Because medieval Church law banned Christian usury, William I invited Jewish moneylenders from Rouen around 1070, enabling financiers like Aaron of Lincoln and Licoricia of Winchester to fund castles and abbeys. When heavy tallages exhausted Jewish wealth by the 1270s, Edward I and Edward III recruited Italian Lombard banking houses such as the Riccardi and Bardi to Lombard Street, trading wool customs control for £100,000 war loans.</p><p>Second, opportunities in England’s lucrative wool industry and overseas trade acted as a powerful economic magnet. Seeking to turn raw English fleeces into high-value cloth at home while escaping guild conflict and floods in Flanders, Flemish weavers led by John Kempe accepted Edward III’s 1331 and 1337 letters of protection. Simultaneously, German Hanseatic League merchants settled at London’s Steelyard and Boston under the 1303 Carta Mercatoria to exchange Baltic timber and herring for English cloth.</p><p>Finally, England’s integration within Catholic Christendom facilitated smooth cross-border movement for skilled churchmen and artisans, bringing French Cistercian wool-monks, Oxford scholars, Dutch hopped-beer brewers, and Roman Cosmati mosaic craftsmen into English towns.</p>',
      },
    },
    four_corners: {
      prompt: 'Which group contributed most to medieval England’s economic growth between c1070 and c1500?',
      corners: [
        {
          label: 'Jewish Financiers',
          summary: 'Supplied vital early cash credit for stone castles, Cistercian abbeys, and Westminster Abbey before 1290.',
        },
        {
          label: 'Flemish Cloth Weavers',
          summary: 'Transformed England from a raw-wool exporter into Europe’s premier manufacturer of finished woollen cloth.',
        },
        {
          label: 'Lombard Bankers',
          summary: 'Connected London’s Lombard Street to international credit markets and financed royal administration.',
        },
        {
          label: 'Hanseatic Merchants',
          summary: 'Linked London and east-coast ports to Baltic naval timber, iron, furs, and North Sea cloth markets.',
        },
      ],
    },
    standoff: {
      prompt: 'Were medieval European traders drawn to England mainly by royal invitations or by wider economic forces?',
      leftSide: {
        title: 'Royal Charters & Finance Led the Way',
        points: [
          'William I’s 1070 Rouen invitation, Edward I’s 1303 Carta Mercatoria, and Edward III’s 1331–37 protections opened legal doors.',
          'Without Crown safe-conducts, mixed juries, and tax privileges at the Steelyard, local town guilds would have shut migrants out.',
        ],
      },
      rightSide: {
        title: 'Wool, Land & Continental Push Factors Drove Movement',
        points: [
          'England’s unmatched raw wool supply and thriving urban markets naturally pulled Flemish weavers, Lombards, and Hanse traders.',
          'Flemish floods, guild wars, and Hundred Years’ War disruptions pushed skilled textile workers across the Channel.',
        ],
      },
    },
  },

  {
    id: 'lesson_1_3',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Experience, Authorities & Impact',
    title: 'KT 1.2: ‘Alien’ Status, the 1290 Expulsion, the Black Death & Medieval Impact, c1190–c1500',
    enquiry: 'How welcoming was medieval England to migrants, and how deeply did migrants reshape the kingdom?',
    datesBadge: 'c1190–c1500',
    topicLabel: 'Era 1 (c800–c1500): Migration in Medieval England',
    specification_anchor:
      '1.2 Experience of migrants in England: their relations with the authorities and the existing population (including the legal status of ‘alien’ and the impact of the Black Death); impact of migrants in England (including the Danelaw, culture, trade and the built environment).',
    learning_objective:
      'Evaluate the experience of migrants in medieval England—including anti-Jewish persecution and 1290 expulsion, the legal status of ‘alien’, and the impact of the Black Death—alongside their lasting impact on language, trade, and the built environment.',
    banner_image: '/images/migrants_britain/l03_banner_durham_cathedral_nave.jpg',
    banner_caption:
      'Romanesque stone crossing tower of Durham Cathedral, begun in 1093 by Norman prelates and masons who transformed England’s medieval built environment (CC BY-SA 4.0).',
    bridges: ['1290 Expulsion', '1348 Plague', '1381 Attack', '1440 Alien Tax', 'Built Legacy'],
    stages: [
      {
        stage: 1,
        date: '1144–1290',
        title: 'Blood Libels, Tallages & the 1290 Edict of Expulsion',
        tag: '📜 ANTI-SEMITISM & 1290 EXPULSION',
        actor: 'English Jewish Communities & King Edward I',
        trigger: '1275 Statute of Jewry & 1290 Edict of Expulsion, banishing England’s entire Jewish population.',
        desc: 'experience of migrants • relations with the authorities • 1190 York • 1290 Expulsion',
        connective:
          'Ended open Jewish life in England for over 365 years once Italian bankers met Crown borrowing needs.',
        question: 'Why did King Edward I expel England’s Jewish community in 1290?',
        level_4:
          'Worsening blood-libel lies, crusade massacres like York in 1190, crippling royal tallages, and the 1275 ban on lending left Jewish families impoverished; once Edward I had Lombard bankers and wanted Parliament’s tax grant, he expelled all Jews in 1290.',
        image: '/images/migrants_britain/l03_b1_steep_hill_lincoln_stone.jpg',
        image_alt:
          'Twelfth-century Norman stone Jew’s House and neighbouring Jew’s Court standing on cobbled Steep Hill in Lincoln',
        caption:
          'Twelfth-century stone Jew’s House and adjacent Jew’s Court on Steep Hill in Lincoln—silent architectural witnesses to a once-thriving community expelled in 1290 (CC BY-SA 4.0).',
        vss_stat: '18 July 1290: ~3,000 Jews Banished by Edward I',
        vss_html:
          'The harsh <strong>experience of migrants</strong> peaked for England’s Jews: after 1190 York violence, badge laws, and 1275 lending bans, shifting <strong>relations with the authorities</strong> saw Edward I sign the 1290 Edict of Expulsion.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Across the twelfth and thirteenth centuries, the <strong>experience of migrants</strong> in England grew perilously fragile for Jewish families. False ‘blood libel’ accusations claiming Jews murdered Christian children spread from Norwich in 1144 to Lincoln in 1255. Stirred by crusade preaching and anger over noble debts, mobs murdered around 150 Jews trapped inside York’s royal tower in March 1190, while Church councils forced Jews to wear yellow badges.',
          '<span class="para-ref">[1.2]</span> Simultaneously, <strong>relations with the authorities</strong> turned from paid protection into ruin. Crushing tallage taxes under Henry III emptied Jewish savings, and in 1275 <strong>King Edward I</strong> passed the Statute of Jewry outlawing interest loans altogether. Now able to borrow from Italian Lombard bankers and eager to win a £116,000 tax grant from anti-Jewish knights in Parliament, Edward signed the <strong>Edict of Expulsion</strong> in July 1290, forcing around 3,000 survivors overseas.',
        ],
      },
      {
        stage: 2,
        date: '1348–1381',
        title: 'Impact of the Black Death & Urban Guild Hostility',
        tag: '⚱️ BLACK DEATH & 1381 REVOLT',
        actor: 'Post-Plague Craftworkers & Flemish Weavers',
        trigger: '1348–50 Plague Mortality, creating rural labour shortages alongside fierce urban guild jealousy.',
        desc: 'impact of the Black Death • existing population • 1381 Peasants’ Revolt • guilds',
        connective:
          'Opened jobs for foreign workers in underpopulated towns yet sparked deadly guild violence in London in 1381.',
        question: 'What was the impact of the Black Death on migrant workers after 1348?',
        level_4:
          'By killing over a third of England’s people in 1348–50, the Black Death created severe labour shortages that pulled Flemish, Irish, and German workers into towns and farms, though jealous London weavers murdered dozens of Flemings during the 1381 Peasants’ Revolt.',
        image: '/images/migrants_britain/l03_b2_black_death_tournai_burials_1349.jpg',
        image_alt:
          'Fourteenth-century illuminated manuscript miniature showing townsfolk carrying wooden coffins to bury victims of the Black Death in 1349',
        caption:
          'Illuminated miniature from the Chronicles of Gilles Li Muisis (c1349–52) showing mass coffin burials during the Black Death pandemic (Royal Library of Belgium, Public Domain).',
        vss_stat: '1348–50 Plague Kills 35–50% -> Acute Labour Demand',
        vss_html:
          'The <strong>impact of the Black Death</strong> (1348–50) created acute labour shortages that drew migrant craftworkers and farmhands, yet guild rivalry with the <strong>existing population</strong> sparked the 1381 London massacre of Flemings.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Between 1348 and 1350, bubonic plague killed well over one-third of England’s people. Unlike several continental cities, England saw no mass scapegoating of foreigners for spreading pestilence. Instead, the economic <strong>impact of the Black Death</strong> created an acute shortage of workers across workshops, ports, and estates. Landlords and town masters welcomed Irish farmhands, Scottish labourers, Dutch cobblers, and Flemish weavers to fill empty benches.',
          '<span class="para-ref">[2.2]</span> Yet everyday relations with the <strong>existing population</strong> turned bitter whenever native craft guilds feared royal privileges gave foreigners unfair advantages. London’s weavers’ guild resented Flemish masters running separate workshops. During the <strong>Peasants’ Revolt</strong> of June 1381, Londoners seized the chaos to hunt down forty to sixty Flemings near St Martin Vintry—reportedly testing whether suspects said ‘bread and cheese’ with a Flemish accent.',
        ],
      },
      {
        stage: 3,
        date: 'c1350–1500',
        title: 'Legal Status of ‘Alien’, Denization & the 1440 Subsidy',
        tag: '⚖️ LEGAL STATUS OF ‘ALIEN’',
        actor: 'Crown Clerks, Resident Aliens & Denizens',
        trigger: '1440 Alien Subsidy Tax Rolls, recording over 64,000 foreign-born residents across England.',
        desc: 'legal status of ‘alien’ • denization • 1440 Alien Subsidy • Steelyard attacks',
        connective:
          'Defined clear legal boundaries between foreign-born ‘aliens’ and natural-born subjects while recording everyday working lives.',
        question: 'How did the legal status of ‘alien’ affect migrants in late medieval England?',
        level_4:
          'Foreign-born residents held the legal status of ‘alien’, limiting land inheritance and guild rights and taxing them via the 1440 Alien Subsidy, unless wealthy individuals bought royal Letters of Denization to gain English subjects’ rights.',
        image: '/images/migrants_britain/l03_b3_steelyard_passage_ec4.jpg',
        image_alt:
          'City of London street sign for Steelyard Passage EC4 along the Thames Path marking the site of the medieval German Hanseatic compound',
        caption:
          'Steelyard Passage (EC4) beside the Thames in the City of London, marking the fortified site where Hanseatic ‘alien’ merchants defended their warehouses against London apprentices in 1493 (Public Domain).',
        vss_stat: '1440 Alien Subsidy Records ~1% Foreign-Born (~16,000+)',
        vss_html:
          'Under the <strong>legal status of ‘alien’</strong>, foreign-born workers paid special poll taxes from 1440 unless granted costly royal Letters of Denization, while Steelyard and Lombard merchants faced periodic London riots.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> By the late fourteenth century, English law drew a sharp boundary around the <strong>legal status of ‘alien’</strong>, meaning anyone born outside the English king’s allegiance. Aliens could not inherit English freehold land, hold public office, or open retail shops in many towns without guild permission. Wealthy merchants or skilled artisans could pay the Crown for <strong>Letters of Denization</strong>, turning them into lifelong ‘denizens’ with English property rights.',
          '<span class="para-ref">[3.2]</span> To fund the Hundred Years’ War in 1440, Parliament introduced the <strong>Alien Subsidy</strong>, a special poll tax on foreign-born householders and servants. Surviving tax rolls list over 16,000 named migrants—roughly one per cent of England’s population—including Irish, Scottish, French, Dutch, and even small numbers of Iberian and North African servants. Resentment still flared in London during anti-Italian riots in 1456–57 and an apprentice attack on the German Steelyard in 1493.',
        ],
      },
      {
        stage: 4,
        date: 'c1370–1500',
        title: 'Everyday Integration Recorded in the Alien Rolls',
        tag: '🏘️ NEIGHBOURS, WORK & MARRIAGE',
        actor: 'Dutch Beer-Brewers, Female Spinners & Rural Workers',
        trigger: 'Parish Guilds & Mixed Marriages, embedding thousands of working migrants peacefully across shires.',
        desc: 'ordinary craftworkers • women migrants • rural counties • integration',
        connective:
          'Proves most medieval migrants lived quietly alongside English neighbours rather than only in besieged London compounds.',
        question: 'What do the 1440 tax rolls reveal about everyday migrant life across England?',
        level_4:
          'Beyond London riots, the 1440 Alien Subsidy rolls show thousands of ordinary male and female migrants—such as Dutch beer-brewers, Flemish cordwainers, French farmhands, and Scottish spinners—working peacefully across every English county.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Primary Archive Lens',
          title: 'Inside the 1440–87 Alien Subsidy & Denization Records',
          default_index: 0,
          caption:
            'Inspect three evidence strands revealing how status, occupation, and geography shaped medieval migrant experiences.',
          items: [
            {
              tab_label: '1. Legal Tiers',
              title: 'Alien vs Denizen vs Chartered Hanse',
              dates: 'c1376–1500 Crown Law',
              badge: 'Legal Status',
              color: '#1d4ed8',
              bg_color: 'rgba(29,78,216,0.18)',
              metrics: [
                { label: 'Alien Born', value: 'Paid 16d Householder / 6d Servant Alien Subsidy' },
                { label: 'Royal Denizen', value: 'Bought Patent to Own Land & Sue in Royal Courts' },
                { label: 'Hanse Exempt', value: 'Protected by Treaty Inside Walled Steelyard' },
              ],
              takeaway:
                'Relations with authorities depended heavily on royal finances and whether a migrant could afford denization.',
            },
            {
              tab_label: '2. Working Lives',
              title: 'Brewers, Shoemakers, Tailors & Servants',
              dates: '64,000+ Entries Across 1440–87',
              badge: 'Everyday Economy',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.18)',
              metrics: [
                { label: 'Urban Crafts', value: 'Southwark Beer-Brewers, Tailors, Hatters & Goldsmiths' },
                { label: 'Women Workers', value: 'Widows Running Breweries, Spinners & Domestic Servants' },
                { label: 'Rural Spread', value: 'Recorded in Every Single English County' },
              ],
              takeaway:
                'Most medieval migrants were skilled artisans and farm servants living peacefully among English parishioners.',
            },
          ],
        },
        vss_img: '/images/migrants_britain/l03_banner_durham_cathedral_nave.jpg',
        vss_stat: 'Every English County Hosted Working Migrants in 1440',
        vss_html:
          'Tax records balance urban riots with peaceful integration: Dutch women brewers in Southwark, French farmhands in Sussex, and Scottish workers in Northumberland lived quietly beside English neighbours.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Headlines of urban riots can hide how peacefully most newcomers lived outside moments of crisis. Tax collectors compiling the 1440 rolls found foreign-born residents in every single English county, not merely inside ports. Scottish shepherds and spinners worked across northern shires, Irish labourers harvested crops in the Midlands, and French farmworkers settled across Kent, Sussex, and Hampshire.',
          '<span class="para-ref">[4.2]</span> Across Southwark and Westminster—just outside the control of City of London guilds—Low Countries families ran hopped-beer breweries, leather-working shops, hat-making stalls, and spectacle-grinding benches. Women featured prominently as independent brewsters, silkwomen, and household servants. Most attended the same parish churches, joined religious fraternities, and married English spouses within a generation.',
        ],
      },
      {
        stage: 5,
        date: 'c800–c1500',
        title: 'Impact on Culture, Language, Trade & Stone',
        tag: '🏛️ CULTURE, TRADE & BUILT ENVIRONMENT',
        actor: 'Viking Settlers, Norman Masons & Continental Artisans',
        trigger: 'Seven Centuries of Settlement, embedding migrant words, laws, markets, and stone monuments.',
        desc: 'impact of migrants • culture • trade • built environment',
        connective:
          'Left medieval England speaking a hybrid language, trading finished cloth across Europe, and skyline-crowned with castles and cathedrals.',
        question: 'How did migrants reshape England’s culture, trade, and built environment by 1500?',
        level_4:
          'Between c800 and c1500, migrants transformed England’s language with Old Norse and French words, established jury and common-law traditions, shifted trade to finished cloth and Lombard banking, and reshaped the built environment with castles, cathedrals, and brick.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Synoptic Impact Audit',
          title: 'Medieval Migrant Impact Across Four Specification Themes (c800–c1500)',
          default_index: 0,
          caption:
            'Use these four evidence pillars for Paper 1 12-mark and 16-mark (+4 SPaG) questions on medieval impact.',
          items: [
            {
              tab_label: '1. Language & Law',
              title: 'Danelaw Norse, Norman French & Common Law',
              dates: 'c878–1500 Cultural Blend',
              badge: 'Culture & Governance',
              color: '#92400e',
              bg_color: 'rgba(146,64,14,0.18)',
              metrics: [
                { label: 'Old Norse Words', value: 'Sky, Egg, Window, Husband, Law, Knife, They/Them' },
                { label: 'French Words', value: 'Crown, Parliament, Justice, Castle, Beef, Pork' },
                { label: 'Legal Legacy', value: 'Danelaw Twelve-Man Inquests & Feudal Land Law' },
              ],
              takeaway:
                'Middle English emerged as a rich three-way fusion of Anglo-Saxon, Scandinavian Norse, and Norman French.',
            },
            {
              tab_label: '2. Trade & Built Fabric',
              title: 'Cloth Boom, Lombard Banking & Romanesque Stone',
              dates: 'c1070–1500 Landscape',
              badge: 'Trade & Built Environment',
              color: '#0f766e',
              bg_color: 'rgba(15,118,110,0.18)',
              metrics: [
                { label: 'Trade Shift', value: 'Flemish Weavers & Hanse Ships Drive Cloth Exports' },
                { label: 'Stone Landmarks', value: '500 Castles, Durham/Lincoln Cathedrals & Abbeys' },
                { label: 'Urban Craft', value: 'Flemish Red Brick, Lincoln Stone Houses & Hopped Beer' },
              ],
              takeaway:
                'Every skyline of castle keeps, cathedral towers, and east-coast brick halls bore the imprint of medieval migration.',
            },
          ],
        },
        vss_img: '/images/migrants_britain/atlas/mb_atlas_era_1_2_medieval_early_modern.svg',
        vss_stat: 'Norse/French Middle English + 500 Castles & Cloth Boom',
        vss_html:
          'The lasting <strong>impact of migrants</strong> reshaped the <strong>Danelaw</strong>, English <strong>culture</strong> and language, finished-cloth <strong>trade</strong>, and the <strong>built environment</strong> of stone castles, cathedrals, and brick.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Stepping back across seven hundred years reveals the immense <strong>impact of migrants</strong> on medieval England. In the <strong>Danelaw</strong>, Scandinavian newcomers gave English everyday words—`sky`, `egg`, `window`, `law`, `husband`, and `they`—alongside days of local twelve-man inquest juries. After 1066, Norman <strong>culture</strong> added ten thousand French words of government, law, and dining (`parliament`, `justice`, `castle`, `beef`), forging the Middle English of Geoffrey Chaucer.',
          '<span class="para-ref">[5.2]</span> Equally visible was transformation across <strong>trade</strong> and the <strong>built environment</strong>. Flemish weavers, Lombard bankers, and Hanseatic ships turned England into Europe’s premier cloth exporter and anchored London’s financial district. Meanwhile, Norman keeps like the White Tower, soaring Romanesque cathedrals at Durham and Lincoln, Cistercian abbeys, Lincoln’s stone Jew’s House, and Flemish red-brick guildhalls permanently remade the English landscape.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Reference Map — Medieval Settlement Zones & Urban Centres',
        type: 'visual',
        image: '/images/migrants_britain/atlas/mb_atlas_era_1_2_medieval_early_modern.svg',
        image_alt:
          'Cartographic reference map highlighting the Danelaw, York, Lincoln, Norwich, London Steelyard, Sandwich, and Rouen routes',
        caption:
          'Reference Map: The Danelaw, York, Lincoln, Norwich, and London’s Steelyard (The History Revision Hub / Natural Earth Public Domain).',
        provenance:
          'Cartographic Reference Map showing medieval Scandinavian Danelaw boundaries alongside urban Jewish, Flemish, Lombard, and Hanseatic hubs.',
        question_badge: 'Synoptic Pattern',
        question:
          'How does Source A illustrate the contrast between regional rural impact and targeted urban impact in medieval England?',
        model_answer:
          'Source A shows that Viking settlement reshaped an entire multi-county rural region across the eastern Danelaw, whereas post-1070 Jewish, Lombard, Flemish, and Hanseatic migrants clustered inside walled county towns and ports.',
        context:
          'Even within towns, royal charters often concentrated foreign merchants along specific streets such as Lombard Street or Thames-side wharves.',
        discussion_prompt:
          'Why did visible clustering in town centres make urban migrants both economically influential and vulnerable during riots?',
      },
      {
        letter: 'B',
        title: 'Source B: Chronicler Thomas Walsingham on the 1381 Massacre of Flemings',
        type: 'text',
        quote:
          'They dragged thirty-five Flemings out of the church of St Martin in the Vintry and beheaded them together in the street... Whoever could not pronounce ‘bread and cheese’ with a pure English sound, but spoke it like ‘brot and cawse’, lost his head on the spot.',
        provenance:
          'St Albans monk Thomas Walsingham, Historia Anglicana (c1390s), describing events in London on 14 June 1381 during the Peasants’ Revolt.',
        question_badge: 'Source Provenance',
        question:
          'What does Source B reveal about the causes and nature of anti-migrant violence in London in June 1381?',
        model_answer:
          'Source B shows that targeted xenophobic violence erupted in London during wider political disorder, driven mainly by native weavers’ resentment of royal-protected Flemish textile rivals rather than countrywide hatred.',
        context:
          'Notably, rebel peasants in Essex and Kent targeted royal tax collectors and landlords, whereas London craft workers specifically hunted rival Flemish weavers.',
        discussion_prompt:
          'Why did Flemish weavers in Norwich and York escape the mass killings seen in London in June 1381?',
      },
      {
        letter: 'C',
        title: 'Source C: Painted Westminster Retable Panel (c1270s)',
        type: 'visual',
        image: '/images/migrants_britain/l03_src_c_westminster_chapter_tiles.jpg',
        image_alt:
          'Thirteenth-century painted medieval panel from Westminster Abbey showing the Lamb of God, angels, and Christ holding a book within jewel-like geometric medallions',
        caption:
          'Thirteenth-century painted ecclesiastical artwork at Westminster Abbey reflecting French and Italian artistic mastery brought to the English royal court (Public Domain).',
        provenance:
          'Medieval devotional artwork at Westminster Abbey (thirteenth century), produced in an international court workshop blending French Gothic painting with Italian decorative techniques.',
        question_badge: 'Cultural Impact',
        question:
          'How does Source C support the view that medieval migration enriched England’s culture and built environment?',
        model_answer:
          'Source C demonstrates how continental painters, stone-carvers, and Italian mosaicists working for English monarchs raised sacred art and architecture at Westminster and great cathedrals to the highest European standards.',
        context:
          'Henry III’s rebuilding of Westminster Abbey combined French Gothic vaulting from Reims with Roman Cosmati stonework.',
        discussion_prompt:
          'Would ordinary townsfolk visiting cathedrals and shrines have experienced migrant craftsmanship even if they never read Latin?',
      },
      {
        letter: 'D',
        title: 'Source D: Petition of Widow Katherine Duchewoman for Fair Treatment (c1440s)',
        type: 'text',
        quote:
          'Humbly shows your poor suppliant Katherine, widow of Godfrey Van der Mere, beer-brewer of Southwark, born in Holland, who has dwelt peaceably in this realm thirty-two years paying lot and scot with her neighbours, that collectors now distrain her brewing copper as an alien, though her children are born English subjects.',
        provenance:
          'Adapted from fifteenth-century Chancery and Alien Subsidy petitions submitted by Low Countries female brewers in Southwark (The National Archives, E 179 / C 1).',
        question_badge: 'Migrant Perspective',
        question:
          'What can a historian learn from Source D about how long-settled female migrants navigated the legal status of ‘alien’?',
        model_answer:
          'Source D reveals that migrant women like Dutch brewsters ran independent businesses for decades, raised English-born children, paid local parish rates, and actively petitioned royal courts when Alien Subsidy collectors seized their tools.',
        context:
          'Hundreds of fifteenth-century petitions preserved in The National Archives record aliens appealing directly to the Lord Chancellor for fairness.',
        discussion_prompt:
          'Why did having English-born children create painful legal anomalies for ‘alien’-born parents in the 1440s?',
      },
      {
        letter: 'E',
        title: 'Source E: King Edward I’s Writ to Sheriffs Ordering the Expulsion of Jews (18 July 1290)',
        type: 'text',
        quote:
          'Because we have fixed a certain term for all the Jews of our realm universally to depart out of our kingdom before the Feast of All Saints [1 November] next coming... we command you by public proclamation that no man within your shire do them injury, harm, or robbery in their bodies or permitted goods before that day, on pain of forfeiture.',
        provenance:
          'Royal writ issued by King Edward I to English county sheriffs on 18 July 1290 enforcing the Edict of Expulsion (Close Rolls, The National Archives, C 54/107).',
        question_badge: 'Cross-Referencing',
        question:
          'Why must historians cross-reference Edward I’s safe-conduct order in Source E against chronicle accounts of the 1290 departure?',
        model_answer:
          'Although Source E promised royal protection until 1 November, chroniclers record that the Crown seized Jewish homes and unpaid bonds while English ship-captains robbed and drowned fleeing Jewish passengers off Queenborough on the Thames.',
        context:
          'One shipmaster was hanged for leaving Jewish families to drown on a tidal sandbank, yet the Crown kept properties worth thousands of pounds.',
        discussion_prompt:
          'What was the decisive factor behind 1290: religious anti-Semitism among subjects or Edward I’s own financial calculation?',
      },
    ],
    vocab: [
      {
        term: 'Blood libel',
        definition:
          'False, anti-Semitic medieval accusation claiming Jewish communities kidnapped and murdered Christian children for religious rituals, first recorded at Norwich in 1144.',
      },
      {
        term: 'Statute of Jewry (1275)',
        definition:
          'Law passed by King Edward I banning Jews from lending money at interest and compelling them to wear yellow felt badges.',
      },
      {
        term: 'Edict of Expulsion (1290)',
        definition:
          'Royal decree signed by King Edward I on 18 July 1290 banishing England’s entire Jewish population of around 3,000 people.',
      },
      {
        term: 'Black Death',
        definition:
          'Devastating 1348–50 bubonic plague pandemic that killed over a third of England’s population, creating acute demand for migrant labour.',
      },
      {
        term: 'Peasants’ Revolt (1381)',
        definition:
          'Major uprising in June 1381 during which jealous London craft workers murdered around forty to sixty Flemish weavers in the capital.',
      },
      {
        term: 'Alien',
        definition:
          'Medieval legal status for anyone born outside the English king’s allegiance, restricting land inheritance and guild rights and subject to special taxes.',
      },
      {
        term: 'Letters of Denization',
        definition:
          'Paid royal patent granting a named foreign-born resident lifelong rights to own English land and sue in English courts like a native subject.',
      },
      {
        term: 'Alien Subsidy (1440)',
        definition:
          'Parliamentary poll tax levied from 1440 on foreign-born householders and servants, generating detailed nationwide records of over 16,000 migrants.',
      },
    ],
    vocab_cloze_text:
      'Fuelled by false [Blood libel] rumours and heavy taxes, royal policy turned harsh under the [Statute of Jewry (1275)] before Edward I issued the [Edict of Expulsion (1290)]. Later, labour shortages after the [Black Death] drew continental workers, though guild jealousy erupted in London during the [Peasants’ Revolt (1381)]. Foreign-born newcomers held the legal status of [Alien] and paid the [Alien Subsidy (1440)] unless they purchased royal [Letters of Denization].',
    do_now: [
      {
        q: 'Why did medieval Catholic Church law create a need for Jewish financiers after 1070?',
        a: 'Church law forbade Christians from lending money at interest (usury).',
      },
      {
        q: 'Name one prominent medieval Jewish financier in twelfth- or thirteenth-century England.',
        a: 'Aaron of Lincoln or Licoricia of Winchester.',
      },
      {
        q: 'Which Flemish master weaver received King Edward III’s letter of royal protection in 1331?',
        a: 'John Kempe.',
      },
      {
        q: 'What was the name of the walled Thames-side compound where German Hanseatic merchants lived and traded in London?',
        a: 'The Steelyard (Stahlhof).',
      },
      {
        q: 'Which group of northern Italian merchant-bankers gave their name to a famous banking street in the City of London?',
        a: 'Lombard bankers (such as the Riccardi, Bardi, and Frescobaldi families).',
      },
    ],
    quiz: [
      {
        stage: 1,
        q: 'In which English city was the first false medieval ‘blood libel’ accusation recorded in 1144?',
        options: ['Norwich', 'Bristol', 'Liverpool', 'Leicester'],
        a: 'Norwich',
        explanation: 'The death of William of Norwich in 1144 sparked Europe’s first recorded blood-libel accusation.',
      },
      {
        stage: 1,
        q: 'Where did around 150 Jewish men, women, and children perish in March 1190 when besieged by indebted nobles and a crusading mob?',
        options: ['Clifford’s Tower (York Castle)', 'The London Steelyard', 'Dover Castle', 'Canterbury Cathedral'],
        a: 'Clifford’s Tower (York Castle)',
        explanation: 'Seeking royal protection inside York Castle’s tower in March 1190, York’s Jewish community was fatally besieged.',
      },
      {
        stage: 1,
        q: 'What did King Edward I’s 1275 Statute of Jewry prohibit?',
        options: [
          'Charging interest on loans by Jewish moneylenders',
          'Exporting raw English wool to Flanders',
          'Building stone cathedrals in northern England',
          'Employing Flemish weavers in Colchester',
        ],
        a: 'Charging interest on loans by Jewish moneylenders',
        explanation: 'Outlawing interest loans while guilds barred Jews from crafts trapped families in poverty.',
      },
      {
        stage: 1,
        q: 'Why was King Edward I financially willing to expel England’s Jewish population in July 1290?',
        options: [
          'Tallages had exhausted Jewish wealth, Lombards now lent to the Crown, and Parliament offered £116,000 in taxes',
          'Hanseatic ships threatened to blockade London unless he signed the decree',
          'The Black Death had already emptied every English city',
          'France offered to hand back Normandy in return',
        ],
        a: 'Tallages had exhausted Jewish wealth, Lombards now lent to the Crown, and Parliament offered £116,000 in taxes',
        explanation: 'With Italian bankers replacing exhausted Jewish lenders, Edward traded expulsion for Parliament’s largest medieval tax grant.',
      },
      {
        stage: 2,
        q: 'How did the Black Death of 1348–50 affect economic opportunities for migrants in England?',
        options: [
          'Severe population loss created high demand for foreign craftworkers and farm labourers',
          'Parliament banned all overseas trade for a century',
          'Wages collapsed to zero across every town',
          'All Flemish weavers returned immediately to Bruges',
        ],
        a: 'Severe population loss created high demand for foreign craftworkers and farm labourers',
        explanation: 'Losing over a third of the workforce forced landlords and master artisans to welcome migrant labour.',
      },
      {
        stage: 2,
        q: 'Why were forty to sixty Flemish residents murdered in London during the June 1381 Peasants’ Revolt?',
        options: [
          'Jealous London textile workers resented Flemish weavers’ royal protections and rival workshops',
          'King Richard II ordered his army to expel all clothworkers',
          'They refused to pay the 1440 Alien Subsidy',
          'They had invaded Kent alongside a Danish fleet',
        ],
        a: 'Jealous London textile workers resented Flemish weavers’ royal protections and rival workshops',
        explanation: 'Economic guild rivalry in London—not nationwide hatred—drove the 1381 killings at St Martin Vintry.',
      },
      {
        stage: 2,
        q: 'According to chroniclers, what shibboleth phrase were suspected Flemings forced to pronounce in London in 1381?',
        options: ['Bread and cheese', 'God save the King', 'Wool and silver', 'Fish and salt'],
        a: 'Bread and cheese',
        explanation: 'Attackers killed suspects whose Flemish accent sounded like ‘brot and cawse’.',
      },
      {
        stage: 2,
        q: 'How did England differ from several continental regions during the 1348–50 Black Death?',
        options: [
          'England saw no mass pogroms scapegoating foreigners for poisoning wells',
          'England suffered zero deaths from bubonic plague',
          'England expelled all Italian and German merchants in 1349',
          'England closed every port on the east coast until 1400',
        ],
        a: 'England saw no mass pogroms scapegoating foreigners for poisoning wells',
        explanation: 'Jews had already been expelled in 1290, and English authorities did not blame foreign merchants for the plague.',
      },
      {
        stage: 3,
        q: 'In late-medieval English law, who was classed as an ‘alien’?',
        options: [
          'Anyone born outside the territories and allegiance of the English monarch',
          'Anyone moving from Yorkshire to London',
          'Every peasant bound to a feudal manor',
          'Only non-Christian merchants',
        ],
        a: 'Anyone born outside the territories and allegiance of the English monarch',
        explanation: 'Birth outside royal allegiance defined legal ‘alien’ status.',
      },
      {
        stage: 3,
        q: 'What legal restriction applied to foreign-born ‘aliens’ who had not obtained denization?',
        options: [
          'They could not inherit or pass on English freehold land',
          'They were forbidden to attend Christian churches',
          'They were banned from living in Southwark or Westminster',
          'They had to wear iron chains at market',
        ],
        a: 'They could not inherit or pass on English freehold land',
        explanation: 'Aliens could rent workshops and own movable goods, but could not own or bequeath freehold land.',
      },
      {
        stage: 3,
        q: 'What did purchasing royal Letters of Denization grant to a wealthy migrant?',
        options: [
          'Lifelong rights to buy and inherit English land and sue in royal courts as a ‘denizen’',
          'Complete exemption from all customs duties forever',
          'A hereditary earldom on the Welsh border',
          'Command of a royal castle garrison',
        ],
        a: 'Lifelong rights to buy and inherit English land and sue in royal courts as a ‘denizen’',
        explanation: 'Denization cost roughly £5 to £50+, placing it mainly within reach of prosperous merchants and master artisans.',
      },
      {
        stage: 3,
        q: 'Why did Parliament introduce the Alien Subsidy in 1440?',
        options: [
          'To raise war revenue during the Hundred Years’ War by taxing foreign-born residents',
          'To pay compensation to victims of the 1381 revolt',
          'To fund Viking ship museums in York',
          'To finance the East India Company',
        ],
        a: 'To raise war revenue during the Hundred Years’ War by taxing foreign-born residents',
        explanation: 'Householders paid 16 pence a year and non-householders 6 pence, creating rich historical tax rolls.',
      },
      {
        stage: 4,
        q: 'Roughly what share of fifteenth-century England’s population appears in the 1440 Alien Subsidy rolls?',
        options: ['Around 1 per cent (over 16,000 named adults)', 'Around 25 per cent', 'Over 50 per cent', 'Under 50 people'],
        a: 'Around 1 per cent (over 16,000 named adults)',
        explanation: 'Historians studying England’s Immigrants 1330–1550 found migrants living across every county.',
      },
      {
        stage: 4,
        q: 'Why did many Low Countries brewers, shoemakers, and hatters choose to live in Southwark or Westminster?',
        options: [
          'Those suburbs lay outside the strict monopoly rules of City of London craft guilds',
          'Rent was legally banned north of the River Thames',
          'Only Southwark possessed clean river water',
          'The Hanseatic Steelyard stood inside Westminster Abbey',
        ],
        a: 'Those suburbs lay outside the strict monopoly rules of City of London craft guilds',
        explanation: 'Living just outside City guild jurisdiction let migrant masters and women brewsters run independent workshops.',
      },
      {
        stage: 4,
        q: 'Which two neighbouring groups formed the largest numbers of rural and northern migrants in the 1440 tax rolls?',
        options: ['Scottish and Irish migrants', 'Russian and Polish migrants', 'Spanish and Portuguese migrants', 'Greek and Turkish migrants'],
        a: 'Scottish and Irish migrants',
        explanation: 'Scots across northern shires and Irish workers in western and Midlands counties formed major working groups.',
      },
      {
        stage: 4,
        q: 'Which London merchant compound was attacked by angry London apprentices in 1493 over trade privileges?',
        options: ['The German Hanseatic Steelyard', 'Jew’s Court in Lincoln', 'Strangers’ Hall in Norwich', 'Canning Dock in Liverpool'],
        a: 'The German Hanseatic Steelyard',
        explanation: 'Resentment of low Hanseatic tariffs under the 1474 Treaty of Utrecht sparked the 1493 Steelyard riot.',
      },
      {
        stage: 5,
        q: 'Which everyday English words entered the language from Old Norse spoken in the Viking Danelaw?',
        options: [
          'Sky, egg, window, husband, law, knife, and they/them',
          'Parliament, justice, crown, castle, beef, and pork',
          'Bungalow, shampoo, pyjamas, and curry',
          'Cafeteria, spaghetti, and opera',
        ],
        a: 'Sky, egg, window, husband, law, knife, and they/them',
        explanation: 'Core everyday nouns, verbs, and pronouns entered English directly from Old Norse settlement.',
      },
      {
        stage: 5,
        q: 'Why did English gain words like `beef`, `pork`, and `mutton` for cooked meat alongside Anglo-Saxon `cow`, `pig`, and `sheep`?',
        options: [
          'French-speaking Norman lords ate the meat at castle tables while English-speaking peasants tended the animals',
          'Flemish weavers invented new names for sheep breeds in 1331',
          'Lombard bankers wrote menus exclusively in Italian',
          'King Cnut ordered townsfolk to speak French in 1016',
        ],
        a: 'French-speaking Norman lords ate the meat at castle tables while English-speaking peasants tended the animals',
        explanation: 'Social hierarchy embedded French dining, legal, and political terms above Anglo-Saxon farming vocabulary.',
      },
      {
        stage: 5,
        q: 'Which monumental architectural style did Norman bishops and builders introduce at Durham Cathedral and the White Tower?',
        options: ['Romanesque (Norman round-arched stonework)', 'Tudor half-timbered gables', 'Victorian iron-and-glass', 'Brutalist concrete towers'],
        a: 'Romanesque (Norman round-arched stonework)',
        explanation: 'Thick stone walls, massive cylindrical piers, and round-headed arches transformed England’s skylines.',
      },
      {
        stage: 5,
        q: 'Which building material did fourteenth- and fifteenth-century Low Countries craftsmen reintroduce across eastern England?',
        options: ['Fired red brick', 'Reinforced steel', 'Corrugated iron', 'Portland cement'],
        a: 'Fired red brick',
        explanation: 'Flemish and Dutch brickmakers built guildhalls, town gates, and colleges across Hull, Beverley, East Anglia, and Kent.',
      },
    ],
    exam_practice: {
      q3: {
        question:
          'Explain one way in which the experience of Jewish migrants in the thirteenth century was different from the experience of Hanseatic merchants in the fifteenth century.',
        model:
          'One sharp difference was their legal security and long-term treatment by the Crown. Thirteenth-century Jewish communities were classed as direct royal property, taxed into poverty through tallages, barred from lending by the 1275 Statute of Jewry, and expelled completely by Edward I in 1290. By contrast, fifteenth-century German Hanseatic merchants enjoyed diplomatic protection from powerful Baltic trading cities, winning permanent ownership of the London Steelyard and preferential low tariffs under Edward IV’s 1474 Treaty of Utrecht.',
        tier_2m:
          'One difference was that Jewish migrants were heavily taxed and expelled from England in 1290, whereas Hanseatic merchants kept royal protection and low taxes at the Steelyard.',
      },
      q5: {
        question:
          '‘The most significant impact of migrants in medieval England (c800–c1500) was on trade and the economy.’ How far do you agree? Explain your answer.',
        stimulus: ['Flemish weavers and the cloth trade', 'the Danelaw and language'],
        tier_l1:
          'I agree that migrants had a big impact on trade because Flemish weavers helped England make rich woollen cloth and Lombard bankers lent money. However, Vikings and Normans also changed England’s language, laws, castles, and cathedrals just as much.',
        tier_l2:
          'Migrants transformed medieval trade and royal finance: Flemish weavers invited in the 1330s turned raw English wool into profitable finished cloth exports, while Rouen Jews, Italian Lombard bankers, and German Hanseatic Steelyard merchants linked London to European credit and Baltic goods. However, cultural and built-environment impacts were equally profound: Vikings reshaped eastern England’s village names and Old Norse vocabulary across the Danelaw, while Normans transferred 95% of landownership, introduced French legal terms, and built 500 castles and Romanesque cathedrals.',
        tier_l4:
          '<p>Migrants undoubtedly revolutionised medieval England’s trade, manufacturing, and royal finance, yet arguing that economic change was their *most* significant impact understates how fundamentally Viking and Norman migrations reshaped England’s language, government, landownership, and built environment across every shire.</p><p>In strong support of the statement, skilled European migrants converted England from a raw-material producer into a commercial and manufacturing powerhouse. Invited by Edward III in 1331 and 1337, Flemish master weavers like John Kempe trained English workers so finished cloth exports overtook raw fleeces. Simultaneously, Rouen Jewish financiers (c1070–1290), Italian Lombard banking houses on Lombard Street, and German Hanseatic merchants at the Thames Steelyard supplied vital royal credit, shipping, and hopped-beer and brickmaking crafts.</p><p>However, cultural and linguistic transformation reached every household in the kingdom, whether rich or poor. Across the northern and eastern Danelaw after 878, Scandinavian settlers planted over 1,500 `-by` and `-thorpe` communities, contributed twelve-man inquest customs, and embedded core Old Norse words (`sky`, `law`, `husband`, `they`). After 1066, Norman rule added ten thousand French words of law, parliament, and aristocracy, forging Middle English.</p><p>Furthermore, political and architectural impacts permanently remade English power and skylines. Norman conquest transferred 95 per cent of land recorded in Domesday Book (1086) to ~190 feudal tenants-in-chief while raising 500 castles—including the White Tower—alongside soaring Romanesque cathedrals at Durham and Lincoln and Cistercian wool abbeys. Overall, while continental merchants and weavers transformed urban trade from the 1300s, the combined cultural, legal, and built-environment legacy of Vikings and Normans reshaped the very identity and physical fabric of medieval England equally deeply.</p>',
      },
    },
    four_corners: {
      prompt: 'Which area of medieval English life was changed most profoundly by migration between c800 and c1500?',
      corners: [
        {
          label: 'Trade & Cloth Industry',
          summary: 'Flemish weavers, Lombard bankers, and Hanseatic merchants turned England into a cloth-exporting financial hub.',
        },
        {
          label: 'Language & Everyday Culture',
          summary: 'Old Norse across the Danelaw and Anglo-Norman French fused with Old English to create Middle English.',
        },
        {
          label: 'Government & Landownership',
          summary: 'Norman feudalism, 95% land transfer, Domesday Book, and Danelaw jury customs reshaped power and law.',
        },
        {
          label: 'The Built Environment',
          summary: 'Five hundred castles, Romanesque stone cathedrals, Cistercian abbeys, and Flemish brick remade skylines.',
        },
      ],
    },
    standoff: {
      prompt: 'Historiographical Evaluation: Was medieval England predominantly welcoming or hostile toward migrants?',
      leftSide: {
        title: 'Historians Highlighting Practical Integration',
        points: [
          'Tax rolls from 1440 show over 16,000 migrants living across every county, joining parish life, and filling post-Black Death jobs.',
          'Royal charters protected Flemish weavers, Lombard bankers, and Hanseatic merchants for generations.',
        ],
      },
      rightSide: {
        title: 'Historians Highlighting Conditional Vulnerability',
        points: [
          'State protection vanished when royal finances shifted, culminating in the 1190 York massacre and 1290 Edict of Expulsion.',
          'Legal ‘alien’ restrictions, special poll taxes, and guild violence in 1381, 1456, and 1493 kept foreigners precarious.',
        ],
      },
    },
  },

  {
    id: 'lesson_1_4',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: 'Case Study: Viking Jorvik',
    title: 'KT 1.3 Case Study: The City of York Under the Vikings (Jorvik), c866–1066',
    enquiry: 'How did Viking migration transform York from an Anglian church centre into cosmopolitan Jorvik?',
    datesBadge: 'c866–1066',
    topicLabel: 'Era 1 (c800–c1500): Case Study — City of York Under the Vikings',
    specification_anchor:
      '1.3 Case study: The City of York under the Vikings — causes of migration, settlement, economic growth, culture, religion, and reintegration.',
    learning_objective:
      'Analyse the causes of the 866 Viking capture of York and evaluate how Scandinavian settlement transformed Jorvik’s workshops, international trade, built environment, and Anglo-Scandinavian culture.',
    banner_image: '/images/migrants_britain/l04_banner_york_city_walls_monk_bar.jpg',
    banner_caption:
      'Fortified stone city walls of York near Monk Bar built atop earlier Roman and Viking earthwork ramparts enclosing historic Jorvik (CC BY 3.0).',
    bridges: ['866 Capture', 'Ouse & Foss Hub', 'Coppergate Craft', 'Silk & Cowries', 'Anglo-Danish Blend'],
    stages: [
      {
        stage: 1,
        date: '1 Nov 866',
        title: 'Capture of Eoforwic & Strategic River Crossroads',
        tag: '⚔️ 866 CAPTURE OF YORK',
        actor: 'Ivar the Boneless, Halfdan & Northumbrian Rivals',
        trigger: 'Northumbrian Civil War, letting the Great Heathen Army seize Eoforwic on 1 November 866.',
        desc: 'City of York under the Vikings • Eoforwic • Ouse and Foss • 866 capture',
        connective:
          'Gave Scandinavian leaders a walled Roman fortress linking fertile Yorkshire vales directly to the North Sea.',
        question: 'Why did the Great Heathen Army target Eoforwic in November 866?',
        level_4:
          'Divided by a Northumbrian civil war on All Saints’ Day 866, Anglian Eoforwic offered Viking leaders crumbling Roman stone walls, rich Vale of York farmland, and tidal rivers (Ouse and Foss) sailing straight to the North Sea.',
        image: '/images/migrants_britain/l04_b1_york_coppergate_helmet.jpg',
        image_alt:
          'Eighth-century iron and brass Anglian Coppergate Helmet found in York with decorated nasal guard, Latin Christian inscription, and hinged cheek-pieces',
        caption:
          'The eighth-century Anglian Coppergate Helmet excavated in York, testifying to the wealthy royal and church capital of Eoforwic before the 866 Viking capture (York Museums Trust, CC BY-SA 4.0).',
        vss_stat: '1 November 866: Eoforwic Renamed Jorvik',
        vss_html:
          'Examining the <strong>City of York under the Vikings</strong> starts on 1 November 866: exploiting Northumbrian civil war, Halfdan and Ivar seized Anglian Eoforwic at the Ouse–Foss river junction and renamed it <strong>Jorvik</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before 866, Anglian York—known as <strong>Eoforwic</strong>—stood as northern England’s chief cathedral city, famed for its library and river wharves. Studying the <strong>City of York under the Vikings</strong> explains why Scandinavian commanders made this walled Roman site their capital. Where the Rivers <strong>Ouse and Foss</strong> met, shallow-draught longships could sail down the Humber straight into the North Sea, while Roman roads radiated across the fertile Vale of York.',
          '<span class="para-ref">[1.2]</span> Timing favoured the invaders. Northumbria was split by a bitter civil war between rival English kings Osberht and Aella. Striking on All Saints’ Day, 1 November 866, when townsfolk filled the churches, <strong>Ivar the Boneless</strong> and <strong>Halfdan</strong> captured Eoforwic with ease, defeated both English claimants the following March, and renamed their booming stronghold <strong>Jorvik</strong>.',
        ],
      },
      {
        stage: 2,
        date: 'c876–930',
        title: 'Population Surge & Coppergate’s Planned Street Grid',
        tag: '🔨 COPPERGATE WORKSHOPS',
        actor: 'Scandinavian Cup-Turners, Smiths & Leatherworkers',
        trigger: 'c900 Urban Replanning, laying out narrow fenced tenement plots for specialist artisans.',
        desc: 'Jorvik • Coppergate • 10,000–15,000 people • `-gate` streets',
        connective:
          'Expanded Jorvik into England’s second largest city after London, packed with bustling timber workshops.',
        question: 'How did Scandinavian settlement reshape Coppergate and Jorvik’s town layout?',
        level_4:
          'Population surged to 10,000–15,000 as Viking rulers repaired ramparts and laid out regular fenced timber tenement plots along `-gate` streets like Coppergate, where turners, blacksmiths, comb-makers, and cobblers lived and worked.',
        image: '/images/migrants_britain/l04_b2_gokstad_longship_hull.jpg',
        image_alt:
          'Full clinker-built oak hull of the ninth-century Gokstad Viking ship preserved in Oslo showing shallow keel and overlapping planks suitable for river navigation',
        caption:
          'Preserved ninth-century clinker-built oak hull of the Gokstad ship: shallow keels enabled Scandinavian merchant vessels to navigate up the Humber and River Ouse right to Jorvik’s wharves (CC BY-SA 2.0).',
        vss_stat: '10,000–15,000 Residents (2nd Only to London)',
        vss_html:
          'Jorvik’s population surged to 10,000–15,000 as Old Norse `-gate` streets such as <strong>Coppergate</strong> (‘street of the wooden-cup makers’) were divided into narrow wattle-and-timber craft workshops.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Once Halfdan shared out surrounding Yorkshire ploughland in 876, rural surpluses fed rapid urban expansion. Jorvik swelled to between 10,000 and 15,000 inhabitants—making it England’s largest and wealthiest city outside London. Viking rulers heaped earth embankments over crumbling Roman walls, bridged the Ouse, and laid out a planned grid of streets ending in Old Norse `-gate`, from `gata`, meaning street.',
          '<span class="para-ref">[2.2]</span> Between 1976 and 1981, archaeologists digging waterlogged peat at <strong>Coppergate</strong>—‘street of the wooden-cup turners’—uncovered four narrow, wattle-fenced plots laid out around AD 900. Inside single-storey timber-and-thatch houses, families cooked over central hearths while running front-room workshops: iron-smiths forged knives and coin dies, cobblers stitched leather shoes, and carvers cut double-sided combs from red-deer antler.',
        ],
      },
      {
        stage: 3,
        date: 'c880–1000',
        title: 'Global Trade Links from Dublin to Samarkand',
        tag: '🌍 INTERNATIONAL TRADE HUB',
        actor: 'Scandinavian, Frisian & Rhineland Merchants',
        trigger: 'North Sea & Russian River Routes, linking Jorvik’s wharves to Europe and Central Asia.',
        desc: 'Baltic amber • Rhineland wine • Samarkand coin • Red Sea cowrie',
        connective:
          'Connected northern England to trade networks stretching from Ireland and Norway to Byzantium and the Silk Road.',
        question: 'What Coppergate finds prove Jorvik traded across Europe and Asia?',
        level_4:
          'Excavations at Coppergate uncovered Norwegian honestones, Rhineland wine jars, Baltic amber, a silk cap made from Asian silk, a Red Sea cowrie shell, and an Islamic silver coin minted in Samarkand.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Archaeological Evidence Deck',
          title: 'Five Excavated Finds from Coppergate Proving Jorvik’s Global Reach',
          default_index: 0,
          caption:
            'Click through the actual objects dug from waterlogged tenth-century Coppergate soil in York.',
          items: [
            {
              tab_label: '1. North Sea & Baltic',
              title: 'Norwegian Honestones & Raw Baltic Amber',
              dates: 'Scandinavia & Baltic Coast',
              badge: 'Bulk Craft Imports',
              color: '#0284c7',
              bg_color: 'rgba(2,132,199,0.18)',
              metrics: [
                { label: 'Norway Schist', value: 'Hundreds of Whetstones Sharpening York Blades' },
                { label: 'Shetland Soapstone', value: 'Carved Cooking Bowls Imported From the North' },
                { label: 'Baltic Amber', value: 'Turned on Coppergate Lathes Into Rings & Beads' },
              ],
              takeaway:
                'Jorvik artisans imported raw northern materials and exported finished jewellery, combs, and woollens.',
            },
            {
              tab_label: '2. Continental Europe',
              title: 'Rhineland Pottery, Wine & French Millstones',
              dates: 'Germany, Frisia & France',
              badge: 'Cross-Sea Commerce',
              color: '#059669',
              bg_color: 'rgba(5,150,105,0.18)',
              metrics: [
                { label: 'Rhineland Jars', value: 'Red-Painted Pingsdorf Ware & Basalt Lava Quernstones' },
                { label: 'Wine & Glass', value: 'Imported Rhenish Wine Barrels & Fine Drinking Vessels' },
                { label: 'York Exports', value: 'Yorkshire Wool, Hides, Grain & Whitby Jet' },
              ],
              takeaway:
                'Peaceful Frisian and German merchant cogs docked regularly alongside Scandinavian ships on the Ouse.',
            },
            {
              tab_label: '3. Silk Road & Red Sea',
              title: 'Silk Hood, Red Sea Cowrie & Samarkand Dirham',
              dates: 'Byzantium, Red Sea & Uzbekistan',
              badge: '3,000-Mile Reach',
              color: '#b45309',
              bg_color: 'rgba(180,83,9,0.18)',
              metrics: [
                { label: 'Coppergate Silk Cap', value: 'Stitched From Silk Woven in Byzantium or Central Asia' },
                { label: 'Samarkand Coin', value: 'Counterfeit/Genuine Silver Dirham From Uzbekistan (~AD 903)' },
                { label: 'Cowrie Shell', value: 'Panthera Tigris Shell Carried From the Red Sea / Gulf' },
              ],
              takeaway:
                'Russian river routes carried luxury eastern goods via Baltic markets all the way to tenth-century Yorkshire.',
            },
          ],
        },
        vss_img: '/images/migrants_britain/l04_src_a_yorkshire_museum_viking_72.jpg',
        vss_stat: 'Silk Cap, Red Sea Cowrie & Samarkand Silver Dirham',
        vss_html:
          'Waterlogged Coppergate finds prove global trade: Norwegian whetstones, Rhineland wine pottery, Baltic amber, an Asian silk cap, a Red Sea cowrie shell, and a silver coin from <strong>Samarkand</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Jorvik’s workshops did not merely serve local farmers; they plugged northern England into an astonishing international trade network. Down the Ouse sailed Yorkshire wool, hides, grain, and black <strong>Whitby jet</strong> jewellery. Returning ships unloaded grey schist whetstones from Norway, soapstone bowls from Shetland, red-painted Pingsdorf wine jars and lava grindstones from the German Rhineland, and raw <strong>Baltic amber</strong>.',
          '<span class="para-ref">[3.2]</span> Because Scandinavian trader-warriors also sailed Russian rivers down to Constantinople and Baghdad, eastern luxuries reached Coppergate’s muddy lanes. Archaeologists recovered a complete tenth-century woman’s head-dress stitched from imported <strong>Byzantine or Asian silk</strong>, a <strong>cowrie shell</strong> from the Red Sea worn as a fertility charm, and an Arabic-inscribed silver coin copying a dirham minted 3,500 miles away in <strong>Samarkand</strong>.',
        ],
      },
      {
        stage: 4,
        date: 'c883–954',
        title: 'Christian Conversion, Coinage & Hybrid Culture',
        tag: '✝️ ANGLO-SCANDINAVIAN CULTURE',
        actor: 'King Guthfrith, Archbishop Wulfstan & Parish Sculptors',
        trigger: 'Partnership with York’s Archbishops, blending Norse myth with Christian churches and royal mints.',
        desc: 'King Guthfrith • York Minster • St Peter’s pennies • hybrid crosses',
        connective:
          'Prevented religious war and forged a shared Anglo-Scandinavian identity across parishes and markets.',
        question: 'How did religion and coinage blend Norse and English culture in Jorvik?',
        level_4:
          'Rather than destroying the Church, Viking kings from Guthfrith onwards cooperated with the Archbishop of York, accepted Christian burial in York Minster, struck silver pennies combining St Peter’s name with Thor’s hammer, and carved Anglo-Scandinavian stone crosses.',
        image: '/images/migrants_britain/l04_b4_yorkshire_museum_viking_80.jpg',
        image_alt:
          'Museum display case in the Yorkshire Museum showing an excavated Coppergate oak casket inlaid with decorated bone plates alongside antler gaming pieces and a tenth-century York boat-shaped lead pendant',
        caption:
          'Excavated Anglo-Scandinavian artefacts from Coppergate (AD 866–1066) in the Yorkshire Museum: bone-inlaid oak casket, jet and antler board-game pieces, and a tenth-century boat-shaped lead pendant (CC BY-SA 4.0).',
        vss_stat: 'St Peter’s Silver Pennies + Thor’s Hammer & Hogback Stones',
        vss_html:
          'Viking rulers like Christian convert <strong>King Guthfrith</strong> worked alongside the Archbishop of York, minting silver pennies with both St Peter’s name and Thor’s hammer and inspiring hybrid stone crosses.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Instead of wiping out Christianity, Jorvik’s rulers wisely allied with the powerful <strong>Archbishop of York</strong>, whose backing helped keep native English townsfolk peaceful. Around 883 Scandinavian <strong>King Guthfrith</strong> converted to Christianity and was buried inside York Minster in 895. New parish churches such as St Olaf’s—named after a Norwegian saint-king—multiplied across Jorvik’s neighbourhoods.',
          '<span class="para-ref">[4.2]</span> Everyday faith and art blended both worlds seamlessly. Jorvik’s busy <strong>Coppergate mint</strong> struck silver pennies stamped with Latin prayers to St Peter alongside the Norse emblem of <strong>Thor’s hammer</strong> and a Viking raven. In Yorkshire churchyards, stone-carvers sculpted ‘hogback’ tombstones shaped like Norse longhouses and Christian crosses decorated with gripping Scandinavian beasts and legends from Norse mythology.',
        ],
      },
      {
        stage: 5,
        date: '954–1066',
        title: 'Eric Bloodaxe’s Fall & Jorvik’s Enduring Legacy',
        tag: '🏛️ 954 REINTEGRATION & EARLDOM',
        actor: 'Eric Bloodaxe, King Eadred & Anglo-Danish Citizens',
        trigger: '954 Expulsion of Eric Bloodaxe, uniting Yorkshire into one English kingdom while preserving local custom.',
        desc: 'Eric Bloodaxe 954 • 30,000 by c1000 • Anglo-Danish earls • `-gate` legacy',
        connective:
          'Left York a wealthy Anglo-Scandinavian powerhouse right down to 1066—until Norman castles and the 1069–70 Harrying struck.',
        question: 'What happened to Jorvik’s Viking identity after Eric Bloodaxe fell in 954?',
        level_4:
          'Even after York’s citizens expelled last Viking King Eric Bloodaxe in 954 to join united England, West Saxon kings let Anglo-Danish earls, Scandinavian law, Old Norse speech, and thriving North Sea trade flourish right down to 1066.',
        concept_widget: {
          type: 'profile_deck',
          eyebrow: 'Continuity After 954',
          title: 'Why Jorvik’s Scandinavian Character Endured After English Reintegration (954–1066)',
          default_index: 0,
          caption:
            'Trace how political change in 954 left York’s economy, laws, and street names deeply Anglo-Scandinavian.',
          items: [
            {
              tab_label: '1. Political Shift (954)',
              title: 'End of Separate Viking Kings, Autonomy Preserved',
              dates: '927 Athelstan • 954 Eric Bloodaxe Slain',
              badge: 'Peaceful Bargain',
              color: '#991b1b',
              bg_color: 'rgba(153,27,27,0.18)',
              metrics: [
                { label: '954 Choice', value: 'York Citizens Expelled Volatile Eric Bloodaxe' },
                { label: 'Royal Wisdom', value: 'Edgar & Later Kings Appointed Anglo-Danish Earls' },
                { label: 'Legal Respect', value: 'Twelve-Man Wapentake Juries & Danelaw Fines Kept' },
              ],
              takeaway:
                'Trading unstable Viking warlords for peaceful English kings protected Jorvik’s merchant wealth.',
            },
            {
              tab_label: '2. Lasting Urban Imprint',
              title: '30,000 Citizens, Danish Merchants & `-gate` Streets',
              dates: 'c1000–Present Day York',
              badge: 'Living Built Legacy',
              color: '#047857',
              bg_color: 'rgba(4,120,87,0.18)',
              metrics: [
                { label: 'c1000 Boom', value: 'Chronicler Praised Merchants ‘Chiefly of the Danish Race’' },
                { label: 'Coiners’ Names', value: 'Over 70% of Tenth-Century York Moneyers Carried Norse Names' },
                { label: 'Modern Map', value: 'Coppergate, Micklegate, Goodramgate & Fossgate Survive Today' },
              ],
              takeaway:
                'Every walk down Micklegate (‘great street’) or Goodramgate (‘Guthrum’s street’) still traces Viking Jorvik.',
            },
          ],
        },
        vss_img: '/images/migrants_britain/l04_banner_york_city_walls_monk_bar.jpg',
        vss_stat: '954 English Union + >70% Norse Moneyer Names',
        vss_html:
          'After expelling <strong>Eric Bloodaxe</strong> in 954, York thrived inside England under Anglo-Danish earls until 1066, leaving enduring Old Norse street names like Micklegate, Goodramgate, and Coppergate.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Political tug-of-war continued for decades after King Athelstan briefly took York in 927, as Norse kings from Dublin repeatedly reclaimed the city. Tired of warfare disrupting commerce, Jorvik’s own leading citizens drove out the last independent Viking ruler, <strong>Eric Bloodaxe</strong>, in 954 and accepted West Saxon King Eadred. Crucially, English kings respected Yorkshire’s Scandinavian laws and appointed Anglo-Danish earls like Siward.',
          '<span class="para-ref">[5.2]</span> Around AD 1000, a monk’s chronicle marvelled that York held thousands of adults and welcomed ships from every quarter, ‘chiefly of the Danish race’, while over seventy per cent of York’s royal coin-makers still bore Scandinavian names. Only William the Conqueror’s twin castles and brutal winter harrying of 1069–70 shattered Anglo-Danish power—yet Micklegate, Goodramgate, and Coppergate still carry Jorvik’s voice today.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Excavated Viking-Age Pottery & Domestic Finds in the Yorkshire Museum',
        type: 'visual',
        image: '/images/migrants_britain/l04_src_a_yorkshire_museum_viking_72.jpg',
        image_alt:
          'Display case in the Yorkshire Museum exhibiting Viking-age York ceramic vessels including imported German Pingsdorf red-painted pottery, turned wooden bowls, and leather shoes',
        caption:
          'Excavated Viking-Age domestic ceramics, Rhineland red-painted Pingsdorf ware, turned wooden bowls, and leatherwork from York in the Yorkshire Museum (CC BY-SA 4.0).',
        provenance:
          'Archaeological assemblage from tenth- and eleventh-century Jorvik (Coppergate and York excavations), Yorkshire Museum, York.',
        question_badge: 'Archaeological Utility',
        question:
          'Why was archaeology at Coppergate (Source A) so transformative for historians studying Viking York?',
        model_answer:
          'Before the 1976–81 Coppergate dig, written monastic chronicles mostly portrayed Vikings as violent raiders, whereas preserved wooden bowls, leather shoes, and imported Rhineland pottery in Source A proved Jorvik was a peaceful, industrious craft and trading city.',
        context:
          'Oxygen-free waterlogged peat at Coppergate preserved over 40,000 organic wood, leather, textile, and bone objects that normally rot away.',
        discussion_prompt:
          'Why do written monastic chronicles and excavated rubbish pits tell such contrasting stories about the same migrants?',
      },
      {
        letter: 'B',
        title: 'Source B: Byrhtferth of Ramsey Describes Thriving Anglo-Danish York (c995–1005)',
        type: 'text',
        quote:
          'The metropolitan city of York is nobly built and crowded with an untold number of folk, not counting infants and youths, of no fewer than thirty thousand men and women; and this city is enriched beyond words with the treasures of merchants who come from all quarters, above all from the Danish people.',
        provenance:
          'Monk Byrhtferth of Ramsey Abbey, Life of St Oswald (written c995–1005; St Oswald served concurrently as Archbishop of York).',
        question_badge: 'Contemporary Praise',
        question:
          'What does Source B reveal about Jorvik’s economy and migrant links forty years after 954?',
        model_answer:
          'Even allowing for medieval exaggeration on exact numbers, Source B proves that fifty years after joining the English kingdom in 954, York remained an exceptionally populous trading metropolis continuously enriched by Danish merchants.',
        context:
          'Because Ramsey Abbey had close ties to Archbishop Oswald of York, Byrhtferth knew northern England’s capital first-hand.',
        discussion_prompt:
          'Why did Danish sea-merchants keep sailing peacefully to York long after Eric Bloodaxe was expelled in 954?',
      },
      {
        letter: 'C',
        title: 'Source C: Simeon of Durham on the 866 Viking Seizure of York',
        type: 'text',
        quote:
          'In the year 866 the army of the pagans sailed from East Anglia to the city of York, which stands at the foot of the hills beside the River Ouse; and because the Northumbrians had lately cast out their rightful King Osberht and set up Aella, discord prevented them from gathering an army until the Danes had fortified themselves inside the walls.',
        provenance:
          'Northern chronicler Simeon of Durham (early twelfth century, drawing on lost ninth-century Northumbrian annals).',
        question_badge: 'Causal Analysis',
        question:
          'According to Source C, how did local English politics combine with geography to help the Vikings capture York?',
        model_answer:
          'Source C shows that York’s riverside position on the Ouse allowed the Viking fleet to sail directly from East Anglia, while civil war between rival Northumbrian kings Osberht and Aella left the city unguarded until the Danes held its walls.',
        context:
          'When Osberht and Aella belatedly united to storm York in March 867, both kings were killed inside the breached walls.',
        discussion_prompt:
          'Would the Great Heathen Army have succeeded in settling Yorkshire without that 866 Northumbrian civil war?',
      },
      {
        letter: 'D',
        title: 'Source D: Medieval Limestone Ruins of St Mary’s Abbey Beside the River Ouse, York',
        type: 'visual',
        image: '/images/migrants_britain/l04_src_d_st_marys_abbey_york.jpg',
        image_alt:
          'Pointed stone window arches of the medieval ruins of St Mary’s Abbey standing in green grounds beside the River Ouse just outside York’s walls',
        caption:
          'Ruins of St Mary’s Abbey in York, re-founded in 1088 on the site of the Anglo-Danish church of St Olaf built for Earl Siward of Northumbria in 1055 (CC BY-SA 2.0).',
        provenance:
          'Medieval limestone abbey ruins at Museum Gardens, York, built over Earl Siward’s 1055 church dedicated to Norwegian St Olaf.',
        question_badge: 'Continuity & Change',
        question:
          'What does the history beneath Source D reveal about how York’s built environment reflected successive waves of migration?',
        model_answer:
          'Source D illustrates layered migrant history in one riverside spot: Anglo-Danish Earl Siward built a church there in 1055 dedicated to Norwegian St Olaf, before King William II’s Norman monks rebuilt it in 1088 as majestic St Mary’s Abbey.',
        context:
          'Nearby Marygate and St Olave’s parish church still preserve the eleventh-century Scandinavian dedication right beside the Norman abbey.',
        discussion_prompt:
          'Why did Norman kings fund grand stone abbeys and cathedrals in York immediately after crushing northern rebellions?',
      },
      {
        letter: 'E',
        title: 'Source E:Coppergate Coin-Die & Moneyers’ Inscriptions from Tenth-Century Jorvik',
        type: 'text',
        quote:
          'Obverse inscription: + SCI PETRI MO [‘St Peter’s Money’] framed around a Viking sword and Thor’s hammer emblem. Reverse moneyers recorded on tenth-century York dies: Arnketill, Grimr, Thorfast, Ulf, Farman, and Ingolf.',
        provenance:
          'Catalogued inscriptions and iron coin-dies excavated at 16–22 Coppergate, York (c919–954, York Archaeological Trust / British Museum).',
        question_badge: 'Source Inference',
        question:
          'What can you infer from Source E about who controlled skilled minting and how identities blended in tenth-century Jorvik?',
        model_answer:
          'Source E shows that skilled Scandinavian craftsmen bearing Old Norse names like Arnketill and Thorfast ran Jorvik’s Coppergate mint, Deliberately pairing Christian St Peter’s Latin title with Viking sword and Thor’s-hammer symbols to appeal to both communities.',
        context:
          'Finding actual iron coin-dies inside a Coppergate workshop proved coins were struck alongside everyday metalworking.',
        discussion_prompt:
          'Does placing St Peter and Thor’s hammer on the same coin show religious confusion—or clever political compromise?',
      },
    ],
    vocab: [
      {
        term: 'Eoforwic',
        definition:
          'Anglo-Saxon name for the walled cathedral and trading city of York prior to its capture by the Great Heathen Army on 1 November 866.',
      },
      {
        term: 'Jorvik',
        definition:
          'Old Norse name given to York under Scandinavian rule after 866, growing into England’s second largest craft and international trading city.',
      },
      {
        term: 'Coppergate',
        definition:
          'Major street in Viking York (‘street of the wooden-cup makers’) whose waterlogged 1976–81 excavation revealed workshops and global trade goods.',
      },
      {
        term: 'King Guthfrith',
        definition:
          'Scandinavian King of Jorvik (c883–895) who converted to Christianity, allied with the Archbishop of York, and was buried in York Minster.',
      },
      {
        term: 'Eric Bloodaxe',
        definition:
          'Last independent Scandinavian Viking King of Jorvik, expelled by York’s leading citizens in 954 so Yorkshire joined a united English kingdom.',
      },
      {
        term: 'Samarkand dirham',
        definition:
          'Arabic-inscribed silver coin from Central Asia (modern Uzbekistan) found in Viking York, proving trade links across Russian rivers and the Silk Road.',
      },
      {
        term: 'Hogback tombstones',
        definition:
          'Distinctive tenth-century Anglo-Scandinavian carved stone grave-markers shaped like Norse longhouses placed inside Christian churchyards.',
      },
      {
        term: 'Anglo-Scandinavian',
        definition:
          'Blended northern English culture combining Old English and Old Norse speech, Danelaw legal customs, Christian churches, and Scandinavian art.',
      },
    ],
    vocab_cloze_text:
      'On 1 November 866 Viking forces captured Anglian [Eoforwic] and transformed it into bustling [Jorvik]. Waterlogged digs along [Coppergate] uncovered workshops and long-distance finds including a [Samarkand dirham] and Red Sea shell. Christian convert [King Guthfrith] partnered with York’s archbishop, while churchyards displayed carved [Hogback tombstones] reflecting a blended [Anglo-Scandinavian] culture that endured long after citizens expelled [Eric Bloodaxe] in 954.',
    do_now: [
      {
        q: 'In which year did King Edward I sign the Edict of Expulsion banishing England’s Jewish population?',
        a: '1290.',
      },
      {
        q: 'How did the Black Death of 1348–50 affect demand for migrant workers in England?',
        a: 'High mortality created severe labour shortages, pulling migrant craftworkers and farmhands into jobs.',
      },
      {
        q: 'Which group of skilled migrants was attacked in London during the June 1381 Peasants’ Revolt?',
        a: 'Flemish weavers.',
      },
      {
        q: 'What paid royal document allowed a wealthy ‘alien’ migrant to buy English land and sue in English courts?',
        a: 'Letters of Denization.',
      },
      {
        q: 'Give three everyday English words that came from Old Norse spoken in the Danelaw.',
        a: 'Any three of: sky, egg, window, husband, law, knife, they/them.',
      },
    ],
    quiz: [
      {
        stage: 1,
        q: 'What was York called by Anglo-Saxons before the Vikings captured it in 866?',
        options: ['Eoforwic', 'Londinium', 'Wintanceaster', 'Cantwaraburh'],
        a: 'Eoforwic',
        explanation: 'Anglian Eoforwic was renamed Jorvik by Scandinavian settlers, evolving into modern ‘York’.',
      },
      {
        stage: 1,
        q: 'Which two rivers met at York, giving Viking longships direct tidal access via the Humber to the North Sea?',
        options: [
          'The Rivers Ouse and Foss',
          'The Rivers Thames and Lea',
          'The Rivers Mersey and Irwell',
          'The Rivers Avon and Severn',
        ],
        a: 'The Rivers Ouse and Foss',
        explanation: 'The Ouse–Foss confluence made Jorvik naturally defensible and ideal for shallow-draught ships.',
      },
      {
        stage: 1,
        q: 'What political weakness inside Northumbria helped Ivar and Halfdan capture York easily on 1 November 866?',
        options: [
          'A civil war between rival Northumbrian kings Osberht and Aella',
          'The sudden death of King William the Conqueror',
          'A strike by Flemish weavers inside York Minster',
          'The signing of the 1303 Carta Mercatoria',
        ],
        a: 'A civil war between rival Northumbrian kings Osberht and Aella',
        explanation: 'Internal fighting between Osberht and Aella left York undefended on All Saints’ Day 866.',
      },
      {
        stage: 1,
        q: 'Why was the fertile Vale of York important to Jorvik’s success after 876?',
        options: [
          'Rich surrounding ploughland and pastures fed thousands of urban artisans and supplied wool and hides for export',
          'It contained Europe’s deepest gold and diamond mines',
          'It grew sugar cane and raw cotton',
          'It prevented any roads from reaching the city',
        ],
        a: 'Rich surrounding ploughland and pastures fed thousands of urban artisans and supplied wool and hides for export',
        explanation: 'Productive rural farming sustained Jorvik’s booming non-farming workshop population.',
      },
      {
        stage: 2,
        q: 'Roughly how large did Jorvik’s population grow in the tenth century, making it England’s second city after London?',
        options: ['10,000 to 15,000 people', '500 to 800 people', '250,000 people', 'Over one million people'],
        a: '10,000 to 15,000 people',
        explanation: 'Jorvik’s 10,000–15,000 residents made it a major European commercial metropolis for thetenth century.',
      },
      {
        stage: 2,
        q: 'What does the Old Norse street-name ending `-gate` (as in Coppergate and Micklegate) actually mean?',
        options: ['Street (from Old Norse `gata`)', 'Fortified drawbridge', 'Royal tax barrier', 'Monastery garden'],
        a: 'Street (from Old Norse `gata`)',
        explanation: 'In York, `-gate` means ‘street’ (from Norse `gata`), while the city gates themselves are called ‘Bars’ (like Monk Bar).',
      },
      {
        stage: 2,
        q: 'What craft gave Coppergate its Old Norse name?',
        options: [
          'Turners who made wooden cups, bowls, and barrels (`koppari-gata`)',
          'Miners who dug copper ore beneath York Minster',
          'Lombard bankers who counted copper coins',
          'Policemen who guarded the river bridge',
        ],
        a: 'Turners who made wooden cups, bowls, and barrels (`koppari-gata`)',
        explanation: 'Old Norse `koppari` meant wooden cup-maker or lathe-turner, confirmed by wood-turning cores dug up on site.',
      },
      {
        stage: 2,
        q: 'Why did over 40,000 wood, leather, bone, and cloth artefacts survive beneath Coppergate until the 1976–81 dig?',
        options: [
          'Waterlogged, oxygen-free peat soil prevented bacteria from rotting organic materials',
          'Viking kings sealed them inside stone pyramids',
          'Volcanic ash buried York in AD 910',
          'Permafrost kept Yorkshire frozen year-round',
        ],
        a: 'Waterlogged, oxygen-free peat soil prevented bacteria from rotting organic materials',
        explanation: 'Anaerobic wet ground preserved timber workshops, shoes, combs, and textiles intact.',
      },
      {
        stage: 3,
        q: 'Which raw material imported from the Baltic Sea was carved on Coppergate lathes into beads and rings?',
        options: ['Amber', 'Coal', 'Porcelain', 'Rubber'],
        a: 'Amber',
        explanation: 'Baltic amber offcuts and finished beads were abundant inside Coppergate jewellery workshops.',
      },
      {
        stage: 3,
        q: 'From which European region did Jorvik import red-painted Pingsdorf wine jars and basalt lava grindstones?',
        options: ['The German Rhineland', 'Southern Spain', 'Northern Scotland', 'Western Ireland'],
        a: 'The German Rhineland',
        explanation: 'Rhineland wine jars and Mayen lava quernstones reached York regularly across the North Sea.',
      },
      {
        stage: 3,
        q: 'What remarkable textile item excavated at Coppergate proved trade links reaching Byzantium or Central Asia?',
        options: [
          'A tenth-century woman’s head-dress stitched from imported silk',
          'A velvet Tudor doublet worn by Henry VIII',
          'A Spitalfields Rococo silk ballgown from 1745',
          'A cotton sari woven in Leicester',
        ],
        a: 'A tenth-century woman’s head-dress stitched from imported silk',
        explanation: 'The Coppergate silk cap was cut and sewn locally from silk fabric woven thousands of miles east.',
      },
      {
        stage: 3,
        q: 'From which distant sea did the cowrie shell excavated in Viking Jorvik originate?',
        options: ['The Red Sea or Persian Gulf', 'The Irish Sea', 'Lake Windermere', 'Hudson Bay'],
        a: 'The Red Sea or Persian Gulf',
        explanation: 'Along with a Samarkand coin, the Red Sea cowrie shell highlights Scandinavian trade links across eastern rivers.',
      },
      {
        stage: 4,
        q: 'How did Viking King Guthfrith (c883–895) stabilise relations with native English Christians in York?',
        options: [
          'He converted to Christianity, partnered with the Archbishop of York, and was buried in York Minster',
          'He demolished York Minster to build a temple to Odin',
          'He expelled all English speakers south of the Humber',
          'He outlawed silver coinage across Yorkshire',
        ],
        a: 'He converted to Christianity, partnered with the Archbishop of York, and was buried in York Minster',
        explanation: 'Cooperating with the Archbishop legitimised Scandinavian kingship and kept York peaceful.',
      },
      {
        stage: 4,
        q: 'What combination of symbols appeared on early tenth-century ‘St Peter’ silver pennies minted in Jorvik?',
        options: [
          'Christian Latin text (‘St Peter’s Money’) alongside a Viking sword and Thor’s hammer',
          'King William’s portrait alongside a Norman castle',
          'An elephant and castle beside King James II',
          'A Tudor rose beside a Hanseatic eagle',
        ],
        a: 'Christian Latin text (‘St Peter’s Money’) alongside a Viking sword and Thor’s hammer',
        explanation: 'Dual religious imagery appealed simultaneously to Christian townsfolk and Norse settlers.',
      },
      {
        stage: 4,
        q: 'What were ‘hogback’ monuments carved in Viking-Age Yorkshire churchyards?',
        options: [
          'Stone grave-markers shaped like curved-roof Scandinavian longhouses placed in Christian burial grounds',
          'Iron battering rams used to breach Roman walls',
          'Tax chests for storing wool customs',
          'Bridge piers across the River Foss',
        ],
        a: 'Stone grave-markers shaped like curved-roof Scandinavian longhouses placed in Christian burial grounds',
        explanation: 'Hogback stones blended Norse architecture and gripping-beast art with Christian churchyard burial.',
      },
      {
        stage: 4,
        q: 'To which Scandinavian royal saint did Earl Siward dedicate a major York church in 1055?',
        options: ['St Olaf of Norway', 'St Peter of Rome', 'St Patrick of Ireland', 'St Denis of Paris'],
        a: 'St Olaf of Norway',
        explanation: 'St Olave’s in Marygate reflects enduring Scandinavian cultural ties right on the eve of 1066.',
      },
      {
        stage: 5,
        q: 'Who was the last independent Viking King of Jorvik, driven out by York’s citizens in 954?',
        options: ['Eric Bloodaxe', 'Harald Hardrada', 'Guthrum', 'Sweyn Forkbeard'],
        a: 'Eric Bloodaxe',
        explanation: 'Expelling Eric Bloodaxe in 954 brought York permanently inside the united Kingdom of England.',
      },
      {
        stage: 5,
        q: 'Why did York’s Anglo-Scandinavian citizens accept English kings peacefully after 954?',
        options: [
          'English kings respected Danelaw legal customs, appointed Anglo-Danish earls, and protected peaceful sea trade',
          'English kings abolished all taxes in Yorkshire forever',
          'All Scandinavian families sailed back to Norway in 955',
          'York’s river port silted up completely in 954',
        ],
        a: 'English kings respected Danelaw legal customs, appointed Anglo-Danish earls, and protected peaceful sea trade',
        explanation: 'Local autonomy under Anglo-Danish earls let York’s merchants prosper without constant dynastic wars.',
      },
      {
        stage: 5,
        q: 'What proportion of royal moneyers striking coins in tenth-century York bore Scandinavian personal names?',
        options: ['Over 70 per cent', 'Zero per cent', 'Barely 5 per cent', 'Exactly 15 per cent'],
        a: 'Over 70 per cent',
        explanation: 'Coin inscriptions prove Scandinavian families remained central to York’s skilled artisan elite.',
      },
      {
        stage: 5,
        q: 'Which later event in 1069–70 finally devastated Anglo-Danish power and rebuilt York around two castles?',
        options: [
          'William the Conqueror’s Norman castle-building and winter Harrying of the North',
          'The 1290 Edict of Expulsion',
          'The 1381 Peasants’ Revolt',
          'The 1685 Revocation of the Edict of Nantes',
        ],
        a: 'William the Conqueror’s Norman castle-building and winter Harrying of the North',
        explanation: 'Following the 1069 northern uprising, Norman castles and devastation ended York’s Anglo-Danish autonomy.',
      },
    ],
    exam_practice: {
      q3: {
        question:
          'Explain one way in which Viking settlement in ninth- and tenth-century York was similar to Flemish weaver settlement in fourteenth-century English towns.',
        model:
          'One clear similarity was how both migrant groups expanded urban craft manufacturing and overseas trade. In ninth- and tenth-century Jorvik, Scandinavian artisans settled along Coppergate to manufacture bone combs, leather shoes, iron tools, and amber jewellery traded across the North Sea. Similarly, in the 1330s Flemish weavers invited by Edward III settled in towns such as Norwich, Colchester, and York itself, training apprentices and boosting finished cloth exports across Europe.',
        tier_2m:
          'One similarity was that both Viking settlers in York and later Flemish weavers brought skilled craftwork to English towns and increased overseas trade.',
      },
      q5: {
        question:
          '‘Economic opportunity was the main reason why Viking migrants settled in York and made Jorvik a success between 866 and 1066.’ How far do you agree? Explain your answer.',
        stimulus: ['rivers, farmland, and Coppergate trade', 'Northumbrian civil war and religious cooperation'],
        tier_l1:
          'I agree that money and trade made Jorvik a big success because the Rivers Ouse and Foss let ships bring silk, amber, and wine to Coppergate workshops. However, the Vikings also needed the 866 civil war to capture York and had to work peacefully with the Christian Archbishop.',
        tier_l2:
          'Economic opportunity drove both settlement and urban growth in Jorvik. Located where the Ouse and Foss met inside the fertile Vale of York, Jorvik let Scandinavian farmers divide good land in 876 while Coppergate artisans traded wool and jet for Baltic amber, Rhineland wine, Asian silk, and Samarkand silver. However, military-political factors enabled the 866 capture—specifically the civil war between Osberht and Aella—and religious compromise by King Guthfrith and the Archbishop of York kept the city peaceful.',
        tier_l4:
          '<p>Economic opportunity was unquestionably the sustaining engine that drew thousands of Scandinavian families to York and turned Jorvik into England’s second city, yet military-political opportunism in 866 and pragmatic religious and legal accommodation were essential foundations without which trade could not have flourished.</p><p>First, geography and commerce explain why Vikings stayed and prospered across two centuries. Positioned at the tidal junction of the Ouse and Foss surrounded by the fertile Vale of York, Eoforwic gave shallow-draught ships direct access down the Humber to North Sea markets. Once Halfdan shared out farmland in 876, rural surpluses supported 10,000–15,000 townsfolk. Along planned streets like Coppergate, wood-turners, smiths, cobblers, and comb-makers traded Yorkshire wool and Whitby jet for Norwegian whetstones, Rhineland wine, Baltic amber, Asian silk, and even a Samarkand coin.</p><p>Second, however, military and political opportunity opened York’s gates in the first place. Had Northumbria not been crippled by civil war between rival kings Osberht and Aella on 1 November 866, the Great Heathen Army could not have seized York’s Roman walls so swiftly or secured a defensible northern capital.</p><p>Finally, cultural and religious statesmanship turned military conquest into stable long-term success. By converting to Christianity under King Guthfrith (c883), minting St Peter pennies alongside Thor’s hammer, carving hybrid churchyard stones, and later accepting English kingship in 954 in return for Danelaw legal autonomy under Anglo-Danish earls, Jorvik avoided destructive religious conflict. Overall, political division unlocked York in 866 and religious compromise kept the peace, yet rivalled only by London, it was agricultural and international commercial wealth that made Jorvik thrive.</p>',
      },
    },
    four_corners: {
      prompt: 'What best explains why Viking Jorvik thrived so remarkably between 866 and 1066?',
      corners: [
        {
          label: 'River & Sea Geography',
          summary: 'The Ouse–Foss confluence and Humber estuary connected fertile Yorkshire directly to North Sea shipping.',
        },
        {
          label: 'Coppergate Craft & Trade',
          summary: 'Planned artisan workshops linked local wool, leather, and antler crafts to markets from Norway to Samarkand.',
        },
        {
          label: 'Religious Pragmatism',
          summary: 'King Guthfrith’s Christian conversion and partnership with the Archbishop of York united Norse and English residents.',
        },
        {
          label: '954 Political Compromise',
          summary: 'Expelling Eric Bloodaxe while preserving Anglo-Danish earls and Danelaw laws secured peaceful prosperity inside England.',
        },
      ],
    },
    standoff: {
      prompt: 'Was Viking Jorvik’s success driven more by international trade or by peaceful cultural blending?',
      leftSide: {
        title: 'International Trade Built the Metropolis',
        points: [
          'Coppergate excavations prove 40,000+ craft items and imports stretching from Norway and the Rhineland to Samarkand.',
          'Without booming river commerce and fertile Vale of York surpluses, Jorvik could never have supported 15,000 people.',
        ],
      },
      rightSide: {
        title: 'Cultural & Political Blending Secured Survival',
        points: [
          'Cooperating with the Archbishop of York, minting dual-symbol coins, and intermarrying prevented native rebellions.',
          'Choosing peaceful union under English kings in 954 allowed Anglo-Scandinavian York to prosper for another century.',
        ],
      },
    },
  },
];

module.exports = { KT1_LESSONS };
