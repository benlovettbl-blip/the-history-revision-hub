/**
 * Key Topic 3 Lesson Data (Lessons 9–12)
 * Pearson Edexcel GCSE (9–1) History Paper 2 Option B2: The reigns of King Richard I and King John, 1189–1216
 */

const KT3_LESSONS = [
  {
    id: 'lesson_3_1',
    num: '09',
    ktNum: 3,
    prefix: 'KT 3.1',
    thematic_strand: 'Church, Crown & Papal Power',
    title: 'KT 3.1: King John, Pope Innocent III & the Interdict, 1205–13',
    enquiry: 'Why did King John quarrel with the Papacy, and how did the Interdict affect everyday life?',
    datesBadge: '1205–1213',
    topicLabel: 'Key Topic 3: King John’s downfall, 1205–16',
    specification_anchor:
      '3.1 The dispute with the Papacy: Causes of the dispute • The Interdict and its impact on everyday life • The significance of the reconciliation between John and Innocent III.',
    learning_objective:
      'Explain the causes of King John’s dispute with the Papacy, analyse the spiritual and practical impact of the 1208–13 Interdict on everyday life, and evaluate the significance of John’s reconciliation with Pope Innocent III.',
    key_individual_id: 'innocent_iii',
    banner_image: '/images/richard_and_john/l09_banner_canterbury_christ_church_gate.jpg',
    banner_caption:
      'Towering late-twelfth-century Corona ("Becket’s Crown") eastern turrets of Canterbury Cathedral, the archbishopric over which King John and Pope Innocent III fought between 1205 and 1213 (CC BY-SA 4.0).',
    bridges: ['Canterbury Clash', '1208 Interdict', 'Churchless Years', 'Excommunicated King', 'Dover Surrender'],
    recto_graphic: {
      type: 'spiral_escalation',
      title: 'Papacy vs Crown Escalation Spiral (1205–1213)',
      subtitle: 'Track each clash between John and Innocent III from Canterbury’s vacancy to the 1213 Dover settlement.',
    },
    stages: [
      {
        stage: 1,
        date: '1205–1207',
        title: 'Causes of the Canterbury Dispute',
        tag: '⛪ RIVAL ARCHBISHOP CLAIMS',
        actor: 'King John & Pope Innocent III',
        trigger: 'Death of Archbishop Hubert Walter in July 1205, sparking rival elections at Canterbury.',
        desc: 'dispute with the Papacy • Stephen Langton • Canterbury election',
        connective:
          'Turned a local church election into a head-on clash over who ruled English bishops.',
        question: 'What caused King John’s dispute with Rome after July 1205?',
        level_4:
          'After Hubert Walter died in 1205, Canterbury monks elected Reginald in secret while John pushed John de Gray; Pope Innocent III rejected both men and chose English scholar Stephen Langton in 1207, which John furiously refused.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Succession Clash',
          title: 'How Two Rival Elections Triggered a Papal Crisis',
          default_index: 0,
          caption: 'Step through the three rival candidates for Canterbury between 1205 and 1207.',
          steps: [
            {
              tab_label: '1. The Monks’ Secret Pick',
              date: 'Summer 1205',
              badge: 'Sub-Prior Reginald',
              color: '#0284c7',
              title: 'Canterbury Monks Act Alone',
              prose:
                'Fearing royal meddling after Hubert Walter’s death, younger Canterbury monks secretly chose their sub-prior Reginald at midnight and rushed him to Rome for papal blessing.',
            },
            {
              tab_label: '2. John’s Loyal Ally',
              date: 'December 1205',
              badge: 'John de Gray',
              color: '#b91c1c',
              title: 'The King Forces His Own Candidate',
              prose:
                'Outraged at being bypassed, John marched to Canterbury and intimidated the monks into electing his trusted servant and Bishop of Norwich, John de Gray, who managed royal finances.',
            },
            {
              tab_label: '3. Rome’s Compromise Choice',
              date: 'June 1207',
              badge: 'Stephen Langton',
              color: '#7c3aed',
              title: 'Innocent III Consecrates Langton',
              prose:
                'Pope Innocent III quashed both flawed elections in Rome and consecrated distinguished English theologian Stephen Langton—sparking fury from John, who barred Langton from landing.',
            },
          ],
        },
        vss_stat: 'July 1205 Vacancy • Stephen Langton 1207',
        vss_html:
          'The <strong>dispute with the Papacy</strong> broke out after two rival Canterbury elections led <strong>Innocent III</strong> to impose <strong>Stephen Langton</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> When Archbishop Hubert Walter died in July 1205, King John expected to pick a loyal servant for Canterbury as his father and brother had done. Yet younger monks secretly elected their sub-prior Reginald, while John pressured older monks into choosing his treasurer, Bishop John de Gray of Norwich.',
          '<span class="para-ref">[1.2]</span> Both delegations appealed to Rome, triggering a sharp <strong>dispute</strong> with the Papacy. Rejecting both rivals, assertive Pope Innocent III chose respected English scholar <strong>Stephen Langton</strong> in 1207. John saw an imposed outsider as an insult to Crown rights, seized Canterbury’s wealth, and expelled the monks.',
        ],
      },
      {
        stage: 2,
        date: 'March 1208',
        title: 'The Papal Interdict Falls on England',
        tag: '🔔 CHURCH DOORS LOCKED SHUT',
        actor: 'Pope Innocent III & English Parish Priests',
        trigger: 'John’s refusal to admit Stephen Langton after repeated papal warnings.',
        desc: 'Interdict • implications for everyday life • closed churches',
        connective:
          'Silenced church bells across the realm to turn anxious English Christians against their king.',
        question: 'How did the 1208 Interdict affect everyday life across England?',
        level_4:
          'During the Interdict, parish church bells fell silent, regular Mass and public weddings stopped, and the dead could not be buried in consecrated churchyards—leaving ordinary families terrified for their souls.',
        image: '/images/richard_and_john/l09_b2_medieval_church_bell_tower.jpg',
        image_alt:
          'Weathered Norman stone doorway of Romsey Abbey, typical of English abbey churches closed to normal services during the 1208 Interdict',
        caption:
          'Carved Romanesque abbey doorway at Romsey Abbey in Hampshire; across England from March 1208, church doors stood shut against normal public worship under the Interdict (CC BY-SA 4.0).',
        vss_stat: '23 March 1208 • Six Years Without Bells',
        vss_html:
          'Under the 1208 <strong>Interdict</strong>, bells fell silent and normal sacraments ceased, hitting medieval <strong>everyday life</strong> through fear of Hell.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Determined to break royal defiance, <strong>Pope Innocent III</strong> laid an <strong>Interdict</strong> on England and Wales in March 1208. Across thousands of parishes, church bells stopped ringing and altar candles stayed unlit. Regular Sunday Mass, public weddings, and church-door funerals abruptly halted for more than five years.',
          '<span class="para-ref">[2.2]</span> To pious medieval villagers, the implications for everyday life felt terrifying. Only emergency infant baptisms and dying confessions remained allowed, while corpses had to be laid silently in unconsecrated ditches or hedgerows. Many families genuinely feared loved ones’ souls risked eternal torment unless their stubborn king submitted to Rome.',
        ],
      },
      {
        stage: 3,
        date: '1208–1211',
        title: 'John Strikes Back & Excommunication',
        tag: '💰 SEIZED LANDS & EXILE',
        actor: 'King John & English Bishops',
        trigger: 'Bishops proclaiming the Interdict before fleeing abroad to France.',
        desc: 'excommunication • royal confiscations • papal showdown',
        connective:
          'Poured over £100,000 of confiscated church rents straight into John’s war treasury.',
        question: 'How did King John respond to the Interdict and his 1209 excommunication?',
        level_4:
          'John confiscated estates belonging to bishops who obeyed the Interdict—raising roughly £100,000 from vacant sees—ignored his 1209 excommunication, and even suppressed Welsh and Irish rebellions while Rome’s bishops sat in exile.',
        image: '/images/richard_and_john/ki_pope_innocent_iii.jpg',
        image_alt:
          'Thirteenth-century fresco portrait at Subiaco showing Pope Innocent III wearing the conical papal tiara and pallium',
        caption:
          'Thirteenth-century fresco portrait of Pope Innocent III at the Monastery of Sacro Speco, Subiaco; he excommunicated King John in November 1209 after royal officials seized bishoprics across England (Public Domain).',
        vss_stat: 'Nov 1209 Excommunication • £100k Seized',
        vss_html:
          'Rather than yield, John seized Church revenues during his 1209 <strong>excommunication</strong> and waited out five years of papal defiance.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Remarkably, the Interdict did not bring John quickly to his knees. Instead, he ordered sheriffs to confiscate the estates of every bishop and monk who closed churches, letting clergy starve unless they bought royal protection back. Vacant bishoprics poured roughly £100,000 of unexpected cash into John’s treasure chests.',
          '<span class="para-ref">[3.2]</span> In November 1209, Innocent III escalated by declaring John personally excommunicated—cut off from Christian fellowship. Only Bishop Peter des Roches of Winchester stayed openly at court. Free from Church spending limits, John crushed Irish and Welsh rivals in 1210–11, proving wealthy defiance could survive papal fury for years.',
        ],
      },
      {
        stage: 4,
        date: '1212–1213',
        title: 'Reconciliation at Dover',
        tag: '👑 ENGLAND BECOMES A PAPAL FIEF',
        actor: 'King John & Papal Legate Pandulf',
        trigger: 'Innocent III threatening deposition and backing Philip II’s French invasion plan.',
        desc: 'reconciliation with Innocent III • Pandulf • papal vassal',
        connective:
          'Swapped bitter papal hostility for Rome’s mighty diplomatic shield just as barons plotted revolt.',
        question: 'Why did John surrender to Pope Innocent III at Dover in May 1213?',
        level_4:
          'By 1213 John faced baronial plots at home and a papal-backed French invasion fleet under Philip II, so he accepted Stephen Langton, promised church compensation, and knelt to Papal Legate Pandulf as Rome’s feudal vassal.',
        image: '/images/richard_and_john/l09_b4_john_crown_pandulf_1213.jpg',
        image_alt:
          'Medieval chronicle illustration depicting King John kneeling to surrender England’s royal crown into the hands of Papal Legate Pandulf',
        caption:
          'Historical painting illustrating May 1213 at Dover, where John resigned England and Ireland to Pope Innocent III through legate Pandulf before receiving them back as papal fiefs (Public Domain).',
        vss_stat: 'May 1213 • 1,000 Marks Yearly Tribute',
        vss_html:
          'To stop a papal-backed French invasion, John achieved <strong>reconciliation with Innocent III</strong> at Dover in May 1213 by making England a papal fief.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> By early 1213, royal luck turned sour. Word reached London that English barons were plotting John’s murder while Innocent III threatened to depose him and bless <strong>King Philip II</strong> for a holy invasion across the Channel. Faced with double ruin, John moved swiftly to outmanoeuvre France.',
          '<span class="para-ref">[4.2]</span> On 15 May 1213 at Temple Ewell near Dover, John knelt before papal envoy <strong>Pandulf</strong> and achieved dramatic <strong>reconciliation with Innocent III</strong>. He accepted Stephen Langton as Archbishop and promised full repayment of seized Church money. Formally, John surrendered England and Ireland to Rome, receiving them back as papal fiefs for 1,000 marks yearly.',
        ],
      },
      {
        stage: 5,
        date: '1213–1215',
        title: 'Significance of the Papal Settlement',
        tag: '🛡️ DIPLOMATIC TRIUMPH OR HUMILIATION?',
        actor: 'Pope Innocent III, John & Stephen Langton',
        trigger: 'Innocent III commanding Philip II to halt his French invasion fleet.',
        desc: 'significance of reconciliation • papal overlord • annulled Magna Carta',
        connective:
          'Won John Rome’s decisive backing against Philip II and rebellious barons alike.',
        question: 'What was the political significance of John’s submission to Rome?',
        level_4:
          'Reconciliation instantly blocked Philip II’s 1213 invasion and later obliged Innocent III to annul Magna Carta and excommunicate English rebels—though proud chroniclers mocked John as Rome’s rent-paying servant.',
        image: '/images/richard_and_john/atlas/rj_atlas_era_3_interdict_barons_war_1205_16.svg',
        image_alt:
          'Custom geographic atlas mapping Dover, Canterbury, Northampton, Runnymede, Lincoln, and Rochester during the 1205–1216 crisis',
        caption:
          'Custom Geographic Era Atlas tracing John’s 1213 submission at Dover near Canterbury alongside the 1215–16 baronial war corridors across southern and eastern England (Hub Vector Map).',
        vss_stat: 'Invasion Halted • Papal Shield Won',
        vss_html:
          'The <strong>significance of reconciliation</strong> was huge: it stopped France’s 1213 invasion and made Rome John’s loyal defender during the 1215 crisis.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Though English chroniclers later sneered that John had turned a proud kingdom into Rome’s rent-paying tenant, the <strong>significance of reconciliation</strong> proved strategically decisive. Legate Pandulf immediately crossed to Boulogne and ordered King Philip II to abandon his invasion fleet. Meanwhile, English ships smashed grounded French transports at Damme.',
          '<span class="para-ref">[5.2]</span> Long term, becoming the Pope’s sworn feudal vassal gave John a powerful legal protector. Even though Stephen Langton himself later mediated baronial complaints, Pope Innocent III fiercely defended his royal vassal in 1215—declaring Magna Carta void and threatening rebellious barons with excommunication.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Chronicler Roger of Wendover on the Impact of the 1208 Interdict (c1230s)',
        type: 'text',
        quote:
          'Every church office ceased in England save only confession, communion of the dying, and the baptism of infants; and the bodies of the dead were carried outside cities and towns and buried like dogs in ditches and wayside fields without prayers or priests.',
        provenance:
          'Adapted from St Albans chronicler Roger of Wendover, Flowers of History (written c1230s from earlier monastic notes).',
        question_badge: 'Everyday Impact',
        question: 'What does Source A reveal about how the 1208 Interdict disrupted ordinary people’s daily lives?',
        model_answer:
          'Source A reveals intense spiritual disruption and grief, as everyday sacraments ended and families had to bury dead relatives in unconsecrated ditches without priests or Christian funeral prayers.',
        context:
          'Historians note that some isolated monasteries kept whispering quiet services behind locked doors, yet ordinary parishioners felt abandoned.',
        discussion_prompt:
          'Why might a St Albans monk writing years later emphasise burials in ditches “like dogs” when describing John’s quarrel with Rome?',
      },
      {
        letter: 'B',
        title: 'Source B: Contemporary Account of John’s Seizure of Church Wealth (1208)',
        type: 'text',
        quote:
          'King John sent his sheriffs into every bishopric and abbey to take all lands, corn, and livestock into royal custody, leaving each priest scarcely enough bread to live on, while clergy who refused to hold services saw their goods sold off at market.',
        provenance:
          'Synthesised from contemporary royal Pipe Roll records and the Barnwell Annals covering 1208–1209.',
        question_badge: 'Cause & Consequence',
        question: 'How does Source B explain why the Interdict initially made King John richer rather than weaker?',
        model_answer:
          'Source B shows that by ordering sheriffs to seize estates and harvest incomes from silent monasteries and absent bishops, John converted the Church dispute into roughly £100,000 of extra royal income.',
        context:
          'This extra Church windfall briefly let John avoid asking Parliament-style baronial councils for national taxes between 1208 and 1212.',
        discussion_prompt:
          'Why did seizing Church silver solve John’s money problem temporarily while deepening hatred among clergy and barons?',
      },
      {
        letter: 'C',
        title: 'Source C: Lincoln Cathedral Cloisters & Chapter House, Seat of Stephen Langton’s Church Allies (13th Century)',
        type: 'visual',
        image: '/images/richard_and_john/l09_src_c_stephen_langton_seal.jpg',
        image_alt:
          'Aerial photograph of Lincoln Cathedral gothic chapter house and cloisters where English bishops and canons met during the 1205–15 crises',
        caption:
          'Gothic Chapter House and cloisters of Lincoln Cathedral, one of the great English cathedral churches whose leaders backed Stephen Langton and later received a prized copy of Magna Carta (CC BY-SA 4.0).',
        provenance:
          'Lincoln Cathedral Chapter House & Cloisters (early thirteenth century), home to cathedral clergy aligned with Archbishop Stephen Langton (CC BY-SA 4.0).',
        question_badge: 'Source Inference',
        question: 'How does Source C help historians understand why Stephen Langton mattered inside English Church resistance?',
        model_answer:
          'Great cathedral centres like Lincoln’s Chapter House united educated English bishops and canons around Langton’s call for royal respect of ancient Church liberties and fair law.',
        context:
          'When Langton returned to England in July 1213, he wept with joy at Winchester before pressing John to swear Henry I’s old Coronation Charter of good government.',
        discussion_prompt:
          'Why did Stephen Langton urge English barons to read old royal charters rather than rely solely on Pope Innocent III?',
      },
      {
        letter: 'D',
        title: 'Source D: King John’s Charter of Submission at Dover (15 May 1213)',
        type: 'text',
        quote:
          'For the remission of our sins and of our free will, we offer and yield to God and to our Lord Pope Innocent III the whole kingdom of England and the whole kingdom of Ireland, to hold them henceforth from Rome as a feudal vassal paying one thousand marks sterling yearly.',
        provenance:
          'Official Latin charter issued by King John at Temple Ewell near Dover (15 May 1213).',
        question_badge: 'Author’s Purpose',
        question: 'Why did John describe his surrender in Source D as a voluntary gift “of our free will”?',
        model_answer:
          'Framing submission as devout generosity masked John’s military panic over Philip II’s French invasion fleet while publicly binding Pope Innocent III to protect England as papal property.',
        context:
          'Within days of this charter, Papal Legate Pandulf ordered Philip II in France to call off his cross-Channel invasion immediately.',
        discussion_prompt:
          'Was John’s Dover submission a humiliating defeat or a clever diplomatic stroke against France and rebellious barons?',
      },
      {
        letter: 'E',
        title: 'Source E: Worcester Cathedral Tomb Effigy of King John (Carved c1230s)',
        type: 'visual',
        image: '/images/richard_and_john/ki_king_john_effigy.jpg',
        image_alt:
          'Purbeck marble carved tomb effigy of King John holding a sword with royal crown inside Worcester Cathedral',
        caption:
          'Purbeck marble tomb effigy of King John inside Worcester Cathedral, flanked by figures of two local English bishops as though seeking final spiritual safety (CC BY 2.0).',
        provenance:
          'Sculpted dark Purbeck marble effigy above King John’s grave in Worcester Cathedral choir (CC BY 2.0).',
        question_badge: 'Cross-Referencing',
        question: 'What does King John’s choice of burial place in Source E suggest about his real attitude toward Church faith?',
        model_answer:
          'Choosing Worcester Cathedral beside Saxon saints Wulfstan and Oswald shows that despite his ruthless five-year clash with Innocent III, John still shared conventional medieval dread for his soul’s salvation.',
        context:
          'John’s five-year defiance of excommunication convinced hostile monks like Matthew Paris that he cared nothing for God, yet his frantic 1213 surrender and Worcester burial tell a subtler story.',
        discussion_prompt:
          'How far do Sources D and E together challenge chroniclers who claimed King John was an atheist?',
      },
    ],
    vocab: [
      { term: 'Papacy', definition: 'The office and central government of the Pope in Rome as spiritual and legal head of Western Christendom.' },
      { term: 'Pope Innocent III', definition: 'Forceful Pope (1198–1216) who placed England under Interdict, accepted John as a vassal in 1213, and annulled Magna Carta.' },
      { term: 'Stephen Langton', definition: 'English theologian chosen by Innocent III as Archbishop of Canterbury in 1207 who later mediated Magna Carta.' },
      { term: 'Interdict', definition: 'A papal sanction suspending public church services, weddings, bells, and consecrated burials across a kingdom.' },
      { term: 'Excommunication', definition: 'Formal expulsion of an individual from the Church’s sacraments and Christian society until repentance.' },
      { term: 'Pandulf', definition: 'Italian papal envoy who received John’s crown and oath of vassalage at Dover in May 1213.' },
      { term: 'Papal fief', definition: 'A territory held under feudal loyalty to the Pope, giving England papal protection for 1,000 marks yearly.' },
      { term: 'Deposition', definition: 'A papal decree stripping a defiant king of his crown and releasing his subjects from loyalty oaths.' },
      { term: 'Peter des Roches', definition: 'Powerful Poitevin Bishop of Winchester and chief justiciar who stayed fiercely loyal to John during the Interdict.' },
      { term: 'Reconciliation', definition: 'Restoration of peaceful relations—sealed in May 1213 when John accepted Langton and knelt to Rome.' },
    ],
    vocab_cloze_text:
      'John’s bitter clash with the [Papacy] began when [Pope Innocent III] named [Stephen Langton] to Canterbury. When John barred him, the 1208 [Interdict] silenced church bells and led to royal [Excommunication], while only [Peter des Roches] stood firmly at court. Facing threat of Deposition, John sought [Reconciliation] with envoy Pandulf in 1213 by making England a [Papal fief].',
    do_now: [
      { stage: 1, question: 'In which June 1204 setback did King John lose Normandy’s wealthy capital?', answer: 'The surrender of Rouen to King Philip II on 24 June 1204', explanation: 'Rouen opened its gates after Chateau Gaillard fell in March (KT 2.4).' },
      { stage: 2, question: 'What harsh financial measure did John impose on English Jews at Bristol in 1210?', answer: 'The 66,000-mark Bristol Tallage', explanation: 'John squeezed royal wards brutally to pay for his planned French wars (KT 1.4).' },
      { stage: 3, question: 'Who built the concentric fortress of Chateau Gaillard above the River Seine?', answer: 'King Richard I between 1196 and 1198', explanation: 'It guarded Rouen until Philip II captured it in March 1204 (KT 2.4).' },
      { stage: 4, question: 'Which battle in September 1191 proved Richard I’s infantry and cavalry could defeat Saladin?', answer: 'The Battle of Arsuf (7 September 1191)', explanation: 'Strict marching discipline crushed Saladin’s ambush (KT 2.2).' },
      { stage: 5, question: 'Why was Richard I’s 100,000-mark German ransom raised so rapidly in 1193–94?', answer: 'Hubert Walter and Eleanor of Aquitaine collected a heavy national tax on goods, church silver, and feudal aid', explanation: 'It stripped churches of chalices and taxed a quarter of goods (KT 2.3).' },
    ],
    quiz: [
      { stage: 1, q: 'Which Archbishop’s death in July 1205 triggered King John’s eight-year quarrel with the Papacy?', options: ['Hubert Walter', 'Thomas Becket', 'Baldwin of Canterbury', 'William Marshal'], a: 'Hubert Walter', explanation: 'Hubert Walter had smoothly balanced Crown service and Canterbury’s prestige.' },
      { stage: 1, q: 'Whom did King John pressure Canterbury monks into electing in late 1205?', options: ['His loyal adviser Bishop John de Gray of Norwich', 'Sub-prior Reginald', 'King Philip II’s brother', 'Earl Robert FitzWalter'], a: 'His loyal adviser Bishop John de Gray of Norwich', explanation: 'John wanted an obedient royal administrator running Canterbury.' },
      { stage: 1, q: 'Who was chosen in Rome in 1207 by Pope Innocent III as England’s new Archbishop of Canterbury?', options: ['Stephen Langton', 'Pandulf Verraccio', 'Peter des Roches', 'Geoffrey fitz Peter'], a: 'Stephen Langton', explanation: 'Innocent III consecrated English Paris theologian Stephen Langton over both flawed candidates.' },
      { stage: 1, q: 'Why did King John refuse to let Archbishop Stephen Langton land in England?', options: ['He believed a king had the right to approve English bishops and feared a Paris-trained outsider', 'Langton came from Scotland', 'Richard I’s will banned him', 'Barons hated Langton'], a: 'He believed a king had the right to approve English bishops and feared a Paris-trained outsider', explanation: 'Traditional Norman-Angevin kings jealously guarded bishoprics as key patronage.' },
      { stage: 2, q: 'On what date did Pope Innocent III impose the Papal Interdict across England and Wales?', options: ['March 1208', 'June 1215', 'October 1216', 'July 1190'], a: 'March 1208', explanation: 'The Interdict ran from March 1208 until finally lifted in July 1214.' },
      { stage: 2, q: 'Which church services were strictly banned across England during the 1208–13 Interdict?', options: ['Normal public Mass, church weddings, ringing bells, and burials in consecrated churchyards', 'Only royal crown-wearings', 'Paying parish taxes', 'Monks eating bread'], a: 'Normal public Mass, church weddings, bells, and burials in consecrated churchyards', explanation: 'Only emergency baptisms for newborns and confession for the dying stayed legal.' },
      { stage: 2, q: 'Where were ordinary villagers often forced to bury dead relatives during the Interdict?', options: ['Silently in ditches, fields, or unconsecrated churchyard edges without priests', 'Inside Westminster Abbey', 'At Runnymede', 'Across the English Channel'], a: 'Silently in ditches, fields, or unconsecrated churchyard edges without priests', explanation: 'Denial of Christian funeral rites terrified medieval families.' },
      { stage: 2, q: 'Why did Innocent III choose an Interdict rather than immediately declaring war?', options: ['To turn devout ordinary English people and nobles against John’s stubborn rule', 'Because Rome lacked parchment', 'To help John invade Wales', 'To cancel the Saladin Tithe'], a: 'To turn devout ordinary English people and nobles against John’s stubborn rule', explanation: 'Pressuring John through ordinary people’s fear of Hell was Rome’s classic lever.' },
      { stage: 3, q: 'How did King John turn the early years of the Interdict into a huge financial windfall?', options: ['His sheriffs confiscated bishoprics and monastic lands, collecting around £100,000 in Church cash', 'He sold London Bridge', 'Pope Innocent III paid him', 'French merchants sent gold'], a: 'His sheriffs confiscated bishoprics and monastic lands, collecting around £100,000 in Church cash', explanation: 'Church revenues filled royal coffers as most English bishops fled into French exile.' },
      { stage: 3, q: 'What extra personal punishment did Innocent III pronounce on King John in November 1209?', options: ['Personal excommunication, cutting him off from Christian sacraments', 'Loss of Normandy', 'Death sentence at Rochester', 'A new Magna Carta'], a: 'Personal excommunication, cutting him off from Christian sacraments', explanation: 'Excommunication theoretically banned Christians from serving or dining with John.' },
      { stage: 3, q: 'Which powerful royal bishop stayed openly loyal beside John throughout his excommunication?', options: ['Bishop Peter des Roches of Winchester', 'Archbishop Stephen Langton', 'Bishop Hugh of Lincoln', 'Sub-prior Reginald'], a: 'Bishop Peter des Roches of Winchester', explanation: 'Poitevin administrator Peter des Roches ran royal business despite papal pressure.' },
      { stage: 3, q: 'What happened to Church authority during 1210–11 before John yielded?', options: ['John campaigned boldly in Ireland and Wales, showing royal force could ignore papal anger temporarily', 'All castles collapsed', 'John fled to Cyprus', 'Philip II conquered Kent'], a: 'John campaigned boldly in Ireland and Wales, showing royal force could ignore papal anger temporarily', explanation: 'Military success masked growing anger inside England until 1212.' },
      { stage: 4, q: 'What dangerous double threat forced John to settle quickly with Innocent III in May 1213?', options: ['Baronial assassination plots at home combined with Innocent III backing Philip II’s French invasion plan', 'A second Crusade to Jerusalem', 'Scottish armies burning Dover', 'A shortage of sheep wool'], a: 'Baronial assassination plots at home combined with Innocent III backing Philip II’s French invasion plan', explanation: 'John could not fight disloyal barons and a crusading French fleet simultaneously.' },
      { stage: 4, q: 'At which Kent venue did John kneel before Papal Legate Pandulf on 15 May 1213?', options: ['Temple Ewell near Dover', 'Runnymede Meadow', 'Lincoln Cathedral', 'Newark Castle'], a: 'Temple Ewell near Dover', explanation: 'John waited near Dover’s coast where his invasion defence army stood mustered.' },
      { stage: 4, q: 'What annual tribute did John agree to pay Rome after surrendering England and Ireland as papal fiefs?', options: ['1,000 marks sterling each year', '100,000 marks once', 'One silver penny per sheep', 'Fifty French ships'], a: '1,000 marks sterling each year', explanation: 'Paying feudal tribute sealed England’s formal link as a papal vassal state.' },
      { stage: 4, q: 'What promise did John make regarding exiled English clergy during the 1213 reconciliation?', options: ['To welcome Stephen Langton home safely and compensate bishops for seized Church revenues', 'To close every monastery forever', 'To exile Peter des Roches', 'To abolish knight service'], a: 'To welcome Stephen Langton home safely and compensate bishops for seized Church revenues', explanation: 'Clerical restitution took months of hard bargaining before the Interdict lifted in 1214.' },
      { stage: 5, q: 'What immediate diplomatic triumph did John win within days of submitting at Dover in May 1213?', options: ['Pandulf ordered Philip II to cancel France’s planned invasion of England', 'Philip II handed Normandy back', 'Rebels surrendered Northampton', 'Saladin died'], a: 'Pandulf ordered Philip II to cancel France’s planned invasion of England', explanation: 'Once England became papal property, Philip II lost Rome’s legal excuse to invade.' },
      { stage: 5, q: 'How did the English navy follow up John’s diplomatic coup later in May 1213?', options: ['Sailing across to Flanders to burn and capture Philip II’s grounded invasion fleet at Damme', 'Bombarding Rome', 'Crossing to Acre', 'Dismantling Dover Castle'], a: 'Sailing across to Flanders to burn and capture Philip II’s grounded invasion fleet at Damme', explanation: 'Earl William Longespée smashed over three hundred French supply vessels at Damme.' },
      { stage: 5, q: 'How did John’s 1213 reconciliation with Innocent III directly help the king in August 1215?', options: ['As papal overlord, Innocent III angrily annulled Magna Carta and threatened rebels with excommunication', 'Innocent III marched into London with cavalry', 'Rome paid England’s baronial debts', 'Stephen Langton jailed Robert FitzWalter'], a: 'As papal overlord, Innocent III angrily annulled Magna Carta and threatened rebels with excommunication', explanation: 'John’s papal alliance gave him vital spiritual and legal backing against Runnymede.' },
      { stage: 5, q: 'Why did later monastic chroniclers nonetheless criticise John’s 1213 Dover settlement?', options: ['They felt surrendering the crown for yearly rent humiliated England’s royal independence', 'They wanted England ruled from Normandy', 'They disliked silver pennies', 'They favoured Philip II’s taxes'], a: 'They felt surrendering the crown for yearly rent humiliated England’s royal independence', explanation: 'English pride stung at bowing to Rome, even though it tactically saved John’s throne.' },
    ],
    tasks: {
      recto_focus: 'Papacy Escalation Spiral & Paper 2B Q4(b) Explain Why John Reconciled with Rome',
      exam_focus: '12m Explain Why (Q4b)',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two features of the Papal Interdict imposed on England between 1208 and 1213. [4 marks]',
        feature1_model:
          'One feature was the suspension of regular public worship across parishes. Church bells stayed silent, altar Mass stopped, and priests could no longer perform normal public weddings.',
        feature2_model:
          'A second feature was the restriction of burials and sacraments. Only dying confession and emergency infant baptism remained permitted, while ordinary corpses were buried silently outside consecrated churchyards.',
      },
      q4b: {
        question: 'Explain why King John reconciled with Pope Innocent III in May 1213. [12 marks]',
        stimulus: ['Fear of a French invasion by Philip II', 'The 1212 baronial assassination plot'],
        tier_l1:
          'John made peace because Philip II had ships ready to invade England with the Pope’s blessing. Also John’s own barons hated him and plotted to kill him in 1212.',
        tier_l2:
          'First, Philip II’s invasion fleet threatened to conquer England once Innocent III offered papal backing for deposing John. Second, discovering the 1212 baronial assassination plot convinced John he could not trust English nobles in battle. Third, making England a papal fief won Rome’s protection against both enemies.',
        tier_l4:
          '<p>First, the immediate threat of a French invasion backed by Rome forced King John to act decisively. By spring 1213, Pope Innocent III had exhausted patience after five years of Interdict and threatened John with deposition, encouraging King Philip II of France to assemble a massive fleet and army at Boulogne. Reconciling through Pandulf immediately deprived Philip of papal authority to attack.</p><p>Second, growing domestic rebellion proved John could no longer rely on united English loyalty. Following the summer 1212 assassination plot led by Robert FitzWalter and Eustace de Vesci during a Welsh campaign, John feared his own English barons might desert him if a French crusading army landed on Kent shores.</p><p>Finally, diplomatic calculation turned surrender into an unexpected shield. By offering England and Ireland as papal fiefs for 1,000 marks yearly and welcoming Stephen Langton, John transformed his most dangerous enemy—Innocent III—into a feudal protector sworn to oppose rebels and French invaders alike.</p>',
      },
    },
    four_corners: {
      prompt: 'Who gained the greater long-term victory from the 1205–13 Canterbury dispute?',
      corners: [
        { label: 'Pope Innocent III', summary: 'Forced England to accept Stephen Langton and bow as a 1,000-mark papal vassal state.' },
        { label: 'King John', summary: 'Pocketed £100k during the Interdict, stopped Philip II’s 1213 fleet, and gained papal cover.' },
        { label: 'English Church & Langton', summary: 'Won compensation and defended Church freedom against royal election bullying.' },
        { label: 'Nobody — Barons Paid', summary: 'Ordinary families suffered years without sacraments while John’s tax demands enraged nobles.' },
      ],
    },
    standoff: {
      prompt: 'Was King John’s May 1213 submission to Pope Innocent III a cowardly surrender or a brilliant tactical masterstroke?',
      leftSide: {
        title: 'Tactical Masterstroke Saving His Crown',
        points: [
          'Instantly forced Philip II to halt his French invasion fleet without fighting.',
          'Allowed English ships to smash grounded French transports at Damme weeks later.',
          'Bound Innocent III to back John against English rebels in 1215.',
        ],
      },
      rightSide: {
        title: 'Humiliating Surrender of Royal Independence',
        points: [
          'Turned free kings of England into rent-paying vassals of Rome.',
          'Failed to silence angry chroniclers or win genuine trust from English barons.',
          'Brought Stephen Langton home—the very archbishop who helped draft Magna Carta.',
        ],
      },
    },
  },

  {
    id: 'lesson_3_2',
    num: '10',
    ktNum: 3,
    prefix: 'KT 3.2',
    thematic_strand: 'Baronial Grievance, Bouvines & Revolt',
    title: 'KT 3.2: Worsening Relations, Financial Impositions & Rebellion, 1204–15',
    enquiry: 'Why did relations between King John and his barons collapse so catastrophically between 1204 and May 1215?',
    datesBadge: '1204–1215',
    topicLabel: 'Key Topic 3: King John’s downfall, 1205–16',
    specification_anchor:
      '3.2 Worsening relations with the barons: Reasons for worsening relations with the barons, including financial impositions, fines and John’s arbitrary power • The plot of 1212 • The impact of the failure to regain Normandy in 1214.',
    learning_objective:
      'Analyse how financial impositions, punishing fines, and John’s arbitrary power poisoned baronial relations, explain the 1212 plot, and assess why the 1214 failure to regain Normandy triggered armed revolt.',
    key_individual_id: 'robert_fitzwalter',
    banner_image: '/images/richard_and_john/l10_banner_battle_of_bouvines_1214.jpg',
    banner_caption:
      'French royal knights shattering King John’s allied northern army at the Battle of Bouvines in July 1214, sealing the collapse of his plan to reconquer Normandy (Public Domain).',
    bridges: ['Crushing Fines', 'Arbitrary Power', '1212 Plot', 'Bouvines Failure', 'March on London'],
    recto_graphic: {
      type: 'baronial_pressure_cooker',
      title: 'The Baronial Pressure Cooker: Three Drivers of Revolt (1204–1215)',
      subtitle: 'Connect money extraction, arbitrary royal justice, and military failure at Bouvines.',
    },
    stages: [
      {
        stage: 1,
        date: '1204–1214',
        title: 'Financial Impositions & Crushing Fines',
        tag: '💸 SCUTAGES, RELIEFS & DEBTS',
        actor: 'King John & English Barons',
        trigger: 'Eleven heavy scutages and massive inheritance reliefs to fund Norman reconquest plans.',
        desc: 'financial impositions • fines • scutage • feudal reliefs',
        connective:
          'Drained noble estates across England while offering zero battlefield victories in return.',
        question: 'How did financial impositions and fines worsen John’s relations with the barons?',
        level_4:
          'Stuck inside England after 1204, John demanded eleven scutages, huge inheritance reliefs such as Geoffrey de Mandeville’s 20,000 marks, and massive court fines—pushing indebted barons close to ruin.',
        image: '/images/richard_and_john/l10_b1_bramber_medieval_castle.jpg',
        image_alt:
          'Tall flint and stone curtain wall and battlements of Framlingham Castle in Suffolk, seat of rebellious Bigod earls',
        caption:
          'High twelfth-century curtain walls of Framlingham Castle in Suffolk, stronghold of Earl Roger Bigod, one of the East Anglian barons squeezed by royal scutages and debts before 1215 (CC BY-SA 4.0).',
        vss_stat: '11 Scutages • 20,000-Mark Relief',
        vss_html:
          'After 1204, growing <strong>financial impositions</strong> and punishing <strong>taxation</strong> to raise money for war drove barons into open rebellion by 1215.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before 1204, Angevin kings shared tax burdens between wealthy Normandy and England. Trapped inside England after losing Rouen, John relied on growing <strong>financial impositions</strong> and heavy <strong>taxation</strong> to raise money for war with France. Across sixteen years he demanded eleven fierce <strong>scutages</strong> plus the record 1207 tax on moveables.',
          '<span class="para-ref">[1.2]</span> Worse still were crushing <strong>financial impositions</strong> and arbitrary feudal <strong>fines</strong>. John charged young heir Geoffrey de Mandeville an outrageous 20,000 marks simply to marry an heiress, and demanded 7,000 marks from Nicholas de Stuteville. Keeping barons permanently trapped in Crown debt turned loyal landlords into desperate men with nothing left to lose.',
        ],
      },
      {
        stage: 2,
        date: '1204–1212',
        title: 'John’s Arbitrary Power & Suspicion',
        tag: '⚖️ HOSTAGES, STARVATION & FAVOURITES',
        actor: 'King John, Poitevin Favourites & William de Braose',
        trigger: 'John demanding nobles’ sons as hostages and starving Maud de Braose to death.',
        desc: 'arbitrary power • Poitevin favourites • de Braose • injustice',
        connective:
          'Convinced nobles that law no longer protected their castles, families, or lives.',
        question: 'How did John’s arbitrary power terrify barons by 1210?',
        level_4:
          'John ruled through arbitrary power: seizing barons’ castles without trial, taking their children as hostages, promoting hated foreign favourites like Peter des Roches, and starving William de Braose’s wife and son in 1210.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Rule Without Law',
          title: 'Four Faces of King John’s Arbitrary Power',
          default_index: 0,
          caption: 'Explore the royal abuses that barons later outlawed inside Magna Carta.',
          steps: [
            {
              tab_label: '1. Justice Sold & Withheld',
              date: 'Royal Courts',
              badge: 'Bribed Verdicts',
              color: '#b45309',
              title: 'Punishing Fines & Sold Justice',
              prose:
                'John personally sat beside judges, sold favourable legal verdicts to the highest bidder, and froze barons’ estates whenever his royal whim shifted against a family.',
            },
            {
              tab_label: '2. Child Hostages & De Braose',
              date: '1208–1210',
              badge: 'Corfe Dungeon',
              color: '#b91c1c',
              title: 'Starvation of Maud de Braose',
              prose:
                'When former favourite William de Braose fell behind on a huge 40,000-mark debt, John seized his wife Maud and eldest son and starved them to death inside Corfe or Windsor cells.',
            },
            {
              tab_label: '3. Foreign Mercenaries',
              date: '1204–1215',
              badge: 'Poitevin Advisors',
              color: '#0284c7',
              title: 'Bypassing Native English Earls',
              prose:
                'Distrusting English nobles, John handed key sheriffdoms, castles, and wardships to ruthless foreign soldiers from Poitou and Touraine such as Gerard d’Athée and Fawkes de Bréauté.',
            },
          ],
        },
        vss_stat: '1210 De Braose Tragedy • Foreign Sheriffs',
        vss_html:
          '<strong>John’s arbitrary power</strong>—taking child hostages, elevating foreign sheriffs, and starving Maud de Braose—made noble families fear for their lives.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Money hurt barons’ pockets, yet <strong>John’s arbitrary power</strong> terrified their households. Ruling like a suspicious tyrant, John seized castles without judgement by peers and coerced heiresses into marrying his foreign Poitevin captains. Worse, he forced noblemen to hand over young sons as court hostages to guarantee good behaviour.',
          '<span class="para-ref">[2.2]</span> One cruelty shocked every lord in Britain. Former royal favourite William de Braose fell behind on an impossible fine, and his outspoken wife Maud hinted John had murdered Prince Arthur. Royal troops hunted them down in 1210, starving Maud and her son William inside dungeon cells.',
        ],
      },
      {
        stage: 3,
        date: 'Summer 1212',
        title: 'The Plot of 1212',
        tag: '🗡️ SECRET MURDER CONSPIRACY',
        actor: 'Robert FitzWalter, Eustace de Vesci & Welsh Princes',
        trigger: 'John ordering barons to muster at Nottingham for a Welsh punitive campaign.',
        desc: 'plot of 1212 • Robert FitzWalter • Eustace de Vesci • treason',
        connective:
          'Revealed for the first time that discontent had turned into active treason to kill the king.',
        question: 'What was the plot of 1212, and what did it reveal about John’s rule?',
        level_4:
          'During John’s 1212 Welsh campaign, Robert FitzWalter and northern baron Eustace de Vesci secretly plotted to murder him or hand him to the Welsh; tipped off, John cancelled the campaign, hanged Welsh hostages, and forced both leaders into exile.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Chain of Conspiracy',
          title: 'From 1212 Treason Plot to Bouvines Disaster (1212–1214)',
          default_index: 0,
          caption: 'Follow how the failed 1212 plot set up the final explosion after July 1214.',
          steps: [
            {
              tab_label: '1. August 1212 Warning',
              date: 'Nottingham Feast',
              badge: 'Secret Letters',
              color: '#b91c1c',
              title: 'Whispers of Assassination',
              prose:
                'While John planned to crush Llywelyn of Gwynedd, urgent warnings from Scotland and Joan of Wales revealed his own barons planned to slay him in Wales.',
            },
            {
              tab_label: '2. Flight & Royal Revenge',
              date: 'Autumn 1212',
              badge: 'Ringleaders Flee',
              color: '#b45309',
              title: 'FitzWalter and De Vesci Exile',
              prose:
                'Suspicious of every knight, John hanged twenty-eight Welsh boy hostages at Nottingham and dismantled conspirators’ castles, while Robert FitzWalter and Eustace de Vesci fled to France.',
            },
            {
              tab_label: '3. Gamble on One Big Victory',
              date: '1213–1214',
              badge: 'All or Nothing',
              color: '#1e3a5f',
              title: 'John Needs Normandy Back',
              prose:
                'Realising fear alone could not hold England indefinitely, John staked everything on an expensive 1214 continental coalition to crush Philip II and silence critics forever.',
            },
          ],
        },
        vss_stat: 'August 1212 • 28 Hostages Hanged',
        vss_html:
          'The <strong>plot of 1212</strong> exposed baronial plans to assassinate John in Wales, forcing <strong>Robert FitzWalter</strong> and <strong>Eustace de Vesci</strong> to flee abroad.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Resentment erupted into hidden treason through the <strong>plot of 1212</strong> while John mustered knights at Nottingham that August. Secret letters warned him that Essex lord <strong>Robert FitzWalter</strong> and northern baron Eustace de Vesci led a baronial conspiracy. They planned either to murder John during his Welsh campaign or betray him directly to Welsh spears.',
          '<span class="para-ref">[3.2]</span> Shaken and enraged, John swiftly abandoned the Welsh campaign, hanged twenty-eight young Welsh hostages, and summoned all suspected nobles to give fresh sons as pledges. FitzWalter and de Vesci bolted into French exile, returning in May 1213 only after Pope Innocent III forced pardons as part of John’s Dover settlement.',
        ],
      },
      {
        stage: 4,
        date: '1214',
        title: 'Failure to Regain Normandy & Bouvines',
        tag: '💥 COLLAPSE OF THE GRAND STRATEGY',
        actor: 'King John, Emperor Otto IV & Philip II',
        trigger: 'John’s Poitou army retreating at La Roche-aux-Moines and Philip II crushing John’s allies at Bouvines.',
        desc: 'failure to regain Normandy in 1214 • Battle of Bouvines • 1214 scutage',
        connective:
          'Left John militarily humiliated, bankrupt, and defenceless against northern barons refusing to pay again.',
        question: 'Why did the 1214 failure to regain Normandy trigger open baronial rebellion?',
        level_4:
          'John spent ten years of English taxes hiring German and Flemish allies for a pincer attack on France, yet after John fled Poitou and Philip II smashed Otto IV at Bouvines in July 1214, angry English barons refused his new scutage and armed for revolt.',
        image: '/images/richard_and_john/l10_b4_northampton_barons_march_map.jpg',
        image_alt:
          'Medieval stone curtain walls and White Tower of the Tower of London, capital fortress yielded to rebellious barons in May 1215',
        caption:
          'Tower of London medieval gatehouse and Norman keep; after Bouvines broke royal prestige in 1214, rebellious barons marched through Northampton and Bedford to seize London in May 1215 (Public Domain).',
        vss_stat: '27 July 1214 Bouvines • £40k Wasted',
        vss_html:
          'John’s <strong>failure to regain Normandy</strong> in 1214 wrecked his prestige, sparking open tax refusal and united rebellion.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Between 1213 and 1214, John poured roughly £40,000 of English silver into an ambitious pincer plan to smash France. John landed personally in Poitou to pull Philip II southward. Meanwhile, his German nephew Emperor Otto IV and English Earl William Longespée led an allied northern army toward Paris.',
          '<span class="para-ref">[4.2]</span> Both prongs collapsed utterly in July 1214. Local Poitevin allies deserted John outside La Roche-aux-Moines, and on 27 July Philip II shattered Otto’s northern coalition at the <strong>Battle of Bouvines</strong>. This catastrophic failure to regain Normandy in 1214 meant ten years of punishing taxes had bought nothing—shattering royal fear overnight.',
        ],
      },
      {
        stage: 5,
        date: 'Late 1214–May 1215',
        title: 'From Tax Strike to Armed Revolt',
        tag: '⚔️ THE ARMY OF GOD DEFIES JOHN',
        actor: 'Rebel Barons, Robert FitzWalter & King John',
        trigger: 'John demanding a heavy three-mark scutage from stay-at-home English barons.',
        desc: 'three-mark scutage • Army of God • civil war brink',
        connective:
          'Turned scattered noble resentment into an organised rebel army occupying London by May 1215.',
        question: 'How did defeated baronial resistance erupt into armed revolt by May 1215?',
        level_4:
          'Returning defeated in October 1214, John demanded a massive three-mark scutage; northern and eastern barons flatly refused, formed the ‘Army of God’ under Robert FitzWalter, renounced feudal homage, and entered London in May 1215.',
        image: '/images/richard_and_john/l10_b5_king_john_royal_hunting.jpg',
        image_alt:
          'Fourteenth-century illuminated manuscript painting depicting King John on horseback hunting stags with royal hounds',
        caption:
          'Medieval illumination showing King John riding to hounds; while royal forest laws and arbitrary courts enraged barons, the king tried vainly in spring 1215 to split rebel lords by offering charters (Public Domain).',
        vss_stat: 'May 1215 • London Opened to Rebels',
        vss_html:
          'Ordered to pay yet another scutage in 1214, barons renounced homage under <strong>Robert FitzWalter</strong> and marched unopposed into London in May 1215.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Landing back in England in October 1214, a stubborn John immediately demanded a massive three-mark scutage from every knight who had stayed home. Northern and East Anglian barons led by FitzWalter, de Vesci, and young Geoffrey de Mandeville fought back. They insisted English feudal custom never obliged them to fund doomed wars across southern France.',
          '<span class="para-ref">[5.2]</span> All winter talks failed, even though John desperately took a crusader vow in March 1215 to shield his throne. Calling themselves the Army of God, rebel knights formally renounced homage on 5 May 1215. Soon they besieged Northampton and triumphantly entered sympathetic London on 17 May—cornering John toward Runnymede.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Fine Roll Record of King John’s Feudal Reliefs & Debts (1210–14)',
        type: 'text',
        quote:
          'Geoffrey de Mandeville owes twenty thousand marks to have Isabella of Gloucester to wife with all her lands and fees, to be paid at the King’s pleasure; Nicholas de Stuteville owes ten thousand marks for his brother’s Yorkshire estates; and William FitzAlan’s heir is assessed at ten thousand marks.',
        provenance:
          'Translated extracts from English Chancery Fine Rolls (1210–1214) preserved at The National Archives.',
        question_badge: 'Financial Grievances',
        question: 'How does Source A demonstrate the connection between royal finances and baronial hatred of John?',
        model_answer:
          'Source A proves John charged eye-watering, irregular sums—up to 20,000 marks—simply for heirs to inherit family land or marry, trapping young nobles inside crippling debt directly controlled by royal mercy.',
        context:
          'Under Henry II, feudal reliefs for an earl’s barony normally hovered around £100; John raised them twenty-fold whenever he spotted a rich or vulnerable ward.',
        discussion_prompt:
          'Why could charging £13,333 (20,000 marks) for one marriage buy John short-term cash yet make Geoffrey de Mandeville a lifelong enemy?',
      },
      {
        letter: 'B',
        title: 'Source B: St Albans Chronicle on the Fate of Maud de Braose (1210)',
        type: 'text',
        quote:
          'When King John demanded hostages from William de Braose, his wife Lady Maud answered sharply to the messengers that she would never surrender her sons to a king who had basely slain his own nephew Arthur. For this speech the king’s fury rested not until he starved mother and eldest son together in prison.',
        provenance:
          'Adapted from Roger of Wendover, Flowers of History (recording events of 1208–10).',
        question_badge: 'Arbitrary Power',
        question: 'Why did the treatment of the de Braose family described in Source B terrify other barons?',
        model_answer:
          'Seeing a once-trusted royal favourite’s wife and son starved to death without any trial by their peers proved no noble household was safe from John’s personal vengeance.',
        context:
          'Even the contemporary French anonymous History of William Marshal confirms John placed a raw sheaf of wheat and piece of bacon in their cell so both died slowly.',
        discussion_prompt:
          'How can historians tell the basic de Braose starvation story was true even when written by anti-John monks?',
      },
      {
        letter: 'C',
        title: 'Source C: The Barnwell Chronicler on Northern Barons After the 1214 Failure',
        type: 'text',
        quote:
          'When the king returned empty-handed from Poitou after Bouvines, he demanded an immense scutage from those who had not crossed the sea. Yet the northern knights resisted firmly, saying they owed no service outside Normandy and could barely survive his endless extortions.',
        provenance:
          'Adapted from the Barnwell Chronicle (written near Cambridge c1220s, valued by modern historians as unusually balanced).',
        question_badge: 'Cause & Trigger',
        question: 'According to Source C, how did the 1214 defeat change baronial behaviour compared with 1212?',
        model_answer:
          'Earlier discontents had splintered easily, whereas defeat at Bouvines stripped John of military terror and unified northern barons behind a legal refusal to pay taxes for wasted foreign campaigns.',
        context:
          'Before July 1214, rebels feared John’s army might storm their castles easily; after Bouvines, John returned short of money and soldiers.',
        discussion_prompt:
          'Could Magna Carta ever have happened in 1215 if King John and Otto IV had won the Battle of Bouvines instead?',
      },
      {
        letter: 'D',
        title: 'Source D: Silver Short Cross Penny Minted Under King John (c1205–1216)',
        type: 'visual',
        image: '/images/richard_and_john/l03_b4_john_short_cross_penny.jpg',
        image_alt:
          'Macro photograph of an English hammered silver Short Cross penny struck in King John’s reign still stamped with the name HENRICUS',
        caption:
          'Silver Short Cross penny struck during John’s reign (Public Domain); John’s 1205 recoinage tightened silver standards just before eleven scutages and 1207 taxes drained bullion from baronial coffers.',
        provenance:
          'English silver penny struck during King John’s 1205 Short Cross currency reform (Public Domain).',
        question_badge: 'Source Inference',
        question: 'What does Source D suggest about King John’s financial control despite his unpopularity?',
        model_answer:
          'Maintaining high-purity standardised silver coins across mints shows John inherited an efficient English treasury machine capable of extracting huge cash sums even while barons hated his rule.',
        context:
          'Ironically, inflation across Europe around 1200 forced both John and Philip II to raise unprecedented cash taxes, sharpening conflict with landowning nobles.',
        discussion_prompt:
          'How far were England’s 1215 troubles caused by rising European inflation and war costs rather than John’s personality alone?',
      },
      {
        letter: 'E',
        title: 'Source E: Chronicler Walter of Coventry on the 1212 Plot & Exile (1212–13)',
        type: 'text',
        quote:
          'When King John arrived at Nottingham he learned secretly that some chief barons intended to betray him to the Welsh during battle. Struck with terror, he sent back his English host and trusted thenceforth solely in foreign crossbowmen and hired mercenaries.',
        provenance:
          'Adapted from Walter of Coventry’s Memoriale (drawing on the contemporary Barnwell Annals for 1212).',
        question_badge: 'Reliability & Tone',
        question: 'How does Source E explain the widening gulf between John and English barons after August 1212?',
        model_answer:
          'Source E shows the 1212 assassination plot broke remaining royal confidence completely, driving John to dismiss English knights and surround himself even more tightly with distrusted foreign mercenaries.',
        context:
          'Those same foreign captains—Fawkes de Bréauté and Gerard d’Athée—became prime targets named for expulsion inside Clause 50 of Magna Carta.',
        discussion_prompt:
          'Why did hiring loyal foreign crossbowmen protect John physically in 1212 yet make civil war almost certain by 1215?',
      },
    ],
    vocab: [
      { term: 'Scutage', definition: '“Shield money”—a cash payment collected from knights and barons instead of personal army service.' },
      { term: 'Feudal relief', definition: 'Tax paid to the king by a noble heir to inherit his dead father’s lands and castle.' },
      { term: 'Arbitrary power', definition: 'Royal rule exercised by personal whim or fury without regular custom, trial by peers, or fair law.' },
      { term: 'Poitevin favourites', definition: 'Trusted French captains from Poitou and Touraine whom John made English sheriffs over native nobles.' },
      { term: 'William de Braose', definition: 'Marcher lord ruined by John’s debts whose wife Maud and son were starved to death in royal captivity in 1210.' },
      { term: 'Plot of 1212', definition: 'Secret conspiracy by barons Robert FitzWalter and Eustace de Vesci to kill or betray John during his Welsh campaign.' },
      { term: 'Robert FitzWalter', definition: 'Essex baron exiled after the 1212 plot who later commanded rebel forces as “Marshal of the Army of God”.' },
      { term: 'Battle of Bouvines', definition: 'Decisive 27 July 1214 victory where Philip II crushed John’s German-Flemish allies, dooming Normandy’s recovery.' },
      { term: 'La Roche-aux-Moines', definition: 'Anjou castle where local French allies deserted John in July 1214, ruining the southern half of his French attack.' },
      { term: 'Army of God', definition: 'Self-chosen religious title taken by rebellious English barons who marched on Northampton and London in May 1215.' },
    ],
    vocab_cloze_text:
      'After losing Normandy, John squeezed barons with eleven rounds of [Scutage] and steep sums for a [Feudal relief]. Ruling through [Arbitrary power], he promoted [Poitevin favourites] and starved the family of [William de Braose]. That terror ignited the [Plot of 1212] led by [Robert FitzWalter]. After John stalled at La Roche-aux-Moines and France won the [Battle of Bouvines], rebels formed the Army of God.',
    do_now: [
      { stage: 1, question: 'Whom did Pope Innocent III consecrate as Archbishop of Canterbury in 1207?', answer: 'English theologian Stephen Langton', explanation: 'John’s refusal to admit Langton sparked the 1208 Interdict (KT 3.1).' },
      { stage: 2, question: 'What three church rites stayed open during the 1208–13 Interdict?', answer: 'Emergency infant baptisms, dying confessions, and last communion', explanation: 'Normal Sunday Mass, weddings, and churchyard burials ceased (KT 3.1).' },
      { stage: 3, question: 'Roughly how much money did John extract by confiscating English Church lands during the Interdict?', answer: 'Around £100,000', explanation: 'Vacant bishoprics funded John’s campaigns through 1209–11 (KT 3.1).' },
      { stage: 4, question: 'What did John surrender to Papal Legate Pandulf near Dover on 15 May 1213?', answer: 'England and Ireland, receiving them back as papal fiefs for 1,000 marks yearly', explanation: 'This stopped Philip II’s 1213 invasion (KT 3.1).' },
      { stage: 5, question: 'How did John’s fleet follow up the May 1213 Dover reconciliation?', answer: 'Destroying and capturing Philip II’s anchored invasion fleet at Damme in Flanders', explanation: 'Naval victory gave John confidence to plan his 1214 reconquest (KT 3.1).' },
    ],
    quiz: [
      { stage: 1, q: 'Why did John’s financial pressure inside England sharpen dramatically after June 1204?', options: ['Losing rich Normandy cut royal revenues in half, forcing John to squeeze English barons for money', 'Gold mines opened in Kent', 'Richard I returned alive', 'Barons stopped eating meat'], a: 'Losing rich Normandy cut royal revenues in half, forcing John to squeeze English barons for money', explanation: 'England carried almost the entire burden of reconquest plans.' },
      { stage: 1, q: 'Roughly how many scutages did King John demand across his sixteen-year reign?', options: ['Eleven scutages—almost double Richard’s or Henry II’s rate', 'Only one tiny tax', 'None at all', 'Fifty monthly levies'], a: 'Eleven scutages—almost double Richard’s or Henry II’s rate', explanation: 'Frequent heavy scutages turned an emergency tax into regular extortion.' },
      { stage: 1, q: 'What record 20,000-mark charge revealed John’s misuse of feudal marriage and inheritance dues?', options: ['Geoffrey de Mandeville’s huge payment to marry Isabella of Gloucester', 'A single silver ferry toll', 'Stephen Langton’s church rent', 'York’s bridge tax'], a: 'Geoffrey de Mandeville’s huge payment to marry Isabella of Gloucester', explanation: 'Unpayable debts kept barons permanently intimidated—until revolt broke out.' },
      { stage: 1, q: 'What did John mean when exploiting widows, wards, and feudal reliefs as Crown cash cows?', options: ['Charging vast sums before heirs could claim estates or widows could stay unmarried', 'Cutting taxes for orphans', 'Building village schools', 'Paying knights double'], a: 'Charging vast sums before heirs could claim estates or widows could stay unmarried', explanation: 'Abusing guardianship and inheritance rights was outlawed inside Magna Carta.' },
      { stage: 2, q: 'Why did the 1210 starvation of Maud de Braose and her son outrage English barons?', options: ['John killed a noblewoman and heir in prison without trial by peers', 'Maud had defeated Philip II', 'She belonged to the Knights Templar', 'Cornwall flooded'], a: 'John killed a noblewoman and heir in prison without trial by peers', explanation: 'Even loyal lords saw nobody’s family was safe from royal anger.' },
      { stage: 2, q: 'Which foreign group inside England’s administration did English barons particularly resent?', options: ['John’s trusted Poitevin captains and mercenary sheriffs like Gerard d’Athée and Fawkes de Bréauté', 'Scottish wool merchants', 'Sicilian monks', 'Irish farmers'], a: 'John’s trusted Poitevin captains and mercenary sheriffs like Gerard d’Athée and Fawkes de Bréauté', explanation: 'Foreign captains held royal castles instead of hereditary English earls.' },
      { stage: 2, q: 'What phrase best describes John demanding barons’ sons as pledges and selling court judgements?', options: ['Arbitrary power exercised outside custom and due law', 'Democratic justice', 'Papal Indulgence', 'Royal almsgiving'], a: 'Arbitrary power exercised outside custom and due law', explanation: 'Barons demanded judgment by equals and an end to sold justice.' },
      { stage: 2, q: 'What fatal flaw ruined John’s personal relationship with individual earls despite his hard administrative work?', options: ['Constant suspicion, sudden confiscations, and cruel mocking jokes', 'Speaking only Latin', 'Never travelling north of London', 'Giving away Windsor Castle'], a: 'Constant suspicion, sudden confiscations, and cruel mocking jokes', explanation: 'John travelled tirelessly yet spread fear instead of trust wherever he held court.' },
      { stage: 3, q: 'Who were the two chief noble conspirators behind the summer 1212 assassination plot?', options: ['Robert FitzWalter and Eustace de Vesci', 'William Marshal and Hubert Walter', 'Roger de Lacy and Ranulf of Chester', 'Prince Louis and Pandulf'], a: 'Robert FitzWalter and Eustace de Vesci', explanation: 'Both had personal and political grievances against John and fled to France.' },
      { stage: 3, q: 'Where was King John mustering troops for a Welsh campaign when warnings of the 1212 plot arrived?', options: ['Nottingham', 'Runnymede', 'Rochester', 'Dover'], a: 'Nottingham', explanation: 'At Nottingham Castle, John cancelled his Welsh march and hanged 28 Welsh hostages.' },
      { stage: 3, q: 'How did the two 1212 conspirators regain their English estates in May 1213?', options: ['Pope Innocent III demanded pardons for them as part of John’s Dover reconciliation', 'They defeated John at Lincoln', 'William Marshal paid 50,000 marks', 'Scotland invaded York'], a: 'Pope Innocent III demanded pardons for them as part of John’s Dover reconciliation', explanation: 'Returning pardoned exiles stayed suspicious and led the 1215 revolt.' },
      { stage: 3, q: 'How did the 1212 plot reshape John’s military policy over the next three years?', options: ['It deepened his reliance on foreign mercenaries while driving him to gamble on winning Normandy back', 'He abolished all castles', 'He stopped hiring crossbowmen', 'He crowned Henry III early'], a: 'It deepened his reliance on foreign mercenaries while driving him to gamble on winning Normandy back', explanation: 'Victory in France seemed John’s last chance to regain authority.' },
      { stage: 4, q: 'What was King John’s two-pronged military strategy to regain Normandy in summer 1214?', options: ['John attacked south-west France from Poitou while German-Flemish allies struck Paris from Flanders', 'Sailing directly to Jerusalem', 'Attacking Scotland with Rome’s army', 'Flooding the Seine'], a: 'John attacked south-west France from Poitou while German-Flemish allies struck Paris from Flanders', explanation: 'A pincer assault aimed to stretch Philip II’s army across two fronts.' },
      { stage: 4, q: 'Which fortress in Anjou did John flee from on 2 July 1214 when Poitevin barons refused to fight Prince Louis?', options: ['La Roche-aux-Moines', 'Chateau Gaillard', 'Rochester Castle', 'Dover Keep'], a: 'La Roche-aux-Moines', explanation: 'Local Poitevin knights melted away before French Prince Louis arrived.' },
      { stage: 4, q: 'Which decisive battle on 27 July 1214 shattered John’s northern coalition and ended hopes of regaining Normandy?', options: ['Battle of Bouvines', 'Battle of Acre', 'Battle of Lincoln', 'Battle of Hastings'], a: 'Battle of Bouvines', explanation: 'Philip II’s triumph over Emperor Otto IV and William Longespée settled France’s dominance.' },
      { stage: 4, q: 'Why did the failure to regain Normandy in 1214 prove politically fatal inside England?', options: ['Years of crushing English taxes had been wasted, leaving John broke and mocked as defeat stripped royal fear', 'Barons wanted John to attack Spain immediately', 'Pope Innocent III excommunicated England again', 'London burned completely'], a: 'Years of crushing English taxes had been wasted, leaving John broke and mocked as defeat stripped royal fear', explanation: 'Failure removed any lingering prestige or justification for heavy taxes.' },
      { stage: 5, q: 'Which sudden October 1214 demand triggered united baronial defiance after Bouvines?', options: ['A steep three-mark scutage demanded from nobles who had stayed in England', 'Free grain for London guilds', 'Rebuilding Temple Church', 'Halving knight service'], a: 'A steep three-mark scutage demanded from nobles who had stayed in England', explanation: 'Northern barons argued their feudal duty did not cover Poitou adventures.' },
      { stage: 5, q: 'Why did King John publicly take the Crusader cross in March 1215?', options: ['To win papal protection of his lands and delay rebel knights from attacking a fellow crusader', 'To sail to Egypt that spring', 'Because Saladin invaded France', 'To please Robert FitzWalter'], a: 'To win papal protection of his lands and delay rebel knights from attacking a fellow crusader', explanation: 'Church law shielded any crusader’s kingdom—yet rebels still armed against him.' },
      { stage: 5, q: 'What strategic English town did rebels besiege unsuccessfully before marching via Bedford to seize London?', options: ['Northampton', 'Newark', 'Acre', 'Winchester'], a: 'Northampton', explanation: 'Holding out against rebels at Northampton failed to stop sympathy inside London.' },
      { stage: 5, q: 'Which crucial city opened its gates to Robert FitzWalter’s rebel barons on 17 May 1215?', options: ['London', 'York', 'Bristol', 'Rouen'], a: 'London', explanation: 'Wealthy London merchants backed the barons, forcing John to negotiate at Runnymede.' },
    ],
    tasks: {
      recto_focus: 'Baronial Pressure Cooker Diagram & Paper 2B Q4(c) Essay (Causes of 1215 Revolt)',
      exam_focus: '16m How Far Agree (Q4c)',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two features of King John’s arbitrary power that angered English barons before 1215. [4 marks]',
        feature1_model:
          'One feature was arbitrary punishment without trial by peers. When William de Braose fell into royal debt, John hunted his family down and starved his wife Maud and son to death inside royal prisons in 1210.',
        feature2_model:
          'A second feature was taking noble children as hostages and favouring foreign captains. John forced suspicious lords to hand over sons and appointed Poitevin mercenaries like Gerard d’Athée as powerful local sheriffs.',
      },
      q4c: {
        question: '‘King John’s financial impositions were the main reason why relations with his barons collapsed by May 1215.’ How far do you agree? [16 marks]',
        stimulus: ['Eleven heavy scutages and feudal fines', 'John’s arbitrary power and the 1214 defeat at Bouvines'],
        tier_l1:
          'John charged massive taxes like eleven scutages and huge fines like 20,000 marks. Also he starved the de Braose family and lost at Bouvines in 1214, which made barons rebel.',
        tier_l2:
          'Financial impositions clearly built huge anger over ten years: lost Norman income made John charge eleven scutages, huge reliefs like 20,000 marks for Geoffrey de Mandeville, and harsh debts. Yet John’s arbitrary power—child hostages, foreign sheriffs, and the de Braose murders—sparked hatred and the 1212 plot, while the July 1214 defeat at Bouvines finally triggered open revolt.',
        tier_l4:
          '<p>There is compelling evidence that King John’s financial impositions poisoned noble relations across England after 1204. Robbed of rich Norman tax revenues, John demanded eleven heavy scutages alongside the record 1207 tax on moveables, while charging punishing inheritance reliefs and marriage fines such as Geoffrey de Mandeville’s 20,000 marks. Keeping earls deliberately trapped inside royal debt alienated loyal families who saw England treated purely as a cash machine.</p><p>However, arbitrary royal power turned financial anger into genuine personal terror. Barons endured heavy taxation far more quietly until John’s suspicious cruelty broke feudal trust: demanding nobles’ sons as hostages, promoting hated Poitevin captains to govern counties, selling court verdicts, and starving Maud de Braose and her son in 1210—abuses that directly triggered the 1212 assassination plot before Bouvines even occurred.</p><p>Finally, the 1214 failure to regain Normandy acted as the decisive spark converting hidden resentment into united rebellion. After pouring £40,000 into allies defeated at Bouvines in July 1214, John lost both fear and prestige; when he immediately demanded another three-mark scutage, barons had both motive and confidence to defy him. Therefore, while financial impositions formed the long-term root cause, John’s arbitrary power and 1214 defeat made civil war unavoidable.</p>',
      },
    },
    four_corners: {
      prompt: 'Which grievance weighed heaviest in turning English barons against King John by May 1215?',
      corners: [
        { label: 'Crushing Scutages & Fines', summary: 'Eleven scutages, 20,000-mark marriage reliefs, and endless Crown debts.' },
        { label: 'Arbitrary Justice & Hostages', summary: 'No trial by peers, sold verdicts, and the 1210 de Braose starvation.' },
        { label: '27 July 1214 Bouvines Failure', summary: '£40,000 wasted across ten years with Normandy still lost to Philip II.' },
        { label: 'Poitevin Foreign Sheriffs', summary: 'Bypassing English earls in favour of ruthless foreign mercenary captains.' },
      ],
    },
    standoff: {
      prompt: 'Were England’s rebellious barons fighting mainly for noble justice or protecting their own pockets?',
      leftSide: {
        title: 'Defending Feudal Law & Fair Custom',
        points: [
          'Terrified of arbitrary imprisonment, hostages, and sold justice shown by the de Braose killings.',
          'Archbishop Stephen Langton framed demands around ancient royal Coronation Charters.',
          'Allied with London citizens and clergy for broader legal safeguards.',
        ],
      },
      rightSide: {
        title: 'Shielding Selfish Baronial Pockets',
        points: [
          'Core rebel leaders—FitzWalter, de Vesci, and Mandeville—were deeply indebted to John.',
          'Refusing the 1214 scutage directly protected landowners’ private wallets.',
          'Many lords stayed loyal to John rather than backing rebel northern barons.',
        ],
      },
    },
  },

  {
    id: 'lesson_3_3',
    num: '11',
    ktNum: 3,
    prefix: 'KT 3.3',
    thematic_strand: 'Law, Rebellion & French Invasion',
    title: 'KT 3.3: Magna Carta, Runnymede & the First Barons’ War, 1215–16',
    enquiry: 'Why did Magna Carta fail at Runnymede, and how did the First Barons’ War erupt?',
    datesBadge: '1215–1216',
    topicLabel: 'Key Topic 3: King John’s downfall, 1205–16',
    specification_anchor:
      '3.3 Magna Carta and the First Baron’s War: The events at Northampton, Lincoln and the march on London • Runnymede: the reasons for and key provisions of Magna Carta • The outbreak of the Barons’ War, including the siege and taking of Rochester and the invasion of Prince Louis.',
    learning_objective:
      'Trace rebel moves at Northampton, Lincoln, and London before Runnymede, explain why Magna Carta was sealed and its key provisions, and analyse the outbreak of the First Barons’ War through Rochester and Prince Louis’s invasion.',
    key_individual_id: 'stephen_langton',
    banner_image: '/images/richard_and_john/l11_banner_lincoln_magna_carta_cathedral.jpg',
    banner_caption:
      'Vaulted Gothic ten-sided Chapter House interior of Lincoln Cathedral, repository of one of only four surviving original 1215 Magna Carta copies issued after King John met rebellious barons at Runnymede (CC0 1.0).',
    bridges: ['March to London', 'Runnymede Pact', 'Key Provisions', 'Rochester Siege', 'Louis Invades'],
    recto_graphic: {
      type: 'magna_carta_clauses',
      title: 'Magna Carta Clauses vs Civil War Breakdown (1215–1216)',
      subtitle: 'Link key Runnymede clauses directly to royal betrayal, Rochester’s siege, and French invasion.',
    },
    stages: [
      {
        stage: 1,
        date: 'May–June 1215',
        title: 'Northampton, Lincoln & the March on London',
        tag: '🏰 REBEL CORRIDOR TO LONDON',
        actor: 'Rebel Barons, London Citizens & King John',
        trigger: 'Barons renouncing homage and seizing Lincoln before marching south on London.',
        desc: 'Northampton • Lincoln • march on London • Runnymede',
        connective:
          'Stripped John of England’s richest city and forced him to negotiate at Runnymede.',
        question: 'How did events at Northampton, Lincoln, and London corner John before Runnymede?',
        level_4:
          'In May 1215 rebels failed to take Northampton Castle, yet quickly captured Lincoln before secretly winning London’s merchant gates on 17 May—cutting royal tax cash and forcing John onto Runnymede meadow.',
        image: '/images/richard_and_john/l11_b1_runnymede_island.jpg',
        image_alt:
          'Green riverside meadow along the River Thames at Runnymede near Windsor where Magna Carta was sealed in June 1215',
        caption:
          'Quiet meadow beside the River Thames at Runnymede between royal Windsor Castle and rebel-held London, chosen as neutral ground for negotiations in June 1215 (CC BY-SA 4.0).',
        vss_stat: 'Northampton Check • London Seized 17 May',
        vss_html:
          'Blocked at <strong>Northampton</strong>, rebels took <strong>Lincoln</strong> and completed the decisive <strong>march on London</strong>, forcing John to meet at <strong>Runnymede</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Civil hostilities began awkwardly for the barons. Gathering in May 1215, rebels lacked heavy siege engines and wasted two frustrating weeks outside royal <strong>Northampton</strong> before giving up. Shifting east, they scored an easier prize by seizing <strong>Lincoln</strong>—yet victory still hung in doubt until southern messengers opened London’s gates.',
          '<span class="para-ref">[1.2]</span> Everything pivoted on the rebel <strong>march on London</strong>. Entering peacefully through Aldgate while citizens attended Sunday church on 17 May 1215, FitzWalter’s knights captured England’s wealthiest port and capital. Sympathetic towns like Exeter and Worcester followed suit, leaving cornered John little choice except to meet barons on neutral Thames water-meadows at <strong>Runnymede</strong>.',
        ],
      },
      {
        stage: 2,
        date: '15–19 June 1215',
        title: 'Runnymede: Reasons for Magna Carta',
        tag: '📜 COMPROMISE TO AVERT WAR',
        actor: 'King John, Stephen Langton & William Marshal',
        trigger: 'Royal loss of London making immediate military crushing of rebels impossible.',
        desc: 'reasons for Magna Carta • Articles of the Barons • Runnymede',
        connective:
          'Bought John precious breathing space while Stephen Langton sought lasting written law.',
        question: 'Why did King John and barons seal Magna Carta between Windsor and Staines?',
        level_4:
          'Rebels sought written curbs on arbitrary fines, scutages, and justice without trial, while isolated John sealed the charter on 15 June 1215 purely to regain London and buy time until Pope Innocent III annulled it.',
        image: '/images/richard_and_john/l11_b2_articles_of_the_barons_1215.jpg',
        image_alt:
          'Stone circular rotunda monument built at Runnymede Meadow to commemorate the sealing of Magna Carta on 15 June 1215',
        caption:
          'Runnymede Magna Carta memorial monument overlooking the Thames meadow where barons presented the Articles of the Barons to King John in June 1215 (CC BY-SA 4.0).',
        vss_stat: '15 June 1215 • Great Seal Affixed',
        vss_html:
          'Archbishop <strong>Stephen Langton</strong> sought written reform, yet John’s cynical <strong>motives</strong> for sealing the charter were purely to buy time for mercenaries.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Meeting between Windsor and Staines from 10 June 1215, Archbishop <strong>Stephen Langton</strong> and loyal veteran William Marshal moderated talks. Each side brought urgent <strong>reasons for Magna Carta</strong>. Rebel barons wanted binding written limits stopping extortionate scutages, arbitrary arrest, and foreign sheriffs.',
          '<span class="para-ref">[2.2]</span> King John possessed far more cynical motives. Lacking cash and outnumbered after losing London, he affixed his Great Seal on 15 June 1215 merely to persuade rebels to hand London back. Meanwhile, he secretly dispatched urgent riders to Rome begging Pope Innocent III to scrap the humiliating promise immediately.',
        ],
      },
      {
        stage: 3,
        date: 'June 1215',
        title: 'Key Provisions of Magna Carta',
        tag: '⚖️ TAX CONSENT & FAIR TRIAL',
        actor: 'Magna Carta Drafters & 25 Barons',
        trigger: 'Codifying sixty-three clauses curbing Crown abuses over tax, law, and enforcement.',
        desc: 'key provisions of Magna Carta • Clause 39 • 25 barons',
        connective:
          'Placed even the King of England formally beneath the law of the land for the first time.',
        question: 'What were the main provisions agreed inside Magna Carta in 1215?',
        level_4:
          'Magna Carta protected Church freedom, capped feudal reliefs at £100, banned scutage without common counsel, guaranteed freemen justice and trial by peers (Clauses 39–40), expelled foreign captains, and let twenty-five barons seize royal castles if John broke his word.',
        image: '/images/richard_and_john/kt3_cover_magna_carta_1215.jpg',
        image_alt:
          'Original 1215 Latin parchment manuscript of Magna Carta covered in dense medieval iron-gall calligraphy',
        caption:
          'Original 1215 Latin parchment copy of Magna Carta; among its 63 clauses, Clauses 12, 39, 40, and 61 attacked unconsented taxes, sold justice, and unchecked royal power (Public Domain).',
        vss_stat: '63 Clauses • Clause 39 & Clause 61',
        vss_html:
          'The <strong>main provisions of Magna Carta</strong> capped feudal reliefs, outlawed arbitrary arrest (Clauses 39–40), and let 25 barons enforce Clause 61.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Stretched across sixty-three Latin clauses in 1215, the <strong>key provisions of Magna Carta</strong> targeted John’s worst abuses cleanly. Clause 1 guaranteed English Church freedom, while Clause 2 capped baronial inheritance reliefs at £100. Clause 12 forbade extraordinary scutages without common counsel of earls and bishops.',
          '<span class="para-ref">[3.2]</span> Most famously, Clauses 39 and 40 declared no freeman could be imprisoned or stripped of goods save by lawful judgement of his peers. Nor would the king sell or delay justice, though freemen excluded unfree peasant villeins. Explosive Clause 61 let twenty-five elected barons seize royal castles if John broke any clause.',
        ],
      },
      {
        stage: 4,
        date: 'Aug–Nov 1215',
        title: 'First Barons’ War & the Siege of Rochester',
        tag: '🔥 PAPAL ANNULMENT & TUNNEL WARFARE',
        actor: 'King John, William d’Albini & Innocent III',
        trigger: 'Pope Innocent III’s annulment bull arriving alongside John’s hired Flemish mercenaries.',
        desc: 'outbreak of the Barons’ War • siege and taking of Rochester • First Baron’s War',
        connective:
          'Shattered the Runnymede truce and showcased John’s brutal skill at siege warfare.',
        question: 'How did the First Barons’ War erupt, and why did the siege of Rochester matter?',
        level_4:
          'By August 1215, Innocent III annulled Magna Carta as coerced; as the First Barons’ War erupted, rebels seized Rochester Castle on the London road, only for John’s miners to collapse its corner tower in November after burning forty pigs’ fat underneath.',
        image: '/images/richard_and_john/l11_b4_rochester_castle_keep.jpg',
        image_alt:
          'Massive Norman square stone keep of Rochester Castle in Kent showing its rebuilt rounded corner tower where King John undermined walls in 1215',
        caption:
          'Great square keep of Rochester Castle guarding the Medway crossing from Dover to London; notice its round south-east turret rebuilt later where John’s sappers collapsed the square corner in November 1215 (CC BY-SA 4.0).',
        vss_stat: 'Aug 1215 Annulment • 30 Nov Rochester Falls',
        vss_html:
          'After Rome voided the charter, the <strong>outbreak of the First Baron’s War</strong> saw the brutal siege and taking of <strong>Rochester</strong>.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Runnymede’s fragile truce lasted barely nine weeks. When rebels refused to hand back London, John hired mercenary armies from Flanders. Pope Innocent III annulled Magna Carta in late August 1215, sparking the bitter outbreak of the <strong>First Baron’s War</strong>.',
          '<span class="para-ref">[4.2]</span> First blood centred on the <strong>siege</strong> and taking of <strong>Rochester</strong> guarding the road between London and Dover. Rebel knight William d’Albini held out until John’s sappers dug under the keep’s south-east corner. Setting forty fat bacon pigs ablaze underground collapsed half the tower, forcing surrender on 30 November.',
        ],
      },
      {
        stage: 5,
        date: '1215–1216',
        title: 'Prince Louis’s French Invasion',
        tag: '⚜️ FRENCH PRINCE INVITED TO LONDON',
        actor: 'Prince Louis of France, Rebel Barons & Hubert de Burgh',
        trigger: 'Desperate rebels offering England’s throne to Philip II’s eldest son after Rochester fell.',
        desc: 'invasion of Prince Louis • Barons’ War • London welcome',
        connective:
          'Plunged England into an international dynastic war as over half the realm joined Louis.',
        question: 'Why did rebels invite Prince Louis to invade England in May 1216?',
        level_4:
          'Outnumbered after Rochester’s fall and John’s brutal winter ravaging, rebels offered England’s crown to France’s Prince Louis; landing unopposed in May 1216, Louis captured Winchester and two-thirds of English barons while Dover held out.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'War Escalation',
          title: 'How Civil Dispute Became a French Invasion (June 1215–Summer 1216)',
          default_index: 0,
          caption: 'Track the three turning points from Runnymede to Prince Louis holding eastern England.',
          steps: [
            {
              tab_label: '1. John’s Winter Blitz',
              date: 'Dec 1215–Feb 1216',
              badge: 'Northern Strike',
              color: '#b45309',
              title: 'John Ravages Northern Estates',
              prose:
                'After taking Rochester, John split his mercenary army, storming north into Yorkshire and even Scotland while rebels remained trapped cautiously behind London’s walls.',
            },
            {
              tab_label: '2. Barons Call France',
              date: 'Spring 1216',
              badge: 'French Fleet Lands',
              color: '#0284c7',
              title: 'Invasion of Prince Louis',
              prose:
                'Facing ruin, rebel leaders offered England’s throne to Philip II’s son Prince Louis (married to John’s niece); storms scattered John’s ships, letting Louis land safely in Thanet in May 1216.',
            },
            {
              tab_label: '3. Half of England Turns',
              date: 'Summer 1216',
              badge: 'Dover Holds Firm',
              color: '#b91c1c',
              title: 'Only Key Castles Resist',
              prose:
                'Welcomed ecstatically in London and Winchester, Prince Louis won Scottish homage and over half of England’s barons—stalled chiefly by Hubert de Burgh’s iron defence of Dover Castle.',
            },
          ],
        },
        vss_stat: 'May 1216 Thanet Landing • London Cheer',
        vss_html:
          'Outmatched by royal mercenaries, rebels invited the <strong>invasion of Prince Louis</strong> in May 1216, splitting England in two as Dover resisted.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Watching John’s mercenaries take Rochester and ravage manors north to Berwick during winter 1215–16, cornered barons played a desperate card. They formally deposed John in London and invited the <strong>invasion of Prince Louis</strong>, eldest son of King Philip II. Stormy winds blew John’s fleet away, letting Louis land unhindered in Kent on 21 May 1216.',
          '<span class="para-ref">[5.2]</span> Marching triumphantly into St Paul’s Cathedral in London, Prince Louis received homage from Londoners, Scottish King Alexander II, and roughly two-thirds of English earls. Only stubborn royal garrisons at Windsor, Lincoln, and Hubert de Burgh’s mighty Dover Castle stopped France’s future king taking the entire English throne.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Key Clauses Translated from the 1215 Magna Carta (June 1215)',
        type: 'text',
        quote:
          'Clause 12: No scutage or aid shall be imposed in our kingdom unless by common counsel of our kingdom... Clause 39: No free man shall be seized or imprisoned or stripped of his rights except by the lawful judgement of his equals or by the law of the land. Clause 40: To no one will we sell, to no one deny or delay right or justice.',
        provenance:
          'Translated from the original 1215 Latin text of Magna Carta sealed at Runnymede.',
        question_badge: 'Key Provisions',
        question: 'How do Clauses 12, 39, and 40 in Source A directly limit King John’s earlier methods of rule?',
        model_answer:
          'Clause 12 ended arbitrary scutages demanded without baronial consent, while Clauses 39 and 40 banned sudden imprisonment without peer trial—preventing abuses like the de Braose killings—and outlawed sold verdicts.',
        context:
          'Ordinary peasants (villeins) remained legally unfree and fell outside Clause 39, yet Clause 20 still protected farmers’ ploughs and carts from crippling royal fines.',
        discussion_prompt:
          'Why is Clause 39 still famous eight hundred years later even though most ordinary English peasants in 1215 were unfree villeins?',
      },
      {
        letter: 'B',
        title: 'Source B: Double-Sided Royal Great Seal of King John (Used 1199–1216)',
        type: 'visual',
        image: '/images/richard_and_john/l03_src_b_john_great_seal.jpg',
        image_alt:
          'Wax double-sided Great Seal of King John depicting the king enthroned on one side and mounted in mail on horseback on the reverse',
        caption:
          'Wax Great Seal of King John; royal Chancery clerks stamped this wax emblem onto Magna Carta charters at Runnymede in June 1215 before John ordered copies ignored two months later (Public Domain).',
        provenance:
          'Authentic thirteenth-century impression of King John’s wax Great Seal (Public Domain).',
        question_badge: 'Author’s Purpose',
        question: 'Why did affixing the Great Seal in Source B fail to guarantee lasting peace after June 1215?',
        model_answer:
          'Although sealing gave Magna Carta full royal legal force, John never intended to obey Clause 61’s twenty-five baronial enforcers and secretly asked Innocent III to annul a charter he claimed was forced upon him.',
        context:
          'Unlike modern cartoons showing a pen signature, John had Chancery clerks melt warm beeswax for his heavy silver seal matrix across June 1215.',
        discussion_prompt:
          'Was peace ruined in August 1215 mainly by John’s dishonesty or by Clause 61 making rebellion almost legal?',
      },
      {
        letter: 'C',
        title: 'Source C: Dover Castle Curtain Walls & Gateways Held Against Prince Louis (1216)',
        type: 'visual',
        image: '/images/richard_and_john/l11_src_c_dover_castle_siege_tunnels.jpg',
        image_alt:
          'Stone northern gatehouse and outer curtain wall fortifications of Dover Castle overlooking the Chalk downs',
        caption:
          'Outer stone gateways and defences of Dover Castle in Kent; Constable Hubert de Burgh brilliantly defended this vital Channel fortress against Prince Louis’s French siege engines throughout summer 1216 (CC BY-SA 4.0).',
        provenance:
          'Dover Castle northern defences (expanded under Henry II and John), besieged unsuccessfully by Prince Louis in 1216 (CC BY-SA 4.0).',
        question_badge: 'Source Inference',
        question: 'Why was Hubert de Burgh’s defence of Dover Castle in Source C vital to King John’s survival in 1216?',
        model_answer:
          'Holding Dover Castle denied Prince Louis safe supply lines across the short Strait of Dover and tied down his best French siege army while loyalist commanders regrouped.',
        context:
          'Even after French miners collapsed part of Dover’s northern gateway, Hubert de Burgh plugged the breach with heavy oak beams and drove French knights back.',
        discussion_prompt:
          'Why did holding a single fortress like Dover matter more strategically than occupying London when winter approached?',
      },
      {
        letter: 'D',
        title: 'Source D: Pope Innocent III’s Bull Etsi Karissimus Annulment (24 August 1215)',
        type: 'text',
        quote:
          'That compact was wrung from our vassal King John by violence and fear, and is not only shameful and base, but also unlawful and unjust; wherefore on the authority of Almighty God we utterly reject and condemn this settlement, and forbid the king under pain of anathema to observe it.',
        provenance:
          'Translated from Pope Innocent III’s papal bull Etsi karissimus, issued from Rome on 24 August 1215.',
        question_badge: 'Cross-Referencing',
        question: 'How does Source D illustrate the direct link between John’s 1213 Dover reconciliation and the 1215 First Barons’ War?',
        model_answer:
          'Calling John “our vassal”, Innocent III exercised his 1213 overlordship to declare Magna Carta void and command John to break it—handing royal troops religious legitimacy for civil war.',
        context:
          'Stephen Langton refused to publish Innocent III’s excommunication of the rebels and was suspended by Rome in autumn 1215.',
        discussion_prompt:
          'How much blame does Pope Innocent III share personally for plunging England into the First Barons’ War?',
      },
      {
        letter: 'E',
        title: 'Source E: Ralph of Coggeshall on the Siege of Rochester (October–November 1215)',
        type: 'text',
        quote:
          'Forty fat bacon pigs too tough to eat were thrust beneath the timber props under the corner tower and set furiously on fire; as flames consumed the beams, a vast part of the great stone tower cracked and plunged earthward, forcing the starving defenders inside the keep to yield.',
        provenance:
          'Adapted from Abbot Ralph of Coggeshall’s Chronicon Anglicanum (written by an Essex contemporary c1215–20).',
        question_badge: 'Military Tactics',
        question: 'What does Source E reveal about King John’s military ability during the outbreak of the Barons’ War?',
        model_answer:
          'Despite losing Normandy earlier, Source E reveals John remained a sharp, ruthless siege commander who patiently undermined England’s strongest stone keep inside seven weeks using clever engineering.',
        context:
          'John initially wanted to hang every captive rebel knight at Rochester, only relenting when mercenary captain Savaric de Mauléon warned French enemies might hang John’s knights next.',
        discussion_prompt:
          'Why could King John execute complex siege warfare at Rochester so ruthlessly yet lose the loyalty of most English earls?',
      },
    ],
    vocab: [
      { term: 'Northampton', definition: 'Royalist town whose stone castle held back rebel knights in May 1215 before they marched south.' },
      { term: 'March on London', definition: 'Rebel advance from northern England and Bedford that entered London peacefully on 17 May 1215.' },
      { term: 'Runnymede', definition: 'Water-meadow beside the Thames between Windsor and Staines where Magna Carta was sealed in June 1215.' },
      { term: 'Magna Carta', definition: '“Great Charter” of 63 clauses sealed on 15 June 1215 curbing arbitrary royal taxation, fines, and arrest.' },
      { term: 'Clause 39', definition: 'Famous Magna Carta rule barring arrest, outlawry, or land seizure without lawful judgement by peers.' },
      { term: 'Clause 61', definition: 'Security clause empowering twenty-five elected barons to seize royal castles if John broke Magna Carta.' },
      { term: 'First Baron’s War', definition: 'Bitter English civil war (1215–17) sparked after Pope Innocent III annulled Magna Carta in August 1215.' },
      { term: 'Rochester', definition: 'Strategic Kent castle on the Medway where John’s miners toppled the south-east corner tower in November 1215.' },
      { term: 'Prince Louis', definition: 'Eldest son of Philip II invited by desperate English barons in May 1216 to claim England’s crown.' },
      { term: 'Hubert de Burgh', definition: 'Loyal royal Justiciar who heroically held Dover Castle against Prince Louis throughout 1216.' },
    ],
    vocab_cloze_text:
      'Blocked outside Northampton, rebel lords launched a bold [March on London] in May 1215 before cornering John at [Runnymede]. There he sealed [Magna Carta], whose [Clause 39] guaranteed peer trial while [Clause 61] threatened royal seizure. When Rome annulled it, the First Baron’s War saw John storm [Rochester], prompting rebels to invite [Prince Louis]—stalled by [Hubert de Burgh] at Dover.',
    do_now: [
      { stage: 1, question: 'What feudal payment did Geoffrey de Mandeville agree to pay John to marry Isabella of Gloucester?', answer: 'An extortionate 20,000 marks', explanation: 'Heavy marriage reliefs trapped young barons in royal debt (KT 3.2).' },
      { stage: 2, question: 'Which noblewoman and her eldest son did John starve to death in 1210?', answer: 'Maud de Braose and her son William', explanation: 'Killing nobles without trial convinced barons nobody was safe (KT 3.2).' },
      { stage: 3, question: 'Who were the two leaders of the 1212 assassination plot discovered at Nottingham?', answer: 'Robert FitzWalter and Eustace de Vesci', explanation: 'Both fled to France before returning under papal pardon in 1213 (KT 3.2).' },
      { stage: 4, question: 'Which July 1214 victory by Philip II destroyed John’s plan to reconquer Normandy?', answer: 'The Battle of Bouvines (27 July 1214)', explanation: 'Wasted English taxes and defeat sparked united tax resistance (KT 3.2).' },
      { stage: 5, question: 'Which Archbishop had Pope Innocent III forced John to accept in May 1213?', answer: 'Archbishop Stephen Langton', explanation: 'Langton championed royal charters and mediated talks in 1215 (KT 3.1).' },
    ],
    quiz: [
      { stage: 1, q: 'Why did rebel barons abandon their May 1215 attack on Northampton Castle?', options: ['They lacked heavy siege engines to batter its walls and moved swiftly instead toward Lincoln and London', 'King John surrendered inside Northampton', 'Snow buried the road', 'Saladin arrived'], a: 'They lacked heavy siege engines to batter its walls and moved swiftly instead toward Lincoln and London', explanation: 'Taking wealthy cities rather than burning weeks outside one castle proved smarter.' },
      { stage: 1, q: 'Which vital eastern cathedral city did rebel knights capture before turning south in May 1215?', options: ['Lincoln', 'Dover', 'Winchester', 'Rouen'], a: 'Lincoln', explanation: 'Lincoln gave eastern rebels a northern anchor before London fell.' },
      { stage: 1, q: 'How did the rebel march on London succeed on 17 May 1215?', options: ['Sympathetic merchants secretly opened Aldgate while townsfolk were at Sunday service', 'Rebels tunnelled under the Thames', 'Prince Louis burned London Bridge', 'John invited FitzWalter to Westminster'], a: 'Sympathetic merchants secretly opened Aldgate while townsfolk were at Sunday service', explanation: 'Wealthy Londoners hated John’s heavy tallages and backed baronial reform.' },
      { stage: 1, q: 'Why was Runnymede Meadow chosen for peace talks in June 1215?', options: ['It lay flat, marshy, and neutral between John’s stronghold at Windsor and rebel-held London', 'It sat beside York Minster', 'Rome ordered a crusade there', 'Rebels already burned Windsor'], a: 'It lay flat, marshy, and neutral between John’s stronghold at Windsor and rebel-held London', explanation: 'Marshy riverside land made treacherous cavalry ambushes easy to spot.' },
      { stage: 2, q: 'Who mediated between King John and rebel knights at Runnymede to draft fair compromises?', options: ['Archbishop Stephen Langton and loyal veteran William Marshal', 'Philip II and Prince Louis', 'Maud de Braose', 'Baldwin of Canterbury'], a: 'Archbishop Stephen Langton and loyal veteran William Marshal', explanation: 'Moderates worked tirelessly to turn anger into lasting law.' },
      { stage: 2, q: 'What was King John’s private real reason for sealing Magna Carta on 15 June 1215?', options: ['To regain London and buy precious time until Pope Innocent III annulled it and mercenaries landed', 'To retire peacefully to Dover', 'To marry into FitzWalter’s family', 'To share rule with London guilds forever'], a: 'To regain London and buy precious time until Pope Innocent III annulled it and mercenaries landed', explanation: 'John immediately dispatched messengers begging Rome to void the charter.' },
      { stage: 2, q: 'What preliminary document presented by rebel barons formed the first blueprint for Magna Carta?', options: ['The Articles of the Barons', 'The Assize of Clarendon', 'The Bull Audita Tremendi', 'The Treaty of Messina'], a: 'The Articles of the Barons', explanation: 'Royal scribes expanded the Articles into the formal 63-clause Great Charter.' },
      { stage: 2, q: 'How many surviving original copies of the June 1215 Magna Carta still exist today?', options: ['Four (two at the British Library, one at Lincoln, one at Salisbury)', 'Sixty-three', 'Only one inside Paris', 'None survived'], a: 'Four (two at the British Library, one at Lincoln, one at Salisbury)', explanation: 'Chancery scribes rushed parchment copies to cathedrals and sheriffs nationwide.' },
      { stage: 3, q: 'What maximum sum did Clause 2 of Magna Carta fix for a baron’s inheritance relief?', options: ['£100 for an earl or baron’s estate instead of arbitrary thousands of marks', '20,000 marks', 'One silver penny', 'Ten ships'], a: '£100 for an earl or baron’s estate instead of arbitrary thousands of marks', explanation: 'Ending ruinous inheritance extortion protected every noble family.' },
      { stage: 3, q: 'How did Clause 12 limit King John’s future demand for scutages and extraordinary feudal taxes?', options: ['It required formal consent through common counsel of bishops, earls, and barons before levying them', 'It abolished all soldiers', 'It made only peasants pay', 'It gave tax keys to France'], a: 'It required formal consent through common counsel of bishops, earls, and barons before levying them', explanation: 'Consent before taxation planted seeds of later medieval parliaments.' },
      { stage: 3, q: 'What crucial legal principle did Clauses 39 and 40 of Magna Carta state?', options: ['No freeman could be imprisoned or stripped of land without lawful peer judgement, nor would justice be sold', 'Only knights paid church tithes', 'Villeins became barons', 'Sheriffs banned all courts'], a: 'No freeman could be imprisoned or stripped of land without lawful peer judgement, nor would justice be sold', explanation: 'Even though villeins were excluded, putting the Crown under fair law proved revolutionary.' },
      { stage: 3, q: 'Why did King John find Clause 61 of Magna Carta utterly unacceptable?', options: ['It empowered twenty-five elected barons to seize royal castles if he broke the charter', 'It freed Jewish debtors', 'It closed Temple Church', 'It crowned William Marshal'], a: 'It empowered twenty-five elected barons to seize royal castles if he broke the charter', explanation: 'John refused to let barons sit legally above the king as military judges.' },
      { stage: 4, q: 'What papal decree arrived in August 1215 to spark open civil war?', options: ['Innocent III’s bull annulled Magna Carta as coerced and unlawful against his papal vassal', 'A crusade against Norway', 'Orders freeing Maud de Braose', 'A second Interdict'], a: 'Innocent III’s bull annulled Magna Carta as coerced and unlawful against his papal vassal', explanation: 'Rome’s blessing freed John to launch war with hired Flemish mercenaries.' },
      { stage: 4, q: 'Why was Rochester Castle strategically vital at the start of the First Barons’ War?', options: ['Its keep controlled the River Medway bridge on the main road linking London to Canterbury and Dover', 'It sat atop York’s mines', 'It bordered Scotland', 'Henry III was born there'], a: 'Its keep controlled the River Medway bridge on the main road linking London to Canterbury and Dover', explanation: 'Rebel seizure of Rochester threatened John’s Channel supply line.' },
      { stage: 4, q: 'What dramatic siege method did John’s engineers use to breach Rochester Castle’s keep in November 1215?', options: ['Digging tunnels beneath the south-east corner and burning forty fat bacon pigs to crack the timber props', 'Using gunpowder cannons', 'Bribing Robert FitzWalter inside', 'Flooding Kent with seawater'], a: 'Digging tunnels beneath the south-east corner and burning forty fat bacon pigs to crack the timber props', explanation: 'Intense animal-fat heat fractured the stone foundations above.' },
      { stage: 4, q: 'How did John’s capture of Rochester and winter blitz affect rebel morale by January 1216?', options: ['Rebels seemed trapped in London and outmatched, driving them to seek foreign rescue from France', 'Rebels cheered and disbanded happily', 'Philip II signed peace with John', 'Flemish knights deserted John'], a: 'Rebels seemed trapped in London and outmatched, driving them to seek foreign rescue from France', explanation: 'Desperation pushed barons toward inviting a French royal prince.' },
      { stage: 5, q: 'On what family grounds did barons justify inviting French Prince Louis to seize England’s crown?', options: ['He was married to John’s niece Blanche of Castile and barons declared John deposed', 'He was Richard I’s youngest son', 'He was Archbishop of Canterbury', 'He held Runnymede Castle'], a: 'He was married to John’s niece Blanche of Castile and barons declared John deposed', explanation: 'French royal blood gave a legal pretext for replacing an excommunicated rebel-slayer.' },
      { stage: 5, q: 'Why did King John fail to intercept Prince Louis’s invasion fleet at sea in May 1216?', options: ['Fierce Channel storms scattered John’s assembled ships before Louis crossed to Kent', 'John sold every ship in 1215', 'William Marshal sank Dover docks', 'Louis marched through Wales'], a: 'Fierce Channel storms scattered John’s assembled ships before Louis crossed to Kent', explanation: 'Gales wrecked John’s naval defence just as Louis weighed anchor.' },
      { stage: 5, q: 'Roughly how much of England’s baronage and eastern towns accepted Prince Louis by autumn 1216?', options: ['Around two-thirds of English barons, plus London, Winchester, and Scottish King Alexander II', 'Barely two knights', 'Only Lincoln village', 'Every single English castle'], a: 'Around two-thirds of English barons, plus London, Winchester, and Scottish King Alexander II', explanation: 'England appeared on the brink of permanent French Capetian rule.' },
      { stage: 5, q: 'Which royal constable heroically blocked Prince Louis’s supply port by holding Dover Castle all summer?', options: ['Hubert de Burgh', 'Roger de Lacy', 'Geoffrey de Mandeville', 'Pandulf'], a: 'Hubert de Burgh', explanation: 'Dover Castle refused to fall despite months of French battering and mining.' },
    ],
    tasks: {
      recto_focus: 'Magna Carta Provisions Table & Paper 2B Q4(b) Explain Why Barons’ War Erupted',
      exam_focus: '12m Explain Why (Q4b)',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two key provisions of Magna Carta sealed at Runnymede in June 1215. [4 marks]',
        feature1_model:
          'One provision limited royal financial extortion. Clause 2 capped a baron’s inheritance relief at £100, while Clause 12 banned collecting scutages or aids without the common counsel of the realm.',
        feature2_model:
          'A second provision guaranteed fair legal process for freemen. Clauses 39 and 40 stated no freeman could be imprisoned or stripped of land without lawful judgement of peers, and forbade selling justice.',
      },
      q4b: {
        question: 'Explain why Magna Carta failed to prevent the outbreak of the First Barons’ War in 1215. [12 marks]',
        stimulus: ['John’s secret appeal to Pope Innocent III', 'Clause 61 and mutual distrust after Runnymede'],
        tier_l1:
          'John only sealed Magna Carta to get London back and asked the Pope to cancel it. Also barons stayed armed and Clause 61 let 25 barons attack the king, so war started at Rochester.',
        tier_l2:
          'First, King John never meant to obey the charter, appealing swiftly to Pope Innocent III who annulled it in August 1215. Second, Clause 61 stripped John’s royal dignity by placing twenty-five barons over him as enforcers. Third, rebels kept London and seized Rochester, sparking violent clashes.',
        tier_l4:
          '<p>First, King John sealed Magna Carta purely as a temporary survival tactic rather than in good faith. Immediately after leaving Runnymede on 19 June 1215, he despatched urgent agents to Rome begging his papal overlord, Pope Innocent III, to reject the settlement as forced upon him, while hiring Flemish mercenary armies across the Channel.</p><p>Second, the security clause—Clause 61—made genuine cooperation almost impossible. By empowering twenty-five hostile barons led by Robert FitzWalter to distrain royal castles whenever they judged John guilty, Magna Carta legalised civil war and humiliated royal pride, leaving John determined to crush his critics once papal annulment arrived in August.</p><p>Finally, deep mutual distrust meant rebels also refused to lower their guard. Remembering John’s past broken vows, barons kept control of London instead of handing the capital back as agreed and swiftly seized strategic Rochester Castle—convincing John that only decisive military force could settle England’s rule.</p>',
      },
    },
    four_corners: {
      prompt: 'What was the single greatest legacy or achievement of Magna Carta in 1215?',
      corners: [
        { label: 'Rule Under the Law', summary: 'Clauses 39–40 established that even the King could not jail or rob freemen by pure whim.' },
        { label: 'Taxation by Consent', summary: 'Clause 12 insisted royal scutages required common counsel of the political nation.' },
        { label: 'Church & Town Liberties', summary: 'Confirmed London’s ancient charters and safeguarded Church freedom.' },
        { label: 'Short-Term Failure!', summary: 'Collapsed inside nine weeks into bloody civil war and French invasion.' },
      ],
    },
    standoff: {
      prompt: 'Was Magna Carta in 1215 a visionary birth of human rights or a failed peace treaty between angry elites?',
      leftSide: {
        title: 'Foundational Principle Limiting Kingship',
        points: [
          'Proclaimed no freeman could suffer arrest without lawful trial and barred sold justice.',
          'Created the enduring rule that taxation needed wider common counsel.',
          'Reissued immediately by William Marshal in 1216 to unite the realm.',
        ],
      },
      rightSide: {
        title: 'Narrow Elite Treaty That Failed Immediately',
        points: [
          'Protected “freemen” while excluding the vast majority of unfree medieval peasants.',
          'Designed mainly to fix baronial reliefs, debts, and foreign sheriff appointments.',
          'Collapsed within two months into Rochester’s siege and Prince Louis’s invasion.',
        ],
      },
    },
  },

  {
    id: 'lesson_3_4',
    num: '12',
    ktNum: 3,
    prefix: 'KT 3.4',
    thematic_strand: 'Death, Boy-King & Regency Recovery',
    title: 'KT 3.4: John’s Death, the 1216 Succession & William Marshal as Protector',
    enquiry: 'How did John’s death change 1216, and how did William Marshal save Henry III?',
    datesBadge: 'October–November 1216',
    topicLabel: 'Key Topic 3: King John’s downfall, 1205–16',
    specification_anchor:
      '3.4 The succession: The problem of the succession • The condition of England by 1216 • The deaths of the king and the invasion, and the role of William Marshal as Protector.',
    learning_objective:
      'Assess the condition of England and the problem of the succession in autumn 1216, examine John’s death and the collapse of the French invasion, and evaluate William Marshal’s vital role as Protector for young Henry III.',
    key_individual_id: 'william_marshal',
    banner_image: '/images/richard_and_john/l12_banner_gloucester_cathedral_nave.jpg',
    banner_caption:
      'Monumental Norman columns inside Gloucester Cathedral nave, where nine-year-old Henry III was hastily crowned with his mother’s gold circlet on 28 October 1216 (CC BY-SA 4.0).',
    bridges: ['Broken Realm', 'Newark Death', 'Child King', 'Marshal Protector', 'Royal Revival'],
    recto_graphic: {
      type: 'turnaround_bridge',
      title: 'The October–November 1216 Turning Point: From Collapse to Regency Recovery',
      subtitle: 'Contrast England’s fractured state under John against Marshal’s swift 1216 rescue steps.',
    },
    stages: [
      {
        stage: 1,
        date: 'Autumn 1216',
        title: 'The Condition of England & Problem of Succession',
        tag: '💔 DIVIDED REALM & DYING KING',
        actor: 'King John, Prince Louis & English Towns',
        trigger: 'French forces occupying London and eastern counties while John lost treasure in the Wash.',
        desc: 'condition of England • problem of the succession • Wash treasure',
        connective:
          'Left England shattered by civil war just as royal luggage sank in the Wash.',
        question: 'What was the condition of England and the succession problem in autumn 1216?',
        level_4:
          'By October 1216 England was split by civil war: French Prince Louis held London and rich eastern shires while loyal castles clung on in the west, and John’s nine-year-old heir Henry looked impossibly young to survive.',
        image: '/images/richard_and_john/l12_b1_newark_castle_trent.jpg',
        image_alt:
          'Red sandstone gatehouse and riverside curtain wall of Newark Castle overlooking the River Trent where King John died in October 1216',
        caption:
          'Newark Castle above the River Trent in Nottinghamshire; burning with fever after losing supplies crossing the Wash marshes, King John died inside this royal fortress on 18–19 October 1216 (CC BY-SA 4.0).',
        vss_stat: 'Two-Thirds Lost • Wash Baggage Lost',
        vss_html:
          'By autumn 1216, the <strong>condition of England</strong> looked bleak under split foreign invasion, sharpening a terrifying <strong>problem of the succession</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> At the time of John’s death in October 1216, the <strong>condition of England</strong> looked bleak. Civil war had scorched harvests across Kent and East Anglia, and law courts halted across rebel shires. French <strong>Prince Louis</strong> ruled London, Winchester, and rich eastern towns while loyal garrisons clung to Windsor, Dover, and Nicola de la Haye’s Lincoln Castle.',
          '<span class="para-ref">[1.2]</span> Looming above ruined villages hung an agonising <strong>problem of the succession</strong>. John’s eldest son Henry was barely nine years old, and Westminster Abbey stood in French hands. Few medieval barons believed a fragile boy-king could outfight adult Prince Louis once John vanished.',
        ],
      },
      {
        stage: 2,
        date: '18–19 October 1216',
        title: 'John’s Death & Retreat from the Wash',
        tag: '⚰️ FEVER AT NEWARK CASTLE',
        actor: 'King John & Loyal Executors',
        trigger: 'High tide flooding the King’s baggage wagons across the Wash before dysentery struck.',
        desc: 'John’s death • Newark Castle • Wash crossing',
        connective:
          'Removed the despised king personally, ironically destroying Prince Louis’s biggest excuse for rebellion.',
        question: 'How did King John’s death in October 1216 suddenly change the civil war?',
        level_4:
          'After crossing the tidal Wash near King’s Lynn—where rising water swallowed royal packhorses and treasure—sick John caught severe dysentery and died at Newark Castle on 18–19 October 1216, removing the target of baronial hatred overnight.',
        concept_widget: {
          type: 'causal_stepper',
          eyebrow: 'Crisis Audit',
          title: 'Why England’s Crisis Looked Fatal—Until John’s Death Changed Everything',
          default_index: 0,
          caption: 'Compare royal weakness before 19 October against how John’s death flipped English politics.',
          steps: [
            {
              tab_label: '1. Wash Disaster (11 Oct)',
              date: 'Lincolnshire Coast',
              badge: 'Lost Baggage',
              color: '#b45309',
              title: 'Sinking Supply Train in the Wash',
              prose:
                'Leading troops round the Wash estuary near Sutton Bridge, John lost his slower baggage train of chapel silver, coins, and royal tents to surging incoming tides.',
            },
            {
              tab_label: '2. Fever & Final Will',
              date: '18–19 Oct 1216',
              badge: 'Newark Castle',
              color: '#b91c1c',
              title: 'Dysentery Claims the King',
              prose:
                'Exhausted and crippled by acute dysentery—probably worsened by fever after King’s Lynn—John dictated a deathbed council placing nine-year-old Henry under Papal and William Marshal protection.',
            },
            {
              tab_label: '3. Rebel Motive Evaporates',
              date: 'Late Oct 1216',
              badge: 'Clean Slate',
              color: '#0284c7',
              title: 'Why Fight an Innocent Child?',
              prose:
                'English barons had rebelled against tyrannical King John personally, not his innocent nine-year-old boy—suddenly making French Prince Louis look like an unwanted foreign conqueror.',
            },
          ],
        },
        vss_stat: '18–19 Oct 1216 • Aged 49 at Newark',
        vss_html:
          'Struck down by dysentery at Newark after losing wagons in the Wash, <strong>John’s death</strong> instantly robbed the Barons’ War of its hated villain.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Marching to relieve Lincoln from Norfolk on 11 October 1216, John’s forces suffered disaster in the tidal marshes of the Wash. His slower baggage train carrying gold plate, chapel treasures, and silver sank in rising quicksand tides. Exhausted, John battled fierce stomach dysentery as his drenched troops limped onward.',
          '<span class="para-ref">[2.2]</span> Dragging himself across Lincolnshire to loyalist <strong>Newark Castle</strong>, King John died during a howling midnight storm on 18–19 October 1216, aged forty-nine. Paradoxically, <strong>John’s death</strong> proved his child’s greatest salvation. Barons had fought a tyrannical adult king; nobody bore personal hatred toward his blameless nine-year-old son.',
        ],
      },
      {
        stage: 3,
        date: '28 October 1216',
        title: 'Hastily Crowning Young Henry III at Gloucester',
        tag: '👑 GOLD CIRCLET CORONATION',
        actor: 'Henry III, Papal Legate Guala & Royalist Bishops',
        trigger: 'Need to crown a lawful English king immediately before Prince Louis claimed the throne.',
        desc: 'succession • Gloucester Abbey • Henry III • Papal Legate Guala',
        connective:
          'Established a consecrated Christian boy-king whose rights Rome and English law stood sworn to defend.',
        question: 'How did loyalists quickly secure young Henry III’s coronation at Gloucester Abbey?',
        level_4:
          'With rebel London holding Westminster Abbey and crown jewels lost, royalists rushed nine-year-old Henry to Gloucester Cathedral on 28 October 1216, crowned him with his mother’s gold circlet before Papal Legate Guala, and tied his throne straight to Rome.',
        image: '/images/richard_and_john/l12_b3_henry_iii_coronation_1216_ms.jpg',
        image_alt:
          'Gilt-bronze Westminster Abbey tomb effigy head wearing a royal crown belonging to King Henry III, who was first crowned as a boy in October 1216',
        caption:
          'Gilt-bronze effigy of King Henry III (Public Domain); barely nine years old in October 1216, he lacked England’s Westminster regalia and was crowned rapidly at Gloucester Abbey using his mother Isabella’s plain gold circlet.',
        vss_stat: '28 October 1216 • Age 9 Crowned',
        vss_html:
          'Acting swiftly to solve the <strong>succession</strong>, loyalists crowned nine-year-old <strong>Henry III</strong> at Gloucester Abbey using a gold circlet under papal blessing.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Delay meant certain defeat while French troops held London and Westminster Abbey’s ancient regalia. Barely nine days after burying John at Worcester, loyalist barons rushed to safe western <strong>Gloucester Abbey</strong>.',
          '<span class="para-ref">[3.2]</span> On 28 October 1216, bishops placed Queen Isabella’s plain golden circlet upon terrified nine-year-old <strong>Henry III</strong>. Papal Legate Guala presided personally beside the altar as Henry renewed England’s papal homage, binding Catholic Europe behind the boy-king against Prince Louis.',
        ],
      },
      {
        stage: 4,
        date: 'Oct–Nov 1216',
        title: 'William Marshal as Protector & the Bristol Charter',
        tag: '🛡️ REGENT OF THE KINGDOM',
        actor: 'William Marshal, Papal Legate Guala & Peter des Roches',
        trigger: 'Elderly William Marshal becoming Rector and reissuing Magna Carta at Bristol in November 1216.',
        desc: 'William Marshal • Protector • Bristol Magna Carta reissue',
        connective:
          'Used Henry III’s Bristol Magna Carta reissue to split English barons away from Prince Louis.',
        question: 'How did William Marshal as Protector rescue young Henry III in November 1216?',
        level_4:
          'Though nearly seventy, veteran knight William Marshal stepped forward as Rector (Protector) of the boy-king and kingdom, united rival loyalists, and smartly reissued a revised Magna Carta at Bristol in November 1216 to peel English rebels away from Prince Louis.',
        image: '/images/richard_and_john/ki_william_marshal_effigy.jpg',
        image_alt:
          'Purbeck marble effigy of elderly crusader and statesman William Marshal in chainmail inside Temple Church, London',
        caption:
          'Purbeck marble tomb effigy of William Marshal in London’s Temple Church; already nearing seventy in October 1216, his unmatched reputation for chivalry rallied divided English barons behind Henry III (CC BY-SA 4.0).',
        vss_stat: 'Age ~70 • November 1216 Magna Carta Reissue',
        vss_html:
          'Serving as elderly <strong>Protector</strong>, revered knight <strong>William Marshal</strong> restored royal trust by smartly reissuing <strong>Magna Carta</strong> at Bristol in November 1216.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Crowning a child only solved half the crisis, since England needed a leader respected by loyalists and rebels alike. At Gloucester and Bristol, tournament hero <strong>William Marshal</strong> was nearly seventy years old. Setting aside reluctance, he accepted office as <em>Rector</em> or <strong>Protector</strong> of young Henry III.',
          '<span class="para-ref">[4.2]</span> Marshal proved a shrewd statesman as well as warrior. In November 1216 at Bristol, he reissued a revised <strong>Magna Carta</strong> in Henry III’s name, cutting rebellious Clause 61 yet keeping Clause 39 protections. Why shed blood for French Prince Louis when Henry III promised fair law?',
        ],
      },
      {
        stage: 5,
        date: 'Nov 1216–1217',
        title: 'Crushing the Invasion & Restoring the Crown',
        tag: '⚔️ LINCOLN, SANDWICH & PEACE',
        actor: 'William Marshal, Nicola de la Haye & Prince Louis',
        trigger: 'English rebels deserting Louis after Marshal’s Bristol charter and royalist relief marches.',
        desc: 'invasion defeated • William Marshal • Nicola de la Haye • Lincoln',
        connective:
          'Turned near-certain French conquest into triumphant recovery for Henry III and the Magna Carta settlement.',
        question: 'How did William Marshal and Nicola de la Haye defeat Prince Louis’s invasion?',
        level_4:
          'Marshal’s 1216 Magna Carta reissue sparked rebel desertions back to Henry III; after heroic sheriff Nicola de la Haye held Lincoln Castle, Marshal’s royalists crushed rebels at Lincoln (May 1217) and sank French reinforcements off Sandwich, forcing Louis home.',
        image: '/images/richard_and_john/l12_b5_lincoln_castle_west_gate.jpg',
        image_alt:
          'Twin stone towers and arched medieval western gateway of Lincoln Castle defended in 1216–17 by royalist sheriff Nicola de la Haye',
        caption:
          'Ancient medieval West Gate and stone walls of Lincoln Castle, steadfastly defended by loyalist female sheriff Nicola de la Haye until William Marshal’s relief victory broke the French-baronial siege (CC BY-SA 4.0).',
        vss_stat: 'Lincoln Defended • French Invasion Ended',
        vss_html:
          'Strengthened by Marshal’s 1216 charter, royalists under <strong>William Marshal</strong> and <strong>Nicola de la Haye</strong> defeated the French <strong>invasion</strong> and secured England for Henry III.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Marshal’s Bristol charter acted like poison inside Prince Louis’s French camp. Disillusioned English nobles distrusted French knights taking English castles and quietly rejoined Henry III during winter 1216. Papal Legate Guala turned the war into an official papal crusade, pinning white crusader crosses onto loyalists.',
          '<span class="para-ref">[5.2]</span> When rebels besieged Lincoln Castle, brave sheriff <strong>Nicola de la Haye</strong> held its walls against French assault. Seventy-year-old <strong>William Marshal</strong> then smashed the besiegers at Lincoln in May 1217, before Hubert de Burgh sank Louis’s supply fleet off Sandwich—securing Magna Carta and peace.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Source A: Chronicler Roger of Wendover on John’s Wash Crossing & Death (October 1216)',
        type: 'text',
        quote:
          'Crossing the river estuary carelessly, the ground suddenly opened in the midst of the waters and swallowed his packhorses, chapel vessels, and royal treasure; overcome with grief and burning with a grievous dysentery, the king reached Newark where he commended his kingdom to his young son Henry and died.',
        provenance:
          'Adapted from St Albans chronicler Roger of Wendover, Flowers of History (c1230s).',
        question_badge: 'Fact vs Tradition',
        question: 'What does Source A reveal about both real events and monastic hostility surrounding John’s death?',
        model_answer:
          'Administrative records confirm John genuinely lost baggage wagons crossing the Wash and died of dysentery at Newark, though hostile chronicler Wendover blames royal grief and greed rather than autumn tides and illness.',
        context:
          'John’s actual deathbed will appointed thirteen trusted executors—including William Marshal, Papal Legate Guala, and Peter des Roches—to protect nine-year-old Henry.',
        discussion_prompt:
          'Why do later legends about “losing the Crown Jewels in the Wash” linger around King John’s death even though England still crowned Henry III days later?',
      },
      {
        letter: 'B',
        title: 'Source B: Matthew Paris Illumination of Baronial Siege Combat at Lincoln Castle (c1250)',
        type: 'visual',
        image: '/images/richard_and_john/l12_src_b_battle_of_lincoln_matthew_paris.jpg',
        image_alt:
          'Thirteenth-century coloured manuscript drawing by Matthew Paris depicting knights and crossbowmen clashing beside medieval city towers at Lincoln',
        caption:
          'Contemporary thirteenth-century drawing by chronicler Matthew Paris depicting armoured knights, crossbowmen, and steep city walls during the Barons’ War fighting at Lincoln (Public Domain).',
        provenance:
          'Illuminated margin illustration from Matthew Paris, Chronica Majora (St Albans, c1240–53, Corpus Christi College Cambridge MS 16, Public Domain).',
        question_badge: 'Source Inference',
        question: 'What does Source B tell historians about why castles like Lincoln decided the survival of Henry III’s throne?',
        model_answer:
          'Source B shows cramped street fighting and fierce crossbow fire around fortified stone city towers, explaining how staunch defenders inside stone castles could tie down huge rebel armies until Marshal’s relief arrived.',
        context:
          'Fought uphill through Lincoln’s narrow streets, Marshal’s victory captured key rebel commanders—yet Marshal wisely treated English prisoners generously to heal civil war wounds.',
        discussion_prompt:
          'Why did William Marshal’s gentle treatment of captured English nobles at Lincoln prove just as important as winning the battle itself?',
      },
      {
        letter: 'C',
        title: 'Source C: William Marshal’s Bristol Reissue of Magna Carta (12 November 1216)',
        type: 'text',
        quote:
          'Henry, by the grace of God King of England, Lord of Ireland, Duke of Normandy and Aquitaine... by the counsel of our faithful Legate Guala, William Marshal rector of us and of our kingdom, and our other earls and barons, we have granted and confirmed to God and all free men these liberties forever.',
        provenance:
          'Opening preamble from the November 1216 Bristol Reissue of Magna Carta (sealed under William Marshal and Legate Guala).',
        question_badge: 'Author’s Purpose',
        question: 'Why did William Marshal immediately drop John’s resistance and confirm Magna Carta in Source C?',
        model_answer:
          'Opening Henry III’s reign by voluntarily granting Magna Carta’s core legal safeguards under papal blessing destroyed the barons’ main grievance and encouraged English rebels to abandon French Prince Louis.',
        context:
          'Notice Clause 61 (giving 25 barons war-making power) and restrictions on royal taxation were sensibly paused in 1216 so Marshal’s regency could actually govern.',
        discussion_prompt:
          'Why was it politically clever for William Marshal to reissue Magna Carta in 1216 without John’s hated Clause 61?',
      },
      {
        letter: 'D',
        title: 'Source D: Contemporary Verse History of William Marshal on Accepting the Regency (1216)',
        type: 'text',
        quote:
          'When the noble barons begged William Marshal to take guard of the young king and his realm, he wept quietly for the weight upon his seventy years, yet answered: “I have served the father and uncle faithfully; though my lands were scattered across the sea, I shall carry this child upon my own shoulders rather than leave him friendless.”',
        provenance:
          'Adapted from L’Histoire de Guillaume le Maréchal (Norman-French biography commissioned by Marshal’s own son c1226).',
        question_badge: 'Reliability & Provenance',
        question: 'How reliable is Source D for judging why William Marshal proved effective as Protector of the Realm?',
        model_answer:
          'Although commissioned by Marshal’s own admiring son to praise his father’s chivalry, Source D accurately reflects the extraordinary personal loyalty and selfless honour that made English earls trust an ageing veteran.',
        context:
          'Marshal’s French estates in Normandy were also respected by Philip II, proving Marshal genuinely acted from loyal English statesmanship rather than desperate greed.',
        discussion_prompt:
          'How should historians handle a biography paid for by a famous leader’s proud son like Source D?',
      },
      {
        letter: 'E',
        title: 'Source E: Worcester Cathedral Tomb Effigy Showing King John Alongside Local Saints (c1230s)',
        type: 'visual',
        image: '/images/richard_and_john/ki_king_john_effigy.jpg',
        image_alt:
          'Close view of King John’s carved Purbeck marble tomb effigy lying in state inside Worcester Cathedral',
        caption:
          'Worcester Cathedral tomb effigy of King John; Henry III’s loyalists buried John rapidly at Worcester rather than occupied London before hurrying westward to crown the nine-year-old boy-king at Gloucester (CC BY 2.0).',
        provenance:
          'Sculpted marble tomb of King John placed before Worcester Cathedral high altar (c1230s, CC BY 2.0).',
        question_badge: 'Cross-Referencing',
        question: 'How do Sources A, C, and E show the rapid reversal in royal fortunes between October and November 1216?',
        model_answer:
          'Source E marks John’s quiet emergency burial in western England while London sat occupied, yet within weeks Source C shows Marshal turning defeat around by crowning Henry III and co-opting Magna Carta.',
        context:
          'Worcester Cathedral’s monks remembered John warmly for protecting them, contrasting sharply with St Albans chroniclers like Roger of Wendover.',
        discussion_prompt:
          'Looking back across 1189–1216, did England suffer more from Richard I’s absence or King John’s presence?',
      },
    ],
    vocab: [
      { term: 'The Wash', definition: 'Treacherous tidal estuary between Norfolk and Lincolnshire where King John’s supply wagons sank in October 1216.' },
      { term: 'Dysentery', definition: 'Deadly intestinal fever and infection that killed King John at Newark Castle on 18–19 October 1216.' },
      { term: 'Newark Castle', definition: 'Loyalist fortress overlooking the River Trent where King John died aged forty-nine.' },
      { term: 'Succession', definition: 'Legal handover of the Crown—endangered in October 1216 when heir Henry III was barely nine years old.' },
      { term: 'Henry III', definition: 'King John’s eldest son (born 1207), hastily crowned at Gloucester Abbey on 28 October 1216.' },
      { term: 'Gloucester Abbey', definition: 'Western cathedral monastery where Henry III was crowned with a gold circlet while London sat in French hands.' },
      { term: 'William Marshal', definition: 'Legendary tournament knight and Earl of Pembroke who saved the English throne as Protector at age seventy.' },
      { term: 'Protector', definition: 'Guardian and regent (“Rector”) governing England on behalf of an under-age boy-king.' },
      { term: 'Legate Guala', definition: 'Pope Innocent III’s Italian envoy who crowned Henry III, backed Bristol Magna Carta, and declared a crusade against Louis.' },
      { term: 'Nicola de la Haye', definition: 'Formidable loyalist female sheriff who defended Lincoln Castle stubbornly during the 1216–17 siege.' },
    ],
    vocab_cloze_text:
      'Disaster struck when tides in [The Wash] swallowed royal luggage before [Dysentery] killed John at [Newark Castle]. Faced with a fragile child [Succession], royalists rushed nine-year-old [Henry III] to [Gloucester Abbey] under papal Legate Guala. Elder statesman [William Marshal] became [Protector], reissued Magna Carta, and rescued sheriff Nicola de la Haye at Lincoln to defeat Prince Louis.',
    do_now: [
      { stage: 1, question: 'Which crucial English city opened its gates to rebel barons on 17 May 1215?', answer: 'London', explanation: 'Seizing London broke royal finances and forced John to Runnymede (KT 3.3).' },
      { stage: 2, question: 'What principle did Clause 39 of Magna Carta guarantee to freemen?', answer: 'No arrest or dispossession without lawful judgement of peers or the law of the land', explanation: 'Clause 39 attacked John’s arbitrary imprisonments (KT 3.3).' },
      { stage: 3, question: 'How did John’s sappers collapse Rochester Castle’s keep tower in November 1215?', answer: 'By tunnelling underneath and burning forty fat pigs to shatter stone props', explanation: 'Rochester fell after seven gruelling weeks of siege (KT 3.3).' },
      { stage: 4, question: 'Who defended Dover Castle heroically against Prince Louis throughout 1216?', answer: 'Justiciar Hubert de Burgh', explanation: 'Holding Dover denied France free cross-Channel ports (KT 3.3).' },
      { stage: 5, question: 'In what month and year did John surrender England to Pope Innocent III as a papal fief?', answer: 'May 1213 at Temple Ewell near Dover', explanation: 'That 1213 pact later bound Rome to back John and Henry III (KT 3.1).' },
    ],
    quiz: [
      { stage: 1, q: 'Roughly how much of England lay under Prince Louis or rebel control when autumn 1216 began?', options: ['Around two-thirds of English barons, London, Winchester, and eastern shires', 'Only three farms in Cornwall', 'Every stone castle without exception', 'Just the Isle of Wight'], a: 'Around two-thirds of English barons, London, Winchester, and eastern shires', explanation: 'Eastern England backed Louis while western castles stayed largely loyal.' },
      { stage: 1, q: 'Why was the problem of the succession so dangerous in October 1216?', options: ['John’s rightful heir Henry III was only nine years old, unable to lead knights against adult Prince Louis', 'John left twelve adult brothers fighting each other', 'Richard I still lived in Germany', 'England banned boy kings'], a: 'John’s rightful heir Henry III was only nine years old, unable to lead knights against adult Prince Louis', explanation: 'England had not faced a boy-king minority since Anglo-Saxon times.' },
      { stage: 1, q: 'How did eighteen months of civil war affect the wider condition of England by October 1216?', options: ['Law courts stalled in rebel shires, harvests were burned, and foreign mercenaries plundered towns', 'Everyone grew richer rapidly', 'Trade ships doubled cleanly', 'Domesday tax ended'], a: 'Law courts stalled in rebel shires, harvests were burned, and foreign mercenaries plundered towns', explanation: 'Rural villages and merchants suffered heavily under war requisitions.' },
      { stage: 1, q: 'Which vital eastern royal castle was held loyally for the Crown by female sheriff Nicola de la Haye?', options: ['Lincoln Castle', 'Rochester Castle', 'Tower of London', 'Chateau Gaillard'], a: 'Lincoln Castle', explanation: 'Nicola de la Haye held Lincoln stubbornly against rebel sieges until 1217.' },
      { stage: 2, q: 'What mishap struck King John’s supply column near King’s Lynn on 11 October 1216?', options: ['Incoming tides and quicksand in the Wash swallowed royal packhorses, coin, and chapel plate', 'French submarines sank Dover ferries', 'Fire burned Winchester Abbey', 'Rebels stole his horse'], a: 'Incoming tides and quicksand in the Wash swallowed royal packhorses, coin, and chapel plate', explanation: 'Crossing the tidal Wash estuary cost John irreplaceable supplies.' },
      { stage: 2, q: 'Inside which Nottinghamshire fortress did King John die on the night of 18–19 October 1216?', options: ['Newark Castle', 'Nottingham Castle', 'York Castle', 'Norwich Keep'], a: 'Newark Castle', explanation: 'Severely weakened by dysentery, John expired at loyal Newark on the Trent.' },
      { stage: 2, q: 'What fatal illness most historians agree killed King John in October 1216?', options: ['Acute dysentery (worsened by exhaustion and fever)', 'Battlefield crossbow bolt', 'Smallpox in Acre', 'Shipwreck drowning'], a: 'Acute dysentery (worsened by exhaustion and fever)', explanation: 'Dysentery felled soldiers relentlessly across muddy medieval campaigns.' },
      { stage: 2, q: 'Why did King John’s death unexpectedly strengthen rather than destroy the loyalist cause?', options: ['English barons hated John personally, leaving them no real reason to fight his blameless nine-year-old son', 'Prince Louis died the same morning', 'London flooded completely', 'Wales surrendered unconditionally'], a: 'English barons hated John personally, leaving them no real reason to fight his blameless nine-year-old son', explanation: 'Removing the hated tyrant instantly robbed the rebellion of its central villain.' },
      { stage: 3, q: 'Where was nine-year-old Henry III crowned on 28 October 1216 because London lay in French hands?', options: ['Gloucester Abbey', 'Westminster Abbey', 'Canterbury Cathedral', 'Runnymede'], a: 'Gloucester Abbey', explanation: 'Western Gloucester stayed firmly loyal and safely distant from French troops.' },
      { stage: 3, q: 'What makeshift object was placed on young Henry III’s head instead of England’s stolen or distant Crown?', options: ['His mother Queen Isabella’s plain golden circlet', 'William Marshal’s iron helmet', 'A wooden cross', 'Philip II’s ring'], a: 'His mother Queen Isabella’s plain golden circlet', explanation: 'Speed mattered far more than Westminster ceremony in October 1216.' },
      { stage: 3, q: 'Who attended Henry III’s Gloucester coronation personally to stamp papal blessing onto the boy-king?', options: ['Papal Legate Cardinal Guala', 'Saladin’s envoy', 'Robert FitzWalter', 'Emperor Henry VI'], a: 'Papal Legate Cardinal Guala', explanation: 'Cardinal Guala made defending boy-king Henry a Church duty.' },
      { stage: 3, q: 'Why was Henry III swiftly made to renew feudal homage to Rome at Gloucester?', options: ['To lock papal protection and Church cash behind his vulnerable minority against Prince Louis', 'To flee immediately to Italy', 'To avoid paying William Marshal', 'To restore the 1208 Interdict'], a: 'To lock papal protection and Church cash behind his vulnerable minority against Prince Louis', explanation: 'Rome treated attacking an anointed child papal vassal as mortal sin.' },
      { stage: 4, q: 'What official title did elderly veteran William Marshal accept in late October 1216?', options: ['Rector (Protector) of the King and of the Kingdom', 'Archbishop of York', 'Duke of Normandy', 'Mayor of London'], a: 'Rector (Protector) of the King and of the Kingdom', explanation: 'Acting as Protector gave Marshal authority to rally divided royal captains.' },
      { stage: 4, q: 'Why did Marshal’s November 1216 Bristol reissue of Magna Carta mark a stroke of political genius?', options: ['It confirmed popular Clause 39 liberties in Henry III’s name while trimming Clause 61, tempting rebels back', 'It raised scutage tenfold', 'It gave Kent to France', 'It executed all 25 barons'], a: 'It confirmed popular Clause 39 liberties in Henry III’s name while trimming Clause 61, tempting rebels back', explanation: 'Separating Magna Carta’s fair laws from anti-John hatred won moderates over.' },
      { stage: 4, q: 'Why could William Marshal command respect across both royalist mercenaries and rebel barons?', options: ['He had forty years of unmatched chivalric fame serving Henry II, Richard, and John without corruption', 'He was twenty years old', 'He owned London Bank', 'He never fought in France'], a: 'He had forty years of unmatched chivalric fame serving Henry II, Richard, and John without corruption', explanation: 'Marshal stood above sordid factional grudges as England’s greatest knight.' },
      { stage: 4, q: 'Where was John’s body respectfully buried in late October 1216 beside Saxon saints?', options: ['Worcester Cathedral', 'Winchester Cathedral', 'Fontevraud Abbey', 'Rochester Priory'], a: 'Worcester Cathedral', explanation: 'John himself requested burial between Saints Wulfstan and Oswald at Worcester.' },
      { stage: 5, q: 'How did Papal Legate Guala turn loyalist resistance against Prince Louis into religious warfare?', options: ['Proclaiming an official papal crusade, letting loyal English soldiers wear white crosses and win indulgences', 'Putting Worcester under Interdict', 'Excommunicating Henry III', 'Ordering Philip II to London'], a: 'Proclaiming an official papal crusade, letting loyal English soldiers wear white crosses and win indulgences', explanation: 'Crusading banners gave Henry’s knights tremendous moral confidence.' },
      { stage: 5, q: 'Which May 1217 battle saw seventy-year-old William Marshal break the siege of Lincoln?', options: ['Battle of Lincoln (‘Lincoln Fair’)', 'Battle of Arsuf', 'Battle of Bouvines', 'Siege of Acre'], a: 'Battle of Lincoln (‘Lincoln Fair’)', explanation: 'Marshal charged through Lincoln’s western gate alongside Nicola de la Haye’s garrison.' },
      { stage: 5, q: 'Which English naval victory in August 1217 finally doomed Prince Louis’s hopes of holding England?', options: ['Hubert de Burgh’s defeat of French reinforcement ships off Sandwich', 'Battle of Damme', 'Messina Harbour raid', 'Capture of Cyprus'], a: 'Hubert de Burgh’s defeat of French reinforcement ships off Sandwich', explanation: 'Destroying France’s supply fleet forced Louis to accept peace at Kingston/Lambeth.' },
      { stage: 5, q: 'How did William Marshal treat defeated rebel barons once Prince Louis sailed home in 1217?', options: ['Offering fair pardons, restored estates, and a fresh Forest Charter alongside Magna Carta', 'Executing every lord north of York', 'Giving London to Poitevin captains', 'Abolishing Magna Carta completely'], a: 'Offering fair pardons, restored estates, and a fresh Forest Charter alongside Magna Carta', explanation: 'Reconciliation rather than revenge healed England after two years of war.' },
    ],
    tasks: {
      recto_focus: '1216 Turnaround Bridge & Paper 2B Q4(c) Essay (Marshal & Defeat of Invasion)',
      exam_focus: '16m How Far Agree (Q4c)',
    },
    exam_practice: {
      q4a: {
        question: 'Describe two problems facing Henry III’s supporters immediately after King John’s death in October 1216. [4 marks]',
        feature1_model:
          'One problem was the strength of French Prince Louis’s invasion. Louis held London, Westminster Abbey, and around two-thirds of English barons across wealthy eastern shires.',
        feature2_model:
          'A second problem was the king’s youth and lack of ceremony. Henry III was only nine years old, and royalists had to crown him quickly at Gloucester using his mother’s plain gold circlet without Westminster regalia.',
      },
      q4c: {
        question: '‘King John’s death in October 1216 was the main reason why Prince Louis’s invasion of England failed.’ How far do you agree? [16 marks]',
        stimulus: ['John’s death removing baronial hatred', 'William Marshal’s role as Protector and the 1216 Magna Carta reissue'],
        tier_l1:
          'John died at Newark Castle in October 1216, so rebels did not hate little Henry III anymore. Also William Marshal reissued Magna Carta in November 1216 and won the Battle of Lincoln.',
        tier_l2:
          'John’s death was clearly crucial: barons had rebelled against John personally, so replacing him with nine-year-old Henry III took away their motive to serve French Prince Louis. However, equally decisive was William Marshal becoming Protector, reissuing Magna Carta at Bristol in November 1216, and working alongside Papal Legate Guala and loyal garrison commanders like Hubert de Burgh and Nicola de la Haye.',
        tier_l4:
          '<p>There is strong support for arguing that King John’s sudden death at Newark Castle on 18–19 October 1216 transformed England’s civil war overnight. For eighteen months, English barons had endured French alliance largely out of deep personal distrust and hatred toward John himself. Replacing a tyrannical, excommunicated king with his blameless nine-year-old son Henry III instantly weakened Prince Louis’s moral appeal, turning French knights from welcome rescuers into suspicious foreign conquerors.</p><p>Nevertheless, John’s death alone could never have saved a helpless boy-king without William Marshal’s statesmanship as Protector. Accepting charge of the fractured realm at nearly seventy, Marshal moved within weeks to secure Henry’s coronation at Gloucester and reissue a modified Magna Carta at Bristol in November 1216—proving Henry III’s government offered the fair laws barons wanted, thereby tempting undecided rebels smoothly back from Louis.</p><p>Finally, decisive military and papal resolve sealed Louis’s expulsion. Papal Legate Guala turned royal resistance into a blessed crusade, while stubborn royalist commanders—Hubert de Burgh holding Dover throughout 1216 and Nicola de la Haye defending Lincoln before Marshal’s May 1217 triumph and the naval victory off Sandwich—broke French supply lines. Overall, therefore, John’s death created the vital political opening, yet William Marshal’s Bristol charter and military leadership actually won the crown back.</p>',
      },
    },
    four_corners: {
      prompt: 'Which factor proved most decisive in saving England’s crown between October 1216 and summer 1217?',
      corners: [
        { label: 'John’s Death at Newark', summary: 'Removed the personal target of noble hatred so rebels no longer needed a French king.' },
        { label: 'William Marshal & Bristol 1216', summary: 'Trusted elder Protector reissued Magna Carta, peeling English barons cleanly from Louis.' },
        { label: 'Stubborn Royalist Castles', summary: 'Hubert de Burgh at Dover and Nicola de la Haye at Lincoln blocked total French victory.' },
        { label: 'Papal Legate Guala’s Crusade', summary: 'Crowning Henry under Rome’s flag gave loyalists moral force and white crosses.' },
      ],
    },
    standoff: {
      prompt: 'Did England survive 1216 mainly because King John died, or because William Marshal was a brilliant Protector?',
      leftSide: {
        title: 'King John’s Death Removed the Obstacle',
        points: [
          'As long as John lived, barons distrusted every royal promise and stayed tied to Prince Louis.',
          'Nine-year-old Henry III carried zero blame for de Braose killings, Bouvines, or fines.',
          'Even royalist bishops found it far easier to rally England around an innocent boy.',
        ],
      },
      rightSide: {
        title: 'William Marshal Turned Death Into Victory',
        points: [
          'Without respected leadership, terrified boy-king Henry could have been swept aside inside weeks.',
          'Reissuing Magna Carta in November 1216 required wise statecraft, not just John’s grave.',
          'Marshal personally led knights at Lincoln and offered generous pardons to reunite England.',
        ],
      },
    },
  },
];

module.exports = { KT3_LESSONS };
