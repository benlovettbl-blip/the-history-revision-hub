/**
 * Key Topic 2 Lesson Data (Lessons 5–8)
 * Pearson Edexcel GCSE (9–1) History Paper 2 Option B2: The reigns of King Richard I and King John, 1189–1216
 */

const KT2_LESSONS = [
  {
    id: 'lesson_2_1',
    num: '05',
    ktNum: 2,
    prefix: 'KT 2.1',
    thematic_strand: 'Crusading Ideal, Faith & Recruitment',
    title: 'KT 2.1: The Concept of Crusade & England’s Crusading Army, 1187–90',
    enquiry: 'What did crusading mean to medieval England, and who marched inside Richard I’s crusading army?',
    datesBadge: '1187–1190',
    topicLabel: 'Key Topic 2: Involvements overseas, 1189–1204',
    specification_anchor:
      '2.1 The nature of crusading: The concept of crusade and attitudes in England to the crusades • The nature of the English crusading army: who they were, why they went.',
    learning_objective:
      'Explain the medieval concept of crusade and English attitudes towards taking the cross, and analyse the social make-up and varied motives of Richard I’s English crusading army.',
    key_individual_id: 'baldwin_of_canterbury',
    banner_image: '/images/richard_and_john/l05_banner_temple_church_round_nave.jpg',
    banner_caption:
      'London’s Temple Church, built by the crusading Knights Templar around a circular nave inspired by Jerusalem’s Church of the Holy Sepulchre (CC BY-SA 4.0).',
    bridges: ['Armed Pilgrimage', 'English Attitudes', 'Cross-Bearing Host', 'Varied Motives', 'Crusade Tax'],
    recto_graphic: {
      type: 'motive_wheel',
      title: 'Why Did England Take the Cross? Crusade Concept & Motive Wheel',
      subtitle: 'Link spiritual forgiveness, chivalric pride, debt relief, and community loyalty across ranks.',
    },
    stages: [
      {
        stage: 1,
        date: '1187–1189',
        title: 'The Concept of Crusade',
        tag: '✝️ ARMED PILGRIMAGE & INDULGENCE',
        actor: 'Pope Gregory VIII & Crusaders',
        trigger: 'Pope Gregory VIII calling a holy crusade with an indulgence forgiving sins and protecting English manors.',
        desc: 'concept of crusade • holy war • pilgrimage • indulgence',
        connective:
          'Turned sacred pilgrimage and holy war into salvation for crusaders taking the cross.',
        question: 'What was the medieval concept of crusade by the late twelfth century?',
        level_4:
          'A crusade combined Christian pilgrimage and holy war authorised by the Pope: warriors stitched red cloth crosses onto their cloaks in return for full forgiveness of sin and protection of their English estates.',
        image: '/images/richard_and_john/l05_b1_vezelay_basilica_burgundy.jpg',
        image_alt:
          'Romanesque stone facade and bell tower of the Basilica of Sainte-Marie-Madeleine at Vézelay in Burgundy, rallying point of the Third Crusade',
        caption:
          'Abbey Church of Saint-Marie-Madeleine at Vézelay in Burgundy, where Richard I and Philip II mustered their armies in July 1190 after swearing crusading vows (CC BY-SA 3.0).',
        vss_stat: 'Plenary Indulgence • Cloth Cross Vow',
        vss_html:
          'The <strong>concept of crusade</strong> fused armed war with sacred pilgrimage, offering full forgiveness of sins to soldiers who sewed crosses onto their cloaks.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> In late-twelfth-century Europe, knights knelt inside stone naves to sew red or white woollen crosses onto their shoulders. The <strong>concept of crusade</strong> fused two powerful medieval ideas into one: a devout <strong>pilgrimage</strong> to Christ’s tomb and a just holy war called directly by the Pope. Taking the cross meant entering sacred military service for Jerusalem.',
          '<span class="para-ref">[1.2]</span> Rome rewarded this vow with staggering spiritual prizes. Pope Gregory VIII promised a full crusade indulgence—wiping away penance owed for past sins—so crusaders killed fighting Muslims believed their souls flew straight to Heaven. Meanwhile, the Church guarded every returning pilgrim-warrior’s English manor, wife, and perilous journey home.',
        ],
      },
      {
        stage: 2,
        date: '1188–1189',
        title: 'Attitudes in England to the Crusades',
        tag: '🔔 ENTHUSIASM, PREACHING & TAXES',
        actor: 'Archbishop Baldwin, Welsh & English Listeners',
        trigger: 'Saladin Tithe & Archbishop Baldwin’s Tour, stirring devotion alongside sharp resentment.',
        desc: 'attitudes in England to the crusades • preaching • Saladin Tithe',
        connective:
          'Divided enthusiastic vow-takers from grumbling landlords forced to pay a tenth of all goods.',
        question: 'What were attitudes in England toward taking the cross in 1188–90?',
        level_4:
          'Attitudes in England mixed genuine religious awe—shown by thousands flocking to Archbishop Baldwin’s sermons—with hesitation over danger and resentment toward heavy crusading taxes like the 1188 Saladin Tithe.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Public Opinion Gauge',
          title: 'Mixed Attitudes Across England Toward the Crusades',
          default_index: 0,
          caption: 'Explore why enthusiasm, anxiety, and tax anger coexisted in 1188–90.',
          steps: [
            {
              tab_label: '1. Genuine Piety & Shock',
              date: '1187–88 News',
              badge: 'Loss of the Cross',
              color: '#b91c1c',
              title: 'Horror at Jerusalem’s Fall',
              prose:
                'When news reached England in autumn 1187 that Saladin had shattered the Crusader army at Hattin and captured Jerusalem and the True Cross, parish bells tolled in grief.',
            },
            {
              tab_label: '2. Preaching Revival',
              date: 'Spring 1188',
              badge: 'Baldwin’s Tour',
              color: '#0284c7',
              title: 'Three Thousand Vows in Wales Alone',
              prose:
                'Archbishop Baldwin of Canterbury toured Wales and England with chronicler Gerald of Wales, persuading crowds—even reluctant wives clutching cloaks—to witness three thousand men take the cross.',
            },
            {
              tab_label: '3. Tax Resentment & Delay',
              date: '1188–90',
              badge: 'Saladin Tithe',
              color: '#b45309',
              title: 'Squeezing Those Who Stayed Home',
              prose:
                'Subjects who stayed behind had to pay the crushing 1188 Saladin Tithe—one-tenth of rents and moveables—while shrewd merchants saw crusades as an expensive gamble.',
            },
          ],
        },
        vss_img: '/images/richard_and_john/l05_banner_temple_church_round_nave.jpg',
        vss_stat: '3,000+ Recruits • 10% Saladin Tithe',
        vss_html:
          '<strong>Attitudes in England to the crusades</strong> blended sincere fear for Jerusalem with worry over costly dangers and the heavy Saladin Tithe.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Everyday <strong>attitudes in England</strong> to the crusades varied sharply between fervent awe and quiet caution. When riders brought grim word that Jerusalem and the True Cross had fallen in 1187, church bells tolled across shires. <strong>Archbishop Baldwin of Canterbury</strong> rode through Wales and England preaching alongside Gerald of Wales, moving three thousand Welshmen to take the cross.',
          '<span class="para-ref">[2.2]</span> Yet enthusiasm never reached everyone equally. Many older barons and wealthy London merchants doubted travelling three thousand miles over stormy seas. Worse still, citizens who stayed behind faced the steep 1188 Saladin Tithe. Taking one-tenth of every layman’s goods and income, it turned pious pride into bitter tax complaints.',
        ],
      },
      {
        stage: 3,
        date: '1189–1190',
        title: 'Composition of the English Crusading Army',
        tag: '⛵ NOBLES, FOOTMEN & SAILORS',
        actor: 'Earls, Knights, Archers, Sailors & Women Pilgrims',
        trigger: 'National recruitment uniting earls, archers, miners, coastal sailors, and camp women in 1190.',
        desc: 'nature of the English crusading army • who they were • fleet • camp followers',
        connective:
          'Turned England’s 1190 expedition into a combined-arms force sailing east aboard over a hundred ships.',
        question: 'Who made up the English crusading army sailing in 1190?',
        level_4:
          'The English crusading army included great earls, bishops like Hubert Walter, mounted household knights, crossbowmen, longbow archers, skilled sappers, coastal sailors manning 100+ ships, and female pilgrims and laundresses.',
        image: '/images/richard_and_john/l05_b3_crusaders_embarking_ms.jpg',
        image_alt:
          'Medieval illuminated manuscript showing a crowned crusader monarch and mailed knights boarding square-rigged wooden sailing cogs flying red cross shields',
        caption:
          'Illuminated medieval manuscript depicting crowned royal leadership and mailed knights sailing eastward inside round-hulled troop transports (BnF, Public Domain).',
        vss_stat: '100+ Ships • ~8,000–12,000 English Host',
        vss_html:
          'Showing <strong>who they were</strong>, the <strong>English crusading army</strong> united mounted knights with archers, miners, sailors, and working camp women.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Richard I’s expedition revealed the rich diversity inside his <strong>English crusading army</strong>. Explaining <strong>who they were</strong> means looking well past shining knights. Alongside famous earls like Robert of Leicester and clerics like Archbishop Baldwin and Hubert Walter rode disciplined household knights equipped with warhorses and mail.',
          '<span class="para-ref">[3.2]</span> Behind those lords marched the real backbone of the 1190 host: thousands of English archers, crossbowmen, siege miners, and carpenters. Tough coastal sailors from Dartmouth and Southampton steered more than a hundred supply ships. Women sailed east too as devout pilgrims, water carriers, and licensed camp laundresses essential to army health.',
        ],
      },
      {
        stage: 4,
        date: '1189–1190',
        title: 'Crusader Motives Across English Ranks',
        tag: '🧭 SALVATION, HONOUR, PAY & DEBT',
        actor: 'Aristocrats, Landless Younger Sons & Sailors',
        trigger: 'Faith in papal indulgences alongside feudal lordship, paused debt interest, and army wages.',
        desc: 'why they went • religious salvation • chivalry • wages • family loyalty',
        connective:
          'Moved barons, retainers, and ordinary sailors to march east for salvation, silver pay, and glory.',
        question: 'Why did English lords, knights, and ordinary sailors join the crusade?',
        level_4:
          'English crusaders went primarily for religious salvation and forgiveness of sins, alongside noble chivalry and family duty, papal freezes on debt interest, and regular silver wages or plunder for ordinary soldiers.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Crusader Motivation Matrix',
          title: 'Four Distinct Reasons English Men & Women Went on Crusade',
          default_index: 0,
          caption: 'Compare how faith worked alongside loyalty, economics, and adventure.',
          steps: [
            {
              tab_label: '1. Saving the Soul',
              date: 'Prime Motive',
              badge: 'Forgiveness of Sin',
              color: '#b45309',
              title: 'Fear of Hell & Pope’s Indulgence',
              prose:
                'Medieval Christians lived in daily dread of eternal punishment; freeing Christ’s city Jerusalem offered certain salvation impossible to earn safely in England.',
            },
            {
              tab_label: '2. Feudal & Family Duty',
              date: 'Loyal Retinues',
              badge: 'Following One’s Lord',
              color: '#1d4ed8',
              title: 'Retainers Rode Beside Barons',
              prose:
                'When a great baron or king took the cross, his household knights, squires, grooms, and clerks felt bound by homage and pride to follow him eastward.',
            },
            {
              tab_label: '3. Debts & Cash Wages',
              date: 'Economic Pressures',
              badge: 'Pay & Interest Freeze',
              color: '#059669',
              title: 'Papal Protection & Army Pay',
              prose:
                'Taking the cross paused interest charges on crusaders’ debts (often owed to Jewish lenders), while archers, miners, and sailors earned reliable royal cash pay and hoped for booty.',
            },
            {
              tab_label: '4. Chivalric Adventure',
              date: 'Warrior Honour',
              badge: 'Telling the Tale',
              color: '#7c3aed',
              title: 'Fame & Knightly Brotherhood',
              prose:
                'Younger sons with small inheritances longed to prove prowess alongside King Richard, Christendom’s finest soldier, in tales sung across European halls.',
            },
          ],
        },
        vss_img: '/images/richard_and_john/l05_b5_knights_templar_seals_ms.jpg',
        vss_stat: 'Salvation + Duty + Pay + Chivalric Fame',
        vss_html:
          'Explaining <strong>why they went</strong>, crusaders marched east for soul salvation, feudal loyalty to lords, paused debt interest, and steady royal wages.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Asking historians <strong>why they went</strong> uncovers deeply tangled human motives. Above every other reason towered sincere religious faith. In a world terrified of Hell, rescuing Christ’s empty tomb under a papal indulgence felt like supreme Christian love and priceless soul insurance.',
          '<span class="para-ref">[4.2]</span> Earthly pressures reinforced that faith, pulling knights, squires, and grooms east alongside their earl or bishop. Meanwhile, crusader vows legally froze interest on mortgaged debts back in England. Hard-pressed knights could thus ride out while coastal sailors and foot archers took steady royal wages and dreamed of chivalric glory.',
        ],
      },
      {
        stage: 5,
        date: '1190',
        title: 'Costs, Military Discipline & Templars',
        tag: '⚓ SEA LAWS & DISCIPLINED HOST',
        actor: 'Richard I & Knights Templar',
        trigger: 'Richard’s strict Chinon naval laws paired with veteran Knights Templar and Hospitaller warriors.',
        desc: 'military discipline • Knights Templar • Hospitallers • sea laws • logistics',
        connective:
          'Kept thousands of soldiers disciplined at sea and well supplied before fighting Saladin.',
        question: 'How did naval discipline and military orders strengthen Richard’s army?',
        level_4:
          'Richard enforced strict naval laws—threatening killers with drowning, thieves with tar and feathers, and brawlers with ducking—while uniting his host with experienced Knights Templar and Hospitaller guides.',
        image: '/images/richard_and_john/l05_b5_knights_templar_seals_ms.jpg',
        image_alt:
          'Thirteenth-century Matthew Paris manuscript drawing of two Knights Templar riding a single warhorse carrying black-and-white shields',
        caption:
          'Illuminated emblem drawn by Matthew Paris showing two Knights Templar sharing one charger as symbol of monastic poverty and fierce crusading brotherhood (Public Domain).',
        vss_stat: 'Naval Code of Conduct • Templar Logistics',
        vss_html:
          'Strict naval laws and partnership with military orders like the <strong>Knights Templar</strong> turned English soldiers into a formidable fighting force.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Sailing three thousand miles risked collapsing into starvation or mutiny before a sword left its scabbard. Issuing stern ordinances at Chinon, Richard placed his crusading host under ruthless naval law. Any killer was tied to his victim’s corpse and thrown overboard, while thieves were shaved, tarred, and feathered on shore.',
          '<span class="para-ref">[5.2]</span> Equally crucial were England’s military religious orders, especially the <strong>Knights Templar</strong> and Knights Hospitaller. Acting as pious warrior-monks and international bankers from London’s Temple Church to Acre, they guarded English silver. They also built stone desert castles and knew the Syrian coastline intimately—setting up Richard’s clash with Saladin.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Pope Gregory VIII’s Crusade Bull Audita Tremendi (October 1187)',
        type: 'text',
        quote:
          'Hearing of the dreadful judgement upon the land of Jerusalem, we weep over the capture of the Cross of the Lord. Therefore let all who confess their sins and take the cross with pure heart know that they shall gain full forgiveness and the reward of eternal life.',
        provenance:
          'Adapted from Pope Gregory VIII’s encyclical Audita tremendi (29 October 1187), launching the Third Crusade across Western Europe.',
        question_badge: 'Papal Purpose',
        question: 'How does Source A reveal the core religious concept of crusade preached across England in 1187–89?',
        model_answer:
          'Gregory VIII frames Jerusalem’s defeat as God’s judgement on Christian sin and promises a full plenary indulgence—complete forgiveness of sins and eternal salvation—exclusively to penitent volunteers who take the cross.',
        context:
          'Shock over Saladin’s victory at Hattin in July 1187 reconciled bitter rivals Henry II and Philip II briefly at Gisors in January 1188.',
        discussion_prompt:
          'Why did the Pope deliberately connect Jerusalem’s defeat to Christians’ personal sins back in Europe?',
      },
      {
        letter: 'B',
        title: 'Source B: Temple Church Purbeck Marble Knight Effigies in London (Built late 12th Century)',
        type: 'visual',
        image: '/images/richard_and_john/ki_william_marshal_effigy.jpg',
        image_alt:
          'Carved Purbeck marble face and chainmail coif on the tomb effigy of medieval knightly leader William Marshal inside Temple Church, London',
        caption:
          'Sculpted tomb effigy of mailed knight William Marshal inside London’s Temple Church, where noble benefactors vowed allegiance to the crusading Knights Templar (CC BY-SA 4.0).',
        provenance:
          'Marble knight effigy of William Marshal (who fought in the Holy Land in 1184–86 before serving Richard I and John) resting inside Temple Church, London (CC BY-SA 4.0).',
        question_badge: 'Source Inference',
        question: 'What does Source B tell historians about the prestige of crusading among England’s knightly class?',
        model_answer:
          'Being buried inside the Templars’ round London church in crossed-leg or full mailed knightly posture proved that fighting for Jerusalem and supporting military orders stood at the pinnacle of English aristocratic honour.',
        context:
          'Younger sons and older knights alike coveted the spiritual prayers of Templar brothers in London and across Yorkshire preceptories.',
        discussion_prompt:
          'How did admiration for crusading chivalry both aid Richard I’s recruitment in 1190 and strengthen his authority back home?',
      },
      {
        letter: 'C',
        title: 'Source C: Gerald of Wales Describing Archbishop Baldwin’s Preaching Tour (1188)',
        type: 'text',
        quote:
          'At Haverford and Usk, tears streamed down hardened warriors’ faces as Archbishop Baldwin proclaimed the Cross. Though the crowd knew not a word of French or Latin, the sight of the cross and solemn gesture drew three thousand men forward, even as desperate wives held fast to husbands’ cloaks to stop them.',
        provenance:
          'Adapted from Gerald of Wales, Itinerarium Kambriae (c1191), recording his six-week 1188 preaching journey with Archbishop Baldwin of Canterbury.',
        question_badge: 'Attitudes & Reactions',
        question: 'What conflicting attitudes to the crusade are revealed inside Source C?',
        model_answer:
          'Source C exposes intense emotional and spiritual longing among thousands of male volunteers alongside raw family anxiety from wives who knew their husbands risked death, poverty, and years of absence overseas.',
        context:
          'Only a fraction of the three thousand Welsh volunteers actually sailed in 1190 because raising sea passage money proved brutally expensive.',
        discussion_prompt:
          'Why could wives legally block—or conversely urge—a husband from fulfilling a public crusading vow?',
      },
      {
        letter: 'D',
        title: 'Source D: Ordinance of the Saladin Tithe Issued in England (1188)',
        type: 'text',
        quote:
          'Every person this year shall give in charity one-tenth of his rent and moveable goods towards rescuing the land of Jerusalem, save only the weapons, horses, and clothing of knights who themselves take the cross; and any knight or clerk who joins the host shall have his own tenants’ tenths granted towards his voyage.',
        provenance:
          'Royal & ecclesiastical ordinance issued at Geddington (February 1188) to finance England’s crusading expedition.',
        question_badge: 'Finance & Society',
        question: 'How did the rules in Source D affect decisions in England about whether to go on crusade?',
        model_answer:
          'By charging non-crusaders a heavy 10% tax on property while exempting crusaders’ armour and letting knightly volunteers collect their own tenants’ tithes, the Ordinance created sharp financial pressure on landlords to take the cross themselves.',
        context:
          'Archbishop Baldwin and King Henry II initially enforced the tithe ruthlessly through parish priests and royal knights—and Richard continued raising similar cash in 1189.',
        discussion_prompt:
          'Do you think the Saladin Tithe proved English unity behind the crusade, or resented royal compulsion?',
      },
      {
        letter: 'E',
        title: 'Source E: Chronicler Ambroise on Ordinary Sailors, Archers & Women in Richard’s Crusade (c1195)',
        type: 'text',
        quote:
          'Alongside earls and mailed banners went stout English crossbows, mariners from Southampton and the Cinque Ports, diggers who knew how to sap stone walls, and honest women who washed shirts cleanly and picked lice from worn soldiers’ mail without complaint.',
        provenance:
          'Adapted from Norman-French verse chronicle L’Estoire de la Guerre Sainte by Ambroise, an eyewitness poet who travelled in Richard I’s army (1190–92).',
        question_badge: 'Popular Perspective',
        question: 'Why is Source E valuable for challenging a narrow view of the English crusading army?',
        model_answer:
          'Written by an eyewitness inside Richard’s camp, Source E proves the crusading army was a multi-skilled community relying heavily on working English sailors, miners, archers, and camp laundresses rather than knights alone.',
        context:
          'Without coastal ships carrying pickled pork, flour, siege timber, and water barrels from England and Sicily, mounted knights would have starved within weeks at Acre.',
        discussion_prompt:
          'Why do textbook pictures often focus solely on armoured knights even though Source E highlights sailors, miners, and women?',
      },
    ],
    vocab: [
      { term: 'Pilgrimage', definition: 'A religious journey to a holy shrine—traditionally peaceful—which crusading fused with sacred warfare.' },
      { term: 'Indulgence', definition: 'A papal grant remitting the earthly penance and spiritual debt owed for confessed sins.' },
      { term: 'Outremer', definition: 'Medieval French meaning “across the sea”—the Christian Crusader States centred on Jerusalem, Acre, and Antioch.' },
      { term: 'Saladin Tithe', definition: 'A 1188 national tax taking one-tenth of goods and income from anyone not fighting in the Third Crusade.' },
      { term: 'Baldwin of Canterbury', definition: 'Devout Cistercian Archbishop who preached the Third Crusade across Wales and England in 1188 and died at Acre in 1190.' },
      { term: 'Knights Templar', definition: 'Wealthy order of warrior-monks guarding pilgrims and banking crusader silver from hubs like London’s Temple Church.' },
      { term: 'Knights Hospitaller', definition: 'Rival military religious order caring for sick pilgrims and garrisoning formidable frontier fortresses in Syria.' },
      { term: 'Sappers', definition: 'Specialist military miners and engineers skilled at digging tunnels beneath stone fortress walls to collapse them.' },
      { term: 'Debt moratorium', definition: 'Church rule freezing interest charges on a crusader’s mortgaged debts until he returned safely from Outremer.' },
      { term: 'True Cross', definition: 'Christian relic lost by the Crusader army to Saladin at the Battle of Hattin in July 1187, sparking the Third Crusade.' },
    ],
    vocab_cloze_text:
      'Joining a crusade combined devout [Pilgrimage] to [Outremer] with papal warfare after Saladin seized the [True Cross]. Pope Gregory VIII promised a full [Indulgence] plus a [Debt moratorium], while [Baldwin of Canterbury] preached recruitment funded by the [Saladin Tithe]. Once abroad, English miners served beside warrior-monks in the [Knights Templar] and Knights Hospitaller.',
    do_now: [
      { stage: 1, question: 'At which 1189 royal event did riots first break out against Jews in London?', answer: 'The Westminster coronation of Richard I (3 September 1189)', explanation: 'Rumours outside Richard’s coronation feast ignited mob attacks (KT 1.4).' },
      { stage: 2, question: 'Roughly how many Jewish men, women, and children died inside York Castle in March 1190?', answer: 'Around one hundred and fifty', explanation: 'Besieged by indebted knights, victims died before debt deeds were burned (KT 1.4).' },
      { stage: 3, question: 'What arbitrary tax did King John inflict on England’s Jews at Bristol in 1210?', answer: 'The 66,000-mark Bristol Tallage', explanation: 'Legal status as royal wards exposed Jews to crushing Crown taxes (KT 1.4).' },
      { stage: 4, question: 'How did the 1207 tax differ from earlier land assessments?', answer: 'It taxed one-thirteenth of every layman’s personal moveables (cattle, grain, goods) and income', explanation: 'It raised nearly £60,000 nationwide (KT 1.3).' },
      { stage: 5, question: 'Why could a medieval villager sometimes gain freedom by living in a town like Lincoln or London?', answer: 'Living unclaimed inside a chartered town for a year and a day made a villein free', explanation: 'Town charters broke manorial ties (KT 1.4).' },
    ],
    quiz: [
      { stage: 1, q: 'Which two traditional religious practices were fused inside the medieval concept of crusade?', options: ['Monastic silence and sheep shearing', 'Sacred pilgrimage to Jerusalem and papal-sanctioned holy war', 'Royal forest hunting and tax farming', 'Parliamentary voting and town charters'], a: 'Sacred pilgrimage to Jerusalem and papal-sanctioned holy war', explanation: 'Crusaders saw themselves as armed pilgrims fighting Christ’s enemies.' },
      { stage: 1, q: 'What spiritual reward did Pope Gregory VIII promise to volunteers who took the cross in 1187–89?', options: ['A plenary indulgence granting full forgiveness for confessed sins', 'Immediate elevation as Archbishop', 'Exemption from baptism', 'Ownership of London Bridge'], a: 'A plenary indulgence granting full forgiveness for confessed sins', explanation: 'Full forgiveness of sin eased fears of Hell and Purgatory.' },
      { stage: 1, q: 'How did Church law help protect a knight’s property while he fought in Outremer?', options: ['It barred creditors from charging debt interest and placed his family estates under Church protection', 'It burned every castle in England', 'It transferred all land to France', 'It abolished villein work'], a: 'It barred creditors from charging debt interest and placed his family estates under Church protection', explanation: 'Protection from lawsuits and debt interest made long voyages practical.' },
      { stage: 1, q: 'What visible symbol did crusaders sew onto their tunics and cloaks?', options: ['A cloth cross (red for the French/often red or white for English contingents)', 'A silver penny', 'Three golden lions', 'A royal deer badge'], a: 'A cloth cross (red for the French/often red or white for English contingents)', explanation: '“Taking the cross” gave crusaders—crucesignati—their name.' },
      { stage: 2, q: 'What disaster in July–October 1187 suddenly reignited English crusading zeal?', options: ['Saladin’s victory at Hattin and capture of Jerusalem and the True Cross', 'King John’s quarrel with Rome', 'Fire at Dover Castle', 'Fall of Chateau Gaillard'], a: 'Saladin’s victory at Hattin and capture of Jerusalem and the True Cross', explanation: 'Losing Jerusalem after eighty-eight years of Christian control shocked Christendom.' },
      { stage: 2, q: 'Who led the famous 1188 preaching tour across Wales alongside chronicler Gerald of Wales?', options: ['Archbishop Baldwin of Canterbury', 'Hubert Walter', 'William Marshal', 'Pope Innocent III'], a: 'Archbishop Baldwin of Canterbury', explanation: 'Baldwin walked over mountains preaching the cross to thousands before dying at Acre.' },
      { stage: 2, q: 'Why did the 1188 Saladin Tithe generate resentment alongside religious pride?', options: ['Non-crusaders resented handing over a massive tenth of their goods and incomes', 'Only poor peasants could vote on it', 'Money went strictly to Scotland', 'Knights had to pay twice'], a: 'Non-crusaders resented handing over a massive tenth of their goods and incomes', explanation: 'Taxing one-tenth of moveables felt intrusive and painfully heavy.' },
      { stage: 2, q: 'Why did wives sometimes cling physically to husbands’ cloaks during Archbishop Baldwin’s sermons?', options: ['Fearing death in Syria, widowhood, and financial ruin at home', 'Because women banned men from leaving farms', 'Out of anger against Canterbury Cathedral', 'To demand silver tallies'], a: 'Fearing death in Syria, widowhood, and financial ruin at home', explanation: 'Cruising three thousand miles meant real danger of never coming home.' },
      { stage: 3, q: 'Approximately how many supply ships and warships sailed in Richard I’s English crusading fleet?', options: ['Five small rowing boats', 'Over one hundred cogs and galleys', 'Only French vessels', 'Two thousand iron steamers'], a: 'Over one hundred cogs and galleys', explanation: 'From Dartmouth and Channel ports sailed more than 100 vessels carrying horses and food.' },
      { stage: 3, q: 'Which non-noble workers were essential inside Richard I’s English crusading army?', options: ['Longbow/crossbow archers, siege miners (sappers), sailors, and camp laundresses', 'Exclusively dukes and kings', 'Only monks under silence vows', 'Scottish wool merchants'], a: 'Longbow/crossbow archers, siege miners (sappers), sailors, and camp laundresses', explanation: 'Siege warfare and Mediterranean voyages depended heavily on working specialists.' },
      { stage: 3, q: 'Which future Archbishop of Canterbury served directly inside the Third Crusade army before bringing survivors home?', options: ['Hubert Walter', 'Stephen Langton', 'Thomas Becket', 'Geoffrey fitz Peter'], a: 'Hubert Walter', explanation: 'Bishop Hubert Walter led troops at Acre, negotiated with Saladin, and organised the return journey.' },
      { stage: 3, q: 'What essential practical service did women inside the English crusading army provide?', options: ['Water carrying, medical nursing, and washing soldiers’ clothing free of lice', 'Commanding cavalry charges at Arsuf', 'Writing papal bulls', 'Auditing Dover Pipe Rolls'], a: 'Water carrying, medical nursing, and washing soldiers’ clothing free of lice', explanation: 'Chronicler Ambroise specifically praised elderly and trustworthy laundresses keeping the camp healthy.' },
      { stage: 4, q: 'Which single motive ranked highest across almost all English ranks for joining the crusade?', options: ['Winning spiritual salvation and forgiveness of sins through papal indulgence', 'Opening wheat shops in Cairo', 'Escaping Magna Carta', 'Joining Saladin’s army'], a: 'Winning spiritual salvation and forgiveness of sins through papal indulgence', explanation: 'Religious fear of Hell and love of Christ anchored every medieval crusade.' },
      { stage: 4, q: 'Why did household knights and grooms often join even if less devout than bishops?', options: ['Out of feudal loyalty to their lord, regular silver wages, and chivalric pride', 'Forced conscription by parish courts', 'King John banished them', 'To hide from the 1207 tax'], a: 'Out of feudal loyalty to their lord, regular silver wages, and chivalric pride', explanation: 'Great magnates brought full households of paid retainers and servants.' },
      { stage: 4, q: 'How could taking the cross benefit an indebted English knight temporarily?', options: ['Papal decrees froze interest payments on debts until his return home', 'All loans to London Jews were legally torn up', 'He received Yorkshire land immediately', 'Rome gave him free gold'], a: 'Papal decrees froze interest payments on debts until his return home', explanation: 'Mortgages still stood, yet paused interest relieved crushing short-term pressure.' },
      { stage: 4, q: 'Why did many younger sons of minor knightly families welcome an overseas crusade?', options: ['With elder brothers inheriting family land, crusading promised pay, plunder, and fame', 'Younger sons could not marry inside England', 'London guilds banned younger sons', 'England had zero tournaments'], a: 'With elder brothers inheriting family land, crusading promised pay, plunder, and fame', explanation: 'Land-hungry younger knights looked east for martial renown and wealth.' },
      { stage: 5, q: 'How did King Richard punish a crusader who murdered another soldier aboard the 1190 fleet?', options: ['Tied the killer face-to-face to the corpse and cast both into the sea or buried them together', 'Fined him three silver pennies', 'Exiled him to York', 'Let bishops choose a psalm'], a: 'Tied the killer face-to-face to the corpse and cast both into the sea or buried them together', explanation: 'Brutal Chinon naval codes kept thousands of hot-blooded sailors and soldiers disciplined.' },
      { stage: 5, q: 'What humiliating punishment did Richard’s naval code inflict on thieves caught aboard ship?', options: ['Head shaved, poured with boiling pitch, and dusted with feathers', 'Locked in Rochester Castle', 'Sent home on a French ship', 'Made bishop’s clerk'], a: 'Head shaved, poured with boiling pitch, and dusted with feathers', explanation: 'Tar-and-feathering deterred shipboard theft across months at sea.' },
      { stage: 5, q: 'Which two Crusading military orders guided Richard I inside Outremer and managed treasure from London’s Temple Church?', options: ['Knights Templar and Knights Hospitaller', 'Cistercians and Benedictines', 'Barons of Runnymede and Cinque Ports', 'Flemish weavers and Exeter miners'], a: 'Knights Templar and Knights Hospitaller', explanation: 'Templars and Hospitallers were permanent heavy cavalry and bankers of the Crusader States.' },
      { stage: 5, q: 'Why was Richard I personally better placed than most kings to fund and organise a distant sea crusade?', options: ['He inherited Henry II’s rich Winchester treasury and swiftly sold offices and charters in 1189', 'He borrowed Normandy’s entire crop', 'Prince Arthur funded the ships', 'Saladin sent gold in advance'], a: 'He inherited Henry II’s rich Winchester treasury and swiftly sold offices and charters in 1189', explanation: 'Massive 1189 fundraising paid for warships, horses, and mercenary sappers.' },
    ],
    tasks: {
      recto_focus: 'Crusade Motive Wheel & Paper 2B Q4(a) Features of England’s Crusading Army',
      exam_focus: '4m Features (Q4a)',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two features of the English crusading army that left for the Third Crusade in 1190. [4 marks]',
        feature1_model:
          'One feature was its wide social diversity beyond mounted knights. Alongside nobles and bishops like Baldwin of Canterbury sailed thousands of English archers, crossbowmen, siege miners, coastal mariners manning over a hundred ships, and camp laundresses.',
        feature2_model:
          'A second feature was strict naval discipline enforced under Richard I’s Chinon ordinances. To prevent sea mutinies, murderers were lashed to corpses and thrown overboard while thieves were shaved, tarred, and feathered.',
      },
      q4b: {
        question: 'Explain why people in England joined or supported the Third Crusade between 1188 and 1190. [12 marks]',
        stimulus: ['Religious devotion and papal indulgences', 'Social duty and economic pressures'],
        tier_l1:
          'People joined because the Pope promised forgiveness of sins if they went to fight for Jerusalem. Knights also went to follow their lords, win fame, and avoid paying interest on debts.',
        tier_l2:
          'First, religious faith and papal indulgences were vital, as shocked Christians wanted to rescue Jerusalem and win remission of sins after 1187. Second, social and economic motives pushed retainers to follow barons while freezing debt interest. Third, soldiers and sailors went for steady royal wages and chivalric adventure.',
        tier_l4:
          '<p>First, sincere religious devotion and belief in papal indulgences were the bedrock motive driving English recruitment. When Saladin’s 1187 capture of Jerusalem and the True Cross stunned Christendom, Pope Gregory VIII offered a plenary indulgence wiping away eternal penance; preaching tours by Archbishop Baldwin in 1188 converted grief and fear of Hell into three thousand vows in Wales alone.</p><p>Second, feudal loyalty and financial incentives widened commitment beyond zealous saints. Household knights and grooms rode east out of personal obligation to earls and bishops taking the cross, while papal bulls froze debt interest back home and the 1188 Saladin Tithe pressured landlords to volunteer rather than simply pay a tenth of their goods away.</p><p>Finally, beyond faith and feudal ties, regular royal pay and chivalric ambition drew working archers, coastal mariners, siege miners, and landless younger sons. Serving under Europe’s most famous warrior king promised steady silver wages, battlefield renown, and a share of eastern plunder.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the single most powerful force driving England’s involvement in the Third Crusade?',
      corners: [
        { label: 'Salvation & Indulgence', summary: 'Dread of Hell and Pope Gregory VIII’s promise of full forgiveness for taking the cross.' },
        { label: 'Chivalric Prestige', summary: 'Knights longing to rescue Jerusalem alongside Christendom’s bravest warrior-king.' },
        { label: 'Wages & Debt Relief', summary: 'Paused interest on debts at home plus reliable silver pay for sailors, miners, and archers.' },
        { label: 'Royal & Church Pressure', summary: 'Feudal retinue ties, Archbishop Baldwin’s sermons, and the Saladin Tithe.' },
      ],
    },
    standoff: {
      prompt: 'Did people in England respond to the Third Crusade mostly with enthusiastic unity or reluctant strain?',
      leftSide: {
        title: 'Widespread Devotion & Heroic Effort',
        points: [
          'Thousands flocked weeping to Archbishop Baldwin’s sermons across England and Wales in 1188.',
          'Over 100 ships and thousands of knights, archers, and mariners sailed three thousand miles out of piety and honour.',
          'Even critics respected defending Jerusalem after losing the True Cross.',
        ],
      },
      rightSide: {
        title: 'Reluctance, Fear & Heavy Tax Anger',
        points: [
          'The 1188 Saladin Tithe forced non-crusaders to surrender one-tenth of moveables and rent.',
          'Many knights who sewed crosses in 1188 later paid fines to cancel vows or watched Richard sell royal lands.',
          'Crusade preaching helped ignite cruel antisemitic mob violence in 1189–90.',
        ],
      },
    },
  },

  {
    id: 'lesson_2_2',
    num: '06',
    ktNum: 2,
    prefix: 'KT 2.2',
    thematic_strand: 'Crusade Strategy, Rivalry & Stalemate',
    title: 'KT 2.2: Richard I, Saladin & the Third Crusade, 1189–92',
    enquiry: 'Why did Richard I win at Acre and Arsuf, yet fail to recapture Jerusalem?',
    datesBadge: '1189–1192',
    topicLabel: 'Key Topic 2: Involvements overseas, 1189–1204',
    specification_anchor:
      '2.2 Richard and the Third Crusade: Immediate causes of the Third Crusade • Richard’s motives for involvement in the Third Crusade • Richard’s quarrel with Philip II • Richard’s military victories at Acre and Arsuf • Failure to recapture Jerusalem.',
    learning_objective:
      'Trace the immediate causes of the Third Crusade and Richard’s personal motives, analyse why he quarrelled with Philip II, evaluate victories at Acre and Arsuf, and weigh why Jerusalem stayed under Saladin’s rule.',
    key_individual_id: 'saladin',
    banner_image: '/images/richard_and_john/l06_banner_acre_crusader_walls.jpg',
    banner_caption:
      'Ancient sea-wall fortress of Acre jutting into the Mediterranean coast, where King Richard I landed in June 1191 to break a two-year stalemate (Public Domain).',
    bridges: ['Hattin Shock', 'Messina & Cyprus', 'Acre Victory', 'Arsuf Discipline', 'No Jerusalem'],
    recto_graphic: {
      type: 'decision_matrix',
      title: 'Outremer Stalemate Matrix: Triumphs at Acre & Arsuf vs Uncaptured Jerusalem',
      subtitle: 'Weigh Richard’s tactical genius against water supply lines, coalition splits, and Saladin’s strategy.',
    },
    stages: [
      {
        stage: 1,
        date: '1187–1191',
        title: 'Immediate Causes & Richard’s Motives',
        tag: '🔥 HATTIN FALL, CYPRUS & RICHARD’S VOW',
        actor: 'Richard I, Saladin & King Guy',
        trigger: 'Conquest of Cyprus (1191), giving crusaders a vital permanent island supply base.',
        desc: 'immediate causes • Richard’s motives • Hattin • Cyprus',
        connective:
          'Turned Richard into the first European ruler to take the cross and secured rich food stores for Acre.',
        question: 'What sparked the Third Crusade immediately, and what were Richard’s motives?',
        level_4:
          'Saladin’s 1187 crushing defeat of the Crusaders at Hattin and capture of Jerusalem formed the immediate causes, while Richard’s motives combined genuine devotion, knightly thirst for glory, family ties to Jerusalem, and political pride beside rival Philip II.',
        image: '/images/richard_and_john/l06_b1_messina_sicily_harbour.jpg',
        image_alt:
          'Stone Gothic vaulted halls inside Limassol Castle on Cyprus, where Richard I married Berengaria of Navarre during his 1191 crusade voyage',
        caption:
          'Interior of Limassol Castle in Cyprus, seized by Richard I in May 1191 to protect his supply fleet and celebrate his marriage to Berengaria (CC0 1.0).',
        vss_stat: 'July 1187 Hattin • May 1191 Cyprus Base',
        vss_html:
          'Triggered by the <strong>immediate causes</strong> of the <strong>Third Crusade</strong> at Hattin, Richard’s motives fused devotion with ambition and pride.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Three devastating months shaped the <strong>immediate causes</strong> of the Third Crusade. In July 1187, Muslim Sultan <strong>Saladin</strong> trapped the Christian field army without water at the Horns of Hattin and seized Jerusalem in October, leaving only coastal Tyre standing. Horrified Christian princes immediately vowed recovery; Richard was first to take the cross.',
          '<span class="para-ref">[1.2]</span> Explaining Richard’s motives for involvement in the Third Crusade blends fierce devotion with Angevin ambition. Richard revered relics and cherished family blood ties to Jerusalem’s royal house. He also burned for immortal glory surpassing Philip II. Sailing east, he conquered rich Christian Cyprus in May 1191, gaining grain and marrying Berengaria of Navarre.',
        ],
      },
      {
        stage: 2,
        date: '1191',
        title: 'Acre Captured & Quarrel with Philip II',
        tag: '⚔️ SIEGE OF ACRE & BROKEN COALITION',
        actor: 'Richard I & King Philip II Augustus',
        trigger: 'Philip’s Early Departure (July 1191), weakening crusader manpower to plot in France.',
        desc: 'quarrel with Philip II • Acre • Leopold of Austria • 2,700 prisoners',
        connective:
          'Won Outremer’s prime harbour yet left Richard outnumbered and dangerously exposed back in Normandy.',
        question: 'Why did Richard quarrel with Philip II while capturing Acre in July 1191?',
        level_4:
          'Richard quarrelled bitterly with Philip II over Richard jilting Philip’s sister Alice for Berengaria, disputing who ruled Jerusalem and Cyprus, and outshining French miners—causing Philip to sail home days after their combined assault captured Acre in July 1191.',
        image: '/images/richard_and_john/l06_b2_siege_of_acre_ms.jpg',
        image_alt:
          'Fourteenth-century French illuminated manuscript depicting King Philip II and King Richard I sitting beneath a fleur-de-lis tent receiving Acre’s city keys from kneeling defenders',
        caption:
          'Illuminated miniature showing Richard I and Philip II receiving the keys of Acre in July 1191—despite fierce Anglo-French rivalry that soon fractured the crusade (BnF, Public Domain).',
        vss_stat: '12 July 1191 Acre Falls • Philip II Sails Home',
        vss_html:
          'A brutal <strong>quarrel with Philip II</strong> over marriage, glory, and Cyprus tore apart the coalition right after allied siege engines won <strong>Acre</strong> in July 1191.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Before reaching Syria, Richard’s <strong>quarrel with Philip II</strong> poisoned Christian unity. Engaged for twenty years to Philip’s sister Alice, Richard humiliated him in Sicily by marrying Berengaria instead. Richard also boasted twice Philip’s soldiers, conquered Cyprus alone, and backed rival claimant Guy of Lusignan for Jerusalem.',
          '<span class="para-ref">[2.2]</span> Still, Richard’s arrival transformed the stalled twenty-month siege of <strong>Acre</strong>, opening his string of military victories. Paying stone-miners and crossbowmen generously out of Sicilian gold, Richard shattered Acre’s Cursed Tower until the garrison surrendered on 12 July 1191. Furious over insults and Austrian Duke Leopold’s torn banner, sickly Philip sailed home, while Richard executed 2,700 prisoners when ransom stalled.',
        ],
      },
      {
        stage: 3,
        date: '7 Sept 1191',
        title: 'Military Victory at Arsuf',
        tag: '🛡️ COASTAL MARCH & IRON DISCIPLINE',
        actor: 'Richard I, Hospitallers & Saladin',
        trigger: 'Arsuf Counter-Charge (7 Sept 1191), breaking Saladin’s myth of invincibility.',
        desc: 'military victories at Acre and Arsuf • discipline • baggage train • coastal fleet',
        connective:
          'Opened Jaffa port cleanly yet failed to destroy Saladin’s field army permanently.',
        question: 'How did Richard achieve decisive military victory at the Battle of Arsuf?',
        level_4:
          'Marching south alongside supply ships, Richard protected troops with padded felt armour and strict formation until Hospitallers charged prematurely on 7 September 1191—whereupon Richard led a ferocious heavy cavalry counter-charge that shattered Saladin’s forces.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Tactical Masterclass',
          title: 'How Richard Beat Heat & Horse-Archers on the Road to Arsuf',
          default_index: 0,
          caption: 'Step through the march and battle tactics that delivered victory on 7 September 1191.',
          steps: [
            {
              tab_label: '1. Fleet Lifeline',
              date: 'Aug 1191',
              badge: 'Coastal Logistics',
              color: '#0284c7',
              title: 'Marching Tight Beside the Sea',
              prose:
                'Instead of marching into dry inland hills, Richard hugged the Mediterranean shoreline while English ships delivered fresh water, grain, and wounded transport nightly.',
            },
            {
              tab_label: '2. Iron March Box',
              date: 'Aug–Sept 1191',
              badge: 'Three Columns',
              color: '#059669',
              title: 'Crossbows Shielding Knights from Arrows',
              prose:
                'Infantry and Genoese/English crossbowmen marched along the dusty inland flank wearing thick felt coats, soaking up harmless arrows to stop mounted knights wasting horses in rash charges.',
            },
            {
              tab_label: '3. Arsuf Counter-Punch',
              date: '7 Sept 1191',
              badge: 'Turning Point',
              color: '#b91c1c',
              title: 'Timed Heavy Cavalry Charge',
              prose:
                'When provoked Hospitaller knights finally broke formation outside Arsuf, Richard sounded trumpets across every rank and crashed through Saladin’s tired troops, killing 7,000 foes.',
            },
          ],
        },
        vss_img: '/images/richard_and_john/l06_b4_chertsey_tiles_richard_saladin.jpg',
        vss_stat: '7 Sept 1191 Arsuf • 700 Knights vs 20,000?',
        vss_html:
          'Together, Richard’s <strong>military victories at Acre and Arsuf</strong> saved Jaffa’s harbour through cold coastal planning and ferocious cavalry discipline.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Marching eighty miles down the scorching coast from Acre to Jaffa proved Richard’s tactical genius. His supply fleet brought salted pork, biscuit, and water alongside shore. Around them, Richard built a tight moving box: baggage rolled nearest the waves, knights rode safely inside, and padded crossbowmen blocked Saladin’s horse-archers.',
          '<span class="para-ref">[3.2]</span> Outside the woods of <strong>Arsuf</strong> on 7 September 1191, Saladin threw cavalry waves against the column’s rear to break English patience. When two Hospitaller officers snapped and charged early, Richard turned disaster into triumph. Instantly unleashing the full Christian cavalry wedge, he scattered Saladin’s centre, took Jaffa, and cemented his military reputation.',
        ],
      },
      {
        stage: 4,
        date: '1191–1192',
        title: 'Why Richard Failed to Recapture Jerusalem',
        tag: '🏜️ SCORCHED HILLS & COUNCIL REALISM',
        actor: 'Richard I, Templars & French Lords',
        trigger: 'Poisoned wells, rotted supplies, winter rain, and Templar warnings at Beit Nuba near Jerusalem.',
        desc: 'failure to recapture Jerusalem • winter rains • Saladin’s wells • supply lines',
        connective:
          'Forced Richard to order a retreat from Jerusalem despite outfighting Saladin on the coast.',
        question: 'Why did Richard turn back twice from Jerusalem despite beating Saladin?',
        level_4:
          'Despite twice reaching twelve miles from Jerusalem, Richard failed to recapture Jerusalem because winter storms ruined supplies, Saladin poisoned rural wells and reinforced walls, Templars warned the army could not hold the city once pilgrims went home, and urgent letters warned John was plotting in England.',
        image: '/images/richard_and_john/l06_b4_chertsey_tiles_richard_saladin.jpg',
        image_alt:
          'Thirteenth-century glazed earthenware Chertsey Abbey combat tiles displaying crowned King Richard I lowering his lance against mounted Sultan Saladin',
        caption:
          'Thirteenth-century Chertsey Abbey inlaid floor tiles depicting the legendary chivalric duel between Richard the Lionheart (left) and Sultan Saladin (right) (British Museum, CC BY-SA 3.0).',
        vss_stat: 'Within 12 Miles Twice • Winter Rain & Wells Poisoned',
        vss_html:
          'Richard’s <strong>failure to recapture Jerusalem</strong> owed less to defeat than to poisoned inland wells, split French allies, undefendable supply lines, and plots in England.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Twice—in January 1192 and June 1192—English soldiers stood at Beit Nuba, within twelve miles of Jerusalem’s golden domes. Yet both times Richard reluctantly gave the order to retreat, causing lasting heartbreak. Understanding his <strong>failure to recapture Jerusalem</strong> exposes brutal military reality rather than cowardice.',
          '<span class="para-ref">[4.2]</span> Saladin had poisoned wells, burned pastures, and fortified Jerusalem’s walls, while freezing rain rotted biscuits and rusted armour. Templars and Hospitallers warned Richard bluntly about summer sieges. Even if he stormed Jerusalem, homesick European crusaders would sail away by winter, leaving too few defenders against Saladin’s unbroken army. Urgent news that Prince John and Philip II threatened Normandy settled the retreat.',
        ],
      },
      {
        stage: 5,
        date: 'Aug–Sept 1192',
        title: 'Jaffa & the Three-Year Truce with Saladin',
        tag: '🤝 TRUCE OF JAFFA (SEPT 1192)',
        actor: 'Richard I & Sultan Saladin',
        trigger: 'Mutual Exhaustion & Peace of Jaffa, granting pilgrim access while Saladin kept Jerusalem.',
        desc: 'Treaty of Jaffa • Saladin mutual respect • three-year truce • pilgrim access',
        connective:
          'Ended the Third Crusade peacefully with Christian towns clinging to the coast for another century.',
        question: 'What did the September 1192 Treaty of Jaffa achieve for Richard and Saladin?',
        level_4:
          'After Richard’s daring sea-rescue of Jaffa in August 1192, the Treaty of Jaffa agreed a three-year truce letting Christian pilgrims enter Jerusalem unarmed while leaving Crusader rule safely anchored along the coast from Tyre to Jaffa.',
        image: '/images/richard_and_john/atlas/rj_atlas_era_2_crusade_normandy_1189_1204.svg',
        image_alt:
          'GIS historical map tracing Richard I’s Mediterranean Third Crusade sea route past Messina, Cyprus, Acre, Arsuf, Jaffa, and Jerusalem alongside captivity and Normandy',
        caption:
          'Reference Map: Full Mediterranean route of the Third Crusade alongside Richard’s return path and Norman border strongholds (Original Hub Natural Earth Cartographic IP).',
        vss_stat: '2 Sept 1192 Truce • Coastal Kingdom Saved',
        vss_html:
          'Sealed in September 1192, the <strong>Treaty of Jaffa</strong> left Jerusalem under Saladin while securing Acre, coastal ports, and unarmed Christian pilgrimage.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Before departing, Richard delivered one final display of astonishing nerve. When Saladin briefly recaptured Jaffa harbour in late July 1192, fever-stricken Richard leaped straight off his red galley waist-deep into the surf. Charging ashore with a handful of knights and crossbows, he drove Muslim troops back out of town in shock.',
          '<span class="para-ref">[5.2]</span> Respectful foes, both leaders saw war had reached stalemate: Richard suffered worsening fever and needed home, while Saladin’s exhausted emirs demanded release. On 2 September 1192, they signed the Treaty of Jaffa granting a three-year truce. Christian cities kept coastal control from Tyre to Jaffa, and unarmed pilgrims won safe passage into Saladin’s Jerusalem.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Medieval Fortifications of Jerusalem Surrounding the Tower of David Citadel',
        type: 'visual',
        image: '/images/richard_and_john/l06_src_a_jerusalem_medieval_walls.jpg',
        image_alt:
          'Massive dressed limestone square tower and battered talus masonry of Jerusalem’s medieval citadel known as the Tower of David',
        caption:
          'Massive stone masonry of Jerusalem’s medieval citadel (Tower of David), heavily strengthened by Saladin before Richard I’s 1192 approach (CC BY 4.0).',
        provenance:
          'Jerusalem’s medieval western fortress walls (Tower of David citadel), repaired and deepened with ditches by Sultan Saladin throughout 1191–92 (CC BY 4.0).',
        question_badge: 'Strategic Inference',
        question: 'How does Source A help explain why Templars advised Richard I against besieging Jerusalem in 1192?',
        model_answer:
          'Facing colossal dressed-stone walls perched high on arid Judean hills far from coastal ship supplies, English sappers and starving horses lacked timber for siege towers and risked being trapped outside an intact fortress by Saladin’s relief army.',
        context:
          'Saladin mobilised thousands of stonemasons during winter 1191–92 specifically to repair towers and empty surrounding wells before crusaders marched inland.',
        discussion_prompt:
          'Does turning back outside walls like Source A prove Richard I was a cautious realist rather than a failed general?',
      },
      {
        letter: 'B',
        title: 'Source B: Medieval European Manuscript Illumination of Sultan Saladin (Early 13th Century)',
        type: 'visual',
        image: '/images/richard_and_john/ki_saladin_portrait.jpg',
        image_alt:
          'Early thirteenth-century gold-ground illuminated manuscript miniature portraying Sultan Saladin crowned on the left overseeing Christian captives in chains',
        caption:
          'Early thirteenth-century illuminated manuscript miniature depicting Sultan Saladin (left) after his 1187 Hattin triumph—revealing medieval European awe and fear (Public Domain).',
        provenance:
          'Illuminated English manuscript scene c1200 showing Sultan Saladin crowned in royal purple and blue beside captured Franks after Hattin (Bibliothèque / Wikimedia Commons, Public Domain).',
        question_badge: 'Source Provenance',
        question: 'What does Source B reveal about how medieval English observers portrayed Saladin after 1187?',
        model_answer:
          'Even in hostile European manuscript art, Saladin is painted wearing a royal crown on golden leaf rather than demonic horns—reflecting grudging European recognition of his regal authority, tactical skill, and chivalric stature as Richard’s equal.',
        context:
          'During negotiations in 1191–92, Richard sent Saladin falcons and physicians while Saladin sent feverish Richard cool Damascus fruit and fresh snow.',
        discussion_prompt:
          'How did mutual chivalric gifts between Saladin and Richard compare with the grim realities of battles like Arsuf and the Acre prisoner killings?',
      },
      {
        letter: 'C',
        title: 'Source C: Arab Historian Baha ad-Din ibn Shaddad on Richard’s Troops at Arsuf (7 September 1191)',
        type: 'text',
        quote:
          'The enemy marched in close array; their foot-soldiers carried thick felt coats and mail shirts so our arrows stuck upright like hedgehogs without wounding them, while crossbowmen shot back steadily. When their knights finally charged together with a great roar, our host broke and retreated up the hillside.',
        provenance:
          'Adapted from Baha ad-Din ibn Shaddad, The Rare and Excellent History of Saladin (c1194–98), eyewitness judge and trusted adviser riding beside Saladin at Arsuf.',
        question_badge: 'Cross-Cultural Source',
        question: 'Why is Source C exceptionally valuable evidence of how Richard I won the Battle of Arsuf?',
        model_answer:
          'Because Baha ad-Din watched directly from Saladin’s side, his admission that thick padded armour blunted Muslim arrows and that Richard’s unified cavalry roar broke the Muslim ranks gives convincing hostile-eyewitness proof of English tactical discipline.',
        context:
          'Ibn Shaddad also recorded how Saladin’s troops stayed remarkably intact on the ridge afterwards, proving Arsuf broke Saladin’s myth of invincibility without annihilating his army.',
        discussion_prompt:
          'Why do Arab chronicles like Baha ad-Din confirm how tough both sides found the campaign by summer 1192?',
      },
      {
        letter: 'D',
        title: 'Source D: Crusader Witness on the Quarrel Between Richard I and Philip II at Acre (1191)',
        type: 'text',
        quote:
          'So bitter grew jealousy between King Richard and King Philip that French knights sneered while Englishmen sang ballads of Philip’s caution; scarcely had Acre lowered its banners than Philip pleaded stomach sickness and swore solemn oaths not to harm Normandy before sailing home to plot with John.',
        provenance:
          'Adapted from the Itinerarium Peregrinorum et Gesta Regis Ricardi (composed c1220 from Richard de Templo & Ambroise’s 1190s eyewitness notes).',
        question_badge: 'Source Analysis',
        question: 'According to Source D, how did the personal quarrel between Richard and Philip harm the crusade?',
        model_answer:
          'Jealous rivalry undermined shared command at Acre and drove Philip II straight back to France within weeks of victory, stripping Richard of French knights while threatening Richard’s unprotected castles in Normandy.',
        context:
          'Though Philip swore on the Gospels not to attack Richard’s French provinces while Richard stayed on crusade, he broke his oath swiftly upon landing in France.',
        discussion_prompt:
          'Could any European coalition featuring two proud rival kings have stayed united for two years in Syria?',
      },
      {
        letter: 'E',
        title: 'Source E: Chronicle Account of the Council Debate at Beit Nuba Outside Jerusalem (1192)',
        type: 'text',
        quote:
          'French lords cried out that abandoning the Holy City would shame knighthood forever, yet twenty Templars, Hospitallers, and local barons advised Richard plainly: should we besiege Jerusalem in summer drought, who will bring water from five miles off or stay behind to guard its walls once pilgrims sail home?',
        provenance:
          'Adapted from Ambroise’s eyewitness Estoire de la Guerre Sainte (c1195), explaining the painful council decision just twelve miles from Jerusalem.',
        question_badge: 'Turning Point Judgement',
        question: 'How does Source E explain why French knights blamed Richard even though local military orders backed retreating?',
        model_answer:
          'Ordinary French crusaders hungered for spiritual prestige at any cost, whereas seasoned Templars and Richard recognised the fatal logistical danger of holding waterless inland walls once seasonal crusaders sailed home.',
        context:
          'On riding out onto a ridge within sight of Jerusalem later that summer, legend claimed Richard covered his eyes with his surcoat saying he was unworthy to look upon the city he could not liberate.',
        discussion_prompt:
          'Who showed greater wisdom in June 1192: French knights demanding an immediate assault, or Richard and the Templars choosing retreat?',
      },
    ],
    vocab: [
      { term: 'Saladin', definition: 'Kurdish Muslim Sultan who united Egypt and Syria, smashed crusaders at Hattin in 1187, and held Jerusalem against Richard I.' },
      { term: 'Horns of Hattin', definition: 'Twin volcanic hills near Galilee where Saladin trapped and destroyed Jerusalem’s Christian field army in July 1187.' },
      { term: 'Berengaria of Navarre', definition: 'Spanish princess whom Richard I wed in Cyprus in May 1191 after breaking off his engagement to Philip II’s sister Alice.' },
      { term: 'Leopold of Austria', definition: 'German duke whose banner Richard’s troops threw into Acre’s ditch in 1191—leading Leopold to capture Richard near Vienna in 1192.' },
      { term: 'Siege of Acre', definition: 'Crucial 1189–91 Mediterranean port blockade shattered after Richard I’s mining and gold forced surrender on 12 July 1191.' },
      { term: 'Battle of Arsuf', definition: '7 September 1191 coastal victory where Richard’s disciplined column and timed cavalry charge broke Saladin’s army.' },
      { term: 'Felt armour', definition: 'Thick padded cloth tunics worn over chainmail by English soldiers at Arsuf to absorb Muslim horse-archers’ arrows harmlessly.' },
      { term: 'Beit Nuba', definition: 'Ridge twelve miles from Jerusalem where Richard twice halted and reluctantly ordered retreat in January and June 1192.' },
      { term: 'Duke of Burgundy', definition: 'Commander of the remaining French contingent after Philip II went home who clashed fiercely with Richard outside Jerusalem.' },
      { term: 'Treaty of Jaffa', definition: 'September 1192 three-year truce leaving Jerusalem with Saladin while keeping coastal cities open to Christian trade and unarmed pilgrims.' },
    ],
    vocab_cloze_text:
      'After Saladin’s triumph at the [Horns of Hattin], Richard married Berengaria of Navarre, insulted [Leopold of Austria], and helped end the [Siege of Acre] before Philip II went home. Marching in arrow-proof [Felt armour], Richard beat [Saladin] at the [Battle of Arsuf]. Halting at [Beit Nuba] after rows with the Duke of Burgundy, he agreed the 1192 [Treaty of Jaffa].',
    do_now: [
      { stage: 1, question: 'What full forgiveness of sin did Pope Gregory VIII promise knights who took the cross in 1187?', answer: 'A plenary crusade indulgence', explanation: 'Forgiveness of eternal penance drove urgent religious recruitment (KT 2.1).' },
      { stage: 2, question: 'Which 1188 tax charged non-crusaders one-tenth of their goods and incomes?', answer: 'The Saladin Tithe', explanation: 'It financed expeditions while nudging knights to volunteer (KT 2.1).' },
      { stage: 3, question: 'Which Archbishop toured Wales with Gerald of Wales in 1188 preaching the Third Crusade?', answer: 'Archbishop Baldwin of Canterbury', explanation: 'Over three thousand Welshmen vowed the cross during his tour (KT 2.1).' },
      { stage: 4, question: 'How did taking the cross temporarily ease pressure on an indebted English knight?', answer: 'Papal law froze debt interest payments until the crusader returned', explanation: 'It sheltered crusader estates while knights sailed east (KT 2.1).' },
      { stage: 5, question: 'Why did King Richard I rely heavily on coastal sailors, miners, and laundresses in 1190?', answer: 'Sieges, supply fleets, and camp hygiene depended on working specialists beyond mounted knights', explanation: 'Over 100 ships carried food, weapons, and sappers across the Mediterranean (KT 2.1).' },
    ],
    quiz: [
      { stage: 1, q: 'What were the immediate military causes of the Third Crusade in 1187?', options: ['Saladin crushed the Crusader army at Hattin and captured Jerusalem and the True Cross', 'King John lost Normandy at Chateau Gaillard', 'Philip II invaded Canterbury', 'Pope Innocent III placed an Interdict on England'], a: 'Saladin crushed the Crusader army at Hattin and captured Jerusalem and the True Cross', explanation: 'Shock at Jerusalem’s loss triggered Europe’s third major expedition.' },
      { stage: 1, q: 'Why did Richard I conquer the wealthy Christian island of Cyprus in May 1191?', options: ['The Byzantine ruler mistreated Richard’s shipwrecked fleet and bride, while Cyprus gave a vital supply base for Acre', 'Jerusalem lay inside Cyprus', 'Philip II asked him to', 'Saladin owned Cyprus'], a: 'The Byzantine ruler mistreated Richard’s shipwrecked fleet and bride, while Cyprus gave a vital supply base for Acre', explanation: 'Cyprus supplied food and silver directly to crusaders fighting outside Acre.' },
      { stage: 1, q: 'Which western prince was first to take the crusading cross upon hearing of Hattin in 1187?', options: ['Duke Richard (soon King Richard I)', 'Prince John', 'Duke Leopold of Austria', 'King Philip II Augustus'], a: 'Duke Richard (soon King Richard I)', explanation: 'Richard took the cross first in November 1187 before Henry II even met Philip.' },
      { stage: 1, q: 'What personal motives drew Richard I eastward alongside pious faith?', options: ['Angevin family duty to Jerusalem and unmatched desire for chivalric military fame over Philip II', 'Fear of English peasants', 'Intention to live permanently in Sicily', 'Wishing to abolish feudalism'], a: 'Angevin family duty to Jerusalem and unmatched desire for chivalric military fame over Philip II', explanation: 'Richard’s own cousins sat on Jerusalem’s throne and glory meant everything to him.' },
      { stage: 2, q: 'Which marital slight sparked bitterness between Richard I and Philip II in Sicily in 1191?', options: ['Richard jilted Philip’s sister Alice—whom he had been engaged to for twenty years—to marry Berengaria of Navarre', 'Philip wed Eleanor of Aquitaine', 'Richard forbade French knights from sailing', 'Alice joined the Templars'], a: 'Richard jilted Philip’s sister Alice—whom he had been engaged to for twenty years—to marry Berengaria of Navarre', explanation: 'Breaking a royal Capetian betrothal deeply humiliated proud Philip II.' },
      { stage: 2, q: 'Why did Philip II resent Richard even during the triumphant siege of Acre in July 1191?', options: ['Richard boasted more silver, paid higher wages to miners, won Cyprus alone, and backed rival claimant Guy of Lusignan', 'Richard spoke Arabic fluently', 'Philip II preferred Saladin', 'English archers shot French flags'], a: 'Richard boasted more silver, paid higher wages to miners, won Cyprus alone, and backed rival claimant Guy of Lusignan', explanation: 'Everything Richard did overshadowed French leadership before Europe.' },
      { stage: 2, q: 'How did the allies finally break the twenty-month deadlock to force Acre’s surrender in July 1191?', options: ['Relentless tunnel-mining and siege engines battered the Cursed Tower until the garrison yielded', 'Richard’s brother John brought ten thousand Scots', 'Saladin ran out of ships in Tyre', 'An earthquake hit Egypt'], a: 'Relentless tunnel-mining and siege engines battered the Cursed Tower until the garrison yielded', explanation: 'Combined English and French engineering breached Acre’s walls on 12 July 1191.' },
      { stage: 2, q: 'Why did Richard order around 2,700 Muslim prisoners executed outside Acre in August 1191?', options: ['Frustrated by truce delays over ransom silver and the True Cross, Richard refused to let prisoners tie down his march south', 'Pope Innocent III commanded it', 'Philip II asked him to', 'Lack of parchment'], a: 'Frustrated by truce delays over ransom silver and the True Cross, Richard refused to let prisoners tie down his march south', explanation: 'Ruthless strategic haste scarred Muslim memory while freeing Richard’s host to march.' },
      { stage: 3, q: 'Why did Richard I keep his marching army hugging the Mediterranean shore after leaving Acre?', options: ['So English cargo ships could constantly land fresh food, water, and evacuate wounded knights', 'Because Richard feared hills', 'Muslim roads were wider inland', 'To wait for Emperor Henry VI'], a: 'So English cargo ships could constantly land fresh food, water, and evacuate wounded knights', explanation: 'Sea supply kept crusaders fed across burning late-summer sand.' },
      { stage: 3, q: 'How did Richard prevent Muslim horse-archers from luring his knights into suicidal solo charges before Arsuf?', options: ['Protecting knights inside a tight box behind padded crossbowmen and strict orders waiting for trumpets', 'Forbidding knights from bringing horses', 'Fighting strictly after midnight', 'Paying Saladin’s archers gold'], a: 'Protecting knights inside a tight box behind padded crossbowmen and strict orders waiting for trumpets', explanation: 'Iron marching discipline preserved heavy horses until the decisive counter-strike.' },
      { stage: 3, q: 'What battle on 7 September 1191 saw Richard break Saladin’s army despite Hospitallers charging prematurely?', options: ['The Battle of Arsuf', 'The Battle of Hattin', 'The Battle of Bouvines', 'The Battle of Lincoln'], a: 'The Battle of Arsuf', explanation: 'Richard reacted brilliantly to the premature charge, smashing Saladin’s centre outside Arsuf.' },
      { stage: 3, q: 'What strategic prize did the Battle of Arsuf immediately secure for Richard I?', options: ['Unopposed capture of Jaffa harbour just thirty-five miles west of Jerusalem', 'Unconditional surrender of Cairo', 'Capture of Saladin himself', 'French truce for Normandy'], a: 'Unopposed capture of Jaffa harbour just thirty-five miles west of Jerusalem', explanation: 'Holding Jaffa gave crusaders a fortified southern supply port.' },
      { stage: 4, q: 'How close did Richard I’s army physically march toward Jerusalem before retreating?', options: ['Within twelve miles of the city at Beit Nuba—twice (Jan & June 1192)', 'Never left Acre', 'Stood inside Rome instead', 'Crossed the Jordan River'], a: 'Within twelve miles of the city at Beit Nuba—twice (Jan & June 1192)', explanation: 'Crusaders reached within half a day’s ride before halting both times.' },
      { stage: 4, q: 'What tactical measures by Saladin made a long siege of Jerusalem near impossible in 1192?', options: ['Poisoned or blocked rural water wells, destroyed crops, and rebuilt Jerusalem’s towers and ditches', 'Flooded the city with Danube water', 'Built twenty English ships', 'Allied with Eleanor of Aquitaine'], a: 'Poisoned or blocked rural water wells, destroyed crops, and rebuilt Jerusalem’s towers and ditches', explanation: 'Without clean water or forage in arid hills, thousands of men and horses faced thirst and ambush.' },
      { stage: 4, q: 'Why did Templars and Hospitallers warn Richard NOT to assault Jerusalem even if he thought he could storm it?', options: ['Once European pilgrims sailed home after praying, too few defenders would remain to hold an isolated inland city', 'Templars feared Pope Gregory VIII', 'They preferred Acre’s fish markets', 'Saladin promised them Dover'], a: 'Once European pilgrims sailed home after praying, too few defenders would remain to hold an isolated inland city', explanation: 'Capturing Jerusalem briefly without long-term garrison power would end in rapid reconquest.' },
      { stage: 4, q: 'What news from Western Europe pushed Richard urgently toward retreat and peace in mid-1192?', options: ['Reports that Prince John and Philip II were seizing castles inside England and Normandy', 'News of the 1207 tax', 'Death of William Marshal', 'Battle of Rochester'], a: 'Reports that Prince John and Philip II were seizing castles inside England and Normandy', explanation: 'Protecting his own threatened Angevin inheritance forced Richard to settle.' },
      { stage: 5, q: 'Where did fever-weakened Richard jump waist-deep into the surf in August 1192 to rescue a besieged coastal port?', options: ['Jaffa', 'Messina', 'Chateau Gaillard', 'Dover'], a: 'Jaffa', explanation: 'Richard’s astonishing sea landing retook Jaffa from Saladin’s troops with tiny numbers.' },
      { stage: 5, q: 'What were the exact key terms of the September 1192 Treaty of Jaffa?', options: ['A three-year truce: Saladin kept Jerusalem while crusaders held the coastal strip from Tyre to Jaffa and unarmed pilgrims gained free access', 'Jerusalem was divided down the middle', 'Richard ceded England to Saladin', 'Saladin became Christian'], a: 'A three-year truce: Saladin kept Jerusalem while crusaders held the coastal strip from Tyre to Jaffa and unarmed pilgrims gained free access', explanation: 'Both exhausted rulers salvaged practical honour through a compromise truce.' },
      { stage: 5, q: 'Why did the French contingent led by the Duke of Burgundy refuse to back Richard loyally outside Jerusalem?', options: ['Lingering Anglo-French hatred after Philip II departed meant Frenchmen hated Richard winning credit—and blamed him for retreat', 'They had lost their armour in Cyprus', 'Burgundy signed peace with Prince Arthur', 'They did not speak French'], a: 'Lingering Anglo-French hatred after Philip II departed meant Frenchmen hated Richard winning credit—and blamed him for retreat', explanation: 'Coalition division crippled crusader morale whenever tough calls arose.' },
      { stage: 5, q: 'How did the Third Crusade ultimately affect the survival of Crusader Outremer?', options: ['Despite failing to recapture Jerusalem, Richard saved Christian ports like Acre for another hundred years', 'Every coastal fort fell within six months', 'Crusaders conquered Baghdad', 'Philip II ruled Antioch'], a: 'Despite failing to recapture Jerusalem, Richard saved Christian ports like Acre for another hundred years', explanation: 'Rebuilding Acre and Jaffa kept the Kingdom of Jerusalem alive until 1291.' },
    ],
    tasks: {
      recto_focus: 'Outremer Decision Matrix & Paper 2B Q4(c) Essay (Why Jerusalem Was Not Retaken)',
      exam_focus: '16m How Far Agree (Q4c)',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two features of Richard I’s victory at the Battle of Arsuf (September 1191). [4 marks]',
        feature1_model:
          'One feature was tight defensive march discipline beside the coastal fleet. Crossbowmen wearing arrow-stopping felt armour shielded knights from Saladin’s horse-archers while supply ships kept troops fed.',
        feature2_model:
          'A second feature was Richard’s decisive counter-charge when Hospitallers broke rank early on 7 September 1191. Sounding trumpets immediately, Richard unleashed his heavy cavalry line to break Saladin’s tired centre and secure Jaffa.',
      },
      q4c: {
        question: '‘The main reason Richard I failed to recapture Jerusalem in 1191–92 was the quarrel with King Philip II.’ How far do you agree? [16 marks]',
        stimulus: ['Richard’s quarrel with Philip II', 'Logistics, water supplies and Saladin’s strategy'],
        tier_l1:
          'Richard quarrelled badly with Philip II so Philip went home after Acre. Also Saladin poisoned wells and Templars said crusaders could not hold Jerusalem. So logistics mattered even more than Philip II.',
        tier_l2:
          'The quarrel with Philip II definitely weakened the crusade because Philip left Outremer after Acre in July 1191 and French knights under Burgundy later split Christian unity. However, Saladin’s poisoned wells, severe winter rain, vulnerable inland supply lines from Jaffa, and urgent news of John and Philip threatening Normandy proved even more decisive at Beit Nuba.',
        tier_l4:
          '<p>There is real weight in arguing that the quarrel with Philip II severely undermined Richard’s crusade. Poisoned by Richard’s rejection of Alice, rivalry in Sicily, and arguments over Cyprus and Jerusalem’s throne, Philip II sailed back to France in July 1191 right after Acre surrendered. That split robbed Richard of key French manpower, left surviving French lords under the Duke of Burgundy resentful and uncooperative, and forced Richard constantly to glance back anxiously towards Normandy.</p><p>However, far deeper geographical and strategic realities explain why Richard failed to recapture Jerusalem despite beating Saladin at Acre and Arsuf. Twice—at Beit Nuba in January and June 1192—Richard stood within twelve miles of the city yet confronted devastating logistical barriers: freezing storms rotted food, Saladin poisoned rural wells and fortified Jerusalem’s citadel, and an inland siege risked stranding troops thirty-five miles from coastal fleet supplies.</p><p>Finally, experienced Knights Templar and Hospitaller advisers warned Richard that even storming Jerusalem would fail strategically. Once homesick European crusaders fulfilled their vows and sailed home by winter, the handful remaining could never hold an isolated inland fortress against Saladin’s intact field army—while urgent news of John and Philip plotting at home forced Richard to settle for the pragmatic 1192 Treaty of Jaffa. Overall, therefore, while Philip’s desertion hurt Christian numbers and endangered Normandy, brutal Syrian geography, water shortages, and Saladin’s unbroken defence were even more decisive than the French quarrel.</p>',
      },
    },
    four_corners: {
      prompt: 'Which factor mattered most in explaining why Richard I failed to recapture Jerusalem in 1192?',
      corners: [
        { label: 'Water & Supply Lines', summary: 'Poisoned wells, winter storms, and thirty-five arid miles from coastal supply ships.' },
        { label: 'Saladin’s Strategy', summary: 'Kept his main army intact after Arsuf and fortified Jerusalem’s stone walls.' },
        { label: 'Philip II’s Desertion', summary: 'French departure after Acre split unity and forced Richard to worry about Normandy.' },
        { label: 'Long-Term Defence Fear', summary: 'Templars warned nobody would stay after pilgrimage vows to hold an inland city.' },
      ],
    },
    standoff: {
      prompt: 'Should historians judge Richard I’s Third Crusade (1191–92) a military triumph or a strategic failure?',
      leftSide: {
        title: 'Masterful Military & Coastal Triumph',
        points: [
          'Seized strategic Cyprus, ended the two-year Acre deadlock, and beat Saladin decisively at Arsuf.',
          'Heroic Jaffa surf rescue kept coastal Outremer alive for a century despite half a broken coalition.',
          'Secured unarmed pilgrim access to Jerusalem without squandering his army in a hopeless siege.',
        ],
      },
      rightSide: {
        title: 'Strategic Failure on the Main Goal',
        points: [
          'The whole purpose of taking the cross in 1187 was liberating Jerusalem—yet Saladin kept it.',
          'Killing 2,700 Acre prisoners, insulting Leopold of Austria, and quarrelling with Philip II stored up disaster.',
          'Costly Absence drained England of taxes and led directly to ransom captivity.',
        ],
      },
    },
  },

  {
    id: 'lesson_2_3',
    num: '07',
    ktNum: 2,
    prefix: 'KT 2.3',
    thematic_strand: 'Imperial Captivity, Ransom & National Tax Burden',
    title: 'KT 2.3: Richard’s Capture, 150,000-Mark Ransom & Aftermath, 1192–94',
    enquiry: 'Why was Richard I captured returning from Outremer, and how heavy was the ransom’s burden on England?',
    datesBadge: '1192–1194',
    topicLabel: 'Key Topic 2: Involvements overseas, 1189–1204',
    specification_anchor:
      '2.3 Aftermath of the crusade: Richard’s return from the Holy Land • Richard’s capture, the ransom and its burden on England.',
    learning_objective:
      'Trace Richard’s perilous 1192 return from the Holy Land, explain his capture near Vienna and imperial handover to Henry VI, and evaluate the financial burden of the 150,000-mark ransom on England.',
    key_individual_id: 'eleanor_of_aquitaine',
    banner_image: '/images/richard_and_john/l07_banner_trifels_castle_palatinate.jpg',
    banner_caption:
      'Hilltop red-sandstone fortress of Reichsburg Trifels in Germany’s Palatinate forest (far left crest), where Emperor Henry VI held King Richard I for imperial ransom in 1193 (CC0 1.0).',
    bridges: ['Perilous Voyage', 'Vienna Capture', '150,000 Marks', 'Heavy Tax Burden', '1194 Return'],
    recto_graphic: {
      type: 'tax_ledger',
      title: 'The 150,000-Mark Imperial Ransom Ledger & England’s Burden',
      subtitle: 'Track who paid the ransom across church chalices, Cistercian wool, 25% revenues, and Jewish tallages.',
    },
    stages: [
      {
        stage: 1,
        date: 'Oct–Dec 1192',
        title: 'Richard’s Return from the Holy Land',
        tag: '⛵ SHIPWRECK & DISGUISED ROAD',
        actor: 'Richard I, Berengaria & Merchants',
        trigger: 'Philip II plotting at Marseille while an Adriatic shipwreck forced Richard overland in disguise through Austria.',
        desc: 'return from the Holy Land • shipwreck • Adriatic Sea • disguise',
        connective:
          'Left England’s disguised king creeping through winter snow straight into Austrian territory ruled by an enemy.',
        question: 'Why did Richard I’s return from the Holy Land turn perilous in late 1192?',
        level_4:
          'Unable to land safely in southern France because Philip II and local counts planned to ambush him, Richard’s storm-battered ship wrecked in the Adriatic, forcing him to travel overland in winter disguised as a pilgrim merchant.',
        image: '/images/richard_and_john/l07_b1_durnstein_castle_danube.jpg',
        image_alt:
          'Panoramic view across the River Danube showing jagged hilltop stone ruins of Dürnstein Castle above a medieval Austrian riverside town',
        caption:
          'Hilltop ruins of Dürnstein Castle rising above the Danube in Austria, where Duke Leopold V locked up captured King Richard I during winter 1192–93 (CC BY-SA 4.0).',
        vss_stat: 'Oct 1192 Departure • Shipwreck Near Aquileia',
        vss_html:
          'Blocked from friendly French harbours during his <strong>return from the Holy Land</strong>, shipwreck forced disguised <strong>Richard</strong> overland through enemy lands.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Setting sail from Acre on 9 October 1192, Richard I faced an agonising problem on his <strong>return from the Holy Land</strong>. Queen Berengaria sailed cleanly onto Rome, yet Richard dared not land at Marseille: vengeful King Philip II and southern lords stood waiting to trap him. Sailing up the storm-lashed Adriatic Sea instead, Richard’s ship struck rocks near Aquileia.',
          '<span class="para-ref">[1.2]</span> Desperate to slip through central Europe unseen toward friendly Saxony, Richard shaved or wore plain pilgrim-merchant woollen cloaks with only two loyal companions. Exhausted by fever, winter snow, and bad roads, the small party crept northward in mid-December 1192—straight into the Austrian duchy ruled by a prince holding a burning grudge.',
        ],
      },
      {
        stage: 2,
        date: 'Dec 1192–Feb 1193',
        title: 'Richard’s Capture Near Vienna',
        tag: '🪵 CAPTURED AT ERD-BERG & TRIFELS',
        actor: 'Richard I, Duke Leopold V & Emperor Henry VI',
        trigger: 'Recognised Golden Coins & Ring, delivering Richard into Duke Leopold’s Austrian dungeon.',
        desc: 'Richard’s capture • Leopold V • Henry VI • Dürnstein • Trifels',
        connective:
          'Handed Europe’s mightiest crusading king over to Holy Roman Emperor Henry VI for ransom.',
        question: 'How and why was Richard I captured near Vienna in December 1192?',
        level_4:
          'Because Richard’s servant flashed gold bezants and costly gloves in an inn near Vienna—and Richard bore an unforgettable grudge from insulting Duke Leopold’s banner at Acre—Austrian guards seized him on 21 December 1192 before selling him to Emperor Henry VI.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Four Links in the Trap',
          title: 'How One Quarrel at Acre Led to Capture Outside Vienna',
          default_index: 0,
          caption: 'Follow the chain from Acre’s ditch (1191) to Trifels Castle (1193).',
          steps: [
            {
              tab_label: '1. Insult at Acre (1191)',
              date: 'July 1191',
              badge: 'Flag Torn Down',
              color: '#dc2626',
              title: 'Duke Leopold Humiliated',
              prose:
                'When Acre fell, Duke Leopold V of Austria raised his banner beside Richard’s and Philip’s. Furious Richard’s men ripped the Austrian duke’s banner down and stamped it into the mud.',
            },
            {
              tab_label: '2. Suspicious Spending',
              date: 'Dec 1192',
              badge: 'Erdberg Inn',
              color: '#b45309',
              title: 'A Servant’s Golden Coins Betrayed Him',
              prose:
                'Hiding at Erdberg near Vienna while Richard turned meat on a kitchen spit to pass as a scullion, his page paid innkeepers with Syrian gold coins and flaunted an ornate royal glove.',
            },
            {
              tab_label: '3. Dürnstein Cell',
              date: '21 Dec 1192',
              badge: 'Duke’s Prisoner',
              color: '#6d28d9',
              title: 'Arrested Despite Crusader Immunity',
              prose:
                'Church law banned attacking any returning pilgrim-crusader under pain of excommunication—yet Duke Leopold locked Richard into rocky Dürnstein Castle above the Danube.',
            },
            {
              tab_label: '4. Imperial Bidding',
              date: 'Feb 1193',
              badge: 'Emperor Henry VI',
              color: '#1d4ed8',
              title: 'Auctioned Between Emperor and Philip II',
              prose:
                'Holy Roman Emperor Henry VI paid Leopold fifty thousand marks to control Europe’s prize hostage at Trifels Castle, squeezing Richard while Philip II bid wildly to keep him jailed.',
            },
          ],
        },
        vss_img: '/images/richard_and_john/l07_b3_emperor_henry_vi_manesse.jpg',
        vss_stat: '21 Dec 1192 Seized • Sold to Henry VI',
        vss_html:
          'Recognised near Vienna, <strong>Richard’s capture</strong> by insulted Duke Leopold ended with Emperor <strong>Henry VI</strong> demanding an imperial fortune.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Hunger finally ruined their disguise days before Christmas. Resting inside a shabby inn at Erdberg just outside Vienna, Richard turned roasting meat by the hearth. Unfortunately, his servant bought town food paying with bright eastern gold coins and flaunting royal-stitched gloves. Suspicious townsfolk alerted guards, triggering <strong>Richard’s capture</strong> on 21 December 1192.',
          '<span class="para-ref">[2.2]</span> Though Pope Celestine III fiercely excommunicated his captors for seizing a protected crusader, Duke Leopold had waited eighteen months to avenge his trampled banner from Acre. Locking Richard high inside hilltop Dürnstein Castle, Leopold sold his priceless captive in February 1193 to <strong>Emperor Henry VI</strong>. Holding Richard at Trifels Castle, Henry forced England to outbid Philip II’s bribes.',
        ],
      },
      {
        stage: 3,
        date: '1193–1194',
        title: 'The Colossal 150,000-Mark Ransom',
        tag: '💰 TWO YEARS OF ROYAL INCOME',
        actor: 'Emperor Henry VI, Eleanor & Justiciars',
        trigger: 'Emperor’s Price (150,000 Marks), equating to roughly £100,000 or two full years of Crown revenue.',
        desc: 'ransom • 150,000 marks • two years’ revenue • hostages • homage',
        connective:
          'Tested the efficiency of English government and Queen Eleanor’s determination to raise cash fast.',
        question: 'How huge was the ransom and what terms did Emperor Henry VI demand?',
        level_4:
          'Emperor Henry VI set Richard’s ransom at an astronomical 150,000 silver marks (around £100,000—equal to two full years of royal revenue), plus 200 noble hostages and Richard performing humiliating homage to hold England from the Empire.',
        image: '/images/richard_and_john/l07_b3_emperor_henry_vi_manesse.jpg',
        image_alt:
          'Fourteenth-century Codex Manesse portrait of Holy Roman Emperor Henry VI enthroned beneath a black eagle shield holding a gilded fleur-de-lis sceptre',
        caption:
          'Portrait of Holy Roman Emperor Henry VI in the Codex Manesse, who imprisoned Richard I at Trifels and demanded 150,000 silver marks (Public Domain).',
        vss_stat: '150,000 Marks (£100,000) • 200 Hostages',
        vss_html:
          'Henry VI set an unprecedented <strong>ransom</strong> of 150,000 marks alongside sixty-seven hostages and feudal homage—threatening never-ending captivity if unpaid.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Before the Imperial Diet at Speyer in spring 1193, proud King Richard charmed German princes with dignity—yet Henry VI still held every card. Philip II and treacherous Prince John offered vast bribes just to keep Richard locked up until Michaelmas. Instead, Emperor Henry named a staggering <strong>ransom</strong> of one hundred and fifty thousand silver marks.',
          '<span class="para-ref">[3.2]</span> One hundred and fifty thousand marks meant roughly one hundred thousand English pounds—equal to more than twice the Crown’s entire yearly income. Worse still, Henry demanded two hundred English noble hostages to guarantee the final third. Proud Richard also had to surrender England’s crown and receive it back in homage as a German imperial vassal.',
        ],
      },
      {
        stage: 4,
        date: '1193–1194',
        title: 'The Heavy Burden on England',
        tag: '⛪ SILVER PLATE, CISTERCIAN WOOL & 25% TAX',
        actor: 'Archbishop Hubert Walter, Monks & English Taxpayers',
        trigger: 'Nationwide Silver Drive, stripping church chalices, sheep clips, and a quarter of incomes.',
        desc: 'burden on England • 25% income tax • church silver • Cistercian wool • tallage',
        connective:
          'Drained precious silver from villages and monasteries alike, proving England’s treasury unmatched efficiency.',
        question: 'How was the ransom collected, and what burden fell on England?',
        level_4:
          'Hubert Walter and Eleanor of Aquitaine imposed a staggering burden on England: a 25% tax on every layman’s goods and income, 20-shilling knight scutage, one year’s Cistercian abbey wool clip, melted church silver chalices, and heavy Jewish and town tallages.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Exchequer Collection Breakdown',
          title: 'Five Taxes & Sacrifices That Paid Richard’s Ransom',
          default_index: 0,
          caption: 'See how every group in England carried a crushing share of the burden in 1193–94.',
          steps: [
            {
              tab_label: '1. Quarter Tax (25%)',
              date: 'Lay Goods & Pay',
              badge: 'Moveables Tax',
              color: '#b91c1c',
              title: 'One-Fourth of Every Subject’s Income & Goods',
              prose:
                'Every baron, knight, merchant, and free peasant paid a brutal quarter (25%) of his annual rent and moveable property into Westminster’s chests.',
            },
            {
              tab_label: '2. Melted Church Treasure',
              date: 'Cathedrals & Abbots',
              badge: 'Gold & Silver Plate',
              color: '#6d28d9',
              title: 'Melting Sacred Altar Chalices & Crosses',
              prose:
                'Churches and abbeys yielded treasured golden altar vessels and silver reliquaries (even Durham and Canterbury chalices) to be weighed and struck into stamped silver bars.',
            },
            {
              tab_label: '3. Cistercian Sheep Clip',
              date: '1193 Wool Harvest',
              badge: 'Flemish Export Silver',
              color: '#0284c7',
              title: 'Full Year’s Monastic Wool Crop',
              prose:
                'Because austere Cistercian abbeys like Rievaulx and Fountains owned no gold chalices, they surrendered their entire 1193 raw wool clip for sale across Flanders.',
            },
            {
              tab_label: '4. Scutage, Hydage & Tallage',
              date: 'Every Town & Shires',
              badge: 'Unsparing Reach',
              color: '#b45309',
              title: '20s Scutage & 5,000-Mark Northampton Tallage',
              prose:
                'Barons paid 20 shillings scutage per knight’s fee, towns paid tallages, and England’s tiny surviving Jewish community alone paid nearly five thousand silver marks.',
            },
          ],
        },
        vss_img: '/images/richard_and_john/l07_b5_richard_lionheart_ransom_charter.jpg',
        vss_stat: '25% Tax • Wool Clip • Melted Church Silver',
        vss_html:
          'Paying the ransom left a crushing <strong>burden on England</strong>: a quarter tax on goods, melted church chalices, Cistercian wool, and heavy tallages.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Raising this ransom inflicted the heaviest financial <strong>burden on England</strong> since 1066. Aged Queen Eleanor and newly returned Chief Justiciar Hubert Walter organised four relentless tax waves across 1193–94. Every free man paid a staggering quarter—twenty-five per cent—of his annual rent and moveable property, while knights owed twenty shillings scutage per fee and plough-lands paid extra carucage.',
          '<span class="para-ref">[4.2]</span> Neither monasteries nor towns escaped. Cathedrals melted jewel-studded altar crosses and sacred silver chalices, while gold-poor Cistercian abbeys like <strong>Rievaulx</strong> gave away an entire year’s raw wool clip to Flemish buyers. London stored the collected treasure inside St Paul’s Cathedral, even squeezing five thousand marks from tiny Jewish communities still scarred by 1190.',
        ],
      },
      {
        stage: 5,
        date: 'Feb–April 1194',
        title: 'Release, Crushing John & Second Crown',
        tag: '👑 WINCHESTER CROWN-WEARING (1194)',
        actor: 'Richard I, Prince John & Eleanor',
        trigger: 'Return & Forgiveness of John, ending civil revolt before marching straight back to Normandy.',
        desc: '1194 release • Prince John revolt • Nottingham siege • Winchester',
        connective:
          'Left England drained of silver yet loyal once Richard swiftly crushed John’s garrisons.',
        question: 'How did Richard re-establish power in England after his 1194 release?',
        level_4:
          'Released in February 1194 once Eleanor delivered the bulk of the silver, Richard landed at Sandwich, swiftly besieged Prince John’s rebel garrison at Nottingham Castle, pardoned John contemptuously as a child, and held a grand second crown-wearing at Winchester before sailing back to defend Normandy.',
        image: '/images/richard_and_john/l07_b5_richard_lionheart_ransom_charter.jpg',
        image_alt:
          'Gothic arched limestone choir ruins of Cistercian Rievaulx Abbey nestled in a wooded North Yorkshire valley',
        caption:
          'Ruins of Cistercian Rievaulx Abbey, Yorkshire—part of the Cistercian order ordered to surrender an entire year’s wool harvest toward Richard I’s 1193–94 ransom (Geograph 253748, CC BY-SA 2.0).',
        vss_stat: 'March 1194 Nottingham • Pardoned John',
        vss_html:
          'Released in 1194, Richard swiftly crushed <strong>John’s</strong> rebels at Nottingham, re-asserted majesty at Winchester, and sailed straight back to fight Philip II.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> In February 1194, Eleanor arrived in Germany with wagon-loads of weighed English silver and sixty noble hostages. Henry VI reluctantly freed Richard despite frantic counter-bribes from Philip II. Landing joyfully at Sandwich on 13 March 1194, Richard marched directly north against Prince John’s allies, forcing Nottingham Castle’s rebel garrison to surrender within three days.',
          '<span class="para-ref">[5.2]</span> Rather than executing his scheming younger brother, Richard let Eleanor beg forgiveness for John. He scoffed contemptuously that John was “a child who had met wicked counsellors.” After wearing his crown at Winchester Cathedral and raising cash by selling sheriffdoms and charters, Richard sailed to France in May 1194 and never saw England again.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Tomb Effigy of Returning Hero King Richard I at Fontevraud Abbey (c1199)',
        type: 'visual',
        image: '/images/richard_and_john/ki_richard_i_effigy.jpg',
        image_alt:
          'Painted limestone tomb effigy of King Richard I at Fontevraud Abbey wearing royal blue and red cloak and golden trefoil crown',
        caption:
          'Painted limestone effigy of King Richard I at Fontevraud Abbey, Anjou (CC BY-SA 3.0).',
        provenance:
          'Painted early-13th-century tomb effigy of King Richard I carved at Fontevraud Abbey alongside his mother Eleanor of Aquitaine (CC BY-SA 3.0).',
        question_badge: 'Source Inference',
        question: 'Why did English barons still celebrate and ransom Richard I as shown in Source A despite his heavy cost to England?',
        model_answer:
          'Painted in royal crimson and star-strewn blue robes, Richard projected heroic sacred kingship; barons willingly paid crippling sums to free Europe’s greatest warrior rather than let scheming Prince John or French Philip II prevail.',
        context:
          'Legend even arose among later medieval troubadours that Richard’s faithful minstrel Blondel sang beneath castle windows until hearing his master answer from Dürnstein.',
        discussion_prompt:
          'Why did Richard’s chivalric fame survive captivity cleanly, while paying taxes for John later triggered open rebellion?',
      },
      {
        letter: 'B',
        title: 'Source B: Eleanor of Aquitaine’s Furious Letter to Pope Celestine III (Spring 1193)',
        type: 'text',
        quote:
          'Miserable mother that I am! Two sons remain to me only to bring grief: King Richard is held fast in chains by the German Emperor, while John ravages his brother’s helpless kingdom by sword and fire. O Vicar of Christ, why sleeps your sword when a pilgrim-crusader suffers chains?',
        provenance:
          'Adapted from Letter 144 of Peter of Blois writing in the name of Queen Mother Eleanor of Aquitaine to Pope Celestine III (spring 1193).',
        question_badge: 'Women’s Leadership',
        question: 'What does Source B reveal about both Eleanor of Aquitaine’s political role and Prince John’s treachery in 1193?',
        model_answer:
          'Source B shows seventy-year-old Queen Eleanor rallying European Church pressure against Richard’s illegal capture while fiercely exposing how John exploited Richard’s prison chains to rebel alongside Philip II back home.',
        context:
          'Because Celestine III feared Emperor Henry VI’s German army near Italy, the Pope delayed acting while Eleanor and Hubert Walter organised silver wagons themselves.',
        discussion_prompt:
          'How did Eleanor’s survival and leadership across England, Aquitaine, and Germany rescue the Angevin Empire in 1193–94?',
      },
      {
        letter: 'C',
        title: 'Source C: Chronicler Roger of Howden on Collecting the 1193 Ransom Burden',
        type: 'text',
        quote:
          'Because so vast a sum of one hundred and fifty thousand marks could not swiftly be found in coin, commissioners stripped every church across England of golden and silver chalices, took twenty shillings upon every knight’s fee, seized the wool of Cistercian monks for a whole year, and demanded a fourth part of every layman’s goods.',
        provenance:
          'Adapted from Roger of Howden, Chronica (written c1194–1201 by a former royal clerk directly observing Hubert Walter’s administration).',
        question_badge: 'Economic Impact',
        question: 'How does Source C prove that Richard I’s ransom fell right across every level of English society?',
        model_answer:
          'Howden records that no institution was spared: parish and abbey altar silver was melted down, austere monks sacrificed wool revenue, knights paid heavy scutage, and ordinary freemen surrendered one-quarter of their annual goods.',
        context:
          'English sheep flocks and church silver reserves took years to recover—meaning when John taxed heavily a decade later, barons felt the well was already dry.',
        discussion_prompt:
          'Does the peaceful collection of so huge a ransom prove Hubert Walter’s government was stronger or more oppressive than critics claimed?',
      },
      {
        letter: 'D',
        title: 'Source D: Treaty Terms Between Richard I and Emperor Henry VI (June 1193)',
        type: 'text',
        quote:
          'King Richard shall pay the Lord Emperor one hundred thousand marks of pure Cologne silver weight, and fifty thousand additional marks later unless waived; furthermore, the said Richard has done homage before German princes to hold the realm of England from the Emperor by an annual tribute of five thousand pounds.',
        provenance:
          'Adapted from the June 1193 Worms agreement recorded in Imperial and English chronicles setting Richard’s release conditions.',
        question_badge: 'Sovereignty Impact',
        question: 'Beyond cash, what lasting political humiliation did Source D inflict upon English kingship?',
        model_answer:
          'For the first time in English history, Henry VI forced an anointed English king to kneel as a vassal of the German Emperor and pledge an annual five-thousand-pound tribute, prompting Richard’s 1194 Winchester re-coronation to erase the shame.',
        context:
          'Fortunately for England, Henry VI died young in 1197 after freeing Richard from tribute on his own deathbed.',
        discussion_prompt:
          'Compare Richard’s 1193 homage to Henry VI with King John’s 1213 homage to Pope Innocent III—why did nobles judge them differently?',
      },
      {
        letter: 'E',
        title: 'Source E: Archival Ruins of Cistercian Tintern Abbey (Comparable Wool-Producing House Taxed in 1193)',
        type: 'visual',
        image: '/images/richard_and_john/l01_b5_monks_scriptorium_ms.jpg',
        image_alt:
          'Soaring stone arches and nave piers of Cistercian Tintern Abbey',
        caption:
          'Stone nave of Cistercian Tintern Abbey—representing the Cistercian houses ordered to yield their entire 1193 sheep wool harvest to pay Richard I’s ransom (Geograph 7608251, CC BY-SA 2.0).',
        provenance:
          'Architectural view of Tintern Abbey in the Wye Valley, a Cistercian abbey whose massive sheep flocks produced export wool heavily levied for Richard’s 1193–94 ransom (CC BY-SA 2.0).',
        question_badge: 'Source Utility',
        question: 'Why does evidence of Cistercian wool farming like Source E help explain how England could pay 150,000 marks in silver?',
        model_answer:
          'Cistercian monks managed vast sheep granges exporting high-grade wool across Flanders in exchange for silver coin—giving Hubert Walter a booming export commodity to turn rapidly into German ransom silver.',
        context:
          'Although Cistercians complained bitterly at the 1193 levy, England’s thriving cloth and wool export economy prevented economic collapse.',
        discussion_prompt:
          'Why did taxing booming wool exports work better for raising foreign ransom silver than simply taxing villagers’ wheat or rye?',
      },
    ],
    vocab: [
      { term: 'Aquileia', definition: 'Northern Adriatic port coast where Richard I’s return ship wrecked in late 1192, forcing him overland.' },
      { term: 'Erdberg', definition: 'Village outside Vienna where Austrian soldiers recognised and arrested disguised Richard on 21 December 1192.' },
      { term: 'Dürnstein', definition: 'Cliff-top Danube castle in Austria where Duke Leopold V first imprisoned captured Richard I.' },
      { term: 'Henry VI', definition: 'Ambitious Holy Roman Emperor who bought Richard from Leopold V in 1193 and extracted 150,000 marks.' },
      { term: 'Trifels', definition: 'Remote red-sandstone German fortress in the Palatinate where Emperor Henry VI locked away Richard I.' },
      { term: 'Ransom', definition: 'Huge 150,000-mark (c£100,000) silver payment demanded for Richard I’s release in 1193–94.' },
      { term: 'Mark', definition: 'Medieval English accounting unit equal to two-thirds of a pound (13 shillings and 4 pence; 150,000 marks = £100,000).' },
      { term: 'Church plate', definition: 'Gold and silver altar chalices, crosses, and reliquaries surrendered by churches and melted for Richard’s ransom.' },
      { term: 'Cistercian wool', definition: 'High-grade sheep wool donated for an entire year by Cistercian monasteries in 1193 to pay Richard’s ransom.' },
      { term: 'Carucage', definition: 'A royal land tax based upon every hundred-acre team of oxen (carucate), introduced alongside scutage.' },
    ],
    vocab_cloze_text:
      'Wrecked near [Aquileia] in 1192, disguised Richard was captured at [Erdberg] and jailed inside [Dürnstein] before Emperor [Henry VI] moved him to [Trifels]. Buying his 150,000-[Mark] imperial [Ransom] meant melting sacred Church plate, levying [Carucage], and taking a year’s Cistercian wool.',
    do_now: [
      { stage: 1, question: 'What immediate 1187 defeat in Galilee led Europe to launch the Third Crusade?', answer: 'Saladin’s victory at the Horns of Hattin and fall of Jerusalem', explanation: 'Losing Jerusalem and the True Cross united European kings briefly (KT 2.2).' },
      { stage: 2, question: 'Why did King Philip II sail home almost immediately after Acre surrendered in July 1191?', answer: 'Bitter personal quarrels with Richard over marriage, Cyprus, and Jerusalem’s throne—plus wanting to seize Normandy', explanation: 'Coalition rivalry fractured crusader command (KT 2.2).' },
      { stage: 3, question: 'How did Richard protect marching soldiers from Muslim arrows before winning at Arsuf?', answer: 'Thick felt armour, crossbow flank screens, and coastal supply ships', explanation: 'Tight column discipline stopped rash solo charges (KT 2.2).' },
      { stage: 4, question: 'Why did Richard retreat twice from Beit Nuba just twelve miles from Jerusalem?', answer: 'Poisoned wells, winter storms, vulnerable coastal supply lines, and warnings the city could not be held long-term', explanation: 'Even Templars agreed besieging Jerusalem risked disaster (KT 2.2).' },
      { stage: 5, question: 'What did the September 1192 Treaty of Jaffa allow Christian pilgrims to do?', answer: 'Enter Jerusalem unarmed to pray safely during a three-year truce', explanation: 'Saladin kept Jerusalem while crusaders kept coastal ports (KT 2.2).' },
    ],
    quiz: [
      { stage: 1, q: 'Why did Richard I sail home up the Adriatic Sea in late 1192 instead of landing cleanly in France?', options: ['Philip II and southern French lords plotted to capture him at Marseille', 'Storms blew England eastward', 'Berengaria ordered him to Austria', 'Templars refused French ships'], a: 'Philip II and southern French lords plotted to capture him at Marseille', explanation: 'Hostile French coasts forced Richard to attempt a risky overland disguise.' },
      { stage: 1, q: 'What disaster struck Richard’s small ship in autumn 1192 near Aquileia?', options: ['A violent storm wrecked his vessel, forcing him onto land with minimal escort', 'Saladin’s navy boarded his galley', 'Icebergs sank his food barges', 'William Marshal mutinied'], a: 'A violent storm wrecked his vessel, forcing him onto land with minimal escort', explanation: 'Shipwreck stripped Richard of knights and dragged him into Austrian lands.' },
      { stage: 1, q: 'What disguise did King Richard adopt while creeping north through winter Austria?', options: ['A plain pilgrim or merchant travelling with two companions', 'A Venetian papal cardinal', 'A Cistercian wool merchant’s ox-driver', 'A French herald'], a: 'A plain pilgrim or merchant travelling with two companions', explanation: 'Wearing plain wool cloaks hid his royal rank until his servant spent lavishly.' },
      { stage: 1, q: 'Where had Queen Berengaria sailed safely while Richard risked the Adriatic passage?', options: ['To Sicily and Rome before crossing France', 'Directly to York', 'To Baghdad', 'To Dover Castle'], a: 'To Sicily and Rome before crossing France', explanation: 'Berengaria travelled ahead safely by Mediterranean fleet.' },
      { stage: 2, q: 'Why did Duke Leopold V of Austria bear such fierce hatred against Richard I in December 1192?', options: ['Richard’s men had torn Leopold’s banner down into Acre’s mud in July 1191', 'Richard killed Leopold’s wife', 'Leopold lost Normandy to John', 'Richard refused to lend him ships'], a: 'Richard’s men had torn Leopold’s banner down into Acre’s mud in July 1191', explanation: 'Acre’s insult gave Leopold bitter motive to arrest his fellow crusader.' },
      { stage: 2, q: 'How did guards uncover Richard’s true identity at Erdberg near Vienna on 21 December 1192?', options: ['His servant paid local innkeepers with eastern gold coins and carried a royal embroidered glove', 'Blondel sang beneath a tower', 'King John arrived with a warrant', 'Richard spoke English loudly in a cathedral'], a: 'His servant paid local innkeepers with eastern gold coins and carried a royal embroidered glove', explanation: 'Flashing rich Syrian gold in a village kitchen gave the game away.' },
      { stage: 2, q: 'What serious Church law did Duke Leopold V break by arresting Richard returning from crusade?', options: ['Crusaders returning home were sacred pilgrims protected from attack under pain of excommunication', 'Dukes could not arrest foreign sailors without Magna Carta', 'Christmas truces barred castle guards', 'Only sheriffs could seize merchants'], a: 'Crusaders returning home were sacred pilgrims protected from attack under pain of excommunication', explanation: 'Pope Celestine III excommunicated Leopold—though German politics delayed freedom.' },
      { stage: 2, q: 'Which German fortress became Richard I’s famous mountain prison after Emperor Henry VI bought him?', options: ['Reichsburg Trifels in the Palatinate', 'Chateau Gaillard', 'Tower of London', 'Corfe Castle'], a: 'Reichsburg Trifels in the Palatinate', explanation: 'Henry VI transferred Richard from Dürnstein to secure Trifels Castle.' },
      { stage: 3, q: 'How large was the ransom Emperor Henry VI fixed for releasing King Richard I?', options: ['10,000 marks (£6,666)', '50,000 marks (£33,333)', '150,000 silver marks (around £100,000)', '1,000,000 marks'], a: '150,000 silver marks (around £100,000)', explanation: '150,000 marks equalled roughly double the English Crown’s annual income.' },
      { stage: 3, q: 'What counter-offer did King Philip II and Prince John secretly send Emperor Henry VI in 1193?', options: ['Huge cash bribes begging Henry VI to keep Richard locked up until autumn 1194', 'An offer to pay the ransom early', 'Troops to rescue Richard from Trifels', 'Normandy’s castles free'], a: 'Huge cash bribes begging Henry VI to keep Richard locked up until autumn 1194', explanation: 'John and Philip eagerly tried to buy Richard’s prolonged captivity.' },
      { stage: 3, q: 'Besides cash, what humiliating political concession did Henry VI extract from captive Richard?', options: ['Surrendering two hundred noble hostages and doing homage to hold England from the German Emperor', 'Giving London to Venice', 'Converting all churches to Greek rites', 'Marrying Philip’s daughter'], a: 'Surrendering two hundred noble hostages and doing homage to hold England from the German Emperor', explanation: 'Doing imperial homage wounded royal pride before Winchester’s 1194 ceremony.' },
      { stage: 3, q: 'Why did Emperor Henry VI still accept England’s ransom silver rather than Philip II’s bribes?', options: ['German princes admired Richard’s bearing and England actually delivered massive silver wagons via Eleanor', 'Pope Innocent III invaded Cologne', 'Philip II ran out of paper', 'Saladin paid half'], a: 'German princes admired Richard’s bearing and England actually delivered massive silver wagons via Eleanor', explanation: 'Eleanor’s delivery of German-weighed silver treasure convinced Henry VI to release him.' },
      { stage: 4, q: 'What fraction of every layman’s goods and annual revenue did the ransom tax claim in 1193?', options: ['One-thirteenth', 'One-tenth', 'One-quarter (25%)', 'Half (50%)'], a: 'One-quarter (25%)', explanation: 'A 25% levy on moveables and income was far heavier even than the 1188 Saladin Tithe.' },
      { stage: 4, q: 'How did rich cathedrals and austere Cistercian abbeys help raise the 150,000 marks?', options: ['Cathedrals melted gold and silver chalices while Cistercians surrendered an entire year’s wool clip', 'Monks minted bronze pennies', 'Abbeys refused all help', 'Only parish villagers paid'], a: 'Cathedrals melted gold and silver chalices while Cistercians surrendered an entire year’s wool clip', explanation: 'Both church treasure and wool exports were converted rapidly into silver bars.' },
      { stage: 4, q: 'Who led and enforced the massive ransom collection inside England during 1193–94?', options: ['Eleanor of Aquitaine and newly appointed Chief Justiciar Hubert Walter', 'Prince John alone', 'Robert FitzWalter', 'Emperor Henry VI'], a: 'Eleanor of Aquitaine and newly appointed Chief Justiciar Hubert Walter', explanation: 'Returning from Outremer, Hubert Walter orchestrated England’s tax machinery.' },
      { stage: 4, q: 'Why did English barons complain less angrily about paying Richard’s huge ransom than later taxes under John?', options: ['Barons felt pride freeing a captured Christian hero and saw the cash go plainly to free their king', 'Nobody paid the quarter tax', 'Henry VI refunded all silver', 'Churches paid everything alone'], a: 'Barons felt pride freeing a captured Christian hero and saw the cash go plainly to free their king', explanation: 'Ransoming a captive feudal lord was a recognised sacred feudal duty.' },
      { stage: 5, q: 'Where did King Richard land safely in England on 13 March 1194?', options: ['Sandwich in Kent', 'York', 'Bristol', 'Rochester'], a: 'Sandwich in Kent', explanation: 'Sandwich greeted Richard after fourteen months of German imprisonment.' },
      { stage: 5, q: 'Which rebel stronghold still held out for Prince John until Richard stormed it in March 1194?', options: ['Nottingham Castle', 'Dover Castle', 'Tower of London', 'Scarborough Castle'], a: 'Nottingham Castle', explanation: 'Nottingham’s quick fall ended John’s 1193 rebellion cleanly.' },
      { stage: 5, q: 'Why did Richard I stage a solemn second crown-wearing at Winchester Cathedral in April 1194?', options: ['To symbolically wash away the humiliation of German imprisonment and imperial homage', 'Because his first crown broke', 'To marry Eleanor of Brittany', 'To pass Magna Carta'], a: 'To symbolically wash away the humiliation of German imprisonment and imperial homage', explanation: 'Winchester restored visible sacred majesty across England.' },
      { stage: 5, q: 'What long-term impact did the ransom have on England once Richard sailed back to Normandy in May 1194?', options: ['It left English silver reserves depleted right before ten years of costly French wars', 'It made England permanently peaceful with France', 'It ended royal taxation under John', 'It forced Richard to stay in Westminster'], a: 'It left English silver reserves depleted right before ten years of costly French wars', explanation: 'Silver drained in 1193–94 directly tightened the financial squeeze under John.' },
    ],
    tasks: {
      recto_focus: '150,000-Mark Ransom Ledger & Paper 2B Q4(b) Explain Why Essay',
      exam_focus: '12m Explain Why (Q4b)',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two features of how England raised the 150,000-mark ransom for Richard I in 1193–94. [4 marks]',
        feature1_model:
          'One feature was an unprecedented 25% (one-quarter) tax charged across every layman’s goods and annual revenue, paired with 20-shilling scutage on every knight’s fee and heavy town tallages.',
        feature2_model:
          'A second feature was sacrificing Church treasure: bishops and abbots melted down sacred gold and silver altar plate while Cistercian monasteries gave an entire year’s sheep wool harvest for European sale.',
      },
      q4b: {
        question: 'Explain why King Richard I was captured in 1192 and why releasing him placed such a severe burden on England. [12 marks]',
        stimulus: ['Quarrels and dangers on his return voyage', 'The 150,000-mark ransom demands in 1193–94'],
        tier_l1:
          'Richard was captured because he had insulted Duke Leopold at Acre and his servant spent gold coins near Vienna. Freeing him cost 150,000 marks, so England had to pay a quarter tax and melt church silver.',
        tier_l2:
          'First, Richard risked an overland disguise after shipwreck because hostile King Philip II waited to ambush him in France—leading insulted Duke Leopold V to seize him near Vienna in December 1192. Second, Emperor Henry VI demanded an enormous 150,000-mark ransom plus hostages and homage. Finally, Hubert Walter and Eleanor strained England via 25% taxes, scutage, melted church plate, and Cistercian wool.',
        tier_l4:
          '<p>First, Richard I walked into captivity because bitter crusading rivalries made any normal route home dangerous. Knowing Philip II awaited him across French ports after their 1191 quarrel, Richard sailed up the Adriatic, suffered shipwreck near Aquileia, and disguised himself as a merchant—only to be betrayed by lavish gold spending at Erdberg near Vienna, where insulted Duke Leopold V seized him on 21 December 1192 to avenge Acre’s banner.</p><p>Second, the scale of Emperor Henry VI’s 1193 ransom terms turned capture into a national financial crisis. Demanding 150,000 silver marks (£100,000)—double England’s normal annual Crown revenue—while Philip II and Prince John offered counter-bribes forced Eleanor of Aquitaine and Chief Justiciar Hubert Walter to extract maximum silver urgently.</p><p>Finally, England’s society bore a punishing nationwide burden across 1193–94. Every free subject owed one-quarter of goods and income alongside 20-shilling scutages, cathedrals melted sacred altar chalices, Cistercian houses gave an entire year’s wool harvest, and Jewish communities faced harsh tallages—draining England’s silver reserves just before ten years of costly French wars.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the single most significant consequence of Richard I’s capture and ransom (1192–94)?',
      corners: [
        { label: 'Silver Exhaustion', summary: '25% tax, wool levies, and melted chalices drained England before 1194–1204 wars.' },
        { label: 'Philip II’s Opportunity', summary: 'Capture gave Philip II and Prince John eighteen months to nibble at Norman border forts.' },
        { label: 'Imperial Homage Shame', summary: 'First English king forced to yield crown homage to a foreign German Emperor.' },
        { label: 'Exchequer Triumph', summary: 'Proved Hubert Walter’s centralised English system could survive any shock intact.' },
      ],
    },
    standoff: {
      prompt: 'Did England’s massive payment of Richard’s 1193–94 ransom show strength or fatal weakness?',
      leftSide: {
        title: 'Proof of Unrivalled State Strength',
        points: [
          'Raising 150,000 marks across shires, towns, wool, and abbeys showed England outclassed France administratively.',
          'Eleanor and Hubert Walter defeated John’s 1193 rebellion inside weeks without losing the crown.',
          'Freed Richard returned immediately to win back lost castles in Normandy.',
        ],
      },
      rightSide: {
        title: 'Long-Term Financial & Political Strain',
        points: [
          'Stripping church silver and taxing 25% of goods left deep exhaustion carried straight into John’s reign.',
          'Selling offices and re-sealing charters in 1194 normalised aggressive royal money-grabbing.',
          'Homage to Henry VI damaged sacred royal prestige.',
        ],
      },
    },
  },

  {
    id: 'lesson_2_4',
    num: '08',
    ktNum: 2,
    prefix: 'KT 2.4',
    thematic_strand: 'Continental Rivalry, Castles & Imperial Collapse',
    title: 'KT 2.4: Richard, John, Chateau Gaillard & the Loss of Normandy, 1194–1204',
    enquiry: 'Why did Richard build Chateau Gaillard to save Normandy, and why did John lose both in 1204?',
    datesBadge: '1194–1204',
    topicLabel: 'Key Topic 2: Involvements overseas, 1189–1204',
    specification_anchor:
      '2.4 Richard, John and the loss of Normandy: Competing aims of Richard and John and Philip II in Normandy • Richard and Chateau Gaillard (its cost and importance) • John and the fall of Chateau Gaillard; the loss of Normandy (1204).',
    learning_objective:
      'Compare the competing aims of Richard I, King John, and Philip II in Normandy, explain the extraordinary cost and strategic importance of Chateau Gaillard, and evaluate why John lost Chateau Gaillard and Normandy in 1204.',
    key_individual_id: 'philip_ii_augustus',
    banner_image: '/images/richard_and_john/l08_banner_chateau_gaillard_bastion.jpg',
    banner_caption:
      'Limestone cliff-top curtain walls and cylindrical towers of Château-Gaillard towering above the River Seine at Les Andelys (Wikimedia Commons, CC BY-SA 3.0).',
    bridges: ['Competing Aims', 'Chateau Cost', 'Strategic Shield', 'Siege 1203–04', 'Normandy Lost'],
    recto_graphic: {
      type: 'fortress_triptych',
      title: 'Richard vs John: Continental Aims & Fortress Normandy Triptych (1194–1204)',
      subtitle: 'Compare competing royal aims, £12,000 defensive engineering, and why 1203–04 relief failed.',
    },
    stages: [
      {
        stage: 1,
        date: '1194–1200',
        title: 'Competing Aims: Richard, John & Philip II',
        tag: '🏰 DUCHY OF NORMANDY IN THE BALANCE',
        actor: 'Richard I, King John & Philip II',
        trigger: 'Capetian Drive to the Sea, challenging Plantagenet encirclement of Paris.',
        desc: 'competing aims • Richard and John and Philip II in Normandy • Le Goulet',
        connective:
          'Made the narrow Seine valley between Paris and Rouen Europe’s hottest medieval battleground.',
        question: 'What were the competing aims of Richard, John, and Philip II in Normandy?',
        level_4:
          'Philip II aimed to expel the Plantagenets and take Normandy’s rich ports and Seine trade; Richard aimed to hold every ancestral castle by relentless war; and John aimed initially to buy uneasy peace through the 1200 Treaty of Le Goulet.',
        image: '/images/richard_and_john/ki_philip_ii_augustus.jpg',
        image_alt:
          'Medieval Grandes Chroniques illuminated miniature showing French King Philip II in blue fleur-de-lis surcoat confronting King John wearing red three-lions arms',
        caption:
          'Grandes Chroniques de France miniature picturing King Philip II Augustus (blue fleurs-de-lis) fighting King John (crimson Plantagenet lions) for Normandy (BnF, Public Domain).',
        vss_stat: 'Paris vs Rouen • Le Goulet Truce (1200)',
        vss_html:
          'The <strong>competing aims of Richard and John and Philip II in Normandy</strong> pitted Capetian expansion from Paris against Richard’s iron defence and John’s compromises.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Landing in Normandy in May 1194, Richard fought five relentless years to recover every border town seized during his captivity. At heart lay the <strong>competing aims</strong> of Richard and John and Philip II in Normandy. French King <strong>Philip II</strong> felt trapped inside Paris by Plantagenet provinces; his goal was breaking Angevin power and conquering the Seine Valley.',
          '<span class="para-ref">[1.2]</span> Richard’s aim was simple: yield not one inch of his father’s empire, hammering Philip at Fréteval (1194) and Gisors (1198). Yet John first tried diplomacy in 1199 facing Prince Arthur and empty coffers. Under the May 1200 Treaty of Le Goulet, John paid twenty thousand marks relief, before his rash marriage to Isabella of Angoulême gave Philip a legal excuse to invade.',
        ],
      },
      {
        stage: 2,
        date: '1196–1198',
        title: 'Chateau Gaillard: Cost & Engineering',
        tag: '💰 £12,000 IN TWO YEARS AT LES ANDELYS',
        actor: 'Richard I & Royal Master Masons',
        trigger: 'Spending twelve thousand pounds at Les Andelys on curved stone walls and overhanging galleries.',
        desc: 'Richard and Chateau Gaillard • cost • concentric design • Les Andelys',
        connective:
          'Made Chateau Gaillard a costly engineering masterpiece built in two years to block siege miners.',
        question: 'How much did Chateau Gaillard cost, and why was its design revolutionary?',
        level_4:
          'Ignoring Archbishop of Rouen protests, Richard built Chateau Gaillard beside the Seine at Les Andelys in just two years (1196–98) for roughly £12,000—employing curved concentric stone walls, machicolations, and river chains to defeat mining and siege towers.',
        image: '/images/richard_and_john/l08_b2_gisors_castle_normandy.jpg',
        image_alt:
          'Octagonal stone keep and tall encircling limestone curtain wall of medieval Château de Gisors in Normandy',
        caption:
          'Norman border stronghold of Château de Gisors—lost to France during Richard’s captivity, forcing Richard to construct an even stronger fortress nearby at Les Andelys (CC BY-SA 3.0).',
        vss_stat: '~£12,000 in 2 Years (1196–98) • Concentric Stone',
        vss_html:
          'Richard built <strong>Chateau Gaillard</strong> at staggering <strong>cost</strong> (~£12,000 in two years), pioneering curved walls and concentric wards to guard Normandy.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Having yielded border fortress Gisors earlier during his ransom crisis, Richard built Europe’s finest castle from scratch above a steep limestone cliff overlooking the River Seine. He named it <strong>Chateau Gaillard</strong>, boasting he could hold its walls even if made of butter. Richard personally directed masons across two frantic years between 1196 and 1198.',
          '<span class="para-ref">[2.2]</span> <strong>Richard and Chateau Gaillard</strong> stunned Christendom by their sheer <strong>cost</strong> and genius. English Pipe Rolls record around twelve thousand pounds spent in twenty-four months—twice England’s peacetime castle budget for a decade. Built with concentric baileys, curved scalloped towers deflecting catapult stones, and overhanging stone galleries dropping rocks, it crushed siege miners.',
        ],
      },
      {
        stage: 3,
        date: '1198–1203',
        title: 'Strategic Importance of Chateau Gaillard',
        tag: '🛡️ SHIELD OF ROUEN & SEINE CORRIDOR',
        actor: 'Richard I & Constable Roger de Lacy',
        trigger: 'Seine River Blockade, sealing Normandy’s rich capital Rouen from French river barges.',
        desc: 'Chateau Gaillard importance • Rouen • river chains • launchpad for Paris',
        connective:
          'Held the entire Anglo-Norman duchy secure so long as determined armies manned its river approaches.',
        question: 'Why was Chateau Gaillard strategically important for defending Normandy?',
        level_4:
          'Chateau Gaillard’s importance lay in blocking Philip II’s only direct river and road invasion path down the Seine toward Rouen—Normandy’s capital—while serving simultaneously as Richard’s forward supply base to strike toward Paris.',
        image: '/images/richard_and_john/kt2_cover_chateau_gaillard_seine.jpg',
        image_alt:
          'Wide view of Château-Gaillard’s limestone inner keep and curved bastion standing high above Les Andelys and the River Seine valley',
        caption:
          'Château-Gaillard dominating the bend of the Seine above Les Andelys—blocking river boats heading downstream toward Rouen (CC BY-SA 4.0).',
        vss_stat: 'Shield of Rouen • Both Defensive Lock & Forward Base',
        vss_html:
          'Its <strong>importance</strong> rested on locking the Seine road to <strong>Rouen</strong> while acting as Richard’s forward launching pad against French lands near Paris.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Measuring <strong>Chateau Gaillard’s importance</strong> demands looking at Normandy’s geography on the map. Towering three hundred feet above a tight Seine bend, the fortress linked cliff-top towers with river bridges, stockades, and sunken oak stakes. Those defences blocked French warships completely from sailing downstream toward Normandy’s capital, Rouen.',
          '<span class="para-ref">[3.2]</span> Nor was the fortress merely passive concrete stone. Garrisoned beside a walled riverside new town, Chateau Gaillard acted as Richard’s heavily stocked arsenal and forward cavalry base just forty miles from Paris. So long as its garrison held firm under brave constable <strong>Roger de Lacy</strong>, Philip II dared not leave the fortress intact behind him to march on Rouen.',
        ],
      },
      {
        stage: 4,
        date: 'Sept 1203–March 1204',
        title: 'John & the Fall of Chateau Gaillard',
        tag: '📉 FAILED RELIEF & LATRINE BREACH (1204)',
        actor: 'King John, Roger de Lacy & Philip II',
        trigger: 'King John sailing to England while French climbers scaled a chapel latrine chute in March 1204.',
        desc: 'John and the fall of Chateau Gaillard • 1203–04 siege • Roger de Lacy • relief failure',
        connective:
          'Left French climbers lowering the drawbridge and capturing gallant Roger de Lacy inside Chateau Gaillard.',
        question: 'Why did Chateau Gaillard fall to Philip II in March 1204?',
        level_4:
          'After an uncoordinated two-pronged relief raid ordered by John failed in late 1203, Philip II built siege towers, drained river defences, starved starving townsfolk, and broke in through an unguarded chapel-latrine chute on 6 March 1204.',
        image: '/images/richard_and_john/l08_b4_chinon_castle_loire.jpg',
        image_alt:
          'Long limestone fortress curtain walls and towers of Château de Chinon standing atop a forested ridge above the Vienne River',
        caption:
          'Plantagenet treasury fortress of Chinon Castle overlooking the Loire-Vienne river system—one of the great Continental strongholds overwhelmed alongside Normandy in 1204–05 (CC BY-SA 4.0).',
        vss_stat: '6-Month Siege • Fell 6 March 1204',
        vss_html:
          'Because John bungled relief plans and fled to England, <strong>the fall of Chateau Gaillard</strong> arrived on 6 March 1204 when French soldiers climbed an unguarded chapel window.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Even after Arthur’s disappearance triggered defections, Constable Roger de Lacy’s garrison held Chateau Gaillard heroically from September 1203 through freezing winter. Unfortunately, <strong>John and the fall of Chateau Gaillard</strong> revealed fatal royal blundering. Ordering a night attack by land knights and seventy boats, John mistimed the tide, stranding William Marshal while Philip II destroyed the ships.',
          '<span class="para-ref">[4.2]</span> Remarkably, John soon sailed back to England in December 1203, promising relief that never came. Heartbroken starving refugees expelled from the castle died cold in the ditch between lines while French swimmers burned river barriers, filled the moat, and undermined walls. On 6 March 1204, daring French climbers scaled a chapel latrine chute into the outer court, lowering the drawbridge and capturing gallant Roger de Lacy inside.',
        ],
      },
      {
        stage: 5,
        date: 'June 1204',
        title: 'Why Normandy Fell & Its Consequences (1204)',
        tag: '💔 SOFT-SWORD LOSS OF NORMANDY',
        actor: 'King John, Philip II & English/Norman Barons',
        trigger: 'Surrender of Rouen (June 1204), ending 138 years of Anglo-Norman union.',
        desc: 'loss of Normandy (1204) • Softsword • barons split estates • taxes in England',
        connective:
          'Confined John inside England and created the toxic tax-and-distrust spiral leading directly to 1215.',
        question: 'Why did John lose Normandy in 1204, and how did its loss reshape English politics?',
        level_4:
          'Normandy fell in June 1204 because Philip II commanded richer French taxes, Arthur’s murder shattered Norman barons’ loyalty, and John retreated to England—costing John his continental revenues and trapping him inside England chasing costly reconquest plans.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Causal Collapse & Legacy',
          title: 'Four Reasons for the Loss of Normandy (1204) & Its Shockwaves',
          default_index: 0,
          caption: 'Trace both why Rouen opened its gates in June 1204 and why 1204 triggered crisis inside England.',
          steps: [
            {
              tab_label: '1. Philip’s Money & Siegecraft',
              date: '1200–1204',
              badge: 'French Surge',
              color: '#1d4ed8',
              title: 'Philip II Outspent & Out-Sieged John',
              prose:
                'Growing royal lands inside France now let Philip II match John’s finances while fielding superior engineers, siege miners, and mercenary crossbows.',
            },
            {
              tab_label: '2. Barons’ Disgust & John’s Retreat',
              date: '1203–1204',
              badge: 'Fleeing to England',
              color: '#dc2626',
              title: 'Norman Lords Abandoned a Suspected Murderer',
              prose:
                'After Prince Arthur’s 1203 killing and John’s December 1203 flight home, Norman magnates felt safer swearing homage to winning Philip II, surrendering Rouen on 24 June 1204.',
            },
            {
              tab_label: '3. Shattered Nickname & Lost Cash',
              date: 'Impact on John',
              badge: '‘John Softsword’',
              color: '#b45309',
              title: 'Half the Empire’s Taxes Gone Overnight',
              prose:
                'Mocked across Europe as “Lackland” and “Softsword,” John lost Normandy’s rich customs and estates—putting the entire burden of reconquest taxes squarely onto England.',
            },
            {
              tab_label: '4. Split Nobility Focuses on England',
              date: '1204 Onward',
              badge: 'Forced Choice',
              color: '#059669',
              title: 'Barons Forced to Choose English vs French Homes',
              prose:
                'Philip forced lords to choose one allegiance; Anglo-Norman earls lost ancestral Norman fiefs and stayed permanently focused on English rights, law, and checking John inside England.',
            },
          ],
        },
        vss_img: '/images/richard_and_john/atlas/rj_atlas_era_2_crusade_normandy_1189_1204.svg',
        vss_stat: '24 June 1204 Rouen Falls • John “Softsword”',
        vss_html:
          'With Rouen yielding in June 1204, the <strong>loss of Normandy (1204)</strong> cost John huge revenues, mocked him as “Softsword”, and trapped him inside England.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Once Chateau Gaillard cracked, northern resistance crumpled swiftly. Falaise, Caen, and proud capital Rouen opened their gates by 24 June 1204 as disillusioned Norman magnates abandoned a king hiding across the Channel. Combined with Capetian tax power and Philip’s diplomacy, the <strong>loss of Normandy (1204)</strong> ended 138 years of union.',
          '<span class="para-ref">[5.2]</span> Mocked harshly by chroniclers as ‘John Lackland’ and ‘John Softsword’, John lost half his continental revenues overnight—yet never gave up planning costly invasions to win Normandy back. Forced now to live permanently in England and tax English barons mercilessly for French mercenaries, John’s 1204 catastrophe set the direct fuse toward 1215 rebellion.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: French Poet William the Breton Describing the Fall of Chateau Gaillard (March 1204)',
        type: 'text',
        quote:
          'When food grew scarce, Roger de Lacy drove four hundred weeping townsfolk out into the freezing ditch between walls, where they perished between two armies until Philip took pity. At last brave French soldiers climbed up through a chapel window above the cellar, lowered the bridge, and let our knights storm inside.',
        provenance:
          'Adapted from William the Breton, Philippidos (c1214–24), eyewitness chaplain of King Philip II Augustus at the 1203–04 siege of Chateau Gaillard.',
        question_badge: 'Humanitarian & Siege Proof',
        question: 'What does Source A reveal about both the ruthlessness of medieval siege warfare and why Chateau Gaillard held so long?',
        model_answer:
          'Source A reveals the grim cruelty of siege warfare—expelling four hundred starving civilians into snow—yet shows Roger de Lacy’s castle resisted six months until daring climbers exploited a single chapel window.',
        context:
          'Because Roger de Lacy fought until the final courtyard breach without surrendering early, even conquering Philip II treated him honourably in captivity.',
        discussion_prompt:
          'Compare Philip II’s relentless six-month winter siege with John’s abandonment of Normandy in December 1203—what contrast struck contemporaries?',
      },
      {
        letter: 'B',
        title: 'Source B: Limestone Curtain Walls of Caen Castle in Normandy (Surrendered 1204)',
        type: 'visual',
        image: '/images/richard_and_john/l08_src_b_caen_castle_normandy.jpg',
        image_alt:
          'Broad pale limestone defensive ramparts and flanking towers of medieval Château de Caen in Normandy',
        caption:
          'Limestone curtain walls of William the Conqueror’s ducal castle at Caen in Normandy, surrendered rapidly to Philip II once John withdrew to England in 1204 (CC BY-SA 4.0).',
        provenance:
          'Ducal limestone fortress walls at Caen—major Norman treasury and judicial capital abandoned to French forces without prolonged resistance in May 1204 (CC BY-SA 4.0).',
        question_badge: 'Source Inference',
        question: 'Why did mighty stone fortresses like Caen in Source B yield so quickly after Chateau Gaillard fell in 1204?',
        model_answer:
          'Even immense stone walls like Caen’s could not fight without hope of a relief army: once King John fled home and Arthur’s murder destroyed trust, garrisons and townsfolk preferred quick surrender over pointless ruin.',
        context:
          'Following Caen and Rouen’s surrender, John held onto only the Channel Islands—which remain linked to the Crown down to today.',
        discussion_prompt:
          'Why did holding strong stone castles depend just as much on royal morale and baronial loyalty as on thick masonry?',
      },
      {
        letter: 'C',
        title: 'Source C: Chronicler Gervase of Canterbury on Why John Lost Baronial Loyalty (1203–04)',
        type: 'text',
        quote:
          'When Norman lords came begging John to march against Philip’s siege engines, he lingered behind locked doors with his young queen at Rouen, feasting late into morning and murmuring “Let them take what I shall win back in a single day.” Hearing such careless boasts, barons rode straight over to Philip’s camp.',
        provenance:
          'Adapted from Canterbury monastic chronicles (c1205), reflecting English horror at John’s sluggishness before sailing back in December 1203.',
        question_badge: 'Reliability & Bias',
        question: 'Evaluate how carefully a historian must read Gervase of Canterbury’s criticism in Source C.',
        model_answer:
          'While hostile English monks likely exaggerated John’s laziness into mocking bedroom scenes, their account preserves genuine shock among contemporaries over how completely John lost nerve and failed to relieve loyal Norman commanders in late 1203.',
        context:
          'Notice how Pipe Rolls actually prove John did try assembling funds and relief boats in autumn 1203—yet mistrusted too many Norman barons to gamble on pitched battle.',
        discussion_prompt:
          'If John feared Norman treachery in 1203 because of Arthur’s murder, did John’s own paranoia become a self-fulfilling prophecy?',
      },
      {
        letter: 'D',
        title: 'Source D: Normandy Exchequer Accounts for Building Chateau Gaillard (1196–98)',
        type: 'text',
        quote:
          'To the works of the Rock of Andelys and new fortress: paid for lime, quarried stone, river iron chains, timber bailey palisades, master masons, and three thousand ditch diggers across twenty-four months—roughly forty-six thousand Angevin pounds (circa twelve thousand English pounds sterling).',
        provenance:
          'Summarised from surviving Normandy Exchequer Rolls (1197–98) audited under King Richard I during Chateau Gaillard’s construction.',
        question_badge: 'Financial Evidence',
        question: 'How does Source D illustrate Richard I’s financial priorities in defending Normandy against Philip II?',
        model_answer:
          'Spending £12,000 in just two years—over ten times normal castle repairs—proves Richard regarded locking the Seine River against Paris as worth draining every silver reserve from England and Normandy.',
        context:
          'Richard actually built Chateau Gaillard across church lands owned by the Archbishop of Rouen, shrugging off an episcopal interdict until Rome brokered land compensation.',
        discussion_prompt:
          'Did building Chateau Gaillard justify its massive £12,000 cost if it fell inside seven years of Richard’s death?',
      },
      {
        letter: 'E',
        title: 'Source E: King Philip II’s Charter Confirming Liberties of Rouen Merchants (June 1204)',
        type: 'text',
        quote:
          'Because the citizens of Rouen yielded their gates peacefully to our royal justice after John failed to rescue them within thirty days, Philip by God’s grace confirms all ancient trade privileges down the Seine and wine customs toward England so long as they remain loyal Frenchmen.',
        provenance:
          'Adapted from Philip II Augustus’s June 1204 surrender agreement at Rouen guaranteeing merchant privileges under French rule.',
        question_badge: 'Causation & Diplomacy',
        question: 'How does Source E show why Philip II succeeded in winning Normandy so smoothly in 1204?',
        model_answer:
          'Philip wisely paired crushing siege pressure with generous civic bribes—protecting Rouen merchants’ wealth and ancient rights cleanly if they deserted absentee King John, making peaceful surrender far more attractive than bloody defiance.',
        context:
          'Only after waiting the full chivalric thirty days promised for John’s rescue—and seeing zero English sails—did Rouen’s Mayor open the city gates.',
        discussion_prompt:
          'Why did the loss of Normandy in 1204 make life harder for King John inside England during 1205–15?',
      },
    ],
    vocab: [
      { term: 'Treaty of Le Goulet', definition: 'May 1200 peace treaty in which John paid Philip II 20,000 marks relief and surrendered border towns to protect his French titles.' },
      { term: 'Isabella of Angoulême', definition: 'Wealthy southern French heiress whose rash 1200 marriage to John broke her betrothal to Hugh de Lusignan, giving Philip II war grounds.' },
      { term: 'Chateau Gaillard', definition: 'Revolutionary £12,000 concentric cliff fortress built by Richard I in 1196–98 at Les Andelys overlooking the River Seine.' },
      { term: 'Concentric castle', definition: 'Fortress built with multiple layered stone curtain walls one inside another so attackers breaching an outer ring faced higher inner fire.' },
      { term: 'Machicolation', definition: 'Overhanging stone wall gallery with floor openings letting defenders drop rocks or boiling liquids directly onto castle miners below.' },
      { term: 'Roger de Lacy', definition: 'Loyal Constable of Chester who commanded Chateau Gaillard heroically through six brutal winter months until its March 1204 breach.' },
      { term: 'River blockade', definition: 'Fortified wooden bridge, sunken oak stakes, and chains spanning the Seine beneath Chateau Gaillard to stop French boats reaching Rouen.' },
      { term: 'Rouen surrender', definition: 'Opening of Normandy’s capital gates to Philip II on 24 June 1204 after zero rescue fleet arrived from King John.' },
      { term: 'Capetian dynasty', definition: 'Royal house of France led by King Philip II Augustus from Paris, enriched by taking Normandy in 1204.' },
      { term: 'John Softsword', definition: 'Bitter chronicler nickname mocking King John after his failure to save Chateau Gaillard and Normandy in 1204.' },
    ],
    vocab_cloze_text:
      'After John signed the [Treaty of Le Goulet] and married [Isabella of Angoulême], the [Capetian dynasty] under Philip II invaded. Despite Richard’s £12,000 [Concentric castle] at [Chateau Gaillard] featuring [Machicolation] defences and a Seine [River blockade], Constable Roger de Lacy fell in March 1204. The [Rouen surrender] earned King John the name John Softsword.',
    do_now: [
      { stage: 1, question: 'Which Austrian duke captured disguised King Richard I near Vienna in December 1192?', answer: 'Duke Leopold V of Austria', explanation: 'Leopold sought revenge after Acre’s banner insult (KT 2.3).' },
      { stage: 2, question: 'How many silver marks did Holy Roman Emperor Henry VI demand as Richard I’s ransom?', answer: '150,000 marks (around £100,000)', explanation: 'Equal to double annual Crown income (KT 2.3).' },
      { stage: 3, question: 'Which two groups inside England helped pay the 1193 ransom through altar chalices and raw wool?', answer: 'Cathedral churches (plate) and Cistercian abbeys (a year’s wool clip)', explanation: 'Alongside 25% taxes on laymen’s incomes and goods (KT 2.3).' },
      { stage: 4, question: 'Which castle did Richard capture from Prince John’s rebels within three days in March 1194?', answer: 'Nottingham Castle', explanation: 'Swift victory ended John’s 1193 rebellion cleanly (KT 2.3).' },
      { stage: 5, question: 'What city in Normandy had already heard dark rumours of Prince Arthur’s murder by April 1203?', answer: 'Rouen', explanation: 'Arthur vanished in John’s custody at Rouen Castle (KT 1.2).' },
    ],
    quiz: [
      { stage: 1, q: 'Why was King Philip II of France determined to conquer Normandy between 1194 and 1204?', options: ['Plantagenet provinces choked French access to the Channel and threatened Paris itself', 'Normandy owed no knight service', 'He wanted English chalk cliffs', 'Rome commanded it'], a: 'Plantagenet provinces choked French access to the Channel and threatened Paris itself', explanation: 'As feudal overlord of French lands, Philip aimed to shatter Angevin dominance.' },
      { stage: 1, q: 'What did John surrender in May 1200 under the Treaty of Le Goulet to buy temporary peace?', options: ['20,000 marks relief, border castles in Normandy, and loyalty tributes to Philip II', 'London and York', 'Half of Ireland', 'His English crown'], a: '20,000 marks relief, border castles in Normandy, and loyalty tributes to Philip II', explanation: 'Paying 20,000 marks earned short peace before John’s rash marriage blew it apart.' },
      { stage: 1, q: 'Which rash personal decision by King John gave Philip II an excuse to forfeit John’s French fiefs in 1202?', options: ['Marrying heiress Isabella of Angoulême—already engaged to French noble Hugh de Lusignan—and ignoring Philip’s feudal summons', 'Sailing to Jerusalem', 'Invading Rome', 'Freeing Arthur'], a: 'Marrying heiress Isabella of Angoulême—already engaged to French noble Hugh de Lusignan—and ignoring Philip’s feudal summons', explanation: 'Refusing Philip’s feudal court gave France legal justification for war.' },
      { stage: 1, q: 'How had Richard I previously responded to Philip II’s aims in Normandy between 1194 and 1199?', options: ['Relentless warfare—defeating Philip at Fréteval and Gisors and winning back lost castles', 'Surrendering Rouen without a battle', 'Paying Philip £100,000 to leave', 'Retiring to Westminster'], a: 'Relentless warfare—defeating Philip at Fréteval and Gisors and winning back lost castles', explanation: 'Richard spent five aggressive years locking down his French border.' },
      { stage: 2, q: 'Approximately how much did Richard I spend building Chateau Gaillard across just two years (1196–98)?', options: ['£800', 'Around £12,000 (twice England’s whole decade castle budget)', '£500,000', 'Zero silver'], a: 'Around £12,000 (twice England’s whole decade castle budget)', explanation: 'Pipe Rolls reveal ~£12,000 spent—a colossal medieval engineering budget.' },
      { stage: 2, q: 'What pioneering defensive features protected Chateau Gaillard’s stone walls?', options: ['Three concentric rings of scalloped curved walls and overhanging machicolations', 'Shallow earthen ditches without towers', 'Timber palisades only', 'Glass windows'], a: 'Three concentric rings of scalloped curved walls and overhanging machicolations', explanation: 'Curved surfaces deflected stone projectiles and eliminated blind spots for miners.' },
      { stage: 2, q: 'Why did Archbishop Walter of Rouen temporarily lay an Interdict on Richard in 1196 over Les Andelys?', options: ['Richard seized church land atop the Seine cliff without Rouen Cathedral’s advance permission', 'Richard missed Sunday Mass', 'Soldiers drank wine in chapel', 'He refused to speak French'], a: 'Richard seized church land atop the Seine cliff without Rouen Cathedral’s advance permission', explanation: 'Richard later compensated the Archbishop generously with rich silver manors.' },
      { stage: 2, q: 'What sarcastic boast did Richard I supposedly make about Chateau Gaillard’s strength?', options: ['He could hold it even if its walls were made of butter', 'It would melt before winter', 'French boys could climb it daily', 'It cost one shilling'], a: 'He could hold it even if its walls were made of butter', explanation: 'Richard’s confidence captured his pride in his ‘saucy castle’. ' },
      { stage: 3, q: 'Which vital Angevin city lay directly downstream along the Seine protected by Chateau Gaillard?', options: ['Rouen (Normandy’s capital)', 'Westminster', 'Vienna', 'Bouvines'], a: 'Rouen (Normandy’s capital)', explanation: 'Every river barge from Paris to Rouen passed directly beneath Chateau Gaillard’s cliffs.' },
      { stage: 3, q: 'Beyond blocking Philip II’s river fleet, what offensive strategic value did Chateau Gaillard hold?', options: ['It acted as a heavily stocked forward supply depot barely forty miles from Paris', 'It guarded Channel ports at Dover', 'It housed England’s Exchequer cloth', 'It sent wool to Flanders'], a: 'It acted as a heavily stocked forward supply depot barely forty miles from Paris', explanation: 'From Les Andelys, Richard threatened the Vexin frontier and Paris directly.' },
      { stage: 3, q: 'Who served loyally as constable defending Chateau Gaillard during the desperate 1203–04 siege?', options: ['Roger de Lacy', 'William Marshal', 'Robert FitzWalter', 'Hubert Walter'], a: 'Roger de Lacy', explanation: 'Roger de Lacy’s six-month stand earned admiration even from French chroniclers.' },
      { stage: 3, q: 'How did defenders physically block the River Seine itself underneath the castle rock?', options: ['By linking a fortified bridge, sunken stakes, and iron chains across the water', 'By building stone dams', 'By parking English ships on land', 'With archers standing in mud'], a: 'By linking a fortified bridge, sunken stakes, and iron chains across the water', explanation: 'River obstacles prevented French barges landing supplies safely near the cliffs.' },
      { stage: 4, q: 'Why did King John’s 1203 relief attempt at Chateau Gaillard end in disaster?', options: ['His land column and seventy river supply boats missed timing in the tide, so French forces crushed the lone boats', 'Richard I returned to stop him', 'Roger de Lacy opened the front gate', 'Boats froze in mid-July'], a: 'His land column and seventy river supply boats missed timing in the tide, so French forces crushed the lone boats', explanation: 'Complex night coordination collapsed when strong river currents delayed the barges.' },
      { stage: 4, q: 'What did King John crucially do in December 1203 while Chateau Gaillard still held out?', options: ['He sailed back to England and never returned with a rescue army', 'He led thirty thousand knights to Paris', 'He signed Magna Carta', 'He bribed Philip II successfully'], a: 'He sailed back to England and never returned with a rescue army', explanation: 'John’s flight devastated Norman morale as garrison food ran out.' },
      { stage: 4, q: 'How did French knights finally break into Chateau Gaillard’s inner courtyard on 6 March 1204?', options: ['By climbing up through a chapel latrine chute above a cellar and lowering the drawbridge', 'By digging under the ocean', 'After Roger de Lacy switched sides', 'By starving for three years'], a: 'By climbing up through a chapel latrine chute above a cellar and lowering the drawbridge', explanation: 'One unguarded stonework weakness turned the tide after six months of battering.' },
      { stage: 4, q: 'What grim humanitarian tragedy unfolded outside Chateau Gaillard’s walls during winter 1203–04?', options: ['Roger de Lacy expelled four hundred starving villagers, many dying between armies in winter cold', 'Normandy suffered an earthquake', 'French soldiers starved to death', 'York burnt'], a: 'Roger de Lacy expelled four hundred starving villagers, many dying between armies in winter cold', explanation: 'Siege desperation spared mouths inside while condemning unarmed townsfolk outside.' },
      { stage: 5, q: 'When did Normandy’s proud capital Rouen open its gates to King Philip II?', options: ['24 June 1204', '15 June 1215', '12 July 1191', '19 October 1216'], a: '24 June 1204', explanation: 'After waiting thirty days for help from John, Rouen surrendered cleanly.' },
      { stage: 5, q: 'How did the 1203 murder of Prince Arthur speed up John’s loss of Normandy in 1204?', options: ['Disgusted Breton and Norman barons saw John as treacherous and willingly swapped loyalty to Philip II', 'Arthur escaped and crowned himself in Rouen', 'Richard I forgave Philip II', 'England ran out of wool'], a: 'Disgusted Breton and Norman barons saw John as treacherous and willingly swapped loyalty to Philip II', explanation: 'Arthur’s death robbed John of noble support across his western provinces.' },
      { stage: 5, q: 'What harsh nicknames did angry critics pin onto King John after the 1204 loss of Normandy?', options: ['‘Lackland’ and ‘John Softsword’', '‘Lionheart’', '‘Alter Rex’', '‘The Protector’'], a: '‘Lackland’ and ‘John Softsword’', explanation: 'Losing Normandy humiliated a king already dubbed Lackland in youth.' },
      { stage: 5, q: 'Why did the 1204 loss of Normandy indirectly cause England’s 1215 Magna Carta crisis?', options: ['Robbed of Norman revenues, John stayed inside England taxing English barons brutally for failed reconquest wars', 'Philip II ruled London directly', 'Barons wanted Normandy handed to Rome', 'England stopped using silver coins'], a: 'Robbed of Norman revenues, John stayed inside England taxing English barons brutally for failed reconquest wars', explanation: 'England became John’s sole revenue target and constant political residence.' },
    ],
    tasks: {
      recto_focus: 'Normandy Fortress Triptych & Paper 2B Q4(c) Essay (Loss of Normandy 1204)',
      exam_focus: '16m How Far Agree (Q4c)',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two features of Richard I’s fortress of Chateau Gaillard (1196–98). [4 marks]',
        feature1_model:
          'One feature was its pioneering concentric stone design overlooking the Seine at Les Andelys. Built for roughly £12,000 in two years, curved scalloped towers deflected catapult missiles while eliminating blind spots for miners.',
        feature2_model:
          'A second feature was its strategic blockade protecting Rouen. Overhanging stone machicolations rained stones downward while river stakes and chains stopped French warships forty miles outside Paris.',
      },
      q4c: {
        question: '‘King John lost Normandy in 1204 mainly because of his own military mistakes.’ How far do you agree? [16 marks]',
        stimulus: ['John’s failure to relieve Chateau Gaillard (1203–04)', 'The strengths of King Philip II of France'],
        tier_l1:
          'John made big mistakes like failing to relieve Chateau Gaillard in 1203 and sailing home to England. Also Philip II was rich and cunning, and barons hated John after Arthur died. John’s own faults mattered most.',
        tier_l2:
          'John’s military and political mistakes definitely mattered greatly: his late-1203 night rescue at Les Andelys collapsed in missed timing, and sailing back to England in December 1203 abandoned Roger de Lacy and disgusted Norman towns. However, Philip II’s growing Capetian treasury, engineering skill, diplomatic bribes at Rouen, and baronial outrage over Prince Arthur’s 1203 murder also forced Normandy’s fall.',
        tier_l4:
          '<p>There is strong evidence that King John’s own errors crippled Normandy’s defence between 1202 and 1204. Despite possessing England’s strong financial machine and inheriting Richard’s £12,000 shield fortress at Chateau Gaillard, John alienated French vassals by snatching Isabella of Angoulême and refusing Philip II’s feudal summons. Worse, his autumn 1203 night relief operation on the Seine failed through tangled coordination, and his stunning retreat across the Channel in December 1203 convinced loyal Norman garrisons that no royal army was coming to save them.</p><p>However, John’s mistakes interacted directly with the surging strength and cunning of King Philip II Augustus. Having spent twenty years modernising French royal revenues around Paris, Philip now fielded massive siege engines, skilful miners, and paid mercenaries able to starve Chateau Gaillard across six brutal winter months and crack its outer defences through a chapel latrine chute in March 1204—before winning over towns like Rouen through generous merchant charters.</p><p>Finally, political mistrust triggered by the April 1203 murder of Prince Arthur fatally eroded Normandy from within. Norman and Breton barons preferred swearing homage to steady Philip II rather than risking battle for a king suspected of stabbing his sixteen-year-old nephew. Overall, therefore, while Philip’s growing wealth and siegecraft posed a formidable challenge that even Richard would have struggled to outspend, John’s political blunders—slaying Arthur and retreating home—delivered Normandy straight into French hands.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the single most decisive cause of the loss of Normandy in June 1204?',
      corners: [
        { label: 'John’s 1203 Retreat', summary: 'Bungling the Seine relief attack and sailing home broke Norman garrisons’ will to resist.' },
        { label: 'Murder of Arthur (1203)', summary: 'Killing his teenage nephew drove Breton and Norman barons straight into Philip II’s camp.' },
        { label: 'Philip II’s Growing Power', summary: 'Richer Capetian Paris revenues, superior siege miners, and generous town charters.' },
        { label: 'Isabella Marriage Fiasco', summary: 'Provoking the Lusignans in 1200 handed Philip II the legal excuse to declare war.' },
      ],
    },
    standoff: {
      prompt: 'Was Chateau Gaillard worth its colossal £12,000 building cost to England and Normandy?',
      leftSide: {
        title: 'Masterpiece Shield While Richard Lived',
        points: [
          'Locked the Seine corridor tightly for seven years and held Philip II back through winter 1203–04.',
          'Roger de Lacy held off France’s entire royal army for six months until betrayed by one latrine window.',
          'Proved Angevin engineers led Europe in concentric stone design.',
        ],
      },
      rightSide: {
        title: 'Ruinously Expensive Failure Once Richard Died',
        points: [
          '£12,000 drained English tax reserves desperately needed later when John faced inflation.',
          'No stone fortress could survive indefinitely once John abandoned relief operations in 1203.',
          'Its March 1204 fall proved baronial loyalty mattered far more than clever masonry.',
        ],
      },
    },
  },
];

module.exports = { KT2_LESSONS };
