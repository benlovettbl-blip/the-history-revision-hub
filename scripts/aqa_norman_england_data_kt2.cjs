/**
 * Part 2 (KT2) Lesson Data (Lessons 5–8)
 * AQA GCSE (9–1) History Paper 2 Section B (8145/2B/A):
 * Norman England, c1066–c1100 — Life under the Normans
 */

const KT2_LESSONS = [
  // ==========================================================================
  // LESSON 5 (KT 2.1): Feudalism, Landholding, Lordship & Aristocracy
  // ==========================================================================
  {
    id: 'lesson_2_1',
    num: '05',
    ktNum: 2,
    prefix: 'KT 2.1',
    thematic_strand: 'Feudalism, Law & Society',
    title: 'KT 2.1: Feudalism, Landholding, Lordship & Patronage',
    enquiry: 'How did the Norman feudal system transform landholding, lordship, and England’s aristocracy?',
    datesBadge: '1066–c1100',
    topicLabel: 'Part 2 (KT2): Life under the Normans',
    specification_anchor:
      '2.1 Feudalism and government: roles, rights, and responsibilities of the king, tenants-in-chief, knights, and peasants; landholding, lordship, patronage, military service (knight service), inheritance, and changes to the Anglo-Saxon and Norman aristocracies.',
    learning_objective:
      'Explain the roles, rights, and responsibilities of the feudal system, landholding, knight service, inheritance, and the replacement of the Anglo-Saxon aristocracy.',
    banner_image: '/images/aqa_norman_england/l05_portchester_castle.jpg',
    banner_caption:
      'Norman stone Great Keep inside Portchester Castle, Hampshire, commanding coastal estates granted to loyal tenants-in-chief (CC BY-SA 2.0).',
    bridges: ['King & Tenants', 'Knight Service', 'Peasant Duties', 'Feudal Reliefs', 'New Aristocracy'],
    stages: [
      {
        stage: 1,
        date: '1066–1086',
        title: 'King, Tenants-in-Chief & Feudal Landholding',
        tag: '👑 FEUDAL PYRAMID',
        actor: 'King William I & Tenants-in-Chief',
        trigger: 'Declaring all English soil belonged to the Crown, William leased land in return for oaths and soldiers.',
        desc: 'Feudalism and government • king • tenants-in-chief • landholding • lordship',
        connective:
          'Bound every great Norman baron directly to the king through sworn homage and strict legal duties.',
        question: 'What were the roles and rights of the king and tenants-in-chief under feudalism?',
        level_4:
          'Under Norman Feudalism and government, the king owned all land and granted fiefs to roughly two hundred tenants-in-chief (barons and bishops), who held rights to manor income and local courts in return for taxes and knight service.',
        image: '/images/aqa_norman_england/l05_paxs_lincoln_penny.jpg',
        image_alt: 'Hammered silver PAXS penny minted at Lincoln showing King William I holding a royal sceptre',
        caption:
          'Lincoln silver PAXS penny of William I, highlighting royal control over town wealth and feudal tax revenues (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: '~200 Tenants-in-Chief • Owned All Soil',
        vss_html:
          'Under <strong>Feudalism and government</strong>, clear roles, <strong>rights, and responsibilities</strong> bound the <strong>king</strong>, barons (<strong>tenants-in-chief</strong>), and <strong>lordship</strong> loyalty.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> After 1066, Norman <strong>Feudalism and government</strong> reshaped who owned English soil and why. Under the new law of <strong>landholding</strong>, the <strong>king</strong> claimed personal ownership of every acre in England. William kept roughly a fifth for royal estates and split the rest into fiefs. About two hundred loyal <strong>tenants-in-chief</strong>—barons, earls, and rich bishops—knelt in homage swearing loyalty.',
          '<span class="para-ref">[1.2]</span> Clear <strong>roles, rights, and responsibilities</strong> bound top lords to the throne. Tenants-in-chief collected peasant rents, held manor courts, and gave royal counsel. In return for this privileged <strong>lordship</strong>, barons owed royal taxes and trained soldiers whenever war came. Landowners later renewed these loyalty oaths directly at Salisbury in 1086.',
        ],
      },
      {
        stage: 2,
        date: '1066–c1100',
        title: 'Knights, Knight Service & Subinfeudation',
        tag: '🛡️ KNIGHT SERVICE',
        actor: 'Norman Knights & Sub-Tenants',
        trigger: 'Barons sub-let parts of their estates to knights who owed forty days of armed military service yearly.',
        desc: 'knights • military service • knight service • subinfeudation • scutage',
        connective:
          'Supplied William I and Rufus with roughly five thousand armoured cavalrymen without emptying the Winchester treasury.',
        question: 'How did knight service supply the Norman army without a permanent royal payroll?',
        level_4:
          'Tenants-in-chief sub-let manors to knights in return for knight service—forty days of unpaid military service yearly plus castle-guard—creating roughly five thousand mounted warriors across England.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Four Tiers of Feudal Society',
          title: 'Roles, Rights & Responsibilities Across the Norman Feudal Ladder',
          default_index: 0,
          caption: 'Tap through the four rungs to trace how land flowed downward and service flowed upward.',
          steps: [
            {
              tab_label: '1. The King',
              date: 'Crown Top',
              badge: 'Owns All Land',
              color: '#b45309',
              title: 'The King (William I & William II Rufus)',
              prose:
                'Kept twenty per cent of English land, granted fiefs for loyalty, collected feudal reliefs and forfeitures, and demanded loyalty from all landholders directly at the 1086 Oath of Salisbury.',
              so_what: 'Turned conquered soil into permanent royal authority and armed manpower.',
            },
            {
              tab_label: '2. Tenants-in-Chief',
              date: '~200 Barons & Bishops',
              badge: 'Great Lords',
              color: '#b91c1c',
              title: 'Tenants-in-Chief (Barons, Earls & Bishops)',
              prose:
                'Held huge estates straight from the king, judged tenants in honorial courts, and advised the monarch—owing fixed quotas of mounted knights and royal feudal dues.',
              so_what: 'Formed the tight Norman ruling elite replacing Saxon earls.',
            },
            {
              tab_label: '3. Knights & Peasants',
              date: '~5,000 Knights / 90% Poor',
              badge: 'Service & Labour',
              color: '#0369a1',
              title: 'Knights (Military Service) & Peasants (Food & Labour)',
              prose:
                'Knights held small manors for forty days of armed knight service yearly. At the bottom, unfree villein peasants farmed the lord’s demesne land three days weekly and could not leave without permission.',
              so_what: 'Unpaid peasant labour fed knights so knights could fight for barons and the king.',
            },
          ],
        },
        vss_stat: '40 Days Service • ~5,000 Knights',
        vss_html:
          'Barons granted manors to <strong>knights</strong> in exchange for forty days of yearly <strong>military service</strong> (<strong>knight service</strong>) and castle guard.',
        svgConfig: {
          type: 'flow',
          kicker: 'THE FEUDAL LAND-FOR-SERVICE CHAIN',
          steps: [
            { label: 'King Grants Fiefs', sub1: 'Tenants-in-chief kneel', sub2: 'Swear homage & fealty' },
            { label: 'Knight Service', sub1: '40 days armed duty', sub2: 'Plus castle-guard duty' },
            { label: 'Peasant Labour', sub1: '3 days week-work', sub2: 'Feeds knight & manor' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Because no baron fought alone, tenants-in-chief practised subinfeudation—carving estates into smaller manors for loyal <strong>knights</strong>. Land paid for each warrior’s warhorses and iron chainmail. In return, each knight owed strict <strong>military service</strong> (<strong>knight service</strong>): forty days of unpaid cavalry fighting per year, plus extra weeks guarding castles like Dover or Rochester.',
          '<span class="para-ref">[2.2]</span> Together these knight fees gave Norman kings around five thousand elite horsemen ready at royal summons. By the 1090s under William II Rufus, barons and bishops increasingly paid a cash tax called scutage instead of sending knights. That silver let the king hire tougher professional mercenaries and tighten royal control.',
        ],
      },
      {
        stage: 3,
        date: '1066–c1100',
        title: 'Peasants, Villeins & Manorial Duties',
        tag: '🌾 LIFE AT THE BASE',
        actor: 'Anglo-Saxon Villeins, Bordars & Slaves',
        trigger: 'At the base of feudalism, English villagers lost ancient freedoms and owed harsh weekly labour on Norman lords’ strips.',
        desc: 'peasants • villeins • labour service • bordars • slaves',
        connective:
          'Turned free Anglo-Saxon ceorls into tied tenants whose sweat funded every stone keep and cathedral.',
        question: 'How did the feudal system affect ordinary Anglo-Saxon peasants?',
        level_4:
          'Over ninety per cent of people were peasants—mostly unfree villeins and poor bordars—who lost freedom under Norman lords, owing two to three days of unpaid week-work plus harvest boons and marriage fines.',
        image: '/images/aqa_norman_england/l07_watermill_ms.jpg',
        image_alt: 'Medieval illuminated manuscript scene showing a rural watermill and stream',
        caption:
          'Medieval watermill illumination, illustrating manorial mills where Norman lords forced villagers to grind grain for a heavy fee (CC0).',
        vss_photo: true,
        vss_stat: '90%+ Population • Lost Free Status',
        vss_html:
          'At the bottom, English <strong>peasants</strong> paid heavy rents, mill fees, and unpaid weekly labour to feed Norman knights and barons.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> More than ninety per cent of England’s people were <strong>peasants</strong> working at the base of the feudal ladder. Before 1066, many English ceorls farmed independently and could choose new lords. Under harsh Norman lords, most sank into unfree villeins or poorer cottars (bordars). They were bound by birth to their manor and needed a fine to leave or marry.',
          '<span class="para-ref">[3.2]</span> Villeins farmed small scattered strips to feed their families, yet owed strict unpaid labour service. Every week they gave two or three days ploughing, ditching, or carting on the lord’s demesne land, plus harvest "boon-days". Villagers also baked in the lord’s oven and ground wheat at his watermill for steep fees, though chattel slavery slowly declined.',
        ],
      },
      {
        stage: 4,
        date: '1066–c1100',
        title: 'Patronage, Primogeniture & Feudal Inheritance',
        tag: '⚖️ RELIEF & WARDSHIP',
        actor: 'Norman Heirs, Widows & Crown Clerks',
        trigger: 'Eldest sons inherited whole estates via primogeniture, yet had to pay crushing royal "relief" taxes first.',
        desc: 'patronage • inheritance • primogeniture • relief • forfeiture',
        connective:
          'Gave Norman kings constant financial leverage over every noble family whenever a baron died or rebelled.',
        question: 'Why did Norman inheritance rules give the king powerful control over barons?',
        level_4:
          'Norman primogeniture kept estates intact under the eldest son, while Crown inheritance rights—charging heavy reliefs to claim land, controlling underage wards, and confiscating rebels’ fiefs via forfeiture—reinforced patronage and royal power.',
        image: '/images/aqa_norman_england/l05_bayeux_dinan.jpg',
        image_alt: 'Bayeux Tapestry Scene 19 showing knights attacking Dinan motte-and-bailey castle as keys are handed over',
        caption:
          'Bayeux Tapestry Scene 19: Duke William’s knights storming Dinan castle, capturing the warrior culture behind primogeniture and fief loyalty (Public Domain).',
        vss_photo: true,
        vss_stat: 'Eldest Son Inherits • Heavy Reliefs',
        vss_html:
          'Through land <strong>patronage</strong> and strict <strong>inheritance</strong> rules (primogeniture and feudal reliefs), kings held financial leverage over noble heirs.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Norman <strong>patronage</strong> came with tight legal strings attached. Under Anglo-Saxon custom, dying fathers often divided estates among several sons, shrinking family estates over time. Normans brought strict <strong>primogeniture</strong>: the eldest son inherited the entire estate intact so a single lord could still afford knight service and stone castles.',
          '<span class="para-ref">[4.2]</span> Crucial Crown rights surrounded every noble <strong>inheritance</strong>. When a tenant-in-chief died, land reverted temporarily to the king until the heir paid a cash tax called a relief. William II Rufus and Ranulf Flambard drove reliefs sky-high. If heirs were underage or female, the Crown held wardship of estates and arranged noble marriages, while treason brought instant forfeiture.',
        ],
      },
      {
        stage: 5,
        date: '1066–1086',
        title: 'Replacement of the Anglo-Saxon Aristocracy',
        tag: '🔄 ELITE TAKEOVER',
        actor: 'Dispossessed English Thegns & New Norman Barons',
        trigger: 'By 1086, fewer than five per cent of England’s soil stayed in native English hands.',
        desc: 'Anglo-Saxon and Norman aristocracies • dispossession • 1086 Domesday • Odo & Mortain',
        connective:
          'Wiped out an entire native ruling class in twenty years, replacing Old English lords with French-speaking barons.',
        question: 'How completely did the Norman aristocracy replace the Anglo-Saxon elite by 1086?',
        level_4:
          'By 1086 the Anglo-Saxon and Norman aristocracies had swapped places completely: after Hastings and the 1067–75 revolts, native English families kept under five per cent of England’s land while roughly two hundred Norman barons and bishops ruled the shires.',
        image: '/images/aqa_norman_england/l03_shrewsbury_castle.jpg',
        image_alt: 'Red sandstone Norman fortress walls and gate of Shrewsbury Castle',
        caption:
          'Shrewsbury Castle, seat of Norman Marcher Earl Roger of Montgomery who replaced vast Anglo-Saxon estates along the Shropshire border (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: '<5% English Land Left • 1086',
        vss_html:
          'By 1086, the <strong>Anglo-Saxon and Norman aristocracies</strong> had reversed: native lords kept under 5% of land as French barons took over.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Twenty years after Hastings, the contrast between the <strong>Anglo-Saxon and Norman aristocracies</strong> was astonishing. At first William let obedient survivors such as Edwin, Morcar, and Waltheof keep lands, hoping for peaceful fusion. Yet after every failed rising between 1067 and 1075, William declared rebels traitors and handed their English shires straight to Norman followers.',
          '<span class="para-ref">[5.2]</span> By 1086, native English lords controlled less than five per cent of England’s land—only two minor English tenants-in-chief survived, Thurkill of Arden and Colswein of Lincoln. Half of all English wealth sat inside just eleven Norman families, led by Robert of Mortain and Bishop Odo. Disinherited Saxon thegns scraped a living on small scraps, turned outlaw, or fled to Constantinople.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Norman Stone Ruins of Ludlow Castle in the Welsh Marches',
        type: 'image',
        image: '/images/aqa_norman_england/l03_ludlow_castle.jpg',
        image_alt: 'Grey stone towers and curtain wall of Ludlow Castle rising above Shropshire countryside',
        caption:
          'Ludlow Castle in Shropshire, raised by the Norman Lacy family to anchor baronial lordship and feudal knight fees along the Marches (Public Domain).',
        provenance: '11th-century Marcher stone castle erected by Norman tenants-in-chief.',
        question_badge: 'Baronial Lordship',
        question: 'How does Source A reflect the wealth and responsibilities of Norman tenants-in-chief?',
        model_answer:
          'Source A shows how top Norman barons like the Lacy family used immense confiscated English manor revenues to raise permanent stone fortresses guarding border frontiers and housing loyal knights.',
        context:
          'Walter de Lacy held scores of English manors, owing knight service and border defence directly to King William.',
        discussion_prompt:
          'Why could a tenant-in-chief afford stone castles like Ludlow while disinherited English thegns vanished?',
      },
      {
        letter: 'B',
        title: 'Bayeux Tapestry Scene 45: Raising Hastings Motte Castle',
        type: 'image',
        image: '/images/aqa_norman_england/l02_bayeux_hastings_motte.jpg',
        image_alt: 'Bayeux Tapestry Scene 45 showing labourers with spades building a layered earth castle mound under Norman supervision',
        caption:
          'Bayeux Tapestry Scene 45: Workers digging trenches with spades to heap up Hastings’ motte while an armed Norman oversees labour (Public Domain).',
        provenance: '11th-century Bayeux Tapestry depiction of Norman castle construction.',
        question_badge: 'Feudal Labour',
        question: 'What does Source B reveal about the relationship between Norman lords and ordinary workers?',
        model_answer:
          'Source B visually contrasts unarmed labourers digging earthworks with an armoured Norman supervisor, showing how Norman lordship relied directly on commanding English labour from day one.',
        context:
          'Under feudal custom, local villagers owed both farm work and compulsory castle-building or bridge-repair duties.',
        discussion_prompt:
          'How did feudal castle-building duties affect peasant daily life across Norman shires?',
      },
      {
        letter: 'C',
        title: 'King William I Summons Abbot Æthelwig of Evesham’s Knights (c1072)',
        type: 'text',
        quote:
          'William, King of the English, to Abbot Æthelwig, greeting. I command you to summon all those subject to your command and jurisdiction, so that you have ready before me at Clarendon on the octave of Pentecost all the knights you owe me, fully equipped.',
        provenance:
          'Adapted from a surviving 1072 Latin royal writ of King William I ordering feudal knight service.',
        question_badge: 'Feudal Obligations',
        question: 'What does Source C prove about how feudal knight service worked in practice?',
        model_answer:
          'Source C proves that even abbots and bishops acted as tenants-in-chief, required by royal writ to muster specific quotas of fully armoured knights whenever the king summoned an army.',
        context:
          'Evesham Abbey had to supply five knights, while richer bishoprics like Winchester or Canterbury owed sixty knights each.',
        discussion_prompt:
          'Why did turning bishops and abbots into feudal tenants-in-chief sometimes create clashes between king and Pope?',
      },
      {
        letter: 'D',
        title: 'A Dispossessed Anglo-Saxon Family’s Petition After 1071',
        type: 'text',
        quote:
          'My father held three hides in Lincolnshire freely under King Edward and paid Danegeld honestly. Now a Norman knight named Robert sits in our timber hall, demanding three days of ploughing weekly and a silver fine before my sister may wed.',
        provenance:
          'Adapted from Domesday Book landholding disputes (clamores) and 11th-century manorial transition records.',
        question_badge: 'Voices from Below',
        question: 'How does Source D illustrate the human impact of replacing the Anglo-Saxon aristocracy?',
        model_answer:
          'Source D highlights the sharp drop in social status suffered by ordinary English landholders, who lost free property rights to Norman knights and faced new unpaid labour and marriage fines.',
        context:
          'Domesday Book contains hundreds of "clamores" (disputed claims) where English widows and thegns begged commissioners to restore stolen hides.',
        discussion_prompt:
          'Why did so few English claimants win their land back even when Domesday proved Norman seizures were illegal?',
      },
      {
        letter: 'E',
        title: 'Countess Judith & The Disputed Midlands Inheritance (1076–86)',
        type: 'text',
        quote:
          'After Earl Waltheof died on the Winchester scaffold, King William gifted his widow Judith—his own niece—dozens of Midlands manors. When Judith refused to marry a lame Norman knight chosen by the king, William stripped her English lands away into royal hands.',
        provenance:
          'Adapted from the Chronicle of Crowland Abbey and Domesday Book entries for Countess Judith (1086).',
        question_badge: 'Women & Patronage',
        question: 'What does Source E show about royal patronage and inheritance for even high-born Norman women?',
        model_answer:
          'Source E shows that while Norman conquest enriched royal kinswomen like Countess Judith with huge English estates, the king tightly controlled noble heiresses’ marriages and could forfeit their lands if disobeyed.',
        context:
          'Judith remained one of the wealthiest female tenants-in-chief in 1086 despite losing parts of her Northamptonshire estates.',
        discussion_prompt:
          'Why did Norman kings guard the marriages of wealthy widows and heiresses so closely?',
      },
    ],
    vocab: [
      { term: 'Feudal system', definition: 'Hierarchy where the king owned all land and granted estates downward in exchange for military service and labour.' },
      { term: 'Tenants-in-chief', definition: 'Roughly two hundred Norman barons, earls, and bishops holding estates directly from the king.' },
      { term: 'Knight service', definition: 'Forty days of unpaid armed cavalry duty per year owed by knights in return for holding a manor.' },
      { term: 'Homage', definition: 'Solemn ceremony where a vassal knelt, placed hands inside his lord’s hands, and swore lifelong loyalty.' },
      { term: 'Villeins', definition: 'Unfree peasant farmers bound to a manor who owed unpaid weekly labour and could not leave without permission.' },
      { term: 'Primogeniture', definition: 'Norman inheritance custom passing an entire estate intact to the eldest surviving son.' },
      { term: 'Feudal relief', definition: 'Cash inheritance tax paid to the king by a noble heir before taking over his late father’s estate.' },
      { term: 'Forfeiture', definition: 'Punishment stripping all lands away into royal hands when a baron rebelled or broke feudal duties.' },
    ],
    vocab_cloze_text:
      'Under the [Feudal system], around two hundred [Tenants-in-chief] knelt in solemn [Homage] to the king, owing [Knight service] of forty days yearly. Below them, unfree [Villeins] owed weekly farm labour. Meanwhile, [Primogeniture] kept estates whole for eldest sons—who paid a heavy [Feudal relief] or risked [Forfeiture] if disloyal.',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'What official sealed documents carried King William’s orders rapidly across English shires?', answer: 'Royal writs', explanation: 'William preserved Anglo-Saxon sealed writs in Old English and Latin.' },
        { stage: 2, question: 'Why did King William I arrest his half-brother Bishop Odo in 1082?', answer: 'Odo raised knights without royal permission', explanation: 'William imprisoned Odo as Earl of Kent until 1087.' },
        { stage: 3, question: 'Who inherited Normandy and who inherited England upon William I’s death in 1087?', answer: 'Robert Curthose took Normandy and William II took England', explanation: 'Splitting the realms created conflicting cross-Channel loyalties.' },
        { stage: 4, question: 'Which two castles did William II Rufus capture to defeat Odo’s 1088 rebellion?', answer: 'Pevensey and Rochester', explanation: 'Supported by English fyrd soldiers, Rufus starved Odo into exile.' },
        { stage: 5, question: 'Where was King William II Rufus fatally shot by an arrow on 2 August 1100?', answer: 'The New Forest', explanation: 'Rufus’s sudden New Forest death enabled Henry I to seize Winchester’s treasury.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'Roughly what proportion of English land did King William keep directly as royal estates?', options: ['Around one-fifth', 'Zero per cent', 'Ninety per cent', 'Half'], a: 'Around one-fifth', explanation: 'William retained roughly 20% for the Crown and granted the rest to barons and the Church.' },
      { stage: 1, q: 'Roughly how many Norman tenants-in-chief held land directly from the king?', options: ['Around two hundred', 'Five thousand', 'Twelve', 'Two million'], a: 'Around two hundred', explanation: 'About 200 barons and bishops received vast scattered estates.' },
      { stage: 1, q: 'What solemn ceremony bound a tenant-in-chief to serve his king loyally?', options: ['Kneeling in homage', 'Paying Danegeld', 'Signing Magna Carta', 'Entering a monastery'], a: 'Kneeling in homage', explanation: 'Barons placed their hands between the king’s hands and swore lifelong loyalty.' },
      { stage: 1, q: 'Where did William I summon all major landowners to swear direct royal loyalty in 1086?', options: ['Salisbury', 'York', 'Exeter', 'Durham'], a: 'Salisbury', explanation: 'The 1086 Oath of Salisbury bound sub-tenants to put the king above all barons.' },
      { stage: 2, q: 'How many days of unpaid military knight service did a knight normally owe each year?', options: ['Forty days', 'Three hundred days', 'Five days', 'One hundred days'], a: 'Forty days', explanation: 'Forty days’ cavalry service plus castle-guard formed the backbone of Norman defence.' },
      { stage: 2, q: 'Roughly how many trained mounted knights did feudal knight service supply across England?', options: ['Around five thousand', 'Fifty', 'One hundred thousand', 'Two hundred'], a: 'Around five thousand', explanation: 'Subinfeudation supported roughly 5,000 armoured cavalrymen.' },
      { stage: 2, q: 'What term describes tenants-in-chief granting smaller manors to knights in return for service?', options: ['Subinfeudation', 'Primogeniture', 'Simony', 'Burgage'], a: 'Subinfeudation', explanation: 'Barons split large fiefs into knight fees to meet royal soldier quotas.' },
      { stage: 2, q: 'What cash payment increasingly replaced physical knight service by the 1090s under Rufus?', options: ['Scutage', 'Murdrum', 'Wergild', 'Relief'], a: 'Scutage', explanation: 'Barons paid shield money (scutage) so the king could hire mercenary troops.' },
      { stage: 3, q: 'Roughly what share of England’s population were peasants working at the base of feudalism?', options: ['Over ninety per cent', 'Ten per cent', 'Fifty per cent', 'Twenty per cent'], a: 'Over ninety per cent', explanation: 'Nine out of ten people farmed the countryside as villeins, bordars, or cottars.' },
      { stage: 3, q: 'How many days a week did an unfree villein typically owe unpaid work on the lord’s demesne?', options: ['Two or three days', 'Seven days', 'One day a year', 'Zero days'], a: 'Two or three days', explanation: 'Villeins worked two to three days weekly plus extra harvest boon-days.' },
      { stage: 3, q: 'Why did unfree villeins lose personal freedom compared with pre-1066 English ceorls?', options: ['They could not leave the manor or marry without paying the lord', 'They had to fight as mounted knights', 'They moved to Normandy', 'They became town mayors'], a: 'They could not leave the manor or marry without paying the lord', explanation: 'Norman lordship tied villagers tightly to the manor and charged marriage and mill fees.' },
      { stage: 3, q: 'What social group slowly declined in numbers across England under Norman manorial rule?', options: ['Chattel slaves', 'Tenants-in-chief', 'French knights', 'Sheriffs'], a: 'Chattel slaves', explanation: 'Outright slaves dropped sharply as lords merged poor workers into tied peasant tenants.' },
      { stage: 4, q: 'How did Norman primogeniture differ from older Anglo-Saxon inheritance custom?', options: ['The eldest son inherited the entire estate intact', 'Land was split equally among every cousin', 'Daughters inherited all castles first', 'Villagers elected their new baron'], a: 'The eldest son inherited the entire estate intact', explanation: 'Keeping estates whole preserved enough income to afford knights and castles.' },
      { stage: 4, q: 'What was a feudal "relief" paid to the Norman king?', options: ['A cash tax paid by an heir before receiving land', 'A monastery charity handout for beggars', 'A fine for missing church', 'Free corn given during winter'], a: 'A cash tax paid by an heir before receiving land', explanation: 'William II Rufus and Flambard raised inheritance reliefs steeply for revenue.' },
      { stage: 4, q: 'What did Crown "wardship" allow the king to control when a baron left an underage heir?', options: ['Estates and noble marriages', 'Only the parish church bells', 'French wine exports', 'Danish longships'], a: 'Estates and noble marriages', explanation: 'Kings pocketed estate income until heirs came of age and sold rich marriage matches.' },
      { stage: 4, q: 'What happened to a baron’s fiefs under forfeiture if he broke homage or rebelled?', options: ['Instant forfeiture to the king', 'They passed straight to his eldest brother', 'Peasants divided the manor', 'The Pope sold them in Rome'], a: 'Instant forfeiture to the king', explanation: 'Forfeiture gave the king fresh land patronage to reward loyal knights.' },
      { stage: 5, q: 'By 1086, roughly how much of England’s land remained in native Anglo-Saxon hands?', options: ['Less than five per cent', 'Fifty per cent', 'Seventy-five per cent', 'One hundred per cent'], a: 'Less than five per cent', explanation: 'Within twenty years, almost the entire native aristocracy was swept away.' },
      { stage: 5, q: 'Which two native Englishmen remained the sole notable lay tenants-in-chief in 1086?', options: ['Thurkill of Arden and Colswein of Lincoln', 'Harold and Tostig', 'Edwin and Morcar', 'Hereward and Waltheof'], a: 'Thurkill of Arden and Colswein of Lincoln', explanation: 'Only two small English-born tenants-in-chief survived alongside Norman magnates.' },
      { stage: 5, q: 'How much of England’s total land wealth was concentrated in just eleven Norman families by 1086?', options: ['Roughly half', 'One-tenth', 'All of Scotland', 'Two per cent'], a: 'Roughly half', explanation: 'Royal kinsmen such as Robert of Mortain and Bishop Odo held vast cross-county wealth.' },
      { stage: 5, q: 'Where did some dispossessed English thegns flee rather than submit to Norman lords?', options: ['Fled to Constantinople', 'Greenland', 'Spain’s Armada', 'Ireland’s Atlantic coast only'], a: 'Fled to Constantinople', explanation: 'Exiled Saxon warriors famously joined the Varangian Guard in Constantinople.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about the impact of Norman feudalism on English society? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern social history textbook (2020)',
          text: 'The Norman feudal system brought swift, orderly justice and stability for everyone in England. By giving every baron, knight, and peasant clear protective rights, feudalism created a fair partnership from top to bottom.',
        },
        tier_l1:
          'Interpretation A says feudalism was fair for everyone. Actually peasants lost freedom and worked three days a week for Norman lords, though kings and barons got order and knights.',
        tier_l2:
          'Interpretation A is partly convincing because feudalism gave the king and roughly 200 Norman tenants-in-chief clear order, knight service of 5,000 horsemen, and strict inheritance laws. However, calling it a "fair partnership" for peasants is unconvincing because native English lords lost 95% of their land and free ceorls sank into unfree villeins owing unpaid week-work and mill fines.',
        tier_l4:
          '<p>Interpretation A is convincing only when viewing the upper levels of Norman government from the monarch’s perspective. Feudalism and government certainly imposed crisp hierarchy and military stability at the top: by declaring all English soil Crown property and granting fiefs to roughly two hundred loyal tenants-in-chief in exchange for sworn homage and forty days’ knight service, William I secured around five thousand armoured horsemen while eliminating chaotic private civil wars through strict primogeniture and the 1086 Oath of Salisbury.</p><p>However, Interpretation A’s portrayal of feudalism as a "fair partnership" benefiting everyone in England is overwhelmingly unconvincing. For the native Anglo-Saxon aristocracy, Norman lordship meant total dispossession rather than partnership: after Hastings and the 1067–75 revolts, less than five per cent of England’s land remained in English hands by 1086, leaving half the kingdom concentrated in just eleven Norman families.</p><p>Worse still, for over ninety per cent of society—everyday English peasants—feudalism meant shrinking freedom and heavier exploitation. Free Anglo-Saxon ceorls were pushed downward into tied unfree villeins and poor bordars, forbidden to leave the manor or marry without paying fines, and forced to perform two or three days of unpaid weekly labour on their lord’s demesne plus costly mill and oven dues. Thus, Interpretation A mistakes top-down military order for genuine social fairness.</p>',
      },
      q2: {
        question: 'Explain what was important about feudal landholding and inheritance laws for Norman kings. [8 marks]',
        tier_l1:
          'Feudal landholding and inheritance laws were important because the king owned all the land and made barons pay reliefs and give him knights.',
        tier_l2:
          'Feudal landholding was important because granting scattered fiefs to tenants-in-chief bought loyalty and supplied 5,000 knights without paying permanent wages. Inheritance rules like primogeniture, reliefs, and wardship were also vital because they kept estates strong enough for knight service while giving William I and Rufus huge cash taxes and control over noble marriages.',
        tier_l4:
          '<p>Feudal landholding was fundamentally important because it turned conquered English soil into both political loyalty and reliable military force. Because the king claimed ultimate ownership of every acre, William I used land patronage selectively—rewarding roughly two hundred Norman tenants-in-chief with estates scattered across multiple counties so none could easily mount regional rebellion outside the Welsh Marches. In return for holding land, barons knelt in homage and supplied forty days of annual knight service, giving the Crown around five thousand armoured cavalrymen without emptying the Winchester treasury.</p><p>Equally important, Norman inheritance customs handed monarchs continuous financial and dynastic leverage over noble families. Enforcing primogeniture ensured estates passed intact to the eldest son rather than splitting into tiny farms too poor to equip knights. Crucially, whenever a tenant-in-chief died, his fief reverted to the Crown until his heir paid a heavy feudal relief—money William II Rufus and Ranulf Flambard drove sharply higher—while wardship allowed the king to run minors’ estates and sell wealthy widows’ marriages.</p><p>Combined with instant forfeiture for treason, feudal landholding and inheritance laws ensured baronial wealth remained permanently dependent on royal goodwill.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which landholding and the aristocracy changed in England between 1066 and 1086. [8 marks]',
        tier_l1:
          'After 1066 William took English land from rebels and gave it to Normans. By 1086, English lords owned less than 5% of the land and Normans built castles and introduced feudalism.',
        tier_l2:
          'Immediately after Hastings William seized Harold’s family lands, briefly allowing compliant earls like Edwin, Morcar, and Waltheof to keep estates. However, following the 1067–75 revolts, William used forfeiture to wipe out native Anglo-Saxon aristocrats—leaving under 5% of land in English hands by 1086 as 200 Norman tenants-in-chief imposed feudal knight service and primogeniture.',
        tier_l4:
          '<p>Immediately after his Christmas 1066 coronation, King William I claimed ownership of all English land and seized the vast estates of Harold Godwinson and warriors killed at Hastings to reward loyal Norman barons. At first, William retained cooperative native leaders—including Earls Edwin, Morcar, and Waltheof—hoping for a mixed Anglo-Norman ruling class under sworn homage.</p><p>However, repeated uprisings between 1067 and 1075 accelerated total dispossession through feudal forfeiture. As Exeter, northern Yorkshire, Ely, and the 1075 Earls failed, William stripped rebel English families systematically and handed whole counties to French-speaking tenants-in-chief such as Roger of Montgomery in Shropshire and William de Warenne in Sussex and Norfolk. Simultaneously, Norman primogeniture replaced English estate-sharing while subinfeudation planted thousands of Norman knights into village halls.</p><p>By the time the 1086 Domesday Book surveyed England, the Anglo-Saxon aristocracy had virtually vanished: less than five per cent of land remained in native hands, only two minor English tenants-in-chief survived, and half the kingdom belonged to eleven great Norman dynasties.</p>',
      },
    },
    four_corners: {
      prompt: 'Which element of the feudal system gave Norman kings the STRONGEST control over England?',
      corners: [
        { label: 'Crown Ownership of Soil', summary: 'Every acre belonged to the king, tying all barons via homage and forfeiture.' },
        { label: '5,000-Knight Army', summary: 'Knight service supplied rapid heavy cavalry and castle guards at low cost.' },
        { label: 'Reliefs & Wardship', summary: 'Inheritance taxes and control over noble widows and heirs kept barons dependent.' },
        { label: 'Replacing Saxon Barons', summary: 'Handing 95% of land to 200 Norman lords removed native leadership.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 6 (KT 2.2): Law, Justice, Forest Laws & the Domesday Book
  // ==========================================================================
  {
    id: 'lesson_2_2',
    num: '06',
    ktNum: 2,
    prefix: 'KT 2.2',
    thematic_strand: 'Feudalism, Law & Society',
    title: 'KT 2.2: Law, Justice, Forest Laws & the Domesday Book',
    enquiry: 'How did the legal system, Forest laws, and the Domesday Book tighten Norman royal control?',
    datesBadge: '1066–c1100',
    topicLabel: 'Part 2 (KT2): Life under the Normans',
    specification_anchor:
      '2.2 Anglo-Saxon and Norman government systems, justice, trial by ordeal, trial by battle, and the murdrum fine; the Domesday Book (1085–1086) and Forest laws: purpose, impact, and significance for royal control.',
    learning_objective:
      'Compare continuity and change in Anglo-Saxon and Norman justice (ordeal, trial by battle, murdrum fine) and evaluate the purpose, impact, and significance of Forest laws and the Domesday Book (1085–1086).',
    banner_image: '/images/aqa_norman_england/l06_great_domesday_book.jpg',
    banner_caption:
      'Folio from the Great Domesday Book (1086), the monumental Latin land and tax register commissioned by King William I at Gloucester (OGL v3.0).',
    bridges: ['Saxon Continuity', 'Battle & Murdrum', 'Forest Laws', '1085–86 Survey', 'Royal Control'],
    stages: [
      {
        stage: 1,
        date: '1066–c1100',
        title: 'Continuity in Government, Courts & Trial by Ordeal',
        tag: '⚖️ LEGAL CONTINUITY',
        actor: 'Sheriffs, Shire Courts & Parish Priests',
        trigger: 'Rather than scrap England’s efficient laws, Normans kept shire courts, tithings, and trial by ordeal.',
        desc: 'Anglo-Saxon and Norman government systems • justice • trial by ordeal • sheriffs',
        connective:
          'Showed Normans respected proven local policing and courts that kept order cheaply across every village.',
        question: 'Why did Normans keep much of the Anglo-Saxon government and justice system?',
        level_4:
          'Comparing Anglo-Saxon and Norman government systems shows wide continuity: Normans kept shire and hundred courts, tithing groups, local sheriffs (now French-speaking), and God-judging trial by ordeal by hot iron or cold water.',
        image: '/images/aqa_norman_england/l06_trial_by_ordeal_ms.jpg',
        image_alt: 'Twelfth-century manuscript illumination showing a priest blessing hot iron over fire for trial by ordeal',
        caption:
          'Twelfth-century illuminated ritual ("Benedictio ferri in igne") showing a priest blessing red-hot iron for trial by ordeal as the accused approaches (Public Domain).',
        vss_photo: true,
        vss_stat: 'Shire Courts & Ordeal Kept • Cheap Order',
        vss_html:
          'Comparing <strong>Anglo-Saxon and Norman government systems</strong> shows strong continuity in sheriffs, shire courts, <strong>justice</strong>, and <strong>trial by ordeal</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Comparing <strong>Anglo-Saxon and Norman government systems</strong> reveals striking continuity alongside tough new controls. Pre-1066 England possessed Europe’s best-organised local policing. William kept shire courts, local hundred courts, and the tithing system—where every male villager over twelve belonged to a group of ten responsible for bringing criminals to court. Replacing native earls with Norman <strong>sheriffs</strong> kept tax and court machinery humming smoothly.',
          '<span class="para-ref">[1.2]</span> Everyday village <strong>justice</strong> also kept traditional <strong>trial by ordeal</strong> when witnesses clashed. Priests fasted and prayed before testing suspects with red-hot iron, bandaged for three days to see if God healed the burn. Alternatively, bound suspects entered cold water, where pure water supposedly rejected the guilty by floating them. Both peoples trusted God to expose truth.',
        ],
      },
      {
        stage: 2,
        date: '1066–c1100',
        title: 'Norman Legal Changes: Trial by Battle & Murdrum Fine',
        tag: '⚔️ BATTLE & MURDRUM',
        actor: 'Norman Knights & English Villages',
        trigger: 'Normans added knightly trial by battle and punished entire English villages with murdrum fines if a Norman died.',
        desc: 'trial by battle • murdrum fine • justice • manorial courts • wergild',
        connective:
          'Protected a tiny conquering minority against ambush while ending traditional Anglo-Saxon cash compensation.',
        question: 'How did trial by battle and the murdrum fine protect Norman conquerors?',
        level_4:
          'Normans introduced trial by battle to settle noble property and crime disputes through God-judged combat, alongside the harsh murdrum fine fining entire hundreds if a slain Norman’s killer was not caught within five days.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Legal Continuity vs Change',
          title: 'How Norman Justice Combined Old English Courts with New Conquerors’ Laws',
          default_index: 0,
          caption: 'Tap through the three legal pillars to compare Saxon traditions with Norman innovations.',
          steps: [
            {
              tab_label: '1. Kept Courts & Ordeal',
              date: 'Saxon Roots',
              badge: 'Continuity',
              color: '#0369a1',
              title: 'Shire Courts, Tithings & Trial by Ordeal',
              prose:
                'Normans kept tithings, hue-and-cry village chases, shire courts, and trial by ordeal (hot iron and cold water), though they added new seigneurial (manorial) courts run by Norman lords.',
              so_what: 'Used familiar village policing to maintain stability cheaply.',
            },
            {
              tab_label: '2. Trial by Battle',
              date: 'Knightly Combat',
              badge: 'Norman Change',
              color: '#b45309',
              title: 'Trial by Battle (Judicial Combat)',
              prose:
                'For serious disputes over land or treason between Normans (or where English challenged Normans), accused fighters battled with clubs or swords until death or surrender—believing God aided the innocent.',
              so_what: 'Reflected French warrior honour, though rich nobles could hire champions.',
            },
            {
              tab_label: '3. Murdrum Fine',
              date: 'Anti-Ambush Law',
              badge: 'Conqueror Shield',
              color: '#b91c1c',
              title: 'The Murdrum Fine & Abolished Wergild',
              prose:
                'If a Norman was found murdered and locals failed to surrender the killer within five days, the whole hundred paid a massive forty-six-mark murdrum fine. Meanwhile, old wergild fines went straight to the king instead of victims’ kin.',
              so_what: 'Stopped secret guerrilla assassinations by turning whole English communities into informers.',
            },
          ],
        },
        vss_stat: '46-Mark Murdrum • Combat Trials',
        vss_html:
          'Normans added knightly <strong>trial by battle</strong> and the collective <strong>murdrum fine</strong>, punishing whole communities if a Norman was secretly slain.',
        svgConfig: {
          type: 'balance',
          kicker: 'ANGLO-SAXON VS NORMAN JUSTICE',
          leftTitle: 'KEPT FROM SAXONS',
          leftPoints: [
            'Shire & hundred courts',
            'Tithings & hue and cry',
            'Trial by hot iron / water',
          ],
          rightTitle: 'NORMAN CHANGES',
          rightPoints: [
            'Trial by battle (combat)',
            '46-mark murdrum fine',
            'Fines paid to king, not kin',
          ],
        },
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Alongside old courts, Normans stamped their warrior culture onto English <strong>justice</strong>. First, William introduced <strong>trial by battle</strong> for serious land disputes or accusations between Normans. Fighters duelled from dawn till dusk—knights with swords or commoners with horned staves—believing God gave victory to the truthful party. Normans also raised baronial honorial courts above village disputes.',
          '<span class="para-ref">[2.2]</span> Second, William replaced Anglo-Saxon blood-money (wergild, once paid to victims’ families) with royal fines pocketed directly by the Crown and stepped up hanging and mutilation. Most feared of all was the <strong>murdrum fine</strong>. If a murdered Norman’s body was found and villagers hid the killer past five days, the hundred paid up to forty-six silver marks.',
        ],
      },
      {
        stage: 3,
        date: '1079–c1100',
        title: 'Forest Laws: Purpose, Impact & Social Anger',
        tag: '🦌 ROYAL HUNTING',
        actor: 'King William I, William II Rufus & Foresters',
        trigger: 'Normans turned huge swathes of countryside—including Hampshire’s New Forest—into fenced royal deer reserves.',
        desc: 'Forest laws • purpose • impact • New Forest • royal control',
        connective:
          'Provoked deep English resentment by stripping poor villagers of firewood, grazing, and meat to indulge royal hunting.',
        question: 'What were the purpose and impact of royal Forest laws?',
        level_4:
          'Norman Forest laws reserved nearly a third of England—including the cleared New Forest—exclusively for royal hunting, banning villager fences, timber cutting, and hunting dogs on pain of blinding, raising fierce peasant anger and royal fines.',
        image: '/images/aqa_norman_england/l06_new_forest_oak.jpg',
        image_alt: 'Ancient gnarled oak tree standing in mossy woodland in the New Forest, Hampshire',
        caption:
          'Ancient oak woodland inside Hampshire’s New Forest, reserved as royal hunting ground under William I’s harsh Forest laws (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: '~30% England Forest Law • Blinding Penalty',
        vss_html:
          '<strong>Forest laws</strong> protected royal deer for hunting and fines—whose harsh <strong>impact</strong> cleared villages and blinded poachers.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> William I and William II Rufus loved hunting deer and wild boar, so they imposed despised <strong>Forest laws</strong> across huge stretches of England. Eventually royal forests covered nearly a third of the realm, led by Hampshire’s New Forest near Winchester. Their <strong>purpose</strong> combined personal leisure and royal revenue through heavy woodland fines.',
          '<span class="para-ref">[3.2]</span> The social <strong>impact</strong> on ordinary villagers was bitter. In the New Forest, chroniclers accused William of clearing dozens of peasant hamlets and parish churches for deer runs. Villagers could not carry bows, cut firewood, or fence crops against hungry deer. Hunting dogs needed clipped claws, while poachers caught killing stags faced blinding or mutilation.',
        ],
      },
      {
        stage: 4,
        date: '1085–1086',
        title: 'The Domesday Book (1085–1086): Purpose & Execution',
        tag: '📖 GREAT SURVEY',
        actor: 'King William I & Royal Commissioners',
        trigger: 'Facing a 1085 Danish invasion scare, William ordered an unprecedented village-by-village count of every ox and penny.',
        desc: 'Domesday Book • 1085–1086 • purpose • circuits • Winchester',
        connective:
          'Sent seven commissioner teams questioning sworn shire panels to calculate every shilling England could yield.',
        question: 'Why and how did William I carry out the Domesday Book survey (1085–1086)?',
        level_4:
          'Triggered by a 1085 Danish-Flemish invasion threat, the Domesday Book (1085–1086) sent seven circuits of royal commissioners questioning shire juries across England to calculate true Danegeld taxes, feudal knight quotas, and disputed land titles.',
        image: '/images/aqa_norman_england/l06_domesday_yorkshire.jpg',
        image_alt: 'Close-up Latin parchment folio from the Yorkshire section of Great Domesday Book',
        caption:
          'Yorkshire folio from Great Domesday Book (1086), listing landowners, ploughs, and ravaged manors in cramped red-and-black Latin script (Public Domain).',
        vss_photo: true,
        vss_stat: '13,418 Villages • Completed in ~8 Months',
        vss_html:
          'Triggered by invasion fears, the <strong>Domesday Book</strong> (<strong>1085–1086</strong>) sent royal circuits across 13,418 settlements to audit wealth and tax.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> At his 1085 Christmas court in Gloucester, King William faced a terrifying alliance between King Cnut IV of Denmark and Flanders planning to invade England. Hiring thousands of continental mercenaries proved cripplingly expensive, so William resolved to learn every shilling his realm could yield—launching the mighty <strong>Domesday Book</strong> (<strong>1085–1086</strong>).',
          '<span class="para-ref">[4.2]</span> Within eight astonishing months, seven teams of royal commissioners rode circuits inspecting 13,418 English settlements outside northernmost counties. Sworn panels of local priests, reeves, and French and English villagers answered questions under oath. Each panel stated who held the manor under Edward and now, counted ploughs and peasants, and judged if taxes could rise.',
        ],
      },
      {
        stage: 5,
        date: 'Aug 1086–c1100',
        title: 'Domesday’s Significance for Royal Control',
        tag: '🔒 ROYAL CONTROL',
        actor: 'King William I, Tenants-in-Chief & Scribes',
        trigger: 'Written in iron-locked Winchester volumes, Domesday froze Norman land grabs into lawful permanence.',
        desc: 'significance • royal control • Oath of Salisbury • Winchester • Domesday Book',
        connective:
          'Completed the conquest on parchment by locking tax dues, knight quotas, and Norman titles permanently under royal authority.',
        question: 'What was Domesday’s significance for Norman royal control?',
        level_4:
          'The Domesday Book held lasting significance for royal control: it maximised Danegeld taxes, settled disputed Norman land claims permanently in the king’s favour, backed up the 1086 Oath of Salisbury, and left English villagers feeling stripped of appeal.',
        image: '/images/aqa_norman_england/l06_domesday_chest.jpg',
        image_alt: 'Heavy triple-locked iron-bound medieval oak chest built to guard the Domesday Book in the royal treasury',
        caption:
          'Triple-locked iron-bound oak Domesday Chest kept alongside the volumes in the royal treasury, symbolising final legal authority (Public Domain).',
        vss_photo: true,
        vss_stat: 'Final Judgement • Oath of Salisbury 1086',
        vss_html:
          'Domesday’s <strong>significance</strong> for <strong>royal control</strong> was total: it fixed taxes, sealed Norman estates legally, and anchored the 1086 Salisbury oath.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Edited onto two sheepskin volumes (Great and Little Domesday) at Winchester before William sailed away in late 1086, the survey carried huge <strong>significance</strong> for Norman <strong>royal control</strong>. Economically, commissioners spotted under-taxed manors immediately—enabling William and William II Rufus to squeeze every penny of Danegeld and feudal relief without letting barons hide hidden revenues.',
          '<span class="para-ref">[5.2]</span> Politically and legally, English people nicknamed it "Domesday"—Day of Final Judgement—because no appeal existed against its verdict. In August 1086 came the Oath of Salisbury, where major knights swore direct loyalty to William above their own lords. Together they permanently legalised twenty years of Norman land seizures.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Ancient Pollarded Beech Woodland in the New Forest',
        type: 'image',
        image: '/images/aqa_norman_england/l06_new_forest_beech.jpg',
        image_alt: 'Dense ancient beech woodland floor inside Hampshire’s New Forest',
        caption:
          'Ancient beech woodland in Hampshire’s New Forest, illustrating the protected deer habitat regulated by strict Norman Forest laws (CC BY-SA 2.0).',
        provenance: 'Surviving royal hunting landscape designated under William I around 1079.',
        question_badge: 'Environmental Power',
        question: 'How does Source A illustrate why Norman Forest laws angered ordinary English peasants?',
        model_answer:
          'Source A shows dense woodland packed with fallen timber and grazing cover that villagers desperately needed for winter fuel and pigs, yet Forest laws barred locals from touching wood or hunting game on pain of mutilation.',
        context:
          'Special royal foresters patrolled woodland zones, arresting anyone carrying bows or axes inside royal bounds.',
        discussion_prompt:
          'Why were Norman kings willing to provoke bitter hatred across nearly a third of England just to protect deer?',
      },
      {
        letter: 'B',
        title: 'Great Domesday Book Folio for Warwickshire (1086)',
        type: 'image',
        image: '/images/aqa_norman_england/l06_domesday_warwickshire.jpg',
        image_alt: 'Latin parchment folio from Great Domesday Book recording Warwickshire manors including Birmingham',
        caption:
          'Warwickshire folio of Great Domesday Book (1086), systematically recording ploughs, villagers, woodlands, and tax values under royal authority (Public Domain).',
        provenance: 'Original 1086 Exchequer sheepskin parchment manuscript at The National Archives.',
        question_badge: 'Primary Record',
        question: 'What does Source B reveal about the precision and purpose of the 1085–86 Domesday survey?',
        model_answer:
          'Source B shows neat two-column Latin entries comparing land values "TRE" (Time of King Edward) against 1086, proving William aimed both to lock in Norman estates and spot hidden taxable wealth.',
        context:
          'Notice red ink rubrics highlighting each tenant-in-chief’s name so treasury clerks could audit tax quotas rapidly.',
        discussion_prompt:
          'Why did clerks record values at three separate dates—1066, when granted, and 1086?',
      },
      {
        letter: 'C',
        title: 'The Bound Volumes of Great and Little Domesday Book',
        type: 'image',
        image: '/images/aqa_norman_england/l06_domesday_volumes.jpg',
        image_alt: 'Victorian engraving showing the thick bound Great Domesday and Little Domesday volumes side by side',
        caption:
          'Engraving of the two Domesday volumes: Great Domesday covering most English shires and Little Domesday holding detailed East Anglian returns (Public Domain).',
        provenance: 'Historical illustration of the two surviving 1086 Domesday Book manuscripts.',
        question_badge: 'Administrative Feat',
        question: 'Why was producing Source C inside eight months such a remarkable display of Norman government?',
        model_answer:
          'Source C demonstrates how Norman kings fused French drive with Anglo-Saxon shire courts and sworn village juries to compile a detailed national land register faster than any medieval European rival.',
        context:
          'East Anglia’s returns (Norfolk, Suffolk, Essex) were so packed with tiny freemen that scribes bound them separately in Little Domesday.',
        discussion_prompt:
          'Why were northernmost areas like Durham and Cumbria omitted from Domesday Book in 1086?',
      },
      {
        letter: 'D',
        title: 'The Anglo-Saxon Chronicle Reacts Bitterness to Domesday (1085)',
        type: 'text',
        quote:
          'Then at midwinter at Gloucester the King had deep speech with his council about this land, how it was peopled and with what sort of men. So very narrowly did he have it searched out that there was not a single hide nor yard of land, nor even—it is shame to tell, though it seemed no shame to him to do—one ox, nor one cow, nor one swine left out that was not set down in his writ.',
        provenance:
          'Adapted from the Peterborough Chronicle (MS E) entry written by an English monk in 1085–86.',
        question_badge: 'English Resentment',
        question: 'What does Source D reveal about how ordinary English subjects viewed the Domesday Book?',
        model_answer:
          'Source D reveals intense English humiliation and anger at Domesday’s intrusive questioning, viewing counting every cow and pig as shameful royal greed designed purely to squeeze higher taxes.',
        context:
          'Notice the chronicler admits William himself felt zero shame—believing strong kings had every right to know their kingdom’s full value.',
        discussion_prompt:
          'Why did English observers call the survey "Domesday" after the Day of Final Judgement?',
      },
      {
        letter: 'E',
        title: 'English Complaints About William I’s Forest Laws (1087)',
        type: 'text',
        quote:
          'He made great protection for the game and laid down laws thereto, that whosoever slew hart or hind should be blinded. He forbade men to slay the harts and the boars; he loved the tall deer as though he were their father. His rich men complained of it, and his poor men murmured, yet he stayed so stern he cared nothing for their hatred.',
        provenance:
          'Adapted from the Anglo-Saxon Chronicle obituary of King William I written in 1087.',
        question_badge: 'Law & Social Order',
        question: 'What does Source E suggest about who suffered under Norman Forest laws?',
        model_answer:
          'Source E shows that Forest laws alienated both rich barons and poor peasants alike by imposing brutal blinding penalties to guard royal deer, proving royal pleasure and power overrode popular anger.',
        context:
          'Unlike Saxon kings who let nobles hunt freely on their own estates, Normans monopolised huge royal hunting zones across thirty counties.',
        discussion_prompt:
          'Why did chroniclers note even rich Norman barons murmured against royal Forest laws?',
      },
    ],
    vocab: [
      { term: 'Trial by ordeal', definition: 'Religious test using red-hot iron or blessed cold water, trusting God to prove guilt or innocence.' },
      { term: 'Trial by battle', definition: 'Norman judicial duel using weapons to decide serious disputes, trusting God to favour truth.' },
      { term: 'Murdrum fine', definition: 'Heavy 46-mark collective fine laid on an entire hundred if a slain Norman’s killer was not caught.' },
      { term: 'Forest laws', definition: 'Harsh royal decrees banning villagers from hunting, cutting wood, or carrying bows inside royal deer reserves.' },
      { term: 'New Forest', definition: 'Extensive Hampshire royal hunting zone created by William I where villages were cleared for deer.' },
      { term: 'Domesday Book', definition: 'Monumental 1085–1086 survey counting England’s landholders, ploughs, peasants, and tax capacity.' },
      { term: 'Oath of Salisbury', definition: 'August 1086 ceremony where major knights swore direct loyalty to King William above all barons.' },
      { term: 'Tithing', definition: 'Anglo-Saxon policing group of ten villagers jointly responsible for keeping peace and bringing suspects to court.' },
    ],
    vocab_cloze_text:
      'While Normans kept village [Tithing] policing and [Trial by ordeal], they added knightly [Trial by battle] and the feared [Murdrum fine]. Harsh [Forest laws] across Hampshire’s [New Forest] angered poor and rich alike, while the 1085–86 [Domesday Book] and [Oath of Salisbury] cemented total royal control.',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'Roughly how many Norman tenants-in-chief received fiefs directly from King William I?', answer: 'Around two hundred', explanation: 'Barons and bishops knelt in homage to hold land straight from the Crown.' },
        { stage: 2, question: 'How many days of unpaid knight service did a knight normally owe each year?', answer: 'Forty days', explanation: 'Feudal knight service supplied roughly five thousand armoured horsemen.' },
        { stage: 3, question: 'How did unfree villein peasants pay rent to their Norman manor lord?', answer: 'Unpaid weekly farm work plus fees', explanation: 'Villeins worked two to three days weekly on the lord’s demesne and paid mill and marriage dues.' },
        { stage: 4, question: 'What Norman inheritance rule passed a baron’s entire estate intact to the eldest son?', answer: 'Primogeniture', explanation: 'Primogeniture prevented fiefs splitting too small to fund knights and castles.' },
        { stage: 5, question: 'By 1086, roughly how much English land remained in native Anglo-Saxon hands?', answer: 'Less than five per cent', explanation: 'Revolts and forfeiture swept away almost the entire native aristocracy.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'Which local policing group of ten male villagers did Normans keep from Anglo-Saxon law?', options: ['Tithing', 'Cluniac', 'Scutage', 'Witan'], a: 'Tithing', explanation: 'Every male over twelve belonged to a tithing responsible for court attendance.' },
      { stage: 1, q: 'Which two physical tests were used in Anglo-Saxon and Norman trial by ordeal?', options: ['Red-hot iron and cold water', 'Arrow fire and sea voyages', 'Domesday ink and silver scales', 'Prison starvation and exile'], a: 'Red-hot iron and cold water', explanation: 'Priests blessed iron or water believing God healed the innocent or rejected the guilty.' },
      { stage: 1, q: 'Why did King William keep Saxon shire courts, hundred courts, and sheriffs?', options: ['Kept tax and court machinery humming smoothly', 'He lacked any Normans who could ride horses', 'Pope Gregory ordered him to keep Old English', 'Normandy had no courts at all'], a: 'Kept tax and court machinery humming smoothly', explanation: 'Keeping proven local machinery saved money while Norman sheriffs took charge.' },
      { stage: 1, q: 'In trial by ordeal with blessed cold water, what signalled a suspect was guilty?', options: ['Floating on the surface', 'Sinking straight down', 'Walking ten paces', 'Praying in Latin'], a: 'Floating on the surface', explanation: 'Pure holy water was thought to reject sinful people by refusing to let them sink.' },
      { stage: 2, q: 'Which new form of judicial proof did Normans introduce for serious disputes?', options: ['Trial by battle', 'Trial by jury vote', 'Trial by Domesday', 'Trial by monastic fasting'], a: 'Trial by battle', explanation: 'Normans settled disputed land or treason accusations via combat, trusting God to back truth.' },
      { stage: 2, q: 'What was the murdrum fine imposed by William I?', options: ['A collective fine on a hundred if a murdered Norman’s killer escaped', 'A tax paid to visit Canterbury', 'A fee for grinding corn in a watermill', 'A fine for skipping Sunday Mass'], a: 'A collective fine on a hundred if a murdered Norman’s killer escaped', explanation: 'Paying up to 46 marks forced communities to surrender guerrilla attackers within five days.' },
      { stage: 2, q: 'Who received court compensation fines once Normans abolished Anglo-Saxon wergild?', options: ['The Crown', 'The victim’s neighbours', 'Danish captains', 'Local priests'], a: 'The Crown', explanation: 'Fines went straight into the royal treasury rather than compensating victims’ families.' },
      { stage: 2, q: 'What new local court did Norman lords introduce on their own manors?', options: ['Seigneurial or honorial courts', 'Parliament', 'Synods only', 'Forest parliaments'], a: 'Seigneurial or honorial courts', explanation: 'Barons judged tenant disputes and petty manor infractions inside their own courts.' },
      { stage: 3, q: 'Roughly how much of England fell under harsh Forest laws by the end of Norman rule?', options: ['Nearly a third', 'Two per cent', 'Only Cornwall', 'Half of London'], a: 'Nearly a third', explanation: 'William I and especially Rufus expanded royal forest boundaries ruthlessly.' },
      { stage: 3, q: 'Which famous Hampshire hunting reserve saw villages cleared under William I’s Forest laws?', options: ['The New Forest', 'Sherwood Forest', 'The Fenlands', 'Anderida Weald'], a: 'The New Forest', explanation: 'Located conveniently near Winchester treasury, the New Forest angered local peasants deeply.' },
      { stage: 3, q: 'What brutal punishment awaited poachers caught killing royal deer in Norman forests?', options: ['Blinding or mutilation', 'A three-penny fine', 'Serving as sheriff', 'Pilgrimage to Caen'], a: 'Blinding or mutilation', explanation: 'Chroniclers noted William guarded tall deer ruthlessly with severe physical punishments.' },
      { stage: 3, q: 'Why did Forest laws also generate major income for Norman kings besides hunting pleasure?', options: ['Through heavy woodland fines', 'Monks paid rent to hunt boar', 'Danes paid toll to sail through Hampshire', 'Knights bought deer antlers'], a: 'Through heavy woodland fines', explanation: 'Royal foresters enforced stiff monetary fines over ordinary woodland use.' },
      { stage: 4, q: 'What sudden military threat in late 1085 triggered William I’s Domesday survey?', options: ['Planned invasion by King Cnut IV of Denmark and Flanders', 'French landing at Pevensey', 'Scottish capture of London', 'Welsh siege of Winchester'], a: 'Planned invasion by King Cnut IV of Denmark and Flanders', explanation: 'Hiring continental mercenaries forced William to audit England’s exact taxable wealth.' },
      { stage: 4, q: 'How many settlements across England did Domesday commissioners inspect in roughly eight months?', options: ['13,418 settlements', 'Five hundred towns', 'One hundred villages', 'Fifty counties'], a: '13,418 settlements', explanation: 'Seven circuits of royal inspectors questioned sworn juries across the country.' },
      { stage: 4, q: 'Which group answered Domesday commissioners’ questions under oath in each hundred?', options: ['Panels of priests, reeves, and local French and English villagers', 'Norman knights from Caen only', 'Bishop Odo’s guards alone', 'Scottish border lords'], a: 'Panels of priests, reeves, and local French and English villagers', explanation: 'Mixed local juries verified who held manors in 1066 and 1086.' },
      { stage: 4, q: 'In which city did William I summon his Christmas 1085 council to launch the survey?', options: ['Gloucester', 'Exeter', 'Durham', 'Carlisle'], a: 'Gloucester', explanation: 'After "deep speech" at Gloucester, seven circuits fanned out across England.' },
      { stage: 5, q: 'Why did English observers nickname the 1086 survey the "Domesday" Book?', options: ['Like the Day of Final Judgement, no appeal existed against it', 'It predicted Halley’s Comet', 'It freed all villeins on Judgement Day', 'It listed church bells only'], a: 'Like the Day of Final Judgement, no appeal existed against it', explanation: 'Once recorded in Winchester’s locked volumes, Domesday settled tax and land rights forever.' },
      { stage: 5, q: 'Where were the completed Great and Little Domesday volumes stored securely?', options: ['Winchester royal treasury', 'Rochester Castle', 'Battle Abbey', 'Stamford Bridge'], a: 'Winchester royal treasury', explanation: 'Treasury clerks guarded the volumes inside a triple-locked oak chest at Winchester.' },
      { stage: 5, q: 'Which major 1086 event reinforced Domesday by making knights swear direct loyalty to William?', options: ['The Oath of Salisbury', 'The Accord of Winchester', 'The Treaty of Caen', 'The Council of Rockingham'], a: 'The Oath of Salisbury', explanation: 'In August 1086 major landholders promised royal loyalty above any intermediate baron.' },
      { stage: 5, q: 'How did the Domesday Book help William I and William II Rufus squeeze maximum revenue?', options: ['Spotting under-taxed manors to raise Danegeld and feudal reliefs', 'Selling Domesday books to merchants', 'Ending all land taxes permanently', 'Closing Winchester mints'], a: 'Spotting under-taxed manors to raise Danegeld and feudal reliefs', explanation: 'Exact counts of ploughs and villagers stopped barons dodging royal tax.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about the changes the Normans made to English law and justice? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern legal survey of medieval Britain (2019)',
          text: 'After 1066, the Normans swept away almost the entire Anglo-Saxon legal system. Replacing old English courts with Norman trial by battle and cruel Forest laws created an unrecognisable foreign justice system overnight.',
        },
        tier_l1:
          'Interpretation A says Normans swept away all English law and brought trial by battle and Forest laws. They did add trial by battle and Forest laws, but they kept shire courts and trial by ordeal.',
        tier_l2:
          'Interpretation A is partly convincing because Normans introduced knightly trial by battle, harsh Forest laws across nearly a third of England, and the 46-mark murdrum fine to shield conquerors. However, saying they "swept away almost the entire Anglo-Saxon legal system" is unconvincing because William kept shire courts, hundred courts, tithings, sheriffs, and trial by ordeal.',
        tier_l4:
          '<p>Interpretation A is convincing in highlighting several fierce legal innovations introduced after 1066 to protect Norman dominance and warrior culture. Most visibly, William added trial by battle to settle serious noble land and treason disputes by combat, abolished traditional family wergild payments in favour of royal fines, and imposed the harsh forty-six-mark murdrum fine on whole English hundreds whenever a murdered Norman’s killer escaped. Even more resented were the Forest laws—eventually covering nearly a third of England, notably the New Forest—which punished poachers with blinding and fined villagers for cutting firewood.</p><p>Nevertheless, Interpretation A’s claim that Normans "swept away almost the entire Anglo-Saxon legal system" is deeply unconvincing. In reality, pre-1066 England already possessed Europe’s tightest local policing, and pragmatic Norman kings relied heavily on continuity. William retained shire courts, hundred courts, and the tithing system keeping every villager over twelve accountable for catching suspects through the hue and cry.</p><p>Furthermore, ordinary village crimes continued to be judged through traditional Anglo-Saxon trial by ordeal—testing suspects with blessed cold water or red-hot iron overseen by parish priests—while Norman sheriffs ran existing English writs and tax courts. Therefore, rather than sweeping Saxon law away overnight, Normans preserved local English machinery while bolting sharp conquerors’ laws on top.</p>',
      },
      q2: {
        question: 'Explain what was important about the Domesday Book (1085–1086) for Norman royal control. [8 marks]',
        tier_l1:
          'The Domesday Book was important because William counted all the villages, ploughs, and cows in 1086 so he could charge higher taxes.',
        tier_l2:
          'The Domesday Book was important financially because it audited 13,418 English settlements in eight months after 1085 invasion scares, helping William I and Rufus raise maximum Danegeld and feudal reliefs. It was also legally decisive because its iron-locked Winchester volumes gave final proof of Norman land ownership with zero appeal.',
        tier_l4:
          '<p>The Domesday Book (1085–1086) was enormously important first as an urgent financial weapon for royal survival. Triggered at Gloucester in Christmas 1085 by the threat of Danish-Flemish invasion, William needed exact figures to pay continental mercenaries. Sending seven commissioner circuits across 13,418 settlements in eight months exposed under-assessed manors immediately—counting ploughs, mills, peasants, and livestock so neither barons nor villages could hide taxable wealth from Danegeld or William II Rufus’s later feudal reliefs.</p><p>Equally important, Domesday completed the legal conquest of England on parchment. Twenty years of seizures after Hastings and the 1067–75 revolts had sparked hundreds of bitter property disputes between Normans and surviving English claimants. By recording sworn jury verdicts comparing 1066 ("TRE") against 1086 inside Winchester’s locked volumes, Domesday froze Norman landholding permanently—earning its nickname "Day of Judgement" because no appeal stood against it.</p><p>Paired closely with the August 1086 Oath of Salisbury binding major knights straight to the Crown, the Domesday Book locked England’s wealth, taxation, and feudal hierarchy securely under royal control.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which Forest laws and legal changes affected English society under Norman rule. [8 marks]',
        tier_l1:
          'Normans kept trial by ordeal and shire courts, added trial by battle and the murdrum fine, and created the New Forest where poachers were blinded.',
        tier_l2:
          'After 1066, Normans kept shire courts, tithings, and trial by ordeal while adding knightly trial by battle and the collective murdrum fine to stop ambushes. Simultaneously, imposing royal Forest laws across nearly a third of England cleared New Forest hamlets, banned peasant wood-cutting and dogs, and stirred deep hatred among rich and poor alike.',
        tier_l4:
          '<p>Following the 1066 conquest, Norman rulers blended familiar English local law with harsh measures protecting a small conquering elite. Everyday policing stayed anchored in Anglo-Saxon tithings, shire courts, and priest-led trial by ordeal. Yet Normans added baronial honorial courts, warrior trial by battle, and the feared murdrum fine—fining entire hundreds up to forty-six silver marks if a slain Norman’s killer vanished—while diverting old wergild compensation straight into the royal treasury.</p><p>By the 1070s and 1080s, royal Forest laws intensified resentment across rural society. Turning nearly a third of England—most visibly Hampshire’s New Forest—into fenced royal deer reserves barred villagers from clearing brushwood, fencing fields, carrying bows, or keeping unclipped hunting dogs. Poachers risked blinding or mutilation, while even wealthy barons faced stiff forest court fines.</p><p>By 1086, the intrusive Domesday Book survey extended royal reach into every hamlet, leaving chroniclers mourning that not one ox, cow, or pig escaped royal ink—tightening Crown grip across both manor and forest down to c1100.</p>',
      },
    },
    four_corners: {
      prompt: 'Which tool gave Norman kings the GREATEST grip over conquered English communities?',
      corners: [
        { label: 'Domesday Book (1086)', summary: 'Audited 13,418 settlements, fixed taxes, and locked Norman land titles forever.' },
        { label: 'Murdrum Fine', summary: '46-mark collective village fines deterred secret guerrilla attacks on Normans.' },
        { label: 'Forest Laws', summary: 'Turned nearly a third of England into royal hunting zones with stiff court fines.' },
        { label: 'Kept Saxon Courts', summary: 'Tithings, sheriffs, and shire courts policed villages cheaply every day.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 7 (KT 2.3): Economic & Social Changes in Villages & the Countryside
  // ==========================================================================
  {
    id: 'lesson_2_3',
    num: '07',
    ktNum: 2,
    prefix: 'KT 2.3',
    thematic_strand: 'Feudalism, Law & Society',
    title: 'KT 2.3: Continuity & Change in Rural Villages (c1066–c1100)',
    enquiry: 'How much did daily life really change for ordinary peasants in Norman villages?',
    datesBadge: 'c1066–c1100',
    topicLabel: 'Part 2 (KT2): Life under the Normans',
    specification_anchor:
      '2.3 Economic and social changes and their consequences: continuity and change in Anglo-Saxon and Norman village life; impact on peasants, work, food, housing, and regional devastation across rural England.',
    learning_objective:
      'Evaluate continuity and change in Anglo-Saxon and Norman village life, focusing on peasants, work, food, housing, and regional devastation across rural England.',
    banner_image: '/images/aqa_norman_england/l07_west_stow_hall.jpg',
    banner_caption:
      'Reconstructed timber village hall with thatched roof and wattle-and-daub walls, matching everyday peasant and village building styles across eleventh-century rural England (CC BY-SA 3.0).',
    bridges: ['Open Fields', 'Work & Food', 'Village Homes', 'Rents & Waste', 'Continuity vs Change'],
    stages: [
      {
        stage: 1,
        date: 'c1066–c1100',
        title: 'Continuity in Open-Field Farming & Village Rhythms',
        tag: '🚜 OPEN-FIELD FARMING',
        actor: 'English Villeins, Cottars & Village Reeves',
        trigger: 'Beneath new French landlords, English peasants still ploughed the same open strips by the church bells and seasons.',
        desc: 'continuity and change • Anglo-Saxon and Norman village life • rural England • open fields',
        connective:
          'Showed that changing the lord in the manor hall rarely changed the soil, seasons, or wooden ploughs outside.',
        question: 'Why did farming routines show strong continuity across rural England after 1066?',
        level_4:
          'Showing deep continuity in Anglo-Saxon and Norman village life, peasants across rural England still farmed three-field open strips with yoked ox-ploughs guided by English reeves, keeping seasons and Church feast days unchanged.',
        image: '/images/aqa_norman_england/l07_saxon_ploughmen_ms.jpg',
        image_alt: 'Medieval manuscript drawing of two villagers guiding a wheeled plough pulled by oxen',
        caption:
          'Medieval ploughmen guiding an ox-drawn wheeled plough—the unchanging backbone of both Anglo-Saxon and Norman village harvests (Public Domain).',
        vss_photo: true,
        vss_stat: 'Open Strips & Ox-Ploughs • Unchanged',
        vss_html:
          'Across <strong>rural England</strong>, <strong>continuity and change</strong> began with unchanging open-field strips, ox-ploughs, and seasonal <strong>Anglo-Saxon and Norman village life</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Studying <strong>Economic and social changes</strong> shows that for most villagers, daily rhythms looked strikingly familiar after 1066. Norman barons wanted English farms profitable, not broken, so <strong>Anglo-Saxon and Norman village life</strong> showed deep <strong>continuity and change</strong>. Peasants still shared two or three vast open fields divided into narrow scattered strips, rotating wheat, barley, oats, and fallow pasture each year.',
          '<span class="para-ref">[1.2]</span> Everyday farm direction even stayed largely English. A Norman knight rarely spoke Old English or managed sowing himself. Instead, an English village reeve or bailiff led teams of eight yoked oxen pulling heavy ploughs across clay fields. Parish church bells still marked prayer, lambing, haymaking, and autumn harvest across <strong>rural England</strong>.',
        ],
      },
      {
        stage: 2,
        date: 'c1066–c1100',
        title: 'Peasant Work, Food & Seasonal Hardship',
        tag: '🍞 WORK & DIET',
        actor: 'Peasant Men, Women & Children',
        trigger: 'Every family member worked dawn till dusk growing barley and pottage while bad harvests threatened winter hunger.',
        desc: 'peasants • work • food • pottage • harvest',
        connective:
          'Proved peasant survival depended on gruelling family labour and simple grain-and-vegetable diets before and after 1066.',
        question: 'What did village peasant work and daily food look like?',
        level_4:
          'Peasants worked dawn to dusk clearing weeds, tending sheep, brewing ale, and baking rye bread, eating coarse barley bread, vegetable-and-oat pottage, cheese, and rare bacon—though Forest laws banned hunting deer or hares.',
        image: '/images/aqa_norman_england/l07_ox_plough_ms.jpg',
        image_alt: 'Illuminated manuscript showing a medieval peasant steering a wheeled ox-plough across furrowed strips',
        caption:
          'Medieval manuscript miniature of an ox-drawn mouldboard plough turning heavy soil strips during spring sowing (Public Domain).',
        vss_photo: true,
        vss_stat: 'Pottage, Barley & Ale • Dawn to Dusk',
        vss_html:
          'Village <strong>peasants</strong> faced relentless <strong>work</strong> and plain <strong>food</strong>—barley bread, vegetable pottage, and weak ale—made tighter by Forest hunting bans.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Life for village <strong>peasants</strong> demanded relentless year-round <strong>work</strong> from every family member. Men ploughed, ditched, and hedged from sunrise to dusk. Meanwhile women spun wool, milked cows, tended geese, brewed ale, and joined summer reaping beside children scaring crows off newly sown seed.',
          '<span class="para-ref">[2.2]</span> Daily <strong>food</strong> stayed plain, seasonal, and almost meat-free compared with noble banquets. Families ate dark barley or rye bread, salted herring, eggs, soft cheese, and pottage boiled from oats, peas, beans, onions, and cabbage. They drank weak ale safer than ditch water, while Forest laws blocked hunting wild venison or rabbits.',
        ],
      },
      {
        stage: 3,
        date: 'c1066–c1100',
        title: 'Peasant Housing & Village Church Life',
        tag: '🏡 WATTLE & DAUB',
        actor: 'Peasant Households & Parish Priests',
        trigger: 'Drafty one-room timber-and-mud cottages shared winter warmth with livestock beside rebuilding parish stone churches.',
        desc: 'housing • wattle and daub • livestock • stone churches • continuity',
        connective:
          'Left peasant cottages almost unchanged in timber and thatch while Norman lords gradually rebuilt village churches in stone.',
        question: 'How did peasant housing compare with parish stone churches?',
        level_4:
          'Peasant housing showed strong continuity—tiny windowless timber-framed wattle-and-daub cottages with mud floors, central open hearths, and shared animal stalls—whereas Norman lords began replacing wooden parish churches and manor halls with stone.',
        image: '/images/aqa_norman_england/l07_peasant_hearth_ms.jpg',
        image_alt: 'Illuminated manuscript cutaway showing a rustic peasant family warming hands beside an open hearth inside a timber house',
        caption:
          'Medieval cottage cutaway showing a rural family warming hands beside a smoky central hearth next to sheepfolds and firewood piles (Public Domain).',
        vss_photo: true,
        vss_stat: 'Wattle & Daub Homes • Stone Churches',
        vss_html:
          'Peasant <strong>housing</strong> stayed cramped one-room wattle-and-daub huts with smoky hearths, even as Normans rebuilt village churches in stone.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Peasant <strong>housing</strong> barely altered across the Norman century. Families built low one- or two-room cottages using local oak frames filled with woven hazel sticks (wattle) plastered in sticky mud, dung, and straw (daub) beneath steep thatched roofs. Without glass windows or stone chimneys, wood smoke from a central hearth drifted thickly through roof thatch.',
          '<span class="para-ref">[3.2]</span> Floors were packed earth strewn with rushes, while prized milk cows or pigs often slept in an inner bay during freezing winters for shared warmth. Yet one village building did slowly transform: wealthy Norman tenants-in-chief spent tithes and penance cash rebuilding wooden Saxon parish churches and timber manor halls in neat carved limestone.',
        ],
      },
      {
        stage: 4,
        date: '1066–1086',
        title: 'Rising Rents, Lost Freedom & Regional Devastation',
        tag: '💔 RENTS & HARRIED SOIL',
        actor: 'Yorkshire Villagers, Marcher Peasants & Norman Bailiffs',
        trigger: 'Where Norman lords raised rents or marched armies through shires, thousands faced lost status or sheer ruin.',
        desc: 'regional devastation • rising rents • lost freedom • Harrying • Domesday waste',
        connective:
          'Proved that while southern villages saw steady continuity, northern and border peasants suffered severe shock and poverty.',
        question: 'Why did Norman rule hit some rural regions far harder than others?',
        level_4:
          'While peaceful Midlands manors saw higher rents and lost peasant freedom, regional devastation struck hardest across Yorkshire (still marked "waste" in 1086 after the Harrying), armies’ march routes around Hastings and London, and New Forest clearances.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Comparing Rural Regions (1066–86)',
          title: 'Why Village Experiences Varied Sharply Across Norman England',
          default_index: 0,
          caption: 'Tap through three contrasting rural areas recorded in the 1086 Domesday survey.',
          steps: [
            {
              tab_label: '1. Southern & Midlands',
              date: 'Steady Continuity',
              badge: 'Higher Rents',
              color: '#0369a1',
              title: 'Quiet Villages Under Tighter Manorial Rents',
              prose:
                'Away from battlefields, farms recovered swiftly—yet Norman lords squeezed higher annual rents, added mill and oven monopolies, and pushed free ceorls down into unfree villeins.',
              so_what: 'Work stayed familiar, yet families kept less surplus coin and freedom.',
            },
            {
              tab_label: '2. Harried North',
              date: 'Yorkshire & Durham',
              badge: 'Severe Devastation',
              color: '#b91c1c',
              title: 'The Harrying of the North (1069–70)',
              prose:
                'Around a third of Yorkshire remained abandoned "waste" in 1086 sixteen years after William burned seed corn, killed oxen, and starved entire valleys during winter 1069–70.',
              so_what: 'Here, conquest meant total trauma, depopulation, and collapsed land values.',
            },
            {
              tab_label: '3. New Forest & Marches',
              date: 'Cleared & Raided',
              badge: 'Local Disruption',
              color: '#b45309',
              title: 'Forest Clearances & Marcher Border Raids',
              prose:
                'Villagers around Hampshire’s New Forest lost clearings and hunting access, while Cheshire and Shropshire border hamlets suffered repeated Welsh-Norman raids and castle levies.',
              so_what: 'Geography decided whether conquest felt like steady tax pressure or catastrophe.',
            },
          ],
        },
        vss_stat: '1/3 Yorkshire Waste • Higher Manor Rents',
        vss_html:
          'Harsh <strong>regional devastation</strong> left a third of Yorkshire "waste" in 1086, while elsewhere greedy lords raised rents and stripped peasant freedoms.',
        svgConfig: {
          type: 'balance',
          kicker: 'RURAL LIFE: CONTINUITY VS CHANGE',
          leftTitle: 'CONTINUITY',
          leftPoints: [
            'Open-field strip ploughing',
            'Wattle-and-daub cottages',
            'Barley bread & pottage diet',
          ],
          rightTitle: 'CHANGE',
          rightPoints: [
            'Free ceorls -> unfree villeins',
            'Steeper rents & Forest laws',
            'Northern & marcher "waste"',
          ],
        },
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Even in quiet shires, Norman conquest carried painful hidden costs for <strong>peasants</strong>. Eager to fund Normandy wars and castles, new lords raised cash rents, forced villagers to pay mill and bread-oven fees, and squeezed free English ceorls down into tied unfree villeins. Domesday reveals many manors pushed up in value while village wealth drained away to France.',
          '<span class="para-ref">[4.2]</span> Across unlucky districts, conquest brought outright <strong>regional devastation</strong>. William’s armies scorched villages along their 1066 march around Sussex, Kent, and Berkshire; Welsh border raids scarred Herefordshire and Shropshire; and winter 1069–70 left northern England shattered. Sixteen years later in 1086, Domesday scribes still wrote "waste" across roughly one-third of Yorkshire’s once-thriving farmland.',
        ],
      },
      {
        stage: 5,
        date: 'c1086–c1100',
        title: 'Weighing Continuity vs Change in Rural England',
        tag: '⚖️ RURAL BALANCE',
        actor: 'Anglo-Saxon Peasant Communities & Norman Lords',
        trigger: 'Everyday tasks and mud huts survived conquest, yet freedom shrank and foreign castles loomed above the fields.',
        desc: 'continuity and change • rural England • castles • village life • Domesday',
        connective:
          'Revealed that rural England kept its ancient farming bedrock while bowing to steeper feudal demands.',
        question: 'Was rural village life marked more by continuity or change?',
        level_4:
          'Overall, daily work, open-field farming, plain food, and wattle-and-daub housing across rural England showed strong continuity, yet Norman lordship drove harsh social change through lost peasant freedom, Forest laws, higher rents, and regional devastation.',
        image: '/images/aqa_norman_england/l07_watermill_ms.jpg',
        image_alt: 'Medieval manuscript scene of a watermill, millstream, and woven eel traps from the Luttrell Psalter',
        caption:
          'Watermill and wicker eel-traps in a medieval manuscript, symbolising both timeless rural work and Norman lords’ profitable mill monopolies (CC0).',
        vss_photo: true,
        vss_stat: 'Farming Same • Status & Rents Harder',
        vss_html:
          'In <strong>rural England</strong>, farming, <strong>food</strong>, and <strong>housing</strong> showed deep <strong>continuity</strong>, while rents, status, and northern devastation marked harsh <strong>change</strong>.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Looking across <strong>rural England</strong> to c1100, historians balance steady <strong>continuity and change</strong> carefully. Imagine an Anglo-Saxon ploughman falling asleep in 1060 and waking in 1095 inside a peaceful Hampshire or Cambridgeshire hamlet. He would still recognise open strips, ox teams, barley bread, vegetable pottage, smoky wattle-and-daub cottages, and familiar English speech.',
          '<span class="para-ref">[5.2]</span> Yet waking up would bring bitter shocks too. Above the manor stood a French-speaking bailiff or stone tower demanding extra labour, mill tolls, and steeper rents. Outside lay royal Forest bounds guarded by harsh penalties, while Yorkshire valleys still carried the scar of 1069 devastation. Tools stayed English, yet freedom had shrunk.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Domesday Book Entry for Sneculfcros Hundred, Yorkshire (1086)',
        type: 'image',
        image: '/images/aqa_norman_england/l06_domesday_yorkshire.jpg',
        image_alt: 'Latin parchment excerpt from the Yorkshire Domesday folio recording devastated manors',
        caption:
          'Yorkshire Domesday Book excerpt (1086), repeatedly recording "Wasta" (waste) across once-prosperous northern agricultural villages (Public Domain).',
        provenance: 'Original 1086 Yorkshire folio of Great Domesday Book.',
        question_badge: 'Regional Devastation',
        question: 'How does Source A prove the uneven regional impact of Norman rule on rural villages?',
        model_answer:
          'Source A proves northern villages suffered catastrophic regional devastation rather than gentle continuity, as Yorkshire entries repeatedly note collapsed land values and empty manors marked "waste" sixteen years after 1069.',
        context:
          'Notice how values fell from pounds under King Edward to zero shillings or tiny fractions in 1086.',
        discussion_prompt:
          'Why did Yorkshire values stay collapsed in 1086 when southern Kentish villages had mostly recovered from 1066?',
      },
      {
        letter: 'B',
        title: 'Reconstructed Anglo-Saxon & Early Norman Village Cottages at West Stow',
        type: 'image',
        image: '/images/aqa_norman_england/l01_west_stow_village.jpg',
        image_alt: 'Panoramic view of reconstructed timber-framed thatched rural village buildings on grassy ground',
        caption:
          'Reconstructed timber-and-thatch rural dwellings at West Stow, showing modest peasant housing styles that persisted across eleventh-century England (CC BY-SA 2.0).',
        provenance: 'Archaeological reconstruction based on excavated rural post-hole dwellings in East Anglia.',
        question_badge: 'Housing Continuity',
        question: 'What does Source B tell historians about continuity in ordinary peasant housing after 1066?',
        model_answer:
          'Source B illustrates that ordinary villagers continued living in simple, windowless timber-framed huts topped with thatch—unlike Norman barons who raised monumental stone castles and churches.',
        context:
          'Local timber, hazel wattle, clay daub, and reed thatch remained cheap, practical building materials across rural manors.',
        discussion_prompt:
          'Why did peasant housing change far less between 1060 and 1100 than noble castles or cathedrals?',
      },
      {
        letter: 'C',
        title: 'The Ploughman’s Daily Work (Ælfric’s Colloquy & Manorial Custom)',
        type: 'text',
        quote:
          'I work very hard. I go out at daybreak, driving the oxen to the field, and yoke them to the plough. Be it ever so stark winter I dare not linger at home for awe of my lord; every day I must plough a full acre or more. Truly, great is the labour because I am not free.',
        provenance:
          'Adapted from Ælfric’s Colloquy (c1000) and eleventh-century English manorial custom (Rectitudines Singularum Personarum).',
        question_badge: 'Peasant Voice',
        question: 'How does Source C support the argument that peasant work stayed harsh across both eras?',
        model_answer:
          'Source C shows that exhausting dawn-till-dusk ox-ploughing under a strict lord’s eye already burdened unfree English workers before 1066, proving tough farm work was a major continuity across Norman rule.',
        context:
          'Notice how Ælfric recorded unfree labour around AD 1000—yet Normans expanded unfree villein status over formerly free ceorls.',
        discussion_prompt:
          'If peasants already worked hard before 1066, what specifically made life feel worse under new Norman lords?',
      },
      {
        letter: 'D',
        title: 'A Yorkshire Villager’s Lament After 1070 (Monastic Tradition)',
        type: 'text',
        quote:
          'No smoke rose from twelve cottages along our valley for seven winters. Our oxen lay slaughtered in the snow, our iron ploughshares broken into mud, and the few survivors chewed acorns and roots until a strange French bailiff arrived with new settlers from the south.',
        provenance:
          'Adapted from northern monastic accounts (Simeon of Durham & Orderic Vitalis) describing post-Harrying rural desolation.',
        question_badge: 'Human Suffering',
        question: 'What does Source D reveal about how the Harrying reshaped northern village communities?',
        model_answer:
          'Source D reveals that northern peasants faced years of starvation without seed or plough-oxen after 1069, before Norman lords eventually repopulated ruined valleys under tighter manorial control.',
        context:
          'Archaeology and Domesday both show slow recovery across Yorkshire well into the 1090s.',
        discussion_prompt:
          'Why could broken iron ploughs and killed oxen keep a village starving long after soldiers marched away?',
      },
      {
        letter: 'E',
        title: 'Manorial Mill & Rent Changes in a Midlands Village (1086)',
        type: 'text',
        quote:
          'In King Edward’s day this manor paid ten pounds and six free sokemen held their strips freely. Now Lord Hugh counts fifteen pounds in rent, claims every bushel must pass through his new watermill for a sixteenth measure, and lists those six men among the unfree villeins.',
        provenance:
          'Adapted from Domesday Book Midlands manor comparisons (Cambridgeshire / Northamptonshire returns, 1086).',
        question_badge: 'Social Downgrading',
        question: 'What specific changes in rural life does Source E uncover beneath apparently peaceful farming?',
        model_answer:
          'Source E proves Norman lords sharply pushed up cash rents by fifty per cent, enforced profitable watermill monopolies, and stripped formerly free English sokemen down into unfree villeins.',
        context:
          'Domesday shows hundreds of eastern and Midland free peasants ("sokemen" and "liberi homines") losing independent status after 1066.',
        discussion_prompt:
          'Why does checking Domesday manor values show change where village houses and ploughs suggest continuity?',
      },
    ],
    vocab: [
      { term: 'Open-field system', definition: 'Medieval village farming using large shared fields split into narrow scattered strips and crop rotation.' },
      { term: 'Reeve', definition: 'Experienced local English peasant chosen to oversee daily ploughing, seed sowing, and manor labour.' },
      { term: 'Pottage', definition: 'Thick everyday peasant stew boiled from oats, peas, beans, cabbage, and herbs.' },
      { term: 'Wattle and daub', definition: 'Cheap walling woven from hazel sticks (wattle) plastered with mud, straw, and dung (daub).' },
      { term: 'Cottars and bordars', definition: 'Poorer peasant smallholders farming tiny garden plots who worked extra days for wages or food.' },
      { term: 'Regional devastation', definition: 'Severe local destruction and depopulation—especially across Yorkshire after the 1069–70 Harrying.' },
      { term: 'Domesday waste', definition: 'Latin entry ("wasta") recording empty, burnt, or unploughed rural estates generating zero tax.' },
      { term: 'Mill monopoly', definition: 'Norman lord’s strict rule forcing villagers to grind all wheat at the manor mill for a fee.' },
    ],
    vocab_cloze_text:
      'Across quiet villages, an English [Reeve] still oversaw the [Open-field system] while poor [Cottars and bordars] cooked oat [Pottage] inside smoky [Wattle and daub] huts. Yet Norman rule forced villagers to pay a lord’s [Mill monopoly], while [Regional devastation] left northern shires marked [Domesday waste].',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'What pre-1066 local policing group of ten male villagers did Normans keep?', answer: 'Tithing', explanation: 'Tithings kept village communities jointly responsible for bringing suspects to court.' },
        { stage: 2, question: 'Which collective fine hit an entire hundred if a slain Norman’s killer escaped?', answer: 'Murdrum fine', explanation: 'Up to forty-six silver marks deterred secret guerrilla attacks on Normans.' },
        { stage: 3, question: 'What brutal penalty awaited poachers caught hunting royal deer under Forest laws?', answer: 'Blinding or mutilation', explanation: 'Forest laws protected royal deer across nearly a third of England.' },
        { stage: 4, question: 'How many settlements did Domesday commissioners inspect in 1085–1086?', answer: '13,418 settlements', explanation: 'Seven circuits surveyed England within roughly eight months.' },
        { stage: 5, question: 'Why did English people nickname the 1086 survey the "Domesday" Book?', answer: 'There was no appeal against it', explanation: 'Once recorded at Winchester, Domesday fixed taxes and land titles permanently.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'How were village arable fields arranged under the open-field system before and after 1066?', options: ['Two or three huge shared fields split into narrow strips', 'Private fenced stone paddocks for each peasant', 'Roof gardens inside castles', 'Plantations run by knights'], a: 'Two or three huge shared fields split into narrow strips', explanation: 'Open-field strip farming rotated wheat, barley, and fallow land unchanged.' },
      { stage: 1, q: 'Who usually directed daily ploughing and village tasks on a Norman manor?', options: ['An English village reeve or bailiff', 'A bishop from Rome', 'King William II personally', 'Danish sailors'], a: 'An English village reeve or bailiff', explanation: 'Norman knights relied on experienced English reeves to keep farming productive.' },
      { stage: 1, q: 'What draft animals pulled heavy wooden ploughs across medieval English clay fields?', options: ['Teams of yoked oxen', 'Warhorses in armour', 'Teams of mules only', 'Peasant children'], a: 'Teams of yoked oxen', explanation: 'Slow, steady oxen remained essential to village ploughing teams.' },
      { stage: 1, q: 'Why did Norman barons keep Anglo-Saxon farming rhythms largely intact?', options: ['They wanted profitable manors rather than broken harvests', 'They did not know what wheat looked like', 'Pope Alexander forbade new crops', 'Every Norman baron farmed his own strips'], a: 'They wanted profitable manors rather than broken harvests', explanation: 'Manor wealth funded knights, castles, and church patronage.' },
      { stage: 2, q: 'What was "pottage" eaten daily by ordinary peasant families?', options: ['Boiled oats, peas, beans, onions, and cabbage', 'Roasted venison and white wine', 'Spiced sugar cakes from France', 'Salted beef steak only'], a: 'Boiled oats, peas, beans, onions, and cabbage', explanation: 'Coarse barley bread, pottage, cheese, and weak ale formed the staple peasant diet.' },
      { stage: 2, q: 'Why did peasant families drink weak home-brewed ale rather than ditch water?', options: ['Brewing boiled water safely while providing calories', 'Ale was imported free from Normandy', 'Forest laws banned drinking stream water', 'Only knights drank water'], a: 'Brewing boiled water safely while providing calories', explanation: 'Weak small beer stayed fresh and avoided dirty pond sickness.' },
      { stage: 2, q: 'What everyday work did village women routinely carry out alongside seasonal reaping?', options: ['Spinning wool, milking cows, and brewing ale', 'Fighting in cavalry squadrons', 'Judging treason in shire courts', 'Collecting Danegeld across circuits'], a: 'Spinning wool, milking cows, and brewing ale', explanation: 'Every family member worked hard from dawn till dusk to survive.' },
      { stage: 2, q: 'Why did peasants rarely eat wild deer or hare in their pottage after the 1070s?', options: ['Forest laws blocked hunting wild venison or rabbits', 'Wild deer vanished from Britain', 'Priests banned eating any vegetables', 'Barons gave away free venison weekly'], a: 'Forest laws blocked hunting wild venison or rabbits', explanation: 'Harsh royal hunting laws cut off wild meat from rural tables.' },
      { stage: 3, q: 'What cheap local materials formed peasant "wattle and daub" cottage walls?', options: ['Woven hazel sticks plastered with mud, straw, and dung', 'Imported pale Caen limestone', 'Fired red bricks and glass', 'Sheet iron plates'], a: 'Woven hazel sticks plastered with mud, straw, and dung', explanation: 'Timber frames and wattle-and-daub huts stayed practically identical after 1066.' },
      { stage: 3, q: 'How did peasant cottages stay warm inside during freezing winters without chimneys?', options: ['Smoke from a central hearth drifted out through roof thatch', 'Iron coal stoves heated every bedroom', 'Glass windows trapped sunlight', 'Lords piped hot spring water'], a: 'Smoke from a central hearth drifted out through roof thatch', explanation: 'Cottages were cramped, dark, smoky one- or two-room shelters.' },
      { stage: 3, q: 'Why did prized farm animals such as milk cows sometimes share winter indoor space?', options: ['For shared winter warmth', 'To pull indoor ploughs', 'Because Forest laws banned outdoor barns', 'As pets for knights'], a: 'For shared winter warmth', explanation: 'Peasant longhouses often sheltered cattle at the far end of the same roof.' },
      { stage: 3, q: 'Which single rural building did Norman lords increasingly rebuild in carved stone?', options: ['The parish church', 'Every villein cottage', 'Village pigsties', 'Wooden fences'], a: 'The parish church', explanation: 'Norman patrons rebuilt timber English parish churches in durable stone.' },
      { stage: 4, q: 'What happened to many once-free English ceorls and sokemen under Norman manors?', options: ['Squeezed into unfree villeins paying mill and oven fees', 'They became Marcher earls', 'They moved to Paris', 'They stopped paying any taxes'], a: 'Squeezed into unfree villeins paying mill and oven fees', explanation: 'Domesday proves widespread loss of legal freedom among smallholders.' },
      { stage: 4, q: 'What extra fee did Norman lords force villagers to pay when grinding corn or baking bread?', options: ['Mill and bread-oven fees', 'Papal banner taxes', 'Scutage fees', 'Shipbuilding levies'], a: 'Mill and bread-oven fees', explanation: 'Lords monopolised local mills and ovens to extract extra grain and cash.' },
      { stage: 4, q: 'Roughly what proportion of Yorkshire remained recorded as "waste" in 1086?', options: ['Around one-third', 'Two per cent', 'Ninety-nine per cent', 'None at all'], a: 'Around one-third', explanation: 'The 1069–70 Harrying left scarred northern valleys uncultivated sixteen years later.' },
      { stage: 4, q: 'Besides Yorkshire, which other rural districts suffered sharp local devastation?', options: ['1066 march routes, Welsh Marches, and New Forest clearances', 'Only coastal Scotland', 'Cornwall mines only', 'Isle of Wight towns'], a: '1066 march routes, Welsh Marches, and New Forest clearances', explanation: 'Armies, border raids, and deer reserves hit unlucky shires fiercely.' },
      { stage: 5, q: 'Which parts of rural village life showed greatest continuity between 1060 and 1100?', options: ['Open strips, ox teams, barley bread, and cottages', 'Language of royal courts and barons', 'Forest law hunting rights', 'Free ceorl status'], a: 'Open strips, ox teams, barley bread, and cottages', explanation: 'Everyday farming methods, diet, and mud huts barely changed.' },
      { stage: 5, q: 'What visible change loomed over many Norman villages compared with Edward’s reign?', options: ['French-speaking bailiff, stone tower, and steeper rents', 'Brick factories and railways', 'Protestant schools', 'Free hunting parks for all'], a: 'French-speaking bailiff, stone tower, and steeper rents', explanation: 'New French lords extracted steeper dues backed by nearby fortifications.' },
      { stage: 5, q: 'What increased steadily for surviving villagers where estates escaped war damage?', options: ['Extra labour, mill tolls, and steeper rents', 'Values fell to zero everywhere', 'Taxes were abolished completely', 'Villagers kept all harvest gold'], a: 'Extra labour, mill tolls, and steeper rents', explanation: 'Domesday reveals lords squeezing higher profits out of intact southern manors.' },
      { stage: 5, q: 'Why do historians stress comparing regions carefully when judging rural change?', options: ['Peaceful Hampshire hamlets contrasted with scarred Yorkshire valleys', 'Every county stayed identical', 'Only towns existed in 1086', 'Peasants moved entirely into priories'], a: 'Peaceful Hampshire hamlets contrasted with scarred Yorkshire valleys', explanation: 'Regional contrast between untouched manors and harried Yorkshire is essential.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about continuity and change in village life under the Normans? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern rural history overview (2018)',
          text: 'Apart from swapping an English earl for a French baron, nothing really changed in English villages after 1066. Peasants ploughed the same fields, ate the same food, lived in the same huts, and barely noticed the Norman Conquest.',
        },
        tier_l1:
          'Interpretation A says peasants barely noticed the Conquest because they ploughed the same fields and lived in the same huts. That is partly true, except rents went up, free farmers became villeins, and Yorkshire was starved.',
        tier_l2:
          'Interpretation A is convincing about everyday physical continuity: across southern villages, peasants still worked open-field strips with oxen under English reeves, ate coarse barley bread and vegetable pottage, and sheltered in smoky wattle-and-daub cottages. However, claiming villagers "barely noticed" conquest is unconvincing because free ceorls sank into unfree villeins, Forest laws barred hunting, rents rose, and northern Yorkshire suffered catastrophic devastation.',
        tier_l4:
          '<p>Interpretation A is strongly convincing regarding the everyday physical routines of quiet lowland villages. Norman barons needed productive manors rather than ruined harvests, so open-field strip rotation of wheat, barley, and oats stayed intact under native English reeves guiding teams of eight yoked oxen. Likewise, daily diet and shelter showed real continuity: families still ate coarse rye or barley bread and boiled oat-and-pea pottage inside cramped, smoky wattle-and-daub cottages shared with winter livestock.</p><p>However, Interpretation A’s claim that peasants "barely noticed the Norman Conquest" seriously ignores harsh social, economic, and regional changes. Even on untouched Midlands and southern manors, Norman lords squeezed rents steeply upward, enforced profitable watermill and oven monopolies, and forced formerly free English ceorls and sokemen down into tied unfree villeins who could not leave or marry without paying fines.</p><p>Above all, villagers across huge regions felt the Conquest violently. Harsh Forest laws across nearly a third of England barred peasants from cutting firewood or hunting deer on pain of blinding—clearing hamlets inside the New Forest—while the 1069–70 Harrying of the North starved entire valleys, leaving roughly one-third of Yorkshire still recorded as empty "waste" in 1086. Thus, beneath familiar ploughs and huts, Norman rule brought heavy loss of freedom and regional trauma.</p>',
      },
      q2: {
        question: 'Explain what was important about social and economic changes in rural villages under Norman rule. [8 marks]',
        tier_l1:
          'Rural changes were important because Normans made peasants pay higher rents, turned free people into villeins, and starved Yorkshire in 1069.',
        tier_l2:
          'Rural changes were important economically because Norman lords raised manor rents, added mill monopolies, and squeezed peasant surpluses to fund castles and cathedrals. Socially, they were important because free English ceorls lost legal independence into unfree villeins while Forest laws and northern devastation reshaped regional life.',
        tier_l4:
          '<p>Economic changes inside rural villages were vitally important because peasant farming funded the entire Norman conquest state. Although open-field ploughing remained familiar, new Norman tenants-in-chief and knights pushed up manorial cash rents, enforced mandatory watermill and bread-oven fees, and extracted two to three days of unpaid weekly demesne labour. Simultaneously, harsh Forest laws fined rural communities for grazing pigs or clearing woodland—turning village sweat directly into the silver supporting stone castles, five thousand knights, and cathedrals.</p><p>Socially, these pressures permanently reshaped English village class structure. Before 1066, many independent ceorls and eastern sokemen could choose lords freely; by 1086 Domesday Book shows widespread downward pressure turning free farmers into unfree villeins and poor bordars tied to their lord’s court, even as outright chattel slavery steadily declined.</p><p>Finally, uneven regional devastation showed how sharply conquest reshaped rural geography: while southern farms fed booming towns, northern Yorkshire and Welsh Marcher borderlands lost whole villages to scorched-earth famine and raids, leaving a third of Yorkshire marked "waste" until long after 1086.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which village life experienced both continuity and change under Norman rule (c1066–c1100). [8 marks]',
        tier_l1:
          'Peasants still ploughed open fields, ate pottage, and lived in wattle-and-daub huts. However, Normans raised rents, made free farmers into villeins, added Forest laws, and harried Yorkshire.',
        tier_l2:
          'Between 1066 and 1100 rural England maintained strong continuity in open-field strip farming under English reeves, plain diets of barley bread and pottage, and timber wattle-and-daub cottages. At the same time, Norman lords drove major change by raising rents and mill dues, stripping ceorls’ freedom, imposing Forest hunting bans, and devastating Yorkshire in 1069–70.',
        tier_l4:
          '<p>Across most peaceful southern and Midland shires between 1066 and 1100, village life began and continued on familiar Anglo-Saxon foundations. English reeves still organised teams of eight oxen ploughing three-field open strips of wheat, barley, and oats; women still brewed weak ale and spun wool; and families ate plain barley bread and pottage inside smoky wattle-and-daub cottages beside parish church bells.</p><p>Yet beneath that surface stability, Norman lordship triggered relentless social and legal change. Seeking cash for castles and Normandy wars, French bailiffs raised manorial rents, enforced mill and oven fees, and pushed free English ceorls downward into unfree villeins bound to the manor. Meanwhile, expanding royal Forest laws across roughly a third of England barred peasants from cutting brushwood or hunting wild game on pain of blinding.</p><p>In northern and border shires, change turned catastrophic during the 1069–70 Harrying of the North and Welsh Marcher raids—burning seed and oxen so a third of Yorkshire stayed "waste" in 1086—while across England stone parish churches slowly replaced timber naves, leaving rural life visibly transformed under tighter foreign lordship.</p>',
      },
    },
    four_corners: {
      prompt: 'Which aspect of rural life best sums up Norman impact on English villages?',
      corners: [
        { label: 'Unchanging Open Fields', summary: '90% of villagers still ploughed strips, ate pottage, and lived in mud huts.' },
        { label: 'Loss of Peasant Freedom', summary: 'Independent ceorls and sokemen sank into unfree villeins paying mill fines.' },
        { label: 'Harrying & Forest Ruin', summary: 'Northern devastation and New Forest clearances scarred whole counties.' },
        { label: 'Squeezed Manorial Rents', summary: 'Domesday shows Norman lords cranking up cash profits across intact manors.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 8 (KT 2.4): Towns, Trade, Commerce & Daily Consequences
  // ==========================================================================
  {
    id: 'lesson_2_4',
    num: '08',
    ktNum: 2,
    prefix: 'KT 2.4',
    thematic_strand: 'Feudalism, Law & Society',
    title: 'KT 2.4: Norman Towns, Trade, Guilds & Social Consequences',
    enquiry: 'How did Norman rule transform English towns, commerce, architecture, and everyday language?',
    datesBadge: 'c1066–c1100',
    topicLabel: 'Part 2 (KT2): Life under the Normans',
    specification_anchor:
      '2.4 Growth of Norman towns, markets, trade, commerce, guilds, and stone buildings; social and economic consequences of conquest on Anglo-Saxon and Norman society, including burgage tenure and language.',
    learning_objective:
      'Explain the growth of Norman towns, markets, trade, guilds, burgage tenure, and stone buildings, and assess wider social and economic consequences including language.',
    banner_image: '/images/aqa_norman_england/l08_medieval_market_port.jpg',
    banner_caption:
      'Norwich historic market place and flint-walled Guildhall beside the Norman castle borough where French and English merchants traded (CC BY-SA 4.0).',
    bridges: ['Town Growth', 'Trade & Markets', 'Guilds & Burgage', 'Stone & Castles', 'Language & Society'],
    stages: [
      {
        stage: 1,
        date: '1066–c1100',
        title: 'The Growth of Norman Towns & Castle Boroughs',
        tag: '🏙️ TOWN EXPANSION',
        actor: 'Burgesses, French Settlers & Castle Garrisons',
        trigger: 'Although houses were first cleared for urban forts, castles and cathedrals soon pulled merchants and tradesmen into booming towns.',
        desc: 'Norman towns • castle boroughs • Norwich • Nottingham • urban growth',
        connective:
          'Turned old Saxon garrison burhs and quiet castle gates into bustling French-and-English commercial hubs.',
        question: 'Why did many Norman towns grow rapidly despite early castle clearances?',
        level_4:
          'Though early urban castles demolished English homes in Lincoln and York, Norman towns soon grew around castle garrisons, cathedrals, and peaceful ports—adding thriving new French quarters in Norwich, Nottingham, and Northampton.',
        image: '/images/aqa_norman_england/l08_wareham_burh.jpg',
        image_alt: 'Green grass-covered defensive earthen ramparts of the ancient walled burh at Wareham, Dorset',
        caption:
          'Earthen ramparts of Wareham’s fortified Saxon burh—illustrating the older fortified trading towns that Normans expanded with new castles and boroughs (Public Domain).',
        vss_photo: true,
        vss_stat: '100+ Towns • French New Boroughs',
        vss_html:
          '<strong>Norman towns</strong> bounced back from early castle clearances to boom around garrisons, cathedrals, and twin French-and-English boroughs.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Before 1066, only about five per cent of England’s people lived inside walled trading burhs like London, Winchester, Lincoln, and York. At first, Norman conquest bruised towns badly: building castles cleared hundreds of timber houses, and towns like Oxford and York suffered war damage. Yet by the 1080s and 1090s, <strong>Norman towns</strong> entered rapid growth.',
          '<span class="para-ref">[1.2]</span> Iron peace at home and busy stone building sites drew thousands of carpenters, masons, bakers, and weavers toward castle walls and cathedrals. Lords deliberately planted brand-new trading boroughs beside fortress gates—creating separate French quarters alongside old English streets in Norwich, Nottingham, Hereford, and Northampton, while London swelled past fifteen thousand citizens.',
        ],
      },
      {
        stage: 2,
        date: 'c1066–c1100',
        title: 'Markets, Cross-Channel Trade & Commerce',
        tag: '⛵ MARKETS & TRADE',
        actor: 'Wool Merchants, Wine Importers & Port Burgesses',
        trigger: 'Uniting England with Normandy shifted commerce away from Viking Scandinavia toward France, Flanders, and the Rhine.',
        desc: 'markets • trade • commerce • wool • cross-Channel ports',
        connective:
          'Boosted English east-and-south coast ports into wealthy gateways exporting raw wool for Flemish cloth and French wine.',
        question: 'How did linking Normandy redirect English markets, trade, and commerce?',
        level_4:
          'Norman rule expanded weekly royal-licensed markets and fairs while shifting trade and commerce away from Scandinavia toward Normandy, France, and Flanders—exporting fine English wool and importing French wine and Caen stone.',
        image: '/images/aqa_norman_england/l08_lewis_chessmen.jpg',
        image_alt: 'Twelfth-century carved walrus-ivory Lewis chess pieces showing mounted knights with shields',
        caption:
          'Walrus-ivory Lewis Chessmen warriors, reflecting long-distance medieval maritime trade linking northern Atlantic ports with British markets (CC BY 2.0).',
        vss_photo: true,
        vss_stat: 'Wool Exports • French Wine & Caen Stone',
        vss_html:
          'Royal <strong>markets</strong> multiplied as <strong>trade</strong> and <strong>commerce</strong> swung south toward Flanders and Normandy—exporting wool for wine and Caen stone.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Because kings and barons pocketed lucrative market tolls, William I and William II licensed scores of weekly town <strong>markets</strong> and annual Saint’s-day fairs. Towns such as Bury St Edmunds, Boston, and Southampton gained vibrant plazas where rural villagers sold surplus butter, grain, and fleece for silver coins.',
          '<span class="para-ref">[2.2]</span> Internationally, linking England to Normandy permanently redirected <strong>trade</strong> and <strong>commerce</strong>. Older northern routes to Denmark and Norway faded behind booming southern traffic across the Channel and North Sea. English ports like London, Dover, and Boston exported raw Lincoln and Cotswold wool to Flemish weaving towns and imported Gascon wine, Flemish cloth, and pale Caen limestone.',
        ],
      },
      {
        stage: 3,
        date: 'c1066–c1100',
        title: 'Craft Guilds & Burgage Tenure Freedom',
        tag: '🛠️ GUILDS & CHARTERS',
        actor: 'Town Burgesses, Bakers, Weavers & Masons',
        trigger: 'Unlike rural villeins, townsmen held "burgage tenure" paying cash rent and forming protective guilds.',
        desc: 'guilds • burgage tenure • burgesses • town freedom • charters',
        connective:
          'Made towns magnets of opportunity where cash rents replaced unpaid farm labour and craft guilds guarded quality.',
        question: 'How did guilds and burgage tenure give townspeople advantages over rural peasants?',
        level_4:
          'Town burgesses held burgage tenure—paying fixed cash rent rather than unpaid farm work with freedom to sell property—while merchant and craft guilds regulated prices, training, and fair quality.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Town Freedom & Commerce',
          title: 'Three Drivers Turning Norman Boroughs into Engines of Opportunity',
          default_index: 0,
          caption: 'Tap through burgage tenure, merchant guilds, and stone townhouses.',
          steps: [
            {
              tab_label: '1. Burgage Tenure',
              date: 'Town Freedom',
              badge: 'Cash Rent Only',
              color: '#047857',
              title: 'Burgage Tenure & Borough Charters',
              prose:
                'Instead of ploughing a lord’s strips, townspeople (burgesses) held narrow street plots via burgage tenure: paying a modest fixed cash rent with legal freedom to buy, sell, or bequeath their house.',
              so_what: 'Gave urban craftsmen freedom and mobility impossible on rural manors.',
            },
            {
              tab_label: '2. Craft & Merchant Guilds',
              date: 'Market Rules',
              badge: 'Quality & Protection',
              color: '#0369a1',
              title: 'Early Merchant & Craft Guilds',
              prose:
                'Rising towns organised merchant and craft guilds uniting weavers, tanners, bakers, and smiths. Guilds fixed fair weights and prices, trained apprentices, checked workmanship, and barred outsiders undercutting local stalls.',
              so_what: 'Protected townsmen’s livelihoods while paying lords royal licence fees.',
            },
            {
              tab_label: '3. Stone & Jewish Quarters',
              date: 'Architecture & Credit',
              badge: 'Urban Transformation',
              color: '#b45309',
              title: 'Stone Houses & First Jewish Communities',
              prose:
                'Wealthy merchants and Jewish financiers—invited from Rouen by William I—built fireproof two-storey stone houses like Lincoln’s Jew’s House while financing castles, cathedrals, and wool merchants.',
              so_what: 'Reshaped town skylines and English banking forever.',
            },
          ],
        },
        vss_stat: 'Cash Rent • Guild Price & Quality',
        vss_html:
          'Unlike rural villeins, town burgesses enjoyed freer <strong>burgage tenure</strong> for cash rent while early <strong>guilds</strong> protected craft standards.',
        svgConfig: {
          type: 'pact',
          leftTitle: 'BURGAGE TENURE',
          leftSub1: 'Fixed cash house rent',
          leftSub2: 'Zero forced farm labour',
          rightTitle: 'MERCHANT & CRAFT GUILDS',
          rightSub1: 'Control prices & quality',
          rightSub2: 'Train apprentices cleanly',
          bottomBadge: 'MADE TOWNS MAGNETS OF CASH FREEDOM & SPECIALIST SKILLS',
        },
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Towns offered rare legal freedom inside feudal England. Free townsfolk called burgesses held plots under <strong>burgage tenure</strong>, paying a fixed annual cash rent instead of unpaid farm labour. They could sell or pass on their workshops freely, while charters let boroughs collect their own taxes. Even runaway villeins living inside a chartered borough for a year and a day won freedom.',
          '<span class="para-ref">[3.2]</span> To protect livelihoods inside growing markets, townsmen formed early merchant and craft <strong>guilds</strong>. Grouping local weavers, shoemakers, bakers, and smiths, guilds inspected weights and cloth quality and stopped unfair trading. They also trained young apprentices and paid for sick members’ funerals, helping urban middle classes prosper.',
        ],
      },
      {
        stage: 4,
        date: '1070–c1100',
        title: 'Stone Buildings & England’s First Jewish Townsfolk',
        tag: '🏛️ STONE BUILDINGS',
        actor: 'Norman Masons & Rouen Jewish Financiers',
        trigger: 'Norman castles, cathedrals, and wealthy merchant townhouses introduced permanent stone buildings—aided by Jewish credit.',
        desc: 'stone buildings • Jew’s House Lincoln • Rouen • finance • architecture',
        connective:
          'Transformed wooden English townscapes with monumental stone skylines and European credit networks.',
        question: 'How did Norman stone buildings and Jewish settlers change English towns?',
        level_4:
          'Monumental stone buildings—from the White Tower and great cathedrals to merchant stone townhouses like Lincoln’s—transformed timber towns, financed partly by Jewish merchants whom William I invited from Rouen to provide credit.',
        image: '/images/aqa_norman_england/l08_lincoln_jews_house.jpg',
        image_alt: 'Surviving medieval limestone facade of the Jew’s House on Steep Hill in Lincoln with carved round-arched doorway',
        caption:
          'Twelfth-century Norman stone merchant townhouse (known as the Jew’s House) on Steep Hill, Lincoln, featuring round Romanesque window arches (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: 'Rouen Financiers • Romanesque Stonework',
        vss_html:
          'Monumental <strong>stone buildings</strong>—castles, cathedrals, and merchant houses—transformed timber skylines, aided by Rouen Jewish bankers.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Walking into a major Norman borough after 1080 looked dramatically different from Edward’s wooden towns. Alongside timber workshops, monumental <strong>stone buildings</strong> dominated every skyline. Huge keeps like London’s White Tower, gleaming cathedral naves, and fireproof two-storey stone houses for rich traders transformed Lincoln and Southampton.',
          '<span class="para-ref">[4.2]</span> Building in stone required huge ready cash—bringing an important new urban minority into England. Because Church rules forbade Christians from lending money at interest, William I invited wealthy Jewish families across from Rouen in Normandy. Settling under royal protection in London, Lincoln, and Norwich, Jewish financiers lent vital credit funding castles, abbeys, and wool trade—though facing rising suspicion.',
        ],
      },
      {
        stage: 5,
        date: '1066–c1100',
        title: 'Language & Wide Social Consequences of Conquest',
        tag: '🗣️ TWO LANGUAGES',
        actor: 'French-Speaking Elites & English-Speaking Commons',
        trigger: 'Normandy left England speaking two tongues at once—French in courts and castles, English in barns and streets.',
        desc: 'Social and economic consequences • Anglo-Saxon and Norman society • language • French • Latin',
        connective:
          'Revealed how conquest reshaped culture and daily speech into the divided roots of modern English.',
        question: 'What social and economic consequences reshaped language and society?',
        level_4:
          'Wide Social and economic consequences split Anglo-Saxon and Norman society by language and law: rulers spoke Anglo-Norman French (giving royal/food words like "beef", "crown", and "justice") and wrote in Latin, while ordinary folk spoke Old English.',
        image: '/images/aqa_norman_england/l08_fuller_brooch.jpg',
        image_alt: 'Circular hammered Anglo-Saxon silver brooch inlaid with black niello depicting the five senses',
        caption:
          'Anglo-Saxon silver Fuller Brooch, symbolising the skilled native craftsmanship and cultural heritage that endured beneath French-speaking lords (CC BY-SA 3.0).',
        vss_photo: true,
        vss_stat: 'French Courts · Latin Scrolls · English Homes',
        vss_html:
          '<strong>Social and economic consequences</strong> reshaped <strong>Anglo-Saxon and Norman society</strong> cleanly—most visibly splitting elite French <strong>language</strong> from English speech.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Across <strong>Anglo-Saxon and Norman society</strong>, conquest produced lasting <strong>Social and economic consequences</strong>. Economically, England’s silver flowed toward Normandy’s wars and continental trade. Meanwhile, booming wool exports and stone building enriched port burgesses, French artisans, and royal treasurers while squeezing rural villeins.',
          '<span class="para-ref">[5.2]</span> Culturally, nothing showed this divide more clearly than <strong>language</strong>. Royal courts, baronial halls, and law courts spoke Anglo-Norman French; Church monks and treasury scribes abandoned Old English in favour of Latin. Meanwhile, over ninety per cent of people kept speaking Old English. Thus peasants tended "cows" and "sheep" in fields while barons dined on "beef" and "mutton" indoors.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Silver Penny Minted at Lincoln Under William I (c1083–86)',
        type: 'image',
        image: '/images/aqa_norman_england/l05_paxs_lincoln_penny.jpg',
        image_alt: 'Reverse of a William I silver PAXS penny struck by a Lincoln moneyer',
        caption:
          'Reverse of a silver PAXS penny minted at Lincoln, showing the city’s busy royal mint and surviving urban trade links (CC BY-SA 2.0).',
        provenance: '11th-century royal coin minted in Lincoln under William I.',
        question_badge: 'Commercial Minting',
        question: 'What does Source A show about Norman continuity and control in English towns?',
        model_answer:
          'Source A proves English urban mints like Lincoln kept producing uniform, high-purity silver pennies carrying the moneyer’s name, showing Normans protected and profited from existing town commerce.',
        context:
          'Lincoln remained one of England’s wealthiest trading cities despite 166 houses being cleared for its hilltop castle.',
        discussion_prompt:
          'How did keeping reliable silver coins help merchants trade smoothly across English markets and Flanders?',
      },
      {
        letter: 'B',
        title: 'Monumental Stone Keep of Norwich Castle Borough',
        type: 'image',
        image: '/images/aqa_norman_england/l04_norwich_castle_keep.jpg',
        image_alt: 'Large ornate Caen-stone Norman square keep of Norwich Castle standing on a steep mound',
        caption:
          'Norwich Castle’s massive Caen-stone keep overlooking the town’s expanded French borough and market square (CC BY-SA 2.0).',
        provenance: 'Monumental royal stone keep begun under William I and William II Rufus at Norwich.',
        question_badge: 'Urban Transformation',
        question: 'How does Source B reflect the architectural and social impact of Normans on major towns?',
        model_answer:
          'Source B illustrates how Norman kings planted colossal Caen-stone buildings directly above English cities while developing adjoining French merchant quarters and markets at the castle’s foot.',
        context:
          'Ninety-eight English houses were cleared to build Norwich’s castle, yet a booming new French borough of 125 burgesses soon grew beside it.',
        discussion_prompt:
          'Why did French artisans and merchants settle inside separate "French boroughs" next to English towns?',
      },
      {
        letter: 'C',
        title: 'Burgage Tenure Customs in Hereford & Shrewsbury (1086)',
        type: 'text',
        quote:
          'The French burgesses sitting in the new borough beside the castle pay twelve pence each year for their house plot, owe no ploughing or harvest labour in the fields, and may sell their workshop freely if they pay a small toll to the lord’s bailiff.',
        provenance:
          'Adapted from 1086 Domesday Book urban borough entries for Marcher towns like Hereford and Shrewsbury.',
        question_badge: 'Urban Privileges',
        question: 'What does Source C reveal about why living in a Norman town attracted ambitious craftsmen?',
        model_answer:
          'Source C reveals that burgage tenure freed townspeople from humiliating unpaid farm labour for a low fixed cash rent and allowed them to buy or sell workshops freely.',
        context:
          'Even escaped villeins who lived peacefully inside a chartered town for a year and a day often gained legal freedom.',
        discussion_prompt:
          'Why were Norman barons willing to give townspeople cash-only burgage rights they denied rural peasants?',
      },
      {
        letter: 'D',
        title: 'Merchant & Weaver Guild Rules in Early Anglo-Norman Towns',
        type: 'text',
        quote:
          'No stranger may buy raw wool or dye cloth inside the borough unless he enters the Merchant Guild and pays the king’s yearly licence. Every baker who sells short-weight loaves shall forfeit his bread to the town’s poor and face the pillory.',
        provenance:
          'Adapted from late eleventh- and early twelfth-century English borough guild ordinances and royal charters.',
        question_badge: 'Guild Regulation',
        question: 'According to Source D, how did guilds benefit both local tradesmen and town shoppers?',
        model_answer:
          'Source D shows guilds protected local burgesses from outside price-cutting while defending town consumers by punishing bakers who cheated on bread weight and guarding fair quality.',
        context:
          'By c1100 guilds in Winchester, London, and Oxford paid Crown silver fees for formal trading monopolies.',
        discussion_prompt:
          'Could guilds sometimes keep prices artificially high by shutting out newcomers?',
      },
      {
        letter: 'E',
        title: 'An Anglo-Norman Chronicler Reflects on Two Languages (c1110)',
        type: 'text',
        quote:
          'In the shire court and the lord’s hall, clerks read Latin writs aloud and knights argue in French; yet when the wool-buyer bargains on the quay or the ploughman shouts to his oxen, every honest deal is struck in plain English.',
        provenance:
          'Adapted from early twelfth-century Anglo-Norman observations (Orderic Vitalis & William of Malmesbury contexts).',
        question_badge: 'Cultural Divide',
        question: 'What does Source E prove about language and social division in Norman England?',
        model_answer:
          'Source E proves Norman conquest created a clear linguistic class barrier—with Latin in records and French in castles and courts—while Old English remained the living tongue of everyday trade and village streets.',
        context:
          'Modern English absorbed thousands of French words for law ("court", "jury"), government ("crown", "parliament"), and dining ("pork", "venison").',
        discussion_prompt:
          'How long would ordinary English townspeople and Norman knights stay separate before intermarriage blended both tongues?',
      },
    ],
    vocab: [
      { term: 'Burgess', definition: 'A free town citizen holding a house plot and trading rights inside a royal or baronial borough.' },
      { term: 'Burgage tenure', definition: 'Urban system where townsfolk paid fixed cash rent without owing unpaid agricultural labour.' },
      { term: 'Guild', definition: 'Association of town merchants or skilled craftsmen controlling prices, quality, and training.' },
      { term: 'French borough', definition: 'New commercial quarter planted beside a Norman castle, as in Norwich, Nottingham, and Hereford.' },
      { term: 'Stone buildings', definition: 'Monumental Norman limestone keeps, cathedrals, and merchant houses replacing timber structures.' },
      { term: 'Jewish financiers', definition: 'Rouen Jewish merchants invited by William I under royal protection to provide credit for castles and trade.' },
      { term: 'Anglo-Norman French', definition: 'Ruling-class dialect spoken inside Norman castles and courts that reshaped English vocabulary.' },
      { term: 'Wool trade', definition: 'Fast-growing export of raw English sheep fleeces to Flemish weaving towns across the North Sea.' },
    ],
    vocab_cloze_text:
      'In booming towns, every free [Burgess] held a plot under [Burgage tenure] while a craft [Guild] checked market prices. Many lords added a [French borough] lined with fireproof [Stone buildings] funded partly by [Jewish financiers] from Rouen. Meanwhile, booming [Wool trade] boosted ports even as [Anglo-Norman French] split elite speech from English.',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'What shared village system divided arable crops into narrow strips across two or three fields?', answer: 'Open-field system', explanation: 'Open-field strip farming showed deep continuity before and after 1066.' },
        { stage: 2, question: 'What thick daily stew of oats, peas, beans, and herbs fed most rural peasants?', answer: 'Pottage', explanation: 'Coarse barley bread, pottage, cheese, and weak ale formed everyday village food.' },
        { stage: 3, question: 'What cheap building material made up ordinary peasant cottage walls?', answer: 'Wattle and daub', explanation: 'Hazel sticks plastered with mud, straw, and dung enclosed simple timber frames.' },
        { stage: 4, question: 'What Latin word did Domesday scribes write across devastated Yorkshire manors in 1086?', answer: 'Waste', explanation: 'Roughly one-third of Yorkshire remained waste sixteen years after the Harrying.' },
        { stage: 5, question: 'How did Norman lords extract extra food profit from village grain harvests?', answer: 'Mill and oven fees', explanation: 'Villagers had to grind wheat at the lord’s watermill and bake in his oven.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'Roughly what share of England’s population lived in towns around 1066?', options: ['Around five per cent', 'Fifty per cent', 'Eighty per cent', 'Seventy per cent'], a: 'Around five per cent', explanation: 'Medieval England remained overwhelmingly rural, though towns grew rapidly after 1070.' },
      { stage: 1, q: 'Why did towns like York, Lincoln, and Norwich initially suffer immediately after 1066?', options: ['Castles cleared hundreds of timber houses', 'The sea dried up', 'William banned buying food', 'Vikings settled London permanently'], a: 'Castles cleared hundreds of timber houses', explanation: 'Urban motte-and-bailey forts demolished dense English neighbourhoods.' },
      { stage: 1, q: 'What attracted new French and English settlers into Norman towns by the 1080s?', options: ['Stone building sites and new trading boroughs', 'Free deer hunting in the streets', 'Abolishing money completely', 'Escaping wool taxes'], a: 'Stone building sites and new trading boroughs', explanation: 'Soldiers, masons, and bishops created booming demand for goods and services.' },
      { stage: 1, q: 'In which towns did Normans plant separate "French boroughs" beside older English streets?', options: ['Norwich, Nottingham, and Hereford', 'Edinburgh and Paris', 'Cluny and Caen', 'Stamford Bridge only'], a: 'Norwich, Nottingham, and Hereford', explanation: 'New French boroughs enjoyed special trading privileges beside castle gates.' },
      { stage: 2, q: 'Away from which northern countries did English overseas trade shift after 1066?', options: ['Denmark and Norway', 'Normandy', 'Flanders', 'Northern France'], a: 'Denmark and Norway', explanation: 'Linking England to Normandy pivoted commerce south across the English Channel.' },
      { stage: 2, q: 'What raw English product surged as the chief export to Flemish cloth-making towns?', options: ['Raw sheep wool', 'Olive oil', 'Coal and steam engines', 'Silver statues'], a: 'Raw sheep wool', explanation: 'English wool fed booming looms in Ghent, Bruges, and Ypres.' },
      { stage: 2, q: 'Which French goods regularly sailed into English ports like London and Southampton?', options: ['Wine and Caen limestone', 'Tea and cotton', 'Norwegian longships', 'Silk from China'], a: 'Wine and Caen limestone', explanation: 'Fine building stone from Normandy and wine from France entered southern ports.' },
      { stage: 2, q: 'Why did kings and Norman barons eagerly grant charters for weekly town markets?', options: ['Kings and barons pocketed lucrative market tolls', 'Markets stopped people using coins', 'Markets weakened royal castles', 'Pope Gregory paid for every stall'], a: 'Kings and barons pocketed lucrative market tolls', explanation: 'Tolls on carts, boats, and market stalls generated steady silver income.' },
      { stage: 3, q: 'What key privilege defined "burgage tenure" for free town burgesses?', options: ['Paying fixed cash rent with zero forced farm labour', 'Ploughing the lord’s field three days weekly', 'Owning a royal castle automatically', 'Paying double Danegeld'], a: 'Paying fixed cash rent with zero forced farm labour', explanation: 'Cash rent and freedom to sell house plots made towns uniquely attractive.' },
      { stage: 3, q: 'What were the main functions of craft and merchant guilds in Norman towns?', options: ['Inspected weights, cloth quality, and trained young apprentices', 'Leading cavalry at Hastings', 'Writing the Domesday Book', 'Running rural monasteries'], a: 'Inspected weights, cloth quality, and trained young apprentices', explanation: 'Guilds guarded local traders from undercutting while maintaining honest weights.' },
      { stage: 3, q: 'How could an escaped unfree villein sometimes win legal freedom via a Norman town?', options: ['Living inside a chartered borough for a year and a day', 'Paying a 46-mark murdrum fine', 'Serving in Normandy for a week', 'Sailing to Denmark'], a: 'Living inside a chartered borough for a year and a day', explanation: 'Borough charters protected long-resident workers from rural manor recapture.' },
      { stage: 3, q: 'Who were the urban middle class of "burgesses" in Norman England?', options: ['Free townsfolk paying fixed annual cash rent', 'Royal foresters', 'Armed Viking housecarls', 'Unfree manor slaves'], a: 'Free townsfolk paying fixed annual cash rent', explanation: 'Burgesses bridged the gap between rural peasants and landed knights.' },
      { stage: 4, q: 'What famous surviving stone merchant townhouse stands on Steep Hill in Lincoln?', options: ['The Jew’s House', 'West Stow Hall', 'Clifford’s Keep', 'Battle Abbey'], a: 'The Jew’s House', explanation: 'Built in limestone with Romanesque arches, it illustrates wealthy urban stone architecture.' },
      { stage: 4, q: 'From which Norman city did King William I invite Jewish financiers to settle in England?', options: ['Rouen', 'Rome', 'York', 'Oslo'], a: 'Rouen', explanation: 'Jewish merchants moved from Rouen into London, Lincoln, and Norwich under royal protection.' },
      { stage: 4, q: 'Why were Jewish financiers vital to Norman building programmes and commerce?', options: ['Church law banned Christians from lending money at interest', 'Normans lacked any silver coins', 'Jews quarried Caen stone personally', 'They built timber mottes'], a: 'Church law banned Christians from lending money at interest', explanation: 'Credit from Jewish bankers helped fund castles, cathedrals, and merchant trade.' },
      { stage: 4, q: 'Why did wealthy town merchants increasingly build stone townhouses instead of timber huts?', options: ['Fireproof two-storey stone houses for rich traders', 'Timber forests ran out across England', 'Wattle was banned inside towns', 'Stone cost less than mud'], a: 'Fireproof two-storey stone houses for rich traders', explanation: 'Thick stone ground floors protected valuable wool and coins against urban fires.' },
      { stage: 5, q: 'Which two languages dominated Norman government and Church records after 1066?', options: ['Anglo-Norman French and Latin', 'Old English and Norse', 'Welsh and Greek', 'Flemish and Hungarian'], a: 'Anglo-Norman French and Latin', explanation: 'Rulers spoke French in castles and courts while scribes switched writs into Latin.' },
      { stage: 5, q: 'Which tongue continued to be spoken daily by over ninety per cent of England’s population?', options: ['Old English', 'Norman French', 'Latin', 'Danish'], a: 'Old English', explanation: 'Ordinary villagers and street traders spoke English, gradually absorbing French loanwords.' },
      { stage: 5, q: 'How did the bilingual divide between French barons and English farmers enter food words?', options: ['Peasants tended "cows" and "sheep" while barons ate "beef" and "mutton"', 'English banned meat altogether', 'French words only described bread', 'Latin replaced every farm word'], a: 'Peasants tended "cows" and "sheep" while barons ate "beef" and "mutton"', explanation: 'Peasants tended animals in English while nobles ate dishes named in French.' },
      { stage: 5, q: 'Which townspeople benefited most from Norman commercial and architectural shifts by c1100?', options: ['Port burgesses, French artisans, and royal treasurers', 'Yorkshire farmers in harried valleys', 'Poachers inside royal forests', 'Ousted Saxon earls'], a: 'Port burgesses, French artisans, and royal treasurers', explanation: 'Channel commerce and stone building booms created thriving town opportunities.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about the impact of the Norman Conquest on towns and trade? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern economic history of eleventh-century Britain (2020)',
          text: 'The Norman Conquest severely damaged English towns. By tearing down homes to build castles and cutting off old links with Scandinavia, Norman rule ruined urban commerce and left townsmen poorer than before 1066.',
        },
        tier_l1:
          'Interpretation A says the Conquest ruined English towns by knocking down houses for castles. That happened at first in Lincoln and York, but later towns grew bigger with markets, French boroughs, and wool trade.',
        tier_l2:
          'Interpretation A is convincing about immediate post-1066 shock: Normans demolished scores of English homes in York, Lincoln, and Norwich for castles and reduced older Viking trade. However, claiming it ruined urban commerce long term is unconvincing because weekly markets, wool exports to Flanders, French boroughs, craft guilds, and burgage tenure made towns boom by the 1090s.',
        tier_l4:
          '<p>Interpretation A is convincing in describing the sharp initial damage many English towns suffered immediately after 1066. To plant roughly five hundred motte-and-bailey castles inside strategic towns, Norman builders cleared hundreds of English timber homes—ninety-eight in Norwich and 166 in Lincoln—while York and Oxford endured heavy war destruction during the 1068–70 revolts. Likewise, political hostility with Denmark severed England’s older Scandinavian North Sea trade networks.</p><p>However, Interpretation A’s conclusion that Norman rule ruined urban commerce and impoverished townsmen down to c1100 is largely unconvincing. By the 1080s and 1090s, strong royal peace, booming stone cathedral and castle construction sites, and cross-Channel union with Normandy drove rapid urban expansion. English east- and south-coast ports pivoted profitably toward Flanders and France, exporting Cotswold and Lincoln wool while importing Gascon wine and pale Caen stone.</p><p>Moreover, townspeople gained unique advantages missing in the countryside. Under burgage tenure, free burgesses paid fixed cash rent without forced farm labour, while early merchant and craft guilds regulated prices and quality. Lords planted thriving French boroughs beside castles in Norwich and Nottingham, monumental stone buildings like Lincoln’s Jew’s House reshaped skylines, and Rouen Jewish financiers injected credit—leaving Norman towns far richer and larger by 1100 than before Hastings.</p>',
      },
      q2: {
        question: 'Explain what was important about language and social changes in Norman England (c1066–c1100). [8 marks]',
        tier_l1:
          'Language and social changes were important because Normans spoke French and wrote in Latin while ordinary people spoke English, and towns grew with guilds and stone houses.',
        tier_l2:
          'Language changes were important because replacing Old English with Anglo-Norman French in courts and Latin in writs and churches sharpened the divide between foreign rulers and English villagers. Social changes were also important because burgage tenure, craft guilds, and Jewish financiers created richer towns even as rural ceorls lost freedom.',
        tier_l4:
          '<p>Changes in language after 1066 were hugely important because they erected an everyday barrier between rulers and ruled across Anglo-Saxon and Norman society. Replacing native earls and abbots meant royal courts, castles, and honorial trials operated in Anglo-Norman French, while royal scribes and cathedral monks abandoned Old English in favour of Latin for writs, Domesday Book, and Church records. Because over ninety per cent of ordinary people kept speaking Old English, language marked class status visibly—leaving lasting contrasts where peasants raised "cows" and "sheep" while lords ate "beef" and "mutton".</p><p>Simultaneously, sharp social and economic changes altered opportunities between town and country. While rural ceorls sank into unfree villeins paying steeper rents and Forest fines, urban burgesses gained freer burgage tenure for cash rent and organised protective craft guilds. Inviting Jewish financiers from Rouen supplied credit for monumental stone buildings and wool commerce with Flanders.</p><p>Together, linguistic division and contrasting social mobility reshaped English identity permanently—separating a French-speaking elite from English-speaking communities while forging vibrant, multicultural towns.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which English towns and commerce developed under Norman rule (c1066–c1100). [8 marks]',
        tier_l1:
          'First Normans knocked down houses in towns to build castles. Then markets, wool trade with France and Flanders, guilds, burgage tenure, and stone buildings helped towns grow bigger.',
        tier_l2:
          'Immediately after 1066, towns suffered castle demolitions and wartime damage at York and Lincoln. However, from the 1070s onward, royal market charters, booming wool trade with Flanders, new French boroughs, cash-rent burgage tenure, craft guilds, stone buildings, and Rouen Jewish credit drove sustained urban expansion.',
        tier_l4:
          '<p>In the immediate aftermath of 1066, many English towns endured disruption as Normans demolished hundreds of houses to erect urban motte-and-bailey castles in Lincoln, York, and Norwich, while 1068–70 sieges battered Exeter and Oxford. At the same time, northern ties with Viking Scandinavia weakened sharply.</p><p>Yet from the 1070s onward, stability and continental links sparked rapid urban recovery. Because kings and barons profited from market tolls, weekly licensed markets and fairs multiplied while cross-Channel commerce surged—exporting raw English wool to Flemish looms and importing French wine and Caen limestone. Lords actively founded French boroughs beside castles in Norwich, Nottingham, and Hereford, drawing masons, weavers, and burgesses into growing streets.</p><p>By c1100, towns possessed distinct institutions and skylines. Cash-only burgage tenure freed citizens from rural labour, craft guilds policed prices and training, Jewish financiers from Rouen supplied credit, and towering stone buildings—from castles and cathedrals to merchant stone townhouses—made Norman towns England’s fastest-growing centres of wealth.</p>',
      },
    },
    four_corners: {
      prompt: 'Which development transformed Norman towns MOST between 1066 and c1100?',
      corners: [
        { label: 'Channel Wool & Wine Trade', summary: 'Linking England to Normandy and Flanders poured silver into ports and markets.' },
        { label: 'Burgage Tenure & Guilds', summary: 'Cash-rent freedom and guild standards drew skilled artisans into boroughs.' },
        { label: 'Stone Castles & Houses', summary: 'Massive keeps, cathedrals, and merchant stone homes rebuilt town skylines.' },
        { label: 'French Boroughs & Credit', summary: 'New French quarters and Rouen Jewish financiers scaled up urban commerce.' },
      ],
    },
  },
];

module.exports = { KT2_LESSONS };
