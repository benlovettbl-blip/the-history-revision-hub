/**
 * Part 1 (KT1) Lesson Data (Lessons 1–4)
 * AQA GCSE (9–1) History Paper 2 Section B (8145/2B/A):
 * Norman England, c1066–c1100 — The Normans: conquest and control
 */

const KT1_LESSONS = [
  // ==========================================================================
  // LESSON 1 (KT 1.1): Causes of Norman Conquest — Claimants and Claims (1066)
  // ==========================================================================
  {
    id: 'lesson_1_1',
    num: '01',
    ktNum: 1,
    prefix: 'KT 1.1',
    thematic_strand: 'Conquest, Claimants & Control',
    title: 'KT 1.1: Causes of Norman Conquest — Claimants and Claims (1066)',
    enquiry: 'Why did Edward’s death trigger a four-way struggle for the English throne in 1066?',
    datesBadge: 'Jan–Sept 1066',
    topicLabel: 'Part 1 (KT1): The Normans: conquest and control',
    specification_anchor:
      '1.1 Causes of Norman Conquest, including the death of Edward the Confessor and the succession crisis; the claimants and claims to the English throne: Harold Godwinson, Harald Hardrada, William of Normandy, and Edgar Ætheling.',
    learning_objective:
      'Explain the causes of the 1066 succession crisis and evaluate the strengths and weaknesses of the four claimants to the English throne.',
    banner_image: '/images/aqa_norman_england/l01_west_stow_village.jpg',
    banner_caption:
      'Reconstructed Anglo-Saxon timber village halls at West Stow, Suffolk, illustrating the settled agricultural wealth that made England such a prized kingdom in 1066 (CC BY-SA 2.0).',
    bridges: ['Deathbed Crisis', 'Blood Heir', 'Witan Choice', 'Viking Claim', 'Papal Banner'],
    stages: [
      {
        stage: 1,
        date: '5 Jan 1066',
        title: 'The Death of Edward the Confessor & Succession Crisis',
        tag: '👑 SUCCESSION CRISIS',
        actor: 'King Edward the Confessor & Queen Edith',
        trigger: 'Edward died childless in January 1066, leaving England rich yet dangerously undecided.',
        desc: 'Causes of Norman Conquest • death of Edward the Confessor • succession crisis • English throne',
        connective:
          'Left England without a clear adult royal son, turning private promises into an armed contest for the crown.',
        question: 'Why did the death of Edward the Confessor spark a 1066 succession crisis?',
        level_4:
          'Edward the Confessor died on 5 January 1066 leaving no children, deep Anglo-Norman ties from his exile in Normandy, and competing deathbed promises that triggered an immediate succession crisis.',
        image: '/images/aqa_norman_england/l01_edward_funeral_westminster.jpg',
        image_alt: 'Bayeux Tapestry Scene 26 showing pallbearers carrying King Edward the Confessor to Westminster Abbey',
        caption:
          'Bayeux Tapestry Scene 26: King Edward the Confessor’s body carried into newly consecrated Westminster Abbey in January 1066 (Public Domain).',
        vss_photo: true,
        vss_stat: '5 January 1066 • Childless Monarch',
        vss_html:
          'The <strong>death of Edward the Confessor</strong> without children left the <strong>English throne</strong> contested, triggering the 1066 <strong>succession crisis</strong>.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Early on 5 January 1066, King <strong>Edward the Confessor</strong> lay dying inside his newly finished palace beside Westminster Abbey. Although married for twenty years to Edith of Wessex, Edward left no sons or daughters. England was rich, well taxed, and tightly governed, so an empty throne tempted powerful rivals on both sides of the North Sea.',
          '<span class="para-ref">[1.2]</span> Long years spent exiled in Normandy before 1042 had tied Edward closely to Norman barons and churchmen. On his deathbed, witnesses claimed he commended the kingdom and Queen Edith into Earl Harold’s care. That ambiguous gesture, piled onto earlier cross-Channel promises, ignited the 1066 <strong>succession crisis</strong> and the root <strong>Causes of Norman Conquest</strong>.',
        ],
      },
      {
        stage: 2,
        date: 'Jan 1066',
        title: 'Edgar Ætheling: The Forgotten Blood Heir',
        tag: '🩸 ROYAL BLOODLINE',
        actor: 'Edgar Ætheling & the Witan',
        trigger: 'Teenage Edgar held royal blood, yet England’s council feared a boy king against foreign invasion.',
        desc: 'Edgar Ætheling • royal blood • Witan • claimants and claims',
        connective:
          'Showed that royal birth alone could not secure the English throne when veteran armies threatened invasion.',
        question: 'Why did the Witan pass over Edgar Ætheling despite his royal blood?',
        level_4:
          'Edgar Ætheling was Edward the Confessor’s great-nephew and closest blood relative, yet he was a fourteen-year-old boy raised in Hungary with no military backing when England faced imminent invasion.',
        image: '/images/aqa_norman_england/l01_edward_sealed_writ.jpg',
        image_alt: 'Parchment writ bearing the wax Great Seal of King Edward the Confessor',
        caption:
          'A sealed royal writ of Edward the Confessor, showing the sophisticated written government sought by the 1066 claimants (Public Domain).',
        vss_stat: 'Age ~14 • Great-Nephew of Edward',
        vss_html:
          '<strong>Edgar Ætheling</strong> held the strongest hereditary blood right among all <strong>claimants and claims</strong>, yet he was too young to lead armies.',
        svgConfig: {
          type: 'balance',
          kicker: 'EDGAR ÆTHELING’S 1066 DILEMMA',
          leftTitle: 'STRENGTHS',
          leftPoints: [
            'Closest royal bloodline',
            'Grandson of Edmund Ironside',
            'Legitimate House of Wessex',
          ],
          rightTitle: 'WEAKNESSES',
          rightPoints: [
            'Only around 14 years old',
            'Raised abroad in Hungary',
            'Zero wealth or army',
          ],
        },
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Of all four 1066 <strong>claimants and claims</strong>, young <strong>Edgar Ætheling</strong> carried the purest Anglo-Saxon royal blood. He was the grandson of former king Edmund Ironside and Edward the Confessor’s own great-nephew. Yet Edgar had grown up far away in Hungary, returning to London only as a boy without estates, loyal thegns, or battle experience.',
          '<span class="para-ref">[2.2]</span> Aged roughly fourteen in January 1066, Edgar could neither command armies nor unite jealous earls. England’s great council of nobles and bishops—the <strong>Witan</strong>—knew Norse and Norman fleets were already rumoured across the water. Passing swiftly over the boy prince, they chose an experienced warrior to guard the <strong>English throne</strong>.',
        ],
      },
      {
        stage: 3,
        date: '6 Jan 1066',
        title: 'Harold Godwinson: Witan Choice vs Broken Oath',
        tag: '⚔️ SUBREGULUS & KING',
        actor: 'King Harold II Godwinson & Earl Tostig',
        trigger: 'England’s richest earl seized the crown overnight, yet faced charges of oath-breaking and a bitter brother.',
        desc: 'Harold Godwinson • Witan • coronation • 1064 oath • Tostig',
        connective:
          'Gave England a strong native commander while gifting Duke William a moral weapon to rally European knights.',
        question: 'What were the strengths and dangers of Harold Godwinson’s claim in 1066?',
        level_4:
          'Harold Godwinson held vast Wessex wealth, military victory in Wales, Witan election, and Edward’s deathbed nod, yet Archbishop Stigand crowned him and Norman writers accused him of breaking a 1064 holy oath.',
        image: '/images/aqa_norman_england/l01_bayeux_harold_coronation.jpg',
        image_alt: 'Bayeux Tapestry Scene 30 showing Harold Godwinson crowned King of England with Stigand beside him',
        caption:
          'Bayeux Tapestry Scenes 29–30: Harold Godwinson enthroned with orb and sceptre alongside Archbishop Stigand (Public Domain).',
        vss_photo: true,
        vss_stat: 'Crowned 6 Jan 1066 • Richest Earl',
        vss_html:
          '<strong>Harold Godwinson</strong> won Witan backing and swift coronation, yet faced exile brother Tostig and Norman charges over his 1064 oath.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Within hours of Edward’s burial, Earl <strong>Harold Godwinson</strong> of Wessex was crowned King Harold II on 6 January 1066. Harold controlled more land than the old king himself, had crushed Welsh raiders, and held full backing from the Witan. Many English lords trusted his proven leadership far more than foreign promises.',
          '<span class="para-ref">[3.2]</span> Yet Harold’s crown rested on shaky foundations. Normans spread outrage that Harold had sworn a sacred oath on saintly relics in 1064 to support Duke William’s claim. Worse still, Archbishop Stigand—frowned upon by Rome—stood beside the coronation, while Harold’s exiled brother <strong>Tostig</strong> hunted overseas allies to destroy him.',
        ],
      },
      {
        stage: 4,
        date: 'Spring–Sept 1066',
        title: 'Harald Hardrada: The Fierce Viking Claim',
        tag: '🛡️ NORTHERN THREAT',
        actor: 'King Harald Hardrada of Norway & Tostig Godwinson',
        trigger: 'Norway’s veteran warrior king claimed England through an old Scandinavian pact and Tostig’s betrayal.',
        desc: 'Harald Hardrada • Viking claim • Tostig • Northumbria • Fulford',
        connective:
          'Forced Harold to split England’s southern coastal watch and march north right as Normandy awaited fair winds.',
        question: 'Why did Harald Hardrada believe he had a right to invade England?',
        level_4:
          'Harald Hardrada claimed a 1042 succession pact between Magnus of Norway and Harthacnut entitled him to England, gaining vital coastal knowledge and allies when bitter exile Tostig Godwinson joined his fleet.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Three Rival Invasion Threats',
          title: 'Comparing Harold, Hardrada, and William’s Claims to the English Throne',
          default_index: 0,
          caption: 'Tap through the three adult rivals to compare their legal claims and military assets.',
          steps: [
            {
              tab_label: '1. Harold Godwinson',
              date: '6 Jan 1066',
              badge: 'Home Advantage',
              color: '#0369a1',
              title: 'Harold Godwinson (Earl of Wessex)',
              prose:
                'Harold relied on Edward’s deathbed designation, rapid Witan election, and huge English wealth. His weakness was lacking royal blood and facing accusations of breaking a sacred 1064 oath.',
              so_what: 'Controlled the treasury and fyrd, yet had to guard two opposite coasts.',
            },
            {
              tab_label: '2. Harald Hardrada',
              date: 'Sept 1066',
              badge: 'Viking Pact',
              color: '#b91c1c',
              title: 'Harald Hardrada (King of Norway)',
              prose:
                'Hardrada cited an old pact between Norse king Magnus and Danish king Harthacnut. Though he spoke no English, his huge axe-wielding army drew support from Harold’s vengeful brother Tostig.',
              so_what: 'Drew Harold’s elite troops away from Sussex at the worst possible moment.',
            },
            {
              tab_label: '3. William of Normandy',
              date: 'Sept–Oct 1066',
              badge: 'Papal Crusade',
              color: '#b45309',
              title: 'William, Duke of Normandy',
              prose:
                'William claimed Edward promised him the crown around 1051 and Harold confirmed it by oath in 1064. Securing Pope Alexander II’s blessed banner turned his conquest into a holy cause.',
              so_what: 'Attracted cavalry and mercenaries from across Normandy, Brittany, and Flanders.',
            },
          ],
        },
        vss_stat: '300 Longships • Allied with Tostig',
        vss_html:
          'Norwegian king <strong>Harald Hardrada</strong> revived old Danish-Norse claims and sailed up the Humber alongside Harold’s exiled brother Tostig.',
        svgConfig: {
          type: 'flow',
          kicker: 'HARDRADA’S 1066 NORTHERN PACT',
          steps: [
            { label: 'Old Viking Pact', sub1: 'Magnus & Harthacnut', sub2: '1042 succession deal' },
            { label: 'Tostig’s Betrayal', sub1: 'Ousted 1065 earl', sub2: 'Guided Norse fleet' },
            { label: 'Northern Strike', sub1: '300 Viking ships', sub2: 'Gate Fulford victory' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Far across the North Sea, King <strong>Harald Hardrada</strong> of Norway planned the boldest raid of his life. Hardrada was a towering, battle-scarred veteran who had served as royal bodyguard in Constantinople. His claim rested on a tangled 1042 agreement between his nephew Magnus and Harthacnut, England’s last Danish ruler.',
          '<span class="para-ref">[4.2]</span> Hardrada’s claim looked slim legally, yet it gained deadly teeth through family hatred. In 1065 Northumbrian thegns had driven out Earl Tostig for harsh taxes, and Harold had backed the rebels instead of his brother. Seeking revenge, Tostig joined Hardrada’s three hundred longships, drawing Harold’s elite troops away from England’s south coast.',
        ],
      },
      {
        stage: 5,
        date: 'Jan–Sept 1066',
        title: 'William of Normandy’s Claim & Papal Blessing',
        tag: '✝️ PAPAL BANNER',
        actor: 'Duke William of Normandy & Pope Alexander II',
        trigger: 'William framed conquest as holy justice, winning Pope Alexander II’s banner and hundreds of ships.',
        desc: 'William of Normandy • papal banner • 1051 promise • Halley’s Comet',
        connective:
          'Transformed a disputed family promise into an international expedition poised to cross the English Channel.',
        question: 'How did William of Normandy build support for his expedition?',
        level_4:
          'Duke William of Normandy cited Edward’s 1051 succession promise and Harold’s 1064 oath, then won Pope Alexander II’s sacred papal banner to recruit knights from Brittany and Flanders alongside a vast Dives fleet.',
        image: '/images/aqa_norman_england/l01_bayeux_halley_comet.jpg',
        image_alt: 'Bayeux Tapestry Scene 32 showing onlookers pointing fearfully at Halley’s Comet above King Harold’s court',
        caption:
          'Bayeux Tapestry Scene 32: Englishmen gaze up at Halley’s Comet (April 1066) as ghostly invasion ships appear beneath Harold’s throne (Public Domain).',
        vss_photo: true,
        vss_stat: '700+ Ships • Pope’s Consecrated Banner',
        vss_html:
          '<strong>William of Normandy</strong> used Edward’s 1051 promise, Harold’s oath, and Pope Alexander II’s banner to gather an international army.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Across the Channel, Duke <strong>William of Normandy</strong> reacted to Harold’s crowning with icy fury. Distantly related to Edward the Confessor through Queen Emma, William insisted Edward had promised him the English crown back in 1051. He argued Harold himself had sworn on hidden saintly bones in 1064 to honour that succession.',
          '<span class="para-ref">[5.2]</span> Clever diplomacy turned William’s grievance into a holy crusade. Promising to reform England’s corrupt Church and remove Stigand, William won <strong>Pope Alexander II’s</strong> consecrated banner. Knights from Normandy, Brittany, and Flanders flocked to build seven hundred transport ships, while Halley’s Comet blazed overhead like an omen of doom.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Silver Penny of King Edward the Confessor (c1065)',
        type: 'image',
        image: '/images/aqa_norman_england/l01_edward_silver_penny.jpg',
        image_alt: 'Silver penny struck for King Edward the Confessor showing the crowned royal bust facing left',
        caption:
          'Silver penny of Edward the Confessor minted before 1066, demonstrating England’s wealthy royal coinage system (CC BY-SA 4.0).',
        provenance: 'Eleventh-century English silver coin minted under royal authority.',
        question_badge: 'Material Culture',
        question: 'How does Source A help explain why four rivals fought hard to seize the English throne in 1066?',
        model_answer:
          'Source A shows England possessed a tightly controlled, wealthy silver currency regulated directly by the king, explaining why ambitious dukes and Norse kings coveted England’s rich tax revenues.',
        context:
          'English kings called in and re-minted coins every few years across dozens of royal boroughs, raising huge silver income.',
        discussion_prompt:
          'Why did England’s wealth make it harder for a boy king like Edgar Ætheling to survive in 1066?',
      },
      {
        letter: 'B',
        title: 'Bayeux Tapestry Scene 23: Harold’s Oath to William (1064)',
        type: 'image',
        image: '/images/aqa_norman_england/l01_bayeux_harold_oath.jpg',
        image_alt: 'Bayeux Tapestry Scene 23 showing Harold Godwinson touching two reliquaries while enthroned Duke William watches',
        caption:
          'Bayeux Tapestry Scene 23: Harold placing both hands on two sacred reliquaries before Duke William in Normandy (Public Domain).',
        provenance: '11th-century embroidered linen tapestry commissioned by Norman patron Bishop Odo of Bayeux.',
        question_badge: 'Norman Justification',
        question: 'What does Source B reveal about how Duke William justified invading England in 1066?',
        model_answer:
          'Source B presents Harold touching sacred Church relics before William, framing Harold as a perjured oath-breaker and justifying William’s invasion as lawful enforcement of a broken vow.',
        context:
          'Commissioned after 1066 under Bishop Odo, the tapestry reflects the Norman story of events rather than Harold’s view.',
        discussion_prompt:
          'Why did religious oaths over saintly relics carry such serious political weight across eleventh-century Europe?',
      },
      {
        letter: 'C',
        title: 'Old English Manuscript of the Anglo-Saxon Chronicle',
        type: 'image',
        image: '/images/aqa_norman_england/l01_anglo_saxon_chronicle.jpg',
        image_alt: 'Manuscript folio written in Old English vernacular script from the Anglo-Saxon Chronicle',
        caption:
          'Surviving parchment page of the Anglo-Saxon Chronicle, recording English perspectives on kingship, comets, and conquest in Old English (Public Domain).',
        provenance: 'Contemporary Old English annals compiled in English monastic houses across the eleventh century.',
        question_badge: 'English Perspective',
        question: 'How does Source C remind historians of a major viewpoint missing from Norman accounts?',
        model_answer:
          'Source C preserves native English voices written in Old English rather than Latin, showing how English monks viewed Harold’s election as lawful and feared strange signs like 1066’s comet.',
        context:
          'Different versions of the Chronicle at Worcester, Peterborough, and Abingdon show regional English loyalties.',
        discussion_prompt:
          'How do historians balance native Old English chronicles against triumphant post-1066 Norman histories?',
      },
      {
        letter: 'D',
        title: 'An Anglo-Saxon Noblewoman Remembers the Witan’s Choice (1066)',
        type: 'text',
        quote:
          'We loved young Edgar for his grandfather Ironside’s name, yet how could a lad of fourteen shield our southern shires when Tostig plotted across the sea? Only Earl Harold held the wealth and mail-coats to hold England whole.',
        provenance:
          'Adapted from historical reconstructions of English noble opinion in January 1066 (representing Wessex and Queen Edith’s circle).',
        question_badge: 'Human Agency',
        question: 'Why did many English families accept Harold over Edgar Ætheling according to Source D?',
        model_answer:
          'Source D explains that practical survival outweighed bloodline in January 1066, since a fourteen-year-old lacked the wealth and military strength needed to deter impending foreign invasions.',
        context:
          'English women such as Queen Edith and Harold’s mother Gytha held vast lands and helped shape Wessex political alliances.',
        discussion_prompt:
          'Would Edgar Ætheling have stood any chance if Tostig and William had delayed invading by five years?',
      },
      {
        letter: 'E',
        title: 'William of Poitiers Summarises Normandy’s Case (c1071)',
        type: 'text',
        quote:
          'King Edward long ago sent word by Archbishop Robert appointing Duke William his true heir, and Harold confirmed the gift with his own hands in Normandy; no rightful crown belongs to an oath-breaker.',
        provenance:
          'Adapted from Gesta Guillelmi by William of Poitiers, Duke William’s former chaplain writing c1071–77.',
        question_badge: 'Cross-Referencing',
        question: 'How does Source E support the narrative depicted visually in Source B?',
        model_answer:
          'Source E backs Source B by repeating the official Norman legal claim that Edward named William heir and Harold personally swore to uphold it in 1064, branding Harold’s crowning illegal.',
        context:
          'William of Poitiers fought as a knight before becoming Duke William’s chaplain and trusted biographer.',
        discussion_prompt:
          'What critical facts about Edward’s deathbed and the English Witan does William of Poitiers deliberately leave out?',
      },
    ],
    vocab: [
      { term: 'Succession crisis', definition: 'A dangerous political vacuum when a ruler dies without a clear or undisputed heir.' },
      { term: 'Edward the Confessor', definition: 'Pious Anglo-Saxon king (1042–1066) whose childless death in January 1066 triggered the conquest.' },
      { term: 'Witan', definition: 'The great royal council of English earls and bishops that advised the king and helped elect successors.' },
      { term: 'Harold Godwinson', definition: 'Wealthy Earl of Wessex crowned King Harold II on 6 January 1066 with Witan support.' },
      { term: 'Edgar Ætheling', definition: 'Fourteen-year-old great-nephew of Edward the Confessor with the strongest royal bloodline.' },
      { term: 'Harald Hardrada', definition: 'Veteran King of Norway who invaded northern England in September 1066 allied with Tostig.' },
      { term: 'William of Normandy', definition: 'Ambitious Norman duke claiming Edward’s 1051 promise and Harold’s 1064 sacred oath.' },
      { term: 'Papal banner', definition: 'Blessed flag granted by Pope Alexander II endorsing William’s 1066 invasion as a holy cause.' },
    ],
    vocab_cloze_text:
      'When childless [Edward the Confessor] died, a four-way [Succession crisis] split England. The [Witan] passed over teenage blood heir [Edgar Ætheling] to crown wealthy Earl [Harold Godwinson]. Immediately, Norwegian king [Harald Hardrada] sailed north with Tostig while Duke [William of Normandy] raised a fleet beneath a blessed [Papal banner].',
    do_now: {
      is_baseline: true,
      items: [
        { stage: 1, question: 'What name describes the Germanic tribes who settled Britain after Roman rule ended?', answer: 'Anglo-Saxons', explanation: 'Angles, Saxons, and Jutes settled England from the fifth century onward.' },
        { stage: 1, question: 'Which northern European region did Viking raiders originally sail from?', answer: 'Scandinavia', explanation: 'Vikings raided and settled from Norway, Denmark, and Sweden.' },
        { stage: 2, question: 'Which wealthy French-speaking duchy lay directly across the English Channel south of Sussex?', answer: 'Normandy', explanation: 'Normandy had been settled by Norsemen and ruled by powerful French-speaking dukes.' },
        { stage: 2, question: 'Which powerful Danish king ruled England peacefully from 1016 to 1035?', answer: 'King Cnut', explanation: 'Cnut united England, Denmark, and Norway before his sons’ deaths.' },
        { stage: 3, question: 'What title belonged to the powerful regional noblemen who governed English shires before 1066?', answer: 'Earls', explanation: 'Great earls governed vast provinces such as Wessex, Mercia, and Northumbria.' },
        { stage: 3, question: 'What was the name of the everyday Old English local farmers and landholders below earls?', answer: 'Thegns and ceorls', explanation: 'Thegns formed local warrior gentry above free peasant ceorls.' },
        { stage: 4, question: 'Which great London church was rebuilt by King Edward shortly before his death?', answer: 'Westminster Abbey', explanation: 'Edward consecrated his Romanesque Westminster Abbey in late December 1065.' },
        { stage: 4, question: 'Who led the Roman Catholic Church from Rome and held huge spiritual influence over kings?', answer: 'The Pope', explanation: 'Papal approval could turn political wars into morally justified causes.' },
        { stage: 5, question: 'What heavy English land tax had earlier been raised to pay off or resist Viking raiders?', answer: 'Danegeld', explanation: 'England’s silver tax system made the kingdom exceptionally wealthy by 1066.' },
        { stage: 5, question: 'What name describes the part-time English militia called up from shires to fight in emergencies?', answer: 'The fyrd', explanation: 'Every five hides of land owed one armed soldier to the royal fyrd.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'On what exact date did King Edward the Confessor die without leaving children?', options: ['5 January 1066', '14 October 1066', '25 December 1066', '25 September 1066'], a: '5 January 1066', explanation: 'Edward died on 5 January 1066 beside newly consecrated Westminster Abbey.' },
      { stage: 1, q: 'Why did England’s wealth tempt foreign rivals when Edward died childless?', options: ['England was rich, well taxed, and tightly governed', 'England had zero towns or silver coins', 'Normandy owed taxes to Wessex', 'Scotland already owned Westminster'], a: 'England was rich, well taxed, and tightly governed', explanation: 'Strong coinage and royal tax machinery made the English crown immensely valuable.' },
      { stage: 1, q: 'Where had Edward spent long exile years before becoming king in 1042?', options: ['Normandy', 'Norway', 'Hungary', 'Spain'], a: 'Normandy', explanation: 'Edward’s Norman upbringing tied him closely to Norman barons and churchmen.' },
      { stage: 1, q: 'What ambiguous deathbed gesture by Edward helped spark the 1066 succession crisis?', options: ['He commended the kingdom and Queen Edith into Harold’s care', 'He crowned Edgar inside York Minster', 'He burned all royal writs', 'He ceded Sussex to Denmark'], a: 'He commended the kingdom and Queen Edith into Harold’s care', explanation: 'Competing promises across the Channel collided with Edward’s deathbed commendation.' },
      { stage: 2, q: 'Why did Edgar Ætheling possess the strongest hereditary royal bloodline in 1066?', options: ['He was grandson of Edmund Ironside and Edward’s great-nephew', 'He was William of Normandy’s eldest son', 'He was brother to King Harald Hardrada', 'He was chosen by Pope Alexander II'], a: 'He was grandson of Edmund Ironside and Edward’s great-nephew', explanation: 'Edgar belonged directly to the ancient royal House of Wessex.' },
      { stage: 2, q: 'Where had young Edgar Ætheling grown up far from English politics?', options: ['Hungary', 'Normandy', 'Norway', 'Ireland'], a: 'Hungary', explanation: 'Exiled as a child, Edgar returned to England without estates or loyal warriors.' },
      { stage: 2, q: 'Roughly how old was Edgar Ætheling when Edward died in January 1066?', options: ['Around fourteen', 'Forty-five', 'Twenty-eight', 'Seventy'], a: 'Around fourteen', explanation: 'As a boy of around fourteen, Edgar could not command armies against invasion.' },
      { stage: 2, q: 'What was the Witan in Anglo-Saxon government?', options: ['The great royal council of nobles and bishops', 'A Norman wooden fortress', 'A Viking fleet tax', 'A monastic Latin rulebook'], a: 'The great royal council of nobles and bishops', explanation: 'The Witan chose an experienced adult warrior over an untested boy.' },
      { stage: 3, q: 'On what date was Earl Harold Godwinson crowned King Harold II?', options: ['6 January 1066', '28 September 1066', '14 October 1066', '25 December 1066'], a: '6 January 1066', explanation: 'Harold moved rapidly to be crowned the very day after Edward’s death.' },
      { stage: 3, q: 'Which vital English advantages supported Harold Godwinson’s claim?', options: ['More land than Edward, crushed Welsh raiders, and Witan backing', 'A papal banner from Rome', 'Three hundred Norse longships', 'Direct descent from Edmund Ironside'], a: 'More land than Edward, crushed Welsh raiders, and Witan backing', explanation: 'Harold was England’s richest earl and most proven commander.' },
      { stage: 3, q: 'Why did Normans accuse Harold Godwinson of perjury in 1066?', options: ['They claimed he swore a 1064 oath on relics to back William', 'He stole coins from Caen', 'He closed Westminster Abbey', 'He refused to fight Harald Hardrada'], a: 'They claimed he swore a 1064 oath on relics to back William', explanation: 'Norman accounts argued Harold broke a sacred vow made in Normandy in 1064.' },
      { stage: 3, q: 'Which exiled family member actively sought overseas allies to overthrow Harold?', options: ['His brother Tostig', 'His sister Queen Edith', 'Edgar Ætheling', 'Bishop Wulfstan'], a: 'His brother Tostig', explanation: 'Ousted from Northumbria in 1065, Tostig teamed up with Harald Hardrada.' },
      { stage: 4, q: 'Upon what earlier pact did Harald Hardrada base his claim to England?', options: ['A 1042 agreement between Magnus and Danish king Harthacnut', 'A marriage to Queen Edith', 'A written papal bull from 1065', 'The 1072 Accord of Winchester'], a: 'A 1042 agreement between Magnus and Danish king Harthacnut', explanation: 'Hardrada argued Norway inherited Harthacnut’s rights when Magnus died.' },
      { stage: 4, q: 'Why had Northumbrian thegns driven out Earl Tostig in 1065?', options: ['Harsh taxes', 'He converted to Cluniac monasticism', 'He built stone castles in Sussex', 'He banned Latin in churches'], a: 'Harsh taxes', explanation: 'Harold supported the northern rebels’ choice of Morcar, turning Tostig against him.' },
      { stage: 4, q: 'How many Viking longships roughly did Hardrada and Tostig bring toward northern England?', options: ['Three hundred', 'Twenty', 'Seven hundred', 'Fifty'], a: 'Three hundred', explanation: 'A massive fleet sailed up the Humber and Ouse towards York.' },
      { stage: 4, q: 'How did Hardrada’s northern invasion help Duke William across the Channel?', options: ['Drawing Harold’s elite troops away from the south coast', 'It burned William’s ships at St-Valery', 'It crowned Edgar Ætheling in York', 'It flooded Pevensey harbour'], a: 'Drawing Harold’s elite troops away from the south coast', explanation: 'Harold had to march north to meet Hardrada, leaving Sussex unguarded.' },
      { stage: 5, q: 'When did Duke William claim King Edward had first promised him the English crown?', options: ['1051', '1065', '1042', '1075'], a: '1051', explanation: 'William argued Edward had named him heir around 1051 during Godwin’s exile.' },
      { stage: 5, q: 'How did William win Pope Alexander II’s consecrated papal banner?', options: ['By promising to reform the English Church and remove Stigand', 'By paying a million gold coins', 'By surrendering Normandy to Rome', 'By building Battle Abbey first'], a: 'By promising to reform the English Church and remove Stigand', explanation: 'Papal blessing turned William’s invasion into a morally endorsed crusade.' },
      { stage: 5, q: 'Roughly how many transport ships did William gather to carry knights and horses?', options: ['Seven hundred', 'Forty', 'Three thousand', 'One hundred'], a: 'Seven hundred', explanation: 'Knights from Normandy, Brittany, and Flanders built a huge invasion fleet.' },
      { stage: 5, q: 'Which famous sky event in April 1066 was seen by English onlookers as an omen of doom?', options: ['Halley’s Comet', 'A solar eclipse at York', 'Northern lights over Dover', 'A lunar shadow at Ely'], a: 'Halley’s Comet', explanation: 'Bayeux Tapestry Scene 32 depicts people staring fearfully at Halley’s Comet.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about the strengths of Harold Godwinson’s claim to the English throne in 1066? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern political study of eleventh-century England (2021)',
          text: 'Harold Godwinson’s claim to the English throne in 1066 was entirely weak and illegal. Because he possessed no royal Wessex blood, he seized the crown purely through force and a dubious deathbed rumour, leaving English nobles deeply reluctant to accept him.',
        },
        tier_l1:
          'Interpretation A says Harold had no royal blood so his claim was illegal. Actually Harold was rich and the Witan chose him to fight William and Hardrada.',
        tier_l2:
          'Interpretation A is partly convincing because Harold lacked Wessex royal blood unlike fourteen-year-old Edgar Ætheling, and Normans accused him of breaking a 1064 sacred oath. However, it exaggerates his weakness because the Witan genuinely elected him, Edward gave him a deathbed nod, and his wealth and military record made him England’s natural defender.',
        tier_l4:
          '<p>Interpretation A is convincing in recognising two genuine flaws that weakened King Harold II’s position in January 1066. First, unlike young Edgar Ætheling—the great-nephew of Edward the Confessor and grandson of Edmund Ironside—Harold held no hereditary Anglo-Saxon royal bloodline. Second, Harold’s hasty coronation on 6 January, with controversial Archbishop Stigand officiating beside Westminster Abbey, exposed him to fierce Norman propaganda. Duke William insisted Edward had promised him the crown in 1051 and used Harold’s alleged 1064 oath over saintly relics to win Pope Alexander II’s consecrated papal banner.</p><p>However, Interpretation A’s conclusion that Harold seized power illegally without English noble backing is largely unconvincing. In Anglo-Saxon custom, the Witan held legitimate authority to elect an adult defender rather than follow strict primogeniture. Facing immediate invasion threats from Harald Hardrada and Duke William, England’s council rejected fourteen-year-old Edgar—raised in Hungary without estates or soldiers—specifically because Harold controlled more land in Wessex than the crown itself and had proved his generalship in Wales.</p><p>Moreover, eyewitnesses beside Edward’s deathbed confirmed the dying king commended England and Queen Edith to Harold’s protection—a traditional deathbed bequest carrying genuine legal force. Thus, while lacking royal blood left Harold vulnerable to papal and Norman attack, Interpretation A understates the strong legal, military, and Witan support behind his 1066 accession.</p>',
      },
      q2: {
        question: 'Explain what was important about support from the Papacy for William of Normandy in 1066. [8 marks]',
        tier_l1:
          'Pope Alexander II gave William a special flag called the papal banner. This was important because knights came to help him fight Harold.',
        tier_l2:
          'Support from the Papacy was important because Pope Alexander II granted William a sacred papal banner, turning an ambitious land grab into a holy crusade. This helped William recruit mercenaries and cavalry from Brittany and Flanders while damaging Harold’s moral standing because Archbishop Stigand was out of favour with Rome.',
        tier_l4:
          '<p>Support from the Papacy—through Pope Alexander II’s endorsement—was hugely important first because it gave Duke William unmatched moral legitimacy across Christian Europe. In eleventh-century politics, invading a Christian kingdom appeared reckless and sinful unless sanctioned by Rome. By promising to reform the English Church and remove Archbishop Stigand—who held office uncanonically—William persuaded Alexander II to grant a consecrated papal banner and ring. This transformed a disputed inheritance quarrel over Edward’s 1051 promise and Harold’s 1064 oath into a holy crusade against an alleged oath-breaker.</p><p>Equally important, papal backing proved decisive in solving William’s practical recruitment crisis. Normandy alone lacked enough knights, horses, and ships to conquer a wealthy kingdom of two million people. Armed with Rome’s blessing and promises of English estates, William swiftly attracted ambitious warriors and mercenaries from Brittany, Flanders, and northern France, helping assemble over seven hundred vessels at Dives and St-Valery.</p><p>Finally, papal hostility weakened King Harold II inside England and abroad, encouraging European rulers to stay neutral while reinforcing morale among Norman troops at Hastings when Halley’s Comet appeared overhead. Therefore, papal backing supplied the religious justification and international manpower essential to launching the 1066 conquest.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which the death of Edward the Confessor led to a succession crisis in 1066. [8 marks]',
        tier_l1:
          'Edward the Confessor died in January 1066 with no children. Harold became king the next day, which made William of Normandy and Harald Hardrada very angry so they both built invasion fleets.',
        tier_l2:
          'Edward the Confessor’s childless death in January 1066 immediately divided England because young Edgar Ætheling was passed over by the Witan in favour of Earl Harold Godwinson. Harold’s rapid coronation enraged Duke William, who cited his 1051 promise and 1064 oath to gain papal backing, while Harold’s exiled brother Tostig recruited Harald Hardrada to launch a second invasion.',
        tier_l4:
          '<p>The death of King Edward the Confessor on 5 January 1066 plunged England into crisis because he left no direct royal children to inherit a wealthy, tightly taxed kingdom. Although fourteen-year-old Edgar Ætheling carried the closest royal Wessex bloodline, his Hungarian upbringing left him without estates or military followers. Fearing foreign attack, the Witan passed over Edgar and relied on Edward’s ambiguous deathbed commendation to crown Earl Harold Godwinson of Wessex on 6 January.</p><p>Harold’s rapid coronation immediately escalated rival overseas ambitions into armed conflict. Across the Channel, Duke William of Normandy denounced Harold as an oath-breaker who had sworn on saintly relics in 1064 to honour Edward’s earlier 1051 succession promise. Using Stigand’s presence at Harold’s crowning, William won Pope Alexander II’s consecrated banner and assembled seven hundred ships from Normandy, Brittany, and Flanders.</p><p>Simultaneously, domestic family rivalry opened a deadly second front in the north. Harold’s bitter exiled brother Tostig—ousted from Northumbria in 1065—allied with Norwegian warrior king Harald Hardrada, who claimed England via an old 1042 Scandinavian pact. Thus, Edward’s childless death transformed competing claims and personal vendettas into two simultaneous foreign invasions by September 1066.</p>',
      },
    },
    four_corners: {
      prompt: 'Which 1066 claimant posed the GREATEST threat to English stability in early 1066?',
      corners: [
        { label: 'William of Normandy', summary: 'Backed by a papal banner, heavy cavalry, and 700 ships across the Channel.' },
        { label: 'Harald Hardrada', summary: 'Veteran Viking commander arriving with 300 longships and insider Tostig.' },
        { label: 'Harold Godwinson', summary: 'Rushed coronation and broken 1064 oath alienated Rome and split loyalties.' },
        { label: 'Edgar Ætheling’s Weakness', summary: 'Lack of an adult Wessex heir left England exposed to foreign claimants.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 2 (KT 1.2): Military Aspects — Stamford Bridge, Hastings & Tactics
  // ==========================================================================
  {
    id: 'lesson_1_2',
    num: '02',
    ktNum: 1,
    prefix: 'KT 1.2',
    thematic_strand: 'Conquest, Claimants & Control',
    title: 'KT 1.2: Military Aspects — Stamford Bridge, Hastings & Tactics (1066)',
    enquiry: 'Why did Harold II win at Stamford Bridge yet fall three weeks later at Hastings?',
    datesBadge: 'Sept–Oct 1066',
    topicLabel: 'Part 1 (KT1): The Normans: conquest and control',
    specification_anchor:
      '1.2 Military aspects: Battle of Stamford Bridge and Battle of Hastings (1066); Anglo-Saxon and Norman tactics and military innovations, including cavalry, archers, housecarls, and castles.',
    learning_objective:
      'Compare Anglo-Saxon and Norman tactics and military innovations across the Battles of Stamford Bridge and Hastings, including cavalry, archers, housecarls, and castles.',
    banner_image: '/images/aqa_norman_england/l02_bayeux_norman_fleet.jpg',
    banner_caption:
      'Bayeux Tapestry Scene 38: Duke William’s horse-carrying invasion fleet sailing across the English Channel toward Sussex in late September 1066 (Public Domain).',
    bridges: ['Stamford Surprise', 'Pevensey Castles', 'Senlac Shieldwall', 'Cavalry & Archers', 'Feigned Retreats'],
    stages: [
      {
        stage: 1,
        date: '25 Sept 1066',
        title: 'The Battle of Stamford Bridge',
        tag: '🌉 NORTHERN BLITZ',
        actor: 'King Harold II, Harald Hardrada & Tostig',
        trigger: 'Harold marched 190 miles in four days to smash Hardrada’s unarmoured Vikings beside York.',
        desc: 'Battle of Stamford Bridge • housecarls • 190-mile march • Hardrada • Tostig',
        connective:
          'Destroyed the Viking threat permanently yet exhausted Harold’s elite housecarls days before William landed south.',
        question: 'How did Harold win Stamford Bridge, and what price did his army pay?',
        level_4:
          'Harold marched 190 miles in four days to surprise Harald Hardrada and Tostig at Stamford Bridge on 25 September 1066, crushing the Viking force—yet losing vital housecarls and exhausting survivors before William’s landing.',
        image: '/images/aqa_norman_england/l02_stamford_bridge_derwent.jpg',
        image_alt: 'The River Derwent crossing at Stamford Bridge in East Yorkshire where English and Norse armies clashed',
        caption:
          'River Derwent at Stamford Bridge near York, where Harold’s surprise northern assault broke Harald Hardrada’s army on 25 September 1066 (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: '25 Sept 1066 • 300 Ships -> 24 Left',
        vss_html:
          'In the <strong>Battle of Stamford Bridge</strong>, Harold’s swift <strong>housecarls</strong> crushed Hardrada and Tostig—yet paid a heavy toll in blood and fatigue.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> All summer Harold guarded Sussex until supplies ran short and the southern fyrd went home on 8 September. Days later, Hardrada and Tostig sailed up the Ouse and defeated northern earls Edwin and Morcar at Gate Fulford. Racing 190 miles north in four days, Harold caught the Vikings sunning themselves without chainmail at the <strong>Battle of Stamford Bridge</strong> on 25 September.',
          '<span class="para-ref">[1.2]</span> Brutal hand-to-hand fighting raged across the narrow wooden River Derwent crossing. Harold’s disciplined <strong>housecarls</strong> hewed through Norse ranks with two-handed axes, killing both Hardrada and Tostig. Only twenty-four of three hundred Viking ships limped home—yet Harold lost irreplaceable elite warriors days before wind carried William across the Channel.',
        ],
      },
      {
        stage: 2,
        date: '28 Sept – 13 Oct 1066',
        title: 'Pevensey Landing & Norman Castles',
        tag: '🏰 CASTLE INNOVATION',
        actor: 'Duke William & Norman Builders',
        trigger: 'Landing unopposed in Sussex, Normans erected prefabricated castles at Pevensey and Hastings.',
        desc: 'castles • military innovations • Pevensey • Hastings • Senlac Ridge',
        connective:
          'Anchored William’s coastal bridgehead using portable timber castles, forcing Harold into a hurried southern march.',
        question: 'Why were castles one of William’s key military innovations upon landing?',
        level_4:
          'Prefitted timber motte-and-bailey castles erected rapidly at Pevensey and Hastings gave William’s army secure coastal bases to guard ships and supplies, forcing exhausted Harold to attack quickly.',
        image: '/images/aqa_norman_england/l02_pevensey_castle.jpg',
        image_alt: 'Stone walls and medieval keep inside the Roman Saxon Shore fort at Pevensey, Sussex',
        caption:
          'Pevensey Castle in East Sussex, built inside Roman coastal fortifications where Duke William’s invasion fleet landed on 28 September 1066 (CC BY-SA 3.0).',
        vss_photo: true,
        vss_stat: '28 Sept Landing • Prefabricated Timber Fort',
        vss_html:
          'Normans brought timber <strong>castles</strong> as key <strong>military innovations</strong>, fortifying Pevensey and Hastings to provoke Harold south.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> Three days after Stamford Bridge, shifting southerly winds carried William’s fleet safely into Pevensey Bay on 28 September 1066. Finding the Sussex shore empty, Normans immediately showcased one of their sharpest <strong>military innovations</strong>: building pre-cut timber <strong>castles</strong> inside Pevensey’s Roman walls and soon atop a steep mound at Hastings.',
          '<span class="para-ref">[2.2]</span> Anglo-Saxon England knew walled towns (burhs), not private rapid-build motte-and-bailey strongholds. By burning Sussex villages around Harold’s own family estates, William goaded the king into marching straight back through London without waiting for fresh northern levies. By evening on 13 October, Harold’s weary men seized the high crest of Senlac Ridge.',
        ],
      },
      {
        stage: 3,
        date: '14 Oct Morning',
        title: 'Anglo-Saxon Shieldwall vs Norman Assault',
        tag: '🛡️ SENLAC SHIELDWALL',
        actor: 'Harold’s Housecarls & Fyrd Infantry',
        trigger: 'Shoulder-to-shoulder on Senlac Ridge, Harold’s unbroken shieldwall halted Norman attacks for hours.',
        desc: 'Battle of Hastings • Anglo-Saxon and Norman tactics • housecarls • shieldwall • 1066',
        connective:
          'Proved that disciplined infantry atop steep terrain could neutralise heavy horsemen in head-on combat.',
        question: 'Why did Anglo-Saxon tactics hold the Normans at bay for so long at Hastings?',
        level_4:
          'In the morning of the Battle of Hastings, Anglo-Saxon tactics relied on elite housecarls interlocking shields atop steep Senlac Ridge flanked by marshes, repelling uphill Norman infantry and Breton cavalry.',
        image: '/images/aqa_norman_england/l02_bayeux_infantry_cavalry.jpg',
        image_alt: 'Bayeux Tapestry Scene 52 showing Norman armoured knights charging on horseback against shields and spears',
        caption:
          'Bayeux Tapestry Scene 52: Heavily armoured Norman cavalry charging the dense Anglo-Saxon shieldwall along Senlac Ridge (Public Domain).',
        vss_photo: true,
        vss_stat: '200-Foot Ridge • ~6 Hours Unbroken',
        vss_html:
          'At the <strong>Battle of Hastings</strong> (<strong>1066</strong>), <strong>Anglo-Saxon and Norman tactics</strong> clashed as <strong>housecarls</strong> held Senlac’s ridge crest.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Dawn on 14 October 1066 opened the decisive <strong>Battle of Hastings</strong>. Roughly seven thousand soldiers faced each other across two hills. Atop steep Senlac Ridge, <strong>Anglo-Saxon and Norman tactics</strong> looked starkly opposite. Harold packed his army on foot into a dense overlapping <strong>shieldwall</strong>, backed by Anderida forest and muddy valleys.',
          '<span class="para-ref">[3.2]</span> Full-time chainmailed <strong>housecarls</strong> stood in the front rank swinging long Danish battle-axes that split horse and rider alike, stiffening part-time fyrd spearmen behind them. All morning, waves of Norman foot soldiers and charging Breton horsemen struggled up the slick slope, bounced off locked timber shields, and tumbled back down in blood.',
        ],
      },
      {
        stage: 4,
        date: '14 Oct Afternoon',
        title: 'Cavalry, Archers & Feigned Retreats',
        tag: '🐎 COMBINED ARMS',
        actor: 'Norman Cavalry, Archers & Duke William',
        trigger: 'Combining warhorses, high-angle archers, and feigned retreats slowly pulled Harold’s wall apart.',
        desc: 'cavalry • archers • feigned retreats • military innovations • combined arms',
        connective:
          'Turned Norman retreat panic into a deliberate trap that lured undisciplined defenders downhill.',
        question: 'How did Norman cavalry, archers, and feigned retreats break the shieldwall?',
        level_4:
          'Norman military innovations combined disciplined mounted cavalry—trained for shock charges and feigned retreats—with massed archers firing high-angle volleys over shields once fyrd ranks chased downhill.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Interactive Battlefield Anatomy',
          title: 'How Norman Combined Arms Broke the Anglo-Saxon Shieldwall',
          default_index: 0,
          caption: 'Tap the three tactical stages of 14 October 1066 to see why the ridge finally fell.',
          steps: [
            {
              tab_label: '1. Mounted Cavalry',
              date: 'Trained Warhorses',
              badge: 'Shock & Speed',
              color: '#b91c1c',
              title: 'Heavily Armoured Norman Cavalry',
              prose:
                'Trained to fight together in tight squadrons from high stirrups, Norman knights carried lances, swords, and kite shields. English warriors rode horses to battle but always dismounted to fight on foot.',
              so_what: 'Once open gaps appeared, horsemen circled and cut isolated foot soldiers down.',
            },
            {
              tab_label: '2. Massed Archers',
              date: 'High-Angle Rain',
              badge: 'Missile Attrition',
              color: '#b45309',
              title: 'Archers & Crossbowmen',
              prose:
                'Harold brought almost no archers back from Stamford Bridge. William fielded hundreds of bowmen and crossbowmen who switched late in the day to steep overhead volleys raining onto raised faces.',
              so_what: 'Forcing men to lift shields overhead broke eye contact and disrupted cohesion.',
            },
            {
              tab_label: '3. Feigned Retreats',
              date: 'Afternoon Trap',
              badge: 'Tactical Turning Point',
              color: '#0369a1',
              title: 'Deliberate Feigned Retreats',
              prose:
                'After real Breton panic early on showed English fyrdmen breaking ranks to chase downhill, William ordered knights to pretend twice to flee—wheeling sharply to slaughter scattered pursuers.',
              so_what: 'Thinned the shieldwall along the ridge crest until knights rode clean through.',
            },
          ],
        },
        vss_stat: 'Combined Arms • Feigned Retreat Trap',
        vss_html:
          'William united mounted <strong>cavalry</strong>, massed <strong>archers</strong>, and clever <strong>feigned retreats</strong> to pull weary defenders off Senlac Ridge.',
        svgConfig: {
          type: 'flow',
          kicker: 'NORMAN COMBINED-ARMS TACTICS',
          steps: [
            { label: 'Helmet Rally', sub1: 'William halts panic', sub2: 'Cuts off pursuers' },
            { label: 'Feigned Retreats', sub1: 'Knights pretend flight', sub2: 'Fyrdmen break wall' },
            { label: 'High Archery', sub1: 'Overhead arrow rain', sub2: 'Cavalry breaches crest' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Around midday, Breton horsemen on the left broke downhill in genuine panic as rumours spread that William was slain. Untrained English soldiers surged recklessly down after them. Seeing the danger, Duke William pushed back his steel nasal helmet, shouted that he lived, and cut down the isolated pursuers—discovering a lethal trick.',
          '<span class="para-ref">[4.2]</span> Throughout the afternoon, William blended <strong>Military aspects</strong> cleanly. Well-drilled Norman <strong>cavalry</strong> launched deliberate <strong>feigned retreats</strong>—pretending to flee until eager fyrd troops broke line, then wheeling back to hack them down. Meanwhile, massed Norman <strong>archers</strong> tilted bows skyward so arrows plunged onto weary defenders’ heads.',
        ],
      },
      {
        stage: 5,
        date: '14 Oct Late Afternoon',
        title: 'Death of Harold & Decisive Norman Victory',
        tag: '⚔️ FALL OF THE KING',
        actor: 'King Harold II, Duke William & Surviving Earls',
        trigger: 'With Harold and his brothers slain beneath the fighting dragon banner, England lost its leadership.',
        desc: 'death of Harold • Battle of Hastings • Battle Abbey • decisive victory',
        connective:
          'Shattered the Anglo-Saxon royal house in a single evening, leaving survivors unable to rally another national army.',
        question: 'Why did King Harold’s death on Senlac Ridge break English resistance?',
        level_4:
          'When King Harold II and his brothers Gyrth and Leofwine fell late on 14 October, England lost both its royal leadership and elite housecarls in one afternoon, clearing William’s path toward Berkhamsted and coronation.',
        image: '/images/aqa_norman_england/l02_bayeux_william_unmasks.jpg',
        image_alt: 'Bayeux Tapestry Scene 55 showing Duke William raising his helmet with Bishop Odo rallying Norman cavalry',
        caption:
          'Bayeux Tapestry Scene 55: Duke William lifting his nasal helmet to prove he is alive while Bishop Odo rallies knights on horseback (Public Domain).',
        vss_photo: true,
        vss_stat: '14 Oct Dusk • King & Brothers Slain',
        vss_html:
          'Harold’s death late on 14 October left England leaderless, turning the <strong>Battle of Hastings</strong> into a decisive turning point.',
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By late afternoon, the exhausted shieldwall was too thin to plug every gap. Four Norman knights fought their way through to Harold’s golden dragon banner, killing the king alongside his brothers Gyrth and Leofwine. Whether struck down by an arrow near his eye or hacked by cavalry swords, Harold’s fall broke English resistance.',
          '<span class="para-ref">[5.2]</span> As dusk settled over Senlac Ridge, part-time fyrdmen fled into Anderida forest while loyal housecarls died where they stood. Losing England’s crowned king and most experienced warriors in one battle left Earls Edwin and Morcar hesitant. Weeks later, Duke William encircled London, accepted surrender at Berkhamsted, and claimed the crown on Christmas Day.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Ninth-Century Gokstad Oak Longship (Viking Naval Design)',
        type: 'image',
        image: '/images/aqa_norman_england/l02_gokstad_longship.jpg',
        image_alt: 'Preserved clinker-built Viking oak longship on display showing shallow keel and sweeping prow',
        caption:
          'Preserved clinker-built Gokstad Viking oak longship, showing the shallow-draught hull design that carried Harald Hardrada’s fleet deep up Yorkshire rivers in 1066 (CC BY-SA 3.0).',
        provenance: '9th-century Norwegian clinker-built oak longship excavated at Gokstad.',
        question_badge: 'Naval Mobility',
        question: 'How does Source A help explain why Harald Hardrada struck so deeply inland before Stamford Bridge?',
        model_answer:
          'Source A reveals the sleek, shallow-draught hull of Scandinavian longships, which enabled Hardrada’s three hundred vessels to row swiftly up the Humber and Ouse rivers straight toward York.',
        context:
          'Unlike deep-bellied Norman horse transports, Norse longships could beach anywhere along shallow riverbanks without harbours.',
        discussion_prompt:
          'Why did Hardrada leave a third of his warriors guarding those longships at Riccall on 25 September?',
      },
      {
        letter: 'B',
        title: 'Bayeux Tapestry Scene 51: Norman Archers & Cavalry Advance',
        type: 'image',
        image: '/images/aqa_norman_england/l02_bayeux_cavalry_charge.jpg',
        image_alt: 'Bayeux Tapestry panel showing archers in the lower margin and armed Norman horsemen riding with lances',
        caption:
          'Bayeux Tapestry Scene 51: Mounted knights carrying couched lances and kite shields supported by bowmen along the lower border (Public Domain).',
        provenance: '11th-century embroidered linen tapestry commissioned under Bishop Odo of Bayeux.',
        question_badge: 'Military Innovation',
        question: 'What tactical advantages shown in Source B did Norman forces hold over Harold’s infantry?',
        model_answer:
          'Source B highlights the coordinated power of Norman mounted cavalry armed with lances and shields working alongside foot archers, contrasting with English armies that fought strictly on foot.',
        context:
          'Norman transport ships were specially adapted with stalls and ramps to ferry hundreds of trained warhorses across the Channel.',
        discussion_prompt:
          'Why did cavalry struggle uphill at Hastings in the morning yet become deadly in the afternoon?',
      },
      {
        letter: 'C',
        title: 'Bayeux Tapestry Scene 57: Death of King Harold II',
        type: 'image',
        image: '/images/aqa_norman_england/l02_bayeux_harold_death.jpg',
        image_alt: 'Bayeux Tapestry Scene 57 showing fallen Anglo-Saxon warriors beneath Latin caption Hic Harold Rex Interfectus Est',
        caption:
          'Bayeux Tapestry Scene 57: "Here King Harold is slain" — depicting an English soldier clutching an arrow beside a fallen warrior cut down by a horseman (Public Domain).',
        provenance: '11th-century Bayeux Tapestry final battle panel (Scene 57).',
        question_badge: 'Source Inference',
        question: 'What does Source C show about the decisive moment that ended the Battle of Hastings?',
        model_answer:
          'Source C pairs high-angle archery with a final cavalry breakthrough cutting down Harold’s command group, confirming that losing the king triggered immediate English collapse.',
        context:
          'Notice how the Tapestry embroidery shows both an arrow wound and a knight striking down a figure under "HIC HAROLD REX INTERFECTUS EST".',
        discussion_prompt:
          'Does it matter more to historians *how* Harold died or *why* his death left England unable to regroup?',
      },
      {
        letter: 'D',
        title: 'The Anglo-Saxon Chronicle (D) Mourns the Slaughter at Hastings',
        type: 'text',
        quote:
          'Count William came from Normandy into Pevensey on Michaelmas Eve, and wrought a castle at Hastings port. Harold fought against him before all his folk had come, and there was great slaughter on either hand; yet the Frenchmen had possession of the place of slaughter, just as God granted them for the people’s sins.',
        provenance:
          'Adapted from the contemporary Worcester manuscript (MS D) of the Anglo-Saxon Chronicle for 1066.',
        question_badge: 'Anglo-Saxon Voice',
        question: 'According to Source D, why did Harold lose at Hastings besides divine judgement?',
        model_answer:
          'Source D explicitly notes that Harold engaged William too hastily "before all his folk had come," leaving his army understrength while William’s Hastings castle anchored Norman control.',
        context:
          'English chroniclers often blamed national sins alongside practical mistakes like marching south before Edwin and Morcar arrived.',
        discussion_prompt:
          'Why did the English monk record "great slaughter on either hand" rather than claiming Normans won easily?',
      },
      {
        letter: 'E',
        title: 'William of Poitiers Describes the Feigned Retreats',
        type: 'text',
        quote:
          'Twice the Normans pretended flight, seeing that otherwise they could scarce force a way into that forest of lances. The barbarians chased them eagerly down the hillside, only for our horsemen to wheel round and cut the scattered pursuers to pieces.',
        provenance:
          'Adapted from Gesta Guillelmi by Duke William’s chaplain William of Poitiers (c1071).',
        question_badge: 'Norman Perspective',
        question: 'How does Source E explain the turning point in Norman tactics at Hastings?',
        model_answer:
          'Source E explains that direct attacks could not pierce the dense Saxon shieldwall ("forest of lances"), forcing William to use deliberate feigned retreats that tricked defenders off the ridge.',
        context:
          'Calling English warriors "barbarians" reflects Norman propaganda portraying the invasion as civilising and divinely guided.',
        discussion_prompt:
          'Could raw part-time fyrd troops tell a genuine Breton panic apart from a staged feigned retreat?',
      },
    ],
    vocab: [
      { term: 'Stamford Bridge', definition: 'Battle on 25 September 1066 where Harold II destroyed Harald Hardrada’s Viking army near York.' },
      { term: 'Housecarls', definition: 'Highly trained, chainmailed full-time English bodyguard troops armed with shields and Danish axes.' },
      { term: 'The fyrd', definition: 'Part-time Anglo-Saxon shire militia called out to fight alongside housecarls in emergencies.' },
      { term: 'Shieldwall', definition: 'Tightly locked defensive formation of overlapping shields used along Senlac Ridge at Hastings.' },
      { term: 'Cavalry', definition: 'Heavily armoured Norman knights fighting from trained warhorses with lances and swords.' },
      { term: 'Archers', definition: 'Bowmen and crossbowmen whose overhead arrow volleys weakened Harold’s shieldwall late in battle.' },
      { term: 'Feigned retreat', definition: 'Norman tactic of pretending to flee downhill so defenders broke rank to chase and got surrounded.' },
      { term: 'Motte-and-bailey', definition: 'Rapidly built Norman castle pairing a raised earth mound (motte) and wooden tower with a fenced yard.' },
    ],
    vocab_cloze_text:
      'After crushing Hardrada at [Stamford Bridge], Harold raced south without fresh troops. William built a [Motte-and-bailey] fort before meeting Harold’s [Housecarls] and part-time [The fyrd] locked in a [Shieldwall] on Senlac Ridge. Eventually Norman [Cavalry], high-angle [Archers], and disciplined [Feigned retreat] tactics broke the line.',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'On what exact date did Edward the Confessor die childless in Westminster?', answer: '5 January 1066', explanation: 'Edward’s death on 5 January 1066 left the English throne open to four rivals.' },
        { stage: 2, question: 'Why did the Witan pass over fourteen-year-old Edgar Ætheling in 1066?', answer: 'He was too young with no military backing', explanation: 'England needed an experienced adult commander to face imminent invasion.' },
        { stage: 3, question: 'What controversial archbishop stood beside Harold’s coronation on 6 January 1066?', answer: 'Archbishop Stigand', explanation: 'Stigand lacked full Roman approval, helping Duke William win papal backing.' },
        { stage: 4, question: 'Which exiled brother guided Harald Hardrada’s three hundred Viking ships north?', answer: 'Tostig Godwinson', explanation: 'Ousted from Northumbria in 1065, Tostig teamed up with Norway against Harold.' },
        { stage: 5, question: 'What blessed symbol did Pope Alexander II grant Duke William for his 1066 expedition?', answer: 'Papal banner', explanation: 'Pope Alexander II’s consecrated banner framed William’s invasion as a holy cause.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'How many miles did Harold II march north in four days to reach Stamford Bridge?', options: ['190 miles', '40 miles', '500 miles', '75 miles'], a: '190 miles', explanation: 'Harold’s forced march caught the Vikings completely off guard on 25 September.' },
      { stage: 1, q: 'Which two leaders died during the Battle of Stamford Bridge on 25 September 1066?', options: ['Harald Hardrada and Tostig', 'William and Bishop Odo', 'Edgar Ætheling and Stigand', 'Edwin and Morcar'], a: 'Harald Hardrada and Tostig', explanation: 'Both the Norwegian king and Harold’s exiled brother fell beside the Derwent.' },
      { stage: 1, q: 'Out of three hundred Viking longships, roughly how many returned to Norway after Stamford Bridge?', options: ['Twenty-four', 'Two hundred', 'One hundred and fifty', 'None at all'], a: 'Twenty-four', explanation: 'So few Norse warriors survived that just 24 ships carried them home.' },
      { stage: 1, q: 'How did Stamford Bridge weaken King Harold’s defence of southern England?', options: ['Harold lost irreplaceable elite housecarls days before William crossed', 'It handed York to Normandy', 'It sank the Norman fleet', 'It left Harold without horses for travel'], a: 'Harold lost irreplaceable elite housecarls days before William crossed', explanation: 'Harold lost irreplaceable veterans just three days before William landed at Pevensey.' },
      { stage: 2, q: 'Where did Duke William’s fleet land unopposed on 28 September 1066?', options: ['Pevensey Bay', 'York Minster', 'Dover Cliffs', 'Ely Fens'], a: 'Pevensey Bay', explanation: 'Because Harold had stood down his southern fleet on 8 September, Sussex lay unguarded.' },
      { stage: 2, q: 'What sharp military innovation did Normans erect immediately inside Pevensey and at Hastings?', options: ['Pre-cut timber castles', 'Stone cathedrals', 'Iron warships', 'Brick barracks'], a: 'Pre-cut timber castles', explanation: 'Anglo-Saxon England lacked rapid-build motte-and-bailey castles before 1066.' },
      { stage: 2, q: 'How did Duke William provoke Harold into rushing straight south from London?', options: ['By burning Sussex villages around Harold’s estates', 'By marching straight to Scotland', 'By crowning Edgar Ætheling in Dover', 'By executing Bishop Odo'], a: 'By burning Sussex villages around Harold’s estates', explanation: 'Devastating Harold’s home earldom baited the king into a quick clash without full levies.' },
      { stage: 2, q: 'On what elevated ridge did Harold’s tired army deploy on the evening of 13 October?', options: ['Senlac Ridge', 'Telham Hill', 'Clifford’s Mound', 'New Forest'], a: 'Senlac Ridge', explanation: 'Senlac Ridge blocked the dry road from Hastings north toward London.' },
      { stage: 3, q: 'What core formation did Anglo-Saxon soldiers form along the top of Senlac Ridge?', options: ['A dense overlapping shieldwall', 'Fast mounted cavalry wedges', 'Wide archery skirmish lines', 'Concentric stone forts'], a: 'A dense overlapping shieldwall', explanation: 'Housecarls and fyrdmen locked shields shoulder-to-shoulder across the slope.' },
      { stage: 3, q: 'Which natural features guarded Harold’s rear and flanks on Senlac Ridge?', options: ['Anderida forest and muddy valleys', 'Deep Thames bridges', 'White limestone cliffs', 'Stone burh gates'], a: 'Anderida forest and muddy valleys', explanation: 'Marshy flanks prevented easy Norman cavalry encirclements.' },
      { stage: 3, q: 'What weapon did Harold’s full-time housecarls wield with devastating effect against riders?', options: ['Long Danish battle-axes', 'Steel crossbows', 'Pike squares', 'Longbows'], a: 'Long Danish battle-axes', explanation: 'Two-handed battle-axes sheared cleanly through shields, mail, and horses.' },
      { stage: 3, q: 'Why did morning Norman infantry and Breton cavalry fail to break the ridge?', options: ['Slick slope, locked timber shields, and Danish battle-axes', 'William left his horses in Normandy', 'Rain flooded all bows at dawn', 'Hardrada attacked the Normans from behind'], a: 'Slick slope, locked timber shields, and Danish battle-axes', explanation: 'For roughly six hours, downhill momentum favoured the defenders.' },
      { stage: 4, q: 'What did Duke William do around midday to stop Breton panic over rumours of his death?', options: ['He pushed back his nasal helmet and shouted he lived', 'He sailed back to Pevensey', 'He surrendered to Harold', 'He built a stone tower mid-battle'], a: 'He pushed back his nasal helmet and shouted he lived', explanation: 'Showing his face rallied panicking riders and trapped pursuing English soldiers.' },
      { stage: 4, q: 'How did Norman feigned retreats break the Anglo-Saxon shieldwall?', options: ['Cavalry pretended to flee until fyrd troops broke line, then wheeled back', 'Archers dressed as Saxon monks', 'Norman horses swam round Pevensey', 'Infantry burned Anderida forest'], a: 'Cavalry pretended to flee until fyrd troops broke line, then wheeled back', explanation: 'Repeated fake retreats stripped soldiers from the crest and opened fatal gaps.' },
      { stage: 4, q: 'How did Norman archers adjust their shooting late on 14 October?', options: ['They tilted bows skyward for plunging overhead volleys', 'They fired only at horses', 'They dropped bows to dig trenches', 'They retreated onto ships'], a: 'They tilted bows skyward for plunging overhead volleys', explanation: 'High-angle arrows forced exhausted defenders to lift shields away from front combat.' },
      { stage: 4, q: 'What crucial advantage did Norman combined arms hold over Harold’s army?', options: ['Blending cavalry charges, feigned retreats, and massed archers', 'Bringing twice as many housecarls', 'Using wooden cannons', 'Fighting exclusively at night'], a: 'Blending cavalry charges, feigned retreats, and massed archers', explanation: 'English soldiers lacked cavalry shock power and almost all archers.' },
      { stage: 5, q: 'Which members of Harold’s family died beside him under the golden dragon banner?', options: ['His brothers Gyrth and Leofwine', 'His brother Tostig and Hardrada', 'His nephews Edwin and Morcar', 'His sons Edgar and Robert'], a: 'His brothers Gyrth and Leofwine', explanation: 'Harold and both loyal brothers fell fighting near the summit at dusk.' },
      { stage: 5, q: 'How did part-time fyrd troops react once news spread that King Harold II was dead?', options: ['They fled into Anderida forest while housecarls fought on', 'They crowned Edgar on the ridge', 'They captured William at Telham Hill', 'They swam out to Pevensey'], a: 'They fled into Anderida forest while housecarls fought on', explanation: 'Without a living royal leader, the surviving fyrd dissolved into the dusk.' },
      { stage: 5, q: 'Why did Earls Edwin and Morcar hesitate to mount a new English army after Hastings?', options: ['England lost its crowned king and experienced warriors in one battle', 'William already signed Domesday Book', 'Normans surrendered Dover', 'The Pope banned English earls'], a: 'England lost its crowned king and experienced warriors in one battle', explanation: 'Heavy casualties among the housecarls shattered English central coordination.' },
      { stage: 5, q: 'Where did surviving English leaders finally surrender to Duke William in late 1066?', options: ['Berkhamsted', 'Stamford Bridge', 'Exeter', 'Durham'], a: 'Berkhamsted', explanation: 'After William encircled London, Edgar Ætheling and bishops submitted at Berkhamsted.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about why William of Normandy won the Battle of Hastings? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern military survey of 1066 (2018)',
          text: 'William won at Hastings simply because King Harold’s army was worn out and second-rate. Exhausted after Stamford Bridge and lacking proper soldiers, the English shieldwall crumbled swiftly before superior Norman knights.',
        },
        tier_l1:
          'Interpretation A says Harold only lost because his soldiers were tired and weak. Actually Harold fought hard for six hours on a hill and William used archers and feigned retreats.',
        tier_l2:
          'Interpretation A is partly convincing because Stamford Bridge really did exhaust Harold’s men after a 190-mile march and cost him elite housecarls, forcing him to rely heavily on part-time fyrd troops. However, claiming the English army was "second-rate" and crumbled swiftly is unconvincing because Harold’s shieldwall held steep Senlac Ridge for six hours until William used feigned retreats and high-angle archery.',
        tier_l4:
          '<p>Interpretation A is convincing in pointing out the heavy toll placed on King Harold’s army before 14 October 1066. After fighting a brutal pitched battle at Stamford Bridge on 25 September—killing Harald Hardrada and Tostig at severe cost to England’s elite housecarls—Harold marched roughly 250 miles south through London without waiting for fresh northern levies under Earls Edwin and Morcar. Many soldiers defending Senlac Ridge were weary footmen or lightly equipped part-time fyrd militia facing fresher Norman mercenaries, horses, and archers.</p><p>However, Interpretation A’s claim that Harold’s soldiers were "second-rate" and crumbled swiftly is thoroughly unconvincing. For nearly six hours, Harold’s tightly locked shieldwall of Danish battle-axes and kite shields atop steep Senlac Ridge—shielded on both flanks by boggy stream valleys—repelled uphill waves of Norman infantry and Breton cavalry. Around midday, Breton horsemen actually fled downhill in panic until William lifted his nasal helmet to rally them.</p><p>Rather than collapsing easily, the English line broke only through disciplined Norman military innovations and tactical leadership. William coordinated combined arms—using deliberate feigned retreats to entice raw fyrdmen off the high ground while archers rained plunging arrows overhead—until knights pierced the thinned crest and killed Harold late in the day. Therefore, while exhaustion mattered, Interpretation A seriously underestimates both English stubbornness and Norman tactical skill.</p>',
      },
      q2: {
        question: 'Explain what was important about castles and military innovations during the 1066 campaign. [8 marks]',
        tier_l1:
          'Castles and military innovations were important because William built wooden castles at Pevensey and Hastings and used cavalry and archers to defeat Harold.',
        tier_l2:
          'Castles were important upon landing because portable timber motte-and-bailey forts at Pevensey and Hastings secured William’s Channel ships and supplies while baiting Harold south. Cavalry and massed archers were also vital military innovations at Hastings because knights carried out feigned retreats and archers fired high-angle volleys to break Harold’s shieldwall.',
        tier_l4:
          '<p>Rapid-build motte-and-bailey castles proved vital military innovations during the opening fortnight of Duke William’s campaign. Unlike Anglo-Saxon England’s large walled burhs, which took years to raise and many men to defend, Norman engineers shipped pre-cut timber fortifications across the Channel and threw up strongholds instantly inside Pevensey’s Roman walls and atop Hastings hill. These secure bases guarded William’s seven hundred transport ships and supply lifeline back to Normandy, allowing knights to raid Sussex and force exhausted King Harold into attacking before northern reinforcements arrived.</p><p>On the battlefield of Hastings itself, combined-arms innovations—mounted shock cavalry working closely with massed archers and crossbowmen—proved decisive against a traditional infantry shieldwall. Trained Norman warhorses carried knights fighting as coordinated squadrons, whereas English warriors dismounted to fight on foot. When steep terrain blunted morning charges, William turned mounted mobility into disciplined feigned retreats, drawing impatient fyrdmen down Senlac Ridge while overhead archery thinned the front rank.</p><p>Together, castles secured the invasion foothold before 14 October and combined-arms tactics won the battle, leaving William free to build chains of castles across conquered England afterward.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which King Harold II’s fortunes changed between Stamford Bridge and his death at Hastings. [8 marks]',
        tier_l1:
          'Harold beat Harald Hardrada at Stamford Bridge on 25 September 1066. Then William landed at Pevensey so Harold marched south and fought at Hastings on 14 October, where he was killed.',
        tier_l2:
          'Harold’s fortunes peaked on 25 September 1066 when his surprise 190-mile march crushed Hardrada and Tostig at Stamford Bridge. However, William’s unopposed Pevensey landing three days later forced Harold into a hurried southern march without fresh northern troops, ending in defeat at Hastings when Norman feigned retreats and archers broke his shieldwall.',
        tier_l4:
          '<p>In late September 1066, King Harold II appeared triumphant. After his southern fleet stood down and Hardrada struck northern England, Harold forced-marched roughly 190 miles in four days to catch the Vikings unarmoured at the Battle of Stamford Bridge on 25 September. His housecarls killed both Harald Hardrada and Tostig, leaving only twenty-four of three hundred Norse longships to sail home.</p><p>Yet victory carried fatal hidden costs just three days later when fair winds carried Duke William’s fleet unopposed into Pevensey on 28 September. William rapidly built wooden castles at Pevensey and Hastings and ravaged Harold’s Sussex estates. Instead of resting his depleted housecarls or waiting in London for Edwin and Morcar’s levies, Harold raced south to block the road at Senlac Ridge on 13 October.</p><p>During six brutal hours on 14 October, Harold’s steep shieldwall nearly held victory within reach, even panicking William’s Breton flank. However, Duke William rallied his knights, combined high-angle archery with repeated feigned retreats to thin the Saxon line, and broke through late in the afternoon—slaying Harold beside his brothers and turning northern triumph into total conquest.</p>',
      },
    },
    four_corners: {
      prompt: 'What mattered MOST in deciding the Battle of Hastings on 14 October 1066?',
      corners: [
        { label: 'Feigned Retreats', summary: 'Cavalry fake-flights tricked fyrd troops into breaking the unbroken ridge wall.' },
        { label: 'Stamford Bridge Fatigue', summary: 'Over 400 miles of marching north and south plus heavy housecarl losses left Harold understrength.' },
        { label: 'William’s Leadership', summary: 'Lifting his helmet at midday stopped rout and coordinated cavalry + archers.' },
        { label: 'Harold’s Hasty Strategy', summary: 'Rushing to Hastings without waiting in London for northern earls.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 3 (KT 1.3): Establishing Control — Harrying, Castles & Revolts
  // ==========================================================================
  {
    id: 'lesson_1_3',
    num: '03',
    ktNum: 1,
    prefix: 'KT 1.3',
    thematic_strand: 'Conquest, Claimants & Control',
    title: 'KT 1.3: Establishing Control — Harrying, Castles & Revolts (1067–1075)',
    enquiry: 'How did King William I turn military victory at Hastings into permanent mastery across England?',
    datesBadge: '1067–1075',
    topicLabel: 'Part 1 (KT1): The Normans: conquest and control',
    specification_anchor:
      '1.3 Establishing and maintaining control: the Harrying of the North and the building of motte-and-bailey castles; revolts, 1067–1075 (Exeter, Edwin and Morcar, Edgar Ætheling, Hereward the Wake at Ely, and the Revolt of the Earls).',
    learning_objective:
      'Explain how William I crushed the 1067–1075 revolts using motte-and-bailey castles, Marcher earldoms, and the Harrying of the North.',
    banner_image: '/images/aqa_norman_england/l03_cliffords_tower_york.jpg',
    banner_caption:
      'Clifford’s Tower atop William I’s steep Norman earthen motte at York Castle, rebuilt after northern rebels burned earlier wooden defences in 1069 (Public Domain).',
    bridges: ['Motte Castles', 'Exeter & 1068', 'Harrying North', 'Hereward Ely', '1075 Earls'],
    stages: [
      {
        stage: 1,
        date: '1067–1070s',
        title: 'Motte-and-Bailey Castles & Marcher Earldoms',
        tag: '🏰 CASTLE NETWORK',
        actor: 'William I & Marcher Earls',
        trigger: 'Thousands of Normans ruled two million Saxons by planting timber castles inside restless towns.',
        desc: 'Establishing and maintaining control • motte-and-bailey castles • Marcher earldoms',
        connective:
          'Locked strategic roads, river crossings, and Welsh borderlands behind garrisoned strongholds.',
        question: 'How did motte-and-bailey castles help Normans establish and maintain control?',
        level_4:
          'Forced local labour built over five hundred motte-and-bailey castles within months inside key towns and Marcher earldoms (Hereford, Shrewsbury, Chester), giving tiny Norman garrisons fast-striking bases over hostile shires.',
        image: '/images/aqa_norman_england/l03_berkhamsted_castle_plan.jpg',
        image_alt: '1897 archaeological plan showing Berkhamsted Castle’s steep circular motte mound and defensive ditches',
        caption:
          'Archaeological plan of Berkhamsted Castle, revealing the steep earth motte, wide outer bailey, and water-filled ditches built to guard routes out of London (Public Domain).',
        vss_photo: true,
        vss_stat: '~500 Castles • Built in 1–2 Weeks',
        vss_html:
          '<strong>Establishing and maintaining control</strong> relied on the building of <strong>motte-and-bailey castles</strong> across English towns and Welsh Marcher borders.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Crowned on Christmas Day 1066, King William still commanded fewer than ten thousand Normans ruling roughly two million English people. To survive, he turned immediately to <strong>Establishing and maintaining control</strong> through <strong>motte-and-bailey castles</strong>. Forced Anglo-Saxon villagers dug a deep ditch, piled up a steep earth mound (motte) crowned by a timber keep, and fenced a wider courtyard (bailey) for horses and supplies.',
          '<span class="para-ref">[1.2]</span> Timber forts rose in just one to two weeks, so Normans planted around five hundred across strategic river crossings and restless towns. They cleared space in Lincoln, York, and Norwich by demolishing English houses. Along the dangerous Welsh border, William rewarded trusted barons with three <strong>Marcher earldoms</strong> at Chester, Shrewsbury, and Hereford, granting unchecked power to raise castles.',
        ],
      },
      {
        stage: 2,
        date: '1067–1068',
        title: 'Early Revolts: Exeter, Edwin and Morcar',
        tag: '🔥 EARLY REVOLTS',
        actor: 'Gytha Thorkelsdóttir, Earls Edwin & Morcar',
        trigger: 'Heavy taxes and Norman seizures sparked regional risings in the Welsh border, Exeter, and Mercia.',
        desc: 'Revolts • 1067–1075 • Exeter • Edwin and Morcar • Eadric the Wild',
        connective:
          'Showed William combined sudden military sieges with smart mercy whenever rebels lacked national coordination.',
        question: 'How did William crush early revolts at Exeter and by Edwin and Morcar?',
        level_4:
          'William crushed early 1067–68 revolts—including Eadric the Wild, Harold’s mother Gytha at Exeter (18-day siege), and Earls Edwin and Morcar—using winter marches, mixed English-Norman armies, and rapid castles.',
        image: '/images/aqa_norman_england/l03_rougemont_exeter.jpg',
        image_alt: 'Red volcanic stone gatehouse of Rougemont Castle built by William I overlooking Exeter',
        caption:
          'Rougemont Gatehouse at Exeter Castle, raised directly atop Exeter’s breached Roman wall after William’s eighteen-day siege in early 1068 (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: '18-Day Siege • Exeter 1068',
        vss_html:
          'Early <strong>Revolts</strong> (<strong>1067–1075</strong>) at <strong>Exeter</strong> and by <strong>Edwin and Morcar</strong> collapsed when William built castles swiftly.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> While William visited Normandy in 1067, heavy Danegeld taxes and Bishop Odo’s brutal land grabs provoked the first wave of <strong>Revolts</strong> (1067–1075). On the Welsh frontier, English thegn Eadric the Wild raided Hereford. Soon Harold’s elderly mother, <strong>Gytha Thorkelsdóttir</strong>, rallied citizens behind the Roman walls of <strong>Exeter</strong> in early 1068, refusing royal tribute.',
          '<span class="para-ref">[2.2]</span> Racing back through winter mud with English fyrd soldiers alongside Normans, William besieged Exeter for eighteen days and undermined its walls. Gytha escaped to Flanders, and the city yielded on generous terms. Later that year, northern Earls Edwin and Morcar rebelled briefly over broken marriage promises before surrendering swiftly when William built castles at Warwick and Nottingham.',
        ],
      },
      {
        stage: 3,
        date: '1069–1070',
        title: 'Edgar Ætheling & The Harrying of the North',
        tag: '❄️ WINTER SCORCHED EARTH',
        actor: 'William I, Edgar Ætheling & King Sweyn of Denmark',
        trigger: 'When York rebels and Danish fleets slaughtered Norman garrisons, William answered with systematic famine.',
        desc: 'Harrying of the North • Edgar Ætheling • York • famine • 1069–1070',
        connective:
          'Turned northern shires into desolate wasteland so neither Scottish raids nor Danish fleets could ever feed there again.',
        question: 'Why did William unleash the Harrying of the North, and what were its effects?',
        level_4:
          'After northern rebels backed Edgar Ætheling and King Sweyn’s Danes slaughtered York’s garrison in 1069, William unleashed the 1069–70 Harrying of the North—burning farms, salt, and livestock to starve Yorkshire into submission.',
        image: '/images/aqa_norman_england/l03_richmond_castle_yorkshire.jpg',
        image_alt: 'Massive Norman stone keep and bailey walls of Richmond Castle standing above Yorkshire',
        caption:
          'Richmond Castle in North Yorkshire, built to cement Norman lordship over devastated northern estates after the Harrying of the North (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: 'Winter 1069–70 • "Waste" in Domesday',
        vss_html:
          'Joined by <strong>Edgar Ætheling</strong> and Danish ships, York rebelled in 1069—triggering William’s brutal <strong>Harrying of the North</strong>.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Crisis peaked in 1069 when northern rebels murdered Norman Earl Robert Cumin in Durham and rallied around teenage claimant <strong>Edgar Ætheling</strong>. Aided by King Sweyn’s two hundred Danish ships and Scottish allies, rebels stormed York’s wooden castles and killed hundreds of Normans. Furious, William paid the Danes silver to leave, rebuilt York’s mottes, and plotted terrible revenge.',
          '<span class="para-ref">[3.2]</span> Over the freezing winter of 1069–70, William unleashed the <strong>Harrying of the North</strong>. Norman columns fanned out from Yorkshire to Durham burning barns, smashing iron ploughs, slaughtering cattle, and ruining seed grain. Chroniclers claimed up to a hundred thousand starved, leaving desperate families eating dogs and selling themselves into slavery; decades later, Domesday scribes still wrote "waste" across ruined Yorkshire.',
        ],
      },
      {
        stage: 4,
        date: '1070–1071',
        title: 'Hereward the Wake & The Ely Fenland Stand',
        tag: '🌿 FENLAND GUERRILLAS',
        actor: 'Hereward the Wake, Earl Morcar & Abbot Turold',
        trigger: 'Dispossessed Lincolnshire thegn Hereward united with Danes and Earls inside Ely’s misty island marshes.',
        desc: 'Hereward the Wake • Ely • Morcar • marshland • 1071',
        connective:
          'Extinguished the last organised native Anglo-Saxon rebellion after William bridged two miles of swamp.',
        question: 'How did Hereward the Wake resist at Ely, and how did William defeat him?',
        level_4:
          'Hereward the Wake joined returning Danes to raid Peterborough Abbey and held the marshy Isle of Ely with Earl Morcar until William built a two-mile timber causeway and bribed local monks in 1071.',
        image: '/images/aqa_norman_england/l03_ely_cathedral_fens.jpg',
        image_alt: 'Distant skyline view of Ely Cathedral rising above the flat green Cambridgeshire Fens',
        caption:
          'Ely rising like an island fortress above the Cambridgeshire Fens, where Hereward the Wake held out against Norman armies in 1070–71 (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: '1070–1071 • Two-Mile Timber Causeway',
        vss_html:
          'Rebels rallied behind <strong>Hereward the Wake</strong> at <strong>Ely</strong> in 1070–71 until William bridged the fens and Morcar surrendered.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Even after the northern winter horror, one fierce native pocket held out inside Cambridgeshire’s watery Fens. Returning from exile to find his Lincolnshire lands seized and brother slain, charismatic thegn <strong>Hereward the Wake</strong> struck back in 1070. Teaming up with Danish raiders, Hereward looted Peterborough Abbey’s treasures before Norman Abbot Turold could take them, retreating into the marshy Isle of <strong>Ely</strong>.',
          '<span class="para-ref">[4.2]</span> Soon fugitive Earl Morcar joined Hereward’s rebel camp behind reeds and boggy channels. Again William bought off the Danes, surrounded Ely with boats, and engineered a two-mile wooden bridge over the marshes. Local monks—fearing loss of estates—guided Norman soldiers through secret paths in 1071. Morcar was jailed for life, though defiant Hereward slipped away into legend.',
        ],
      },
      {
        stage: 5,
        date: '1075',
        title: 'The Revolt of the Earls & Execution of Waltheof',
        tag: '🪓 NORMAN TREASON',
        actor: 'Earls Ralph de Gael, Roger de Breteuil & Waltheof',
        trigger: 'In 1075, three of William’s own earls plotted his overthrow at an unauthorised wedding feast.',
        desc: 'Revolt of the Earls • 1075 • Waltheof • Archbishop Lanfranc • loyalty',
        connective:
          'Marked the final internal threat of William’s reign—proving both English subjects and Archbishop Lanfranc backed the king.',
        question: 'Why did the 1075 Revolt of the Earls fail so quickly?',
        level_4:
          'Plotted by disgruntled Norman earls Ralph de Gael and Roger de Breteuil alongside English Earl Waltheof, the 1075 Revolt of the Earls collapsed when Waltheof confessed to Lanfranc and English militia blocked the rebels.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'Four Crises Crushed (1067–75)',
          title: 'How William’s Responses Evolved Across the 1067–1075 Revolts',
          default_index: 0,
          caption: 'Tap through the key rebellions to compare rebel aims and William’s crushing counter-moves.',
          steps: [
            {
              tab_label: '1. Exeter (1068)',
              date: 'Devon Coast',
              badge: 'Measured Siege',
              color: '#0369a1',
              title: 'Gytha & Exeter Citizens (1068)',
              prose:
                'After an eighteen-day siege, William offered merciful terms to Exeter’s townsfolk—keeping taxes low while immediately planting Rougemont Castle over the city gate.',
              so_what: 'Showed southern towns resistance would fail, yet submission brought peace.',
            },
            {
              tab_label: '2. North (1069–70)',
              date: 'York to Durham',
              badge: 'Total Terror',
              color: '#b91c1c',
              title: 'Edgar, Danes & Harrying of the North',
              prose:
                'Repeated northern murders and Danish invasions exhausted William’s patience. Scorching Yorkshire fields and killing livestock crushed resistance by starvation.',
              so_what: 'Replaced northern Anglo-Saxon lords completely with ruthless Norman barons.',
            },
            {
              tab_label: '3. Ely & Earls (1071–75)',
              date: 'Fens & Midlands',
              badge: 'Last Rebels',
              color: '#b45309',
              title: 'Hereward (1071) & Revolt of the Earls (1075)',
              prose:
                'William crushed Ely via timber bridges and bribery, then saw Archbishop Lanfranc and English militias crush rebellious Norman earls Ralph and Roger in 1075 before executing Earl Waltheof.',
              so_what: 'Ended major English and baronial risings in England until William’s death in 1087.',
            },
          ],
        },
        vss_stat: '1075 Plot • Only Executed Earl',
        vss_html:
          'In 1075, the Norman-led <strong>Revolt of the Earls</strong> failed swiftly when Archbishop Lanfranc rallied English soldiers and Waltheof was beheaded.',
        svgConfig: {
          type: 'flow',
          kicker: '1075 REVOLT OF THE EARLS',
          steps: [
            { label: 'Bridal Plot', sub1: 'Ralph & Roger angry', sub2: 'Draw Waltheof & Danes' },
            { label: 'Lanfranc Acts', sub1: 'Waltheof confesses', sub2: 'Fyrd blocks rivers' },
            { label: '1076 Execution', sub1: 'Roger jailed for life', sub2: 'Waltheof beheaded' },
          ],
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> By 1075, the last serious threat came not from English peasants, but from William’s own greedy earls. At a forbidden wedding feast in Norfolk, Breton Earl Ralph de Gael and Marcher Earl Roger de Breteuil resented losing royal estates while William ruled abroad in Normandy. They drew English Earl <strong>Waltheof</strong> of Northumbria and Danish ships into a plot to divide England into three kingdoms—triggering the <strong>Revolt of the Earls</strong>.',
          '<span class="para-ref">[5.2]</span> Immediately suffering cold feet, Waltheof confessed everything to Archbishop Lanfranc. Acting swiftly as regent, Lanfranc excommunicated the plotters while loyal English fyrd troops and Norman bishops pinned Roger behind the River Severn and crushed Ralph near Norfolk. Two hundred Danish ships arrived too late to help. Ralph fled, Roger lost his lands in prison, and Waltheof became the sole English earl beheaded by William in 1076.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Great Stone Tower of Chepstow Castle (Marcher Earldom)',
        type: 'image',
        image: '/images/aqa_norman_england/l03_chepstow_great_tower.jpg',
        image_alt: 'Massive Norman rectangular limestone Great Tower standing on a cliff edge at Chepstow Castle above the River Wye',
        caption:
          'William fitzOsbern’s monumental stone Great Tower at Chepstow Castle in the Welsh Marches, begun shortly after 1067 (CC BY-SA 2.0).',
        provenance: '11th-century limestone keep overlooking the River Wye on the Anglo-Welsh frontier.',
        question_badge: 'Marcher Power',
        question: 'How does Source A illustrate the power William gave his Marcher earls after 1066?',
        model_answer:
          'Source A shows William fitzOsbern commanding vast stone masonry and cliff-top river defences at Chepstow, proving Marcher earls enjoyed extraordinary independence to build strongholds and secure Welsh borders.',
        context:
          'While most early castles used timber, William’s closest friend fitzOsbern raised stone halls at Chepstow to awe Welsh princes.',
        discussion_prompt:
          'Why did giving Marcher earls such huge military independence carry risks later in 1075 when Roger de Breteuil rebelled?',
      },
      {
        letter: 'B',
        title: 'Viking Iron Broadsword & Bearded Battle-Axe',
        type: 'image',
        image: '/images/aqa_norman_england/l03_viking_sword_axe.jpg',
        image_alt: 'Preserved iron medieval broadsword and curved bearded battle-axe displayed side by side',
        caption:
          'Eleventh-century Scandinavian iron broadsword and bearded battle-axe, typical weaponry carried by Anglo-Danish rebels and Sweyn’s fleets in 1069–71 (CC BY-SA 3.0).',
        provenance: 'Surviving medieval Scandinavian steel weaponry from northern European collections.',
        question_badge: 'Material Evidence',
        question: 'Why did weaponry like Source B make the northern and Ely revolts so dangerous for Normans?',
        model_answer:
          'Source B highlights the lethal close-combat iron weapons carried by Anglo-Danish fighters and King Sweyn’s sailors, explaining why northern rebels twice wiped out Norman garrisons in Durham and York.',
        context:
          'Danish sea power turned local English rebellions into international crises until William bribed Sweyn’s captains with silver.',
        discussion_prompt:
          'Why did William repeatedly bribe Danish fleets to sail home instead of fighting them at sea?',
      },
      {
        letter: 'C',
        title: 'Aerial View of Old Sarum Motte-and-Bailey Ringwork',
        type: 'image',
        image: '/images/aqa_norman_england/l03_old_sarum_motte.jpg',
        image_alt: 'Aerial photograph showing huge concentric earthen ramparts and central motte of Old Sarum above Wiltshire plains',
        caption:
          'Aerial view of Old Sarum in Wiltshire, showing the commanding central Norman motte and concentric earthen embankments overlooking Salisbury plains (CC BY-SA 4.0).',
        provenance: 'Surviving 11th-century Norman earthwork stronghold inside an Iron Age hillfort.',
        question_badge: 'Landscape Control',
        question: 'What does Source C reveal about how Normans adapted existing English landscapes for military control?',
        model_answer:
          'Source C reveals how Normans planted steep earthen mottes directly inside ancient hilltop ditches at Old Sarum, creating commanding royal hubs dominating surrounding plains and later hosting the 1086 oath.',
        context:
          'Old Sarum housed both a royal castle and a new Norman cathedral moved down from nearby Sherborne.',
        discussion_prompt:
          'Compare Old Sarum’s rural ridge with urban castles like York and Exeter—how did their jobs differ?',
      },
      {
        letter: 'D',
        title: 'Orderic Vitalis Condemns the Harrying of the North (c1130)',
        type: 'text',
        quote:
          'Nowhere else did William show such cruelty. Shamefully he succumbed to this vice, for he made no effort to restrain his fury and punished innocent and guilty alike. He ordered crops, herds, and food of every kind to be brought together and burned to ashes, so more than 100,000 people perished of hunger.',
        provenance:
          'Adapted from Ecclesiastical History by Orderic Vitalis, an Anglo-Norman monk born in Shropshire in 1075.',
        question_badge: 'Moral Criticism',
        question: 'Why does Source D show that even Norman-born writers were horrified by the Harrying of the North?',
        model_answer:
          'Source D reveals that Orderic Vitalis—despite serving a Norman monastery—condemned William’s winter scorched-earth policy as unrestrained cruelty that starved innocent farming families alongside armed rebels.',
        context:
          'Orderic had an English mother and Norman father, giving him sharp empathy for devastated northern villagers.',
        discussion_prompt:
          'Does Orderic’s figure of 100,000 dead prove exact numbers, or convey the horrific scale remembered fifty years later?',
      },
      {
        letter: 'E',
        title: 'Peterborough Chronicle Account of Hereward’s Raid (1070)',
        type: 'text',
        quote:
          'The French abbot Turold came with eight score armed Frenchmen to seize our abbey, so the English outlaw Hereward and his men sailed swiftly with the Danes, carried off the golden crosses and books before Norman hands touched them, and held the island marshes.',
        provenance:
          'Adapted from the Peterborough manuscript (MS E) of the Anglo-Saxon Chronicle for 1070.',
        question_badge: 'English Resistance',
        question: 'How does Source E explain why local Fenland communities supported Hereward the Wake?',
        model_answer:
          'Source E shows that English villagers and monks viewed new French abbots arriving with armed soldiers as foreign invaders, driving local people to back Hereward’s resistance at Ely.',
        context:
          'Notice how Abbot Turold arrived at Peterborough with 160 armed knights—showing Church takeovers relied on military force.',
        discussion_prompt:
          'Why did Ely monks eventually help William’s soldiers find a path across the marshes in 1071?',
      },
    ],
    vocab: [
      { term: 'Harrying of the North', definition: 'William’s brutal 1069–70 winter scorched-earth campaign destroying Yorkshire farms, crops, and livestock.' },
      { term: 'Marcher earldoms', definition: 'Three special heavily fortified border earldoms at Chester, Shrewsbury, and Hereford guarding Wales.' },
      { term: 'Exeter', definition: 'South-western walled city besieged for eighteen days by William I in 1068 after Gytha led tax resistance.' },
      { term: 'Edwin and Morcar', definition: 'Powerful Anglo-Saxon brother earls of Mercia and Northumbria who rebelled briefly in 1068 and 1071.' },
      { term: 'Hereward the Wake', definition: 'Dispossessed Lincolnshire thegn who led fierce Fenland guerrilla resistance from the Isle of Ely in 1070–71.' },
      { term: 'Ely', definition: 'Marshy Cambridgeshire island stronghold finally breached by William via a two-mile wooden bridge in 1071.' },
      { term: 'Revolt of the Earls', definition: 'Failed 1075 conspiracy by Norman earls Ralph and Roger alongside English Earl Waltheof.' },
      { term: 'Earl Waltheof', definition: 'Last surviving native Anglo-Saxon earl, executed by William in 1076 despite confessing the 1075 plot.' },
    ],
    vocab_cloze_text:
      'William maintained control via motte-and-bailey castles and three autonomous [Marcher earldoms]. After crushing Gytha at [Exeter] and rebellious [Edwin and Morcar], he answered 1069 northern risings with the devastating [Harrying of the North]. Soon [Hereward the Wake] held marshy [Ely] in 1070–71, before the 1075 [Revolt of the Earls] ended in the beheading of [Earl Waltheof].',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'What happened to Harald Hardrada and Tostig at the Battle of Stamford Bridge?', answer: 'Both were killed in battle', explanation: 'Harold’s surprise northern assault destroyed the Norse army on 25 September 1066.' },
        { stage: 2, question: 'Where did Duke William’s invasion fleet land unopposed on 28 September 1066?', answer: 'Pevensey Bay', explanation: 'Harold’s southern watch had dispersed earlier in September, leaving Sussex open.' },
        { stage: 3, question: 'Which elite full-time warriors anchored Harold’s shieldwall atop Senlac Ridge?', answer: 'Housecarls', explanation: 'Housecarls swung two-handed Danish battle-axes against uphill Norman cavalry.' },
        { stage: 4, question: 'Which deceptive cavalry manoeuvre drew Saxon fyrd troops off Senlac Ridge?', answer: 'Feigned retreat', explanation: 'Norman horsemen pretended to flee downhill before wheeling back on scattered pursuers.' },
        { stage: 5, question: 'Where did surviving English leaders finally surrender to Duke William in late 1066?', answer: 'Berkhamsted', explanation: 'Edgar Ætheling and English bishops yielded at Berkhamsted before Christmas coronation.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'Roughly how many motte-and-bailey castles did Normans build across England in the early decades?', options: ['Around five hundred', 'Twenty-five', 'Three thousand', 'Twelve'], a: 'Around five hundred', explanation: 'Timber motte-and-bailey forts could rise in one to two weeks at key crossings.' },
      { stage: 1, q: 'Which three borderland counties formed William’s heavily fortified Marcher earldoms?', options: ['Chester, Shrewsbury, and Hereford', 'Exeter, Dover, and Norwich', 'York, Durham, and Ely', 'London, Oxford, and Winchester'], a: 'Chester, Shrewsbury, and Hereford', explanation: 'Marcher earls enjoyed special tax and castle powers to guard the Welsh frontier.' },
      { stage: 1, q: 'Why did Normans demolish scores of English homes in towns like York and Lincoln?', options: ['To clear space for urban motte-and-bailey castles', 'To widen farmland inside cities', 'To stop Viking ships sailing up', 'To build Cluniac fishponds'], a: 'To clear space for urban motte-and-bailey castles', explanation: 'Urban castles towered visibly over conquered English citizens as constant reminders of rule.' },
      { stage: 1, q: 'Roughly how long did it take forced local labourers to throw up a timber motte-and-bailey fort?', options: ['One to two weeks', 'Five years', 'Six months', 'Two centuries'], a: 'One to two weeks', explanation: 'Speed made timber motte-and-bailey forts ideal for rapid occupation.' },
      { stage: 2, q: 'Who rallied citizens inside Exeter against William’s taxes during early 1068?', options: ['Harold’s mother Gytha Thorkelsdóttir', 'Archbishop Lanfranc', 'Hereward the Wake', 'Earl Waltheof'], a: 'Harold’s mother Gytha Thorkelsdóttir', explanation: 'Gytha helped lead eighteen days of resistance behind Exeter’s Roman city walls.' },
      { stage: 2, q: 'How did William treat Exeter’s citizens once they surrendered after an eighteen-day siege?', options: ['The city yielded on generous terms after eighteen days', 'He burned every house to ash', 'He executed all women and children', 'He moved Exeter citizens to Normandy'], a: 'The city yielded on generous terms after eighteen days', explanation: 'Measured mercy encouraged peaceful submission while a new castle secured future loyalty.' },
      { stage: 2, q: 'Which two Anglo-Saxon brothers rebelled briefly in 1068 over broken marriage promises?', options: ['Edwin and Morcar', 'William and Odo', 'Ralph and Roger', 'Hardrada and Tostig'], a: 'Edwin and Morcar', explanation: 'Edwin and Morcar surrendered swiftly once William marched north building castles.' },
      { stage: 2, q: 'Which English border rebel raided Hereford alongside Welsh princes in 1067?', options: ['Eadric the Wild', 'Ranulf Flambard', 'Bishop Gundulf', 'Archbishop Anselm'], a: 'Eadric the Wild', explanation: 'Eadric led persistent early raids across Herefordshire.' },
      { stage: 3, q: 'Which royal claimant and foreign king teamed up with York rebels in 1069?', options: ['Edgar Ætheling and King Sweyn of Denmark', 'Robert Curthose and Pope Gregory VII', 'King Harold and Tostig', 'Ralph de Gael and Anselm'], a: 'Edgar Ætheling and King Sweyn of Denmark', explanation: 'Two hundred Danish ships helped rebels burn York’s wooden castles in 1069.' },
      { stage: 3, q: 'What did William’s soldiers systematically destroy during the 1069–70 Harrying of the North?', options: ['Barns, iron ploughs, cattle, and seed grain', 'Only castle walls in York', 'Cathedral roofs in Canterbury', 'Flemish merchant stalls'], a: 'Barns, iron ploughs, cattle, and seed grain', explanation: 'Scorched-earth destruction caused mass winter starvation across Yorkshire and Durham.' },
      { stage: 3, q: 'How did Domesday Book scribes later describe vast tracts of ruined Yorkshire land?', options: ['"Waste"', '"Golden"', '"Royal Forest"', '"Cluniac"'], a: '"Waste"', explanation: 'Even sixteen years later in 1086, roughly a third of Yorkshire remained listed as waste.' },
      { stage: 3, q: 'How did William persuade King Sweyn’s Danish fleet to abandon York in 1069?', options: ['He paid the Danes silver to leave', 'He burned all two hundred longships', 'He married Sweyn’s daughter', 'He handed Northumbria to Denmark'], a: 'He paid the Danes silver to leave', explanation: 'Paying silver stripped northern rebels of crucial naval support.' },
      { stage: 4, q: 'Where did dispossessed Lincolnshire thegn Hereward the Wake make his 1070–71 stand?', options: ['Isle of Ely', 'Rougemont Castle', 'Castle Acre', 'Pevensey Bay'], a: 'Isle of Ely', explanation: 'Cambridgeshire’s watery fens protected Hereward’s rebel camp from cavalry.' },
      { stage: 4, q: 'Which rich abbey did Hereward and Danish allies raid before Norman Abbot Turold arrived?', options: ['Peterborough Abbey', 'Westminster Abbey', 'Battle Abbey', 'Lewes Priory'], a: 'Peterborough Abbey', explanation: 'Hereward carried off golden abbey treasures before Norman soldiers seized them.' },
      { stage: 4, q: 'How did William finally reach Hereward’s marshland island stronghold at Ely in 1071?', options: ['Two-mile wooden bridge and local monks showing secret paths', 'Waiting for summer heat to dry the sea', 'Firing cannons across the fens', 'Marching down from Edinburgh'], a: 'Two-mile wooden bridge and local monks showing secret paths', explanation: 'Local monks showed Norman soldiers hidden dry tracks through the reeds.' },
      { stage: 4, q: 'What happened to fugitive Earl Morcar when Ely fell in 1071?', options: ['He was imprisoned for life', 'He was crowned in Winchester', 'He sailed back to Norway', 'He became Archbishop of York'], a: 'He was imprisoned for life', explanation: 'William jailed Morcar permanently while Hereward escaped into legend.' },
      { stage: 5, q: 'Which two Norman-born earls plotted the 1075 Revolt of the Earls at a wedding feast?', options: ['Ralph de Gael and Roger de Breteuil', 'Odo of Bayeux and Robert Mortain', 'Edwin and Morcar', 'William Rufus and Robert Curthose'], a: 'Ralph de Gael and Roger de Breteuil', explanation: 'Ralph and Roger resented losing royal patronage while William stayed in Normandy.' },
      { stage: 5, q: 'Who stepped in as regent during 1075 to excommunicate and block the rebellious earls?', options: ['Archbishop Lanfranc', 'Archbishop Stigand', 'Ranulf Flambard', 'Hereward the Wake'], a: 'Archbishop Lanfranc', explanation: 'Lanfranc worked alongside English fyrd forces to trap Roger behind the River Severn.' },
      { stage: 5, q: 'How did William I react once English Earl Waltheof confessed his role in the 1075 plot?', options: ['He had Waltheof beheaded in 1076', 'He made Waltheof Earl of Wessex', 'He pardoned him fully', 'He sent him to Rome'], a: 'He had Waltheof beheaded in 1076', explanation: 'Waltheof became the sole English earl executed by William after 1066.' },
      { stage: 5, q: 'What did the collapse of the 1075 Revolt of the Earls prove about William’s rule?', options: ['English fyrd troops and Norman bishops backed William against greedy earls', 'Normans had lost control of London', 'Danes conquered Norfolk permanently', 'Castles were abandoned across England'], a: 'English fyrd troops and Norman bishops backed William against greedy earls', explanation: 'With English fyrd support behind Lanfranc, rebels found zero public backing.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about how King William I maintained control between 1067 and 1075? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a twentieth-century history of medieval warfare (2019)',
          text: 'William I kept control of England solely through merciless terror and scorched-earth violence. Rather than negotiating or winning local backing, he smashed every rebellion with the same ruthless brutality used during the Harrying of the North.',
        },
        tier_l1:
          'Interpretation A says William only used extreme violence like the Harrying of the North. That is partly true because thousands starved in Yorkshire, though he also built castles and spared Exeter.',
        tier_l2:
          'Interpretation A is convincing about the Harrying of the North in 1069–70, when William’s columns burned crops and killed livestock so over 100,000 starved across Yorkshire. However, it exaggerates by saying he used "solely" scorched-earth terror, because William also relied on motte-and-bailey castles, Marcher earldoms, bribes to Danish fleets, and generous surrender terms at Exeter.',
        tier_l4:
          '<p>Interpretation A is highly convincing regarding William I’s terrifying response to major northern defiance. When northern rebels backed Edgar Ætheling and Sweyn’s Danes slaughtered York’s garrison in 1069, William abandoned patience and unleashed the Harrying of the North over winter 1069–70. Burning barns, smashing ploughs, and slaughtering herds left Yorkshire devastated—still marked "waste" by Domesday scribes sixteen years later—and shattered future northern rebellion by mass starvation.</p><p>However, Interpretation A’s claim that William relied "solely" on scorched-earth cruelty without negotiation or local backing is unconvincing. During the 1068 eighteen-day siege of Exeter, for example, William spared citizens’ lives and property once they yielded, preferring visible stone and timber intimidation—building Rougemont Castle over the gate—rather than pointless destruction. Similarly, he repeatedly resolved Danish threats through hard silver bribes rather than bloody coastal slaughter, buying Sweyn’s ships away in both 1069 and 1070.</p><p>Above all, William controlled England through permanent institutional structures: throwing up roughly five hundred motte-and-bailey castles, creating autonomous Marcher earldoms at Chester, Shrewsbury, and Hereford, and keeping native English fyrd militias loyal. By 1075, English soldiers under Archbishop Lanfranc actively helped crush the Revolt of the Earls. Thus, while ruthless terror crushed Yorkshire, strategic castles, diplomacy, and selective mercy mattered equally.</p>',
      },
      q2: {
        question: 'Explain what was important about the Harrying of the North (1069–70) for Norman control of England. [8 marks]',
        tier_l1:
          'The Harrying of the North was important because William burned farms and crops in Yorkshire so many people died and northern rebels stopped fighting him.',
        tier_l2:
          'The Harrying of the North was important because burning Yorkshire’s harvests, ploughs, and cattle starved rebels and ended any base for future Danish or Scottish invasions. It was also important politically because William removed remaining Anglo-Saxon northern lords and handed vast devastated estates to loyal Norman barons.',
        tier_l4:
          '<p>The Harrying of the North (winter 1069–70) was militarily vital because it permanently destroyed England’s most dangerous invasion corridor. Throughout 1069, northern English rebels around Edgar Ætheling had repeatedly teamed up with King Sweyn’s Danish longships and Scottish armies, wiping out Norman earls at Durham and burning York’s wooden mottes. By systematically torching barns, smashing iron ploughs, and slaughtering livestock across Yorkshire, William ensured neither local rebels nor foreign Danish fleets could ever live off the land in northern England again.</p><p>Equally important, the Harrying reshaped northern landholding and terrified the rest of England into submission. With tens of thousands dead or reduced to slavery and vast estates left recorded as "waste" in the 1086 Domesday Book, William swept away surviving Anglo-Saxon regional elites and planted loyal Norman barons inside fortified stone keeps such as Richmond and Durham.</p><p>While heavy moral guilt haunted Norman chroniclers like Orderic Vitalis, no northern English rising ever again threatened Norman kingship after 1070, proving ruthless terror had secured William’s northern frontier.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which King William dealt with English and Norman rebellions between 1067 and 1075. [8 marks]',
        tier_l1:
          'First William besieged Exeter in 1068 and built castles. In 1069 he harried the North after York rebelled. In 1071 he defeated Hereward at Ely, and in 1075 Lanfranc stopped three earls.',
        tier_l2:
          'In 1067–68 William used swift marches and castle-building to end early risings at Exeter and by Edwin and Morcar. When 1069 rebels joined Danish fleets at York, he combined silver bribes with the brutal Harrying of the North before bridging Ely marshes to beat Hereward in 1071 and letting Lanfranc rally English troops against the 1075 Earls.',
        tier_l4:
          '<p>Between 1067 and 1068, King William I met scattered early revolts with speed, tactical concessions, and instant fortification. After Eadric the Wild raided the Welsh frontier in 1067 and Gytha rallied Exeter against heavy taxes in early 1068, William marched swiftly through winter mud, took Exeter after an eighteen-day siege on fair terms, and built Rougemont Castle. Weeks later, raising castles at Warwick and Nottingham forced Earls Edwin and Morcar to yield without major bloodshed.</p><p>However, when Edgar Ætheling joined King Sweyn’s two hundred Danish ships to slaughter York’s garrison in 1069, William escalated to total terror. He bribed the Danes with silver, rebuilt York’s mottes, and ordered the 1069–70 Harrying of the North—starving Yorkshire into wasteland before bridging two miles of Cambridgeshire marshland and bribing local monks to crush Hereward the Wake’s final native stand at Ely in 1071.</p><p>By 1075, this castle-backed authority proved strong enough to survive betrayal from within. When disgruntled Norman earls Ralph and Roger plotted the Revolt of the Earls alongside Waltheof, Archbishop Lanfranc and loyal English fyrd forces quickly blocked the rebels, leading to Waltheof’s 1076 execution and final peace.</p>',
      },
    },
    four_corners: {
      prompt: 'Which strategy proved MOST decisive in securing Norman control between 1067 and 1075?',
      corners: [
        { label: 'Motte-and-Bailey Castles', summary: '500 rapid strongholds anchored Norman garrisons over roads and towns.' },
        { label: 'Harrying of the North', summary: '1069–70 scorched-earth famine broke Yorkshire and stopped Danish invasions.' },
        { label: 'Speed & Silver Bribes', summary: 'William raced through winter marches and paid Danish captains to sail away.' },
        { label: 'Winning English Backing', summary: 'Mercy at Exeter and fyrd loyalty in 1075 stopped rebels uniting.' },
      ],
    },
  },

  // ==========================================================================
  // LESSON 4 (KT 1.4): King William's Leadership & William II's Inheritance
  // ==========================================================================
  {
    id: 'lesson_1_4',
    num: '04',
    ktNum: 1,
    prefix: 'KT 1.4',
    thematic_strand: 'Conquest, Claimants & Control',
    title: 'KT 1.4: William’s Government & William II’s Inheritance (1087–c1100)',
    enquiry: 'How did William I govern England, and how securely did William II Rufus rule?',
    datesBadge: '1066–c1100',
    topicLabel: 'Part 1 (KT1): The Normans: conquest and control',
    specification_anchor:
      '1.4 King William’s leadership and government, patronage, writs, royal treasury, and authority; William II (William Rufus) and his inheritance, 1087–c1100, including Odo’s 1088 rebellion, Robert Curthose, and Rufus’s rule.',
    learning_objective:
      'Explain how William I used writs, patronage, and the Winchester treasury to rule, and assess William II Rufus’s 1087 inheritance, Odo’s 1088 rebellion, and Rufus’s rule to c1100.',
    banner_image: '/images/aqa_norman_england/l04_norwich_castle_keep.jpg',
    banner_caption:
      'Stone great keep of Norwich Castle, begun under William I and rebuilt in monumental Caen limestone under William II Rufus to project royal authority across East Anglia (CC BY-SA 2.0).',
    bridges: ['Writs & Treasury', 'Patronage & Rule', '1087 Split', 'Odo’s 1088 Revolt', 'Rufus to 1100'],
    stages: [
      {
        stage: 1,
        date: '1066–1087',
        title: 'King William’s Leadership, Writs & Royal Treasury',
        tag: '📜 WRITS & TREASURY',
        actor: 'King William I & Royal Clerks',
        trigger: 'Because William spent half his reign in Normandy, he ruled England via sealed royal writs and Winchester silver.',
        desc: 'King William’s leadership and government • writs • royal treasury • authority',
        connective:
          'Allowed Norman kingship to enforce laws and collect taxes smoothly even when the king fought overseas.',
        question: 'How did writs and the royal treasury support King William’s government?',
        level_4:
          'King William’s leadership and government blended Norman force with English writs stamped with his Great Seal and the Winchester royal treasury, letting regents tax and enforce authority while William ruled Normandy.',
        image: '/images/aqa_norman_england/l04_william_great_seal.jpg',
        image_alt: 'Wax Great Seal of King William I showing him enthroned on one side and riding as Duke of Normandy on the reverse',
        caption:
          'Double-sided Great Seal of William I, portraying him enthroned as King of England and charging on horseback as Duke of Normandy (Public Domain).',
        vss_photo: true,
        vss_stat: 'Double-Sided Seal • Winchester Silver',
        vss_html:
          '<strong>King William’s leadership and government</strong> combined sealed <strong>writs</strong>, the Winchester <strong>royal treasury</strong>, and personal <strong>authority</strong> across two realms.',
        paragraphs: [
          '<span class="para-ref">[1.1]</span> Ruling both England and Normandy forced <strong>King William’s leadership and government</strong> to stay sharp across the Channel. William spent over half his reign defending Normandy against French rivals. He kept England’s efficient Anglo-Saxon shire machinery—communicating swiftly through crisp royal <strong>writs</strong> stamped with his double-sided Great Seal showing King on throne and Duke on warhorse.',
          '<span class="para-ref">[1.2]</span> Money underpinned every castle and mercenary army. Inside Winchester Castle sat England’s heavily guarded <strong>royal treasury</strong>, overflowing with Danegeld silver taxes and feudal fines. By leaving trusted regents like Archbishop Lanfranc and Bishop Odo to govern alongside sheriffs and writs, William exercised unmistakable <strong>authority</strong> whether sitting at Westminster or fighting in France.',
        ],
      },
      {
        stage: 2,
        date: '1066–1087',
        title: 'Patronage, Crown-Wearing & Royal Authority',
        tag: '👑 PATRONAGE & POWER',
        actor: 'William I, Tenants-in-Chief & Queen Matilda',
        trigger: 'William controlled rebellious barons through land patronage, crown-wearings, and swift personal punishment.',
        desc: 'patronage • crown-wearings • Bishop Odo • authority • loyalty',
        connective:
          'Kept ambitious Norman families tied to the king’s goodwill while crushing anyone—even his half-brother—who crossed him.',
        question: 'How did William I use patronage and spectacle to maintain his authority?',
        level_4:
          'William controlled noble loyalty via land patronage and grand crown-wearings at Gloucester, Winchester, and Westminster, yet ruthlessly jailed even his wealthy half-brother Bishop Odo in 1082 for defying royal authority.',
        image: '/images/aqa_norman_england/l04_william_paxs_penny.jpg',
        image_alt: 'Silver PAXS penny of William I showing the crowned king holding a sceptre',
        caption:
          'Silver PAXS penny of William I minted across English royal boroughs late in his reign, proclaiming royal peace and unified coin authority (CC BY-SA 2.0).',
        vss_photo: true,
        vss_stat: '3 Annual Crown-Wearings • 1082 Odo Arrest',
        vss_html:
          'William balanced generous land <strong>patronage</strong> and three annual crown-wearings with iron discipline—even jailing Bishop Odo in 1082.',
        paragraphs: [
          '<span class="para-ref">[2.1]</span> William bound his toughest Norman barons using clever royal <strong>patronage</strong>. Whenever English lands fell forfeit after Hastings or revolts, William handed out scattered estates across multiple counties rather than giant compact duchies outside the Marches. Three times every year—Easter at Winchester, Whitsun at Westminster, Christmas at Gloucester—he wore his crown in solemn majesty so barons remembered who ruled.',
          '<span class="para-ref">[2.2]</span> Yet William’s temper struck fear even into family. In 1082, his rich half-brother <strong>Bishop Odo</strong> of Bayeux quietly hired knights to chase the papacy without permission. Arresting him personally, William declared he jailed not the Bishop of Bayeux, but his Earl of Kent. Odo remained locked in Rouen tower until William lay dying.',
        ],
      },
      {
        stage: 3,
        date: 'Sept 1087',
        title: 'William’s Death & Divided Inheritance (1087)',
        tag: '⚖️ DIVIDED REALM',
        actor: 'William I, Robert Curthose & William II Rufus',
        trigger: 'Dying in Rouen, William split Normandy and England between his eldest son Robert and favourite William Rufus.',
        desc: 'William II • William Rufus • inheritance • 1087 • Robert Curthose',
        connective:
          'Forced Anglo-Norman barons holding estates on both sides of the Channel to choose between rival brothers.',
        question: 'Why did William I’s 1087 deathbed inheritance spark immediate trouble?',
        level_4:
          'On his deathbed in September 1087, William left Normandy to rebellious eldest son Robert Curthose and England to loyal second son William II (William Rufus), splitting Anglo-Norman barons’ cross-Channel loyalties.',
        image: '/images/aqa_norman_england/l04_william_tomb_caen.jpg',
        image_alt: 'Inscribed stone ledger tomb slab of King William the Conqueror inside Saint-Étienne Abbey, Caen',
        caption:
          'Tomb slab of King William I inside Abbaye-aux-Hommes (Saint-Étienne), Caen, where his chaotic 1087 funeral followed the division of his realm (CC BY-SA 4.0).',
        vss_photo: true,
        vss_stat: '9 Sept 1087 • Two Sons, Two Realms',
        vss_html:
          'William’s <strong>1087</strong> <strong>inheritance</strong> gave Normandy to <strong>Robert Curthose</strong> and England to <strong>William II</strong> (<strong>William Rufus</strong>), splitting barons’ loyalties.',
        paragraphs: [
          '<span class="para-ref">[3.1]</span> Riding through burning Mantes in France in summer 1087, obese King William suffered fatal internal injuries from his horse’s saddle. Carried to Rouen, he faced an agonising <strong>inheritance</strong> choice. His eldest son, easygoing <strong>Robert Curthose</strong>, had rebelled repeatedly against him and allied with France’s king, yet Norman law guaranteed Robert the ancestral duchy of Normandy.',
          '<span class="para-ref">[3.2]</span> Determined to reward loyal obedience, William sent second son <strong>William II</strong> (<strong>William Rufus</strong>) rushing to England with a letter for Lanfranc before dying on 9 September 1087. Rufus gained England’s crown and Winchester treasury, leaving younger brother Henry five thousand pounds of silver. Meanwhile, barons faced divided cross-Channel allegiance.',
        ],
      },
      {
        stage: 4,
        date: '1088',
        title: 'Bishop Odo’s 1088 Rebellion & Rufus’s Victory',
        tag: '⚔️ ROCHESTER SIEGE',
        actor: 'William II Rufus, Bishop Odo & English Fyrd',
        trigger: 'Freed from prison, Bishop Odo led barons to reunite England and Normandy under Robert Curthose.',
        desc: 'Odo’s 1088 rebellion • Rochester • Pevensey • William Rufus • English fyrd',
        connective:
          'Proved William II survived his first crisis by promising ordinary English subjects fair laws and lower taxes.',
        question: 'Why did Bishop Odo’s 1088 rebellion fail against William II Rufus?',
        level_4:
          'In Odo’s 1088 rebellion, barons backed Robert Curthose to keep cross-Channel estates united, yet failed because Robert never sailed, Archbishop Lanfranc stayed loyal, and Rufus rallied English fyrd troops to take Pevensey and Rochester.',
        image: '/images/aqa_norman_england/l04_rochester_castle.jpg',
        image_alt: 'Monumental Norman stone keep and Kentish river wall of Rochester Castle',
        caption:
          'Rochester Castle overlooking the River Medway in Kent, where Bishop Odo surrendered to William II Rufus and English fyrd armies in 1088 (CC BY-SA 3.0).',
        vss_photo: true,
        vss_stat: '1088 • Pevensey & Rochester Sieges',
        vss_html:
          '<strong>Odo’s 1088 rebellion</strong> collapsed when Robert Curthose stayed in Normandy and English militia helped <strong>Rufus</strong> capture Pevensey and Rochester.',
        paragraphs: [
          '<span class="para-ref">[4.1]</span> Crowned hastily by Lanfranc, young William II immediately faced <strong>Odo’s 1088 rebellion</strong>. Newly freed from Normandy, ambitious Bishop Odo hated serving two masters. Major cross-Channel barons including Robert of Mortain and Roger of Montgomery rose across Kent, Sussex, and the Marches. Together they planned to crown pliable Robert Curthose over a reunited cross-Channel empire.',
          '<span class="para-ref">[4.2]</span> Once again, English unity and swift royal leadership decided the war. Promising lower taxes, better laws, and hunting rights, William Rufus rallied thousands of native English fyrd troops alongside loyal bishops. While Robert Curthose lingered in Normandy without sending ships, Rufus starved Odo out of Pevensey and Rochester castles. Rufus banished his uncle and tried rebel bishop William of St Calais in a secular royal court.',
        ],
      },
      {
        stage: 5,
        date: '1088–c1100',
        title: 'William II Rufus’s Rule to c1100 & New Forest Death',
        tag: '🏹 RUFUS’S RULE',
        actor: 'William II Rufus, Ranulf Flambard & Henry I',
        trigger: 'Once secure, Rufus forgot his promises, taxing England fiercely with Ranulf Flambard until an arrow killed him in 1100.',
        desc: 'Rufus’s rule • c1100 • Ranulf Flambard • Scotland • New Forest',
        connective:
          'Demonstrated ruthless Norman kingship through mercenaries and taxation before ending abruptly in the New Forest.',
        question: 'What were the main features of William II Rufus’s rule between 1088 and c1100?',
        level_4:
          'Between 1088 and c1100, Rufus’s rule combined bold military grip over Normandy, Wales, and Scotland with harsh taxation and Church exploitation run by Ranulf Flambard, until Rufus died by an arrow in the New Forest in 1100.',
        concept_widget: {
          type: 'stepper_cards',
          eyebrow: 'William I vs William II Rufus',
          title: 'How Royal Government Shifted Under William II Rufus (1087–c1100)',
          default_index: 0,
          caption: 'Tap through the three pillars of William II’s reign up to c1100.',
          steps: [
            {
              tab_label: '1. Normandy & Scotland',
              date: '1089–1096',
              badge: 'Soldier King',
              color: '#b91c1c',
              title: 'Expanding Power Across Britain & Normandy',
              prose:
                'Rufus beat Scottish king Malcolm III, conquered Cumbria and Carlisle, and paid Robert Curthose 10,000 marks in 1096 to mortgage Normandy while Robert joined the First Crusade.',
              so_what: 'Reunited Normandy and England under Rufus’s iron control by 1096.',
            },
            {
              tab_label: '2. Harsh Taxation',
              date: 'Ranulf Flambard',
              badge: 'Financial Squeeze',
              color: '#b45309',
              title: 'Exploiting Barons, Taxes & Empty Abbeys',
              prose:
                'Forgetting his 1088 promises, Rufus appointed ruthless clerk Ranulf Flambard to levy heavy scutage taxes, huge feudal reliefs, and strip income from vacant bishoprics and Canterbury.',
              so_what: 'Raised cash for mercenaries and the White Tower wall, making Rufus widely hated.',
            },
            {
              tab_label: '3. New Forest 1100',
              date: '2 Aug 1100',
              badge: 'Sudden End',
              color: '#0369a1',
              title: 'Death in the New Forest & End of Period',
              prose:
                'On 2 August 1100 an arrow—perhaps fired accidentally by Walter Tirel—killed Rufus while hunting deer in the New Forest. Younger brother Henry raced straight to seize Winchester’s treasury.',
              so_what: 'Closed the first Norman century with Henry I promising to undo Rufus’s harsh abuses.',
            },
          ],
        },
        vss_stat: '1087–c1100 • Sold & Taxed Relentlessly',
        vss_html:
          'To <strong>c1100</strong>, <strong>Rufus’s rule</strong> secured Carlisle and Normandy via fierce taxes under Flambard before a New Forest arrow ended his reign.',
        svgConfig: {
          type: 'balance',
          kicker: 'WILLIAM II RUFUS’S RULE (1087–1100)',
          leftTitle: 'STRENGTHS',
          leftPoints: [
            'Crushed 1088 Odo revolt',
            'Secured Carlisle & Scotland',
            'Leased Normandy (1096)',
          ],
          rightTitle: 'TENSIONS',
          rightPoints: [
            'Broke 1088 tax promises',
            'Clashed with Anselm',
            'Slain in New Forest 1100',
          ],
        },
        paragraphs: [
          '<span class="para-ref">[5.1]</span> Once Odo fell, <strong>Rufus’s rule</strong> through <strong>c1100</strong> proved ruthlessly effective. A fearless soldier, William II forced Scottish King Malcolm III into submission, built Carlisle castle to lock down the northern frontier, and surrounded himself with well-paid mercenaries. In 1096 he raised massive taxes to pay Robert Curthose ten thousand marks for Normandy while Robert left on crusade.',
          '<span class="para-ref">[5.2]</span> To fund armies and London’s Tower curtain wall, Rufus broke his 1088 vows. Aided by despised minister <strong>Ranulf Flambard</strong>, he squeezed heirs for huge feudal reliefs, imposed heavy Danegeld, and left bishoprics empty to pocket Church rents. Chroniclers claimed monks rejoiced when an arrow killed Rufus while hunting in the New Forest on 2 August 1100, letting brother Henry seize Winchester’s treasury.',
        ],
      },
    ],
    sources: [
      {
        letter: 'A',
        title: 'Norman Abbey and Monastery Ruins at Crowland, Lincolnshire',
        type: 'image',
        image: '/images/aqa_norman_england/l04_crowland_abbey.jpg',
        image_alt: 'Gothic and Romanesque medieval stone ruins of Crowland Abbey standing against green lawns',
        caption:
          'Crowland Abbey in Lincolnshire, housing English royal patronage charters and memories of executed Earl Waltheof (CC BY-SA 4.0).',
        provenance: 'Surviving medieval abbey stone ruins in Lincolnshire linked to royal writs and Waltheof’s burial.',
        question_badge: 'Monastic Loyalty',
        question: 'How did royal writs and abbey links like Source A bolster Norman kings’ authority?',
        model_answer:
          'Source A reflects how Norman kings used rich English abbeys and sealed royal writs to verify land grants, anchor loyal communities, and project solemn royal authority across distant shires.',
        context:
          'William I and Rufus issued hundreds of short parchment writs commanding sheriffs and abbots in Old English and Latin.',
        discussion_prompt:
          'Why did keeping familiar English royal writs help Normans rule more smoothly than scrapping local government?',
      },
      {
        letter: 'B',
        title: 'Silver Penny of King William II Rufus (c1090s)',
        type: 'image',
        image: '/images/aqa_norman_england/l04_william_rufus_penny.jpg',
        image_alt: 'Silver coin showing crowned facing bust of King William II Rufus flanked by small stars',
        caption:
          'Silver penny struck for King William II Rufus (1087–1100), continuing his father’s tight Winchester treasury control over coinage (CC BY-SA 4.0).',
        provenance: 'Late 11th-century silver coin minted under William II Rufus.',
        question_badge: 'Continuity of Coinage',
        question: 'What does Source B prove about William II Rufus’s financial authority after 1087?',
        model_answer:
          'Source B demonstrates that Rufus maintained his father’s strict royal monopoly over English silver minting and Winchester’s treasury, giving him huge cash resources to defeat rebels and hire mercenaries.',
        context:
          'Every penny carried the king’s crowned portrait and moneyer’s town name, stopping barons minting private coins.',
        discussion_prompt:
          'How did holding Winchester’s full silver treasury in 1087 give Rufus an instant edge over Robert Curthose?',
      },
      {
        letter: 'C',
        title: 'The Rufus Stone Marking William II’s Death Site in the New Forest',
        type: 'image',
        image: '/images/aqa_norman_england/l04_rufus_stone.jpg',
        image_alt: 'Iron-cased memorial stone standing beneath oak trees in the New Forest',
        caption:
          'The Rufus Stone in Hampshire’s New Forest, marking the traditional clearing where King William II Rufus was killed by an arrow on 2 August 1100 (CC BY-SA 2.0).',
        provenance: 'Forest memorial marking the site of William II’s fatal 1100 hunting accident.',
        question_badge: 'Dynastic Turning Point',
        question: 'Why does Source C mark such a dramatic turning point at the close of c1100?',
        model_answer:
          'Source C marks the sudden death of William II Rufus on 2 August 1100, which ended his harsh, mercenary-backed rule immediately and allowed younger brother Henry I to seize the Winchester treasury.',
        context:
          'Monastic chroniclers widely portrayed Rufus’s death in his father’s hated hunting forest as God’s judgement on Forest laws and Church taxes.',
        discussion_prompt:
          'Why were medieval chroniclers quick to see moral justice when Rufus died inside the New Forest?',
      },
      {
        letter: 'D',
        title: 'Orderic Vitalis on English Loyalty During Odo’s 1088 Rebellion',
        type: 'text',
        quote:
          'When Bishop Odo and the Norman magnates fortified Rochester and Pevensey for Robert Curthose, King William II summoned thirty thousand Englishmen to his banner, promising mild laws and lower taxes; joyfully they marched behind him to trap the traitorous barons.',
        provenance:
          'Adapted from Ecclesiastical History by Orderic Vitalis describing the 1088 succession crisis.',
        question_badge: 'English Agency',
        question: 'What does Source D reveal about why William II survived Bishop Odo’s 1088 rebellion?',
        model_answer:
          'Source D reveals that William Rufus survived Odo’s revolt by appealing directly to native English soldiers with promises of fairer laws and lower taxes, proving English fyrd forces preferred royal order over unruly barons.',
        context:
          'English peasants feared tyrannical local barons like Odo far more than a strong crowned king in Westminster.',
        discussion_prompt:
          'Why did William Rufus feel safe breaking his 1088 tax promises once Odo was banished?',
      },
      {
        letter: 'E',
        title: 'The Anglo-Saxon Chronicle Judges William II Rufus (1100)',
        type: 'text',
        quote:
          'He was very fierce and stern over his land and men, and towards all his neighbours very terrible. Through evil counsellors he was ever vexing this nation with armies and unjust taxes, and he held empty God’s churches for money until his sudden end in the New Forest.',
        provenance:
          'Adapted from the Peterborough Chronicle (MS E) entry recording the death of William II in August 1100.',
        question_badge: 'Critical Verdict',
        question: 'How reliable is Source E as evidence for how monastic writers viewed Rufus’s rule?',
        model_answer:
          'Source E is highly revealing of deep monastic hatred toward Rufus, accurately noting his heavy war taxes and Church vacancies while reflecting clerical outrage that he treated abbeys purely as royal cash machines.',
        context:
          'Because monks wrote almost all medieval chronicles, secular kings who taxed churches heavily received scathing portraits.',
        discussion_prompt:
          'Compare Source D and Source E: could a king be simultaneously effective at keeping order and deeply hated?',
      },
    ],
    vocab: [
      { term: 'Royal writs', definition: 'Crisp, formal royal letters stamped with the Great Seal carrying the king’s orders swiftly across shires.' },
      { term: 'Royal treasury', definition: 'Heavily guarded silver reserve inside Winchester Castle funding William I and II’s armies.' },
      { term: 'Patronage', definition: 'Granting confiscated lands, earldoms, and offices to loyal followers while keeping estates scattered.' },
      { term: 'William II Rufus', definition: 'Second surviving son of William I who inherited England in 1087 and ruled harshly until 1100.' },
      { term: 'Robert Curthose', definition: 'Eldest son of William I who inherited Normandy in 1087 and pledged it to Rufus in 1096 for crusade.' },
      { term: 'Odo’s 1088 rebellion', definition: 'Failed uprising led by Bishop Odo to overthrow William II Rufus and unite England under Robert.' },
      { term: 'Ranulf Flambard', definition: 'William II’s hated chief financial minister who squeezed feudal taxes and vacant Church incomes.' },
      { term: 'New Forest', definition: 'Royal hunting zone in Hampshire where William II Rufus was killed by an arrow on 2 August 1100.' },
    ],
    vocab_cloze_text:
      'William I ran England from Normandy using sealed [Royal writs], Winchester’s [Royal treasury], and strategic [Patronage]. Upon his 1087 death, [Robert Curthose] took Normandy while [William II Rufus] took England, surviving [Odo’s 1088 rebellion] with English help. Later, [Ranulf Flambard] squeezed fierce taxes until Rufus died in the [New Forest] in 1100.',
    do_now: {
      is_baseline: false,
      items: [
        { stage: 1, question: 'Which three heavily fortified border counties made up William’s Marcher earldoms?', answer: 'Chester, Shrewsbury, and Hereford', explanation: 'Marcher earls held wide castle powers to guard against Welsh raids.' },
        { stage: 2, question: 'Who helped lead eighteen days of resistance at Exeter in early 1068?', answer: 'Gytha Thorkelsdóttir', explanation: 'Harold’s mother rallied Exeter citizens before escaping when William besieged the city.' },
        { stage: 3, question: 'What winter campaign devastated Yorkshire in 1069–70 after rebels burned York’s castles?', answer: 'Harrying of the North', explanation: 'Normans burned grain, ploughs, and livestock so rebels starved.' },
        { stage: 4, question: 'Which marshy Cambridgeshire island sheltered Hereward the Wake’s 1070–71 stand?', answer: 'Isle of Ely', explanation: 'William finally crossed two miles of swamp via a wooden bridge in 1071.' },
        { stage: 5, question: 'Which Anglo-Saxon earl was beheaded in 1076 after the Revolt of the Earls?', answer: 'Earl Waltheof', explanation: 'Waltheof became the only English earl executed by William I.' },
      ],
    },
    quiz: [
      { stage: 1, q: 'Where did King William I keep England’s heavily guarded royal silver treasury?', options: ['Winchester Castle', 'Pevensey Castle', 'Durham Cathedral', 'Exeter Gatehouse'], a: 'Winchester Castle', explanation: 'Winchester served as England’s traditional royal treasury and tax hub.' },
      { stage: 1, q: 'What official documents stamped with the Great Seal carried William’s orders across England?', options: ['Royal writs', 'Papal bulls', 'Guild charters', 'Cluniac scrolls'], a: 'Royal writs', explanation: 'William kept England’s crisp Old English and Latin writ system working smoothly.' },
      { stage: 1, q: 'Roughly how much of his reign as king did William I spend away in Normandy?', options: ['Over half', 'Never left England', 'Just two weeks', 'Only Christmas'], a: 'Over half', explanation: 'Defending Normandy against France meant William relied constantly on regents and writs.' },
      { stage: 1, q: 'Which two faces appeared on opposite sides of William I’s Great Seal?', options: ['King on throne and Duke on warhorse', 'Harold and Hardrada', 'Monk and merchant', 'Pope and Archbishop'], a: 'King on throne and Duke on warhorse', explanation: 'The double-sided seal proclaimed William’s dual authority over England and Normandy.' },
      { stage: 2, q: 'Why did William I scatter newly granted English estates across several counties outside the Marches?', options: ['Scattered estates across counties rather than giant compact duchies', 'Because Norman knights preferred tiny farms', 'To help Danes land easily', 'To obey Exeter city laws'], a: 'Scattered estates across counties rather than giant compact duchies', explanation: 'Fragmented estates reduced the chance of baronial civil war.' },
      { stage: 2, q: 'In which three towns did William I hold his grand annual crown-wearings?', options: ['Winchester, Westminster, and Gloucester', 'York, Durham, and Ely', 'Chester, Shrewsbury, and Hereford', 'Hastings, Dover, and Romney'], a: 'Winchester, Westminster, and Gloucester', explanation: 'Wearing his crown at Easter, Whitsun, and Christmas displayed majestic royal authority.' },
      { stage: 2, q: 'Why did King William personally arrest his half-brother Bishop Odo of Bayeux in 1082?', options: ['Odo hired knights to chase the papacy without permission', 'Odo backed Hereward at Ely', 'Odo surrendered Normandy to Scotland', 'Odo refused to build Dover Castle'], a: 'Odo hired knights to chase the papacy without permission', explanation: 'William claimed he arrested the Earl of Kent rather than the Bishop of Bayeux.' },
      { stage: 2, q: 'How did William remind tough barons of royal authority across England?', options: ['Royal patronage, scattered estates, and wearing his crown yearly', 'Disbanding every castle', 'Handing Winchester’s silver to earls', 'Abolishing sheriffs'], a: 'Royal patronage, scattered estates, and wearing his crown yearly', explanation: 'Patronage, fragmented estates, and majestic crown-wearings kept magnates loyal.' },
      { stage: 3, q: 'Which eldest son inherited the Duchy of Normandy upon William I’s death in September 1087?', options: ['Robert Curthose', 'William II Rufus', 'Henry Beauclerc', 'Edgar Ætheling'], a: 'Robert Curthose', explanation: 'Despite rebelling against his father, Robert held hereditary rights to Normandy.' },
      { stage: 3, q: 'Which second son raced to Winchester to claim England’s crown and silver treasury in 1087?', options: ['William II Rufus', 'Robert Curthose', 'Bishop Odo', 'Earl Waltheof'], a: 'William II Rufus', explanation: 'William carried his dying father’s letter to Archbishop Lanfranc in September 1087.' },
      { stage: 3, q: 'What legacy did William I leave his youngest son Henry in September 1087?', options: ['Five thousand pounds of silver', 'Scotland and Wales', 'Durham Cathedral', 'The Earldom of Kent'], a: 'Five thousand pounds of silver', explanation: 'Henry received huge cash wealth without land, patiently waiting his turn.' },
      { stage: 3, q: 'Why did dividing Normandy and England upset cross-Channel Norman barons in 1087?', options: ['It forced barons into divided cross-Channel allegiance', 'They wanted England ruled from Norway', 'They hated having silver coinage', 'They wished to join the peasants'], a: 'It forced barons into divided cross-Channel allegiance', explanation: 'Nobles owning estates in both realms feared losing one set if war broke out.' },
      { stage: 4, q: 'Who led the major baronial rebellion against William II Rufus in 1088?', options: ['Bishop Odo of Bayeux', 'Hereward the Wake', 'Harald Hardrada', 'Edwin of Mercia'], a: 'Bishop Odo of Bayeux', explanation: 'Freed in 1087, Odo plotted to replace Rufus with pliable Robert Curthose.' },
      { stage: 4, q: 'How did William II Rufus persuade ordinary English fyrd troops to fight for him in 1088?', options: ['Promising mild laws, lower taxes, and hunting rights', 'Giving them Normandy’s castles', 'Abolishing all sheriffs forever', 'Making every soldier an earl'], a: 'Promising mild laws, lower taxes, and hunting rights', explanation: 'Thousands of English soldiers preferred Rufus’s royal promises over cruel barons.' },
      { stage: 4, q: 'Which two Kent and Sussex strongholds did Rufus capture to defeat Odo’s 1088 rebellion?', options: ['Pevensey and Rochester', 'Exeter and York', 'Ely and Durham', 'Chepstow and Ludlow'], a: 'Pevensey and Rochester', explanation: 'Odo yielded first at Pevensey and finally after starving inside Rochester Castle.' },
      { stage: 4, q: 'Why did Robert Curthose fail to rescue Bishop Odo’s English rebels in 1088?', options: ['He wasted time in Normandy and never crossed the Channel', 'He was killed at Stamford Bridge', 'He backed Rufus instead', 'He sailed straight to Scotland'], a: 'He wasted time in Normandy and never crossed the Channel', explanation: 'Robert’s hesitation left Odo and Roger of Montgomery isolated against Rufus.' },
      { stage: 5, q: 'Who served as William II Rufus’s despised chief financial minister squeezing taxes and vacant abbeys?', options: ['Ranulf Flambard', 'Archbishop Lanfranc', 'Bishop Gundulf', 'Robert de Mortain'], a: 'Ranulf Flambard', explanation: 'Flambard pioneered aggressive feudal reliefs and seized Church vacancy revenues.' },
      { stage: 5, q: 'How did William II Rufus gain control of Normandy from Robert Curthose in 1096?', options: ['Paying ten thousand marks to lease Normandy while Robert went on crusade', 'Invading Paris with Danish fleets', 'Marrying Robert’s sister', 'Trading London for Caen'], a: 'Paying ten thousand marks to lease Normandy while Robert went on crusade', explanation: 'Heavy Danegeld taxes funded Rufus’s huge loan securing Normandy.' },
      { stage: 5, q: 'Which northern frontier stronghold did William II Rufus fortify after beating Scotland’s king?', options: ['Carlisle', 'Exeter', 'Berkhamsted', 'Stamford'], a: 'Carlisle', explanation: 'Carlisle castle locked down Cumbria along England’s border with Scotland.' },
      { stage: 5, q: 'How did William II Rufus’s reign end abruptly on 2 August 1100?', options: ['Killed by an arrow while hunting in the New Forest', 'Executed after the 1095 Council', 'Died during a siege of Pevensey', 'Drowned crossing to Normandy'], a: 'Killed by an arrow while hunting in the New Forest', explanation: 'Rufus’s death let younger brother Henry I seize Winchester’s treasury immediately.' },
    ],
    exam_practice: {
      q1: {
        question: 'How convincing is Interpretation A about William II Rufus’s rule in England (1087–c1100)? Explain your answer based on your contextual knowledge and what it says in Interpretation A. [8 marks]',
        interpretation: {
          label: 'Interpretation A',
          author: 'Adapted from a modern biographical essay on Norman kingship (2020)',
          text: 'William II Rufus was an utter failure as a king whose brutal greed ruined royal authority after 1087. Unpopular with both barons and ordinary Englishmen, he lost control of his borders and relied solely on bullying the Church to survive.',
        },
        tier_l1:
          'Interpretation A says Rufus was a complete failure hated by everyone. He was hated by monks for taxing churches, though he beat Bishop Odo in 1088 and took Carlisle.',
        tier_l2:
          'Interpretation A is partly convincing because Rufus’s tax minister Ranulf Flambard squeezed harsh feudal reliefs, broke 1088 promises, and exploited vacant bishoprics, sparking fierce monastic hatred. However, claiming he was an "utter failure" who lost borders is unconvincing because Rufus crushed Odo’s 1088 rebellion with English fyrd help, secured Carlisle against Scotland, and leased Normandy in 1096.',
        tier_l4:
          '<p>Interpretation A is convincing in capturing the bitter unpopularity surrounding William II Rufus’s financial policies after 1088. Once secure on the throne, Rufus quickly broke the promises of mild laws and lower taxes that had rallied English soldiers to his side. Alongside despised royal clerk Ranulf Flambard, Rufus imposed heavy Danegeld taxes to fund mercenaries and London’s Tower curtain wall, charged crushing feudal reliefs when barons inherited lands, and famously left Canterbury and other abbeys vacant to pocket their rents—provoking scathing verdicts from monastic chroniclers upon his 1100 New Forest death.</p><p>Nevertheless, Interpretation A’s dismissal of William Rufus as an "utter failure" who lost control of his borders is largely unconvincing. In 1088, when his uncle Bishop Odo rallied powerful Anglo-Norman magnates behind Robert Curthose, young Rufus proved decisive: he rallied thousands of loyal English fyrd troops, starved Odo out of Pevensey and Rochester castles, and banished his chief rival cleanly.</p><p>Far from losing border authority, Rufus proved a formidable warrior king. He forced Scottish King Malcolm III into submission, annexed Cumbria, fortified Carlisle castle, and even raised ten thousand marks in 1096 to lease Normandy cleanly while Robert left on crusade. Therefore, while Rufus ruled harshly and alienated churchmen, Interpretation A ignores his remarkable military and political grip across Britain until 1100.</p>',
      },
      q2: {
        question: 'Explain what was important about Bishop Odo’s 1088 rebellion for William II Rufus’s authority. [8 marks]',
        tier_l1:
          'Odo’s 1088 rebellion was important because Odo tried to make Robert Curthose king instead of William Rufus, but Rufus won at Rochester.',
        tier_l2:
          'Bishop Odo’s 1088 rebellion was important because it tested whether barons could force Rufus off the throne to keep their English and Norman lands united under Robert Curthose. Rufus’s victory at Pevensey and Rochester—backed by English fyrd soldiers and Lanfranc—secured his crown and banished Odo forever.',
        tier_l4:
          '<p>Bishop Odo’s 1088 rebellion was critically important first because it directly challenged William I’s 1087 inheritance settlement. Because William I had divided Normandy (given to eldest son Robert Curthose) from England (given to second son William II Rufus), wealthy barons holding estates across both realms feared conflicting loyalties. Freed from prison, Odo united powerful magnates—including Robert of Mortain and Roger of Montgomery—in an attempt to depose Rufus and reunite the Anglo-Norman realm under pliable Robert.</p><p>Equally important, crushing the rebellion at Pevensey and Rochester proved how decisively English loyalty and royal cash outweighed noble faction. Lacking Robert’s promised invasion fleet, Odo’s scattered garrisons faced royal silver mercenaries plus thirty thousand English fyrd soldiers whom Rufus won over with promises of fair laws and lighter taxes. Supported loyally by Archbishop Lanfranc, Rufus starved Rochester into submission, banished Odo forever, and shattered domestic baronial defiance.</p><p>Ironically, victory also unleashed the harsher side of Rufus’s rule: once rivals fell and Lanfranc died in 1089, Rufus dropped his mild promises and relied on Ranulf Flambard to tax England heavily until 1100. Thus, 1088 secured Rufus’s throne and shaped his unchallenged, assertive kingship.</p>',
      },
      q3: {
        question: 'Write an account of the ways in which King William I’s government and his 1087 inheritance shaped Norman rule down to c1100. [8 marks]',
        tier_l1:
          'William I ruled with writs, castles, and Winchester’s treasury. When he died in 1087 he split Normandy and England between Robert and Rufus, causing Odo’s 1088 revolt.',
        tier_l2:
          'William I governed England across the Channel using sealed writs, Winchester’s silver treasury, patronage, and harsh authority—even jailing Bishop Odo in 1082. Splitting Normandy and England between Robert Curthose and William II Rufus in 1087 sparked Odo’s 1088 revolt, yet Rufus used English backing and inherited royal machinery under Flambard to rule powerfully until 1100.',
        tier_l4:
          '<p>Because King William I spent over half his reign defending Normandy, he built a resilient cross-Channel government merging Norman force with Anglo-Saxon efficiency. From Winchester’s silver-filled royal treasury, William paid mercenaries and castled sheriffs, issuing orders swiftly via sealed royal writs while trusted regents like Lanfranc governed during his absences. Controlled land patronage and triple annual crown-wearings kept barons loyal, backed by iron discipline when William jailed even his half-brother Bishop Odo in 1082.</p><p>However, William’s deathbed inheritance on 9 September 1087 disrupted that cross-Channel balance. Passing Normandy to rebellious eldest son Robert Curthose while sending loyal William II Rufus rushing to seize Winchester’s treasury left barons divided between two brothers. Immediately, newly freed Bishop Odo launched the 1088 rebellion to topple Rufus and reunite both realms.</p><p>Surviving 1088 through English fyrd support and Lanfranc’s guidance, William Rufus then pushed his father’s royal treasury machinery to harsh extremes under Ranulf Flambard. Raising heavy taxes to lease Normandy in 1096 and fortify Carlisle, Rufus maintained iron control until his sudden 1100 New Forest death handed Winchester’s wealth cleanly to Henry I.</p>',
      },
    },
    four_corners: {
      prompt: 'Which tool mattered MOST in keeping William I and William II Rufus firmly in command?',
      corners: [
        { label: 'Winchester Treasury', summary: 'Abundant Danegeld silver paid mercenaries, castles, and Normandy’s 1096 lease.' },
        { label: 'Writs & Shire Machinery', summary: 'Sealed English-style writs and sheriffs enforced orders even when kings were abroad.' },
        { label: 'Personal Ruthlessness', summary: 'Jailing Odo in 1082, starving Rochester in 1088, and Flambard’s fierce taxes.' },
        { label: 'English Fyrd Loyalty', summary: 'Native English troops backed William I in 1075 and saved Rufus in 1088.' },
      ],
    },
  },
];

module.exports = { KT1_LESSONS };
